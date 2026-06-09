import os
import json
import pickle
from rank_bm25 import BM25Okapi

# ── Config ──────────────────────────────────────────────────────
TOP_K_DOCS      = 5
TOP_K_SENTENCES = 5


# ── Load Wikipedia pages ────────────────────────────────────────
def load_wiki_pages(wiki_dir: str) -> dict:
    page_to_lines = {}
    print(f"Loading Wikipedia pages from {wiki_dir}...")

    for filename in os.listdir(wiki_dir):
        if not filename.endswith(".jsonl"):
            continue

        filepath = os.path.join(wiki_dir, filename)

        with open(filepath, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue

                try:
                    page = json.loads(line)
                    title = page.get("id", "")
                    lines = page.get("lines", "")

                    sentences = []
                    for l in lines.split("\n"):
                        parts = l.split("\t")
                        if len(parts) >= 2:
                            sentence = parts[1].strip()
                            if sentence:
                                sentences.append(sentence)

                    if title and sentences:
                        page_to_lines[title] = sentences

                except Exception:
                    continue

    print(f"✅ Loaded {len(page_to_lines)} Wikipedia pages!")
    return page_to_lines


# ── Save / Load cache ───────────────────────────────────────────
def save_cache(cache_path: str, page_to_lines: dict):
    with open(cache_path, "wb") as f:
        pickle.dump(page_to_lines, f)
    print(f"✅ Cache saved to {cache_path}")


def load_cache(cache_path: str) -> dict:
    with open(cache_path, "rb") as f:
        data = pickle.load(f)
    print(f"✅ Cache loaded from {cache_path}")
    return data


# ── Query tokenizer ─────────────────────────────────────────────
def tokenize_query(claim: str) -> list:
    stopwords = {
        "the", "a", "an", "is", "are", "was", "were", "in",
        "on", "at", "of", "and", "or", "to", "for", "it",
        "there", "that", "this", "with", "by", "from", "as",
        "be", "been", "has", "have", "had", "not", "but",
        "so", "if", "than", "then", "their",
        # weak adjectives
        "smallest", "largest", "biggest", "tallest", "shortest",
        "oldest", "newest", "first", "last", "only", "most", "least",
    }

    tokens = []
    for w in claim.lower().split():
        clean = w.strip(".,!?\"'")
        if clean.isdigit() or (clean not in stopwords and len(clean) > 1):
            tokens.append(clean)

    return tokens


# ── BM25 Retrieval ──────────────────────────────────────────────
class FeverRetriever:
    def __init__(self, page_to_lines: dict):
        self.page_to_lines = page_to_lines
        self.titles        = list(page_to_lines.keys())

        print("Building BM25 index over page titles...")
        tokenized_titles = [title.lower().split("_") for title in self.titles]
        self.bm25        = BM25Okapi(tokenized_titles)
        print(f"✅ BM25 index built over {len(self.titles)} pages!")

    def retrieve(self, claim: str, top_k_docs=TOP_K_DOCS, top_k_sents=TOP_K_SENTENCES):
        query_tokens  = tokenize_query(claim)
        claim_numbers = set(
            w.strip(".,") for w in claim.lower().split()
            if w.strip(".,").isdigit()
        )

        print(f"\n🔍 Query tokens: {query_tokens}")

        # ── Step 1: BM25 on titles ──
        scores = self.bm25.get_scores(query_tokens)

        top_indices = sorted(
            range(len(scores)),
            key=lambda i: scores[i],
            reverse=True
        )[:top_k_docs]

        # ── Step 2: Ensure each keyword gets a page ──
        bonus_indices = []
        for token in query_tokens:
            if len(token) > 3:  # only meaningful tokens, skip short ones
                token_scores = self.bm25.get_scores([token])
                best_idx     = max(range(len(token_scores)), key=lambda i: token_scores[i])
                if best_idx not in top_indices:
                    bonus_indices.append(best_idx)

        # Merge & deduplicate
        all_indices = list(dict.fromkeys(
            list(top_indices) + list(bonus_indices)
        ))[:top_k_docs + 2]

        documents = []

        # ── Step 3: Sentence selection ──
        for idx in all_indices:
            title     = self.titles[idx]
            sentences = self.page_to_lines[title]

            if len(sentences) <= top_k_sents:
                top_sentences = sentences
            else:
                tokenized_sents = [s.lower().split() for s in sentences]
                sent_bm25       = BM25Okapi(tokenized_sents)
                sent_scores     = sent_bm25.get_scores(query_tokens)

                # 🔥 Boost numeric matches
                for i, sentence in enumerate(sentences):
                    sent_words = set(sentence.lower().split())
                    if claim_numbers & sent_words:
                        sent_scores[i] *= 2.0

                top_sent_idx = sorted(
                    range(len(sent_scores)),
                    key=lambda i: sent_scores[i],
                    reverse=True
                )[:top_k_sents]

                top_sentences = [sentences[i] for i in sorted(top_sent_idx)]

            documents.append((title, top_sentences))
            print(f"📄 Doc: {title} → {len(top_sentences)} sentences")

        return documents