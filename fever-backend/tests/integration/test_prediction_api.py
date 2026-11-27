from contextlib import asynccontextmanager

from fastapi.testclient import TestClient
from uvicorn.importer import import_from_string

from app.api.dependencies import get_verification_service
from app.main import create_app
from app.schemas.evidence_schema import EvidenceItem
from app.schemas.prediction_response import PredictResponse
from main import app as compatibility_app


class StubVerificationService:
    """Return a fixed prediction without loading production model assets."""

    def verify_claim(self, claim: str) -> PredictResponse:
        assert claim == "The capital of India is Kathmandu."
        return PredictResponse(
            label="SUPPORTS",
            confidence=0.9840756058692932,
            breakdown={
                "Evidence Match": 0.9841,
                "Source Reliability": 0.9349,
                "Model Certainty": 0.9841,
            },
            evidence=[
                EvidenceItem(
                    doc="Kathmandu",
                    sentence="Kathmandu is the capital of Nepal.",
                    score=0.9841,
                )
            ],
        )


@asynccontextmanager
async def no_resource_lifespan(_application):
    """Keep this API contract test independent from large runtime assets."""
    yield


def test_predict_contract_and_frontend_cors() -> None:
    assert import_from_string("main:app") is compatibility_app
    application = create_app(lifespan_handler=no_resource_lifespan)
    application.dependency_overrides[get_verification_service] = (
        StubVerificationService
    )

    with TestClient(application) as client:
        openapi = client.get("/openapi.json").json()
        schemas = openapi["components"]["schemas"]
        assert set(schemas["ClaimRequest"]["properties"]) == {"claim"}
        assert set(schemas["PredictResponse"]["properties"]) == {
            "label",
            "confidence",
            "breakdown",
            "evidence",
        }
        assert schemas["PredictResponse"]["properties"]["breakdown"] == {
            "additionalProperties": True,
            "type": "object",
            "title": "Breakdown",
        }
        assert set(schemas["EvidenceItem"]["properties"]) == {
            "doc",
            "sentence",
            "score",
        }
        assert "description" not in openapi["paths"]["/predict"]["post"]

        response = client.post(
            "/predict",
            json={"claim": "The capital of India is Kathmandu."},
        )
        assert response.status_code == 200
        assert response.json() == {
            "label": "SUPPORTS",
            "confidence": 0.9840756058692932,
            "breakdown": {
                "Evidence Match": 0.9841,
                "Source Reliability": 0.9349,
                "Model Certainty": 0.9841,
            },
            "evidence": [
                {
                    "doc": "Kathmandu",
                    "sentence": "Kathmandu is the capital of Nepal.",
                    "score": 0.9841,
                }
            ],
        }

        preflight = client.options(
            "/predict",
            headers={
                "Origin": "http://localhost:3000",
                "Access-Control-Request-Method": "POST",
            },
        )
        assert preflight.status_code == 200
        assert preflight.headers["access-control-allow-origin"] == (
            "http://localhost:3000"
        )
