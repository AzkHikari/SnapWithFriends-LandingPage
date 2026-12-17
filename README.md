<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/images/logo/logo-swf-with-text-no-bg.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/images/logo/logo-swf-black-bg-feeds.png" />
    <img src="./public/images/logo/logo-swf-black-bg-feeds.png" alt="Snap With Friends Logo" width="180" />
  </picture>

  <h1>Snap With Friends (SWF)</h1>
  <p>
    <strong>Editorial Darkroom Landing Page, Pricelist, AI CS Chatbot, Live Cloud QR Gallery &amp; Private Admin Dashboard</strong>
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
    <img src="https://img.shields.io/badge/Gemini_AI-CS_Chatbot-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI" />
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

**Snap With Friends (SWF)** adalah platform web *end-to-end* untuk layanan photobooth event (wedding, corporate, ulang tahun, pensi, dan acara kampus). Website ini dirancang bukan sekadar *company profile* statis, melainkan ekosistem lengkap yang menghubungkan:

1. **Corong Konversi Klien (*Conversion Funnel*):** Memamerkan kualitas cetakan & frame asli, menyediakan simulasi estimasi paket transparan langsung ke WhatsApp admin, serta dukungan CS AI 24/7.
2. **Ekosistem Galeri QR Cloud Live (`/g/[kode]`):** Menerima upload foto langsung dari aplikasi desktop photobooth ke **Vercel Blob**, menampilkan halaman unduhan HD *mobile-first* untuk tamu dengan batas retensi otomatis **7 hari (WIB)**.
3. **Panel Operasional Admin (`/admin`):** Dashboard privat untuk memantau penggunaan storage, mencari/memfilter sesi, **cetak ulang (reprint) 4R borderless** langsung dari browser, memperpanjang masa simpan `+7 hari`, hingga membersihkan file kadaluarsa secara manual maupun otomatis via **Vercel Cron**.

