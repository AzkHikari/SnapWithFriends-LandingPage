import { NextResponse } from "next/server";
import { isAdminSessionActive } from "@/lib/admin-auth";
import {
  deleteCloudSessionsByCodes,
  listAllCloudSessions,
} from "@/lib/admin-blob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const overview = await listAllCloudSessions();
  const expiredCodes = overview.sessions
    .filter((s) => s.isExpired)
    .map((s) => s.code);

  const result = await deleteCloudSessionsByCodes(expiredCodes);
  return NextResponse.json({
    ok: true,
    deletedSessionsCount: result.deletedSessions.length,
    deletedFilesCount: result.deletedFilesCount,
  });
}
