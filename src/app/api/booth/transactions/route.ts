import { NextResponse } from "next/server";
import { getUnconfiguredStorageMessage } from "@/lib/object-storage";
import { isCmsStorageAvailable } from "@/lib/site-config";
import {
  getDsAnalytics,
  upsertLiveTransactions,
  type IncomingTransactionInput,
} from "@/lib/ds-analytics";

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

/**
 * GET /api/booth/transactions
 * Status sinkronisasi transaksi live untuk Aplikasi Desktop Photobooth.
 */
export async function GET(request: Request) {
  if (!verifyBoothApiKey(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const analytics = await getDsAnalytics("all", "live");
    return NextResponse.json({
      ok: true,
      storageMode: analytics.storageMode,
      liveSync: analytics.liveSync,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memeriksa status sinkronisasi transaksi.",
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/booth/transactions
 * Menerima 1 transaksi atau batch array transaksi dari SQLite Aplikasi Desktop Photobooth.
 * Idempotent berdasarkan `idTransaksi` / `id` (aman dipanggil ulang saat klik "Sync Sekarang").
 */
export async function POST(request: Request) {
  if (!verifyBoothApiKey(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCmsStorageAvailable()) {
    return NextResponse.json(
      { error: getUnconfiguredStorageMessage() },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json()) as
      | IncomingTransactionInput
      | IncomingTransactionInput[]
      | { transactions?: IncomingTransactionInput[] };

    let list: IncomingTransactionInput[];
    if (Array.isArray(body)) {
      list = body;
    } else if (
      body &&
      typeof body === "object" &&
      "transactions" in body &&
      Array.isArray(body.transactions)
    ) {
      list = body.transactions;
    } else if (body && typeof body === "object") {
      list = [body as IncomingTransactionInput];
    } else {
      return NextResponse.json(
        { error: "Body JSON harus berupa objek transaksi atau array transactions." },
        { status: 400 }
      );
    }

    if (list.length === 0) {
      return NextResponse.json(
        { error: "Daftar transaksi kosong." },
        { status: 400 }
      );
    }

    if (list.length > 500) {
      return NextResponse.json(
        { error: "Maksimal 500 transaksi per batch sync." },
        { status: 400 }
      );
    }

    const result = await upsertLiveTransactions(list, "booth_app");
    return NextResponse.json(
      {
        ok: true,
        inserted: result.inserted,
        updated: result.updated,
        totalLive: result.totalLive,
        syncedIds: result.transactions.map((t) => t.idTransaksi),
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal menyinkronkan transaksi dari booth app.",
      },
      { status: 400 }
    );
  }
}
