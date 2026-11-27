"""Request dependencies for shared application resources."""

from fastapi import Request

from app.services.verification_service import VerificationService


def get_verification_service(request: Request) -> VerificationService:
    """Return the single service initialized during application startup."""
    resources = getattr(request.app.state, "resources", None)

    if resources is None:
        raise RuntimeError("FEVER Verdict resources are not initialized")

    return resources.verification_service
