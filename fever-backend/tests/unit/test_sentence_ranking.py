from app.retrieval.sentence_ranker import rank_sentences


def test_zero_score_ties_keep_the_first_sentences_in_source_order() -> None:
    sentences = [f"Unrelated sentence number {index}." for index in range(7)]

    assert rank_sentences(
        sentences=sentences,
        query_tokens=["missing-term"],
        claim_numbers=set(),
        top_k_sentences=5,
    ) == sentences[:5]


def test_short_pages_are_returned_without_reordering() -> None:
    sentences = ["First source sentence.", "Second source sentence."]

    assert rank_sentences(
        sentences=sentences,
        query_tokens=["sentence"],
        claim_numbers=set(),
        top_k_sentences=5,
    ) is sentences
