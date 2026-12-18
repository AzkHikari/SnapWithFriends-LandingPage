# Checklist Aktivasi & Deployment: Asisten Cetak SWF (Chatbot + Intent + RAG)

Dokumen ini berisi langkah-langkah yang **harus dilakukan** agar fitur **Asisten Cetak SWF** (Chatbot Gemini API + Klasifikasi Intent `scikit-learn` + RAG `ChromaDB` + FastAPI) berjalan penuh di **lokal** maupun **production (Vercel + hosting Python)**.

---

## 1. Persiapan Variabel Lingkungan & API Key

1. **Google Gemini API Key**
   - Buat/ambil API Key dari Google AI Studio.
   - Tentukan model Gemini yang aktif pada key tersebut (misal `GEMINI_MODEL=gemini-2.5-flash` atau `gemini-4-hydrogen`).
2. **Daftar Environment Variables Next.js** (lihat [.env.example](../../.env.example)):
   ```env
   GEMINI_API_KEY=isi_api_key_gemini_anda
   GEMINI_MODEL=gemini-2.5-flash
   INTENT_RAG_API_URL=http://127.0.0.1:8000
   ```
   > **Penting:** Jangan pernah men-commit file `.env` atau `.env.local` ke GitHub.

---

## 2. Menjalankan Secara Lokal (Development)

Jalankan **2 terminal** secara bersamaan:

### Terminal 1 — FastAPI (Intent Classifier + ChromaDB RAG)
```bash
cd data-science/asisten-cetak
pip install -r requirements.txt

# (Opsional jika ingin melatih ulang model intent)
python src/train_intent.py

# Jalankan server FastAPI
uvicorn main:app --reload --port 8000
```
- Cek kesehatan API: buka `http://127.0.0.1:8000/health`
- Cek dokumentasi Swagger: buka `http://127.0.0.1:8000/docs`

### Terminal 2 — Next.js (Website & `/api/chat`)
```bash
# Dari root folder proyek
npm install
npm run dev
```
- Pastikan file `.env.local` di root proyek sudah berisi `GEMINI_API_KEY`, `GEMINI_MODEL`, dan `INTENT_RAG_API_URL=http://127.0.0.1:8000`.
- Buka `http://localhost:3000` dan uji widget chatbot.

---

## 3. Deployment ke Production (Website Live)

Karena **Vercel hanya menjalankan Next.js**, layanan Python FastAPI harus di-host di server terpisah.

### Langkah A — Host Layanan FastAPI (`data-science/asisten-cetak`)
Deploy folder `data-science/asisten-cetak` ke salah satu platform berikut (Render, Railway, Fly.io, atau VPS):
- **Root Directory:** `data-science/asisten-cetak`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Catat URL publiknya setelah aktif (contoh: `https://swf-intent-rag.onrender.com`).

### Langkah B — Konfigurasi Environment Variables di Vercel
Buka **Vercel Dashboard → Project → Settings → Environment Variables**, lalu pastikan variabel berikut terpasang:
- `GEMINI_API_KEY` = API key Gemini yang valid & masih punya kuota
- `GEMINI_MODEL` = model Gemini yang didukung oleh API key Anda
- `INTENT_RAG_API_URL` = URL publik FastAPI dari Langkah A (tanpa garis miring di akhir)

Setelah menyimpan Environment Variables, lakukan **Redeploy** pada Vercel.

---

## 4. Troubleshooting Pesan *"Asisten AI lagi ramai nih..."*

Jika chatbot membalas pesan fallback tersebut di website:
1. Buka website di browser → tekan **F12** → tab **Network**.
2. Kirim 1 pesan di chatbot → klik request `chat` (`/api/chat`) → lihat tab **Response** pada field `"reason"`:
   - `api_key_not_configured` → `GEMINI_API_KEY` belum diisi di Vercel / `.env.local`.
   - `upstream_quota_exceeded` → kuota Gemini API habis (HTTP 429); ganti key atau tunggu reset.
   - `upstream_unavailable` → cek **Vercel Logs**; biasanya karena `GEMINI_KEY` salah atau nilai `GEMINI_MODEL` tidak cocok dengan key Anda.
   - `ip_rate_limited` → batas 15 pesan/jam per IP tercapai.

---

## 5. Penyesuaian Data Bisnis SWF (Wajib Sebelum Publikasi Penuh)

- [ ] **Konfirmasi harga & format cetak** di [`data/swf_knowledge.json`](data/swf_knowledge.json) dan [`src/config/swf-data.ts`](../../src/config/swf-data.ts) ke tim SWF (Bang Awan), karena tarif cetak satuan saat ini masih berupa contoh tim.
- [ ] Jika `swf_knowledge.json` diubah saat server FastAPI sudah berjalan, panggil endpoint `POST /api/v1/rag/reload` agar ChromaDB memperbarui indeks tanpa restart server.
- [ ] **Perkaya dataset intent** di [`data/intent_dataset.csv`](data/intent_dataset.csv) bersama tim Data Science (Naufal & Salwa) menggunakan pertanyaan nyata dari pelanggan, lalu jalankan ulang `python src/train_intent.py`.
- [ ] **Persetujuan arsitektur:** Konfirmasikan ke Bang Awan / mentor Asah terkait penggunaan **Google Gemini API** untuk seluruh chatbot (menggantikan Groq + LLaMA pada Project Plan).

---

## 6. Pengujian Berkala

Jalankan skrip pengujian otomatis sebelum melakukan perubahan besar pada model atau basis pengetahuan:
```bash
cd data-science/asisten-cetak
python tests/test_api_and_rag.py
```
