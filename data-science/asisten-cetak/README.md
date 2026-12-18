# Asisten Cetak SWF — Intent Classification, RAG & FastAPI Service

Layanan Python untuk komponen AI pada **Snap With Friends (SWF)**:
1. **Klasifikasi Intent** (`scikit-learn`): `tanya_format`, `tanya_harga`, `pembayaran`, `keluhan`, dan `lainnya`.
2. **RAG (Retrieval-Augmented Generation)** (`ChromaDB` + `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`) atas basis pengetahuan `data/swf_knowledge.json`.
3. **REST API FastAPI**: melayani endpoint `/api/v1/intent`, `/api/v1/rag/query`, `/api/v1/rag/reload`, dan `/api/v1/analyze` (Swagger UI tersedia di `/docs`).

## Struktur Folder

- `data/intent_dataset.csv` — 150 kalimat contoh (30 per kelas intent)
- `data/swf_knowledge.json` — basis pengetahuan format cetak, harga, pembayaran QRIS statis, dan keluhan
- `src/preprocessing.py` — lowercasing, pembersihan tanda baca, tokenisasi, normalisasi kata tidak baku
- `src/train_intent.py` — training & evaluasi `TF-IDF + Logistic Regression` vs `TF-IDF + SVM` (80:20 stratified, `class_weight="balanced"`)
- `src/rag_retriever.py` — indexing & pencarian semantik ChromaDB
- `main.py` — aplikasi FastAPI
- `tests/test_api_and_rag.py` — pengujian endpoint, penolakan input kosong, eskalasi keluhan, pembaruan harga RAG, dan 10 pertanyaan di luar konteks

## Hasil Evaluasi Model Intent (Data Uji 80:20 Stratified, 30 Sampel Uji)

| Model | Test Accuracy | Test F1-score (macro) | CV F1-score (macro) |
|---|---|---|---|
| TF-IDF + Logistic Regression | 0.6667 | 0.6691 | 0.8472 (+/- 0.0364) |
| TF-IDF + SVM (Calibrated LinearSVC) | 0.6667 | 0.6691 | 0.8482 (+/- 0.0354) |

Model terpilih: `tfidf_logreg` (tersimpan di `models/intent_model.joblib`, detail metrik di `models/intent_metrics.json`).

## Cara Menjalankan

```bash
# 1. Masuk ke folder asisten-cetak dan install dependensi
cd data-science/asisten-cetak
pip install -r requirements.txt

# 2. Latih model klasifikasi intent
python src/train_intent.py

# 3. Jalankan server FastAPI
uvicorn main:app --reload --port 8000
# Swagger UI: http://127.0.0.1:8000/docs

# 4. Jalankan pengujian
python tests/test_api_and_rag.py
```

Di aplikasi Next.js root, pastikan `.env` memiliki:
```env
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-4-hydrogen
INTENT_RAG_API_URL=http://127.0.0.1:8000
```
