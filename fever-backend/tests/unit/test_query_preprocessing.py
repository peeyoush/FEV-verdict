from app.retrieval.query_preprocessor import (
    extract_claim_numbers,
    tokenize_query,
)


def test_query_tokens_match_existing_rules() -> None:
    claim = "The capital of India is Kathmandu, in 2024."

    assert tokenize_query(claim) == ["capital", "india", "kathmandu", "2024"]
    assert extract_claim_numbers(claim) == {"2024"}
