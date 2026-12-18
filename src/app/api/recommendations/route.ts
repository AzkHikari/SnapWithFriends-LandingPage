import { NextResponse } from "next/server";
import { getDsAnalytics } from "@/lib/ds-analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/recommendations
 * Endpoint publik ringan untuk Landing Page (`#pricelist`) atau Chatbot AI.
 * HANYA mengembalikan rekomendasi paket & add-on per jenis acara — tanpa angka keuangan internal.
 */
export async function GET() {
  try {
    const analytics = await getDsAnalytics("all", "auto");
    const items = analytics.recommendations.packageByEventType.map((rec) => ({
      eventType: rec.eventType,
      recommendedPackage: rec.recommendedPackage,
      recommendedAddon:
        rec.recommendedAddon === "Tanpa Add-on Dominan"
          ? null
          : rec.recommendedAddon,
      popularityRank: 0,
    }));

    items.forEach((item, idx) => {
      item.popularityRank = idx + 1;
    });

    return NextResponse.json(
      {
        ok: true,
        sourceMode: analytics.activeMode,
        recommendations: items,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false, recommendations: [] },
      { status: 500 }
    );
  }
}
