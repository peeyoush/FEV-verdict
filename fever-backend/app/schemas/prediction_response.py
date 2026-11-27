"""Response model for POST /predict."""

from pydantic import BaseModel

from .evidence_schema import EvidenceItem


class PredictResponse(BaseModel):
    label: str
    confidence: float
    breakdown: dict
    evidence: list[EvidenceItem]
