import { NextResponse } from "next/server";
import { isAdminSessionActive } from "@/lib/admin-auth";
import {
  getUnconfiguredStorageMessage,
  isCloudStorageConfigured,
} from "@/lib/object-storage";
import {
  deleteCloudSessionsByCodes,
  listAllCloudSessions,
} from "@/lib/admin-blob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCloudStorageConfigured()) {
    return NextResponse.json(
      { error: getUnconfiguredStorageMessage() },
      { status: 500 }
    );
  }

  const overview = await listAllCloudSessions();
  return NextResponse.json(overview);
}

export async function DELETE(request: Request) {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { codes?: string[] };
    const codes = Array.isArray(body.codes) ? body.codes : [];
    const result = await deleteCloudSessionsByCodes(codes);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus sesi." }, { status: 400 });
  }
}
