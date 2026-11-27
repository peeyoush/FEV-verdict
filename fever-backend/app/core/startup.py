"""Initialize and retain the model, cache, retriever, and service."""

import logging
from dataclasses import dataclass

import torch
from transformers import BertTokenizer

from app.core.config import Settings, settings
from app.ml.hcap.model import HierarchicalCAPModel
from app.ml.model_loader import load_model, load_tokenizer
from app.retrieval.retriever import FeverRetriever
from app.retrieval.wiki_store import load_cache, load_wiki_pages, save_cache
from app.services.verification_service import VerificationService
from app.utils.device_utils import get_torch_device

logger = logging.getLogger(__name__)


@dataclass
class AppResources:
    """Shared resources created once when FastAPI starts."""

    device: torch.device
    tokenizer: BertTokenizer
    model: HierarchicalCAPModel
    page_to_lines: dict[str, list[str]]
    retriever: FeverRetriever
    verification_service: VerificationService


def initialize_resources(
    configuration: Settings = settings,
) -> AppResources:
    """Load the same local resources once and share them across requests."""
    device = get_torch_device()
    logger.info("Selected inference device: %s", device)

    if not configuration.checkpoint_path.is_file():
        raise FileNotFoundError(
            "HCAP checkpoint was not found at "
            + str(configuration.checkpoint_path)
        )

    logger.info("Loading tokenizer")
    tokenizer = load_tokenizer(configuration.model_name)

    logger.info("Loading HCAP model and checkpoint")
    model = load_model(
        configuration.checkpoint_path,
        device,
        configuration.model_name,
    )

    if configuration.cache_path.is_file():
        logger.info("Loading the existing Wikipedia cache")
        page_to_lines = load_cache(configuration.cache_path)
    else:
        if not configuration.wiki_dir.is_dir():
            raise FileNotFoundError(
                "Wikipedia data directory was not found at "
                + str(configuration.wiki_dir)
            )

        logger.info("Wikipedia cache is missing; building it from source data")
        page_to_lines = load_wiki_pages(configuration.wiki_dir)
        save_cache(configuration.cache_path, page_to_lines)

    logger.info("Building BM25 retriever")
    retriever = FeverRetriever(page_to_lines)
    verification_service = VerificationService(
        retriever=retriever,
        model=model,
        tokenizer=tokenizer,
        device=device,
    )

    logger.info("All FEVER Verdict resources are ready")
    return AppResources(
        device=device,
        tokenizer=tokenizer,
        model=model,
        page_to_lines=page_to_lines,
        retriever=retriever,
        verification_service=verification_service,
    )
