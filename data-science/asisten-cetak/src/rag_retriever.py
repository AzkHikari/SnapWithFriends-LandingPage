"""ChromaDB + sentence-transformers RAG retriever for SWF Asisten Cetak."""

import json
from pathlib import Path
from typing import Any, Dict, List, Optional

import chromadb
from sentence_transformers import SentenceTransformer

BASE_DIR = Path(__file__).resolve().parent.parent
KNOWLEDGE_PATH = BASE_DIR / "data" / "swf_knowledge.json"
CHROMA_DIR = BASE_DIR / "chroma_db"
EMBEDDING_MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
COLLECTION_NAME = "swf_knowledge"


class SwfRagRetriever:
    """Manages ChromaDB indexing and multilingual semantic retrieval for SWF docs."""

    def __init__(
        self,
        knowledge_path: Path = KNOWLEDGE_PATH,
        chroma_dir: Path = CHROMA_DIR,
        model_name: str = EMBEDDING_MODEL_NAME,
    ):
        self.knowledge_path = knowledge_path
        self.chroma_dir = chroma_dir
        self.model_name = model_name
        self._embedder: Optional[SentenceTransformer] = None
        self._client = chromadb.PersistentClient(path=str(self.chroma_dir))
        self._collection = self._client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )

    @property
    def embedder(self) -> SentenceTransformer:
        if self._embedder is None:
            self._embedder = SentenceTransformer(self.model_name)
        return self._embedder

    def load_knowledge_items(self) -> List[Dict[str, Any]]:
        raw = self.knowledge_path.read_text(encoding="utf-8")
        items = json.loads(raw)
        if not isinstance(items, list):
            raise ValueError("swf_knowledge.json must contain a JSON array.")
        return items

    def index_knowledge(self, force_rebuild: bool = False) -> int:
        items = self.load_knowledge_items()
        if force_rebuild:
            try:
                self._client.delete_collection(name=COLLECTION_NAME)
            except Exception:
                pass
            self._collection = self._client.get_or_create_collection(
                name=COLLECTION_NAME,
                metadata={"hnsw:space": "cosine"},
            )
        elif self._collection.count() == len(items):
            return self._collection.count()

        ids = [item["id"] for item in items]
        documents = [f"{item['title']}\n{item['content']}" for item in items]
        metadatas = [
            {
                "category": item.get("category", "umum"),
                "title": item.get("title", ""),
            }
            for item in items
        ]
        embeddings = self.embedder.encode(documents, normalize_embeddings=True).tolist()

        self._collection.upsert(
            ids=ids,
            documents=documents,
            metadatas=metadatas,
            embeddings=embeddings,
        )
        return len(ids)

    def retrieve(
        self,
        query: str,
        top_k: int = 3,
        category_filter: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        if self._collection.count() == 0:
            self.index_knowledge(force_rebuild=True)

        query_embedding = self.embedder.encode([query], normalize_embeddings=True).tolist()
        where_clause = {"category": category_filter} if category_filter else None

        n_results = min(top_k, max(1, self._collection.count()))
        results = self._collection.query(
            query_embeddings=query_embedding,
            n_results=n_results,
            where=where_clause,
            include=["documents", "metadatas", "distances"],
        )

        # If filtered query returned empty, fall back to unfiltered semantic search
        if category_filter and (not results["ids"] or not results["ids"][0]):
            results = self._collection.query(
                query_embeddings=query_embedding,
                n_results=n_results,
                include=["documents", "metadatas", "distances"],
            )

        contexts: List[Dict[str, Any]] = []
        ids = results.get("ids", [[]])[0]
        docs = results.get("documents", [[]])[0]
        metas = results.get("metadatas", [[]])[0]
        dists = results.get("distances", [[]])[0]

        for doc_id, doc_text, meta, dist in zip(ids, docs, metas, dists):
            # Cosine distance in [0, 2] -> similarity in [-1, 1]
            similarity = round(1.0 - float(dist), 4)
            contexts.append(
                {
                    "id": doc_id,
                    "category": meta.get("category", "umum"),
                    "title": meta.get("title", ""),
                    "content": doc_text,
                    "score": similarity,
                }
            )
        return contexts
