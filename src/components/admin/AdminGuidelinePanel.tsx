"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarPlus,
  Camera,
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  FolderOpen,
  HardDrive,
  Images,
  Info,
  LayoutTemplate,
  Maximize2,
  MessageSquareQuote,
  Monitor,
  Palette,
  Phone,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  Sliders,
  Sparkles,
  Tag,
  Ticket,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { CmsTabId } from "@/components/admin/SiteCmsPanels";

export type GuidelineTargetTab = "cloud" | CmsTabId;

interface AdminGuidelinePanelProps {
  onNavigate?: (tab: GuidelineTargetTab) => void;
}

interface VisualStep {
  title: string;
  description: string;
  bullets?: string[];
  image?: string;
  imageCaption?: string;
}

interface GuideSection {
  id: string;
  targetTab?: GuidelineTargetTab;
  category: "cloud" | "cms" | "app";
  title: string;
  badge: string;
  icon: typeof Cloud;
  summary: string;
  steps: VisualStep[];
  notes?: string[];
}

const APP_RELEASE_URL =
  "https://github.com/ultra-dot/SnapWithFriends/releases/latest";

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "cloud",
    targetTab: "cloud",
    category: "cloud",
    title: "Galeri Cloud",
    badge: "Foto Sesi Booth & QR",
    icon: Cloud,
    summary:
      "Kelola seluruh sesi foto tamu yang diunggah otomatis dari aplikasi photobooth ke halaman galeri QR (snapwithfriends.com/g/[kode]).",
    steps: [
      {
        title: "Pantau Ringkasan Storage & Cari Sesi Foto",
        description:
          "Di bagian atas kamu bisa langsung melihat jumlah Sesi Aktif, Total File, dan kapasitas Storage Terpakai (batas 1 GB). Gunakan kolom pencarian atau filter status untuk menemukan sesi tamu dengan cepat.",
        bullets: [
          "Ketik kode sesi (misal SWF-XXXXX), nama event, atau mode sesi di kolom pencarian.",
          "Gunakan filter status (Semua, Aktif, Kadaluarsa) dan filter mode sesi (Semua Mode, Self-Service, Event Reguler, Event Khusus) untuk memisahkan sesi berbayar dan event.",
          "Klik Muat Ulang untuk menyegarkan daftar sesi terbaru, atau Bersihkan Expired untuk menghapus sesi yang sudah lewat masa simpan.",
        ],
        image: "/images/guideline/cloud-overview.jpg",
        imageCaption:
          "Tampilan utama Galeri Cloud: ringkasan storage, pencarian kode sesi, dan filter status.",
      },
      {
        title: "Gunakan Aksi Cepat pada Setiap Sesi Tamu",
        description:
          "Setiap kartu sesi yang muncul di daftar dilengkapi tombol aksi cepat untuk membantu operasional acara maupun permintaan tamu setelah event selesai.",
        bullets: [
          "Salin Link — menyalin tautan galeri QR (snapwithfriends.com/g/KODE) untuk dikirim lewat WhatsApp.",
          "Cetak 4R — mencetak ulang foto strip ukuran 4R borderless langsung dari browser.",
          "+7 Hari — memperpanjang masa retensi sesi agar tidak ikut terhapus otomatis.",
          "Hapus / Hapus Terpilih — menghapus satu sesi atau beberapa sesi sekaligus untuk mengosongkan storage.",
        ],
      },
    ],
    notes: [
      "Sesi foto tamu memiliki retensi otomatis 7 hari (auto-hapus harian pukul 03.00 WIB) dan tersimpan terpisah penuh dari data konten website.",
    ],
  },
  {
    id: "hero",
    targetTab: "hero",
    category: "cms",
    title: "Hero & Strip Awal",
    badge: "Kolase Halaman Depan",
    icon: LayoutTemplate,
    summary:
      "Mengganti 3 foto strip utama (Slot 01 Kiri, Slot 02 Tengah, dan Slot 03 Kanan) yang tampil di kolase bagian paling atas landing page.",
    steps: [
      {
        title: "Pilih Slot Strip, Upload Foto Baru, lalu Simpan",
        description:
          "Tersedia 3 kartu slot yang sesuai dengan posisi kolase di halaman depan. Kamu cukup mengganti foto di slot yang diinginkan lalu menekan tombol simpan.",
        bullets: [
          "Klik tombol Ganti Foto Strip pada Slot 01 (Kiri), Slot 02 (Tengah/Utama), atau Slot 03 (Kanan) — disarankan foto rasio vertikal 2:3.",
          "Perbarui kolom Keterangan Alt bila perlu untuk deskripsi gambar & SEO.",
          "Klik Simpan Perubahan di kanan atas agar tampilan hero di landing page langsung ter-update.",
        ],
        image: "/images/guideline/hero-slots.jpg",
        imageCaption:
          "3 slot foto strip di menu Hero & Strip Awal beserta tombol Ganti Foto Strip dan Simpan Perubahan.",
      },
    ],
  },
  {
    id: "frames",
    targetTab: "frames",
    category: "cms",
    title: "Koleksi Frame",
    badge: "Rak Template #frame",
    icon: Images,
    summary:
      "Menambah, mengedit, mengganti gambar, atau menghapus katalog template frame di section #frame pada landing page.",
    steps: [
      {
        title: "Klik + Tambah Frame & Upload Gambar Template",
        description:
          "Saat tombol + Tambah Frame ditekan, kartu frame baru langsung muncul di urutan paling atas dalam keadaan kosong agar siap diisi tanpa perlu menghapus contoh teks.",
        bullets: [
          "Klik tombol + Tambah Frame di pojok kanan atas daftar.",
          "Klik Upload Gambar di sisi kiri kartu — gambar wajib di-upload dulu sebelum menyimpan.",
          "Nomor frame (N°01, N°02, dst.) otomatis terurut rapi.",
        ],
        image: "/images/guideline/frames-add-new.jpg",
        imageCaption:
          "Kartu frame baru muncul di paling atas dengan dropdown 'Pilih...' dan tombol Upload Gambar.",
      },
      {
        title: "Lengkapi Nama, Spesifikasi Dropdown (atau Isi Manual) & Simpan",
        description:
          "Isi Nama Frame dalam satu kolom (kata terakhir otomatis tampil miring elegan di landing page), lalu pilih spesifikasi dari dropdown atau gunakan opsi Isi manual.",
        bullets: [
          "Pilih Kategori, Layout, Kertas, Digital / Softcopy, dan Custom dari dropdown preset.",
          "Jika butuh isian khusus di luar preset (misalnya permintaan custom klien), pilih opsi Isi manual lalu ketik langsung di kolom yang muncul.",
          "Tulis Deskripsi Singkat, lalu klik Simpan Perubahan di kanan atas.",
        ],
        image: "/images/guideline/frames-edit.jpg",
        imageCaption:
          "Contoh kartu Koleksi Frame yang sudah terisi lengkap dengan preview gambar dan pilihan dropdown.",
      },
      {
        title: "Cek Hasil Tampil di Landing Page (#frame)",
        description:
          "Setelah disimpan, katalog frame langsung tampil di rak #frame pada halaman depan. Jika jumlah frame lebih dari 5, rak otomatis bisa digeser secara horizontal (swipe/drag/tombol panah).",
        image: "/images/guideline/landing-frames.jpg",
        imageCaption:
          "Hasil tampilan rak Koleksi Frame secara live pada section #frame di landing page.",
      },
    ],
  },
  {
    id: "pricelist",
    targetTab: "pricelist",
    category: "cms",
    title: "Pricelist & Add-on",
    badge: "Kalkulator #pricelist",
    icon: Tag,
    summary:
      "Mengatur Jenis Acara, Durasi Layanan & Harga Paket, serta Add-on Opsional yang tampil dan terhitung otomatis di section #pricelist.",
    steps: [
      {
        title: "Tambah atau Hapus Daftar Jenis Acara",
        description:
          "Bagian pertama mengatur tombol pilihan jenis acara yang dipilih calon klien pada langkah 1 di Pricelist.",
        bullets: [
          "Ketik nama acara baru di kolom input lalu klik + Tambah.",
          "Klik ikon tempat sampah di sebelah nama acara jika ingin menghapus kategori tertentu.",
        ],
        image: "/images/guideline/pricelist-events.jpg",
        imageCaption:
          "Bagian 1. Jenis Acara untuk menambah atau menghapus pilihan kategori acara.",
      },
      {
        title: "Atur Durasi Layanan, Kuota Strip, Paket Favorit & Harga",
        description:
          "Bagian kedua mengatur kartu paket durasi beserta nominal harga, kuota cetak, badge favorit, dan daftar fasilitasnya.",
        bullets: [
          "Klik + Tambah Paket untuk menambahkan paket baru di posisi paling atas.",
          "Isi Label Kartu, Nama Lengkap, dan Kuota Strip (khusus angka, satuan 'strip' otomatis ditambahkan).",
          "Atur dropdown Paket Favorit ke Ya untuk menampilkan badge PAKET FAVORIT di landing page, atau Tidak jika tanpa badge.",
          "Masukkan nominal Harga (Rp) khusus angka, atau centang Harga Custom (Diskusi WA) untuk paket harga fleksibel.",
          "Tulis daftar fasilitas di kolom Sudah Termasuk dengan format 1 baris = 1 poin.",
        ],
        image: "/images/guideline/pricelist-packages.jpg",
        imageCaption:
          "Contoh pengaturan Paket 4,5 Jam dengan Kuota Strip angka, Paket Favorit = Ya, dan daftar fasilitas.",
      },
      {
        title: "Kelola Daftar Add-on Opsional lalu Simpan",
        description:
          "Bagian ketiga mengatur layanan tambahan yang dapat dicentang calon klien untuk ditambahkan ke estimasi total harga.",
        bullets: [
          "Klik + Tambah Add-on untuk menambah baris baru di paling atas.",
          "Isi Nama Add-on, Harga (Rp) khusus angka, dan Catatan Singkat.",
          "Klik Simpan Perubahan di pojok kanan atas untuk menayangkan semua pembaruan Pricelist.",
        ],
        image: "/images/guideline/pricelist-addons.jpg",
        imageCaption:
          "Bagian 3. Add-on Opsional untuk mengatur nama, harga (Rp), dan catatan layanan tambahan.",
      },
    ],
  },
  {
    id: "gallery",
    targetTab: "gallery",
    category: "cms",
    title: "Galeri Landing",
    badge: "Section #galeri",
    icon: Camera,
    summary:
      "Mengelola foto dokumentasi hasil asli di halaman utama yang terbagi menjadi Hasil Kamera Studio (3:2) dan Hasil Cetak Strip (2:3).",
    steps: [
      {
        title: "Kelola Hasil Kamera Studio (Rasio 3:2)",
        description:
          "Buka sub-tab Hasil Kamera Studio untuk menambah atau mengganti foto landscape hasil jepretan kamera DSLR studio.",
        bullets: [
          "Klik + Tambah Foto Studio untuk menambah kartu baru di paling atas (kosong).",
          "Klik Upload Foto / Ganti Foto, lalu lengkapi Judul Foto, Tag Label, dan Spec Lightbox.",
        ],
        image: "/images/guideline/gallery-studio.jpg",
        imageCaption:
          "Sub-tab Hasil Kamera Studio (3:2) dengan preview foto, tombol Ganti Foto, dan detail lightbox.",
      },
      {
        title: "Kelola Hasil Cetak Strip (Rasio 2:3) & Simpan",
        description:
          "Pindah ke sub-tab Hasil Cetak Strip untuk mengatur galeri foto strip vertikal, lalu simpan agar langsung muncul di tab Semua maupun filter masing-masing.",
        bullets: [
          "Klik + Tambah Photo Strip untuk menambah strip baru di paling atas.",
          "Upload gambar strip (wajib diisi sebelum simpan), isi Judul, Tag Label, dan Spec Lightbox.",
          "Klik Simpan Perubahan di kanan atas.",
        ],
        image: "/images/guideline/gallery-strip.jpg",
        imageCaption:
          "Sub-tab Hasil Cetak Strip (2:3) dengan tombol + Tambah Photo Strip dan preview vertikal.",
      },
    ],
  },
  {
    id: "testimonials",
    targetTab: "testimonials",
    category: "cms",
    title: "Testimoni & FAQ",
    badge: "Ulasan & Pertanyaan Umum",
    icon: MessageSquareQuote,
    summary:
      "Menambah, mengedit, atau menghapus ulasan klien dan daftar pertanyaan yang sering ditanyakan (FAQ) di halaman utama.",
    steps: [
      {
        title: "Kelola Testimoni Klien",
        description:
          "Pada sub-tab Testimoni, kamu bisa memperbarui ulasan nyata dari klien wedding, corporate, ulang tahun, maupun acara kampus.",
        bullets: [
          "Klik + Tambah Testimoni untuk memunculkan kartu kosong di urutan paling atas.",
          "Isi Nama Klien, Peran / Acara, Jenis Event, dan Isi Testimoni, lalu klik Simpan Perubahan.",
        ],
        image: "/images/guideline/testimonials.jpg",
        imageCaption:
          "Sub-tab Testimoni untuk mengelola nama klien, jenis event, dan kutipan ulasan.",
      },
      {
        title: "Kelola FAQ Teknis",
        description:
          "Pindah ke sub-tab FAQ Teknis untuk mengatur pertanyaan dan jawaban seputar kebutuhan listrik, durasi setup, softcopy QR, dan teknis acara lainnya.",
        bullets: [
          "Klik + Tambah FAQ untuk menambah pertanyaan baru di paling atas.",
          "Tulis Pertanyaan dan Jawaban dengan jelas, lalu klik Simpan Perubahan.",
        ],
        image: "/images/guideline/faq.jpg",
        imageCaption:
          "Sub-tab FAQ Teknis untuk menambah, mengubah, atau menghapus daftar pertanyaan umum.",
      },
    ],
  },
  {
    id: "contact",
    targetTab: "contact",
    category: "cms",
    title: "Kontak & Brand",
    badge: "WhatsApp, IG & Area",
    icon: Phone,
    summary:
      "Mengubah nomor WhatsApp admin, tampilan nomor di footer, akun Instagram, area layanan, dan pesan sapaan default WhatsApp.",
    steps: [
      {
        title: "Perbarui Kontak Resmi & Verifikasi Link WA Aktif",
        description:
          "Semua perubahan di menu ini langsung terhubung ke tombol Booking WhatsApp di Pricelist, Footer, dan tombol chat di website.",
        bullets: [
          "Masukkan Nomor WhatsApp format internasional khusus angka (contoh: 6281564983340) — tautan https://wa.me/... otomatis terbarui.",
          "Sesuaikan Tampilan Nomor WhatsApp, Handle & URL Instagram, Area Layanan, dan Pesan Sapaan Default.",
          "Cek pratinjau Link WA Aktif berwarna hijau di bagian bawah kartu, lalu klik Simpan Perubahan.",
        ],
        image: "/images/guideline/contact.jpg",
        imageCaption:
          "Pengaturan Kontak & Brand lengkap dengan preview otomatis Link WA Aktif di bagian bawah.",
      },
    ],
  },
  // ================= PANDUAN APLIKASI PHOTOBOOTH (DESKTOP APP) =================
  {
    id: "app-kiosk",
    category: "app",
    title: "Layar Depan & Akses Operator",
    badge: "Aplikasi Booth · Kiosk",
    icon: Monitor,
    summary:
      "Menjalankan aplikasi Snap With Friends Desktop di laptop/PC Windows, masuk ke menu pengaturan operator, dan memahami alur tamu dari awal sampai cetak.",
    steps: [
      {
        title: "Buka Aplikasi & Masuk Pengaturan Operator (Tap Logo 5×)",
        description:
          "Saat aplikasi dijalankan, booth langsung masuk ke layar depan (Idle) yang siap disentuh tamu. Untuk membuka pengaturan admin, tap logo Snap With Friends di bagian atas layar 5 kali berturut-turut lalu masukkan PIN.",
        bullets: [
          "Tersedia dua pilihan file rilis: Setup.exe (installer standar) dan Portable.exe (langsung jalan tanpa instalasi).",
          "PIN default operator adalah 1234 — dapat diganti kapan saja di tab Keamanan.",
          "Gunakan tombol Toggle Fullscreen di kiri bawah pengaturan untuk masuk/keluar layar penuh, dan Keluar ke Desktop untuk menutup aplikasi beserta engine kamera DSLR dengan rapi.",
        ],
        image: "/images/guideline/app-idle.jpg",
        imageCaption:
          "Layar depan Kiosk (Idle) dengan tombol Mulai Foto dan logo di tengah atas sebagai pemicu menu Operator (tap 5×).",
      },
      {
        title: "Alur Tamu: Form Data Tamu, Pilih Frame, Foto & Review",
        description:
          "Setelah tamu menekan Mulai Foto, alur otomatis berjalan sesuai pengaturan: Form Data Tamu (jika aktif), Pilih Frame, Pembayaran QRIS/Voucher (jika berbayar), Sesi Foto dengan preview frame 1:1, lalu Review & Cetak.",
        bullets: [
          "Di layar Form Data Tamu, sapaan otomatis menyesuaikan nama yang diketik tamu dan setiap kolom dapat diatur Sembunyikan, Opsional, atau Wajib.",
          "Di layar Pilih Frame, frame yang memiliki harga khusus otomatis menampilkan label harga di bawah namanya.",
        ],
        image: "/images/guideline/app-guest-form.jpg",
        imageCaption:
          "Layar Form Data Tamu dengan sapaan dinamis dan kolom opsional/wajib sesuai pengaturan booth.",
      },
      {
        title: "Pilih Frame & Sesi Foto dengan Preview Frame 1:1",
        description:
          "Tamu memilih template frame yang diinginkan, lalu masuk ke layar kamera. Sisi kiri mengatur timer, cermin, dan 8 filter warna; sisi kanan menampilkan preview hasil foto yang langsung masuk ke kotak frame.",
        bullets: [
          "Timer dapat diatur Mati, 3 detik, atau 5 detik; mode cermin (mirror) dapat dinyalakan/dimatikan langsung oleh tamu.",
          "Sistem otomatis merekam klip pendek sebelum shutter untuk menghasilkan video Live Photo MP4 5 detik.",
          "Setelah semua pose selesai, tamu masuk ke layar Review untuk menukar foto antar kotak, geser/zoom, ganti filter, retake, dan menentukan jumlah cetak.",
        ],
        image: "/images/guideline/app-frame-select.jpg",
        imageCaption:
          "Layar Pilih Frame menampilkan daftar template aktif beserta jumlah foto dan harga (jika diatur).",
      },
      {
        title: "Tampilan Layar Kamera Saat Sesi Berlangsung",
        description:
          "Live View kamera tampil penuh di tengah layar dengan tombol Mulai Foto (atau Ambil Foto per pose jika lanjut otomatis dimatikan) dan pratinjau frame di sisi kanan.",
        image: "/images/guideline/app-capture.jpg",
        imageCaption:
          "Layar kamera aktif dengan kontrol timer, cermin, 8 filter warna, dan pratinjau frame 1:1 di samping kanan.",
      },
    ],
  },
  {
    id: "app-booth",
    category: "app",
    title: "Pengaturan Booth, Live Photo & Data Tamu",
    badge: "Aplikasi Booth · Tab Booth",
    icon: Sliders,
    summary:
      "Mengatur mode operasional booth, jeda foto, batas retake, format video Live Photo (9:16 Story & Reels atau 2:3), tema layar, serta kolom Form Data Tamu.",
    steps: [
      {
        title: "Pilih Mode Operasi & Atur Alur Sesi Foto",
        description:
          "Bagian atas tab Booth menyediakan 3 mode operasi utama yang langsung mengubah alur layar depan dan pembayaran.",
        bullets: [
          "Self-Service — tamu membayar via QRIS atau kode voucher sebelum mulai foto.",
          "Event Reguler — sesi gratis menggunakan koleksi frame reguler dan folder penyimpanan standar.",
          "Event Khusus — menggunakan profil acara tertentu dengan folder hasil, daftar frame, dan hitungan cetak terpisah.",
          "Atur Format Live Photo ke 9:16 Story & Reels (1080×1920 latar blur + strip melayang, siap post IG/TikTok) atau 2:3 Strip Asli (1080×1620).",
          "Di bagian bawah tab Booth, aktifkan Form Data Tamu lalu atur masing-masing kolom (Nama, No. WhatsApp, Email) ke Sembunyikan, Opsional, atau Wajib.",
        ],
        image: "/images/guideline/app-booth.jpg",
        imageCaption:
          "Tab Booth: pilihan 3 mode operasi, timer, lanjut otomatis/per foto, batas cetak, retake, Format Live Photo, dan Form Data Tamu.",
      },
    ],
  },
  {
    id: "app-appearance",
    category: "app",
    title: "Tampilan & Branding Event",
    badge: "Aplikasi Booth · Tab Tampilan",
    icon: Palette,
    summary:
      "Menyesuaikan latar belakang (warna solid, gambar, atau video loop MP4), warna aksen, font, judul layar depan, dan logo custom sesuai tema acara klien.",
    steps: [
      {
        title: "Ganti Background, Logo & Lihat Pratinjau Langsung",
        description:
          "Setiap perubahan di tab Tampilan langsung terlihat pada kotak Pratinjau di bagian atas dan tersimpan otomatis.",
        bullets: [
          "Pilih Latar Belakang: Bawaan, Warna solid, atau Foto / Video (mendukung gambar PNG/JPG dan video loop MP4).",
          "Tentukan apakah latar belakang tampil di Layar Depan Saja atau Semua Layar.",
          "Unggah logo acara custom, ubah warna aksen tombol, dan klik Reset Default jika ingin kembali ke tampilan awal.",
        ],
        image: "/images/guideline/app-appearance.jpg",
        imageCaption:
          "Tab Tampilan dilengkapi pratinjau langsung, pilihan latar belakang warna/gambar/video loop, dan opsi reset default.",
      },
    ],
  },
  {
    id: "app-events-frames",
    category: "app",
    title: "Event Khusus & Kelola Frame",
    badge: "Aplikasi Booth · Event & Frame",
    icon: Calendar,
    summary:
      "Membuat profil acara terpisah di tab Event Khusus serta menambah, mengedit posisi slot, dan memberi harga per frame di tab Frame.",
    steps: [
      {
        title: "Buat Profil Event Khusus per Acara",
        description:
          "Saat menangani acara klien (misalnya wedding atau corporate), buat profil baru agar seluruh foto, hasil cetak, dan template frame tidak tercampur dengan sesi reguler.",
        bullets: [
          "Ketik nama acara baru lalu klik Buat & Aktifkan.",
          "Atur jumlah lembar cetak default, tampilkan judul event di layar depan, atau tambahkan frame khusus khusus acara tersebut.",
          "Gunakan tombol folder untuk membuka langsung folder hasil cetak dan sesi milik event yang dipilih.",
        ],
        image: "/images/guideline/app-events.jpg",
        imageCaption:
          "Tab Event Khusus untuk memisahkan folder cetak, sesi, dan koleksi frame setiap acara.",
      },
      {
        title: "Upload Template PNG & Atur Harga Cepat di Tab Frame",
        description:
          "Tab Frame menampilkan seluruh template yang tersedia. Kamu bisa menambah frame baru dari file PNG maupun mengubah status aktif dan harganya langsung di kartu.",
        bullets: [
          "Klik + Tambah Frame lalu pilih file PNG template — area slot warna hijau (chroma key) otomatis terdeteksi menjadi kotak foto.",
          "Klik tombol Aktif/Nonaktif untuk menyembunyikan frame dari layar tamu tanpa menghapusnya.",
          "Isi kolom Rp langsung di bawah nama frame untuk memberi harga khusus per frame (kosongkan agar gratis / mengikuti harga dasar).",
        ],
        image: "/images/guideline/app-frames.jpg",
        imageCaption:
          "Tab Frame: daftar template aktif dengan input harga cepat per frame, tombol Edit, dan + Tambah Frame.",
      },
    ],
  },
  {
    id: "app-pricing",
    category: "app",
    title: "Harga, QRIS Custom & Voucher",
    badge: "Aplikasi Booth · Tab Harga & Voucher",
    icon: Ticket,
    summary:
      "Mengatur tarif cetak, mengganti gambar QRIS statis dengan pengatur posisi/zoom, dan membuat kode voucher promo atau gratis.",
    steps: [
      {
        title: "Atur Tarif, Upload QRIS Custom & Buat Kode Voucher",
        description:
          "Semua pengaturan transaksi untuk mode Self-Service maupun frame berbayar diatur terpusat di tab Harga & Voucher.",
        bullets: [
          "Isi Harga 1 Lembar dan Tambahan per Lembar (add-on cetak), lalu klik Simpan Harga.",
          "Klik Ganti QRIS untuk mengunggah gambar QRIS milikmu, lalu geser (drag) dan atur slider Zoom agar kode QR pas di tengah kotak.",
          "Buat voucher secara Manual atau Generate Acak (batch), pilih jenis potongan (Gratis 100%, Diskon %, atau Potongan Rp), kuota pakai, dan tanggal kedaluwarsa.",
        ],
        image: "/images/guideline/app-pricing.jpg",
        imageCaption:
          "Tab Harga & Voucher dengan pengaturan tarif, crop/zoom QRIS Custom, dan pembuatan kode voucher.",
      },
    ],
  },
  {
    id: "app-devices",
    category: "app",
    title: "Kamera, Printer & Kalibrasi Cetak",
    badge: "Aplikasi Booth · Tab Perangkat",
    icon: Camera,
    summary:
      "Menghubungkan kamera DSLR USB / Webcam, menyimpan Preset Cepat multi-printer, serta menyetel Tray, Kualitas Cetak, dan Kalibrasi Cetak (Zoom & Offset mm).",
    steps: [
      {
        title: "Hubungkan Kamera (DSLR USB, Webcam / Capture, atau Hot-Folder)",
        description:
          "Bagian Kamera dipisahkan dalam kotak tersendiri di bagian atas tab Perangkat. Pilih mode kamera yang dipakai sebelum acara mulai, lalu uji menggunakan tombol Tes Jepret.",
        bullets: [
          "DSLR USB: hubungkan kabel USB langsung (engine digiCamControl sudah terbundel), pilih Shutter Fokus (Autofokus atau Tanpa AF), lalu pastikan lampu status menyala hijau (contoh: Terhubung: Canon EOS 1100D).",
          "Webcam / Capture Card: cocok untuk kamera via HDMI Capture Card atau webcam USB; Hot-Folder: memantau folder tethering eksternal.",
          "Jika kamera DSLR belum terbaca, tutup software kamera lain (seperti Canon EOS Utility), klik Pindai Ulang, atau klik tombol Log → Salin Log untuk diagnosa cepat.",
        ],
        image: "/images/guideline/app-devices.jpg",
        imageCaption:
          "Tab Perangkat bagian atas: kotak Kamera dengan status DSLR USB hijau, tombol Tes Jepret & Log, serta bagian atas kotak Printer dengan Preset Cepat.",
      },
      {
        title: "Atur Printer, Preset Cepat Multi-Printer & Kalibrasi Cetak",
        description:
          "Kotak Printer dan Kalibrasi cetak mengatur profil cetak fisik per mesin. Jika memakai lebih dari satu printer (misal Canon G6070 dan Epson L8050), simpan pengaturannya sebagai Preset Cepat agar cukup 1 klik untuk berpindah mesin.",
        bullets: [
          "Preset Cepat: atur printer, tray, kertas, kualitas, dan kalibrasi lalu klik + Simpan Preset. Klik pill preset untuk pindah printer instan, atau klik Update Preset setelah mengubah setelan.",
          "Printer & Driver: pilih printer Windows, Tray Kertas (Rear Tray / Cassette), Ukuran Kertas (4×6), Kualitas Cetak (Default / Normal / High (Foto)), dan klik Setting Driver jika perlu mengatur jenis kertas Photo Paper / Borderless.",
          "Kalibrasi cetak: atur Zoom (80–120%), Geser horizontal (±15 mm), dan Geser vertikal (±15 mm) jika hasil cetak bergeser atau terpotong di tepi, lalu klik Test untuk mencetak lembar kalibrasi bergaris bantu.",
        ],
        image: "/images/guideline/app-printer-calibration.jpg",
        imageCaption:
          "Kotak Printer (pilihan mesin, Tray, Ukuran Kertas, Kualitas High, Setting Driver) dan kotak Kalibrasi cetak (Zoom %, Geser horizontal & vertikal mm).",
      },
    ],
    notes: [
      "Jika memakai kamera DSLR lewat kabel USB, pastikan Canon EOS Utility / EOS Webcam Utility tidak sedang aktif di background karena dapat mengunci koneksi USB kamera.",
      "Setiap Preset Cepat menyimpan mesin printer, tray, ukuran kertas, kualitas, dan angka kalibrasi (Zoom & Offset X/Y) sekaligus.",
    ],
  },
  {
    id: "app-cloud-local",
    category: "app",
    title: "Sinkronisasi Cloud, Analitik & Galeri Lokal",
    badge: "Aplikasi Booth · Cloud & Lokal",
    icon: HardDrive,
    summary:
      "Menghubungkan Desktop App ke galeri QR (snapwithfriends.com) dan dashboard Analitik & Data dengan antrean offline SQLite, serta mengelola seluruh arsip sesi di Galeri Lokal.",
    steps: [
      {
        title: "Hubungkan Cloud Sync, Mode Sesi & Sinkronisasi Analitik Otomatis",
        description:
          "Di tab Cloud & Galeri, aplikasi otomatis mengunggah foto strip, pose satuan, video Live Photo, dan label mode sesi (Self-Service / Event Reguler / Event Khusus) ke Galeri Cloud. Untuk sesi berbayar, voucher, atau tambah cetak (add-on), nominal transaksi otomatis disinkronkan ke tab Analitik & Data di /admin tanpa mencatat sesi event gratis.",
        bullets: [
          "Pastikan Domain Galeri QR (https://www.snapwithfriends.com), Backend API Base URL (https://www.snapwithfriends.com/api/booth), dan API Key sudah terisi dengan benar.",
          "Jika koneksi internet terputus saat event, antrean foto maupun catatan transaksi disimpan aman di SQLite lokal dan otomatis terkirim saat internet kembali.",
          "Gunakan tombol Sync Sekarang untuk memicu upload manual atau menyinkronkan status sesi yang sudah dihapus di cloud.",
        ],
        image: "/images/guideline/app-cloud.jpg",
        imageCaption:
          "Tab Cloud & Galeri menampilkan ringkasan antrean SQLite lokal, pengaturan domain QR, endpoint API, dan tombol Sync Sekarang.",
      },
      {
        title: "Kelola Sesi, Kirim WA Tamu & Export CSV di Galeri Lokal",
        description:
          "Tab Galeri Lokal menyimpan seluruh riwayat sesi di komputer lengkap dengan data tamu (Nama, WhatsApp, Email) sehingga operator tetap bisa melayani tamu yang lupa scan QR.",
        bullets: [
          "Cari sesi berdasarkan kode (SWF-XXXXX), nama event, atau nama/nomor WA tamu.",
          "Gunakan tombol aksi di setiap baris: Preview foto, Cetak ulang, Tampilkan QR sesi, tombol WA (1 klik buka WhatsApp dengan link galeri terisi otomatis), Salin Link, Buka Folder, atau Hapus.",
          "Klik Export CSV di kanan atas untuk mengunduh rekap spreadsheet lengkap (Kode Sesi, Waktu, Event, Nama Tamu, Email, No. WhatsApp, Frame, dan Link QR).",
        ],
        image: "/images/guideline/app-local-gallery.jpg",
        imageCaption:
          "Tab Galeri Lokal dengan ringkasan penyimpanan, info nama/WA/email tamu, tombol cetak ulang, QR, WA, dan Export CSV.",
      },
    ],
  },
];

