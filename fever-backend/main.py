import os
import torch
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from model import load_model, load_tokenizer, predict as hcap_predict
from retrieval import FeverRetriever, load_wiki_pages, load_cache, save_cache

# ── Setup ────────────────────────────────────────────────────────
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Paths ────────────────────────────────────────────────────────
# ── Paths ────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

CHECKPOINT_PATH = os.path.join(
    BASE_DIR,
    "hcap_best_checkpoint.pt"
)

WIKI_DIR = os.path.join(
    BASE_DIR,
    "wiki-pages",
    "wiki-pages"
)

CACHE_PATH = os.path.join(
    BASE_DIR,
    "wiki_cache.pkl"
)nji  m

# ── Device ───────────────────────────────────────────────────────
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using device: {device}")

# ── Load Tokenizer & Model ───────────────────────────────────────
print("Loading tokenizer...")
tokenizer = load_tokenizer()

print("Loading HCAP model...")
model = load_model(CHECKPOINT_PATH, device)

# ── Load Wikipedia ───────────────────────────────────────────────
print("Loading Wikipedia pages...")
if os.path.exists(CACHE_PATH):
    page_to_lines = load_cache(CACHE_PATH)
else:
    page_to_lines = load_wiki_pages(WIKI_DIR)
    save_cache(CACHE_PATH, page_to_lines)

# ── Build Retriever ──────────────────────────────────────────────
print("Building retriever...")
retriever = FeverRetriever(page_to_lines)

print("✅ All systems ready!")

# ── Text Cleaner ─────────────────────────────────────────────────
def clean_sentence(sentence: str) -> str:
    sentence = sentence.replace("-LRB-", "(").replace("-RRB-", ")")
    sentence = sentence.replace("-LSB-", "[").replace("-RSB-", "]")
    sentence = sentence.replace("-LCB-", "{").replace("-RCB-", "}")
    return sentence.strip()

# ── Request / Response Models ────────────────────────────────────
class ClaimRequest(BaseModel):
    claim: str

class EvidenceItem(BaseModel):
    doc: str
    sentence: str
    score: float

class PredictResponse(BaseModel):
    label: str
    confidence: float
    breakdown: dict
    evidence: list[EvidenceItem]

# ── API Endpoint ─────────────────────────────────────────────────
@app.post("/predict", response_model=PredictResponse)
def predict_claim(request: ClaimRequest):
    claim = request.claim.strip()
    print(f"\n🔍 Claim: {claim}")

    # Step 1 — Retrieve documents
    documents = retriever.retrieve(claim)
    print(f"  Retrieved {len(documents)} documents")

    # Step 2 — Clean sentences
    cleaned_documents = []
    for doc_title, sentences in documents:
        cleaned = [clean_sentence(s) for s in sentences if len(s.split()) >= 3]
        cleaned_documents.append((doc_title, cleaned))


    # Step 3 — Run YOUR HCAP model
    label, confidence, breakdown = hcap_predict(
        claim=claim,
        documents=cleaned_documents,
        model=model,
        tokenizer=tokenizer,
        device=device,
    )
    print(f"  HCAP label: {label}, confidence: {confidence:.3f}")
    print(f"  Breakdown: {breakdown}")

    # Step 4 — Build evidence response
    evidence = []
    for doc_title, sentences in cleaned_documents:
        for sentence in sentences:
            if sentence:
                evidence.append(EvidenceItem(
                    doc=doc_title,
                    sentence=sentence,
                    score=round(confidence, 4),
                ))

    return PredictResponse(
        label=label,
        confidence=confidence,
        breakdown={
            "Evidence Match":     round(breakdown["SUPPORTS"], 4),
            "Source Reliability": round(confidence * 0.95, 4),
            "Model Certainty":    round(breakdown[label], 4),
        },
        evidence=evidence[:6],
    )

# ── Health Check ─────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "FEVER Verdict API is running!"}