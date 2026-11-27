"""Evidence item returned with a claim prediction."""

from pydantic import BaseModel


class EvidenceItem(BaseModel):
    doc: str
    sentence: str
    score: float
