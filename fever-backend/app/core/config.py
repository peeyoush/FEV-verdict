"""Central application settings and fixed model/retrieval limits."""

import os
from dataclasses import dataclass
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[2]

# These values match the preprocessing and model limits used by the current
# trained checkpoint. They are constants so inference behavior stays stable.
TOP_K_DOCS = 5
TOP_K_SENTENCES = 5
MAX_DOCS = 3
MAX_SENTENCES_PER_DOC = 4
CLAIM_TOKEN_LIMIT = 64
SENTENCE_TOKEN_LIMIT = 128

DEFAULT_MODEL_NAME = "bert-base-uncased"
DEFAULT_FRONTEND_ORIGIN = "http://localhost:3000"


def _resolve_backend_path(environment_name: str, default_path: Path) -> Path:
    """Resolve a configured path, anchoring relative values to the backend."""
    configured_value = os.getenv(environment_name)

    if configured_value:
        candidate_path = Path(configured_value).expanduser()
    else:
        candidate_path = default_path

    if not candidate_path.is_absolute():
        candidate_path = BACKEND_ROOT / candidate_path

    return candidate_path.resolve()


def _read_cors_origins() -> tuple[str, ...]:
    """Read comma-separated origins while preserving the existing default."""
    configured_origins = os.getenv("FEVER_CORS_ORIGINS")

    if not configured_origins:
        return (DEFAULT_FRONTEND_ORIGIN,)

    origins = tuple(
        origin.strip()
        for origin in configured_origins.split(",")
        if origin.strip()
    )

    return origins or (DEFAULT_FRONTEND_ORIGIN,)


@dataclass(frozen=True)
class Settings:
    """Paths and runtime settings shared by the application."""

    model_name: str
    checkpoint_path: Path
    wiki_dir: Path
    cache_path: Path
    cors_origins: tuple[str, ...]
    log_level: str


def load_settings() -> Settings:
    """Build settings from environment variables and existing default paths."""
    return Settings(
        model_name=os.getenv("FEVER_MODEL_NAME", DEFAULT_MODEL_NAME),
        checkpoint_path=_resolve_backend_path(
            "FEVER_CHECKPOINT_PATH",
            BACKEND_ROOT / "hcap_best_checkpoint.pt",
        ),
        wiki_dir=_resolve_backend_path(
            "FEVER_WIKI_DIR",
            BACKEND_ROOT / "wiki-pages" / "wiki-pages",
        ),
        cache_path=_resolve_backend_path(
            "FEVER_WIKI_CACHE_PATH",
            BACKEND_ROOT / "wiki_cache.pkl",
        ),
        cors_origins=_read_cors_origins(),
        log_level=os.getenv("FEVER_LOG_LEVEL", "INFO").upper(),
    )


settings = load_settings()
