"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  ExternalLink,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  AddonOption,
  FaqItem,
  FrameShowcaseItem,
  GalleryItem,
  PackageOption,
  TestimonialItem,
} from "@/config/swf-data";
import { formatRupiah } from "@/config/swf-data";
import type { SiteConfig, SiteConfigSection } from "@/lib/site-config";

export type CmsTabId =
  | "hero"
  | "frames"
  | "pricelist"
  | "gallery"
  | "testimonials"
  | "contact";

interface SiteCmsPanelsProps {
  activeTab: CmsTabId;
  onNotify: (message: string) => void;
  onUnauthorized: () => void;
}

const TAB_META: Record<
  CmsTabId,
  { title: string; subtitle: string; resetSection: SiteConfigSection }
> = {
  hero: {
    title: "Hero & Strip Awal",
    subtitle: "Atur 3 foto strip yang tampil di kolase halaman depan.",
    resetSection: "heroStrips",
  },
  frames: {
    title: "Koleksi Frame",
    subtitle:
      "Tambah, edit, hapus, atau ganti gambar template frame pada rak #frame.",
    resetSection: "frames",
  },
  pricelist: {
    title: "Pricelist & Add-on",
    subtitle:
      "Kelola jenis acara, durasi/paket, harga, dan add-on pada section #pricelist.",
    resetSection: "pricelist",
  },
  gallery: {
    title: "Galeri Landing",
    subtitle:
      "Kelola foto Hasil Kamera Studio (3:2) dan Hasil Cetak Photo Strip (2:3).",
    resetSection: "galleryItems",
  },
  testimonials: {
    title: "Testimoni & FAQ",
    subtitle:
      "Kelola ulasan klien dan FAQ teknis yang tampil di halaman utama.",
    resetSection: "testimonialsAndFaqs",
  },
  contact: {
    title: "Kontak & Brand",
    subtitle:
      "Ubah nomor WhatsApp admin, Instagram, area layanan, dan pesan sapaan default.",
    resetSection: "contact",
  },
};

const INPUT_CLASS =
  "h-10 w-full rounded-xl border border-white/12 bg-white/[0.03] px-3 text-base text-white placeholder:text-zinc-500 outline-none transition focus:border-white/35 sm:text-xs";

const SELECT_BASE_CLASS =
  "h-10 w-full rounded-xl border border-white/12 bg-[#14141A] px-3 text-base outline-none transition focus:border-white/35 cursor-pointer sm:text-xs";

const TEXTAREA_CLASS =
  "w-full rounded-xl border border-white/12 bg-white/[0.03] px-3 py-2 text-base leading-relaxed text-white placeholder:text-zinc-500 outline-none transition focus:border-white/35 sm:text-xs";

const FRAME_CATEGORY_OPTIONS = [
  "2×2 Portrait",
  "2×3 Landscape",
  "4R Grid",
  "Your Theme",
];

const FRAME_POSES_OPTIONS = [
  "2 Pose Portrait · Double 2×6 (4R)",
  "3 Pose Landscape · Double 2×6 (4R)",
  "4 Pose Grid · 4R Penuh",
  "Bebas 2–4 Pose · 2×6 atau 4R Penuh",
];

const FRAME_PAPER_OPTIONS = [
  "Glossy Studio 260gsm",
  "Matte / Doff Studio 260gsm",
  "Silky Photo Paper 260gsm",
];

const FRAME_SOFTCOPY_OPTIONS = [
  "Instant QR + Live Photo",
  "Instant QR + GIF",
  "Instant QR + GIF & Live Photo",
  "Instant QR Softcopy",
];

const FRAME_CUSTOM_OPTIONS = [
  "Logo & Warna Tema Acara",
  "Palet Garis, Aksen & Logo Acara",
  "Monogram & Warna Aksen",
  "Header Logo & Tanggal Acara",
  "Header Logo & Tipografi",
  "100% Desain Bebas Sesuai Tema",
];

function getSelectOptions(presets: string[], currentValue: string): string[] {
  if (!currentValue || presets.includes(currentValue)) return presets;
  return [currentValue, ...presets];
}

function formatFrameFullName(frame: FrameShowcaseItem): string {
  return frame.second ? `${frame.first} ${frame.second}` : frame.first;
}

function splitFrameFullName(val: string): { first: string; second: string } {
  if (!val.includes(" ") || val.endsWith(" ")) {
    return { first: val, second: "" };
  }
  const lastSpace = val.lastIndexOf(" ");
  return {
    first: val.slice(0, lastSpace),
    second: val.slice(lastSpace + 1),
  };
}

function renumberFrames(frames: FrameShowcaseItem[]): FrameShowcaseItem[] {
  return frames.map((f, idx) => ({
    ...f,
    number: `N°${String(idx + 1).padStart(2, "0")}`,
  }));
}

