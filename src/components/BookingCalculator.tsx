"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Calendar,
  MapPin,
  MessageCircle,
  Sparkles,
  X,
  Info,
} from "lucide-react";
import {
  EVENT_TYPES,
  PACKAGES,
  ADDONS,
  SWF_CONTACT,
  formatRupiah,
  buildWhatsappBookingUrl,
  type AddonOption,
  type FrameShowcaseItem,
  type PackageOption,
  type SwfContactConfig,
} from "@/config/swf-data";

interface BookingCalculatorProps {
  eventTypes?: string[];
  packages?: PackageOption[];
  addons?: AddonOption[];
  contact?: SwfContactConfig;
  selectedFrame: FrameShowcaseItem | null;
  onClearFrame: () => void;
}

export default function BookingCalculator({
  eventTypes = [...EVENT_TYPES],
  packages = PACKAGES,
  addons = ADDONS,
  contact = SWF_CONTACT,
  selectedFrame,
  onClearFrame,
}: BookingCalculatorProps) {
  const safeEventTypes = eventTypes.length > 0 ? eventTypes : [...EVENT_TYPES];
  const safePackages = packages.length > 0 ? packages : PACKAGES;
  const featuredPackage =
    safePackages.find((p) => p.badge) ?? safePackages[2] ?? safePackages[0];

  const [eventType, setEventType] = useState<string>(safeEventTypes[0]);
  const [packageId, setPackageId] = useState<string>(featuredPackage.id);
  const [dateAndLocation, setDateAndLocation] = useState<string>("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  const selectedPackage = useMemo(
    () =>
      safePackages.find((p) => p.id === packageId) ?? featuredPackage,
    [safePackages, packageId, featuredPackage]
  );

  const selectedAddons = useMemo(
    () => addons.filter((a) => selectedAddonIds.includes(a.id)),
    [addons, selectedAddonIds]
  );

  const addonsTotal = useMemo(
    () => selectedAddons.reduce((sum, a) => sum + a.price, 0),
    [selectedAddons]
  );

  const isCustom = selectedPackage.price === null;
  const grandTotal = isCustom ? null : (selectedPackage.price ?? 0) + addonsTotal;

  const totalDisplay =
    grandTotal !== null
      ? formatRupiah(grandTotal)
      : addonsTotal > 0
      ? `Custom + ${formatRupiah(addonsTotal)} (Add-on)`
      : "Fleksibel (Custom)";

  const whatsappUrl = useMemo(
    () =>
      buildWhatsappBookingUrl({
        eventType,
        packageLabel: selectedPackage.duration,
        addons: selectedAddons.map((a) => a.label),
        dateAndLocation,
        totalText: totalDisplay,
        selectedFrame: selectedFrame
          ? `${selectedFrame.first} ${selectedFrame.second} (${selectedFrame.number})`
          : undefined,
        whatsappUrl: contact.whatsappUrl,
      }),
    [
      eventType,
      selectedPackage,
      selectedAddons,
      dateAndLocation,
      totalDisplay,
      selectedFrame,
      contact.whatsappUrl,
    ]
  );

  function toggleAddon(id: string) {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  return (
    <section
      id="pricelist"
      className="relative py-14 sm:py-24"
      aria-labelledby="pricelist-heading"
    >
      {/* Ambient soft silver backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[480px] -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(244,244,245,0.08)_0%,transparent_68%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2
              id="pricelist-heading"
              className="font-serif text-3xl font-normal tracking-tight text-white sm:text-5xl"
            >
              Simulasi harga <span className="italic text-zinc-300">transparan</span>{" "}
              dalam 30 detik.
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Paket favorit kami{" "}
            <span className="font-medium text-white">
              {featuredPackage.label}
              {featuredPackage.price !== null
                ? ` · ${formatRupiah(featuredPackage.price)}`
                : ""}{" "}
              ({featuredPackage.strips})
            </span>
            , dan tetap fleksibel menyesuaikan skala acaramu.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Form Column */}
          <div className="space-y-5 rounded-2xl border border-white/12 bg-[#0C0C10]/90 p-4 sm:space-y-6 sm:rounded-3xl sm:p-8 lg:col-span-7">
            {/* Step 1: Jenis Acara */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                1. Jenis Acara
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {safeEventTypes.map((type) => {
                  const active = eventType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setEventType(type)}
                      className={`rounded-xl border px-3 py-3 text-center text-xs font-medium transition sm:text-[13px] ${
                        active
                          ? "border-white bg-[#F4F4F5] text-[#070709] shadow-[0_0_24px_rgba(244,244,245,0.22)]"
                          : "border-white/12 bg-white/[0.03] text-zinc-300 hover:border-white/30 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Durasi Layanan */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                2. Durasi Layanan
              </label>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {safePackages.map((pkg) => {
                  const active = packageId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setPackageId(pkg.id)}
                      className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-white/60 bg-white/[0.09] shadow-[0_0_32px_-8px_rgba(244,244,245,0.28)]"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="font-serif text-xl text-white">
                          {pkg.label}
                        </span>
                        {pkg.badge && (
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#070709]">
                            {pkg.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-semibold text-zinc-100">
                        {pkg.price !== null
                          ? formatRupiah(pkg.price)
                          : "Fleksibel · Diskusi"}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {pkg.strips}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Add-ons */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                3. Add-on Opsional
              </label>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {addons.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        checked
                          ? "border-white/45 bg-white/[0.08]"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          checked
                            ? "border-white bg-white text-[#070709]"
                            : "border-white/25 bg-transparent"
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">
                          {addon.label}
                        </p>
                        <p className="text-xs text-zinc-400">
                          +{formatRupiah(addon.price)} · {addon.note}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Tanggal & Lokasi (Opsional) */}
            <div>
              <label
                htmlFor="event-date-location"
                className="block text-xs font-medium uppercase tracking-[0.2em] text-zinc-400"
              >
                4. Tanggal &amp; Lokasi Acara (Opsional)
              </label>
              <div className="relative mt-2.5">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="event-date-location"
                  type="text"
                  value={dateAndLocation}
                  onChange={(e) => setDateAndLocation(e.target.value)}
                  placeholder="Contoh: 24 Jan 2027, Kemang Jakarta Selatan"
                  className="w-full rounded-xl border border-white/15 bg-white/[0.03] py-3 pl-10 pr-4 text-base text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/15 sm:text-sm"
                />
              </div>
            </div>

            {/* Selected Frame Reference Pill (if chosen from Puffle Dolly Showcase) */}
            {selectedFrame && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-white/[0.05] px-4 py-3 text-xs">
                <div className="flex items-center gap-2 text-zinc-200">
                  <Sparkles className="h-4 w-4 text-white" />
                  <span>
                    Referensi Frame:{" "}
                    <strong className="text-white">
                      {selectedFrame.first} {selectedFrame.second}
                    </strong>{" "}
                    ({selectedFrame.number})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClearFrame}
                  aria-label="Hapus referensi frame"
                  className="text-zinc-400 transition hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right Summary / Real-Time Output Column */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/20 bg-[#0E0E13] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:rounded-3xl sm:p-8 lg:sticky lg:top-24">
              {/* Top silver backlit glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 right-0 h-52 w-52 rounded-full bg-white/14 blur-3xl"
              />

              <div className="relative">
                <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-zinc-400">
                  Ringkasan Estimasi Real-Time
                </p>

                {/* Animated Total Display */}
                <div className="mt-3.5 min-h-[48px] sm:mt-4 sm:min-h-[60px]">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={totalDisplay}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="break-words font-serif text-3xl font-normal tracking-tight text-white sm:text-5xl"
                    >
                      {totalDisplay}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-zinc-400">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                  Harga estimasi, belum termasuk akomodasi luar area jika ada.
                </p>

                {/* Breakdown List */}
                <div className="mt-6 space-y-2.5 border-y border-white/10 py-5 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-400">Jenis Acara</span>
                    <span className="font-medium text-white">{eventType}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-400">Paket</span>
                    <span className="text-right font-medium text-white">
                      {selectedPackage.duration}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-400">Add-on</span>
                    <span className="text-right font-medium text-zinc-200">
                      {selectedAddons.length > 0
                        ? selectedAddons.map((a) => a.label).join(", ")
                        : "Tidak ada"}
                    </span>
                  </div>
                  {dateAndLocation.trim() && (
                    <div className="flex justify-between gap-4">
                      <span className="flex items-center gap-1 text-zinc-400">
                        <MapPin className="h-3.5 w-3.5" />
                        Jadwal/Lokasi
                      </span>
                      <span className="text-right font-medium text-zinc-200">
                        {dateAndLocation}
                      </span>
                    </div>
                  )}
                </div>

                {/* Package Inclusions */}
                <div className="mt-5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                    Sudah Termasuk
                  </p>
                  <ul className="mt-3 space-y-2">
                    {selectedPackage.inclusions.map((inc) => (
                      <li
                        key={inc}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Primary WhatsApp Conversion CTA */}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="silver-halo mt-7 flex w-full items-center justify-center gap-2.5 rounded-full bg-[#F4F4F5] px-6 py-4 text-sm font-semibold text-[#070709] transition hover:scale-[1.01] hover:bg-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  Booking via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
