import type { Metadata } from "next";
import {
  getGuestGallerySession,
  normalizeSessionCode,
} from "@/lib/gallery-sessions";
import GuestGalleryClient from "@/components/GuestGalleryClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ kode: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { kode } = await params;
  const cleanCode = normalizeSessionCode(kode || "");
  const session = await getGuestGallerySession(cleanCode);

  if (!session) {
    return {
      title: `Sesi ${cleanCode || ""} — Snap With Friends`,
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${session.eventName} (${session.code}) — Unduh Foto Snap With Friends`,
    description: `Unduh photo strip dan foto studio resolusi tinggi untuk sesi ${session.code}.`,
    robots: { index: false, follow: false },
  };
}

export default async function GuestGalleryPage({ params }: PageProps) {
  const { kode } = await params;
  const cleanCode = normalizeSessionCode(kode || "");
  const session = await getGuestGallerySession(cleanCode);

  return <GuestGalleryClient requestedCode={cleanCode} session={session} />;
}
