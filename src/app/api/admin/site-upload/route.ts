import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  getUnconfiguredStorageMessage,
  isCloudStorageConfigured,
  putStorageObject,
} from "@/lib/object-storage";
import { NextResponse } from "next/server";
import { isAdminSessionActive } from "@/lib/admin-auth";
import { isCmsStorageAvailable, isLocalDevCmsAllowed } from "@/lib/site-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_FOLDERS = new Set(["hero", "frames", "gallery"]);
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB (aman di bawah batas 4.5 MB Vercel Serverless)

function isUploadFile(value: unknown): value is File {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Blob).arrayBuffer === "function"
  );
}

export async function POST(request: Request) {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCmsStorageAvailable()) {
    return NextResponse.json(
      { error: getUnconfiguredStorageMessage() },
      { status: 500 }
    );
  }

  try {
    const form = await request.formData();
    const rawFolder = String(form.get("folder") ?? "gallery")
      .trim()
      .toLowerCase();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "gallery";

    const fileEntry: unknown = form.get("file");
    if (!isUploadFile(fileEntry)) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    const mime = (fileEntry.type || "").toLowerCase();
    const ext = ALLOWED_MIME[mime];
    if (!ext) {
      return NextResponse.json(
        { error: "Format gambar harus JPG, PNG, WebP, atau AVIF." },
        { status: 400 }
      );
    }

    if (fileEntry.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Ukuran gambar maksimal 4 MB." },
        { status: 400 }
      );
    }

    const rawName = (fileEntry.name || "image")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 40)
      .toLowerCase();

    const filename = `${Date.now()}-${rawName || "upload"}.${ext}`;
    const arrayBuf = await fileEntry.arrayBuffer();

    if (isCloudStorageConfigured()) {
      const pathname = `cms/media/${folder}/${filename}`;
      const blob = await putStorageObject(pathname, arrayBuf, {
        access: "public",
        addRandomSuffix: true,
        contentType: mime,
      });

      return NextResponse.json({
        ok: true,
        url: blob.url,
        pathname: blob.pathname,
      });
    }

    if (isLocalDevCmsAllowed()) {
      const targetDir = path.join(
        process.cwd(),
        "public",
        "local-cms-uploads",
        folder
      );
      await mkdir(targetDir, { recursive: true });
      await writeFile(path.join(targetDir, filename), Buffer.from(arrayBuf));
      const publicUrl = `/local-cms-uploads/${folder}/${filename}`;
      return NextResponse.json({
        ok: true,
        url: publicUrl,
        pathname: publicUrl,
      });
    }

    return NextResponse.json(
      { error: getUnconfiguredStorageMessage() },
      { status: 500 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Gagal mengunggah gambar.",
      },
      { status: 500 }
    );
  }
}