function getTabSlice(cfg: SiteConfig, tab: CmsTabId): unknown {
  switch (tab) {
    case "hero":
      return cfg.heroStrips;
    case "frames":
      return cfg.frames;
    case "pricelist":
      return {
        eventTypes: cfg.eventTypes,
        packages: cfg.packages,
        addons: cfg.addons,
      };
    case "gallery":
      return cfg.galleryItems;
    case "testimonials":
      return {
        testimonials: cfg.testimonials,
        faqs: cfg.faqs,
      };
    case "contact":
      return {
        contact: cfg.contact,
        whatsappGreeting: cfg.whatsappGreeting,
      };
  }
}

function mergeTabSlice(
  base: SiteConfig,
  source: SiteConfig,
  tab: CmsTabId
): SiteConfig {
  switch (tab) {
    case "hero":
      return { ...base, heroStrips: source.heroStrips };
    case "frames":
      return { ...base, frames: source.frames };
    case "pricelist":
      return {
        ...base,
        eventTypes: source.eventTypes,
        packages: source.packages,
        addons: source.addons,
      };
    case "gallery":
      return { ...base, galleryItems: source.galleryItems };
    case "testimonials":
      return {
        ...base,
        testimonials: source.testimonials,
        faqs: source.faqs,
      };
    case "contact":
      return {
        ...base,
        contact: source.contact,
        whatsappGreeting: source.whatsappGreeting,
      };
  }
}

function isTabDirty(
  saved: SiteConfig | null,
  draft: SiteConfig | null,
  tab: CmsTabId
): boolean {
  if (!saved || !draft) return false;
  return (
    JSON.stringify(getTabSlice(saved, tab)) !==
    JSON.stringify(getTabSlice(draft, tab))
  );
}

const CUSTOM_OPTION_VALUE = "__manual__";

function SelectWithManual({
  presets,
  value,
  onChange,
}: {
  presets: string[];
  value: string;
  onChange: (next: string) => void;
}) {
  const [manualMode, setManualMode] = useState(
    () => Boolean(value) && !presets.includes(value)
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const isManual = manualMode || (Boolean(value) && !presets.includes(value));
  const selectValue = isManual ? CUSTOM_OPTION_VALUE : value;

  return (
    <div className="space-y-2">
      <select
        value={selectValue}
        onChange={(e) => {
          const picked = e.target.value;
          if (picked === CUSTOM_OPTION_VALUE) {
            setManualMode(true);
            if (presets.includes(value)) {
              onChange("");
            }
            window.setTimeout(() => inputRef.current?.focus(), 20);
          } else {
            setManualMode(false);
            onChange(picked);
          }
        }}
        className={`${SELECT_BASE_CLASS} ${
          selectValue ? "text-white" : "text-zinc-500"
        }`}
      >
        <option value="" disabled className="bg-[#0D0D11] text-zinc-500">
          Pilih...
        </option>
        {presets.map((opt) => (
          <option key={opt} value={opt} className="bg-[#0D0D11] text-white">
            {opt}
          </option>
        ))}
        <option
          value={CUSTOM_OPTION_VALUE}
          className="bg-[#0D0D11] text-zinc-300"
        >
          Isi manual
        </option>
      </select>

      {isManual && (
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT_CLASS}
        />
      )}
    </div>
  );
}

