import { NextResponse } from "next/server";
import { isAdminSessionActive } from "@/lib/admin-auth";
import {
  getMaskedAiConfig,
  resetAiConfig,
  saveAiConfig,
  type AiProvider,
} from "@/lib/ai-config";
import { isCmsStorageAvailable } from "@/lib/site-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getMaskedAiConfig();
  return NextResponse.json({ ok: true, ...data });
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
    const body = (await request.json()) as {
      provider?: AiProvider;
      geminiApiKey?: string;
      geminiModel?: string;
      groqApiKey?: string;
      groqModel?: string;
      intentRagApiUrl?: string;
      clearGeminiKey?: boolean;
      clearGroqKey?: boolean;
    };

    const config = await saveAiConfig(body);
    return NextResponse.json({ ok: true, config });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan pengaturan AI.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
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
    const config = await resetAiConfig();
    return NextResponse.json({ ok: true, config });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal mereset pengaturan AI.",
      },
      { status: 500 }
    );
  }
}
