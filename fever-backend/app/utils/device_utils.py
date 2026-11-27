"""PyTorch device selection helpers."""

import torch


def get_torch_device() -> torch.device:
    """Use CUDA when available and otherwise keep the existing CPU fallback."""
    if torch.cuda.is_available():
        return torch.device("cuda")

    return torch.device("cpu")
