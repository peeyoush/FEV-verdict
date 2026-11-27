"""Claim prediction endpoint."""

import logging

from fastapi import APIRouter, Depends

from app.api.dependencies import get_verification_service
from app.schemas.prediction_request import ClaimRequest
from app.schemas.prediction_response import PredictResponse
from app.services.verification_service import VerificationService

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/predict", response_model=PredictResponse)
def predict_claim(
    request: ClaimRequest,
    verification_service: VerificationService = Depends(
        get_verification_service
    ),
) -> PredictResponse:
    try:
        return verification_service.verify_claim(request.claim)
    except Exception:
        logger.exception("Claim prediction failed")
        raise
