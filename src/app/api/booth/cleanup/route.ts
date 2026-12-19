import {
  deleteStorageObjects,
  getUnconfiguredStorageMessage,
  isCloudStorageConfigured,
  listStorageObjects,
  readStorageJson,
} from "@/lib/object-storage";
import { NextResponse } from "next/server";
import { getGalleryRetentionDays } from "@/lib/gallery-sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const apiKey = process.env.GALLERY_API_KEY?.trim();

  // If neither secret is configured, allow Vercel Cron / manual trigger
  if (!cronSecret && !apiKey) return true;

  const auth = request.headers.get("authorization")?.trim() ?? "";
  const bearer = auth.toLowerCase().startsWith("bearer ")
    ? auth.slice(7).trim()
    : "";
  const boothKey = request.headers.get("x-booth-api-key")?.trim() ?? "";

  if (cronSecret && bearer === cronSecret) return true;
  if (apiKey && (bearer === apiKey || boothKey === apiKey)) return true;

  // Vercel Cron requests include the `x-vercel-cron` header when CRON_SECRET is unset
  if (!cronSecret && request.headers.get("x-vercel-cron")) return true;

  return false;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCloudStorageConfigured()) {
    return NextResponse.json(
      { ok: false, error: getUnconfiguredStorageMessage() },
      { status: 500 }
    );
  }

  const retentionMs = getGalleryRetentionDays() * 24 * 60 * 60 * 1000;
  const nowMs = Date.now();

  // Paginate all blobs under sessions/
  const sessionsMap = new Map<
    string,
    { urls: string[]; metaUrl?: string; latestUploadedMs: number }
  >();

  let cursor: string | undefined;
  do {
    const page = await listStorageObjects({
      prefix: "sessions/",
      limit: 500,
      cursor,
    });

    for (const blob of page.blobs) {
      const parts = blob.pathname.split("/");
      if (parts.length < 3) continue;
      const code = parts[1];
      const filename = parts[2];

      let entry = sessionsMap.get(code);
      if (!entry) {
        entry = { urls: [], latestUploadedMs: 0 };
        sessionsMap.set(code, entry);
      }

      entry.urls.push(blob.url);
      const uploadedMs = blob.uploadedAt ? new Date(blob.uploadedAt).getTime() : 0;
      if (uploadedMs > entry.latestUploadedMs) {
        entry.latestUploadedMs = uploadedMs;
      }
      if (filename === "meta.json") {
        entry.metaUrl = blob.url;
      }
    }

    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const deletedSessions: string[] = [];
  const urlsToDelete: string[] = [];

  for (const [code, entry] of sessionsMap.entries()) {
    let expiresAtMs = entry.latestUploadedMs + retentionMs;

    if (entry.metaUrl) {
      try {
        const loaded = await readStorageJson<{ expiresAtIso?: string }>(
          `sessions/${code}/meta.json`
        );
        if (loaded?.data?.expiresAtIso) {
          const parsed = Date.parse(loaded.data.expiresAtIso);
          if (!Number.isNaN(parsed)) {
            expiresAtMs = parsed;
          }
        }
      } catch {
        // Fallback to uploadedAt + retentionMs
      }
    }

    if (nowMs > expiresAtMs) {
      deletedSessions.push(code);
      urlsToDelete.push(...entry.urls);
    }
  }

  // Delete expired objects in batches of 100
  for (let i = 0; i < urlsToDelete.length; i += 100) {
    const chunk = urlsToDelete.slice(i, i + 100);
    await deleteStorageObjects(chunk);
  }

  return NextResponse.json({
    ok: true,
    retentionDays: getGalleryRetentionDays(),
    checkedSessions: sessionsMap.size,
    deletedSessionsCount: deletedSessions.length,
    deletedSessions,
    deletedFilesCount: urlsToDelete.length,
  });
}
