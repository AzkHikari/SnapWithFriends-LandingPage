# Snap With Friends (SWF) — Landing Page, Booking Calculator, AI CS & QR Gallery

Website branding, showcase frame interaktif (*camera dolly*), kalkulator estimasi paket booking, Chatbot CS AI, serta halaman unduhan foto tamu berbasis QR (`/g/[kode]`) untuk **Snap With Friends (SWF)**.

## Fitur Utama
- **Editorial Darkroom Landing Page:** Tema *Monochrome Darkroom / Silver-Gelatin* dengan backdrop 2D Canvas *Vesper Silk Wave* yang ringan dan responsif (*mobile-first*).
- **Interactive Frame Shelf (`#frame`):** 5 koleksi frame SWF dengan animasi *camera dolly zoom*, *focus-rack blur*, dan integrasi pilihan frame langsung ke kalkulator booking.
- **Kalkulator Estimasi Booking (`#paket`):** Simulasi real-time jenis acara, paket durasi, add-on, dan referensi frame dengan generator link WhatsApp *pre-filled*.
- **Galeri 2-Tier & Lightbox Full-HD (`#galeri`):** Menampilkan hasil asli *Studio Photo* (DSLR `3:2`) dan *Photo Strip* (`2:3`), dilengkapi Testimoni & FAQ interaktif.
- **Floating AI CS Chatbot (`/api/chat`):** Server-side Route Handler berbasis `@google/genai` (Interactions API) dengan IP rate limiting (`15 pesan/jam/IP`) dan *graceful fallback* otomatis ke WhatsApp admin.
- **Halaman Galeri Unduhan QR (`/g/[kode]` & `/api/gallery/[kode]`):** Portal tamu untuk preview HD, unduh satuan/semua foto strip & studio photo, serta dukungan GIF/Boomerang — siap disambungkan ke backend aplikasi photobooth (lihat [`docs/GALLERY-INTEGRATION.md`](./docs/GALLERY-INTEGRATION.md)).

## Stack & Arsitektur
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion + WAAPI Camera Dolly
- **Font:** `Newsreader` (serif + italic) & `DM Sans` via `next/font/google`
- **AI SDK:** `@google/genai` (server-side only)

## Cara Menjalankan di Lokal

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Konfigurasi Environment Variables (Opsional untuk mode demo lokal):**
   Salin `.env.example` menjadi `.env.local`:
   ```env
   # Aktifkan Chatbot AI CS (server-side only)
   GEMINI_API_KEY=your_gemini_api_key_here

   # Sambungkan /g/[kode] ke backend aplikasi booth live (opsional)
   GALLERY_API_BASE_URL=
   GALLERY_API_KEY=
   ```
   *(Tanpa `GEMINI_API_KEY`, website tetap berjalan penuh dan chatbot otomatis mengarahkan tamu ke WhatsApp admin. Tanpa `GALLERY_API_BASE_URL`, halaman `/g/SWF-13276` dan `/g/SWF-13911` tetap bisa dicoba dengan sesi demo lokal.)*
3. **Jalankan mode development:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.
4. **Build produksi:**
   ```bash
   npm run build
   npm run start
   ```

## Mengubah Pricelist, Kontak, Frame, & FAQ (Single Source of Truth)
Seluruh data bisnis terpusat di [`src/config/swf-data.ts`](./src/config/swf-data.ts):
- Nomor WhatsApp (`+62 815-6498-3340`) & Instagram (`@swf.friends`)
- Daftar paket (patokan favorit `4,5 Jam · Rp 2.000.000 · 300 strip`) & add-on
- Koleksi 5 frame pada *Interactive Frame Shelf*
- Galeri, Testimoni, FAQ Teknis, dan System Prompt Chatbot CS (otomatis sinkron)

## Struktur Direktori

```text
snap-with-friend/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts              # Server-side Gemini CS API + IP rate limit + fallback
│   │   │   └── gallery/[kode]/route.ts    # Proxy & resolver JSON sesi galeri QR
│   │   ├── g/[kode]/page.tsx              # Halaman galeri unduhan foto tamu
│   │   ├── globals.css                    # Shared Design Tokens & Darkroom Monochrome effects
│   │   ├── layout.tsx                     # SEO Metadata, OpenGraph & Google Fonts
│   │   └── page.tsx                       # Root landing page
│   ├── components/
│   │   ├── Navbar.tsx                     # Edge-to-edge glass nav + QR Modal trigger
│   │   ├── HeroSection.tsx                # Darkroom hero + real SWF photo strips
│   │   ├── VesperSilkWave.tsx             # 2D Canvas monochrome silk wave backdrop
│   │   ├── FrameDollyShowcase.tsx         # Interactive camera dolly frame shelf + flying orb
│   │   ├── FeaturesSection.tsx            # Keunggulan operasional SWF
│   │   ├── BookingCalculator.tsx          # Kalkulator estimasi real-time + generator wa.me
│   │   ├── HowItWorks.tsx                 # 4 langkah alur pemesanan
│   │   ├── GalleryTestimonialsFaq.tsx     # Galeri 2-tier + Lightbox HD, testimoni & FAQ
│   │   ├── GuestGalleryClient.tsx         # Client UI galeri tamu (/g/[kode])
│   │   ├── QrDownloadModal.tsx            # Modal input kode sesi -> /g/{KODE}
│   │   ├── ChatbotWidget.tsx              # Floating bubble "Tanya SWF" + quick-reply chips
│   │   └── Footer.tsx
│   ├── config/
│   │   └── swf-data.ts                    # Single Source of Truth (harga, WA, frame, FAQ, KB)
│   └── lib/
│       └── gallery-sessions.ts            # Kontrak data sesi galeri & demo sessions
├── public/images/                         # Web-ready logos, strips, clean frames, raw DSLR shots
├── assets/                                # Raw source assets & drive-manifest.json
└── docs/
    ├── PRD.md                             # Dokumen PRD
    ├── PRD-ANALYSIS.md                    # Bedah teknis & checklist aset
    ├── GALLERY-INTEGRATION.md             # Panduan integrasi aplikasi booth <-> /g/[kode]
    └── PROJECT-HANDOFF.md                 # Ringkasan konteks & arsitektur proyek
```
