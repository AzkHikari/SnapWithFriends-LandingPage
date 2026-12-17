# Panduan Integrasi Aplikasi Photobooth SWF ↔ Web Galeri QR (`/g/[kode]`)

Dokumen ini menjelaskan cara menyambungkan **aplikasi photobooth** (desktop/booth app) dengan **halaman unduhan foto tamu (`/g/[kode]`)** di website Snap With Friends (`snap-with-friend`).

Halaman webnya sudah selesai dibuat di:
- UI Galeri Tamu: `src/app/g/[kode]/page.tsx` & `src/components/GuestGalleryClient.tsx`
- Resolver & API Proxy: `src/lib/gallery-sessions.ts` & `src/app/api/gallery/[kode]/route.ts`

Kamu **tidak perlu mengubah UI website** — cukup ikuti 4 langkah di bawah agar foto dari aplikasi booth langsung muncul di HP tamu saat QR di-scan.

---

## 1. Alur Kerja (Arsitektur)

```mermaid
flowchart LR
    A["Aplikasi Booth (Desktop/Kamera)"] -->|"1. Upload strip, foto raw, GIF"| B["Object Storage (R2 / Supabase / S3)"]
    A -->|"2. Simpan metadata sesi + URL foto"| C["Backend API Booth"]
    A -->|"3. Tampilkan QR: domain/g/{KODE}"| D["HP Tamu Scan QR"]
    D -->|"4. Buka /g/{KODE}"| E["Web Next.js SWF"]
    E -->|"5. GET /sessions/{KODE}"| C
    C -->|"6. Return JSON daftar URL foto"| E
    E -->|"7. Preview HD & Download"| D
```

---

## 2. Langkah-Langkah Menyambungkan

### Langkah 1 — Upload Hasil Foto dari Aplikasi Booth
Setiap kali 1 sesi foto tamu selesai dicetak:
1. Buat kode sesi unik (huruf/angka/`-`/`_`), contoh: `SWF-13276` atau `WED24-081`.
2. Upload file hasil sesi ke public storage (Cloudflare R2, Supabase Storage, AWS S3, atau server publik):
   - **Wajib:** File hasil cetak **Photo Strip** (`strip.jpg`)
   - **Opsional:** Foto individual kamera (**Studio Photo** `pose-01.jpg`, `pose-02.jpg`, dst.)
   - **Opsional:** File animasi **GIF / Boomerang** (`boomerang.gif`)
3. Simpan data sesi beserta URL file-nya di database / backend booth.

---

### Langkah 2 — Sediakan 1 Endpoint API di Backend Booth
Web SWF hanya butuh **1 endpoint `GET`** dari backend aplikasi booth:

```http
GET {GALLERY_API_BASE_URL}/sessions/{kode}
Accept: application/json
Authorization: Bearer {GALLERY_API_KEY}   # opsional, otomatis dikirim jika env diisi
```

#### Response Sukses (`HTTP 200 OK`)
```json
{
  "code": "SWF-13276",
  "eventName": "Wedding Andini & Dimas",
  "eventDate": "24 Januari 2027",
  "venue": "Kemang, Jakarta Selatan",
  "expiresAt": "Tersedia 30 hari",
  "printStrip": {
    "id": "strip-13276",
    "url": "https://cdn.snapwithfriend.com/sessions/SWF-13276/strip.jpg",
    "filename": "SWF-13276-photo-strip.jpg",
    "label": "Photo Strip · 2×6"
  },
  "gif": {
    "id": "gif-13276",
    "url": "https://cdn.snapwithfriend.com/sessions/SWF-13276/boomerang.gif",
    "filename": "SWF-13276-boomerang.gif",
    "label": "Boomerang GIF"
  },
  "rawPhotos": [
    {
      "id": "raw-1",
      "url": "https://cdn.snapwithfriend.com/sessions/SWF-13276/pose-1.jpg",
      "filename": "SWF-13276-pose-01.jpg",
      "label": "Pose 01"
    },
    {
      "id": "raw-2",
      "url": "https://cdn.snapwithfriend.com/sessions/SWF-13276/pose-2.jpg",
      "filename": "SWF-13276-pose-02.jpg",
      "label": "Pose 02"
    },
    {
      "id": "raw-3",
      "url": "https://cdn.snapwithfriend.com/sessions/SWF-13276/pose-3.jpg",
      "filename": "SWF-13276-pose-03.jpg",
      "label": "Pose 03"
    }
  ]
}
```

#### Response Jika Kode Tidak Ditemukan (`HTTP 404 Not Found`)
```json
{
  "error": "Session not found"
}
```

#### Keterangan Field:
| Field | Wajib? | Keterangan |
| --- | --- | --- |
| `code` | Opsional | Kode sesi (fallback otomatis ke parameter URL `{kode}`) |
| `eventName` | Opsional | Nama acara (default: `"Snap With Friends Event"`) |
| `eventDate` | Opsional | Tanggal acara (string bebas, misal `"24 Jan 2027"`) |
| `venue` | Opsional | Lokasi/venue acara |
| `expiresAt` | Opsional | Info masa simpan (misal `"Tersedia 30 hari"`) |
| `printStrip.url` | **Wajib** | URL gambar Photo Strip resolusi penuh |
| `printStrip.filename` | Opsional | Nama file saat diunduh tamu |
| `gif` | Opsional | Isi `null` atau hapus field jika tidak ada GIF |
| `rawPhotos` | Opsional | Array foto individual (`[]` jika hanya menyediakan strip) |

