"""Consistent logging setup for startup and request processing."""

import logging


def configure_logging(log_level: str) -> None:
    """Configure readable console logs without changing application behavior."""
    logging.basicConfig(
        level=log_level,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
