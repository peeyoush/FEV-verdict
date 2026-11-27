"""FastAPI application factory and health endpoint."""

from collections.abc import Callable
from typing import AsyncContextManager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.prediction import router as prediction_router
from app.core.config import settings
from app.core.lifespan import application_lifespan

LifespanHandler = Callable[[FastAPI], AsyncContextManager[None]]


def create_app(
    lifespan_handler: LifespanHandler | None = None,
) -> FastAPI:
    """Create the app while allowing lightweight API tests to inject lifespan."""
    selected_lifespan = (
        application_lifespan
        if lifespan_handler is None
        else lifespan_handler
    )
    application = FastAPI(lifespan=selected_lifespan)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=list(settings.cors_origins),
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.include_router(prediction_router)

    @application.get("/")
    def root():
        return {"status": "FEVER Verdict API is running!"}

    return application


app = create_app()
