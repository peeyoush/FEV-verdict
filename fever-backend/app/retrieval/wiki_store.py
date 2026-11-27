"""Read and write the existing FEVER Wikipedia cache."""

import json
import logging
import os
import pickle
from pathlib import Path

logger = logging.getLogger(__name__)


def load_wiki_pages(wiki_dir: str | Path) -> dict[str, list[str]]:
    """Read FEVER JSONL page files and retain their sentence text."""
    wiki_directory = os.fspath(wiki_dir)
    page_to_sentences: dict[str, list[str]] = {}
    logger.info("Loading Wikipedia pages from %s", wiki_directory)

    for filename in os.listdir(wiki_directory):
        if not filename.endswith(".jsonl"):
            continue

        file_path = os.path.join(wiki_directory, filename)

        with open(file_path, "r", encoding="utf-8") as wiki_file:
            for line_number, raw_line in enumerate(wiki_file, start=1):
                line = raw_line.strip()
                if not line:
                    continue

                try:
                    page = json.loads(line)
                    title = page.get("id", "")
                    raw_lines = page.get("lines", "")
                    sentences = []

                    for raw_page_line in raw_lines.split("\n"):
                        parts = raw_page_line.split("\t")
                        if len(parts) >= 2:
                            sentence = parts[1].strip()
                            if sentence:
                                sentences.append(sentence)

                    if title and sentences:
                        page_to_sentences[title] = sentences
                except Exception:
                    # The original loader skipped malformed rows. Keep that
                    # behavior while allowing details at debug log level.
                    logger.debug(
                        "Skipping malformed Wikipedia row %s:%d",
                        file_path,
                        line_number,
                        exc_info=True,
                    )

    logger.info("Loaded %d Wikipedia pages", len(page_to_sentences))
    return page_to_sentences


def save_cache(cache_path: str | Path, page_to_sentences: dict[str, list[str]]) -> None:
    """Serialize the same title-to-sentences mapping used by the old backend."""
    cache_file_path = os.fspath(cache_path)

    with open(cache_file_path, "wb") as cache_file:
        pickle.dump(page_to_sentences, cache_file)

    logger.info("Saved Wikipedia cache to %s", cache_file_path)


def load_cache(cache_path: str | Path) -> dict[str, list[str]]:
    """Load the existing pickle cache without rewriting or copying it."""
    cache_file_path = os.fspath(cache_path)

    with open(cache_file_path, "rb") as cache_file:
        page_to_sentences = pickle.load(cache_file)

    logger.info(
        "Loaded Wikipedia cache from %s (%d pages)",
        cache_file_path,
        len(page_to_sentences),
    )
    return page_to_sentences
