"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { X, QrCode, ArrowRight, AlertCircle } from "lucide-react";
import { DEMO_SESSION_CODES } from "@/lib/gallery-sessions";

interface QrDownloadModalProps {
  open: boolean;
  onClose: () => void;
}

export default function QrDownloadModal({
  open,
  onClose,
}: QrDownloadModalProps) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError("");
    const timer = setTimeout(() => inputRef.current?.focus(), 80);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const sanitized = code
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .toUpperCase();

  const externalBase = process.env.NEXT_PUBLIC_GALLERY_BASE_URL?.trim().replace(
    /\/+$/,
    ""
  );
  const previewUrl = externalBase
    ? `${externalBase}/${sanitized || "KODE"}`
    : `/g/${sanitized || "KODE"}`;

  function openGallery(targetCode: string) {
    const clean = targetCode
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .toUpperCase();
    if (!clean) {
      setError("Masukkan kode sesi event terlebih dahulu (contoh: SWF-13276).");
      return;
    }
    setError("");
    onClose();
    if (externalBase) {
      window.open(
        `${externalBase}/${encodeURIComponent(clean)}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else {
      router.push(`/g/${encodeURIComponent(clean)}`);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    openGallery(code);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-[#0D0D11] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle top backlit halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-44 w-64 -translate-x-1/2 rounded-full bg-white/15 blur-3xl"
        />

        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06]">
              <QrCode className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-400">
                Instant QR Gallery
              </p>
              <h2
                id="qr-modal-title"
                className="font-serif text-2xl font-normal tracking-tight text-white"
              >
                Unduh <span className="italic text-zinc-300">Foto Event</span>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition hover:border-white/30 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="relative mt-4 text-sm leading-relaxed text-zinc-400">
          Masukkan kode sesi yang tertera di layar booth atau di pojok cetakan
          photo strip untuk langsung membuka galeri softcopy &amp; GIF acaramu.
        </p>

        <form onSubmit={handleSubmit} className="relative mt-5 space-y-4">
          <div>
            <label
              htmlFor="swf-session-code"
              className="block text-xs font-medium uppercase tracking-[0.18em] text-zinc-400"
            >
              Kode Sesi Event
            </label>
            <input
              ref={inputRef}
              id="swf-session-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError("");
              }}
              placeholder="Contoh: SWF-13276"
              autoComplete="off"
              className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 font-mono text-base tracking-wider text-white placeholder:font-sans placeholder:tracking-normal placeholder:text-zinc-500 focus:border-white/45 focus:outline-none focus:ring-2 focus:ring-white/15 sm:text-sm"
            />
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="truncate font-mono text-[11px] text-zinc-500">
                Tujuan: <span className="text-zinc-300">{previewUrl}</span>
              </p>
              <div className="flex items-center gap-1.5">
                {DEMO_SESSION_CODES.map((demo) => (
                  <button
                    key={demo}
                    type="button"
                    onClick={() => {
                      setCode(demo);
                      setError("");
                    }}
                    className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300 transition hover:border-white/35 hover:text-white"
                  >
                    {demo}
                  </button>
                ))}
              </div>
            </div>
            {error && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-200">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-white" />
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              className="silver-halo inline-flex items-center justify-center gap-2 rounded-full bg-[#F4F4F5] px-6 py-2.5 text-sm font-semibold text-[#070709] transition hover:bg-white"
            >
              Buka Galeri Foto
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
