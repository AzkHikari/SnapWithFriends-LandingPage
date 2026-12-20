<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/images/logo/logo-swf-with-text-no-bg.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/images/logo/logo-swf-black-bg-feeds.png" />
    <img src="./public/images/logo/logo-swf-black-bg-feeds.png" alt="Snap With Friends Logo" width="180" />
  </picture>

  <h1>Snap With Friends (SWF)</h1>
  <p>
    <strong>Landing Page, Pricelist, Chatbot Evelyn, Live Cloud QR Gallery, Analitik Bisnis, CMS &amp; Dokumen Guideline</strong>
  </p>

  <p>
    <a href="https://www.swfriends.my.id">
      <img src="https://img.shields.io/badge/Live_Site-www.swfriends.my.id-070709?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Site" />
    </a>
    <img src="https://img.shields.io/badge/Next.js-15.2-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Vercel_Blob-Cloud_Storage-070709?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Blob" />
    <img src="https://img.shields.io/badge/Gemini_AI-Chatbot_Evelyn-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI" />
  </p>

  <p>
    <a href="#walkthrough-demo">Walkthrough Demo</a> ·
    <a href="#fitur-utama">Fitur Utama</a> ·
    <a href="#preview--showcase-visual">Showcase</a> ·
    <a href="#arsitektur-sistem">Arsitektur</a> ·
    <a href="#tech-stack">Tech Stack</a> ·
    <a href="#cara-menjalankan-di-lokal">Cara Menjalankan</a> ·
    <a href="#environment-variables">Environment</a> ·
    <a href="#ringkasan-api-endpoints">API</a> ·
    <a href="#deployment-vercel">Deployment</a>
  </p>
</div>

---

## Tentang Proyek

**Snap With Friends (SWF)** adalah aplikasi web berbasis Next.js untuk operasional photobooth event (wedding, corporate, ulang tahun, pensi, acara kampus, hingga booth self-service). Platform ini menggabungkan beberapa fungsi utama dalam satu aplikasi:

