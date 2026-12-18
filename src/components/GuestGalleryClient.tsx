"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Download,
  Share2,
  Check,
  ArrowLeft,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Camera,
  Instagram,
  MessageCircle,
  Search,
  Film,
} from "lucide-react";
import type {
  GuestGallerySession,
  GalleryPhotoAsset,
} from "@/lib/gallery-sessions";
import { DEMO_SESSION_CODES } from "@/lib/gallery-sessions";
import { SWF_CONTACT, buildWhatsappChatUrl } from "@/config/swf-data";

interface GuestGalleryClientProps {
  requestedCode: string;
  session: GuestGallerySession | null;
}

async function triggerFileDownload(url: string, filename: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("fetch failed");
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  } catch {
    // Fallback for cross-origin URLs without CORS download headers
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

function isVideoAsset(asset?: GalleryPhotoAsset | null): boolean {
  if (!asset) return false;
  const target = `${asset.url} ${asset.filename}`.toLowerCase();
  return target.includes(".mp4") || target.includes(".webm");
}

export default function GuestGalleryClient({
  requestedCode,
  session,
}: GuestGalleryClientProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [retryCode, setRetryCode] = useState("");
  const hasLiveVideo = isVideoAsset(session?.gif);
  const [stripViewMode, setStripViewMode] = useState<"live" | "photo">(() =>
    hasLiveVideo ? "live" : "photo"
  );

  const allAssets: GalleryPhotoAsset[] = session
    ? [
        session.printStrip,
        ...(session.gif ? [session.gif] : []),
        ...session.rawPhotos,
      ]
    : [];

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const stepLightbox = useCallback(
    (dir: number) => {
      setLightboxIdx((prev) => {
        if (prev === null || allAssets.length === 0) return null;
        return (prev + dir + allAssets.length) % allAssets.length;
      });
    },
    [allAssets.length]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "ArrowLeft") stepLightbox(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx, closeLightbox, stepLightbox]);

  async function handleShareOrCopy() {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: session
            ? `${session.eventName} · Snap With Friends`
            : "Galeri Foto Snap With Friends",
          text: `Foto photobooth sesi ${session?.code ?? requestedCode} dari Snap With Friends`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled share or unsupported — fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  async function handleDownloadOne(asset: GalleryPhotoAsset) {
    if (downloadingId) return;
    setDownloadingId(asset.id);
    await triggerFileDownload(asset.url, asset.filename);
    setTimeout(() => setDownloadingId(null), 500);
  }

  async function handleDownloadAll() {
    if (!session || downloadingAll) return;
    setDownloadingAll(true);
    for (const asset of allAssets) {
      await triggerFileDownload(asset.url, asset.filename);
      await new Promise((r) => setTimeout(r, 380));
    }
    setDownloadingAll(false);
  }

  function handleRetrySubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = retryCode.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    if (!clean) return;
    router.push(`/g/${encodeURIComponent(clean.toUpperCase())}`);
  }

  return (
    <div className="relative min-h-screen bg-[#070709] text-[#F4F4F5]">
      {/* Subtle darkroom backlit aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.12)_0%,transparent_70%)] blur-3xl"
      />

      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070709]/85 backdrop-blur-xl">
        <div className="flex w-full items-center justify-between px-4 py-3 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="flex items-center gap-3 focus-visible:outline-none"
            aria-label="Kembali ke beranda Snap With Friends"
          >
            <div className="relative h-8 w-[108px] sm:h-9 sm:w-[126px]">
              <Image
                src="/images/logo/logo-swf-with-text-no-bg.png"
                alt="Snap With Friends Logo"
                fill
                priority
                sizes="130px"
                className="object-contain object-left"
              />
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {session && (
              <button
                type="button"
                onClick={handleShareOrCopy}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-white" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Bagikan</span>
                  </>
                )}
              </button>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 text-xs text-zinc-300 transition hover:border-white/30 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Beranda</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
        {!session ? (
          /* Clean Not-Found State with Retry + Demo Shortcuts */
          <div className="mx-auto max-w-md rounded-3xl border border-white/12 bg-[#0D0D11] p-7 text-center shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-9">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
              Sesi · {requestedCode || "—"}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-normal text-white">
              Kode sesi <span className="italic text-zinc-300">belum ketemu</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Pastikan kode sesi yang kamu masukkan sama persis seperti yang
              tertera di layar booth atau di pojok cetakan photo strip.
            </p>

            <form onSubmit={handleRetrySubmit} className="mt-6 flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={retryCode}
                  onChange={(e) => setRetryCode(e.target.value)}
                  placeholder="Masukkan kode sesi..."
                  className="w-full rounded-full border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-4 font-mono text-base text-white placeholder:font-sans placeholder:text-zinc-500 focus:border-white/40 focus:outline-none sm:text-xs"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#F4F4F5] px-5 py-2.5 text-xs font-semibold text-[#070709] transition hover:bg-white"
              >
                Cari
              </button>
            </form>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                Coba Kode Demo
              </p>
              <div className="mt-2.5 flex flex-wrap justify-center gap-2">
                {DEMO_SESSION_CODES.map((demo) => (
                  <Link
                    key={demo}
                    href={`/g/${demo}`}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs text-zinc-200 transition hover:border-white/40 hover:bg-white/[0.1] hover:text-white"
                  >
                    {demo}
                  </Link>
                ))}
              </div>
            </div>

            <a
              href={buildWhatsappChatUrl(
                `Halo kak, aku mau cek kode sesi foto SWF (${requestedCode || "-"}) ya.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-xs text-zinc-400 transition hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Butuh bantuan? Chat Admin SWF
            </a>
          </div>
        ) : session.isExpired ? (
          /* Clean Expired State after 7-day auto-delete deadline */
          <div className="mx-auto max-w-md rounded-3xl border border-white/12 bg-[#0D0D11] p-7 text-center shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-9">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
              Sesi · {session.code}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-normal text-white">
              Masa simpan <span className="italic text-zinc-300">telah berakhir</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Tautan foto untuk sesi ini otomatis berakhir setelah 7 hari
              {session.expiresAt ? ` (${session.expiresAt.replace(/^Tersedia hingga\s+/i, "")})` : ""}.
              Jika kamu masih membutuhkan arsip fotonya, hubungi tim kami.
            </p>
            <a
              href={buildWhatsappChatUrl(
                `Halo kak, aku mau minta backup foto sesi SWF (${session.code}) yang sudah melewati batas 7 hari ya.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#F4F4F5] px-5 py-2.5 text-xs font-semibold text-[#070709] transition hover:bg-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat Admin SWF
            </a>
          </div>
        ) : (
          /* Active Guest Session Gallery */
          <>
            {/* Session Header */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[11px] tracking-wider text-zinc-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  <span>{session.code}</span>
                  {session.source === "demo" && (
                    <span className="text-zinc-400">· Preview Mode</span>
                  )}
                </div>
                <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-white sm:text-5xl">
                  {session.eventName}
                </h1>
                {(session.eventDate || session.venue) && (
                  <p className="mt-2 text-xs text-zinc-400 sm:text-sm">
                    {[session.eventDate, session.venue]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
                {session.expiresAt && (
                  <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                    {session.expiresAt}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleDownloadAll}
                disabled={downloadingAll}
                className="silver-halo inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F4F4F5] px-6 py-3 text-sm font-semibold text-[#070709] transition hover:bg-white disabled:opacity-60 sm:w-auto"
              >
                <Download className="h-4 w-4" />
                {downloadingAll
                  ? "Mengunduh..."
                  : `Unduh Semua (${allAssets.length} File)`}
              </button>
            </div>

            {/* Main Content Grid: Left = Printed Photo Strip, Right = Studio Photos */}
            <div className="mt-9 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Photo Strip / Live Photo Column */}
              <div className="lg:col-span-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                    <Sparkles className="h-3.5 w-3.5 text-zinc-300" />
                    <span>
                      {hasLiveVideo && stripViewMode === "live"
                        ? "Live Photo"
                        : "Photo Strip"}
                    </span>
                  </div>

                  {hasLiveVideo && (
                    <div className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setStripViewMode("live")}
                        className={`rounded-full px-3 py-1 font-medium transition cursor-pointer ${
                          stripViewMode === "live"
                            ? "bg-[#F4F4F5] text-[#070709]"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Live
                      </button>
                      <button
                        type="button"
                        onClick={() => setStripViewMode("photo")}
                        className={`rounded-full px-3 py-1 font-medium transition cursor-pointer ${
                          stripViewMode === "photo"
                            ? "bg-[#F4F4F5] text-[#070709]"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Foto
                      </button>
                    </div>
                  )}
                </div>

                <div className="mx-auto max-w-sm overflow-hidden rounded-3xl border border-white/15 bg-[#0D0D11] p-3 shadow-[0_24px_80px_rgba(0,0,0,0.85)] lg:max-w-none">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx(
                        hasLiveVideo && stripViewMode === "live" ? 1 : 0
                      )
                    }
                    className="group relative block aspect-[2/3] w-full overflow-hidden rounded-2xl bg-black"
                  >
                    {hasLiveVideo &&
                    stripViewMode === "live" &&
                    session.gif?.url ? (
                      <video
                        src={session.gif.url}
                        poster={session.printStrip.url}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      /* Standard img tag so live external URLs from the booth app always load without domain whitelist errors */
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={session.printStrip.url}
                        alt={`Photo Strip ${session.code} Snap With Friends`}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                      />
                    )}
                    <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-[#070709]">
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="mt-3 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadOne(session.printStrip)}
                      disabled={downloadingId === session.printStrip.id}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F4F4F5] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#070709] transition hover:bg-white disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {downloadingId === session.printStrip.id
                        ? "Mengunduh..."
                        : "Unduh Photo Strip"}
                    </button>

                    {session.gif && (
                      <button
                        type="button"
                        onClick={() => handleDownloadOne(session.gif!)}
                        disabled={downloadingId === session.gif.id}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white"
                      >
                        <Film className="h-3.5 w-3.5" />
                        {downloadingId === session.gif.id
                          ? "Mengunduh..."
                          : hasLiveVideo
                            ? "Unduh Live Photo (Video)"
                            : "Unduh GIF / Boomerang"}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Studio Photos Column */}
              <div className="lg:col-span-7">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                    <Camera className="h-3.5 w-3.5 text-zinc-300" />
                    <span>Studio Photo ({session.rawPhotos.length})</span>
                  </div>
                </div>

                {session.rawPhotos.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-[#0C0C10] p-8 text-center text-sm text-zinc-400">
                    Belum ada foto individual pada sesi ini.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {session.rawPhotos.map((photo, idx) => {
                      const assetIndex =
                        1 + (session.gif ? 1 : 0) + idx;
                      const isDownloading = downloadingId === photo.id;
                      return (
                        <div
                          key={photo.id}
                          className="overflow-hidden rounded-2xl border border-white/12 bg-[#0D0D11] p-2.5 shadow-[0_16px_48px_rgba(0,0,0,0.7)]"
                        >
                          <button
                            type="button"
                            onClick={() => setLightboxIdx(assetIndex)}
                            className="group relative block aspect-[3/2] w-full overflow-hidden rounded-xl bg-black"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.url}
                              alt={`${session.eventName} ${photo.label || `Foto ${idx + 1}`}`}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                            />
                            <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white opacity-90 backdrop-blur-md transition group-hover:bg-white group-hover:text-[#070709]">
                              <Maximize2 className="h-3.5 w-3.5" />
                            </span>
                          </button>

                          <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                            <span className="text-xs font-medium text-zinc-300">
                              {photo.label || `Pose 0${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDownloadOne(photo)}
                              disabled={isDownloading}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-medium text-white transition hover:border-white/40 hover:bg-white hover:text-[#070709] disabled:opacity-50"
                            >
                              <Download className="h-3 w-3" />
                              {isDownloading ? "..." : "Unduh"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Subtle Promo Banner for Event Guests */}
                <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-serif text-lg text-white">
                      Mau hadirin SWF di acaramu?
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Cek estimasi paket &amp; pilihan frame di web resmi kami.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={SWF_CONTACT.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram Snap With Friends"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition hover:border-white/40 hover:text-white"
                    >
                      <Instagram className="h-4 w-4" />
                    </a>
                    <Link
                      href="/#pricelist"
                      className="rounded-full bg-[#F4F4F5] px-4 py-2 text-xs font-semibold text-[#070709] transition hover:bg-white"
                    >
                      Cek Paket →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Full-Screen HD Lightbox */}
      {lightboxIdx !== null && allAssets[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          onClick={closeLightbox}
        >
          <div
            className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <span className="shrink-0 font-mono text-xs text-zinc-400">
                {lightboxIdx + 1} / {allAssets.length}
              </span>
              <span className="truncate text-sm font-medium text-white">
                {allAssets[lightboxIdx].label || allAssets[lightboxIdx].filename}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleDownloadOne(allAssets[lightboxIdx])}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-4 py-1.5 text-xs font-semibold text-[#070709] transition hover:bg-white"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh
              </button>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Tutup pratinjau"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-200 transition hover:border-white/40 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center p-4 sm:p-8"
            onClick={closeLightbox}
          >
            {allAssets.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition hover:bg-white hover:text-black sm:left-6 sm:h-10 sm:w-10"
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            )}

            {isVideoAsset(allAssets[lightboxIdx]) ? (
              <video
                src={allAssets[lightboxIdx].url}
                autoPlay
                loop
                muted
                playsInline
                controls
                onClick={(e) => e.stopPropagation()}
                className="max-h-[78dvh] max-w-[92vw] rounded-xl object-contain shadow-[0_24px_90px_rgba(0,0,0,0.95)]"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={allAssets[lightboxIdx].url}
                alt={allAssets[lightboxIdx].label || "Pratinjau foto SWF"}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[78dvh] max-w-[92vw] rounded-xl object-contain shadow-[0_24px_90px_rgba(0,0,0,0.95)]"
              />
            )}

            {allAssets.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                aria-label="Foto berikutnya"
                className="absolute right-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition hover:bg-white hover:text-black sm:right-6 sm:h-10 sm:w-10"
              >
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
