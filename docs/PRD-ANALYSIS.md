# Deep Analysis & Technical Blueprint — Snap With Friend (SWF) Landing Page

Dokumen ini adalah hasil bedah mendalam terhadap [`PRD.md`](./PRD.md) yang diselaraskan dengan aset resmi SWF (logo, template frame, dan foto hasil booth dari Google Drive) serta referensi estetika monochrome darkroom/silver-glow.

---

## 1. Inti Produk & Strategi Konversi

Website `snapwithfriend.com` bukan sekadar company profile statis, melainkan **conversion funnel** dengan 3 sasaran utama:
1. **Bukti Visual Instan (Trust):** Langsung memperlihatkan hasil asli photo strip & cetakan SWF (bukan stock photo) serta keunggulan *Instant QR Softcopy & GIF*.
2. **Self-Service Price Qualification (Conversion):** Calon klien dari bio IG/TikTok atau banner halaman QR (`?utm_source=qr_gallery`) bisa mensimulasikan estimasi harga sendiri lewat **Kalkulator Paket**, lalu klik **Booking via WhatsApp** dengan pesan yang sudah terstruktur rapi.
3. **24/7 Lead Assistance (Retention):** **Chatbot CS AI (Gemini Free Tier)** menjawab pertanyaan teknis & paket secara cepat, tetap dalam koridor SWF, dan mengarahkan niat booking ke WhatsApp admin.

### Batasan Scope Ketat
* **In-Scope (MVP):** Landing page mobile-first, Navbar + Modal Unduh Foto Event (`g.snapwithfriend.com/{KODE}`), Hero dengan visual photo strip asli, Showcase Frame & 3 keunggulan, Kalkulator Estimasi Paket → `wa.me`, Alur Pemesanan (4 langkah), Dokumentasi Venue + Testimoni + FAQ teknis, Floating AI Chatbot (`POST /api/chat`), SEO & OpenGraph.
* **Phase 2 (Ditunda):** Mini Web Photobooth berbasis webcam browser.
* **Out of Scope:** App Desktop Electron, halaman galeri `/g/[kode]`, admin panel upload frame, payment gateway/QRIS otomatis, AI generative photo.

---

## 2. Temuan Audit Aset Resmi SWF

Dari hasil inspeksi logo, template frame, dan folder foto Google Drive:

1. **Keselarasan Brand Identity (100% Match dengan Moodboard):**
   * Logo resmi SWF (`assets/logo/logo-swf-with-text-no-bg.png` dan `screen-swf.png`) sudah mengusung identitas **monochrome hitam-putih** yang tegas: ikon *8-spoke starburst/asterisk* geometris putih + wordmark grotesque bertumpuk **"Snap / With / Friends"**.
   * Artinya, konsep visual **"Editorial Darkroom / Silver Glow"** (obsidian charcoal + subtle film grain + backlit white/silver rim-light seperti referensi foto burung) menyatu secara organik dengan brand SWF.
2. **Temuan Penting — Konsistensi Penamaan Brand:**
   * Pada logo resmi dan keempat template frame, tertulis **"Snap With Friends"** (pakai `s`).
   * Pada PRD dan domain target, tertulis **"Snap With Friend"** / `snapwithfriend.com` (tanpa `s`).
   * **Aksi:** Perlu konfirmasi singkat sebelum teks copywriting final dikunci (pakai *Snap With Friends* di UI copy mengikuti logo, sementara domain tetap `snapwithfriend.com`).
3. **Temuan Aset Frame & Foto:**
   * **4 Template Frame (uploaded):** Semuanya berformat **double 2x6 photo strip** dengan area cutout green-screen (`#00FF00`):
     * `frame-2x6-stripe-white-blue.png` (2 pose tinggi/strip, garis biru-putih + aksen merah)
     * `frame-2x6-stripe-dark-terracotta.png` (2 pose tinggi/strip, charcoal gelap + kurva terracotta)
     * `frame-2x6-deer-fur.jpg` (3 pose/strip, motif bulu rusa)
     * `frame-2x6-leopard-fur.jpg` (3 pose/strip, motif leopard)
   * **Folder Drive Foto (`1pACB-p3Xs1FLnoEZigJAZkH2LK35GPDS`):** Berisi total **292 file** foto asli dari event Sept 2026:
     * ~42 file `photorex_*.jpg` → hasil render photo strip jadi!
     * ~250 file `raw_*_image1..6_*.jpg` → foto individual tiap jepretan tamu!
   * **Catatan Optimasi Gambar:** File `logo-swf-black-bg.png` beresolusi **10458 × 10458 px** (terlalu besar untuk web). Untuk produksi web wajib memakai `logo-swf-with-text-no-bg.png` (24 KB) atau versi SVG/optimized PNG, dan seluruh foto galeri wajib melewati `next/image` (WebP/AVIF) agar LCP tetap < 2,5 detik di 4G mobile.