function ImageUploadButton({
  folder,
  uploading,
  onUploaded,
  onError,
  onUnauthorized,
  setUploading,
  label = "Upload Gambar",
}: {
  folder: "hero" | "frames" | "gallery";
  uploading: boolean;
  onUploaded: (url: string) => void;
  onError: (msg: string) => void;
  onUnauthorized: () => void;
  setUploading: (v: boolean) => void;
  label?: string;
}) {
  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      onError("Ukuran gambar maksimal 4 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("folder", folder);
      formData.append("file", file);

      const res = await fetch("/api/admin/site-upload", {
        method: "POST",
        body: formData,
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.url) {
        onError(data.error || "Gagal mengunggah gambar.");
        return;
      }
      onUploaded(data.url);
    } catch {
      onError("Gagal menghubungi server saat upload.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <label
      className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 text-xs font-medium text-zinc-100 transition hover:border-white/35 hover:bg-white/[0.1] cursor-pointer ${
        uploading ? "pointer-events-none opacity-50" : ""
      }`}
    >
      {uploading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Upload className="h-3.5 w-3.5" />
      )}
      <span>{uploading ? "Mengunggah..." : label}</span>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleFileChange}
        className="sr-only"
      />
    </label>
  );
}

export default function SiteCmsPanels({
  activeTab,
  onNotify,
  onUnauthorized,
}: SiteCmsPanelsProps) {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [savedConfig, setSavedConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [blobConfigured, setBlobConfigured] = useState(true);
  const [storageMode, setStorageMode] = useState<
    "blob" | "local" | "unconfigured"
  >("blob");
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // Local UI helpers
  const [newEventType, setNewEventType] = useState("");
  const [galleryTab, setGalleryTab] = useState<"studio" | "strip">("studio");
  const [subTab, setSubTab] = useState<"testimonials" | "faqs">("testimonials");

  const onUnauthorizedRef = useRef(onUnauthorized);
  useEffect(() => {
    onUnauthorizedRef.current = onUnauthorized;
  }, [onUnauthorized]);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/site-config", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorizedRef.current();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        config?: SiteConfig;
        storageMode?: "blob" | "local" | "unconfigured";
        blobConfigured?: boolean;
        error?: string;
      };
      if (!res.ok || !data.config) {
        setErrorMsg(data.error || "Gagal memuat pengaturan website.");
        return;
      }
      setConfig(data.config);
      setSavedConfig(data.config);
      setBlobConfigured(Boolean(data.blobConfigured));
      setStorageMode(data.storageMode ?? "blob");
    } catch {
      setErrorMsg("Tidak dapat menghubungi server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  useEffect(() => {
    setConfirmReset(false);
    setErrorMsg("");
  }, [activeTab]);

  function updateConfig(updater: (prev: SiteConfig) => SiteConfig) {
    setConfig((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    setErrorMsg("");
  }

  const currentTabDirty = isTabDirty(savedConfig, config, activeTab);

  async function handleSave() {
    if (!config || !savedConfig || saving) return;
    if (
      activeTab === "frames" &&
      config.frames.some((f) => !f.image.trim())
    ) {
      setErrorMsg("Upload gambar dulu untuk semua frame baru sebelum menyimpan.");
      return;
    }
    if (
      activeTab === "gallery" &&
      config.galleryItems.some((g) => !g.src.trim())
    ) {
      setErrorMsg("Upload foto dulu untuk semua item galeri baru sebelum menyimpan.");
      return;
    }
    setSaving(true);
    setErrorMsg("");
    try {
      const payload = mergeTabSlice(savedConfig, config, activeTab);
      const res = await fetch("/api/admin/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: payload }),
      });
      if (res.status === 401) {
        onUnauthorizedRef.current();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        config?: SiteConfig;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.config) {
        setErrorMsg(data.error || "Gagal menyimpan perubahan.");
        return;
      }
      const nextSaved = data.config;
      setSavedConfig(nextSaved);
      setConfig((prev) =>
        prev ? mergeTabSlice(prev, nextSaved, activeTab) : nextSaved
      );
      onNotify(`${TAB_META[activeTab].title} disimpan & live di website`);
    } catch {
      setErrorMsg("Gagal menghubungi server saat menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleResetSection() {
    if (resetting) return;
    const section = TAB_META[activeTab].resetSection;
    setResetting(true);
    setConfirmReset(false);
    setErrorMsg("");
    try {
      const res = await fetch(
        `/api/admin/site-config?section=${encodeURIComponent(section)}`,
        { method: "DELETE" }
      );
      if (res.status === 401) {
        onUnauthorizedRef.current();
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        config?: SiteConfig;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.config) {
        setErrorMsg(data.error || "Gagal mereset bagian ini.");
        return;
      }
      const nextSaved = data.config;
      setSavedConfig(nextSaved);
      setConfig((prev) =>
        prev ? mergeTabSlice(prev, nextSaved, activeTab) : nextSaved
      );
      onNotify(`${TAB_META[activeTab].title} dikembalikan ke default`);
    } catch {
      setErrorMsg("Gagal menghubungi server saat reset.");
    } finally {
      setResetting(false);
    }
  }

  const meta = TAB_META[activeTab];

  if (loading || !config) {
    return (
      <div className="rounded-2xl border border-white/12 bg-[#0D0D11] py-20 text-center text-xs text-zinc-400">
        {errorMsg || "Memuat pengaturan konten website..."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Section Header + Save / Reset Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-white">
              {meta.title}
            </h1>
            {currentTabDirty && (
              <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                Belum disimpan
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-zinc-400">{meta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={resetting}
                onClick={handleResetSection}
                className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
              >
                {resetting ? "Mereset..." : "Yakin Reset?"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-9 rounded-lg border border-white/15 px-3 text-xs text-zinc-300 cursor-pointer"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={saving || resetting || !blobConfigured}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-zinc-300 transition hover:border-white/35 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Default</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !currentTabDirty || !blobConfigured}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-4 text-xs font-semibold text-[#070709] transition hover:bg-white disabled:opacity-40 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
          </button>
        </div>
      </div>

      {storageMode === "local" && (
        <div className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs text-zinc-300">
          Mode Tes Lokal aktif — perubahan &amp; gambar tersimpan di laptop ini
          saja dan tidak memengaruhi website live.
        </div>
      )}

      {!blobConfigured && (
        <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
          <code>BLOB_READ_WRITE_TOKEN</code> belum terhubung di environment ini.
          Hubungkan Vercel Blob Storage agar perubahan &amp; upload gambar bisa
          disimpan live.
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      {/* ==================== TAB 1: HERO & STRIP ==================== */}
      {activeTab === "hero" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {config.heroStrips.map((strip, idx) => (
            <div
              key={strip.id}
              className="flex flex-col rounded-2xl border border-white/12 bg-[#0D0D11] p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  {strip.label}
                </span>
                <span className="rounded-full border border-white/12 px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-400">
                  Slot 0{idx + 1}
                </span>
              </div>

              <div className="relative mx-auto aspect-[2/3] w-full max-w-[200px] overflow-hidden rounded-xl border border-white/15 bg-black">
                {strip.src ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    key={strip.src}
                    src={strip.src}
                    alt={strip.alt}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-xs text-zinc-600">
                    Belum ada gambar
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <ImageUploadButton
                    folder="hero"
                    label="Ganti Foto Strip"
                    uploading={uploadingKey === `hero-${idx}`}
                    setUploading={(v) =>
                      setUploadingKey(v ? `hero-${idx}` : null)
                    }
                    onUploaded={(url) => {
                      updateConfig((prev) => ({
                        ...prev,
                        heroStrips: prev.heroStrips.map((s, i) =>
                          i === idx ? { ...s, src: url } : s
                        ),
                      }));
                      onNotify("Foto strip berhasil diunggah — klik Simpan");
                    }}
                    onError={setErrorMsg}
                    onUnauthorized={onUnauthorized}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    URL Gambar
                  </label>
                  <input
                    type="text"
                    value={strip.src}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        heroStrips: prev.heroStrips.map((s, i) =>
                          i === idx ? { ...s, src: e.target.value } : s
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    Keterangan Alt
                  </label>
                  <input
                    type="text"
                    value={strip.alt}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        heroStrips: prev.heroStrips.map((s, i) =>
                          i === idx ? { ...s, alt: e.target.value } : s
                        ),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== TAB 2: KOLEKSI FRAME ==================== */}
      {activeTab === "frames" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-400">
              Total <strong className="text-white">{config.frames.length}</strong>{" "}
              frame. Jika lebih dari 5, rak di landing page otomatis bisa
              digeser secara horizontal.
            </p>
            <button
              type="button"
              onClick={() => {
                const newFrame: FrameShowcaseItem = {
                  id: `frame-${Date.now()}`,
                  number: "N°01",
                  first: "",
                  second: "",
                  category: "",
                  image: "",
                  poses: "",
                  paper: "",
                  softcopy: "",
                  customizable: "",
                  description: "",
                };
                updateConfig((prev) => ({
                  ...prev,
                  frames: renumberFrames([newFrame, ...prev.frames]),
                }));
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 text-xs font-medium text-white transition hover:border-white/35 hover:bg-white/[0.12] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Frame</span>
            </button>
          </div>

          <div className="space-y-4">
            {config.frames.map((frame, idx) => (
              <div
                key={frame.id}
                className="rounded-2xl border border-white/12 bg-[#0D0D11] p-4 sm:p-5"
              >
                <div className="flex flex-col gap-5 sm:flex-row">
                  {/* Preview & Upload */}
                  <div className="flex shrink-0 flex-col items-center gap-2.5 sm:w-[136px]">
                    <div className="relative aspect-[2/3] w-[124px] overflow-hidden rounded-lg border border-white/15 bg-black">
                      {frame.image ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          key={frame.image}
                          src={frame.image}
                          alt={formatFrameFullName(frame)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center px-2 text-center text-[11px] text-zinc-500">
                          Belum ada gambar
                        </div>
                      )}
                    </div>
                    <ImageUploadButton
                      folder="frames"
                      label={frame.image ? "Ganti Gambar" : "Upload Gambar"}
                      uploading={uploadingKey === `frame-${frame.id}`}
                      setUploading={(v) =>
                        setUploadingKey(v ? `frame-${frame.id}` : null)
                      }
                      onUploaded={(url) => {
                        updateConfig((prev) => ({
                          ...prev,
                          frames: prev.frames.map((f, i) =>
                            i === idx ? { ...f, image: url } : f
                          ),
                        }));
                        onNotify("Gambar frame diunggah — klik Simpan");
                      }}
                      onError={setErrorMsg}
                      onUnauthorized={onUnauthorized}
                    />
                  </div>

                  {/* Fields */}
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <span className="font-serif text-lg text-white">
                        {frame.number} ·{" "}
                        {frame.first || frame.second ? (
                          <>
                            {frame.first}
                            {frame.second ? (
                              <>
                                {" "}
                                <span className="italic text-zinc-300">
                                  {frame.second}
                                </span>
                              </>
                            ) : null}
                          </>
                        ) : (
                          <span className="italic text-zinc-500">
                            Frame Baru
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        disabled={config.frames.length <= 1}
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            frames: renumberFrames(
                              prev.frames.filter((_, i) => i !== idx)
                            ),
                          }))
                        }
                        aria-label="Hapus frame"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Nomor
                        </label>
                        <input
                          type="text"
                          value={frame.number}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              frames: prev.frames.map((f, i) =>
                                i === idx ? { ...f, number: e.target.value } : f
                              ),
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Nama Frame
                        </label>
                        <input
                          type="text"
                          value={formatFrameFullName(frame)}
                          onChange={(e) => {
                            const { first, second } = splitFrameFullName(
                              e.target.value
                            );
                            updateConfig((prev) => ({
                              ...prev,
                              frames: prev.frames.map((f, i) =>
                                i === idx ? { ...f, first, second } : f
                              ),
                            }));
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Kategori
                        </label>
                        <select
                          value={frame.category}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              frames: prev.frames.map((f, i) =>
                                i === idx
                                  ? { ...f, category: e.target.value }
                                  : f
                              ),
                            }))
                          }
                          className={`${SELECT_BASE_CLASS} ${
                            frame.category ? "text-white" : "text-zinc-500"
                          }`}
                        >
                          <option
                            value=""
                            disabled
                            className="bg-[#0D0D11] text-zinc-500"
                          >
                            Pilih...
                          </option>
                          {getSelectOptions(
                            FRAME_CATEGORY_OPTIONS,
                            frame.category
                          ).map((opt) => (
                            <option
                              key={opt}
                              value={opt}
                              className="bg-[#0D0D11] text-white"
                            >
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Layout
                        </label>
                        <SelectWithManual
                          presets={FRAME_POSES_OPTIONS}
                          value={frame.poses}
                          onChange={(val) =>
                            updateConfig((prev) => ({
                              ...prev,
                              frames: prev.frames.map((f, i) =>
                                i === idx ? { ...f, poses: val } : f
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Kertas
                        </label>
                        <SelectWithManual
                          presets={FRAME_PAPER_OPTIONS}
                          value={frame.paper}
                          onChange={(val) =>
                            updateConfig((prev) => ({
                              ...prev,
                              frames: prev.frames.map((f, i) =>
                                i === idx ? { ...f, paper: val } : f
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Digital / Softcopy
                        </label>
                        <select
                          value={frame.softcopy}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              frames: prev.frames.map((f, i) =>
                                i === idx
                                  ? { ...f, softcopy: e.target.value }
                                  : f
                              ),
                            }))
                          }
                          className={`${SELECT_BASE_CLASS} ${
                            frame.softcopy ? "text-white" : "text-zinc-500"
                          }`}
                        >
                          <option
                            value=""
                            disabled
                            className="bg-[#0D0D11] text-zinc-500"
                          >
                            Pilih...
                          </option>
                          {getSelectOptions(
                            FRAME_SOFTCOPY_OPTIONS,
                            frame.softcopy
                          ).map((opt) => (
                            <option
                              key={opt}
                              value={opt}
                              className="bg-[#0D0D11] text-white"
                            >
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Custom
                        </label>
                        <SelectWithManual
                          presets={FRAME_CUSTOM_OPTIONS}
                          value={frame.customizable}
                          onChange={(val) =>
                            updateConfig((prev) => ({
                              ...prev,
                              frames: prev.frames.map((f, i) =>
                                i === idx ? { ...f, customizable: val } : f
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-zinc-400">
                        Deskripsi Singkat
                      </label>
                      <textarea
                        rows={2}
                        value={frame.description}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            frames: prev.frames.map((f, i) =>
                              i === idx
                                ? { ...f, description: e.target.value }
                                : f
                            ),
                          }))
                        }
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: PRICELIST & ADD-ON ==================== */}
      {activeTab === "pricelist" && (
        <div className="space-y-6">
          {/* 1. Jenis Acara */}
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                1. Jenis Acara
              </h2>
              <p className="text-xs text-zinc-400">
                Pilihan kategori acara yang tampil di langkah 1 Pricelist.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {config.eventTypes.map((type, idx) => (
                <div
                  key={`${type}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] pl-3 pr-1.5 py-1.5 text-xs text-white"
                >
                  <span>{type}</span>
                  <button
                    type="button"
                    disabled={config.eventTypes.length <= 1}
                    onClick={() =>
                      updateConfig((prev) => ({
                        ...prev,
                        eventTypes: prev.eventTypes.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label={`Hapus ${type}`}
                    className="grid h-6 w-6 place-items-center rounded-lg text-zinc-400 hover:bg-red-500/20 hover:text-red-300 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = newEventType.trim();
                if (!clean) return;
                updateConfig((prev) => ({
                  ...prev,
                  eventTypes: [clean, ...prev.eventTypes],
                }));
                setNewEventType("");
              }}
              className="flex max-w-md gap-2"
            >
              <input
                type="text"
                value={newEventType}
                onChange={(e) => setNewEventType(e.target.value)}
                className={INPUT_CLASS}
              />
              <button
                type="submit"
                disabled={!newEventType.trim()}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#F4F4F5] px-4 text-xs font-semibold text-[#070709] hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </button>
            </form>
          </div>

          {/* 2. Durasi Layanan & Paket */}
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  2. Durasi Layanan &amp; Harga Paket
                </h2>
                <p className="text-xs text-zinc-400">
                  Atur durasi, harga Rupiah (atau mode Custom/Fleksibel), kuota
                  strip, badge favorit, dan fasilitas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newPkg: PackageOption = {
                    id: `pkg-${Date.now()}`,
                    label: "",
                    duration: "",
                    price: 0,
                    strips: "",
                    inclusions: [""],
                  };
                  updateConfig((prev) => ({
                    ...prev,
                    packages: [newPkg, ...prev.packages],
                  }));
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 text-xs font-medium text-white hover:border-white/35 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Paket
              </button>
            </div>

            <div className="space-y-4">
              {config.packages.map((pkg, idx) => {
                const isCustom = pkg.price === null;
                const stripDigits = pkg.strips.replace(/\D/g, "");
                return (
                  <div
                    key={pkg.id}
                    className="rounded-xl border border-white/10 bg-[#09090D] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-lg text-white">
                          {pkg.label || (
                            <span className="italic text-zinc-500">
                              Paket Baru
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-zinc-400">
                          ·{" "}
                          {pkg.price !== null
                            ? formatRupiah(pkg.price)
                            : "Custom / Fleksibel"}
                        </span>
                        {pkg.badge && (
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-[#070709]">
                            {pkg.badge}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={config.packages.length <= 1}
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            packages: prev.packages.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        aria-label="Hapus paket"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="mb-1.5 block text-[11px] text-zinc-400">
                          Label Kartu
                        </label>
                        <input
                          type="text"
                          value={pkg.label}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              packages: prev.packages.map((p, i) =>
                                i === idx ? { ...p, label: e.target.value } : p
                              ),
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[11px] text-zinc-400">
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          value={pkg.duration}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              packages: prev.packages.map((p, i) =>
                                i === idx
                                  ? { ...p, duration: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[11px] text-zinc-400">
                          Kuota Strip
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={stripDigits}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, "");
                              updateConfig((prev) => ({
                                ...prev,
                                packages: prev.packages.map((p, i) =>
                                  i === idx
                                    ? {
                                        ...p,
                                        strips: digits
                                          ? `${digits} photo strip`
                                          : isCustom
                                            ? "Menyesuaikan kebutuhan event"
                                            : "",
                                      }
                                    : p
                                ),
                              }));
                            }}
                            className={`${INPUT_CLASS} pr-12`}
                          />
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-zinc-500">
                            strip
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[11px] text-zinc-400">
                          Paket Favorit
                        </label>
                        <select
                          value={pkg.badge ? "ya" : "tidak"}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              packages: prev.packages.map((p, i) =>
                                i === idx
                                  ? {
                                      ...p,
                                      badge:
                                        e.target.value === "ya"
                                          ? "Paket Favorit"
                                          : undefined,
                                    }
                                  : p
                              ),
                            }))
                          }
                          className={`${SELECT_BASE_CLASS} text-white`}
                        >
                          <option value="tidak" className="bg-[#14141A] text-white">
                            Tidak
                          </option>
                          <option value="ya" className="bg-[#14141A] text-white">
                            Ya
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isCustom}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              packages: prev.packages.map((p, i) =>
                                i === idx
                                  ? {
                                      ...p,
                                      price: e.target.checked ? null : 1500000,
                                    }
                                  : p
                              ),
                            }))
                          }
                          className="h-4 w-4 accent-white cursor-pointer"
                        />
                        <span>Harga Custom (Diskusi WA)</span>
                      </label>

                      {!isCustom && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-zinc-400">
                            Harga (Rp):
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={pkg.price ? String(pkg.price) : ""}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, "");
                              updateConfig((prev) => ({
                                ...prev,
                                packages: prev.packages.map((p, i) =>
                                  i === idx
                                    ? {
                                        ...p,
                                        price: digits ? Number(digits) : 0,
                                      }
                                    : p
                                ),
                              }));
                            }}
                            className="h-9 w-40 rounded-lg border border-white/12 bg-white/[0.03] px-3 text-base text-white outline-none focus:border-white/35 sm:text-xs"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[11px] text-zinc-400">
                        Sudah Termasuk (1 baris = 1 poin fasilitas)
                      </label>
                      <textarea
                        rows={4}
                        value={pkg.inclusions.join("\n")}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            packages: prev.packages.map((p, i) =>
                              i === idx
                                ? {
                                    ...p,
                                    inclusions: e.target.value.split("\n"),
                                  }
                                : p
                            ),
                          }))
                        }
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Add-on Opsional */}
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  3. Add-on Opsional
                </h2>
                <p className="text-xs text-zinc-400">
                  Tambahan layanan yang bisa dicentang calon klien di Pricelist.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newAddon: AddonOption = {
                    id: `addon-${Date.now()}`,
                    label: "",
                    price: 0,
                    note: "",
                  };
                  updateConfig((prev) => ({
                    ...prev,
                    addons: [newAddon, ...prev.addons],
                  }));
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 text-xs font-medium text-white hover:border-white/35 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Add-on
              </button>
            </div>

            <div className="space-y-3">
              {config.addons.map((addon, idx) => (
                <div
                  key={addon.id}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#09090D] p-3.5 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-[11px] text-zinc-400">
                      Nama Add-on
                    </label>
                    <input
                      type="text"
                      value={addon.label}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          addons: prev.addons.map((a, i) =>
                            i === idx ? { ...a, label: e.target.value } : a
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] text-zinc-400">
                      Harga (Rp)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={addon.price ? String(addon.price) : ""}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "");
                        updateConfig((prev) => ({
                          ...prev,
                          addons: prev.addons.map((a, i) =>
                            i === idx
                              ? {
                                  ...a,
                                  price: digits ? Number(digits) : 0,
                                }
                              : a
                          ),
                        }));
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-[11px] text-zinc-400">
                      Catatan Singkat
                    </label>
                    <input
                      type="text"
                      value={addon.note}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          addons: prev.addons.map((a, i) =>
                            i === idx ? { ...a, note: e.target.value } : a
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((prev) => ({
                          ...prev,
                          addons: prev.addons.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Hapus add-on"
                      className="grid h-10 w-10 place-items-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: GALERI LANDING ==================== */}
      {activeTab === "gallery" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/12 bg-[#0D0D11] p-1">
              <button
                type="button"
                onClick={() => setGalleryTab("studio")}
                className={`h-8 rounded-lg px-3.5 text-xs font-medium transition cursor-pointer ${
                  galleryTab === "studio"
                    ? "bg-[#F4F4F5] text-[#070709]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Hasil Kamera Studio (
                {config.galleryItems.filter((g) => g.category === "studio").length}
                )
              </button>
              <button
                type="button"
                onClick={() => setGalleryTab("strip")}
                className={`h-8 rounded-lg px-3.5 text-xs font-medium transition cursor-pointer ${
                  galleryTab === "strip"
                    ? "bg-[#F4F4F5] text-[#070709]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Hasil Cetak Strip (
                {config.galleryItems.filter((g) => g.category === "strip").length}
                )
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const newItem: GalleryItem = {
                  id: `${galleryTab}-${Date.now()}`,
                  src: "",
                  alt: "",
                  title: "",
                  tag: "",
                  category: galleryTab,
                  spec: "",
                };
                updateConfig((prev) => ({
                  ...prev,
                  galleryItems: [newItem, ...prev.galleryItems],
                }));
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 text-xs font-medium text-white hover:border-white/35 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>
                Tambah {galleryTab === "studio" ? "Foto Studio" : "Photo Strip"}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {config.galleryItems
              .map((item, globalIdx) => ({ item, globalIdx }))
              .filter(({ item }) => item.category === galleryTab)
              .map(({ item, globalIdx }) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-[#0D0D11] p-4 sm:flex-row"
                >
                  <div className="flex shrink-0 flex-col items-center gap-2 sm:w-[132px]">
                    <div
                      className={`relative w-full overflow-hidden rounded-xl border border-white/15 bg-black ${
                        galleryTab === "studio"
                          ? "aspect-[3/2]"
                          : "aspect-[2/3] max-w-[116px]"
                      }`}
                    >
                      {item.src ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          key={item.src}
                          src={item.src}
                          alt={item.alt}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center px-2 text-center text-[11px] text-zinc-500">
                          Belum ada foto
                        </div>
                      )}
                    </div>
                    <ImageUploadButton
                      folder="gallery"
                      label={item.src ? "Ganti Foto" : "Upload Foto"}
                      uploading={uploadingKey === `gal-${item.id}`}
                      setUploading={(v) =>
                        setUploadingKey(v ? `gal-${item.id}` : null)
                      }
                      onUploaded={(url) => {
                        updateConfig((prev) => ({
                          ...prev,
                          galleryItems: prev.galleryItems.map((g, i) =>
                            i === globalIdx ? { ...g, src: url } : g
                          ),
                        }));
                        onNotify("Foto galeri diunggah — klik Simpan");
                      }}
                      onError={setErrorMsg}
                      onUnauthorized={onUnauthorized}
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-serif text-base text-white">
                        {item.title || (
                          <span className="italic text-zinc-500">
                            Foto Baru
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        disabled={config.galleryItems.length <= 1}
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            galleryItems: prev.galleryItems.filter(
                              (_, i) => i !== globalIdx
                            ),
                          }))
                        }
                        aria-label="Hapus foto galeri"
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-zinc-400">
                        Judul Foto
                      </label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            galleryItems: prev.galleryItems.map((g, i) =>
                              i === globalIdx
                                ? { ...g, title: e.target.value }
                                : g
                            ),
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Tag Label
                        </label>
                        <input
                          type="text"
                          value={item.tag}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              galleryItems: prev.galleryItems.map((g, i) =>
                                i === globalIdx
                                  ? { ...g, tag: e.target.value }
                                  : g
                              ),
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-zinc-400">
                          Spec Lightbox
                        </label>
                        <input
                          type="text"
                          value={item.spec}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              galleryItems: prev.galleryItems.map((g, i) =>
                                i === globalIdx
                                  ? { ...g, spec: e.target.value }
                                  : g
                              ),
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-zinc-400">
                        URL Gambar
                      </label>
                      <input
                        type="text"
                        value={item.src}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            galleryItems: prev.galleryItems.map((g, i) =>
                              i === globalIdx
                                ? { ...g, src: e.target.value }
                                : g
                            ),
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 5: TESTIMONI & FAQ ==================== */}
      {activeTab === "testimonials" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/12 bg-[#0D0D11] p-1">
              <button
                type="button"
                onClick={() => setSubTab("testimonials")}
                className={`h-8 rounded-lg px-3.5 text-xs font-medium transition cursor-pointer ${
                  subTab === "testimonials"
                    ? "bg-[#F4F4F5] text-[#070709]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Testimoni ({config.testimonials.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab("faqs")}
                className={`h-8 rounded-lg px-3.5 text-xs font-medium transition cursor-pointer ${
                  subTab === "faqs"
                    ? "bg-[#F4F4F5] text-[#070709]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                FAQ Teknis ({config.faqs.length})
              </button>
            </div>

            {subTab === "testimonials" ? (
              <button
                type="button"
                onClick={() => {
                  const nextItem: TestimonialItem = {
                    id: `t-${Date.now()}`,
                    name: "",
                    role: "",
                    eventType: "",
                    quote: "",
                  };
                  updateConfig((prev) => ({
                    ...prev,
                    testimonials: [nextItem, ...prev.testimonials],
                  }));
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 text-xs font-medium text-white hover:border-white/35 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Testimoni
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const nextFaq: FaqItem = {
                    id: `faq-${Date.now()}`,
                    question: "",
                    answer: "",
                  };
                  updateConfig((prev) => ({
                    ...prev,
                    faqs: [nextFaq, ...prev.faqs],
                  }));
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 text-xs font-medium text-white hover:border-white/35 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah FAQ
              </button>
            )}
          </div>

          {subTab === "testimonials" ? (
            <div className="space-y-3">
              {config.testimonials.map((t, idx) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-white/12 bg-[#0D0D11] p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-4">
                      <label className="mb-1 block text-[11px] text-zinc-400">
                        Nama Klien
                      </label>
                      <input
                        type="text"
                        value={t.name}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((x, i) =>
                              i === idx ? { ...x, name: e.target.value } : x
                            ),
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="mb-1 block text-[11px] text-zinc-400">
                        Peran / Acara
                      </label>
                      <input
                        type="text"
                        value={t.role}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((x, i) =>
                              i === idx ? { ...x, role: e.target.value } : x
                            ),
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[11px] text-zinc-400">
                        Jenis Event
                      </label>
                      <input
                        type="text"
                        value={t.eventType}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((x, i) =>
                              i === idx
                                ? { ...x, eventType: e.target.value }
                                : x
                            ),
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex items-end justify-end sm:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        aria-label="Hapus testimoni"
                        className="grid h-10 w-10 place-items-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">
                      Isi Testimoni
                    </label>
                    <textarea
                      rows={2}
                      value={t.quote}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          testimonials: prev.testimonials.map((x, i) =>
                            i === idx ? { ...x, quote: e.target.value } : x
                          ),
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {config.faqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className="rounded-2xl border border-white/12 bg-[#0D0D11] p-4 space-y-3"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <label className="mb-1 block text-[11px] text-zinc-400">
                        Pertanyaan
                      </label>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            faqs: prev.faqs.map((x, i) =>
                              i === idx ? { ...x, question: e.target.value } : x
                            ),
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((prev) => ({
                          ...prev,
                          faqs: prev.faqs.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Hapus FAQ"
                      className="mt-5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">
                      Jawaban
                    </label>
                    <textarea
                      rows={3}
                      value={faq.answer}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          faqs: prev.faqs.map((x, i) =>
                            i === idx ? { ...x, answer: e.target.value } : x
                          ),
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 6: KONTAK & BRAND ==================== */}
      {activeTab === "contact" && (
        <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-zinc-400">
                Nomor WhatsApp (Format Internasional, misal: 6281564983340)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={config.contact.whatsappRaw}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "");
                  updateConfig((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      whatsappRaw: digits,
                      whatsappUrl: `https://wa.me/${digits}`,
                    },
                  }));
                }}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-zinc-400">
                Tampilan Nomor WhatsApp (di Footer)
              </label>
              <input
                type="text"
                value={config.contact.whatsappDisplay}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      whatsappDisplay: e.target.value,
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-zinc-400">
                Handle Instagram
              </label>
              <input
                type="text"
                value={config.contact.instagramHandle}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      instagramHandle: e.target.value,
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-zinc-400">
                URL Instagram
              </label>
              <input
                type="text"
                value={config.contact.instagramUrl}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      instagramUrl: e.target.value,
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">
              Area Layanan (Footer &amp; Chatbot AI)
            </label>
            <input
              type="text"
              value={config.contact.serviceArea}
              onChange={(e) =>
                updateConfig((prev) => ({
                  ...prev,
                  contact: { ...prev.contact, serviceArea: e.target.value },
                }))
              }
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">
              Pesan Sapaan Default WhatsApp (Tombol Footer &amp; Chatbot)
            </label>
            <input
              type="text"
              value={config.whatsappGreeting}
              onChange={(e) =>
                updateConfig((prev) => ({
                  ...prev,
                  whatsappGreeting: e.target.value,
                }))
              }
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              Link WA Aktif:
            </span>
            <a
              href={`https://wa.me/${config.contact.whatsappRaw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-zinc-200 underline decoration-white/30 hover:text-white"
            >
              https://wa.me/{config.contact.whatsappRaw}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
