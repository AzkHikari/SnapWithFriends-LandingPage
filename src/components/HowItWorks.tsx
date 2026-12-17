"use client";

import { motion } from "framer-motion";
import { CalendarCheck2, Palette, Wrench, QrCode } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: CalendarCheck2,
    title: "Pilih Paket & Cek Tanggal",
    desc: "Simulasikan durasi & add-on di kalkulator, lalu konfirmasi ketersediaan tanggal via WhatsApp admin SWF.",
  },
  {
    step: "02",
    icon: Palette,
    title: "Konsultasi & Custom Frame",
    desc: "Kirim tema warna, logo, atau referensi desainmu. Tim SWF buatkan preview frame hingga kamu cocok.",
  },
  {
    step: "03",
    icon: Wrench,
    title: "Tim SWF Setup di Venue",
    desc: "Operator kami datang 1 jam sebelum acara dimulai untuk instalasi booth, kamera, dan studio lighting.",
  },
  {
    step: "04",
    icon: QrCode,
    title: "Tamu Foto, Cetak & Scan QR",
    desc: "Tamu berpose seru, ambil cetakan photo strip detik itu juga, lalu scan QR untuk softcopy & GIF di HP.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="alur"
      className="relative py-14 sm:py-24"
      aria-labelledby="alur-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-left sm:text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-400">
            Alur Pemesanan · How It Works
          </p>
          <h2
            id="alur-heading"
            className="mt-2.5 font-serif text-3xl font-normal tracking-tight text-white sm:mt-3 sm:text-5xl"
          >
            Empat langkah <span className="italic text-zinc-300">tanpa ribet</span>{" "}
            sampai hari-H.
          </h2>
        </div>

        <div className="relative mt-9 grid grid-cols-1 gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {/* Desktop connecting hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] right-[12%] top-11 hidden h-px bg-gradient-to-r from-transparent via-white/20 to-transparent lg:block"
          />

          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="relative rounded-2xl border border-white/10 bg-[#0C0C10]/85 p-6 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#121218] text-white shadow-[0_0_24px_rgba(244,244,245,0.16)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-xs tracking-[0.22em] text-zinc-500">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-6 font-serif text-xl font-normal text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
