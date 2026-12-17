"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDownRight, MessageCircle, QrCode } from "lucide-react";
import VesperSilkWave from "@/components/VesperSilkWave";

interface HeroSectionProps {
  onOpenChat: () => void;
}

export default function HeroSection({ onOpenChat }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative flex items-center overflow-hidden pt-20 pb-12 sm:pt-28 sm:pb-16 lg:min-h-[min(100svh,740px)] lg:pt-24 lg:pb-14"
    >
      {/* Vesper-inspired flowing monochrome stippled silk wave + backlit darkroom aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <VesperSilkWave />
        <div className="animate-backlit-drift absolute -top-28 left-1/2 h-[560px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.2)_0%,rgba(180,180,192,0.08)_42%,transparent_72%)] blur-3xl" />
        {/* Soft left contrast veil so the bold Vesper silk wave stays dramatic while headline stays razor-sharp */}
        <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#070709]/80 via-[#070709]/35 to-transparent lg:w-[62%]" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#070709] via-[#070709]/70 to-transparent" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Copy Column */}
        <div className="lg:col-span-6">
          {/* Max 2-line Headline per PRD 2.2 */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-serif text-[34px] leading-[1.08] font-normal tracking-tight text-white sm:text-5xl lg:text-[50px] xl:text-[56px]"
          >
            Cetak cepat studio,{" "}
            <span className="italic text-zinc-300">softcopy instan</span> lewat
            QR.
          </motion.h1>

          {/* Max 2-line Subheadline per PRD 2.2 */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base lg:text-[17px]"
          >
            Photobooth seru untuk wedding, corporate, ulang tahun, dan pensi—hasil
            cetak tajam, custom frame eksklusif, plus file digital &amp; GIF
            langsung di HP tamu.
          </motion.p>

          {/* Dual CTAs per PRD 2.2 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24 }}
            className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <a
              href="#kalkulator"
              className="silver-halo inline-flex items-center justify-center gap-2 rounded-full bg-[#F4F4F5] px-6 py-3 text-sm font-semibold text-[#070709] transition hover:scale-[1.01] hover:bg-white"
            >
              Hitung Estimasi Paket
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-medium text-zinc-100 backdrop-blur-md transition hover:border-white/35 hover:bg-white/[0.08]"
            >
              <MessageCircle className="h-4 w-4 text-zinc-300" />
              Tanya Admin
            </button>
          </motion.div>
        </div>

        {/* Right Visual Column: Authentic SWF Photo Strip Collage (Wajib Foto Asli per PRD 2.2) */}
        <div className="relative px-2 sm:px-0 lg:col-span-6">
          <div className="relative mx-auto flex min-h-[320px] max-w-[360px] items-center justify-center sm:min-h-[420px] sm:max-w-[440px] lg:max-w-[450px] xl:max-w-[485px]">
            {/* Intense backlit silver halo behind real strips (matching bird photo rim-light) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-8 rounded-full bg-[radial-gradient(circle_at_center,rgba(244,244,245,0.28)_0%,rgba(244,244,245,0.06)_52%,transparent_75%)] blur-2xl"
            />

            {/* Back-Left Strip: Classic Minimal Real Print */}
            <motion.div
              initial={{ opacity: 0, x: -24, rotate: -10 }}
              animate={{ opacity: 1, x: 0, rotate: -8 }}
              transition={{ duration: 0.8, delay: 0.18 }}
              whileHover={{ y: -8, rotate: -5, zIndex: 30 }}
              className="absolute left-0 top-6 z-10 w-[44%] overflow-hidden rounded-2xl border border-white/20 bg-zinc-900 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:left-2 sm:top-8 sm:w-[43%]"
            >
              <div className="relative aspect-[2/3] w-full">
                <Image
                  src="/images/strips/photorex_13911_20260911-182613.jpg"
                  alt="Hasil cetak asli Classic Minimal Snap With Friends"
                  fill
                  sizes="(max-width: 640px) 44vw, 230px"
                  className="object-cover"
                />
              </div>
            </motion.div>

            {/* Center Focal Strip (LCP Priority): Custom Doodle Event Real Print */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.08 }}
              whileHover={{ y: -10, scale: 1.02 }}
              className="silver-halo relative z-20 w-[52%] overflow-hidden rounded-2xl border border-white/25 bg-zinc-950 shadow-[0_32px_90px_rgba(0,0,0,0.95)] sm:w-[49%]"
            >
              <div className="relative aspect-[2/3] w-full">
                <Image
                  src="/images/strips/photorex_13276_20260905-200203.jpg"
                  alt="Hasil cetak asli 2x6 photo strip Snap With Friends"
                  fill
                  priority
                  sizes="(max-width: 640px) 52vw, 265px"
                  className="object-cover"
                />
              </div>
            </motion.div>

            {/* Back-Right Strip: Playful Couple Real Print */}
            <motion.div
              initial={{ opacity: 0, x: 24, rotate: 10 }}
              animate={{ opacity: 1, x: 0, rotate: 8 }}
              transition={{ duration: 0.8, delay: 0.24 }}
              whileHover={{ y: -8, rotate: 5, zIndex: 30 }}
              className="absolute right-0 bottom-4 z-10 w-[43%] overflow-hidden rounded-2xl border border-white/20 bg-zinc-900 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:right-2 sm:bottom-6 sm:w-[42%]"
            >
              <div className="relative aspect-[2/3] w-full">
                <Image
                  src="/images/strips/photorex_13328_20260905-202307.jpg"
                  alt="Hasil cetak asli Playful Strip Snap With Friends"
                  fill
                  sizes="(max-width: 640px) 43vw, 225px"
                  className="object-cover"
                />
              </div>
            </motion.div>

            {/* Floating Instant QR Badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.4 }}
              className="absolute inset-x-0 -bottom-2 z-30 mx-auto flex w-fit max-w-full items-center gap-2 rounded-full border border-white/15 bg-[#0C0C11]/90 px-3 py-1.5 text-[11px] text-zinc-200 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:left-6 sm:mx-0 sm:gap-2.5 sm:px-4 sm:py-2 sm:text-xs"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#070709] sm:h-6 sm:w-6">
                <QrCode className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </span>
              <span className="truncate">
                Scan QR → Softcopy &amp; GIF langsung masuk HP
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
