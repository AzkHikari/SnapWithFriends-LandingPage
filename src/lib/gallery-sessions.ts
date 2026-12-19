import { list } from "@vercel/blob";

/**
 * Guest QR Gallery Session Data Contract & Resolver.
 *
 * Integration Guide for SWF Booth App:
 * Set `GALLERY_API_BASE_URL` in `.env.local` (e.g. `https://api.snapwithfriend.com`)
 * so `/g/[kode]` and `/api/gallery/[kode]` automatically fetch live sessions from:
 *   GET {GALLERY_API_BASE_URL}/sessions/{kode}
 *
 * When `GALLERY_API_BASE_URL` is unset, curated demo sessions (SWF-13276, SWF-13911)
 * are served from local assets for local testing & presentation.
 */

export interface GalleryPhotoAsset {
  id: string;
  url: string;
  filename: string;
  label?: string;
}

export type SessionMode = "self-service" | "event" | "special-event";

export interface GuestGallerySession {
  code: string;
  eventName: string;
  eventDate: string;
  sessionMode?: SessionMode;
  venue?: string;
  expiresAt?: string;
  createdAtIso?: string;
  expiresAtIso?: string;
  isExpired?: boolean;
  source: "live" | "demo";
  printStrip: GalleryPhotoAsset;
  gif?: GalleryPhotoAsset | null;
  rawPhotos: GalleryPhotoAsset[];
}

export const DEFAULT_RETENTION_DAYS = 7;

const ID_DAYS = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;

const ID_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export function getGalleryRetentionDays(): number {
  const parsed = Number.parseInt(process.env.GALLERY_RETENTION_DAYS ?? "", 10);
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 90
    ? parsed
    : DEFAULT_RETENTION_DAYS;
}

/** Deterministic Indonesian WIB (UTC+7) deadline string: "Jumat, 25 Desember 2026, 01.25 WIB" */
export function formatIndonesianDeadlineWib(dateInput: Date | string): string {
  const base = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(base.getTime())) return "";
  const wib = new Date(base.getTime() + 7 * 60 * 60 * 1000);
  const dayName = ID_DAYS[wib.getUTCDay()];
  const day = wib.getUTCDate();
  const monthName = ID_MONTHS[wib.getUTCMonth()];
  const year = wib.getUTCFullYear();
  const hh = String(wib.getUTCHours()).padStart(2, "0");
  const mm = String(wib.getUTCMinutes()).padStart(2, "0");
  return `${dayName}, ${day} ${monthName} ${year}, ${hh}.${mm} WIB`;
}

export function buildExpiryMetadata(createdAt: Date = new Date()): {
  createdAtIso: string;
  expiresAtIso: string;
  expiresAt: string;
} {
  const retentionDays = getGalleryRetentionDays();
  const expiresDate = new Date(
    createdAt.getTime() + retentionDays * 24 * 60 * 60 * 1000
  );
  const expiresAtIso = expiresDate.toISOString();
  return {
    createdAtIso: createdAt.toISOString(),
    expiresAtIso,
    expiresAt: `Tersedia hingga ${formatIndonesianDeadlineWib(expiresDate)}`,
  };
}

export const DEMO_SESSION_CODES = ["SWF-13276", "SWF-13911"] as const;

const DEMO_SESSIONS: Record<string, GuestGallerySession> = {
  "SWF-13276": {
    code: "SWF-13276",
    eventName: "ACRA Night & Campus Festival",
    eventDate: "5 September 2026",
    venue: "Jakarta",
    expiresAt: "Tersedia 30 hari",
    source: "demo",
    printStrip: {
      id: "strip-13276",
      url: "/images/strips/photorex_13276_20260905-200203.jpg",
      filename: "SWF-13276-photo-strip.jpg",
      label: "Photo Strip · 2×6",
    },
    gif: null,
    rawPhotos: [
      {
        id: "raw-13276-1",
        url: "/images/raw/raw_13276_image1_20260905-200203.jpg",
        filename: "SWF-13276-studio-01.jpg",
        label: "Pose 01",
      },
      {
        id: "raw-13276-2",
        url: "/images/raw/raw_13333_image3_20260905-202908.jpg",
        filename: "SWF-13276-studio-02.jpg",
        label: "Pose 02",
      },
      {
        id: "raw-13276-3",
        url: "/images/raw/raw_13393_image5_20260905-224825.jpg",
        filename: "SWF-13276-studio-03.jpg",
        label: "Pose 03",
      },
    ],
  },
  "SWF-13911": {
    code: "SWF-13911",
    eventName: "Evening Gala & Inauguration",
    eventDate: "11 September 2026",
    venue: "Jakarta Selatan",
    expiresAt: "Tersedia 30 hari",
    source: "demo",
    printStrip: {
      id: "strip-13911",
      url: "/images/strips/photorex_13911_20260911-182613.jpg",
      filename: "SWF-13911-photo-strip.jpg",
      label: "Photo Strip · 2×6",
    },
    gif: null,
    rawPhotos: [
      {
        id: "raw-13911-1",
        url: "/images/raw/raw_13944_image4_20260911-220024.jpg",
        filename: "SWF-13911-studio-01.jpg",
        label: "Pose 01",
      },
      {
        id: "raw-13911-2",
        url: "/images/raw/raw_13276_image1_20260905-200203.jpg",
        filename: "SWF-13911-studio-02.jpg",
        label: "Pose 02",
      },
      {
        id: "raw-13911-3",
        url: "/images/raw/raw_13393_image5_20260905-224825.jpg",
        filename: "SWF-13911-studio-03.jpg",
        label: "Pose 03",
      },
    ],
  },
};

