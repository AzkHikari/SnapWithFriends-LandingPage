"""End-to-end tests for SWF Asisten Cetak FastAPI, Intent Model, and ChromaDB RAG."""

import json
import sys
from pathlib import Path

from fastapi.testclient import TestClient

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from main import app  # noqa: E402

KNOWLEDGE_PATH = BASE_DIR / "data" / "swf_knowledge.json"


def run_tests():
    with TestClient(app) as client:
        # 1. Health check
        res = client.get("/health")
        assert res.status_code == 200, res.text
        health = res.json()
        assert health["status"] == "ok"
        assert health["rag_ready"] is True
        print("[PASS] /health:", health)

        # 2. Invalid/empty input rejection on POST /api/v1/intent
        for bad_payload in [{"text": ""}, {"text": "   "}, {"text": "!!!"}]:
            r = client.post("/api/v1/intent", json=bad_payload)
            assert r.status_code in (400, 422), f"Expected 400/422 for {bad_payload}, got {r.status_code}"
        print("[PASS] Empty/invalid input rejected on /api/v1/intent")

        # 3. Intent predictions
        samples = [
            ("bedanya 1 kertas 1 strip sama 2 strip apa kak?", "tanya_format"),
            ("hrg cetak 1 lembar berapa ya?", "tanya_harga"),
            ("bisa bayar pakai qris statis gak?", "pembayaran"),
            ("kak hasil cetaknya buram dan printer macet", "keluhan"),
        ]
        for text, expected in samples:
            r = client.post("/api/v1/intent", json={"text": text})
            assert r.status_code == 200, r.text
            data = r.json()
            print(f"[INFO] Intent '{text}' -> {data['intent']} ({data['confidence']})")
            assert data["intent"] == expected, f"Expected {expected}, got {data['intent']}"
        print("[PASS] Core intent predictions")

        # 4. Complaint escalation + RAG via /api/v1/analyze
        r = client.post("/api/v1/analyze", json={"text": "printer macet dan hasil foto kepotong"})
        assert r.status_code == 200, r.text
        analyze_keluhan = r.json()
        assert analyze_keluhan["intent"] == "keluhan"
        assert analyze_keluhan["escalate_to_operator"] is True
        print("[PASS] Complaint escalation via /api/v1/analyze")

        # 5. Price update test (Section 10): change price -> reload -> query -> restore
        original_raw = KNOWLEDGE_PATH.read_text(encoding="utf-8")
        try:
            r1 = client.post("/api/v1/rag/query", json={"query": "harga cetak 1 kertas 2 strip", "top_k": 2})
            assert r1.status_code == 200
            first_ctx = r1.json()["contexts"][0]["content"]
            assert "Rp 30.000" in first_ctx, f"Expected Rp 30.000 in {first_ctx}"

            updated_raw = original_raw.replace("Rp 30.000 per lembar", "Rp 35.000 per lembar")
            KNOWLEDGE_PATH.write_text(updated_raw, encoding="utf-8")
            reload_res = client.post("/api/v1/rag/reload")
            assert reload_res.status_code == 200

            r2 = client.post("/api/v1/rag/query", json={"query": "harga cetak 1 kertas 2 strip", "top_k": 2})
            assert r2.status_code == 200
            second_ctx = r2.json()["contexts"][0]["content"]
            assert "Rp 35.000" in second_ctx, f"Expected Rp 35.000 after reload, got {second_ctx}"
            print("[PASS] Price update & RAG reload test (Rp 30.000 -> Rp 35.000)")
        finally:
            KNOWLEDGE_PATH.write_text(original_raw, encoding="utf-8")
            client.post("/api/v1/rag/reload")

        # 6. 10 out-of-context questions check
        out_of_context = [
            "siapa presiden indonesia sekarang?",
            "buatin kode python sorting list",
            "resep nasi goreng enak",
            "cuaca jakarta hari ini hujan gak?",
            "kerjakan soal matematika integral ini",
            "jadwal pertandingan bola malam ini",
            "cara install windows 11 di laptop",
            "jelaskan teori relativitas einstein",
            "rekomendasi film bioskop minggu ini",
            "bagaimana cara investasi saham pemula?",
        ]
        ooc_results = []
        for q in out_of_context:
            r = client.post("/api/v1/analyze", json={"text": q})
            assert r.status_code == 200
            d = r.json()
            ooc_results.append((q, d["intent"], d["confidence"]))
            assert d["escalate_to_operator"] is False, f"OOC '{q}' falsely escalated as keluhan"
        lainnya_hits = sum(1 for _, intent, _ in ooc_results if intent == "lainnya")
        print(f"[PASS] 10 OOC questions checked (none escalated as keluhan; {lainnya_hits}/10 classified as 'lainnya')")
        for q, intent, conf in ooc_results:
            print(f"   - {q} -> {intent} ({conf})")


if __name__ == "__main__":
    run_tests()
