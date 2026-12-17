"use client";

import { motion } from "framer-motion";
import { QrCode, Printer, Palette } from "lucide-react";

const PILLARS = [
  {
    number: "01",
    icon: QrCode,
    title: "Instant QR Softcopy & GIF",
    subtitle: "Tanpa tunggu Google Drive berhari-hari",
    description:
      "Begitu foto dicetak, tamu langsung scan QR Code di layar booth untuk mengunduh file digital resolusi tinggi dan GIF/Boomerang detik itu juga ke HP mereka.",
  },
  {
    number: "02",
    icon: Printer,
    title: "Cetak Cepat & Kualitas Tajam",
    subtitle: "Mesin studio thermal-sublimation",
    description:
      "Cetakan kering seketika, anti luntur, warna natural dengan lighting studio profesional. Paket 4,5 jam sudah termasuk 300 photo strip siap bawa pulang.",
  },
  {
    number: "03",
    icon: Palette,
    title: "Custom Desain Frame",
    subtitle: "Wedding · Corporate · Ulang Tahun · Pensi",
    description:
      "Bebas request layout 2×6 photo strip, 4R grid, tipografi, maskot, hingga monogram acaramu. Tim desain SWF kirim preview dulu sebelum hari-H.",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="fitur"
      className="relative py-14 sm:py-24"
      aria-labelledby="fitur-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-400">
            Kenapa Snap With Friends
          </p>
          <h2
            id="fitur-heading"
            className="mt-2.5 font-serif text-3xl font-normal tracking-tight text-white sm:mt-3 sm:text-5xl"
          >
            Bukan sekadar booth—{" "}
            <span className="italic text-zinc-300">pengalaman studio</span> di
            tengah acaramu.
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-5 md:grid-cols-3">
          {PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: idx * 0.1 }}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0D0D11]/90 p-6 transition duration-300 hover:border-white/25 hover:bg-[#111117] sm:p-7"
              >
                {/* Soft top rim glow on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 left-1/2 h-36 w-56 -translate-x-1/2 rounded-full bg-white/12 opacity-0 blur-3xl transition duration-500 group-hover:opacity-100"
                />

                <div className="relative flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white transition group-hover:border-white/35 group-hover:shadow-[0_0_24px_rgba(244,244,245,0.22)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs tracking-widest text-zinc-500">
                    {item.number}
                  </span>
                </div>

                <h3 className="relative mt-6 font-serif text-2xl font-normal text-white">
                  {item.title}
                </h3>
                <p className="relative mt-1 text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">
                  {item.subtitle}
                </p>
                <p className="relative mt-4 text-sm leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
