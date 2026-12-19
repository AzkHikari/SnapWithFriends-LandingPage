import { del, list, put } from "@vercel/blob";
import {
  formatIndonesianDeadlineWib,
  getGalleryRetentionDays,
  normalizeSessionCode,
  type GuestGallerySession,
  type SessionMode,
} from "./gallery-sessions";

export interface AdminSessionSummary {
  code: string;
  eventName: string;
  eventDate: string;
  sessionMode?: SessionMode | null;
  venue: string;
  stripUrl: string | null;
  rawCount: number;
  fileCount: number;
  totalBytes: number;
  createdAtIso: string;
  expiresAtIso: string;
  expiresAtLabel: string;
  isExpired: boolean;
}

export interface AdminGalleryOverview {
  sessions: AdminSessionSummary[];
  stats: {
    totalSessions: number;
    activeSessions: number;
    expiredSessions: number;
    totalFiles: number;
    totalBytes: number;
    quotaBytes: number;
    retentionDays: number;
  };
}

const HOBBY_QUOTA_BYTES = 1024 * 1024 * 1024; // 1 GB

export async function listAllCloudSessions(): Promise<AdminGalleryOverview> {
  const retentionDays = getGalleryRetentionDays();
  const retentionMs = retentionDays * 24 * 60 * 60 * 1000;
  const nowMs = Date.now();

  const grouped = new Map<
    string,
    {
      urls: string[];
      metaUrl?: string;
      stripUrl?: string;
      fileCount: number;
      rawFileCount: number;
      totalBytes: number;
      latestUploadedMs: number;
    }
  >();

  let cursor: string | undefined;
  do {
    const page = await list({
      prefix: "sessions/",
      limit: 500,
      cursor,
    });

    for (const blob of page.blobs) {
      const parts = blob.pathname.split("/");
      if (parts.length < 3) continue;
      const code = parts[1];
      const filename = parts[2].toLowerCase();

      let entry = grouped.get(code);
      if (!entry) {
        entry = {
          urls: [],
          fileCount: 0,
          rawFileCount: 0,
          totalBytes: 0,
          latestUploadedMs: 0,
        };
        grouped.set(code, entry);
      }

      entry.urls.push(blob.url);
      entry.fileCount += 1;
      entry.totalBytes += blob.size ?? 0;

      const uploadedMs = blob.uploadedAt
        ? new Date(blob.uploadedAt).getTime()
        : nowMs;
      if (uploadedMs > entry.latestUploadedMs) {
        entry.latestUploadedMs = uploadedMs;
      }

      if (filename === "meta.json") {
        entry.metaUrl = blob.url;
      } else if (filename === "strip.jpg") {
        entry.stripUrl = blob.url;
      } else if (filename.startsWith("pose-")) {
        entry.rawFileCount += 1;
      }
    }

    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const entries = Array.from(grouped.entries());
  const sessions: AdminSessionSummary[] = [];

  // Fetch meta.json in small parallel batches of 10
  for (let i = 0; i < entries.length; i += 10) {
    const batch = entries.slice(i, i + 10);
    const resolved = await Promise.all(
      batch.map(async ([code, entry]): Promise<AdminSessionSummary> => {
        let meta: Partial<GuestGallerySession> | null = null;
        if (entry.metaUrl) {
          try {
            const res = await fetch(entry.metaUrl, { cache: "no-store" });
            if (res.ok) {
              meta = (await res.json()) as Partial<GuestGallerySession>;
            }
          } catch {
            meta = null;
          }
        }

        const fallbackCreatedIso = new Date(
          entry.latestUploadedMs || nowMs
        ).toISOString();
        const createdAtIso = meta?.createdAtIso || fallbackCreatedIso;
        const expiresAtIso =
          meta?.expiresAtIso ||
          new Date(
            (entry.latestUploadedMs || nowMs) + retentionMs
          ).toISOString();
        const expiresAtMs = Date.parse(expiresAtIso);
        const isExpired = Number.isFinite(expiresAtMs) && nowMs > expiresAtMs;

        return {
          code,
          eventName: meta?.eventName || "Snap With Friends",
          eventDate: meta?.eventDate || "",
          sessionMode: meta?.sessionMode ?? null,
          venue: meta?.venue || "",
          stripUrl: meta?.printStrip?.url || entry.stripUrl || null,
          rawCount: Array.isArray(meta?.rawPhotos)
            ? meta.rawPhotos.length
            : entry.rawFileCount,
          fileCount: entry.fileCount,
          totalBytes: entry.totalBytes,
          createdAtIso,
          expiresAtIso,
          expiresAtLabel: `Tersedia hingga ${formatIndonesianDeadlineWib(
            expiresAtIso
          )}`,
          isExpired,
        };
      })
    );
    sessions.push(...resolved);
  }

  sessions.sort(
    (a, b) => Date.parse(b.createdAtIso) - Date.parse(a.createdAtIso)
  );

  let activeSessions = 0;
  let expiredSessions = 0;
  let totalFiles = 0;
  let totalBytes = 0;

  for (const s of sessions) {
    if (s.isExpired) expiredSessions += 1;
    else activeSessions += 1;
    totalFiles += s.fileCount;
    totalBytes += s.totalBytes;
  }

  return {
    sessions,
    stats: {
      totalSessions: sessions.length,
      activeSessions,
      expiredSessions,
      totalFiles,
      totalBytes,
      quotaBytes: HOBBY_QUOTA_BYTES,
      retentionDays,
    },
  };
}

export async function deleteCloudSessionsByCodes(
  rawCodes: string[]
): Promise<{ deletedSessions: string[]; deletedFilesCount: number }> {
  const cleanCodes = Array.from(
    new Set(rawCodes.map(normalizeSessionCode).filter(Boolean))
  );
  if (cleanCodes.length === 0) {
    return { deletedSessions: [], deletedFilesCount: 0 };
  }

  const urlsToDelete: string[] = [];
  const deletedSessions: string[] = [];

  for (const code of cleanCodes) {
    const prefix = `sessions/${code}/`;
    const sessionUrls: string[] = [];
    let cursor: string | undefined;

    do {
      const page = await list({ prefix, limit: 200, cursor });
      for (const b of page.blobs) {
        sessionUrls.push(b.url);
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    if (sessionUrls.length > 0) {
      deletedSessions.push(code);
      urlsToDelete.push(...sessionUrls);
    }
  }

  for (let i = 0; i < urlsToDelete.length; i += 100) {
    await del(urlsToDelete.slice(i, i + 100));
  }

  return {
    deletedSessions,
    deletedFilesCount: urlsToDelete.length,
  };
}

export async function extendCloudSessionExpiry(
  rawCode: string,
  extraDays = 7
): Promise<{ ok: boolean; expiresAtIso?: string; expiresAtLabel?: string }> {
  const code = normalizeSessionCode(rawCode);
  if (!code) return { ok: false };

  const targetPath = `sessions/${code}/meta.json`;
  const { blobs } = await list({ prefix: targetPath, limit: 1 });
  const metaBlob = blobs.find((b) => b.pathname === targetPath);
  if (!metaBlob?.url) return { ok: false };

  const res = await fetch(metaBlob.url, { cache: "no-store" });
  if (!res.ok) return { ok: false };

  const data = (await res.json()) as Record<string, unknown>;
  const existingExpMs =
    typeof data.expiresAtIso === "string" ? Date.parse(data.expiresAtIso) : 0;
  const baseMs = Math.max(
    Date.now(),
    Number.isFinite(existingExpMs) ? existingExpMs : 0
  );
  const nextExpiryDate = new Date(
    baseMs + Math.max(1, extraDays) * 24 * 60 * 60 * 1000
  );
  const nextExpiresIso = nextExpiryDate.toISOString();
  const nextExpiresLabel = `Tersedia hingga ${formatIndonesianDeadlineWib(
    nextExpiryDate
  )}`;

  const updated = {
    ...data,
    expiresAt: nextExpiresLabel,
    expiresAtIso: nextExpiresIso,
  };

  await put(targetPath, JSON.stringify(updated), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json; charset=utf-8",
  });

  return {
    ok: true,
    expiresAtIso: nextExpiresIso,
    expiresAtLabel: nextExpiresLabel,
  };
}
