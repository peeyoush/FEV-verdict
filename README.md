# FEVER Verdict

An AI-powered fact verification system that analyses natural-language claims, retrieves relevant evidence from Wikipedia, and predicts whether a claim is **SUPPORTS**, **REFUTES**, or **NOT ENOUGH INFO**.

FEVER Verdict combines lexical information retrieval with a BERT-based Hierarchical Co-Attention Network (HCAP) to perform evidence-based claim verification.

## Application Screenshots

The following screenshots showcase the FEVER Verdict user interface and its claim verification workflow.

### 1. Main Application Interface

The main interface where users can access the claim verification system.

![FEVER Verdict Main Interface](docs/images/main-interface.png)

### 2. Claim Submission

The interface for entering and submitting a claim for verification.

![Claim Submission](docs/images/claim-submission.png)

### 3. Verification Results

Displays the predicted verification label for the submitted claim.

![Verification Results](docs/images/verification-results.png)

### 4. Retrieved Evidence

Displays the Wikipedia evidence retrieved during the verification process.

![Retrieved Evidence](docs/images/retrieved-evidence.png)

## Features

- Natural-language claim submission.
- Wikipedia-based document retrieval using BM25.
- Sentence-level evidence ranking.
- BERT-based HCAP claim classification.
- Three-way prediction: SUPPORTS, REFUTES, and NOT ENOUGH INFO.
- Evidence presentation alongside prediction results.
- React frontend integrated with a FastAPI backend.

## System Architecture

FEVER Verdict follows a frontend-backend architecture. The frontend handles user interaction, while the backend manages claim processing, evidence retrieval, model inference, and response generation.

### Application Workflow

The verification process follows these steps:

1. **Claim Submission:** The user enters a natural-language claim through the React frontend.

2. **API Request:** The frontend sends the claim to the FastAPI backend.

3. **Claim Processing:** The backend validates and preprocesses the incoming claim.

4. **Document Retrieval:** The BM25 retriever searches the Wikipedia title index and ranks relevant pages.

5. **Evidence Selection:** The retrieved pages are processed to identify relevant sentences using sentence-level ranking.

6. **Model Inference:** The selected claim and evidence are passed to the HCAP model.

7. **Prediction:** HCAP produces one of the three FEVER verification labels.

8. **Response:** The backend returns the prediction and available evidence information to the frontend.

9. **Result Display:** The frontend displays the verification result and retrieved evidence.

### Architecture Overview

```text
                  USER
                   |
                   v
          REACT + VITE FRONTEND
                   |
                   | HTTP Request
                   v
             FASTAPI BACKEND
                   |
                   v
          CLAIM PROCESSING
                   |
                   v
          BM25 DOCUMENT RETRIEVAL
                   |
                   v
          WIKIPEDIA TITLE INDEX
                   |
                   v
          RELEVANT PAGE SELECTION
                   |
                   v
          SENTENCE-LEVEL RANKING
                   |
                   v
             EVIDENCE SELECTION
                   |
                   v
             HCAP MODEL
                   |
                   v
          CLAIM CLASSIFICATION
                   |
                   v
          PREDICTION + EVIDENCE
                   |
                   v
          REACT FRONTEND DISPLAY
```

## How the Retrieval System Works

FEVER Verdict uses **BM25 (Best Matching 25)** for lexical information retrieval.

BM25 ranks documents according to the relevance of their terms to the input claim. It is used to identify potentially relevant Wikipedia pages before the neural classification stage.

### 1. Claim Processing

The incoming claim is preprocessed and tokenized to prepare it for retrieval.

The resulting tokens are used to search the Wikipedia title index.

### 2. Document Retrieval

The system uses BM25 to calculate relevance scores between the claim and Wikipedia page titles.

Pages are ranked according to their BM25 scores, and the highest-ranked pages are selected for further processing.

The production retrieval pipeline also includes a page-selection mechanism that can add a limited number of additional candidates based on single-token title matches.

### 3. Sentence Ranking

After selecting relevant pages, the system performs sentence-level retrieval within each page.

BM25 is applied to rank the sentences according to their relevance to the claim.

The selected sentences are then processed through the existing filtering and evidence preparation pipeline.

### 4. Evidence Preparation

The retrieved pages and their selected sentences are prepared for the HCAP model.

The current model input limits are:

- Maximum 3 documents.
- Maximum 4 sentences per document.

These limits are maintained to match the model's existing input structure.

## How the HCAP Model Works

The classification component uses a **BERT-based Hierarchical Co-Attention Network (HCAP)**.

Its purpose is to evaluate the relationship between the input claim and the evidence retrieved from Wikipedia.

Rather than relying only on the presence of matching keywords, the model uses contextual text representations and attention mechanisms to process the relationship between claims and evidence.

### 1. Text Representation

BERT provides contextual representations of the input claim and retrieved evidence sentences.

These representations capture information about words in the context of the surrounding text.

### 2. Sentence-Level Co-Attention

The model establishes interactions between the claim representation and the sentence representations within retrieved documents.

This allows the model to focus on sentence information relevant to the claim.

### 3. Document-Level Aggregation

Information from the sentence-level interactions is aggregated into document-level contextual representations.

This allows the model to represent evidence at a higher level than individual sentences.

### 4. Hierarchical Claim-Evidence Interaction

The claim interacts again with the aggregated document-level representations.

The hierarchical co-attention mechanism allows the model to consider relationships between the claim, individual evidence sentences, and their corresponding documents.

### 5. Classification

The resulting representations are used by the classification component to predict one of three labels:

| Label | Meaning |
|---|---|
| SUPPORTS | The retrieved evidence supports the claim. |
| REFUTES | The retrieved evidence contradicts the claim. |
| NOT ENOUGH INFO | The available evidence is insufficient to determine whether the claim is supported or refuted. |

The predicted label and available evidence information are returned through the backend API.

## Technology Stack

### Frontend

- React
- Vite
- JavaScript
- CSS

### Backend

- Python
- FastAPI
- Pydantic

### Information Retrieval

- BM25
- rank-bm25
- Wikipedia corpus

### Machine Learning

- PyTorch
- BERT
- Hierarchical Co-Attention Network (HCAP)

## Project Structure

```text
FEV-verdict/
│
├── fever-backend/
│   │
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── core/
│   │   ├── ml/
│   │   │   └── hcap/
│   │   ├── retrieval/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── tests/
│   ├── scripts/
│   ├── main.py
│   ├── model.py
│   ├── retrieval.py
│   └── requirements.txt
│
├── fever-verdict/
│   │
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## Getting Started

### Prerequisites

- Python
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd FEV-verdict
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd fever-backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn main:app --reload --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend:

```bash
cd fever-verdict
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

## Model and Data Resources

Large model and dataset resources are maintained separately and are not included in this GitHub repository.

The backend requires the corresponding resources locally:

- HCAP model checkpoint.
- Wikipedia page dump.
- Wikipedia sentence cache.
- Required FEVER-related data resources.

These resources must be available in the locations expected by the backend configuration.

## API

The FastAPI backend exposes the claim verification functionality to the frontend.

The interactive API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

It can be used to inspect available endpoints, request schemas, and responses.

## License

See the repository for licensing information.
