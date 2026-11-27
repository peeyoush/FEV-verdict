"""Claim tokenization used by the existing BM25 search."""

STOPWORDS = {
    "the", "a", "an", "is", "are", "was", "were", "in",
    "on", "at", "of", "and", "or", "to", "for", "it",
    "there", "that", "this", "with", "by", "from", "as",
    "be", "been", "has", "have", "had", "not", "but",
    "so", "if", "than", "then", "their",
    # Weak adjectives were already omitted from the retrieval query.
    "smallest", "largest", "biggest", "tallest", "shortest",
    "oldest", "newest", "first", "last", "only", "most", "least",
}


def tokenize_query(claim: str) -> list[str]:
    """Apply the current lowercase, edge-punctuation and stopword rules."""
    tokens = []

    for word in claim.lower().split():
        clean_word = word.strip(".,!?\"'")
        if clean_word.isdigit():
            tokens.append(clean_word)
        elif clean_word not in STOPWORDS and len(clean_word) > 1:
            tokens.append(clean_word)

    return tokens


def extract_claim_numbers(claim: str) -> set[str]:
    """Extract integer tokens using the existing numeric-match rule."""
    claim_numbers = set()

    for word in claim.lower().split():
        number = word.strip(".,")
        if number.isdigit():
            claim_numbers.add(number)

    return claim_numbers
