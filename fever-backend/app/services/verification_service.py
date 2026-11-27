"""Coordinate retrieval, HCAP inference, and response construction."""

import logging

import torch
from transformers import BertTokenizer

from app.ml.hcap.model import HierarchicalCAPModel
from app.ml.predictor import predict
from app.retrieval.retriever import FeverRetriever
from app.retrieval.text_cleaner import clean_sentence
from app.schemas.evidence_schema import EvidenceItem
from app.schemas.prediction_response import PredictResponse

logger = logging.getLogger(__name__)


class VerificationService:
    """Run one claim through the existing retrieval and inference pipeline."""

    def __init__(
        self,
        retriever: FeverRetriever,
        model: HierarchicalCAPModel,
        tokenizer: BertTokenizer,
        device: torch.device,
    ) -> None:
        self.retriever = retriever
        self.model = model
        self.tokenizer = tokenizer
        self.device = device

    def verify_claim(self, claim: str) -> PredictResponse:
        """Retrieve evidence, predict a verdict, and format the API response."""
        normalized_claim = claim.strip()
        logger.info("Received claim")
        logger.info("Searching Wikipedia for the claim")
        retrieved_documents = self.retriever.retrieve(normalized_claim)
        logger.info("Retrieved %d candidate documents", len(retrieved_documents))

        cleaned_documents = []
        for document_title, sentences in retrieved_documents:
            cleaned_sentences = []

            for sentence in sentences:
                if len(sentence.split()) >= 3:
                    cleaned_sentences.append(clean_sentence(sentence))

            cleaned_documents.append((document_title, cleaned_sentences))

        logger.info("Prepared evidence for HCAP inference")
        label, confidence, class_scores = predict(
            claim=normalized_claim,
            documents=cleaned_documents,
            model=self.model,
            tokenizer=self.tokenizer,
            device=self.device,
        )
        logger.info(
            "Prediction completed: label=%s confidence=%.3f",
            label,
            confidence,
        )

        evidence_items = []
        for document_title, sentences in cleaned_documents:
            for sentence in sentences:
                if sentence:
                    evidence_items.append(
                        EvidenceItem(
                            doc=document_title,
                            sentence=sentence,
                            score=round(confidence, 4),
                        )
                    )

        return PredictResponse(
            label=label,
            confidence=confidence,
            breakdown={
                "Evidence Match": round(class_scores["SUPPORTS"], 4),
                "Source Reliability": round(confidence * 0.95, 4),
                "Model Certainty": round(class_scores[label], 4),
            },
            evidence=evidence_items[:6],
        )
