"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Menu, QrCode, X, ArrowUpRight } from "lucide-react";
import { SWF_CONTACT } from "@/config/swf-data";

interface NavbarProps {
  onOpenQrModal: () => void;
  selectedFrameCount: number;
  selectedFrameName: string | null;
}

const NAV_LINKS = [
  { label: "Frame", href: "#frame" },
  { label: "Paket & Harga", href: "#kalkulator" },
  { label: "Galeri", href: "#galeri" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar({
  onOpenQrModal,
  selectedFrameCount,
  selectedFrameName,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-[#070709]/85 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-xl lg:border-b-0 lg:bg-transparent lg:shadow-none lg:backdrop-blur-none"
          : "bg-gradient-to-b from-[#070709]/80 to-transparent py-3 sm:py-4"
      }`}
    >
      <div className="relative flex w-full items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left: Official SWF Logo (pinned to far left corner) */}
        <a
          href="#top"
          className="group relative flex items-center gap-3 focus-visible:outline-none"
          aria-label={`${SWF_CONTACT.brandName} Beranda`}
        >
          <div className="relative h-7 w-[96px] sm:h-10 sm:w-[136px]">
            <Image
              src="/images/logo/logo-swf-with-text-no-bg.png"
              alt="Snap With Friends Logo"
              fill
              priority
              sizes="140px"
              className="object-contain object-left transition duration-300 group-hover:drop-shadow-[0_0_12px_rgba(244,244,245,0.45)]"
            />
          </div>
        </a>

        {/* Center: Floating Glass Pill Nav (Desktop — dead-center on viewport) */}
        <nav
          aria-label="Navigasi Utama"
          className={`hidden items-center gap-1 rounded-full border px-2 py-1.5 backdrop-blur-xl transition-all duration-300 lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2 ${
            scrolled
              ? "border-white/15 bg-[#0B0B0F]/80 shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
              : "border-white/10 bg-white/[0.04]"
          }`}
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-1.5 text-[13px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Dual PRD CTAs (Desktop) */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={onOpenQrModal}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[13px] font-medium text-zinc-200 backdrop-blur-md transition hover:border-white/35 hover:bg-white/[0.09] hover:text-white"
          >
            <QrCode className="h-3.5 w-3.5 text-zinc-300" />
            Unduh Foto Event
          </button>
          <a
            id="swf-booking-pill"
            href="#kalkulator"
            title={
              selectedFrameName
                ? `Frame dipilih: ${selectedFrameName}`
                : "Buka Kalkulator Booking"
            }
            className="silver-halo inline-flex items-center gap-2 rounded-full bg-[#F4F4F5] py-2 pl-5 pr-4 text-[13px] font-semibold text-[#070709] transition hover:bg-white"
          >
            <span>Booking Sekarang</span>
            {selectedFrameCount > 0 ? (
              <span
                id="swf-booking-count"
                className="grid h-5 w-5 place-items-center rounded-full bg-[#070709] text-[10px] font-bold text-[#F4F4F5]"
                aria-label={`${selectedFrameCount} frame dipilih`}
              >
                {selectedFrameCount}
              </span>
            ) : (
              <span
                id="swf-booking-count"
                className="inline-flex items-center justify-center"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            )}
          </a>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={onOpenQrModal}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0C0C10]/80 text-zinc-200 backdrop-blur-md sm:w-auto sm:gap-1.5 sm:px-3 sm:text-xs sm:font-medium"
            aria-label="Unduh Foto Event"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Unduh Foto</span>
          </button>
          <a
            id="swf-booking-pill-mobile"
            href="#kalkulator"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F4F4F5] px-3 text-xs font-semibold text-[#070709]"
          >
            <span>Booking</span>
            {selectedFrameCount > 0 ? (
              <span
                id="swf-booking-count-mobile"
                className="grid h-4 w-4 place-items-center rounded-full bg-[#070709] text-[9px] font-bold text-[#F4F4F5]"
                aria-label={`${selectedFrameCount} frame dipilih`}
              >
                {selectedFrameCount}
              </span>
            ) : (
              <span
                id="swf-booking-count-mobile"
                className="inline-flex items-center justify-center"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            )}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0C0C10]/80 text-zinc-100 backdrop-blur-md"
            aria-label={mobileOpen ? "Tutup Menu" : "Buka Menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer + tap-outside backdrop */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 top-[56px] -z-10 bg-black/55 backdrop-blur-xs lg:hidden"
          />
          <div className="mx-4 mt-3 overflow-hidden rounded-2xl border border-white/15 bg-[#0C0C10]/95 p-4 shadow-2xl backdrop-blur-2xl lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Navigasi Mobile">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.06] hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-white/10 pt-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenQrModal();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-100"
              >
                <QrCode className="h-4 w-4" />
                Unduh Foto Event
              </button>
              <a
                href="#kalkulator"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F4F4F5] px-4 py-2.5 text-sm font-semibold text-[#070709]"
              >
                Booking Sekarang
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