export default function AdminGuidelinePanel({
  onNavigate,
}: AdminGuidelinePanelProps) {
  const [filter, setFilter] = useState<"all" | "cloud" | "cms" | "app">("all");
  const [lightbox, setLightbox] = useState<{
    src: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  const visibleSections = GUIDE_SECTIONS.filter((section) =>
    filter === "all" ? true : section.category === filter
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
            <BookOpen className="h-3.5 w-3.5 text-zinc-300" />
            <span>Panduan Visual Admin</span>
          </div>
          <h1 className="mt-1.5 font-serif text-3xl font-normal tracking-tight text-white">
            Dokumen Guideline
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Panduan bergambar langkah demi langkah untuk mengoperasikan Galeri
            Cloud, pengelola konten Landing Page, dan Aplikasi Photobooth
            Desktop. Klik gambar mana saja untuk memperbesar.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-xl border border-white/12 bg-[#0D0D11] p-1">
          {(
            [
              ["all", "Semua"],
              ["cloud", "Galeri Cloud"],
              ["cms", "Landing Page"],
              ["app", "Aplikasi Booth"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`h-8 rounded-lg px-3 text-xs transition cursor-pointer ${
                filter === key
                  ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                  : "font-medium text-zinc-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Start 3-Step Strip */}
      {filter === "app" ? (
        <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Alur Cepat Menjalankan Aplikasi Photobooth</span>
            </div>
            <a
              href={APP_RELEASE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 text-[11px] font-medium text-zinc-100 transition hover:border-white/35 hover:bg-white/[0.12]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Installer Terbaru</span>
            </a>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#09090D] p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Langkah 01
              </span>
              <p className="mt-1 text-xs font-semibold text-white">
                Buka Pengaturan (Tap Logo 5×)
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Tap logo Snap With Friends di bagian atas layar depan 5 kali
                lalu masukkan PIN operator (default: 1234).
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#09090D] p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Langkah 02
              </span>
              <p className="mt-1 text-xs font-semibold text-white">
                Cek Kamera, Printer &amp; Frame
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Pastikan lampu DSLR USB hijau (atau webcam aktif), uji Tes
                Jepret &amp; Test cetak printer, serta aktifkan frame acara.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#09090D] p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Langkah 03
              </span>
              <p className="mt-1 text-xs font-semibold text-white">
                Kembali ke Kiosk &amp; Mulai Foto
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Klik Kembali ke Kiosk (dan Toggle Fullscreen). Foto strip, pose
                satuan, dan video Live Photo otomatis terunggah ke QR.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5">
          <div className="mb-3.5 flex items-center gap-2 text-xs font-semibold text-white">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Alur Cepat Mengubah Konten Website</span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#09090D] p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Langkah 01
              </span>
              <p className="mt-1 text-xs font-semibold text-white">
                Pilih Menu di Sidebar
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Buka bagian yang ingin diperbarui (Hero, Frame, Pricelist,
                Galeri, Testimoni/FAQ, atau Kontak).
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#09090D] p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Langkah 02
              </span>
              <p className="mt-1 text-xs font-semibold text-white">
                Edit Teks atau Upload Gambar
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Ubah data langsung di form. Item baru selalu muncul di paling
                atas agar langsung terlihat.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#09090D] p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Langkah 03
              </span>
              <p className="mt-1 text-xs font-semibold text-white">
                Klik Simpan Perubahan
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Perubahan disimpan khusus untuk menu yang sedang dibuka dan
                langsung aktif di landing page.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Feature Guides with Per-Step Screenshots */}
      <div className="space-y-5">
        {visibleSections.map((section, idx) => {
          const Icon = section.icon;
          return (
            <div
              key={section.id}
              className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/12 bg-[#09090D] text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-zinc-500">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h2 className="font-serif text-xl font-normal text-white">
                        {section.title}
                      </h2>
                      <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
                        {section.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {section.summary}
                    </p>
                  </div>
                </div>

                {section.targetTab && onNavigate ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(section.targetTab!)}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 text-[11px] font-medium text-zinc-100 transition hover:border-white/35 hover:bg-white/[0.1] cursor-pointer"
                  >
                    <span>Buka Menu</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                ) : section.id === "app-kiosk" ? (
                  <a
                    href={APP_RELEASE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 text-[11px] font-medium text-zinc-100 transition hover:border-white/35 hover:bg-white/[0.1]"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download App</span>
                  </a>
                ) : null}
              </div>

              {/* Per-step cards with screenshots */}
              <div className="space-y-4">
                {section.steps.map((step, sIdx) => (
                  <div
                    key={sIdx}
                    className="rounded-xl border border-white/10 bg-[#09090D] p-4 space-y-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 shrink-0 items-center rounded-md border border-white/15 bg-white/[0.06] px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-200">
                        Langkah {sIdx + 1}
                      </span>
                      <div className="min-w-0 space-y-1.5">
                        <h3 className="text-sm font-semibold text-white">
                          {step.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-zinc-400">
                          {step.description}
                        </p>
                        {step.bullets && step.bullets.length > 0 && (
                          <ul className="space-y-1 pt-1">
                            {step.bullets.map((b, bIdx) => (
                              <li
                                key={bIdx}
                                className="flex items-start gap-2 text-xs leading-relaxed text-zinc-300"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    {/* Galeri Cloud Quick Actions visual icon legend (Step 2 of Cloud) */}
                    {section.id === "cloud" && sIdx === 1 && (
                      <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-5">
                        {[
                          {
                            icon: Copy,
                            label: "Salin Link",
                            desc: "Kirim URL QR ke tamu",
                          },
                          {
                            icon: Printer,
                            label: "Cetak 4R",
                            desc: "Print strip borderless",
                          },
                          {
                            icon: CalendarPlus,
                            label: "+7 Hari",
                            desc: "Perpanjang retensi",
                          },
                          {
                            icon: Trash2,
                            label: "Hapus Sesi",
                            desc: "Satuan atau massal",
                          },
                          {
                            icon: Sparkles,
                            label: "Bersihkan",
                            desc: "Hapus sesi expired",
                          },
                        ].map((act) => {
                          const ActIcon = act.icon;
                          return (
                            <div
                              key={act.label}
                              className="flex flex-col items-start gap-1.5 rounded-lg border border-white/10 bg-[#0D0D11] p-2.5"
                            >
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                                <ActIcon className="h-3.5 w-3.5 text-zinc-300" />
                                <span>{act.label}</span>
                              </div>
                              <span className="text-[10px] leading-snug text-zinc-500">
                                {act.desc}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Real UI Screenshot Preview */}
                    {step.image && (
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              src: step.image!,
                              caption:
                                step.imageCaption ||
                                `${section.title} — ${step.title}`,
                            })
                          }
                          className="group relative block w-full overflow-hidden rounded-xl border border-white/12 bg-[#070709] text-left transition hover:border-white/35 cursor-zoom-in"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={step.image}
                            alt={step.imageCaption || step.title}
                            loading="lazy"
                            className="block w-full h-auto object-cover transition duration-300 group-hover:brightness-105"
                          />
                          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-[#070709]">
                            <Maximize2 className="h-3 w-3" />
                            <span>Perbesar</span>
                          </span>
                        </button>
                        {step.imageCaption && (
                          <p className="px-1 text-[11px] text-zinc-500">
                            {step.imageCaption}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {section.notes && section.notes.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-[11px] leading-relaxed text-zinc-400">
                  {section.notes.map((note, nIdx) => (
                    <div key={nIdx} className="flex items-start gap-2">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Important Rules & Technical Specs */}
      <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <ShieldCheck className="h-4 w-4 text-zinc-300" />
          <span>Aturan &amp; Catatan Penting</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#09090D] p-3.5">
            <Save className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
            <div>
              <p className="text-xs font-semibold text-white">
                Penyimpanan Independen per Tab
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Tombol <strong>Simpan Perubahan</strong> hanya menyimpan dan
                memvalidasi menu yang sedang dibuka. Draft yang belum selesai di
                menu lain tetap tersimpan sementara dan tidak menghalangi proses
                simpan.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#09090D] p-3.5">
            <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
            <div>
              <p className="text-xs font-semibold text-white">
                Reset Default per Bagian
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Tombol <strong>Reset Default</strong> hanya mengembalikan isi
                menu yang sedang dibuka ke pengaturan bawaan awal, tanpa
                memengaruhi menu lainnya.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#09090D] p-3.5">
            <Upload className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
            <div>
              <p className="text-xs font-semibold text-white">
                Ketentuan Upload Gambar
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Format yang didukung: <strong>JPG, PNG, WebP, dan AVIF</strong>{" "}
                dengan ukuran maksimal <strong>4 MB</strong> per file. Gunakan
                rasio 2:3 untuk strip/frame dan 3:2 untuk foto studio.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#09090D] p-3.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
            <div>
              <p className="text-xs font-semibold text-white">
                Data Website Terpisah dari Foto Sesi
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Semua konfigurasi dan media CMS tersimpan terpisah di cloud
                (folder <code>cms/</code>), sehingga pembersihan otomatis 7 hari
                pada Galeri Cloud tidak akan pernah menghapus konten landing
                page.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#09090D] p-3.5">
            <FolderOpen className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
            <div>
              <p className="text-xs font-semibold text-white">
                Operasional Offline &amp; Antrean SQLite (Aplikasi Booth)
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Saat internet mati di lokasi acara, aplikasi desktop tetap bisa
                memotret dan mencetak normal. Semua sesi disimpan di antrean
                lokal dan otomatis terunggah ke QR begitu koneksi kembali.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#09090D] p-3.5">
            <Camera className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
            <div>
              <p className="text-xs font-semibold text-white">
                Troubleshooting Kamera DSLR USB
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                Colok kabel data kamera langsung ke port USB laptop (hindari USB
                hub) dan tutup Canon EOS Utility. Jika kamera belum terbaca,
                buka <strong>Perangkat → Log → Salin Log</strong> untuk cek
                penyebabnya.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0D0D11] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <p className="truncate text-xs font-medium text-zinc-200">
                {lightbox.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Tutup pratinjau"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/[0.05] text-zinc-200 transition hover:bg-white hover:text-[#070709] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-auto bg-[#070709] p-3 sm:p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightbox.src}
                alt={lightbox.caption}
                className="mx-auto max-h-[78vh] w-auto rounded-xl border border-white/10"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
