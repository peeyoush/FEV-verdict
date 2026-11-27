"""Run the original large-resource startup and baseline prediction checks."""

import math

from fastapi.testclient import TestClient

from app.ml.hcap.model import HierarchicalCAPModel
from main import app

BASELINE_CLAIM = "The capital of India is Kathmandu."
BASELINE_LABEL = "SUPPORTS"
BASELINE_CONFIDENCE = 0.9840756058692932
BASELINE_EVIDENCE_DOCUMENTS = ["Kathmandu"] * 5 + ["Asan,_Kathmandu"]


def main() -> None:
    """Load production assets, call /predict, and compare the known baseline."""
    with TestClient(app) as client:
        resources = app.state.resources
        assert isinstance(resources.model, HierarchicalCAPModel)
        assert not resources.model.training
        assert resources.tokenizer is not None
        assert resources.page_to_lines
        assert "New_Delhi" in resources.page_to_lines
        assert len(resources.retriever.titles) == len(resources.page_to_lines)
        assert resources.retriever.bm25 is not None

        health_response = client.get("/")
        assert health_response.status_code == 200

        prediction_response = client.post(
            "/predict",
            json={"claim": BASELINE_CLAIM},
        )
        assert prediction_response.status_code == 200
        prediction = prediction_response.json()

        assert set(prediction) == {
            "label",
            "confidence",
            "breakdown",
            "evidence",
        }
        assert prediction["label"] == BASELINE_LABEL
        assert math.isclose(
            prediction["confidence"],
            BASELINE_CONFIDENCE,
            rel_tol=0,
            abs_tol=1e-6,
        )
        assert [
            evidence["doc"] for evidence in prediction["evidence"]
        ] == BASELINE_EVIDENCE_DOCUMENTS

        print("FastAPI lifespan: passed", flush=True)
        print("Model and tokenizer: loaded", flush=True)
        print(
            f"Wikipedia cache: loaded {len(resources.page_to_lines)} pages",
            flush=True,
        )
        print(
            "BM25 title index: initialized "
            f"{len(resources.retriever.titles)} pages",
            flush=True,
        )
        print("POST /predict schema: unchanged fields", flush=True)
        print(
            "India/Kathmandu baseline: matched; "
            f"label={prediction['label']}, "
            f"confidence={prediction['confidence']:.16f}, "
            f"evidence_documents={BASELINE_EVIDENCE_DOCUMENTS}",
            flush=True,
        )


if __name__ == "__main__":
    main()
