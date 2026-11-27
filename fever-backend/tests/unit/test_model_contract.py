from app.core.config import (
    CLAIM_TOKEN_LIMIT,
    MAX_DOCS,
    MAX_SENTENCES_PER_DOC,
    SENTENCE_TOKEN_LIMIT,
)
from app.ml.hcap.model import LABEL_MAP


def test_model_limits_and_label_order_are_preserved() -> None:
    assert MAX_DOCS == 3
    assert MAX_SENTENCES_PER_DOC == 4
    assert CLAIM_TOKEN_LIMIT == 64
    assert SENTENCE_TOKEN_LIMIT == 128
    assert LABEL_MAP == {
        0: "SUPPORTS",
        1: "REFUTES",
        2: "NOT ENOUGH INFO",
    }
