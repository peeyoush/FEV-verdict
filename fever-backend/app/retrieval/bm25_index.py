"""BM25 index over the existing Wikipedia page-title corpus."""

from rank_bm25 import BM25Okapi


class Bm25TitleIndex:
    """Build and query the same BM25Okapi title index as the old retriever."""

    def __init__(self, titles: list[str]) -> None:
        self.titles = titles
        tokenized_titles = [title.lower().split("_") for title in titles]
        self.bm25 = BM25Okapi(tokenized_titles)

    def get_scores(self, query_tokens: list[str]):
        """Return raw BM25 scores for the supplied query tokens."""
        return self.bm25.get_scores(query_tokens)
