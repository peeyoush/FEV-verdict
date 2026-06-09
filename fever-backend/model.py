import torch
import torch.nn as nn
import torch.nn.functional as F
from transformers import BertModel, BertTokenizer

# ── Config (matches your new training) ──────────────────────────
MAX_DOCS              = 3
MAX_SENTENCES_PER_DOC = 4
CLAIM_TOKEN_LIMIT     = 64
SENTENCE_TOKEN_LIMIT  = 128

LABEL_MAP = {0: "SUPPORTS", 1: "REFUTES", 2: "NOT ENOUGH INFO"}

# ── New Model Architecture (HierarchicalCAPModel_BC) ────────────
class HierarchicalCAPModel(nn.Module):
    def __init__(self, hidden_dim=768, num_heads=8, dropout=0.1):
        super().__init__()
        self.bert      = BertModel.from_pretrained("bert-base-uncased")
        self.num_heads = num_heads
        self.head_dim  = hidden_dim // num_heads  # 96

        # Level 1 — multi-head sentence attention
        self.sent_q            = nn.Linear(hidden_dim, hidden_dim)
        self.sent_k            = nn.Linear(hidden_dim, hidden_dim)
        self.sent_v            = nn.Linear(hidden_dim, hidden_dim)
        self.sent_out_proj     = nn.Linear(hidden_dim, hidden_dim)
        self.sent_attn_dropout = nn.Dropout(dropout)
        self.sent_norm         = nn.LayerNorm(hidden_dim)

        # Level 2 — multi-head document attention
        self.doc_q            = nn.Linear(hidden_dim, hidden_dim)
        self.doc_k            = nn.Linear(hidden_dim, hidden_dim)
        self.doc_v            = nn.Linear(hidden_dim, hidden_dim)
        self.doc_out_proj     = nn.Linear(hidden_dim, hidden_dim)
        self.doc_attn_dropout = nn.Dropout(dropout)
        self.doc_norm         = nn.LayerNorm(hidden_dim)

        # Classifier
        self.norm = nn.LayerNorm(hidden_dim * 2)
        self.fc1  = nn.Linear(hidden_dim * 2, 512)
        self.act  = nn.GELU()
        self.drop = nn.Dropout(dropout)
        self.fc2  = nn.Linear(512, 3)

    def cls_pool(self, bert_output):
        # Uses [CLS] token — position 0
        return bert_output.last_hidden_state[:, 0, :]

    def multihead_sent_attention(self, claim_emb, sent_emb, sent_valid_mask):
        B, D, S, H = sent_emb.shape
        nh, hd     = self.num_heads, self.head_dim

        claim_exp  = claim_emb.unsqueeze(1).expand(-1, D, -1)
        claim_flat = claim_exp.reshape(B * D, H)
        sents_flat = sent_emb.reshape(B * D, S, H)

        Q = self.sent_q(claim_flat).view(B * D, 1, nh, hd).transpose(1, 2)
        K = self.sent_k(sents_flat).view(B * D, S, nh, hd).transpose(1, 2)
        V = self.sent_v(sents_flat).view(B * D, S, nh, hd).transpose(1, 2)

        scores    = torch.matmul(Q, K.transpose(-2, -1)) / (hd ** 0.5)
        mask_flat = (sent_valid_mask == 0).reshape(B * D, S)
        scores    = scores.masked_fill(
            mask_flat.unsqueeze(1).unsqueeze(2), -1e4
        )

        attn_weights = F.softmax(scores, dim=-1)
        nan_mask = torch.isnan(attn_weights)
        if nan_mask.any():
            attn_weights = torch.where(
                nan_mask, torch.zeros_like(attn_weights), attn_weights
            )

        attn_weights = self.sent_attn_dropout(attn_weights)
        out = torch.matmul(attn_weights, V)
        out = out.transpose(1, 2).reshape(B * D, 1, H).squeeze(1)
        out = self.sent_out_proj(out)
        out = self.sent_norm(out + claim_flat)  # residual connection
        return out.reshape(B, D, H)

    def multihead_doc_attention(self, claim_emb, doc_repr, doc_valid_mask):
        B, D, H = doc_repr.shape
        nh, hd  = self.num_heads, self.head_dim

        Q = self.doc_q(claim_emb).view(B, 1, nh, hd).transpose(1, 2)
        K = self.doc_k(doc_repr).view(B, D, nh, hd).transpose(1, 2)
        V = self.doc_v(doc_repr).view(B, D, nh, hd).transpose(1, 2)

        scores      = torch.matmul(Q, K.transpose(-2, -1)) / (hd ** 0.5)
        ignore_mask = (doc_valid_mask == 0)
        scores      = scores.masked_fill(
            ignore_mask.unsqueeze(1).unsqueeze(2), -1e4
        )

        attn_weights = F.softmax(scores, dim=-1)
        nan_mask = torch.isnan(attn_weights)
        if nan_mask.any():
            attn_weights = torch.where(
                nan_mask, torch.zeros_like(attn_weights), attn_weights
            )

        attn_weights = self.doc_attn_dropout(attn_weights)
        out = torch.matmul(attn_weights, V)
        out = out.transpose(1, 2).reshape(B, 1, H).squeeze(1)
        out = self.doc_out_proj(out)
        out = self.doc_norm(out + claim_emb)  # residual connection
        return out

    def forward(self, batch):
        claim_ids       = batch["claim_ids"]
        claim_mask      = batch["claim_mask"]
        sentence_ids    = batch["sentence_ids"]
        sentence_masks  = batch["sentence_masks"]
        sent_valid_mask = batch["sent_valid_mask"]
        doc_valid_mask  = batch["doc_valid_mask"]

        claim_out = self.bert(input_ids=claim_ids, attention_mask=claim_mask)
        claim_emb = self.cls_pool(claim_out)

        B, D, S, T = sentence_ids.shape
        flat_ids   = sentence_ids.view(B * D * S, T)
        flat_masks = sentence_masks.view(B * D * S, T)
        sent_out   = self.bert(input_ids=flat_ids, attention_mask=flat_masks)
        sent_emb   = self.cls_pool(sent_out).view(B, D, S, -1)

        doc_repr   = self.multihead_sent_attention(claim_emb, sent_emb, sent_valid_mask)
        final_repr = self.multihead_doc_attention(claim_emb, doc_repr, doc_valid_mask)

        combined = torch.cat([claim_emb, final_repr], dim=-1)
        x = self.norm(combined)
        x = self.fc1(x)
        x = self.act(x)
        x = self.drop(x)
        return self.fc2(x)