| Halaman | URL Produksi | Keterangan |
| :--- | :--- | :--- |
| **Landing Page** | [`https://www.swfriends.my.id`](https://www.swfriends.my.id) | Hero, Rak Frame Interaktif, Pricelist, Galeri, Testimoni, FAQ & AI CS |
| **Demo QR Gallery** | [`/g/SWF-13276`](https://www.swfriends.my.id/g/SWF-13276) · [`/g/SWF-13911`](https://www.swfriends.my.id/g/SWF-13911) | Portal unduhan foto tamu (Preview Mode jika belum terhubung ke sesi live) |
| **Admin Galeri Cloud** | [`/admin`](https://www.swfriends.my.id/admin) | Manajemen sesi Vercel Blob, kuota storage & cetak 4R (terproteksi password) |

---

## Walkthrough Demo

<div align="center">
  <a href="https://www.swfriends.my.id">
    <img src="./docs/media/swf-walkthrough.gif" alt="Snap With Friends Live Web Walkthrough Demo" width="100%" />
  </a>
  <p>
    <sub>
      <b>Alur Demo (01 → 08):</b>
      Hero &amp; Vesper Silk Wave → Interactive 5-Frame Shelf → Camera Dolly Zoom → Pricelist &amp; WhatsApp → Galeri Hasil Asli → AI CS Chatbot → Instant QR Guest Gallery (<code>/g/SWF-13276</code>) → Private Admin Cloud Gallery (<code>/admin</code>)
    </sub>
  </p>
</div>

---

## Fitur Utama

### 1. Landing Page & Konversi Booking (`/`)
- **Editorial Darkroom Aesthetic:** Tema *Monochrome Darkroom / Silver-Gelatin* (`#070709` & `#F4F4F5`) dengan *film grain* halus, tipografi self-hosted `Newsreader` + `DM Sans`, dan backdrop 2D Canvas **Vesper Silk Wave** yang ringan, *auto-pause* saat di luar viewport, serta mendukung `prefers-reduced-motion`.
- **Interactive Camera Dolly Frame Shelf (`#frame`):** 5 koleksi layout frame SWF dengan spotlight hover, animasi WAAPI *camera dolly zoom* + *focus-rack blur*, navigasi keyboard (`Esc`, `←`, `→`), dan animasi *flying-orb* yang langsung mengaitkan frame pilihan ke tombol **Booking Sekarang** dan **Pricelist**.
- **Pricelist (`#pricelist`):** Simulasi harga *real-time* untuk jenis acara, pilihan paket (patokan favorit **`4,5 Jam · Rp 2.000.000 · 300 strip`**), add-on opsional, jadwal/lokasi, dan referensi frame dengan generator link WhatsApp *pre-filled* otomatis.
- **Alur Pemesanan, Galeri 2-Tier & FAQ (`#alur`, `#galeri`, `#faq`):** Menampilkan hasil asli **Studio Photo (DSLR `3:2`)** dan **Photo Strip (`2:3`)** lengkap dengan filter tab, **Lightbox Full-HD** (Zoom HD + navigasi keyboard), testimoni klien, dan accordion FAQ teknis.
- **Mobile-First Polish:** Dioptimalkan untuk layar HP (anti auto-zoom input iOS, `dvh` viewport, `safe-area-inset-bottom`, dan backdrop *tap-outside* pada mobile drawer).

### 2. Floating AI Customer Service (`POST /api/chat`)
- **Server-Side Only:** Memanggil `@google/genai` (Interactions API) dari Next.js Route Handler sehingga `GEMINI_API_KEY` tidak pernah terekspos ke browser.
- **Knowledge Base Sinkron Otomatis:** System prompt dibangun langsung dari [`src/config/swf-data.ts`](./src/config/swf-data.ts) sehingga daftar paket, add-on, dan aturan venue selalu konsisten dengan pricelist.
- **Proteksi & Graceful Fallback:** Dilengkapi *quick-reply chips*, batasan riwayat percakapan (8 pesan terakhir), *IP rate limiting* (`15 pesan/jam/IP`), timeout 12 detik, serta fallback otomatis ke tombol **Chat Admin via WhatsApp** apabila API key belum diisi atau kuota sedang penuh.

### 3. Live Cloud QR Guest Gallery (`/g/[kode]`)
- **Resolusi Multi-Sumber:** Otomatis mengecek urutan sumber data: **1) Upstream Booth API (`GALLERY_API_BASE_URL`) → 2) Vercel Blob Storage (`BLOB_READ_WRITE_TOKEN`) → 3) Sesi Demo Lokal (`SWF-13276`, `SWF-13911`)**.
- **Pengalaman Unduh Mobile-First:** Preview Full-HD, unduh satuan maupun **Unduh Semua** (Blob download + fallback tab baru), tombol **Bagikan** (Web Share API / salin tautan), serta dukungan GIF/Boomerang.
- **Tenggat Retensi 7 Hari (WIB):** Menampilkan info waktu kadaluarsa dalam format bahasa Indonesia WIB (misal: *`Tersedia hingga Jumat, 25 Desember 2026, 01.25 WIB`*) dan halaman *expired* ramah dengan tombol minta arsip ke WhatsApp admin.

### 4. Private Admin Cloud Gallery (`/admin`) & Auto-Cleanup Cron
- **Autentikasi Cookie Aman:** Terproteksi oleh environment variable khusus `SWF_ADMIN_PASSWORD` menggunakan `crypto.timingSafeEqual` dan signed cookie **HMAC-SHA256** (`HttpOnly`, `SameSite=Lax`, masa berlaku 24 jam).
- **Operasional Lengkap:** Monitoring kuota storage (`1 GB`), jumlah sesi aktif/kadaluarsa, pencarian kode/event, filter status, salin link `/g/[kode]`, **perpanjang masa simpan `+7 Hari`**, hapus satuan & massal, serta pembersihan sesi expired manual.
- **Cetak Ulang 4R Borderless:** Tombol **Cetak** di setiap sesi membuka dialog print khusus (`@page { size: 4in 6in; margin: 0; }`) melalui hidden `<iframe>` agar operator bisa langsung *reprint* photo strip dari browser tanpa mencetak antarmuka dashboard.
- **Auto-Cleanup Harian:** Dijalankan otomatis oleh **Vercel Cron** setiap hari pukul **03.00 WIB** (`0 20 * * *` UTC di [`vercel.json`](./vercel.json)) melalui `GET /api/booth/cleanup`.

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

