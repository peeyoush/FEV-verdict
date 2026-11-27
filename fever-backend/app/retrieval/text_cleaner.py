"""Clean the Wikipedia token markers used by the existing frontend."""


def clean_sentence(sentence: str) -> str:
    """Replace FEVER bracket markers and trim surrounding whitespace."""
    sentence = sentence.replace("-LRB-", "(").replace("-RRB-", ")")
    sentence = sentence.replace("-LSB-", "[").replace("-RSB-", "]")
    sentence = sentence.replace("-LCB-", "{").replace("-RCB-", "}")
    return sentence.strip()
