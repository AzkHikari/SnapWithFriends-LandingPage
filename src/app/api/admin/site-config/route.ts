import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminSessionActive } from "@/lib/admin-auth";
import {
  getCmsStorageMode,
  getSiteConfigWithMeta,
  isCmsStorageAvailable,
  resetSiteConfigSection,
  saveSiteConfig,
  type SiteConfigSection,
} from "@/lib/site-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_SECTIONS = new Set<SiteConfigSection>([
  "heroStrips",
  "frames",
  "pricelist",
  "galleryItems",
  "testimonialsAndFaqs",
  "contact",
]);

export async function GET() {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { config, source } = await getSiteConfigWithMeta();
  return NextResponse.json({
    ok: true,
    config,
    source,
    storageMode: getCmsStorageMode(),
    blobConfigured: isCmsStorageAvailable(),
  });
}

export async function PUT(request: Request) {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCmsStorageAvailable()) {
    return NextResponse.json(
      { error: "BLOB_READ_WRITE_TOKEN belum terhubung di Vercel." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as { config?: unknown };
    if (!body || !body.config) {
      return NextResponse.json(
        { error: "Payload config tidak valid." },
        { status: 400 }
      );
    }

    const saved = await saveSiteConfig(body.config);
    revalidatePath("/");
    return NextResponse.json({ ok: true, config: saved });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCmsStorageAvailable()) {
    return NextResponse.json(
      { error: "BLOB_READ_WRITE_TOKEN belum terhubung di Vercel." },
      { status: 500 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const rawSection = searchParams.get("section") as SiteConfigSection | null;
    const section =
      rawSection && ALLOWED_SECTIONS.has(rawSection) ? rawSection : undefined;

    const reset = await resetSiteConfigSection(section);
    revalidatePath("/");
    return NextResponse.json({ ok: true, config: reset });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Gagal mereset pengaturan.",
      },
      { status: 500 }
    );
  }
}
