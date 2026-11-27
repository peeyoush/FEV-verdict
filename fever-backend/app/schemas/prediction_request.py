"""Request model for POST /predict."""

from pydantic import BaseModel


class ClaimRequest(BaseModel):
    claim: str
