# FEVER Verdict backend

The backend is split into API, configuration, retrieval, model, and service
modules. The original root-level startup command remains supported:

```powershell
cd D:\Actual-Projects\FEV-verdict\fever-backend
python -m uvicorn main:app --reload
```

The application loads the existing tokenizer, HCAP checkpoint, Wikipedia
cache, and BM25 title index during FastAPI startup. The large model and
Wikipedia files stay in their original locations.

## Runtime configuration

Defaults are relative to this backend directory. Optional environment
variables are:

| Variable | Default | Purpose |
| --- | --- | --- |
| `FEVER_MODEL_NAME` | `bert-base-uncased` | BERT tokenizer and encoder name |
| `FEVER_CHECKPOINT_PATH` | `hcap_best_checkpoint.pt` | Existing HCAP checkpoint |
| `FEVER_WIKI_DIR` | `wiki-pages/wiki-pages` | Source Wikipedia JSONL directory, used when no cache exists |
| `FEVER_WIKI_CACHE_PATH` | `wiki_cache.pkl` | Existing serialized Wikipedia page cache |
| `FEVER_CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed frontend origins |
| `FEVER_LOG_LEVEL` | `INFO` | Python logging level |

Relative file paths are resolved against the backend directory. The default
CORS origin and `/predict` contract are unchanged.

## API

`POST /predict` accepts `{"claim": "..."}` and returns the existing
`label`, `confidence`, `breakdown`, and `evidence` fields. `GET /` retains the
existing health response. The prediction service and frontend response fields
remain unchanged.

## Module responsibilities

- `app/main.py` creates the FastAPI application, configures CORS, and mounts
  routes.
- `app/core/` owns settings, logging, startup resource creation, and lifecycle.
- `app/api/` owns the HTTP route and request dependency.
- `app/schemas/` defines the unchanged request, response, and evidence models.
- `app/services/verification_service.py` coordinates retrieval, inference,
  and response formatting.
- `app/retrieval/` contains Wikipedia cache I/O, query preprocessing, the
  title BM25 wrapper, document selection, sentence ranking, and text cleanup.
  Its ranking and evidence-selection behavior is preserved in this phase.
- `app/ml/` loads the existing tokenizer/checkpoint and prepares model inputs.
- `app/ml/hcap/model.py` contains the existing HCAP architecture and layer
  names required by the checkpoint.
- `app/utils/` contains small runtime helpers such as device selection.
- Root-level `main.py`, `model.py`, and `retrieval.py` preserve the old import
  and startup entry points.

## Tests

Run the lightweight contract and utility tests from this directory:

```powershell
python -m pytest
```

The integration check uses a stub prediction service, so it does not load the
multi-gigabyte checkpoint or Wikipedia cache. Full-resource startup and the
India/Kathmandu baseline can be rerun with:

```powershell
python -m scripts.check_phase1_runtime
```

That check loads the existing runtime assets through FastAPI's startup
lifespan and compares the returned result with the Phase 0 baseline.
