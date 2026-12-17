import { NextResponse } from "next/server";
import { getGuestGallerySession } from "@/lib/gallery-sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ kode: string }> }
) {
  const { kode } = await context.params;
  const session = await getGuestGallerySession(kode);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json(session, { status: 200 });
}
