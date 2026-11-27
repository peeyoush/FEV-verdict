"""Prepare claim/evidence tensors and run HCAP inference."""

import logging
from typing import Sequence

import torch
from transformers import BertTokenizer

from app.core.config import (
    CLAIM_TOKEN_LIMIT,
    MAX_DOCS,
    MAX_SENTENCES_PER_DOC,
    SENTENCE_TOKEN_LIMIT,
)
from app.ml.hcap.model import HierarchicalCAPModel, LABEL_MAP

logger = logging.getLogger(__name__)

EvidenceDocument = tuple[str, Sequence[str]]


def tokenize_input(
    claim: str,
    documents: Sequence[EvidenceDocument],
    tokenizer: BertTokenizer,
    device: torch.device,
) -> dict[str, torch.Tensor]:
    """Build the same fixed-size tensors expected by the HCAP checkpoint."""
    def tokenize_claim(text: str) -> tuple[torch.Tensor, torch.Tensor]:
        encoded_claim = tokenizer(
            text,
            padding="max_length",
            truncation=True,
            max_length=CLAIM_TOKEN_LIMIT,
            return_tensors="pt",
        )
        return (
            encoded_claim["input_ids"].squeeze(0),
            encoded_claim["attention_mask"].squeeze(0),
        )

    def tokenize_sentence(text: str) -> tuple[torch.Tensor, torch.Tensor]:
        encoded_sentence = tokenizer(
            text,
            padding="max_length",
            truncation=True,
            max_length=SENTENCE_TOKEN_LIMIT,
            return_tensors="pt",
        )
        return (
            encoded_sentence["input_ids"].squeeze(0),
            encoded_sentence["attention_mask"].squeeze(0),
        )

    claim_ids, claim_mask = tokenize_claim(claim)
    sentence_ids = torch.zeros(
        MAX_DOCS,
        MAX_SENTENCES_PER_DOC,
        SENTENCE_TOKEN_LIMIT,
        dtype=torch.long,
    )
    sentence_masks = torch.zeros(
        MAX_DOCS,
        MAX_SENTENCES_PER_DOC,
        SENTENCE_TOKEN_LIMIT,
        dtype=torch.long,
    )
    sentence_valid_mask = torch.zeros(
        MAX_DOCS,
        MAX_SENTENCES_PER_DOC,
        dtype=torch.float,
    )
    document_valid_mask = torch.zeros(MAX_DOCS, dtype=torch.float)

    for document_index, (document_name, sentences) in enumerate(
        documents[:MAX_DOCS]
    ):
        if not sentences:
            continue

        document_valid_mask[document_index] = 1.0

        for sentence_index, sentence in enumerate(
            sentences[:MAX_SENTENCES_PER_DOC]
        ):
            if not sentence.strip():
                continue

            token_ids, attention_mask = tokenize_sentence(sentence)
            sentence_ids[document_index, sentence_index] = token_ids
            sentence_masks[document_index, sentence_index] = attention_mask
            sentence_valid_mask[document_index, sentence_index] = 1.0

    return {
        "claim_ids": claim_ids.unsqueeze(0).to(device),
        "claim_mask": claim_mask.unsqueeze(0).to(device),
        "sentence_ids": sentence_ids.unsqueeze(0).to(device),
        "sentence_masks": sentence_masks.unsqueeze(0).to(device),
        "sent_valid_mask": sentence_valid_mask.unsqueeze(0).to(device),
        "doc_valid_mask": document_valid_mask.unsqueeze(0).to(device),
    }


def predict(
    claim: str,
    documents: Sequence[EvidenceDocument],
    model: HierarchicalCAPModel,
    tokenizer: BertTokenizer,
    device: torch.device,
) -> tuple[str, float, dict[str, float]]:
    """Return the label, maximum softmax score, and three class scores."""
    logger.info("Preparing HCAP tensors")
    batch = tokenize_input(claim, documents, tokenizer, device)

    logger.info("Running HCAP inference")
    with torch.no_grad():
        logits = model(batch)

    probabilities = torch.softmax(logits, dim=-1).squeeze(0)
    predicted_index = torch.argmax(probabilities).item()
    confidence = probabilities[predicted_index].item()
    label = LABEL_MAP[predicted_index]
    breakdown = {
        "SUPPORTS": round(probabilities[0].item(), 4),
        "REFUTES": round(probabilities[1].item(), 4),
        "NOT ENOUGH INFO": round(probabilities[2].item(), 4),
    }

    return label, confidence, breakdown
