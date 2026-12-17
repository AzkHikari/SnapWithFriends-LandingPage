# Snap With Friends (SWF) — Project Context & Handoff

Dokumen ini merangkum seluruh konteks, keputusan desain, data bisnis, dan arsitektur dari sesi pengembangan sebelumnya agar bisa langsung dilanjutkan di chat baru dalam project **`swf`** (`C:\Users\azkah\Downloads\swf`).

- **Lokasi Project:** `C:\Users\azkah\Downloads\swf`
- **Stack:** Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion + `@google/genai`
- **Gaya Komunikasi User:** Bahasa Indonesia santai ("bro"), ringkas, langsung to the point, anti copywriting klise/AI.

---

## 1. Data Bisnis Resmi SWF (Single Source of Truth: `src/config/swf-data.ts`)
- **Nama Brand:** Snap With Friends (`SWF`)
- **WhatsApp Admin:** `+62 815-6498-3340` (`https://wa.me/6281564983340`)
  - Default greeting WA dari Chatbot & Footer: `"Halo kak, aku mau tanya-tanya soal SWF ya."`
  - Booking dari Kalkulator menggunakan format pesan ringkasan estimasi otomatis (`buildWhatsappBookingUrl`).
- **Instagram:** `@swf.friends` (`https://www.instagram.com/swf.friends/`)
- **Pricelist:** Fleksibel, dengan paket favorit utama **4,5 Jam = Rp 2.000.000 (300 photo strip)**; paket lain (`2 Jam` Rp 1.150.000, `3 Jam` Rp 1.550.000, `Custom` fleksibel) dan add-on memakai angka estimasi sementara di `src/config/swf-data.ts`.

---

## 2. Arah Visual & Keputusan Desain yang Sudah Disetujui
- **Tema Utama:** *Monochrome Darkroom / Silver-Gelatin Backlit Glow* (latar `#070709`, aksen putih perak `#F4F4F5`, tipografi `Newsreader` serif + `DM Sans`, subtle film grain).
- **Navbar (`src/components/Navbar.tsx`):** Full-width edge-to-edge — Logo SWF pojok kiri, pill navigasi (`Frame · Paket & Harga · Galeri · FAQ`) persis di tengah, tombol `Unduh Foto Event` + `Booking Sekarang` (dengan badge angka frame dipilih) di pojok kanan.
- **Hero (`src/components/HeroSection.tsx` + `src/components/VesperSilkWave.tsx`):**
  - Backdrop 2D Canvas bergaya **Vesper** (pita sutra monokrom volumetrik + filamen double-stroke + stipple grain, hemat baterai & auto-pause di luar viewport).
  - Tanpa eyebrow pill & tanpa stat strip 3 kolom; headline 2 baris rapi + 2 CTA (`Hitung Estimasi Paket`, `Tanya Admin`) + 3 photo strip asli SWF tanpa bar footer `"Real Print"`.
  - Proporsi di-tune agar muat utuh 1 layar laptop (`1366×720`) di zoom 100%.
- **Rak Frame Interaktif (`src/components/FrameDollyShowcase.tsx`):**
  - Terinspirasi **Plush Shelf (Puffle)**: 5 template bersih (privasi aman, placeholder siluet darkroom, tanpa kotak garis putih) melayang di bawah lampu downlight atas:
    1. `Cobalt Crimson` (`public/images/frames-clean/frame-01-cobalt-crimson.jpg`)
    2. `Dark Terracotta` (`public/images/frames-clean/frame-02-dark-terracotta.jpg`)
    3. `Leopard Wild` (`public/images/frames-clean/frame-03-leopard-wild.jpg`)
    4. `Fawn Velvet` (`public/images/frames-clean/frame-04-fawn-velvet.jpg`)
    5. `Custom 4R · Your Theme` (`public/images/frames-clean/frame-05-custom-4r.jpg`)
  - Animasi: hover spotlight + lift + chip `ZOOM`, WAAPI camera dolly zoom (`1350ms` in / `1200ms` out), focus-rack blur (`blur(10px)` mid-motion), Prev/Next/Esc, dan **flying-orb arc + shockwave ring** ke tombol **Booking Sekarang** di Navbar yang langsung tersambung ke Referensi Frame di Kalkulator.
  - Display footer bersih: hanya **`The signature strips`**.
- **Kalkulator Booking (`src/components/BookingCalculator.tsx`):** Estimasi real-time jenis acara, paket, add-on, tanggal/lokasi, referensi frame terpilih, langsung kirim pesan terstruktur ke WhatsApp Admin.
- **Galeri, Testimoni & FAQ (`src/components/GalleryTestimonialsFaq.tsx`):**
  - Filter tab: `Semua (12)`, `Studio Photo`, `Photo Strip`.
  - 2-tier layout (rasio asli `3:2` untuk foto kamera DSLR studio & `2:3` untuk photo strip) + Lightbox Full-HD (`<img>` unoptimized dengan tombol Zoom HD & Prev/Next/Esc).
- **AI CS Chatbot (`src/components/ChatbotWidget.tsx` + `src/app/api/chat/route.ts`):**
  - Server-side `@google/genai` Interactions API (`ai.interactions.create`, model `gemini-4-hydrogen`, `store: false`, rate limit 15 req/jam/IP, timeout 12 detik) dengan fallback otomatis ke tombol **Chat Admin via WhatsApp**.
  - Membutuhkan `GEMINI_API_KEY` di `.env.local` agar AI aktif penuh.
- **Halaman Galeri Unduhan QR (`/g/[kode]`):**
  - UI mobile-first: `src/app/g/[kode]/page.tsx`, `src/components/GuestGalleryClient.tsx`, modal `src/components/QrDownloadModal.tsx`.
  - API & kontrak integrasi aplikasi booth: `src/lib/gallery-sessions.ts`, `src/app/api/gallery/[kode]/route.ts`, dan panduan lengkap di `docs/GALLERY-INTEGRATION.md`.
  - Kode demo aktif lokal: `SWF-13276` dan `SWF-13911`. Untuk sambung live ke aplikasi booth buatan teman user, cukup isi `GALLERY_API_BASE_URL` di `.env.local`.

---

## 3. Menjalankan Lokal
```powershell
npm run build
npx next start -p 3030
```
Atau mode development:
```powershell
npm run dev -- -p 3030
```

## 4. Aset Penting
- `assets/logo/` — 5 logo resmi SWF dari Google Drive (jangan copy `logo-swf-black-bg.png` 10458×10458px ke `public/`; gunakan `public/images/logo/logo-swf-with-text-no-bg.png`).
- `assets/frames/` — 4 template frame asli green-screen dari user.
- `public/images/frames-clean/` — 5 template frame bersih hasil proses `sharp` untuk `#frame`.
- `public/images/strips/` & `public/images/raw/` — 12 photo strip asli & 4 foto kamera DSLR asli SWF.
- `docs/PRD.md` & `docs/GALLERY-INTEGRATION.md` — PRD & panduan integrasi aplikasi booth.
