"""Load the existing BERT tokenizer and HCAP checkpoint."""

import logging
from pathlib import Path

import torch
from transformers import BertTokenizer

from app.core.config import DEFAULT_MODEL_NAME
from app.ml.hcap.model import HierarchicalCAPModel

logger = logging.getLogger(__name__)


def load_tokenizer(model_name: str = DEFAULT_MODEL_NAME) -> BertTokenizer:
    """Load the tokenizer expected by the current model."""
    logger.info("Loading tokenizer %s", model_name)
    return BertTokenizer.from_pretrained(model_name)


def load_model(
    checkpoint_path: str | Path,
    device: torch.device,
    model_name: str = DEFAULT_MODEL_NAME,
) -> HierarchicalCAPModel:
    """Create the unchanged HCAP model and load its existing checkpoint."""
    logger.info("Loading HCAP model based on %s", model_name)
    model = HierarchicalCAPModel(model_name=model_name)

    checkpoint = torch.load(checkpoint_path, map_location=device)

    if "model_state" in checkpoint:
        model.load_state_dict(checkpoint["model_state"])
    elif "model_state_dict" in checkpoint:
        model.load_state_dict(checkpoint["model_state_dict"])
    else:
        model.load_state_dict(checkpoint)

    model.to(device)
    model.eval()
    logger.info("HCAP checkpoint loaded from %s", checkpoint_path)
    return model