---

### Langkah 3 — Isi Environment Variable di Web SWF
Buat atau edit file `.env.local` di root folder `snap-with-friend` (atau atur di **Vercel → Settings → Environment Variables** saat deploy):

```env
# URL base backend aplikasi booth (tanpa slash di akhir)
GALLERY_API_BASE_URL=https://api-booth-kamu.com

# Opsional: isi jika endpoint backend butuh Authorization: Bearer <token>
GALLERY_API_KEY=rahasia-token-kamu
```

Setelah `.env.local` disimpan, restart server Next.js (`npm run build` lalu `npx next start -p 3030`, atau `npm run dev`).

> **Catatan:** Selama `GALLERY_API_BASE_URL` masih kosong, web otomatis berjalan di **Preview Mode** menggunakan 2 kode demo lokal: `SWF-13276` dan `SWF-13911`.

---

### Langkah 4 — Generate QR Code di Aplikasi Booth
Di layar aplikasi booth, buat QR Code yang mengarah ke URL:

- **Production:** `https://snapwithfriend.com/g/{KODE_SESI}`
- **Testing Lokal (1 jaringan Wi-Fi):** `http://<IP_LAPTOP>:3030/g/{KODE_SESI}`

Contoh: `https://snapwithfriend.com/g/SWF-13276`

---

## 3. Contoh Kode Backend Siap Pakai

### Opsi A — Node.js (Express)
```js
import express from "express";
const app = express();

// Contoh penyimpanan sementara (ganti dengan database: Supabase / Postgres / SQLite)
const sessions = new Map();

// Dipanggil oleh aplikasi booth setelah upload foto selesai
app.use(express.json());
app.post("/sessions", (req, res) => {
  const { code, eventName, eventDate, venue, printStrip, gif, rawPhotos } = req.body;
  if (!code || !printStrip?.url) {
    return res.status(400).json({ error: "code dan printStrip.url wajib diisi" });
  }
  const key = String(code).trim().toUpperCase();
  sessions.set(key, {
    code: key,
    eventName: eventName || "Snap With Friends Event",
    eventDate: eventDate || "",
    venue: venue || "",
    expiresAt: "Tersedia 30 hari",
    printStrip,
    gif: gif || null,
    rawPhotos: rawPhotos || [],
  });
  res.status(201).json({ ok: true, galleryUrl: `https://snapwithfriend.com/g/${key}` });
});

// Dipanggil oleh Web SWF (/g/[kode])
app.get("/sessions/:kode", (req, res) => {
  const key = String(req.params.kode).trim().toUpperCase();
  const data = sessions.get(key);
  if (!data) return res.status(404).json({ error: "Session not found" });
  res.json(data);
});

app.listen(4000, () => console.log("Booth API running on http://localhost:4000"));
```

### Opsi B — Python (FastAPI)
```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI()

class PhotoAsset(BaseModel):
    id: str
    url: str
    filename: str
    label: Optional[str] = None

class SessionPayload(BaseModel):
    code: str
    eventName: str = "Snap With Friends Event"
    eventDate: str = ""
    venue: Optional[str] = None
    expiresAt: Optional[str] = "Tersedia 30 hari"
    printStrip: PhotoAsset
    gif: Optional[PhotoAsset] = None
    rawPhotos: List[PhotoAsset] = []

SESSIONS: dict[str, SessionPayload] = {}

@app.post("/sessions")
def create_session(payload: SessionPayload):
    key = payload.code.strip().upper()
    payload.code = key
    SESSIONS[key] = payload
    return {"ok": True, "galleryUrl": f"https://snapwithfriend.com/g/{key}"}

@app.get("/sessions/{kode}")
def get_session(kode: str):
    key = kode.strip().upper()
    if key not in SESSIONS:
        raise HTTPException(status_code=404, detail="Session not found")
    return SESSIONS[key]
```

---

## 4. Penting: Pengaturan CORS pada Storage Foto

Agar tombol **"Unduh Photo Strip"** dan **"Unduh Semua"** langsung mengunduh file ke galeri HP tamu (bukan hanya membuka gambar di tab baru), aktifkan CORS pada bucket storage (Cloudflare R2 / S3 / Supabase Storage):

```json
[
  {
    "AllowedOrigins": ["https://snapwithfriend.com", "http://localhost:3030"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"]
  }
]
```

*(Jika CORS belum diaktifkan, tombol unduh tetap bekerja dengan fallback membuka URL file di tab baru).*

---

## 5. Cara Tes Sambungan Lokal

1. Jalankan backend booth di laptop (misal di `http://localhost:4000`).
2. Isi di `snap-with-friend/.env.local`:
   ```env
   GALLERY_API_BASE_URL=http://localhost:4000
   ```
3. Restart server Next.js (`snap-with-friend`) di port `3030`.
4. Tes endpoint proxy di browser atau terminal:
   ```powershell
   Invoke-RestMethod http://localhost:3030/api/gallery/SWF-13276
   ```
5. Buka `http://localhost:3030/g/SWF-13276` — pastikan badge `Preview Mode` sudah hilang (tanda data sudah ditarik **live** dari backend aplikasi booth!).
