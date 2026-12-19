import {
  getUnconfiguredStorageMessage,
  isCloudStorageConfigured,
  putStorageObject,
} from "@/lib/object-storage";
import { NextResponse } from "next/server";
import {
  buildExpiryMetadata,
  normalizeSessionCode,
  type GalleryPhotoAsset,
  type GuestGallerySession,
  type SessionMode,
} from "@/lib/gallery-sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function verifyBoothApiKey(request: Request): boolean {
  const expected = process.env.GALLERY_API_KEY?.trim();
  if (!expected) return true;

  const auth = request.headers.get("authorization")?.trim() ?? "";
  const bearer = auth.toLowerCase().startsWith("bearer ")
    ? auth.slice(7).trim()
    : "";
  const boothKey = request.headers.get("x-booth-api-key")?.trim() ?? "";

  return bearer === expected || boothKey === expected;
}

function isUploadBlob(value: unknown): value is Blob {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Blob).arrayBuffer === "function"
  );
}

export async function POST(request: Request) {
  if (!verifyBoothApiKey(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCloudStorageConfigured()) {
    return NextResponse.json(
      { error: getUnconfiguredStorageMessage() },
      { status: 500 }
    );
  }

  try {
    const form = await request.formData();
    const rawMeta = form.get("metadata");
    if (typeof rawMeta !== "string") {
      return NextResponse.json(
        { error: "Missing metadata JSON field" },
        { status: 400 }
      );
    }

    const parsed = JSON.parse(rawMeta) as {
      code?: string;
      eventName?: string;
      eventDate?: string;
      sessionMode?: string;
      venue?: string;
      stripLabel?: string;
      expiresAt?: string;
    };

    const sessionMode: SessionMode | undefined =
      parsed.sessionMode === "self-service" ||
      parsed.sessionMode === "event" ||
      parsed.sessionMode === "special-event"
        ? parsed.sessionMode
        : undefined;

    const code = normalizeSessionCode(parsed.code || "");
    if (!code) {
      return NextResponse.json(
        { error: "Invalid session code" },
        { status: 400 }
      );
    }

    const stripEntry: unknown = form.get("strip");
    if (!isUploadBlob(stripEntry)) {
      return NextResponse.json(
        { error: "Missing strip image file" },
        { status: 400 }
      );
    }

    const rawEntries: Blob[] = (form.getAll("rawPhotos") as unknown[]).filter(
      isUploadBlob
    );
    const liveEntry: unknown = form.get("liveVideo");
    const liveBlobFile = isUploadBlob(liveEntry) ? liveEntry : null;
    const isLiveWebm =
      liveBlobFile?.type?.toLowerCase().includes("webm") ?? false;
    const liveExt = isLiveWebm ? "webm" : "mp4";
    const liveContentType = isLiveWebm ? "video/webm" : "video/mp4";

    // Upload strip + live video (jika ada) + semua pose secara paralel ke Cloud Storage (R2 / Blob)
    const [stripBlob, uploadedLiveBlob, ...rawBlobs] = await Promise.all([
      putStorageObject(
        `sessions/${code}/strip.jpg`,
        await stripEntry.arrayBuffer(),
        {
          access: "public",
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: "image/jpeg",
        }
      ),
      liveBlobFile
        ? putStorageObject(
            `sessions/${code}/live-photo.${liveExt}`,
            await liveBlobFile.arrayBuffer(),
            {
              access: "public",
              addRandomSuffix: false,
              allowOverwrite: true,
              contentType: liveContentType,
            }
          )
        : Promise.resolve(null),
      ...rawEntries.map(async (rawFile, idx) => {
        const num = String(idx + 1).padStart(2, "0");
        return putStorageObject(
          `sessions/${code}/pose-${num}.jpg`,
          await rawFile.arrayBuffer(),
          {
            access: "public",
            addRandomSuffix: false,
            allowOverwrite: true,
            contentType: "image/jpeg",
          }
        );
      }),
    ]);

    const rawPhotos: GalleryPhotoAsset[] = rawBlobs.map((blob, idx) => {
      const num = String(idx + 1).padStart(2, "0");
      return {
        id: `raw-${idx + 1}`,
        url: blob.url,
        filename: `${code}-pose-${num}.jpg`,
        label: `Pose ${num}`,
      };
    });

    const expiry = buildExpiryMetadata(new Date());

    const sessionMeta: Omit<GuestGallerySession, "source"> = {
      code,
      eventName: parsed.eventName?.trim() || "Snap With Friends",
      eventDate: parsed.eventDate?.trim() || "",
      ...(sessionMode ? { sessionMode } : {}),
      venue: parsed.venue?.trim() || "",
      expiresAt: expiry.expiresAt,
      createdAtIso: expiry.createdAtIso,
      expiresAtIso: expiry.expiresAtIso,
      printStrip: {
        id: `strip-${code}`,
        url: stripBlob.url,
        filename: `${code}-photo-strip.jpg`,
        label: parsed.stripLabel?.trim() || "Photo Strip · 2×6",
      },
      gif: uploadedLiveBlob
        ? {
            id: `live-${code}`,
            url: uploadedLiveBlob.url,
            filename: `${code}-live-photo.${liveExt}`,
            label: `Live Photo · ${liveExt.toUpperCase()}`,
          }
        : null,
      rawPhotos,
    };

    await putStorageObject(
      `sessions/${code}/meta.json`,
      JSON.stringify(sessionMeta),
      {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json; charset=utf-8",
      }
    );

    return NextResponse.json({ ok: true, session: sessionMeta }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal menyimpan sesi ke Blob",
      },
      { status: 500 }
    );
  }
}
