import { NextRequest, NextResponse } from "next/server";
import { isAdminSessionActive } from "@/lib/admin-auth";
import { isCmsStorageAvailable } from "@/lib/site-config";
import {
  deleteLiveTransaction,
  getDsAnalytics,
  getExportableCsv,
  resetDsAnalytics,
  saveForecastCsv,
  saveTransactionCsv,
  upsertLiveTransactions,
  type AnalyticsDataMode,
  type IncomingTransactionInput,
} from "@/lib/ds-analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_CSV_BYTES = 5 * 1024 * 1024; // 5 MB

function parseMode(raw: string | null): AnalyticsDataMode {
  if (raw === "live" || raw === "csv") return raw;
  return "auto";
}

export async function GET(request: NextRequest) {
  if (!(await isAdminSessionActive())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const mode = parseMode(request.nextUrl.searchParams.get("mode"));
    const format = request.nextUrl.searchParams.get("format")?.trim();

    if (format === "csv") {
      const exported = await getExportableCsv(mode);
      return new NextResponse(exported.csvText, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${exported.filename}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const month = request.nextUrl.searchParams.get("month")?.trim() || "all";
    const analytics = await getDsAnalytics(month, mode);
    return NextResponse.json({ ok: true, analytics });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memuat data analitik.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const rawKind = String(formData.get("kind") || "transactions").trim();
      const kind: "transactions" | "forecast" =
        rawKind === "forecast" ? "forecast" : "transactions";

      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "File CSV belum dipilih." },
          { status: 400 }
        );
      }

      if (file.size === 0) {
        return NextResponse.json(
          { error: "File CSV kosong." },
          { status: 400 }
        );
      }

      if (file.size > MAX_CSV_BYTES) {
        return NextResponse.json(
          { error: "Ukuran file CSV maksimal 5 MB." },
          { status: 400 }
        );
      }

      const fileName = file.name || "data-ds.csv";
      const csvText = await file.text();
      const analytics =
        kind === "forecast"
          ? await saveForecastCsv(fileName, csvText)
          : await saveTransactionCsv(fileName, csvText);

      return NextResponse.json({ ok: true, analytics });
    }

    const body = (await request.json()) as {
      action?: string;
      transaction?: IncomingTransactionInput;
      kind?: string;
      fileName?: string;
      csvText?: string;
    };

    // Direct live transaction entry from Website Admin (no CSV needed)
    if (body.action === "add_transaction" && body.transaction) {
      await upsertLiveTransactions([body.transaction], "web_admin");
      const analytics = await getDsAnalytics("all", "live");
      return NextResponse.json({ ok: true, analytics });
    }

    const kind: "transactions" | "forecast" =
      body.kind === "forecast" ? "forecast" : "transactions";
    const fileName = body.fileName?.trim() || "data-ds.csv";
    const csvText = typeof body.csvText === "string" ? body.csvText : "";

    if (!csvText.trim()) {
      return NextResponse.json(
        { error: "Konten CSV kosong." },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(csvText, "utf8") > MAX_CSV_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file CSV maksimal 5 MB." },
        { status: 400 }
      );
    }

    const analytics =
      kind === "forecast"
        ? await saveForecastCsv(fileName, csvText)
        : await saveTransactionCsv(fileName, csvText);

    return NextResponse.json({ ok: true, analytics });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memproses permintaan analitik.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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
    const txId = request.nextUrl.searchParams.get("id")?.trim();
    if (txId) {
      await deleteLiveTransaction(txId);
      const analytics = await getDsAnalytics("all", "live");
      return NextResponse.json({ ok: true, analytics });
    }

    const rawTarget = request.nextUrl.searchParams.get("target") || "all";
    const target =
      rawTarget === "transactions" ||
      rawTarget === "forecast" ||
      rawTarget === "live"
        ? rawTarget
        : "all";
    const analytics = await resetDsAnalytics(target);
    return NextResponse.json({ ok: true, analytics });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal mereset data analitik.",
      },
      { status: 500 }
    );
  }
}