export function normalizeSessionCode(raw: string): string {
  return decodeURIComponent(raw)
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .toUpperCase();
}

export async function getGuestGallerySession(
  rawCode: string
): Promise<GuestGallerySession | null> {
  const code = normalizeSessionCode(rawCode);
  if (!code) return null;

  // 1. Live Booth Backend Integration (when friend's booth backend is configured)
  const upstreamBase = process.env.GALLERY_API_BASE_URL?.trim().replace(
    /\/+$/,
    ""
  );
  if (upstreamBase) {
    try {
      const headers: HeadersInit = { Accept: "application/json" };
      if (process.env.GALLERY_API_KEY) {
        headers["Authorization"] = `Bearer ${process.env.GALLERY_API_KEY}`;
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(
        `${upstreamBase}/sessions/${encodeURIComponent(code)}`,
        {
          headers,
          cache: "no-store",
          signal: controller.signal,
        }
      );
      clearTimeout(timeout);

      if (res.ok) {
        const data = (await res.json()) as Partial<GuestGallerySession>;
        if (data && data.printStrip?.url) {
          return {
            code: data.code || code,
            eventName: data.eventName || "Snap With Friends Event",
            eventDate: data.eventDate || "",
            venue: data.venue,
            expiresAt: data.expiresAt,
            source: "live",
            printStrip: {
              id: data.printStrip.id || `strip-${code}`,
              url: data.printStrip.url,
              filename: data.printStrip.filename || `${code}-photo-strip.jpg`,
              label: data.printStrip.label || "Photo Strip",
            },
            gif: data.gif ?? null,
            rawPhotos: Array.isArray(data.rawPhotos) ? data.rawPhotos : [],
          };
        }
      }
      if (res.status === 404) return null;
    } catch {
      // Fall through to Blob / demo lookup if local dev / upstream unreachable
    }
  }

  // 2. Vercel Blob Storage Lookup (built-in production storage on Vercel)
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const targetPath = `sessions/${code}/meta.json`;
      const { blobs } = await list({
        prefix: targetPath,
        limit: 1,
      });
      const metaBlob = blobs.find((b) => b.pathname === targetPath);
      if (metaBlob?.url) {
        const res = await fetch(metaBlob.url, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as Partial<GuestGallerySession>;
          if (data && data.printStrip?.url) {
            // Backfill 7-day expiry from blob upload timestamp for sessions uploaded before expiresAtIso existed
            const uploadedBase = metaBlob.uploadedAt
              ? new Date(metaBlob.uploadedAt)
              : new Date();
            const fallbackExpiry = buildExpiryMetadata(uploadedBase);
            const resolvedExpiresIso =
              data.expiresAtIso || fallbackExpiry.expiresAtIso;
            const resolvedExpiresLabel = `Tersedia hingga ${formatIndonesianDeadlineWib(
              resolvedExpiresIso
            )}`;
            const isExpired = Date.now() > Date.parse(resolvedExpiresIso);

            return {
              code: data.code || code,
              eventName: data.eventName || "Snap With Friends",
              eventDate: data.eventDate || "",
              venue: data.venue,
              expiresAt: resolvedExpiresLabel,
              createdAtIso: data.createdAtIso || fallbackExpiry.createdAtIso,
              expiresAtIso: resolvedExpiresIso,
              isExpired,
              source: "live",
              printStrip: {
                id: data.printStrip.id || `strip-${code}`,
                url: data.printStrip.url,
                filename: data.printStrip.filename || `${code}-photo-strip.jpg`,
                label: data.printStrip.label || "Photo Strip",
              },
              gif: data.gif ?? null,
              rawPhotos: Array.isArray(data.rawPhotos) ? data.rawPhotos : [],
            };
          }
        }
      }
    } catch {
      // Fall through to demo lookup if Blob is temporarily unavailable
    }
  }

  // 3. Local Demo Sessions (also supports short alias "DEMO" or numeric "13276")
  if (code === "DEMO" || code === "13276") {
    return DEMO_SESSIONS["SWF-13276"];
  }
  if (code === "13911") {
    return DEMO_SESSIONS["SWF-13911"];
  }

  return DEMO_SESSIONS[code] ?? null;
}
