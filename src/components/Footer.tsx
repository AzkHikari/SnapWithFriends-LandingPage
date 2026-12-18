"use client";

import Image from "next/image";
import { Instagram, MessageCircle, QrCode, ArrowUpRight } from "lucide-react";
import {
  SWF_CONTACT,
  WHATSAPP_DEFAULT_GREETING,
  buildWhatsappChatUrl,
  type SwfContactConfig,
} from "@/config/swf-data";

interface FooterProps {
  onOpenQrModal: () => void;
  contact?: SwfContactConfig;
  whatsappGreeting?: string;
}

export default function Footer({
  onOpenQrModal,
  contact = SWF_CONTACT,
  whatsappGreeting = WHATSAPP_DEFAULT_GREETING,
}: FooterProps) {
  return (
    <footer className="relative border-t border-white/10 bg-[#050507] pt-12 pb-24 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="relative h-10 w-[140px]">
              <Image
                src="/images/logo/logo-swf-with-text-no-bg.png"
                alt="Snap With Friends Logo"
                fill
                sizes="140px"
                className="object-contain object-left"
              />
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              Photobooth untuk wedding, corporate, ulang tahun, dan pensi. Cetak
              cepat kualitas studio, custom frame, dan Instant QR Softcopy &amp;
              GIF langsung ke HP tamu.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-500">
              Navigasi
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
              <li>
                <a href="#frame" className="transition hover:text-white">
                  Koleksi Frame
                </a>
              </li>
              <li>
                <a href="#pricelist" className="transition hover:text-white">
                  Paket &amp; Harga
                </a>
              </li>
              <li>
                <a href="#galeri" className="transition hover:text-white">
                  Galeri
                </a>
              </li>
              <li>
                <a href="#faq" className="transition hover:text-white">
                  FAQ Teknis
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & QR Column */}
          <div className="md:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-500">
              Kontak &amp; Galeri Tamu
            </p>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <a
                href={buildWhatsappChatUrl(whatsappGreeting, contact.whatsappUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-zinc-200 transition hover:text-white"
              >
                <MessageCircle className="h-4 w-4 text-zinc-400" />
                <span>WhatsApp: {contact.whatsappDisplay}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
              </a>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-zinc-200 transition hover:text-white"
              >
                <Instagram className="h-4 w-4 text-zinc-400" />
                <span>Instagram: {contact.instagramHandle}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
              </a>
              <button
                type="button"
                onClick={onOpenQrModal}
                className="mt-1 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white"
              >
                <QrCode className="h-3.5 w-3.5" />
                Unduh Foto Event
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {contact.brandName}. All rights
            reserved.
          </p>
          <p>{contact.serviceArea}</p>
        </div>
      </div>
    </footer>
  );
}
