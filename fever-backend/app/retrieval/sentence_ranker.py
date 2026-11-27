"""Rank candidate sentences with the existing per-page BM25 procedure."""

from rank_bm25 import BM25Okapi


def rank_sentences(
    sentences: list[str],
    query_tokens: list[str],
    claim_numbers: set[str],
    top_k_sentences: int,
) -> list[str]:
    """Return the current top sentences in their original page order."""
    if len(sentences) <= top_k_sentences:
        return sentences

    tokenized_sentences = [sentence.lower().split() for sentence in sentences]
    sentence_bm25 = BM25Okapi(tokenized_sentences)
    sentence_scores = sentence_bm25.get_scores(query_tokens)

    # Preserve the existing numeric boost exactly; retrieval tuning belongs to
    # a later phase after this architecture has been verified for parity.
    for index, sentence in enumerate(sentences):
        sentence_words = set(sentence.lower().split())
        if claim_numbers & sentence_words:
            sentence_scores[index] *= 2.0

    top_sentence_indices = sorted(
        range(len(sentence_scores)),
        key=lambda index: sentence_scores[index],
        reverse=True,
    )[:top_k_sentences]

    # The original implementation restores source order before inference.
    return [sentences[index] for index in sorted(top_sentence_indices)]
