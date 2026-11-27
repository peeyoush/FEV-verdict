"""The existing BERT-based Hierarchical Cross Attention Pooling model.

Layer names, dimensions, residual connections, and forward-pass operations
match the model used to produce the existing checkpoint.
"""

import torch
import torch.nn as nn
import torch.nn.functional as functional

from app.core.config import DEFAULT_MODEL_NAME

LABEL_MAP = {
    0: "SUPPORTS",
    1: "REFUTES",
    2: "NOT ENOUGH INFO",
}


class HierarchicalCAPModel(nn.Module):
    """BERT encoder with sentence attention, document attention, and a head."""

    def __init__(
        self,
        hidden_dim: int = 768,
        num_heads: int = 8,
        dropout: float = 0.1,
        model_name: str = DEFAULT_MODEL_NAME,
    ) -> None:
        super().__init__()
        from transformers import BertModel

        self.bert = BertModel.from_pretrained(model_name)
        self.num_heads = num_heads
        self.head_dim = hidden_dim // num_heads

        # Sentence-level attention projections. Keep these attribute names so
        # the existing checkpoint state-dict keys remain unchanged.
        self.sent_q = nn.Linear(hidden_dim, hidden_dim)
        self.sent_k = nn.Linear(hidden_dim, hidden_dim)
        self.sent_v = nn.Linear(hidden_dim, hidden_dim)
        self.sent_out_proj = nn.Linear(hidden_dim, hidden_dim)
        self.sent_attn_dropout = nn.Dropout(dropout)
        self.sent_norm = nn.LayerNorm(hidden_dim)

        # Document-level attention projections.
        self.doc_q = nn.Linear(hidden_dim, hidden_dim)
        self.doc_k = nn.Linear(hidden_dim, hidden_dim)
        self.doc_v = nn.Linear(hidden_dim, hidden_dim)
        self.doc_out_proj = nn.Linear(hidden_dim, hidden_dim)
        self.doc_attn_dropout = nn.Dropout(dropout)
        self.doc_norm = nn.LayerNorm(hidden_dim)

        # Keep the trained MLP classification head unchanged.
        self.norm = nn.LayerNorm(hidden_dim * 2)
        self.fc1 = nn.Linear(hidden_dim * 2, 512)
        self.act = nn.GELU()
        self.drop = nn.Dropout(dropout)
        self.fc2 = nn.Linear(512, 3)

    @staticmethod
    def cls_pool(bert_output) -> torch.Tensor:
        """Use the BERT [CLS] vector as the pooled representation."""
        return bert_output.last_hidden_state[:, 0, :]

    def multihead_sent_attention(
        self,
        claim_emb: torch.Tensor,
        sent_emb: torch.Tensor,
        sent_valid_mask: torch.Tensor,
    ) -> torch.Tensor:
        """Pool each document's sentence vectors against the claim vector."""
        batch_size, document_count, sentence_count, hidden_dim = sent_emb.shape
        head_count = self.num_heads
        head_dim = self.head_dim

        claim_by_document = claim_emb.unsqueeze(1).expand(
            -1,
            document_count,
            -1,
        )
        flat_claims = claim_by_document.reshape(
            batch_size * document_count,
            hidden_dim,
        )
        flat_sentences = sent_emb.reshape(
            batch_size * document_count,
            sentence_count,
            hidden_dim,
        )

        query = self.sent_q(flat_claims).view(
            batch_size * document_count,
            1,
            head_count,
            head_dim,
        ).transpose(1, 2)
        keys = self.sent_k(flat_sentences).view(
            batch_size * document_count,
            sentence_count,
            head_count,
            head_dim,
        ).transpose(1, 2)
        values = self.sent_v(flat_sentences).view(
            batch_size * document_count,
            sentence_count,
            head_count,
            head_dim,
        ).transpose(1, 2)

        attention_scores = torch.matmul(query, keys.transpose(-2, -1))
        attention_scores = attention_scores / (head_dim ** 0.5)

        flat_sentence_mask = (sent_valid_mask == 0).reshape(
            batch_size * document_count,
            sentence_count,
        )
        attention_scores = attention_scores.masked_fill(
            flat_sentence_mask.unsqueeze(1).unsqueeze(2),
            -1e4,
        )

        attention_weights = functional.softmax(attention_scores, dim=-1)
        nan_mask = torch.isnan(attention_weights)
        if nan_mask.any():
            attention_weights = torch.where(
                nan_mask,
                torch.zeros_like(attention_weights),
                attention_weights,
            )

        attention_weights = self.sent_attn_dropout(attention_weights)
        pooled_sentences = torch.matmul(attention_weights, values)
        pooled_sentences = pooled_sentences.transpose(1, 2)
        pooled_sentences = pooled_sentences.reshape(
            batch_size * document_count,
            1,
            hidden_dim,
        ).squeeze(1)
        pooled_sentences = self.sent_out_proj(pooled_sentences)
        pooled_sentences = self.sent_norm(pooled_sentences + flat_claims)

        return pooled_sentences.reshape(
            batch_size,
            document_count,
            hidden_dim,
        )

    def multihead_doc_attention(
        self,
        claim_emb: torch.Tensor,
        doc_repr: torch.Tensor,
        doc_valid_mask: torch.Tensor,
    ) -> torch.Tensor:
        """Pool document vectors against the claim vector."""
        batch_size, document_count, hidden_dim = doc_repr.shape
        head_count = self.num_heads
        head_dim = self.head_dim

        query = self.doc_q(claim_emb).view(
            batch_size,
            1,
            head_count,
            head_dim,
        ).transpose(1, 2)
        keys = self.doc_k(doc_repr).view(
            batch_size,
            document_count,
            head_count,
            head_dim,
        ).transpose(1, 2)
        values = self.doc_v(doc_repr).view(
            batch_size,
            document_count,
            head_count,
            head_dim,
        ).transpose(1, 2)

        attention_scores = torch.matmul(query, keys.transpose(-2, -1))
        attention_scores = attention_scores / (head_dim ** 0.5)
        ignored_documents = doc_valid_mask == 0
        attention_scores = attention_scores.masked_fill(
            ignored_documents.unsqueeze(1).unsqueeze(2),
            -1e4,
        )

        attention_weights = functional.softmax(attention_scores, dim=-1)
        nan_mask = torch.isnan(attention_weights)
        if nan_mask.any():
            attention_weights = torch.where(
                nan_mask,
                torch.zeros_like(attention_weights),
                attention_weights,
            )

        attention_weights = self.doc_attn_dropout(attention_weights)
        pooled_documents = torch.matmul(attention_weights, values)
        pooled_documents = pooled_documents.transpose(1, 2)
        pooled_documents = pooled_documents.reshape(
            batch_size,
            1,
            hidden_dim,
        ).squeeze(1)
        pooled_documents = self.doc_out_proj(pooled_documents)

        return self.doc_norm(pooled_documents + claim_emb)

    def forward(self, batch: dict[str, torch.Tensor]) -> torch.Tensor:
        """Encode the claim and hierarchical document/sentence batch."""
        claim_ids = batch["claim_ids"]
        claim_mask = batch["claim_mask"]
        sentence_ids = batch["sentence_ids"]
        sentence_masks = batch["sentence_masks"]
        sent_valid_mask = batch["sent_valid_mask"]
        doc_valid_mask = batch["doc_valid_mask"]

        claim_output = self.bert(
            input_ids=claim_ids,
            attention_mask=claim_mask,
        )
        claim_embedding = self.cls_pool(claim_output)

        batch_size, document_count, sentence_count, token_count = (
            sentence_ids.shape
        )
        flat_sentence_ids = sentence_ids.view(
            batch_size * document_count * sentence_count,
            token_count,
        )
        flat_sentence_masks = sentence_masks.view(
            batch_size * document_count * sentence_count,
            token_count,
        )
        sentence_output = self.bert(
            input_ids=flat_sentence_ids,
            attention_mask=flat_sentence_masks,
        )
        sentence_embeddings = self.cls_pool(sentence_output).view(
            batch_size,
            document_count,
            sentence_count,
            -1,
        )

        document_representations = self.multihead_sent_attention(
            claim_embedding,
            sentence_embeddings,
            sent_valid_mask,
        )
        final_representation = self.multihead_doc_attention(
            claim_embedding,
            document_representations,
            doc_valid_mask,
        )

        combined_representation = torch.cat(
            [claim_embedding, final_representation],
            dim=-1,
        )
        classifier_input = self.norm(combined_representation)
        classifier_input = self.fc1(classifier_input)
        classifier_input = self.act(classifier_input)
        classifier_input = self.drop(classifier_input)

        return self.fc2(classifier_input)
