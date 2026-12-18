"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarPlus,
  Camera,
  CheckCircle2,
  Cloud,
  Copy,
  Images,
  Info,
  LayoutTemplate,
  Maximize2,
  MessageSquareQuote,
  Phone,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { CmsTabId } from "@/components/admin/SiteCmsPanels";

export type GuidelineTargetTab = "cloud" | CmsTabId;

interface AdminGuidelinePanelProps {
  onNavigate: (tab: GuidelineTargetTab) => void;
}

interface VisualStep {
  title: string;
  description: string;
  bullets?: string[];
  image?: string;
  imageCaption?: string;
}

interface GuideSection {
  id: GuidelineTargetTab;
  category: "cloud" | "cms";
  title: string;
  badge: string;
  icon: typeof Cloud;
  summary: string;
  steps: VisualStep[];
  notes?: string[];
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "cloud",
    category: "cloud",
    title: "Galeri Cloud",
    badge: "Foto Sesi Booth & QR",
    icon: Cloud,
    summary:
      "Kelola seluruh sesi foto tamu yang diunggah otomatis dari aplikasi photobooth ke halaman galeri QR (swfriends.my.id/g/[kode]).",
    steps: [
      {
        title: "Pantau Ringkasan Storage & Cari Sesi Foto",
        description:
          "Di bagian atas kamu bisa langsung melihat jumlah Sesi Aktif, Total File, dan kapasitas Storage Terpakai (batas 1 GB). Gunakan kolom pencarian atau filter status untuk menemukan sesi tamu dengan cepat.",
        bullets: [
          "Ketik kode sesi (misal SWF-XXXXX) atau nama event di kolom pencarian.",
          "Gunakan filter Semua, Aktif, atau Kadaluarsa di sisi kanan.",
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
          "Salin Link — menyalin tautan galeri QR (swfriends.my.id/g/KODE) untuk dikirim lewat WhatsApp.",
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
];

export default function AdminGuidelinePanel({
  onNavigate,
}: AdminGuidelinePanelProps) {
  const [filter, setFilter] = useState<"all" | "cloud" | "cms">("all");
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
            Cloud dan seluruh menu pengelola konten landing page. Klik gambar
            mana saja untuk memperbesar.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-white/12 bg-[#0D0D11] p-1">
          {(
            [
              ["all", "Semua Fitur"],
              ["cloud", "Galeri Cloud"],
              ["cms", "Konten Website"],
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
              Buka bagian yang ingin diperbarui (Hero, Frame, Pricelist, Galeri,
              Testimoni/FAQ, atau Kontak).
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
              Ubah data langsung di form. Item baru selalu muncul di paling atas
              agar langsung terlihat.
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

                <button
                  type="button"
                  onClick={() => onNavigate(section.id)}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 text-[11px] font-medium text-zinc-100 transition hover:border-white/35 hover:bg-white/[0.1] cursor-pointer"
                >
                  <span>Buka Menu</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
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
