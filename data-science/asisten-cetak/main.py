"""FastAPI REST API for SWF Asisten Cetak: Intent Classification & ChromaDB RAG."""

import json
import sys
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Dict, List, Optional

import joblib
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator

BASE_DIR = Path(__file__).resolve().parent
SRC_DIR = BASE_DIR / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from preprocessing import preprocess_text  # noqa: E402
from rag_retriever import SwfRagRetriever  # noqa: E402

MODEL_PATH = BASE_DIR / "models" / "intent_model.joblib"
METRICS_PATH = BASE_DIR / "models" / "intent_metrics.json"

intent_model = None
model_metadata: Dict = {}
rag_retriever: Optional[SwfRagRetriever] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global intent_model, model_metadata, rag_retriever

    if not MODEL_PATH.exists():
        raise RuntimeError(
            f"Intent model not found at {MODEL_PATH}. Run `python src/train_intent.py` first."
        )

    intent_model = joblib.load(MODEL_PATH)
    if METRICS_PATH.exists():
        model_metadata = json.loads(METRICS_PATH.read_text(encoding="utf-8"))

    rag_retriever = SwfRagRetriever()
    indexed_count = rag_retriever.index_knowledge(force_rebuild=False)
    print(f"Loaded intent model ({model_metadata.get('selected_model', 'unknown')}) and indexed {indexed_count} RAG docs.")
    yield


app = FastAPI(
    title="SWF Asisten Cetak AI API",
    description="REST API klasifikasi intent (scikit-learn) dan RAG (ChromaDB + sentence-transformers) untuk Snap With Friends.",
    version="1.0.0",
    lifespan=lifespan,
)


class IntentRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=500, description="Teks pertanyaan pelanggan")

    @field_validator("text")
    @classmethod
    def validate_non_empty(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Teks pertanyaan tidak boleh kosong.")
        return cleaned


class IntentResponse(BaseModel):
    intent: str
    confidence: float
    probabilities: Dict[str, float]
    preprocessed_text: str
    model_name: str


class RagQueryRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500)
    top_k: int = Field(default=3, ge=1, le=8)
    category: Optional[str] = Field(default=None)

    @field_validator("query")
    @classmethod
    def validate_query(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Query tidak boleh kosong.")
        return cleaned


class RagContextItem(BaseModel):
    id: str
    category: str
    title: str
    content: str
    score: float


class RagQueryResponse(BaseModel):
    query: str
    contexts: List[RagContextItem]


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=500)
    top_k: int = Field(default=3, ge=1, le=8)

    @field_validator("text")
    @classmethod
    def validate_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Teks tidak boleh kosong.")
        return cleaned


class AnalyzeResponse(BaseModel):
    intent: str
    confidence: float
    probabilities: Dict[str, float]
    preprocessed_text: str
    escalate_to_operator: bool
    contexts: List[RagContextItem]


def _predict_intent(text: str) -> IntentResponse:
    if intent_model is None:
        raise HTTPException(status_code=503, detail="Intent model belum siap.")

    clean_text = preprocess_text(text)
    if not clean_text:
        raise HTTPException(
            status_code=400,
            detail="Teks pertanyaan tidak valid setelah preprocessing.",
        )

    proba = intent_model.predict_proba([clean_text])[0]
    classes = list(intent_model.classes_)
    prob_map = {str(cls): round(float(p), 4) for cls, p in zip(classes, proba)}
    best_idx = int(proba.argmax())
    best_intent = str(classes[best_idx])
    confidence = round(float(proba[best_idx]), 4)

    return IntentResponse(
        intent=best_intent,
        confidence=confidence,
        probabilities=prob_map,
        preprocessed_text=clean_text,
        model_name=str(model_metadata.get("selected_model", "scikit-learn")),
    )


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "model": model_metadata.get("selected_model", "unknown"),
        "rag_ready": rag_retriever is not None,
    }


@app.post("/api/v1/intent", response_model=IntentResponse)
def predict_intent(payload: IntentRequest):
    """Klasifikasi intent pertanyaan pelanggan SWF."""
    return _predict_intent(payload.text)


@app.post("/api/v1/rag/query", response_model=RagQueryResponse)
def query_rag(payload: RagQueryRequest):
    """Ambil konteks pengetahuan SWF paling relevan dari ChromaDB."""
    if rag_retriever is None:
        raise HTTPException(status_code=503, detail="RAG retriever belum siap.")
    contexts = rag_retriever.retrieve(
        query=payload.query,
        top_k=payload.top_k,
        category_filter=payload.category,
    )
    return RagQueryResponse(query=payload.query, contexts=contexts)


@app.post("/api/v1/rag/reload")
def reload_rag():
    """Muat ulang swf_knowledge.json ke ChromaDB setelah pembaruan data harga/format."""
    if rag_retriever is None:
        raise HTTPException(status_code=503, detail="RAG retriever belum siap.")
    count = rag_retriever.index_knowledge(force_rebuild=True)
    return {"status": "reloaded", "indexed_documents": count}


@app.post("/api/v1/analyze", response_model=AnalyzeResponse)
def analyze_message(payload: AnalyzeRequest):
    """Gabungan klasifikasi intent + retrieval konteks RAG untuk backend chatbot."""
    if rag_retriever is None:
        raise HTTPException(status_code=503, detail="RAG retriever belum siap.")

    intent_res = _predict_intent(payload.text)
    escalate = intent_res.intent == "keluhan" and intent_res.confidence >= 0.35

    # Filter RAG by intent when it maps directly to a knowledge category
    category_filter = (
        intent_res.intent
        if intent_res.intent in {"tanya_format", "tanya_harga", "pembayaran", "keluhan"}
        else None
    )

    contexts = (
        []
        if intent_res.intent == "lainnya" and intent_res.confidence >= 0.55
        else rag_retriever.retrieve(
            query=payload.text,
            top_k=payload.top_k,
            category_filter=category_filter,
        )
    )

    return AnalyzeResponse(
        intent=intent_res.intent,
        confidence=intent_res.confidence,
        probabilities=intent_res.probabilities,
        preprocessed_text=intent_res.preprocessed_text,
        escalate_to_operator=escalate,
        contexts=contexts,
    )
