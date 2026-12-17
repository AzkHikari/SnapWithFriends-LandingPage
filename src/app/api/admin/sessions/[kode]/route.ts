import { NextResponse } from "next/server";
import { isAdminSessionActive } from "@/lib/admin-auth";
import {
  deleteCloudSessionsByCodes,
  extendCloudSessionExpiry,
} from "@/lib/admin-blob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ kode: string }> }
) {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { kode } = await context.params;
  const result = await deleteCloudSessionsByCodes([kode]);
  return NextResponse.json({ ok: true, ...result });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ kode: string }> }
) {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { kode } = await context.params;
  let extraDays = 7;
  try {
    const body = (await request.json()) as { days?: number };
    if (typeof body.days === "number" && body.days >= 1 && body.days <= 90) {
      extraDays = Math.round(body.days);
    }
  } catch {
    // Use default 7 days
  }

  const result = await extendCloudSessionExpiry(kode, extraDays);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Sesi tidak ditemukan di cloud." },
      { status: 404 }
    );
  }
  return NextResponse.json(result);
}
