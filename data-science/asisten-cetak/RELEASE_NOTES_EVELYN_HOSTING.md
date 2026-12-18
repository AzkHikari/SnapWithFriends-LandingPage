# Catatan Perubahan & Panduan Hosting — Evelyn Chatbot SWF

Dokumen ini merangkum perubahan terbaru pada fitur chatbot **Snap With Friends (SWF)** dan langkah-langkah yang perlu dilakukan oleh tim/orang yang melakukan hosting (**Vercel** & server **Python FastAPI**).

---

## 1. Ringkasan Perubahan Terbaru

1. **Identitas & Tampilan Chatbot ("Evelyn")**
   - Nama chatbot pada header dan pesan sambutan diubah menjadi **Evelyn** ([`src/components/ChatbotWidget.tsx`](../../src/components/ChatbotWidget.tsx)).
   - Menambahkan komponen maskot animasi CSS [`src/components/ChatbotAvatarPhoto.tsx`](../../src/components/ChatbotAvatarPhoto.tsx) beserta 7 aset gambar di [`public/swf-avatar/`](../../public/swf-avatar/) (`idle`, `thinking`, `talking`, `sorry`), mendukung `prefers-reduced-motion`.
   - Mendukung format **`**teks tebal**`** pada balasan AI agar otomatis dirender **bold** di gelembung chat tanpa dependensi tambahan.

2. **Integrasi Konteks SWF, Intent & RAG**
   - Prompt Evelyn di [`src/config/swf-data.ts`](../../src/config/swf-data.ts) memuat konteks format cetak (1 kertas 1 strip vs 1 kertas 2 strip), paket event, add-on, dan aturan QRIS statis.
   - Endpoint [`src/app/api/chat/route.ts`](../../src/app/api/chat/route.ts) terhubung ke layanan FastAPI Intent Classifier + ChromaDB RAG (`INTENT_RAG_API_URL`) dan meneruskan keluhan langsung ke operator/WhatsApp.

3. **Dukungan Dual-Provider AI (Gemini Utama + Cadangan Groq)**
   - [`src/app/api/chat/route.ts`](../../src/app/api/chat/route.ts) tetap memprioritaskan **Google Gemini API** sebagai model utama, dan menambahkan dukungan **Groq API** (menggunakan `fetch` bawaan, tanpa menambah paket npm baru) sebagai cadangan jika `GEMINI_API_KEY` tidak diisi.

---

## 2. Yang Harus Dilakukan oleh Tim Hosting (Vercel)

Masuk ke **Vercel Dashboard → Project → Settings → Environment Variables**, lalu atur sesuai skenario AI yang ingin dipakai:

### Skenario A — Memakai Google Gemini API (Rekomendasi Utama)
```env
GEMINI_API_KEY=AIza...api_key_gemini_yang_valid...
GEMINI_MODEL=gemini-2.5-flash
```
*(Pastikan `GEMINI_API_KEY` masih memiliki kuota dan `GEMINI_MODEL` sesuai dengan model yang aktif pada key tersebut.)*

### Skenario B — Memakai Groq API (Jika Gemini Tidak Tersedia)
> **Penting:** Di kode saat ini, `GEMINI_API_KEY` diprioritaskan. Jika ingin memakai Groq, **hapus atau kosongkan `GEMINI_API_KEY`** di Vercel, lalu isi:
```env
GROQ_API_KEY=gsk_...api_key_groq_anda...
GROQ_MODEL=openai/gpt-oss-20b
```
*(Catatan: sesuaikan `GROQ_MODEL` dengan model yang aktif pada akun Groq Anda, misalnya `openai/gpt-oss-20b`, `openai/gpt-oss-120b`, atau `qwen/qwen3.8-27b`. Jika model tidak cocok, Groq akan mengembalikan `404 model_not_found`.)*

### Menghubungkan FastAPI (Intent + RAG) ke Vercel
Vercel hanya menjalankan aplikasi Next.js. Agar klasifikasi intent (`keluhan`, `tanya_format`, `tanya_harga`, `pembayaran`) dan **ChromaDB RAG** aktif di website live:
1. Deploy folder `data-science/asisten-cetak` ke layanan Python hosting (misal **Render**, **Railway**, atau **VPS**):
   - **Root Directory:** `data-science/asisten-cetak`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
2. Tambahkan URL publiknya ke Environment Variables di Vercel:
   ```env
   INTENT_RAG_API_URL=https://url-fastapi-anda.onrender.com
   ```
   *(Tanpa garis miring `/` di akhir URL. Jika belum di-host, chatbot Next.js tetap berjalan normal menggunakan AI + system prompt SWF tanpa crash.)*

### Langkah Akhir di Vercel
Setelah menambah/mengubah Environment Variables di atas, **wajib lakukan Redeploy** (tab **Deployments** → `...` → **Redeploy**) agar konfigurasi baru aktif.

---

## 3. Catatan Build & Kompatibilitas

- Tidak ada penambahan dependensi di `package.json`.
- Project memakai Tailwind CSS v4 (`@tailwindcss/postcss`), sehingga environment build/hosting harus menggunakan **Node.js ≥ 20**.
