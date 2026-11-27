"""Backward-compatible exports for the refactored HCAP modules."""

from app.core.config import (
    CLAIM_TOKEN_LIMIT,
    MAX_DOCS,
    MAX_SENTENCES_PER_DOC,
    SENTENCE_TOKEN_LIMIT,
)
from app.ml.hcap.model import HierarchicalCAPModel, LABEL_MAP
from app.ml.model_loader import load_model, load_tokenizer
from app.ml.predictor import predict, tokenize_input

__all__ = [
    "CLAIM_TOKEN_LIMIT",
    "MAX_DOCS",
    "MAX_SENTENCES_PER_DOC",
    "SENTENCE_TOKEN_LIMIT",
    "HierarchicalCAPModel",
    "LABEL_MAP",
    "load_model",
    "load_tokenizer",
    "predict",
    "tokenize_input",
]