1. **Landing Page & Booking (`/`):** Menampilkan koleksi frame, galeri hasil cetak, simulasi pricelist langsung ke WhatsApp admin, serta asisten chat **Evelyn**.
2. **Galeri QR Tamu (`/g/[kode]`):** Menerima upload foto strip, pose satuan, dan video **Live Photo MP4** dari [Desktop Photobooth App](https://github.com/ultra-dot/SnapWithFriends) ke **Vercel Blob** dengan retensi otomatis **7 hari (WIB)**.
3. **Panel Admin (`/admin`):** Dashboard privat untuk **Galeri Cloud**, **Analitik & Data**, **CMS Landing Page**, pengaturan **Chatbot Evelyn**, dan **Dokumen Guideline**.
4. **Dokumen Guideline Publik (`/guideline`):** Panduan bergambar yang dapat diakses publik untuk cara pakai CMS website dan aplikasi desktop photobooth.

| Halaman | URL Produksi | Keterangan |
| :--- | :--- | :--- |
| **Landing Page** | [`https://www.swfriends.my.id`](https://www.swfriends.my.id) | Hero, Rak Frame, Pricelist, Galeri, Testimoni, FAQ & Chatbot Evelyn |
| **Demo QR Gallery** | [`/g/SWF-13276`](https://www.swfriends.my.id/g/SWF-13276) · [`/g/SWF-13911`](https://www.swfriends.my.id/g/SWF-13911) | Halaman unduhan foto tamu (Preview Mode jika belum terhubung ke sesi live) |
| **Dokumen Guideline** | [`/guideline`](https://www.swfriends.my.id/guideline) | Panduan visual operasional Galeri Cloud, CMS Landing Page, dan Aplikasi Booth |
| **Panel Admin** | [`/admin`](https://www.swfriends.my.id/admin) | Galeri Cloud, Analitik & Data, CMS, Chatbot Evelyn & Guideline (terproteksi password) |

---

## Walkthrough Demo

<div align="center">
  <a href="https://www.swfriends.my.id">
    <img src="./docs/media/swf-walkthrough-v2.gif" alt="Snap With Friends Live Web Walkthrough Demo" width="100%" />
  </a>
  <p>
    <sub>
      <b>Alur Demo (01 → 12):</b>
      Hero &amp; Vesper Silk Wave → Rak Frame → Pricelist &amp; Estimasi WA → Galeri Hasil Asli → Chatbot Evelyn → QR Guest Gallery (<code>/g/SWF-13276</code>) → Dokumen Guideline (<code>/guideline</code>) → <code>/admin</code> Galeri Cloud → Analitik &amp; Data → CMS Frame → CMS Pricelist → Konfigurasi Chatbot AI
    </sub>
  </p>
</div>

---

## Fitur Utama

### 1. Landing Page & Booking (`/`)
- **Tema Darkroom:** Palet gelap (`#070709` & `#F4F4F5`), font self-hosted `Newsreader` + `DM Sans`, dan backdrop 2D Canvas **Vesper Silk Wave** yang pause otomatis saat di luar viewport serta mendukung `prefers-reduced-motion`.
- **Rak Koleksi Frame (`#frame`):** Katalog layout frame dengan preview interaktif (dukungan scroll horizontal jika lebih dari 5 frame), navigasi keyboard (`Esc`, `←`, `→`), dan keterkaitan langsung ke kalkulator Pricelist.
- **Pricelist & Estimasi WA (`#pricelist`):** Pemilihan jenis acara, paket durasi (patokan favorit **`4,5 Jam · Rp 2.000.000 · 300 strip`**), add-on opsional, jadwal/lokasi, dan generator pesan WhatsApp terisi otomatis.
- **Galeri 2-Tier, Testimoni & FAQ (`#galeri`, `#faq`):** Menampilkan hasil asli **Foto Kamera Studio (3:2)** dan **Photo Strip (2:3)** dengan filter tab, Lightbox HD, testimoni klien, dan FAQ teknis.

### 2. Chatbot Evelyn (`POST /api/chat`)
- **Server-Side AI:** Mendukung **Google Gemini** (`@google/genai`), opsi fallback **Groq** (`GROQ_API_KEY`), serta layanan opsional FastAPI Intent & RAG lokal (`data-science/asisten-cetak/`).
- **Konfigurasi Dinamis:** Persona, prompt, dan knowledge base dapat diatur dari tab **Chatbot AI** di `/admin` dan otomatis tersinkron dengan pricelist website.
- **Proteksi & Fallback:** Rate limiting per IP (`15 pesan/jam/IP`), batas riwayat pesan, timeout, quick-reply chips, dan fallback otomatis ke tombol WhatsApp admin jika API key kosong atau penuh.

### 3. Live Cloud QR Guest Gallery (`/g/[kode]`)
- **Resolusi Multi-Sumber:** Mengecek urutan: **1) Upstream Booth API (`GALLERY_API_BASE_URL`) → 2) Vercel Blob Storage (`BLOB_READ_WRITE_TOKEN`) → 3) Sesi Demo Lokal (`SWF-13276`, `SWF-13911`)**.
- **Photo Strip, Live Photo MP4 & Pose Satuan:** Menampilkan switcher **`Live | Foto`** untuk sesi yang memiliki video Live Photo MP4 dari Desktop App, unduh satuan maupun **Unduh Semua**, serta tombol **Bagikan** (Web Share API / salin link).
- **Retensi 7 Hari (WIB):** Menampilkan batas waktu unduhan dalam format WIB dan halaman kedaluwarsa dengan tautan permintaan arsip ke WhatsApp admin.

### 4. Panel Admin (`/admin`) & Dokumen Guideline (`/guideline`)
Terproteksi `SWF_ADMIN_PASSWORD` dengan `crypto.timingSafeEqual` dan signed cookie **HMAC-SHA256** (`HttpOnly`, 24 jam):
- **Galeri Cloud:** Pantau kuota storage (`1 GB`), cari kode sesi/event/mode, **filter status** (`Semua / Aktif / Kadaluarsa`) dan **filter mode sesi** (`Self-Service / Event Reguler / Event Khusus`), salin link QR, **cetak ulang 4R borderless** langsung dari browser, perpanjang `+7 Hari`, hapus satuan/massal, serta **Vercel Cron** auto-cleanup harian pukul **03.00 WIB**.
- **Analitik & Data:** Ringkasan omzet, total transaksi, rata-rata nilai sesi, distribusi kategori/frame/metode bayar, proyeksi 7 hari, serta rekomendasi operasional. Menerima sinkronisasi otomatis transaksi berbayar/voucher/add-on dari Desktop App (`POST /api/booth/transactions`), mendukung input manual untuk booking event khusus, serta mode data CSV.
- **CMS Landing Page:** Kelola **Hero & Strip Awal**, **Koleksi Frame**, **Pricelist & Add-on**, **Galeri Landing**, **Testimoni & FAQ**, serta **Kontak & Brand** langsung dari `/admin` (disimpan di Vercel Blob dengan fallback ke [`src/config/swf-data.ts`](./src/config/swf-data.ts)).
- **Dokumen Guideline (`/admin` & `/guideline`):** Panduan bergambar lengkap untuk Galeri Cloud, CMS Landing Page, dan Aplikasi Photobooth Desktop (termasuk pengaturan Kamera DSLR USB, Preset Cepat Multi-Printer, dan Kalibrasi Cetak).

---

## Preview & Showcase Visual

### Koleksi 5 Signature Frame Templates (`#frame`)

| N°01 · Cobalt Crimson | N°02 · Dark Terracotta | N°03 · Leopard Wild | N°04 · Fawn Velvet | N°05 · Custom 4R |
| :---: | :---: | :---: | :---: | :---: |
| <img src="./public/images/frames-clean/frame-01-cobalt-crimson.jpg" alt="Frame Cobalt Crimson" width="150" /> | <img src="./public/images/frames-clean/frame-02-dark-terracotta.jpg" alt="Frame Dark Terracotta" width="150" /> | <img src="./public/images/frames-clean/frame-03-leopard-wild.jpg" alt="Frame Leopard Wild" width="150" /> | <img src="./public/images/frames-clean/frame-04-fawn-velvet.jpg" alt="Frame Fawn Velvet" width="150" /> | <img src="./public/images/frames-clean/frame-05-custom-4r.jpg" alt="Frame Custom 4R" width="150" /> |
| `2×2 Portrait` | `2×2 Portrait` | `2×3 Landscape` | `2×3 Landscape` | `Your Theme` |

### Hasil Asli Event SWF (`#galeri` & `/g/[kode]`)

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./public/images/raw/raw_13276_image1_20260905-200203.jpg" alt="Studio Photo DSLR 3:2 - Group Studio Flash" width="100%" />
      <br /><sub><b>Studio Photo (DSLR 3:2)</b> — Group Studio Flash</sub>
    </td>
    <td align="center" width="50%">
      <img src="./public/images/raw/raw_13944_image4_20260911-220024.jpg" alt="Studio Photo DSLR 3:2 - Evening Gala Lighting" width="100%" />
      <br /><sub><b>Studio Photo (DSLR 3:2)</b> — Evening Gala Lighting</sub>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" width="33.3%">
      <img src="./public/images/strips/photorex_13276_20260905-200203.jpg" alt="Photo Strip Custom Doodle Edition" width="220" />
      <br /><sub><b>Photo Strip (2:3)</b> — Custom Doodle Edition</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./public/images/strips/photorex_13911_20260911-182613.jpg" alt="Photo Strip Classic Minimal White" width="220" />
      <br /><sub><b>Photo Strip (2:3)</b> — Classic Minimal White</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./public/images/strips/photorex_13328_20260905-202307.jpg" alt="Photo Strip Playful Couple" width="220" />
      <br /><sub><b>Photo Strip (2:3)</b> — Playful Couple Strip</sub>
    </td>
  </tr>
</table>

---

## Arsitektur Sistem

```mermaid
flowchart LR
    subgraph Client["Pengunjung & Tamu Event"]
        U1["Calon Klien (IG / Web)"]
        U2["Tamu Scan QR di Booth"]
    end

    subgraph Booth["Aplikasi Photobooth & Admin"]
        B["Desktop Booth App (Windows)"]
        AD["Operator / Admin (/admin)"]
    end

    subgraph NextApp["Next.js 15 App (www.swfriends.my.id)"]
        LP["Landing Page + Pricelist + /guideline"]
        CHAT["POST /api/chat (Evelyn AI)"]
        BOOTH_API["POST /api/booth/sessions & /transactions"]
        GAL["SSR /g/[kode] & /api/gallery/[kode]"]
        ADMIN_API["/api/admin/* (Galeri, Analitik, CMS, AI)"]
        CRON["GET /api/booth/cleanup (Cron 03.00 WIB)"]
    end

    subgraph External["Layanan Eksternal"]
        WA["WhatsApp Admin (+62 815-6498-3340)"]
        AI["Gemini / Groq / Optional FastAPI RAG"]
        BLOB["Vercel Blob Storage (Sesi, CMS & Transaksi)"]
    end

    U1 --> LP
    LP -->|"Booking Pre-filled"| WA
    LP --> CHAT --> AI
    CHAT -.->|"Fallback"| WA

    B -->|"Strip + Pose + Live MP4 + sessionMode + Tx"| BOOTH_API --> BLOB
    U2 --> GAL --> BLOB
    AD --> ADMIN_API --> BLOB
    CRON -->|"Auto-hapus sesi expired"| BLOB
```

---

## Tech Stack

| Kategori | Teknologi | Detail Implementasi |
| :--- | :--- | :--- |
| **Framework** | Next.js `15.2` (App Router) | Server Components, Dynamic Routes (`/g/[kode]`), Route Handlers (`/api/*`) |
| **UI & Bahasa** | React `19` + TypeScript `5.7` | Strict typing untuk sesi galeri, transaksi analitik, CMS, dan komponen UI |
| **Styling** | Tailwind CSS `v4` (`@tailwindcss/postcss`) | Design tokens CSS variables di `src/app/globals.css` |
| **Animasi & Grafis** | Framer Motion `12` + WAAPI + 2D Canvas | Camera dolly zoom, flying-orb arc, Vesper Silk Wave backdrop |
| **Ikon & Font** | Lucide React `0.475`, `@fontsource/newsreader`, `@fontsource/dm-sans` | Ikon ringan dan self-hosted fonts tanpa ketergantungan CDN font eksternal |
| **AI Assistant** | `@google/genai` `^3.8.0` (+ opsi Groq & FastAPI RAG) | Chatbot Evelyn server-side dengan konfigurasi dinamis & fallback WA |
| **Storage & Cron** | `@vercel/blob` `^2.9.0` + Vercel Cron | Penyimpanan sesi foto/video, config CMS, log transaksi live, & auto-cleanup `03.00 WIB` |
| **Keamanan Admin** | Node.js `node:crypto` | HMAC-SHA256 signed `HttpOnly` cookie + `timingSafeEqual` |

---

## Cara Menjalankan di Lokal

### Prasyarat
- **Node.js** `v20.x` atau lebih baru (teruji di Node `v22` / `v24`)
- **npm** `v10.x` atau lebih baru
- **Git**

### Langkah Instalasi

1. **Clone repository & masuk ke direktori proyek:**
   ```bash
   git clone https://github.com/AzkHikari/SnapWithFriends-LandingPage.git
   cd SnapWithFriends-LandingPage
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Buat file `.env.local` (opsional untuk mode demo lokal):**
   ```powershell
   Copy-Item .env.example .env.local
   ```
   > **Mode Demo Tanpa API Key:** Tanpa mengisi `.env.local`, landing page, rak frame, pricelist, galeri, `/guideline`, dan demo galeri QR (`/g/SWF-13276`, `/g/SWF-13911`) tetap dapat dijalankan.

4. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka **`http://localhost:3000`**.

5. **Build produksi & pengecekan lint:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

### Checklist Uji Cepat di Lokal
- Landing Page: `http://localhost:3000`
- Dokumen Guideline Publik: `http://localhost:3000/guideline`
- Demo Galeri QR: `http://localhost:3000/g/SWF-13276` dan `http://localhost:3000/g/SWF-13911`
- Health Check Storage Booth: `http://localhost:3000/api/booth/health`
- Dashboard Admin: `http://localhost:3000/admin` *(butuh `SWF_ADMIN_PASSWORD` di `.env.local`)*

> **Catatan Pengujian Lengkap:** Rincian pengujian endpoint produksi, fungsional Web/Admin, Gen AI (Chatbot Evelyn, klasifikasi intent, ChromaDB RAG, 10 pertanyaan luar konteks), serta verifikasi data Data Science tersedia di [`docs/TESTING.md`](./docs/TESTING.md).

---

## Environment Variables

Salin template dari [`.env.example`](./.env.example) ke `.env.local` (lokal) atau atur di **Vercel → Project Settings → Environment Variables** (produksi):

| Variable | Wajib? | Default | Kegunaan |
| :--- | :---: | :---: | :--- |
| `GEMINI_API_KEY` | Opsional | — | Mengaktifkan Chatbot Evelyn via Google Gemini (`POST /api/chat`). |
| `GEMINI_MODEL` | Opsional | `gemini-2.5-flash` | Override nama model Gemini yang dipakai chatbot. |
| `GROQ_API_KEY` | Opsional | — | Fallback AI provider jika `GEMINI_API_KEY` tidak diset. |
| `GROQ_MODEL` | Opsional | `openai/gpt-oss-20b` | Override nama model Groq. |
| `INTENT_RAG_API_URL` | Opsional | `http://127.0.0.1:8000` | URL service FastAPI Intent & RAG (`data-science/asisten-cetak`) jika dijalankan. |
| `BLOB_READ_WRITE_TOKEN` | **Wajib (Live)** | — | Token Vercel Blob Storage untuk sesi galeri, CMS config, dan transaksi analitik. |
| `GALLERY_API_KEY` | **Disarankan** | — | Kunci autentikasi (`Authorization: Bearer` / `x-booth-api-key`) untuk upload sesi & transaksi dari Desktop App. |
| `SWF_ADMIN_PASSWORD` | **Wajib (`/admin`)** | — | Password login khusus halaman `/admin`. |
| `SWF_ADMIN_SESSION_SECRET` | Opsional | `SWF_ADMIN_PASSWORD` | Secret terpisah untuk signing cookie sesi admin (HMAC-SHA256). |
| `CRON_SECRET` | **Disarankan** | — | Secret otorisasi request otomatis Vercel Cron ke `/api/booth/cleanup`. |
| `GALLERY_RETENTION_DAYS` | Opsional | `7` | Lama penyimpanan sesi foto dalam hari (`1–90`) sebelum kadaluarsa & dihapus Cron. |
| `GALLERY_API_BASE_URL` | Opsional | — | URL backend booth eksternal jika tidak menggunakan Vercel Blob bawaan. |
| `NEXT_PUBLIC_GALLERY_BASE_URL` | Opsional | `/g` (internal) | Isi hanya jika modal **Unduh Foto Event** diarahkan ke domain eksternal. |

---

## Ringkasan API Endpoints

### Publik & Chatbot
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/chat` | Chatbot Evelyn (Gemini / Groq / optional RAG, rate limit `15 req/jam/IP`, fallback WA) |
| `GET` | `/api/gallery/[kode]` | Mengambil metadata & URL strip/pose/video sesi QR (JSON, `no-store`) |
| `GET` | `/api/recommendations` | Rekomendasi layanan & paket berbasis data analitik |

### Integrasi Aplikasi Booth & Cron
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/booth/health` | Publik | Cek status layanan & apakah `BLOB_READ_WRITE_TOKEN` aktif |
| `POST` | `/api/booth/sessions` | `GALLERY_API_KEY` | Upload `multipart/form-data` (`metadata` termasuk `sessionMode`, `strip`, `liveVideo`, `rawPhotos[]`) |
| `GET` | `/api/booth/sessions/[kode]` | Publik | Lookup sesi galeri berdasarkan kode sesi |
| `GET` / `POST` | `/api/booth/transactions` | `GALLERY_API_KEY` | Terima sinkronisasi transaksi berbayar/voucher/add-on dari Desktop App ke Vercel Blob |
| `GET` | `/api/booth/analytics` | `GALLERY_API_KEY` | Ringkasan analitik bisnis (omzet, sesi, distribusi, proyeksi) |
| `GET` | `/api/booth/cleanup` | `CRON_SECRET` / `GALLERY_API_KEY` / `x-vercel-cron` | Menghapus massal seluruh sesi Blob yang melewati masa retensi |

### Panel Admin (Private — Cookie HMAC-SHA256)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` / `DELETE` | `/api/admin/login` | Login (set signed `HttpOnly` cookie 24 jam) & Logout |
| `GET` / `DELETE` | `/api/admin/sessions` | Daftar sesi Cloud (termasuk `sessionMode`) + statistik storage, atau hapus massal |
| `PATCH` / `DELETE` | `/api/admin/sessions/[kode]` | Perpanjang masa simpan (`+7 hari`) atau hapus 1 sesi |
| `POST` | `/api/admin/cleanup` | Trigger manual pembersihan seluruh sesi kadaluarsa |
| `GET` / `POST` / `DELETE` | `/api/admin/analytics` | Ambil data analitik, tambah transaksi manual (mis. booking event khusus), atau hapus transaksi |
| `GET` / `PUT` | `/api/admin/site-config` | Baca & simpan konfigurasi CMS Landing Page (Hero, Frame, Pricelist, Galeri, Testimoni, FAQ, Kontak) |
| `POST` | `/api/admin/site-upload` | Upload aset gambar baru dari CMS ke Vercel Blob |
| `GET` / `PUT` | `/api/admin/ai-config` | Baca & simpan konfigurasi Chatbot Evelyn |

---

## Struktur Direktori

```text
SnapWithFriends-LandingPage/
├── src/
│   ├── app/
│   │   ├── admin/page.tsx                     # Private dashboard /admin (noindex)
│   │   ├── guideline/page.tsx                 # Dokumen Guideline publik (/guideline)
│   │   ├── g/[kode]/page.tsx                  # Halaman galeri unduhan QR tamu (SSR)
│   │   ├── api/
│   │   │   ├── admin/                         # login, sessions, cleanup, analytics, site-config, site-upload, ai-config
│   │   │   ├── booth/                         # health, sessions, transactions, analytics, cleanup
│   │   │   ├── chat/route.ts                  # Chatbot Evelyn + rate limit + fallback WA
│   │   │   ├── gallery/[kode]/route.ts        # Public JSON resolver sesi galeri QR
│   │   │   └── recommendations/route.ts       # Endpoint rekomendasi bisnis/paket
│   │   ├── globals.css                        # Design tokens Darkroom & utilitas CSS
│   │   ├── layout.tsx                         # SEO metadata, viewport & self-host fonts
│   │   └── page.tsx                           # Entry root landing page
│   ├── components/
│   │   ├── admin/
│   │   │   ├── AdminGuidelinePanel.tsx        # Panduan bergambar Web & Desktop App
│   │   │   ├── AnalyticsDashboardPanel.tsx    # Dashboard Analitik & Data
│   │   │   ├── AiChatbotPanel.tsx             # Konfigurasi Chatbot Evelyn
│   │   │   └── SiteCmsPanels.tsx              # CMS Hero, Frame, Pricelist, Galeri, FAQ, Kontak
│   │   ├── AdminGalleryClient.tsx             # Shell utama /admin & manajemen Galeri Cloud
│   │   ├── GuestGalleryClient.tsx             # UI galeri QR tamu (/g/[kode]) + switcher Live Photo
│   │   ├── LandingPageClient.tsx              # Orchestrator landing page
│   │   ├── ChatbotWidget.tsx                  # Floating bubble Chatbot Evelyn
│   │   └── ...                                # Navbar, HeroSection, FrameDollyShowcase, BookingCalculator, dll.
│   ├── config/
│   │   └── swf-data.ts                        # Default data & Single Source of Truth (harga, WA, frame, FAQ)
│   └── lib/
│       ├── gallery-sessions.ts                # Kontrak sesi (termasuk sessionMode) & format WIB
│       ├── admin-auth.ts                      # Verifikasi password & signed cookie HMAC-SHA256
│       ├── admin-blob.ts                      # Operasi list, extend, & bulk delete Vercel Blob
│       ├── ds-analytics.ts                    # Agregasi, proyeksi & persistence transaksi analitik
│       ├── site-config.ts                     # Loader & saver konfigurasi CMS Vercel Blob
│       └── ai-config.ts                       # Loader & saver konfigurasi Chatbot Evelyn
├── data-science/                              # Service opsional Python (asisten-cetak & notebook analisis)
├── public/images/                             # Logo, frames, strips, raw DSLR & screenshot guideline
├── docs/
│   ├── media/swf-walkthrough-v2.gif           # Walkthrough GIF untuk README
│   ├── TESTING.md                             # Catatan pengujian lengkap Web, AI & Data Science
│   ├── GALLERY-INTEGRATION.md                 # Kontrak integrasi Desktop App <-> /g/[kode]
│   └── ANALYTICS-INTEGRATION.md               # Kontrak sinkronisasi transaksi <-> Analitik
├── vercel.json                                # Jadwal Vercel Cron auto-cleanup (03.00 WIB)
├── next.config.ts
├── .env.example
└── package.json
```

---

## Deployment (Vercel)

1. Import repository ini ke **Vercel** (framework preset: `Next.js`).
2. Hubungkan **Vercel Blob Storage** dari tab **Storage** di project Vercel (otomatis menyuntikkan `BLOB_READ_WRITE_TOKEN`).
3. Tambahkan Environment Variables di **Project Settings → Environment Variables**:
   - `SWF_ADMIN_PASSWORD` *(untuk akses `/admin`)*
   - `GALLERY_API_KEY` *(untuk autentikasi upload sesi & transaksi dari Desktop App)*
   - `GEMINI_API_KEY` *(dan opsional `GROQ_API_KEY` untuk Chatbot Evelyn)*
   - `CRON_SECRET` *(untuk mengamankan endpoint auto-cleanup)*
   - `GALLERY_RETENTION_DAYS=7` *(opsional, default 7 hari)*
4. Deploy — [`vercel.json`](./vercel.json) otomatis mendaftarkan **Vercel Cron** harian pada `0 20 * * *` UTC (**03.00 WIB**) untuk membersihkan sesi yang melewati masa simpan.
