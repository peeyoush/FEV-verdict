"""Select the same title-ranked and single-term bonus pages as before."""


def select_document_indices(
    bm25_index,
    query_tokens: list[str],
    top_k_docs: int,
) -> list[int]:
    """Keep the original top-title plus up-to-two-bonus selection behavior."""
    document_scores = bm25_index.get_scores(query_tokens)
    top_indices = sorted(
        range(len(document_scores)),
        key=lambda index: document_scores[index],
        reverse=True,
    )[:top_k_docs]

    bonus_indices = []
    for token in query_tokens:
        if len(token) > 3:
            token_scores = bm25_index.get_scores([token])
            best_index = max(
                range(len(token_scores)),
                key=lambda index: token_scores[index],
            )

            if best_index not in top_indices:
                bonus_indices.append(best_index)

    combined_indices = list(
        dict.fromkeys(top_indices + bonus_indices)
    )
    return combined_indices[: top_k_docs + 2]
