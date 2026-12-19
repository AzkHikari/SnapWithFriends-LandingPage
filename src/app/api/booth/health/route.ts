import { NextResponse } from "next/server";
import {
  getActiveStorageProvider,
  isCloudStorageConfigured,
  isR2Configured,
  isVercelBlobConfigured,
} from "@/lib/object-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const provider = getActiveStorageProvider();
  return NextResponse.json({
    ok: true,
    service:
      provider === "r2"
        ? "swf-cloudflare-r2-gallery"
        : "swf-vercel-blob-gallery",
    provider: provider ?? "unconfigured",
    r2Configured: isR2Configured(),
    vercelBlobConfigured: isVercelBlobConfigured(),
    blobConfigured: isCloudStorageConfigured(),
  });
}
