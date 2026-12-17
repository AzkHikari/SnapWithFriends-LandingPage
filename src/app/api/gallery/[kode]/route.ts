import { NextResponse } from "next/server";
import {
  getGuestGallerySession,
  normalizeSessionCode,
} from "@/lib/gallery-sessions";

export async function GET(
  _req: Request,
  context: { params: Promise<{ kode: string }> }
) {
  const { kode } = await context.params;
  const normalized = normalizeSessionCode(kode || "");

  if (!normalized) {
    return NextResponse.json(
      { error: "Kode sesi tidak valid." },
      { status: 400 }
    );
  }

  const session = await getGuestGallerySession(normalized);
  if (!session) {
    return NextResponse.json(
      {
        error: "Kode sesi tidak ditemukan.",
        code: normalized,
      },
      { status: 404 }
    );
  }

  return NextResponse.json(session, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