> 💡 **Ingin mencoba tampilan UI interaktif secara langsung?** Kunjungi **[`www.swfriends.my.id`](https://www.swfriends.my.id)** atau halaman demo galeri QR di **[`www.swfriends.my.id/g/SWF-13276`](https://www.swfriends.my.id/g/SWF-13276)**.

---

## Arsitektur Sistem

```mermaid
flowchart LR
    subgraph Client["Pengunjung & Tamu Event"]
        U1["Calon Klien (IG / Web)"]
        U2["Tamu Scan QR di Booth"]
    end

    subgraph Booth["Aplikasi Photobooth & Admin"]
        B["Desktop Booth App"]
        AD["Operator / Admin (/admin)"]
    end

    subgraph NextApp["Next.js 15 App (www.swfriends.my.id)"]
        LP["Landing Page + Pricelist + Frame Dolly"]
        CHAT["POST /api/chat (Gemini AI + Rate Limit)"]
        BOOTH_API["POST /api/booth/sessions"]
        GAL["SSR /g/[kode] & /api/gallery/[kode]"]
        ADMIN_API["/api/admin/* (HMAC Cookie Auth)"]
        CRON["GET /api/booth/cleanup (Cron 03.00 WIB)"]
    end

    subgraph External["Layanan Eksternal"]
        WA["WhatsApp Admin (+62 815-6498-3340)"]
        GEM["Google Gemini Interactions API"]
        BLOB["Vercel Blob Storage (Retensi 7 Hari)"]
    end

    U1 --> LP
    LP -->|"Booking Pre-filled"| WA
    LP --> CHAT --> GEM
    CHAT -.->|"Fallback"| WA

    B -->|"Upload strip + pose + metadata"| BOOTH_API --> BLOB
    U2 --> GAL --> BLOB
    AD --> ADMIN_API --> BLOB
    CRON -->|"Auto-hapus sesi expired"| BLOB
```

---

## Tech Stack

| Kategori | Teknologi | Detail Implementasi |
| :--- | :--- | :--- |
| **Framework** | Next.js `15.2` (App Router) | Server Components, Dynamic Routes (`/g/[kode]`), Route Handlers (`/api/*`) |
| **UI & Bahasa** | React `19` + TypeScript `5.7` | Strict typing untuk kontrak data sesi, paket, dan komponen UI |
| **Styling** | Tailwind CSS `v4` (`@tailwindcss/postcss`) | Shared design tokens CSS variables di `src/app/globals.css` |
| **Animasi & Grafis** | Framer Motion `12` + WAAPI + 2D Canvas | Camera dolly zoom, flying-orb arc, Vesper Silk Wave backdrop |
| **Ikon** | Lucide React `0.475` | Ikon ringan & konsisten di seluruh landing page, galeri & dashboard |
| **Tipografi** | `@fontsource/newsreader` & `@fontsource/dm-sans` | Self-hosted fonts agar build cepat & bebas gagal fetch eksternal |
| **AI Assistant** | `@google/genai` `^3.8.0` | Server-side Interactions API dengan guardrails & fallback WA |
| **Cloud Storage & Cron** | `@vercel/blob` `^2.9.0` + Vercel Cron | Penyimpanan strip/pose/metadata + auto-cleanup harian `03.00 WIB` |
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

2. **Install seluruh dependencies:**
   ```bash
   npm install
   ```

3. **Buat file `.env.local` (opsional untuk mode demo lokal):**
   Salin dari `.env.example`:
   - **macOS / Linux:**
     ```bash
     cp .env.example .env.local
     ```
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env.local
     ```
   > **Mode Demo Tanpa API Key:** Tanpa mengisi `.env.local` sekalipun, aplikasi tetap berjalan penuh:
   > - Landing page, rak frame interaktif, pricelist & booking WA, galeri, dan FAQ aktif normal.
   > - Chatbot AI otomatis menampilkan *graceful fallback* ke WhatsApp admin.
   > - Galeri QR bisa langsung dicoba di `/g/SWF-13276` dan `/g/SWF-13911` (*Preview Mode*).

4. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka browser dan akses **`http://localhost:3000`**.
   *(Untuk port kustom, misal `3030`: `npm run dev -- -p 3030`.)*

5. **Build produksi & pengecekan lint:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

### Checklist Uji Cepat di Lokal
- Landing Page: `http://localhost:3000`
- Demo Galeri QR: `http://localhost:3000/g/SWF-13276` dan `http://localhost:3000/g/SWF-13911`
- Health Check Storage Booth: `http://localhost:3000/api/booth/health`
- Dashboard Admin: `http://localhost:3000/admin` *(butuh `SWF_ADMIN_PASSWORD` & `BLOB_READ_WRITE_TOKEN` di `.env.local`)*

---

## Environment Variables

Salin template dari [`.env.example`](./.env.example) ke `.env.local` (lokal) atau atur di **Vercel → Project Settings → Environment Variables** (produksi):

| Variable | Wajib? | Default | Kegunaan |
| :--- | :---: | :---: | :--- |
| `GEMINI_API_KEY` | Opsional | — | Mengaktifkan AI CS Chatbot (`POST /api/chat`, server-side only). Jika kosong, otomatis fallback ke WhatsApp. |
| `GEMINI_MODEL` | Opsional | `gemini-4-hydrogen` | Override nama model Gemini yang dipakai chatbot. |
| `BLOB_READ_WRITE_TOKEN` | **Wajib (Live)** | — | Token Vercel Blob Storage untuk menyimpan & membaca sesi foto live (`/api/booth/*`, `/g/[kode]`, `/admin`). |
| `GALLERY_API_KEY` | **Disarankan** | — | Kunci autentikasi (`Authorization: Bearer` / `x-booth-api-key`) untuk upload dari aplikasi booth & endpoint cleanup. |
| `SWF_ADMIN_PASSWORD` | **Wajib (`/admin`)** | — | Password login khusus halaman `/admin` (terpisah dari `GALLERY_API_KEY`). |
| `SWF_ADMIN_SESSION_SECRET` | Opsional | `SWF_ADMIN_PASSWORD` | Secret terpisah untuk signing cookie sesi admin (HMAC-SHA256). |
| `CRON_SECRET` | **Disarankan** | — | Secret otorisasi request otomatis Vercel Cron ke `/api/booth/cleanup`. |
| `GALLERY_RETENTION_DAYS` | Opsional | `7` | Lama penyimpanan sesi foto dalam hari (`1–90`) sebelum status kadaluarsa & dihapus Cron. |
| `GALLERY_API_BASE_URL` | Opsional | — | URL backend booth eksternal jika tidak menggunakan Vercel Blob bawaan (`GET {BASE}/sessions/{kode}`). |
| `NEXT_PUBLIC_GALLERY_BASE_URL` | Opsional | `/g` (internal) | Isi hanya jika modal **Unduh Foto Event** ingin diarahkan ke domain/subdomain galeri eksternal. |

---

## Ringkasan API Endpoints

### Publik & Chatbot
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/chat` | Chatbot CS AI (rate limit `15 req/jam/IP`, riwayat maks 8 pesan, timeout 12s, fallback WA) |
| `GET` | `/api/gallery/[kode]` | Mengambil metadata & daftar URL foto sesi QR (JSON, `no-store`) |

### Integrasi Aplikasi Booth & Cron
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/booth/health` | Publik | Cek status layanan & apakah `BLOB_READ_WRITE_TOKEN` aktif |
| `POST` | `/api/booth/sessions` | `GALLERY_API_KEY` | Upload `multipart/form-data` (`metadata`, `strip`, `rawPhotos[]`) ke Vercel Blob |
| `GET` | `/api/booth/sessions/[kode]` | Publik | Lookup sesi galeri berdasarkan kode sesi |
| `GET` | `/api/booth/cleanup` | `CRON_SECRET` / `GALLERY_API_KEY` / `x-vercel-cron` | Menghapus massal seluruh sesi Blob yang melewati masa retensi |

### Admin Galeri Cloud (Private)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` / `DELETE` | `/api/admin/login` | `SWF_ADMIN_PASSWORD` | Login (set signed `HttpOnly` cookie 24 jam) & Logout |
| `GET` / `DELETE` | `/api/admin/sessions` | Cookie Admin | Ambil daftar sesi + statistik storage, atau hapus massal (`{ codes: [] }`) |
| `PATCH` / `DELETE` | `/api/admin/sessions/[kode]` | Cookie Admin | Perpanjang masa simpan (`{ days: 7 }`) atau hapus 1 sesi |
| `POST` | `/api/admin/cleanup` | Cookie Admin | Trigger manual pembersihan seluruh sesi kadaluarsa |

---

## Mengubah Pricelist, Kontak, Frame & FAQ (Single Source of Truth)

Seluruh data bisnis terpusat di [`src/config/swf-data.ts`](./src/config/swf-data.ts) sehingga perubahan di satu tempat langsung memperbarui **Landing Page**, **Pricelist**, dan **Knowledge Base AI CS**:

- **Kontak & Brand:** Domain (`www.swfriends.my.id`), WhatsApp (`+62 815-6498-3340`), Instagram (`@swf.friends`), dan area layanan.
- **Paket & Add-on:** Daftar durasi paket (patokan favorit `4,5 Jam · Rp 2.000.000 · 300 strip`), inklusi, dan daftar add-on.
- **Koleksi Frame:** 5 item pada *Interactive Frame Shelf* (`FRAME_SHOWCASE`).
- **Galeri, Testimoni & FAQ:** 4 foto DSLR studio + 8 photo strip asli, testimoni klien, FAQ teknis, dan template `buildChatbotSystemPrompt()`.

---

## Struktur Direktori

```text
SnapWithFriends-LandingPage/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   └── page.tsx                       # Private dashboard /admin (noindex)
│   │   ├── g/[kode]/
│   │   │   └── page.tsx                       # Halaman galeri unduhan QR tamu (SSR)
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   │   ├── login/route.ts             # Login & logout cookie HMAC-SHA256
│   │   │   │   ├── sessions/route.ts          # List overview & bulk delete sesi Blob
│   │   │   │   ├── sessions/[kode]/route.ts   # Extend (+7 hari) & delete per sesi
│   │   │   │   └── cleanup/route.ts           # Manual trigger cleanup sesi expired
│   │   │   ├── booth/
│   │   │   │   ├── health/route.ts            # Health check Vercel Blob gallery
│   │   │   │   ├── sessions/route.ts          # Upload multipart sesi dari booth app
│   │   │   │   ├── sessions/[kode]/route.ts   # Resolver sesi untuk booth/klien
│   │   │   │   └── cleanup/route.ts           # Cron job auto-hapus sesi kadaluarsa
│   │   │   ├── chat/route.ts                  # Gemini AI CS + IP rate limit + fallback WA
│   │   │   └── gallery/[kode]/route.ts        # Public JSON resolver sesi galeri QR
│   │   ├── globals.css                        # Design tokens Darkroom & utilitas CSS
│   │   ├── layout.tsx                         # SEO metadata, viewport, self-host fonts & film grain
│   │   └── page.tsx                           # Entry root landing page
│   ├── components/
│   │   ├── LandingPageClient.tsx              # Orchestrator state landing page
│   │   ├── Navbar.tsx                         # Edge-to-edge glass navbar + QR Modal & Booking badge
│   │   ├── HeroSection.tsx                    # Darkroom hero + kolase photo strip asli SWF
│   │   ├── VesperSilkWave.tsx                 # 2D Canvas monochrome silk wave backdrop
│   │   ├── FrameDollyShowcase.tsx             # Interactive WAAPI camera dolly frame shelf
│   │   ├── FeaturesSection.tsx                # Komponen 3 keunggulan operasional SWF
│   │   ├── BookingCalculator.tsx              # Pricelist & estimasi real-time + wa.me builder
│   │   ├── HowItWorks.tsx                     # 4 langkah alur pemesanan
│   │   ├── GalleryTestimonialsFaq.tsx         # Galeri 2-tier + Lightbox HD, testimoni & FAQ
│   │   ├── GuestGalleryClient.tsx             # Client UI galeri unduhan tamu (/g/[kode])
│   │   ├── AdminGalleryClient.tsx             # Client UI manajemen cloud & cetak 4R (/admin)
│   │   ├── QrDownloadModal.tsx                # Modal input kode sesi -> /g/{KODE}
│   │   ├── ChatbotWidget.tsx                  # Floating bubble "Tanya SWF" + quick-reply chips
│   │   └── Footer.tsx                         # Footer navigasi, kontak & akses QR
│   ├── config/
│   │   └── swf-data.ts                        # Single Source of Truth (harga, WA, frame, FAQ, KB AI)
│   └── lib/
│       ├── gallery-sessions.ts                # Kontrak sesi, resolver (API/Blob/Demo) & format WIB
│       ├── admin-auth.ts                      # Verifikasi password & signed cookie HMAC-SHA256
│       └── admin-blob.ts                      # Operasi list, extend, & bulk delete Vercel Blob
├── public/images/                             # Logo web-ready, clean frames, strips & raw DSLR
├── assets/                                    # Raw source assets & drive-manifest.json
├── docs/
│   ├── media/
│   │   └── swf-walkthrough.gif                # Animated walkthrough demo untuk README
│   ├── PRD.md                                 # Product Requirements Document
│   ├── PRD-ANALYSIS.md                        # Bedah teknis & checklist aset
│   ├── GALLERY-INTEGRATION.md                 # Panduan integrasi aplikasi booth <-> /g/[kode]
│   └── PROJECT-HANDOFF.md                     # Ringkasan konteks & keputusan desain
├── vercel.json                                # Jadwal Vercel Cron auto-cleanup (03.00 WIB)
├── next.config.ts                             # Konfigurasi Next.js & optimasi gambar
├── .env.example                               # Template environment variables
└── package.json
```

---

## Deployment (Vercel)

1. Import repository ini ke **Vercel** (framework preset: `Next.js`).
2. Hubungkan **Vercel Blob Storage** dari tab **Storage** di project Vercel (otomatis menyuntikkan `BLOB_READ_WRITE_TOKEN`).
3. Tambahkan Environment Variables berikut di **Project Settings → Environment Variables**:
   - `SWF_ADMIN_PASSWORD` *(untuk akses `/admin`)*
   - `GALLERY_API_KEY` *(untuk autentikasi upload dari aplikasi booth)*
   - `GEMINI_API_KEY` *(untuk mengaktifkan Chatbot AI CS)*
   - `CRON_SECRET` *(untuk mengamankan endpoint auto-cleanup)*
   - `GALLERY_RETENTION_DAYS=7` *(opsional, default 7 hari)*
4. Deploy — [`vercel.json`](./vercel.json) otomatis mendaftarkan **Vercel Cron** harian pada `0 20 * * *` UTC (**03.00 WIB**) untuk membersihkan sesi yang melewati masa simpan.
