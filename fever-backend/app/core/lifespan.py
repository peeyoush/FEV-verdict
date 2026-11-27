"""FastAPI startup and shutdown lifecycle."""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.config import settings
from app.core.logging_config import configure_logging
from app.core.startup import initialize_resources

logger = logging.getLogger(__name__)


@asynccontextmanager
async def application_lifespan(application: FastAPI) -> AsyncIterator[None]:
    """Load shared resources before serving and release references at shutdown."""
    configure_logging(settings.log_level)
    logger.info("Starting FEVER Verdict API")

    try:
        application.state.resources = initialize_resources(settings)
        yield
    except Exception:
        logger.exception("FEVER Verdict startup or request lifecycle failed")
        raise
    finally:
        application.state.resources = None
        logger.info("FEVER Verdict API shutdown complete")
