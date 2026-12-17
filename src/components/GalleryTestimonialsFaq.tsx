"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Quote,
  X,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Camera,
  Sparkles,
} from "lucide-react";
import {
  GALLERY_ITEMS,
  TESTIMONIALS,
  FAQS,
  type GalleryItem,
} from "@/config/swf-data";

type GalleryFilter = "all" | "studio" | "strip";

export default function GalleryTestimonialsFaq() {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0].id);
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const studioItems = useMemo(
    () => GALLERY_ITEMS.filter((i) => i.category === "studio"),
    []
  );
  const stripItems = useMemo(
    () => GALLERY_ITEMS.filter((i) => i.category === "strip"),
    []
  );

  const visibleItems = useMemo(() => {
    if (filter === "studio") return studioItems;
    if (filter === "strip") return stripItems;
    return GALLERY_ITEMS;
  }, [filter, studioItems, stripItems]);

  const openLightbox = useCallback(
    (item: GalleryItem) => {
      const idx = visibleItems.findIndex((x) => x.id === item.id);
      setZoomed(false);
      setLightboxIndex(idx >= 0 ? idx : 0);
    },
    [visibleItems]
  );

  const closeLightbox = useCallback(() => {
    setZoomed(false);
    setLightboxIndex(null);
  }, []);

  const stepLightbox = useCallback(
    (dir: number) => {
      setZoomed(false);
      setLightboxIndex((prev) => {
        if (prev === null) return null;
        return (prev + dir + visibleItems.length) % visibleItems.length;
      });
    },
    [visibleItems.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "ArrowLeft") stepLightbox(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, stepLightbox]);

  const activeLightboxItem =
    lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null;

  return (
    <>
      {/* Real Event & Print Gallery — Curated Editorial Two-Tier Layout */}
      <section
        id="galeri"
        className="relative py-14 sm:py-24"
        aria-labelledby="galeri-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header + Filter Switcher */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-400">
                Dokumentasi &amp; Hasil Asli SWF
              </p>
              <h2
                id="galeri-heading"
                className="mt-3 font-serif text-3xl font-normal tracking-tight text-white sm:text-5xl"
              >
                Momen seru,{" "}
                <span className="italic text-zinc-300">
                  hasil setajam studio.
                </span>
              </h2>
            </div>

            {/* Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter galeri foto"
              className="grid w-full grid-cols-3 items-center gap-1 rounded-full border border-white/12 bg-[#0C0C10] p-1 sm:inline-flex sm:w-fit"
            >
              {(
                [
                  ["all", "Semua (12)"],
                  ["studio", "Studio Photo"],
                  ["strip", "Photo Strip"],
                ] as const
              ).map(([key, label]) => {
                const active = filter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(key)}
                    className={`whitespace-nowrap rounded-full px-2.5 py-2 text-center text-[11px] font-medium transition sm:px-4 sm:py-1.5 sm:text-xs ${
                      active
                        ? "bg-[#F4F4F5] text-[#070709] shadow-sm"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tier 1: Native 3:2 DSLR Raw Studio Showcase (Zero cropping, symmetrical 2-col) */}
          {(filter === "all" || filter === "studio") && (
            <div className="mt-10">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                  <Camera className="h-3.5 w-3.5 text-zinc-300" />
                  <span>Hasil Kamera Studio</span>
                </div>
                <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
                  Klik foto untuk pratinjau Full-HD
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
                {(filter === "all" ? studioItems.slice(0, 2) : studioItems).map(
                  (item, idx) => (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={() => openLightbox(item)}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.45, delay: idx * 0.08 }}
                      className="group relative overflow-hidden rounded-2xl border border-white/12 bg-[#0D0D11] p-2 text-left transition duration-300 hover:border-white/35 hover:shadow-[0_20px_60px_-15px_rgba(244,244,245,0.16)] sm:p-2.5"
                    >
                      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-black">
                        <Image
                          src={item.src}
                          alt={item.alt}
                          fill
                          quality={95}
                          sizes="(max-width: 768px) 95vw, 50vw"
                          className="object-cover transition duration-700 group-hover:scale-[1.03]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-85 transition group-hover:opacity-95" />
                        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2.5 sm:inset-x-3.5 sm:bottom-3.5 sm:gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-serif text-base leading-tight text-white sm:text-xl">
                              {item.title}
                            </p>
                            <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300 sm:tracking-[0.16em]">
                              {item.spec}
                            </p>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-[#070709] sm:px-3 sm:py-1.5 sm:text-[11px]">
                            <Maximize2 className="h-3 w-3" />
                            <span>HD</span>
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  )
                )}
              </div>
            </div>
          )}

          {/* Tier 2: Native 2:3 Printed Photo Strips Wall (Aligned uniform 4-col editorial grid) */}
          {(filter === "all" || filter === "strip") && (
            <div className={filter === "all" ? "mt-10" : "mt-10"}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400 sm:text-xs sm:tracking-[0.2em]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
                  <span>Hasil Cetak · Double 2×6 Strip (2:3)</span>
                </div>
                <span className="hidden shrink-0 font-mono text-[11px] text-zinc-500 sm:inline">
                  {stripItems.length} Cetakan Asli
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {stripItems.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => openLightbox(item)}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: (idx % 4) * 0.06 }}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0D0D11] p-2 text-left transition duration-300 hover:-translate-y-1 hover:border-white/35 hover:shadow-[0_20px_55px_-12px_rgba(244,244,245,0.16)] sm:p-2.5"
                  >
                    {/* Exact 2:3 container matching native 1200x1800 print — zero logo/border cropping */}
                    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-950">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        quality={95}
                        sizes="(max-width: 640px) 48vw, (max-width: 1024px) 46vw, 340px"
                        className="object-cover transition duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                      <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 px-1 pb-0.5">
                      <div className="min-w-0">
                        <p className="truncate font-serif text-sm text-white sm:text-base">
                          {item.title}
                        </p>
                        <p className="truncate text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                          {item.tag}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section
        className="relative py-12 sm:py-22"
        aria-labelledby="testimoni-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-400">
              Kata Klien Kami
            </p>
            <h2
              id="testimoni-heading"
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-white sm:text-4xl"
            >
              Dipercaya di berbagai{" "}
              <span className="italic text-zinc-300">momen berkesan.</span>
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((item, idx) => (
              <motion.blockquote
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0C0C10] p-6"
              >
                <div>
                  <Quote className="h-5 w-5 text-zinc-500" />
                  <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.name}
                    </p>
                    <p className="text-xs text-zinc-400">{item.role}</p>
                  </div>
                  <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-zinc-300">
                    {item.eventType}
                  </span>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Technical FAQ Accordion */}
      <section
        id="faq"
        className="relative py-14 sm:py-24"
        aria-labelledby="faq-heading"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-400">
              FAQ Teknis &amp; Booking
            </p>
            <h2
              id="faq-heading"
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-white sm:text-4xl"
            >
              Pertanyaan yang{" "}
              <span className="italic text-zinc-300">paling sering</span>{" "}
              ditanyakan.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Masih ada pertanyaan spesifik soal venue, jadwal, atau kebutuhan
              corporate? Klik bubble{" "}
              <span className="text-zinc-200">&ldquo;Tanya SWF&rdquo;</span> di
              pojok kanan bawah kapan saja.
            </p>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen
                      ? "border-white/25 bg-[#101016]"
                      : "border-white/10 bg-[#0B0B0F] hover:border-white/20"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="text-sm font-medium text-white sm:text-base">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-white" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-white/10 px-5 pb-5 pt-4 text-sm leading-relaxed text-zinc-400 sm:px-6">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-HD Darkroom Lightbox Preview (Unoptimized Original Studio Resolution + Zoom + Nav) */}
      <AnimatePresence>
        {activeLightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-black/94 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label={`Pratinjau HD ${activeLightboxItem.title}`}
            onClick={closeLightbox}
          >
            {/* Top Toolbar */}
            <div
              className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3.5 sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <p className="truncate font-serif text-lg text-white sm:text-xl">
                  {activeLightboxItem.title}
                </p>
                <p className="truncate font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  {activeLightboxItem.spec} · Original Full-HD
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <span className="hidden font-mono text-xs text-zinc-400 sm:inline">
                  {String((lightboxIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(visibleItems.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white hover:text-[#070709] sm:px-3.5"
                  aria-label={zoomed ? "Perkecil gambar" : "Perbesar HD"}
                >
                  {zoomed ? (
                    <>
                      <ZoomOut className="h-3.5 w-3.5" />
                      <span>Fit</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Zoom HD</span>
                      <span className="sm:hidden">HD</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Tutup pratinjau"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition hover:bg-white hover:text-[#070709]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Center Full-Resolution Image Viewport */}
            <div
              className={`relative flex flex-1 items-center justify-center p-3 sm:p-8 ${
                zoomed ? "overflow-auto" : "overflow-hidden"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Prev Button */}
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="Foto sebelumnya"
                className="fixed left-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-[#070709] sm:left-6 sm:h-11 sm:w-11"
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>

              {/* Original Uncompressed Full-HD Image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightboxItem.src}
                alt={activeLightboxItem.alt}
                onClick={() => setZoomed((z) => !z)}
                className={`rounded-xl shadow-[0_30px_100px_rgba(0,0,0,0.9)] transition-all duration-300 ${
                  zoomed
                    ? "max-h-none max-w-none cursor-zoom-out scale-100 w-[min(1400px,180vw)] sm:w-[1150px]"
                    : "max-h-[75dvh] max-w-[88vw] cursor-zoom-in object-contain"
                }`}
              />

              {/* Next Button */}
              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="Foto berikutnya"
                className="fixed right-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-[#070709] sm:right-6 sm:h-11 sm:w-11"
              >
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>

            {/* Bottom Caption Strip */}
            <div
              className="border-t border-white/10 px-4 py-3 text-center text-xs text-zinc-400"
              onClick={(e) => e.stopPropagation()}
            >
              {activeLightboxItem.tag} — {activeLightboxItem.alt}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
