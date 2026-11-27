"""Backward-compatible exports for the refactored retrieval modules."""

from app.core.config import TOP_K_DOCS, TOP_K_SENTENCES
from app.retrieval.query_preprocessor import (
    extract_claim_numbers,
    tokenize_query,
)
from app.retrieval.retriever import FeverRetriever
from app.retrieval.sentence_ranker import rank_sentences
from app.retrieval.text_cleaner import clean_sentence
from app.retrieval.wiki_store import load_cache, load_wiki_pages, save_cache

__all__ = [
    "TOP_K_DOCS",
    "TOP_K_SENTENCES",
    "FeverRetriever",
    "tokenize_query",
    "extract_claim_numbers",
    "rank_sentences",
    "clean_sentence",
    "load_cache",
    "load_wiki_pages",
    "save_cache",
]
