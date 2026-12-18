import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import AdminGuidelinePanel from "@/components/admin/AdminGuidelinePanel";

export const metadata: Metadata = {
  title: "Dokumen Guideline — Snap With Friends",
  description:
    "Panduan lengkap operasional Galeri Cloud, pengelola konten Landing Page, dan Aplikasi Photobooth Desktop Snap With Friends.",
};

export default function PublicGuidelinePage() {
  return (
    <div className="min-h-screen bg-[#070709] text-[#F4F4F5] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070709]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="relative h-8 w-24">
                <Image
                  src="/images/logo/logo-swf-no-bg.png"
                  alt="Snap With Friends"
                  fill
                  className="object-contain object-left brightness-0 invert"
                  sizes="96px"
                />
              </div>
            </Link>
            <span className="h-4 w-px bg-white/15" aria-hidden="true" />
            <span className="text-xs font-medium text-zinc-400">
              Dokumen Guideline
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <AdminGuidelinePanel />
      </main>
    </div>
  );
}
