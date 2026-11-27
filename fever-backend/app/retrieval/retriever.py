"""Coordinate page-title search and per-page sentence ranking."""

import logging

from app.core.config import TOP_K_DOCS, TOP_K_SENTENCES
from .bm25_index import Bm25TitleIndex
from .evidence_selector import select_document_indices
from .query_preprocessor import extract_claim_numbers, tokenize_query
from .sentence_ranker import rank_sentences

logger = logging.getLogger(__name__)


class FeverRetriever:
    """Retrieve candidate FEVER pages using the original BM25 behavior."""

    def __init__(self, page_to_lines: dict[str, list[str]]) -> None:
        self.page_to_lines = page_to_lines
        self.titles = list(page_to_lines.keys())

        logger.info("Building BM25 index over page titles")
        self.title_index = Bm25TitleIndex(self.titles)
        # Keep the old attribute available to existing callers.
        self.bm25 = self.title_index.bm25
        logger.info("BM25 index built over %d pages", len(self.titles))

    def retrieve(
        self,
        claim: str,
        top_k_docs: int = TOP_K_DOCS,
        top_k_sents: int = TOP_K_SENTENCES,
    ) -> list[tuple[str, list[str]]]:
        """Return candidate page titles paired with selected sentences."""
        query_tokens = tokenize_query(claim)
        claim_numbers = extract_claim_numbers(claim)
        logger.info("Query tokens: %s", query_tokens)

        selected_indices = select_document_indices(
            self.title_index,
            query_tokens,
            top_k_docs,
        )
        documents = []

        for document_index in selected_indices:
            title = self.titles[document_index]
            page_sentences = self.page_to_lines[title]
            selected_sentences = rank_sentences(
                page_sentences,
                query_tokens,
                claim_numbers,
                top_k_sents,
            )
            documents.append((title, selected_sentences))
            logger.info(
                "Retrieved page %s with %d candidate sentences",
                title,
                len(selected_sentences),
            )

        return documents