---

## 3. Arsitektur Halaman & Detail Teknis per Section

### 3.1. Navigasi Atas & Modal "Unduh Foto Event"
* **Layout:** Floating dark glass navbar (`backdrop-blur-md`, border hairline `rgba(255,255,255,0.1)`), mobile-friendly dengan hamburger menu bersih.
* **Elemen:** Logo SWF kiri → Anchor links (`#fitur`, `#paket`, `#galeri`, `#faq`) → 2 CTA:
  * **Unduh Foto Event** (sekunder): Membuka modal dengan input kode sesi event. Kode otomatis di-`trim()` dan disanitasi (hanya karakter valid URL path), mencegah submit kosong, lalu redirect/buka `https://g.snapwithfriend.com/{KODE}`.
  * **Booking Sekarang** (primer): Smooth scroll ke `#kalkulator`.

### 3.2. Hero Section
* **Copy:** Headline & subheadline maksimal 2 baris, langsung menonjolkan keseruan photobooth + cetak cepat + softcopy instan QR.
* **Visual Utama:** Kolase interaktif dari **hasil photo strip asli SWF (`photorex_*.jpg`)** yang melayang halus di atas kanvas darkroom ber-grain dengan *soft backlit silver glow* (ringan untuk LCP mobile, tanpa WebGL berat 66k partikel).
* **CTA:** Primer *"Hitung Estimasi Paket"* (scroll ke kalkulator) + Sekunder *"Tanya Admin"* (buka WA atau trigger Chatbot).

### 3.3. Showcase Frame & 3 Keunggulan Booth
* **Galeri Layout Frame:** Interactive switcher (`2x6 Photo Strip`, `4R Grid`, `Custom Theme`) menampilkan variasi cetakan nyata & template frame SWF (dengan mockup strip terisi foto asli agar terlihat hidup, bukan kotak hijau mentah).
* **3 Keunggulan Operasional:**
  1. **Instant QR Softcopy & GIF** (langsung scan, tanpa tunggu Google Drive berhari-hari)
  2. **Unlimited Print / Cetak Cepat** (kertas foto tajam & tahan lama)
  3. **Custom Desain Frame** (wedding, corporate, ulang tahun, pensi)

### 3.4. Kalkulator Estimasi Paket (Core Conversion)
* **State & Input:**
  * Jenis Acara: `Wedding`, `Corporate / Kantor`, `Ulang Tahun / Private`, `Pensi / Kampus`
  * Durasi Paket: `2 Jam`, `3 Jam`, `4 Jam`, `Custom`
    * *Edge case handling:* Jika memilih `Custom`, tampilan total beralih ke *"Custom (Diskusi via Admin)"* + tetap mencatat daftar add-on terpilih di pesan WA agar tidak menampilkan `Rp 0`.
  * Tanggal & Lokasi Acara (opsional, teks singkat; default `"Belum ditentukan"` jika kosong di pesan WA).
  * Add-on (checkbox multi-select): *Extra Hour*, *Custom Backdrop*, *Guest Book*, *Props Tambahan*.
* **Output Real-Time:**
  * Estimasi total harga beranimasi mulus + disclaimer wajib: *"Harga estimasi, belum termasuk akomodasi luar area jika ada"*.
  * Generator tautan `https://wa.me/{WA_NUMBER}?text={encodeURIComponent(pesan)}` mengikuti template PRD persis.

### 3.5. Alur Pemesanan (How It Works)
* 4 langkah visual dengan scroll-reveal bertahap:
  1. Pilih Paket & Cek Tanggal
  2. Konsultasi & Custom Frame
  3. Tim SWF Setup di Venue
  4. Tamu Foto, Cetak & Scan QR