# ── Tokenizer ────────────────────────────────────────────────────
def load_tokenizer():
    return BertTokenizer.from_pretrained("bert-base-uncased")


# ── Load Model from Checkpoint ───────────────────────────────────
def load_model(checkpoint_path: str, device: torch.device):
    model = HierarchicalCAPModel()
    checkpoint = torch.load(checkpoint_path, map_location=device)

    if "model_state" in checkpoint:
        model.load_state_dict(checkpoint["model_state"])
    elif "model_state_dict" in checkpoint:
        model.load_state_dict(checkpoint["model_state_dict"])
    else:
        model.load_state_dict(checkpoint)

    model.to(device)
    model.eval()
    print("✅ Model loaded successfully!")
    return model


# ── Tokenize Input ───────────────────────────────────────────────
def tokenize_input(claim: str, documents: list, tokenizer, device):
    def tokenize_claim(text):
        enc = tokenizer(
            text, padding="max_length", truncation=True,
            max_length=CLAIM_TOKEN_LIMIT, return_tensors="pt"
        )
        return enc["input_ids"].squeeze(0), enc["attention_mask"].squeeze(0)

    def tokenize_sentence(text):
        enc = tokenizer(
            text, padding="max_length", truncation=True,
            max_length=SENTENCE_TOKEN_LIMIT, return_tensors="pt"
        )
        return enc["input_ids"].squeeze(0), enc["attention_mask"].squeeze(0)

    claim_ids, claim_mask = tokenize_claim(claim)

    sentence_ids    = torch.zeros(MAX_DOCS, MAX_SENTENCES_PER_DOC, SENTENCE_TOKEN_LIMIT, dtype=torch.long)
    sentence_masks  = torch.zeros(MAX_DOCS, MAX_SENTENCES_PER_DOC, SENTENCE_TOKEN_LIMIT, dtype=torch.long)
    sent_valid_mask = torch.zeros(MAX_DOCS, MAX_SENTENCES_PER_DOC, dtype=torch.float)
    doc_valid_mask  = torch.zeros(MAX_DOCS, dtype=torch.float)

    for d_idx, (doc_name, sentences) in enumerate(documents[:MAX_DOCS]):
        if not sentences:
            continue
        doc_valid_mask[d_idx] = 1.0
        for s_idx, sentence in enumerate(sentences[:MAX_SENTENCES_PER_DOC]):
            if not sentence.strip():
                continue
            ids, mask = tokenize_sentence(sentence)
            sentence_ids[d_idx, s_idx]    = ids
            sentence_masks[d_idx, s_idx]  = mask
            sent_valid_mask[d_idx, s_idx] = 1.0

    return {
        "claim_ids":        claim_ids.unsqueeze(0).to(device),
        "claim_mask":       claim_mask.unsqueeze(0).to(device),
        "sentence_ids":     sentence_ids.unsqueeze(0).to(device),
        "sentence_masks":   sentence_masks.unsqueeze(0).to(device),
        "sent_valid_mask":  sent_valid_mask.unsqueeze(0).to(device),
        "doc_valid_mask":   doc_valid_mask.unsqueeze(0).to(device),
    }


# ── Run Inference ────────────────────────────────────────────────
def predict(claim: str, documents: list, model, tokenizer, device):
    batch = tokenize_input(claim, documents, tokenizer, device)
    with torch.no_grad():
        logits = model(batch)
    probs      = torch.softmax(logits, dim=-1).squeeze(0)
    pred_idx   = torch.argmax(probs).item()
    confidence = probs[pred_idx].item()
    label      = LABEL_MAP[pred_idx]
    breakdown  = {
        "SUPPORTS":        round(probs[0].item(), 4),
        "REFUTES":         round(probs[1].item(), 4),
        "NOT ENOUGH INFO": round(probs[2].item(), 4),
    }
    return label, confidence, breakdown