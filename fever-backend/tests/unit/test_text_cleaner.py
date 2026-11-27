from app.retrieval.text_cleaner import clean_sentence


def test_fever_bracket_markers_are_cleaned() -> None:
    source = "  The -LRB-claim-RRB- used -LSB-brackets-RSB-.  "

    assert clean_sentence(source) == "The (claim) used [brackets]."