### 3.6. Dokumentasi Venue, Testimoni & FAQ Teknis
* Grid foto dokumentasi acara nyata (`next/image` lazy-loaded) + 3–5 kartu testimoni klien.
* Accordion FAQ interaktif mencakup: kebutuhan daya listrik, ukuran ruang minimal, waktu *loading/setup*, sistem DP/pembayaran, dan cakupan wilayah.

---

## 4. Arsitektur Chatbot CS (`POST /api/chat`)

### 4.1. UX Floating Widget
* Tombol bubble melayang kanan bawah bertuliskan **"Tanya SWF"** dengan efek *soft silver pulse*.
* 4 **Quick-Reply Chips** awal sesuai PRD:
  * *"Cek daftar paket & harga"*
  * *"Minimal butuh tempat & listrik berapa?"*
  * *"Bisa custom desain frame?"*
  * *"Cara booking gimana?"*
* Jika balasan bot mengandung link WhatsApp / niat booking, UI merender tombol CTA **"Chat Admin via WhatsApp"** langsung di bawah bubble jawaban.

### 4.2. Backend, Keamanan & Kontrol Kuota
* **Endpoint:** `src/app/api/chat/route.ts` (Server-side only; `GEMINI_API_KEY` tidak pernah bocor ke client).
* **SDK & Model:** `@google/genai` dengan model `gemini-2.5-flash`, `systemInstruction` dari Lampiran A, `maxOutputTokens: 350`.
* **Pemangkasan Konteks:** Hanya kirim maksimal **6–8 pesan terakhir** + validasi panjang input per pesan (misal maks 500 karakter) untuk mencegah abuse token.
* **Rate Limiting (15 pesan/jam/IP):**
  * Ekstraksi IP dari `x-forwarded-for` / `x-real-ip`.
  * Menggunakan sliding-window limiter server-side (in-memory store untuk VPS/dev/MVP, dengan antarmuka modular agar mudah di-upgrade ke Upstash Redis bila traffic Vercel sudah multi-region).
* **Graceful Fallback (Wajib):**
  * Saat kena rate limit (`429`), kuota Gemini habis (`429`), API key belum terpasang, atau error `5xx`, UI **tidak** menampilkan error mentah melainkan pesan ramah PRD + tombol WA langsung:
    > *"Asisten AI lagi ramai nih. Kamu bisa langsung chat tim admin SWF lewat WhatsApp di bawah ya!"*

---

## 5. Kontrak Sinkronisasi & Modularitas Konfigurasi

Agar selaras dengan tim App (`g.snapwithfriend.com` & `admin.snapwithfriend.com`) dan mudah di-update saat owner menyerahkan data final (Lampiran B):
* Seluruh **Shared Design Tokens** dipusatkan di `src/app/globals.css` (`@theme` / CSS custom properties).
* Seluruh data bisnis (pricelist, add-on, nomor WA, link IG/TikTok, FAQ, testimoni, serta knowledge base system prompt) dipusatkan di satu sumber kebenaran: `src/config/swf-data.ts`. Jadi saat harga berubah, **Kalkulator** dan **Knowledge Base Chatbot** otomatis sinkron dan tidak mungkin beda angka!

---

## 6. Checklist Kesiapan Data dari Owner (Lampiran B)

| No | Kebutuhan Data | Status Saat Ini | Catatan |
| :---: | :--- | :--- | :--- |
| 1 | Logo Resmi SWF | **Tersedia** (`assets/logo/`) | Sudah diunduh (PNG transparan & dark bg). |
| 2 | Template Frame | **Tersedia** (`assets/frames/`) | 4 variasi double 2x6 strip tersimpan. |
| 3 | Foto Hasil Cetak / Event | **Tersedia** (`assets/photos/`) | 12 sample strip + 4 raw shot diunduh (total 292 di Drive manifest). Perlu dicek apakah ada foto suasana setup booth di venue. |
| 4 | Pricelist Final & Add-on | **Belum ada** | Sementara bisa pakai angka dummy realistis di `swf-data.ts`. |
| 5 | Nomor WA Admin & Sosmed | **Belum ada** | Sementara pakai placeholder `628XXXXXXXXXX`. |
| 6 | 5–7 FAQ & 3–5 Testimoni Asli | **Belum ada** | Sementara bisa pakai draf realistis sesuai industri photobooth. |
| 7 | Shared Design Tokens dari Tim Kiosk | **Menunggu / Draft** | Draft *Darkroom Monochrome* sudah disiapkan selaras dengan `screen-swf.png`. |
