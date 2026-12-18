import { NextRequest, NextResponse } from "next/server";
import { getDsAnalytics, type AnalyticsDataMode } from "@/lib/ds-analytics";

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
 * GET /api/booth/analytics?mode=auto|live|csv&month=all|YYYY-MM
 * Endpoint agar Aplikasi Desktop Photobooth bisa menarik ringkasan KPI, prediksi,
 * dan rekomendasi bisnis yang sama persis dengan dashboard `/admin`.
 */
export async function GET(request: NextRequest) {
  if (!verifyBoothApiKey(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const month = request.nextUrl.searchParams.get("month")?.trim() || "all";
    const rawMode = request.nextUrl.searchParams.get("mode")?.trim() || "auto";
    const mode: AnalyticsDataMode =
      rawMode === "live" || rawMode === "csv" ? rawMode : "auto";

    const analytics = await getDsAnalytics(month, mode);
    return NextResponse.json({
      ok: true,
      activeMode: analytics.activeMode,
      period: analytics.period,
      liveSync: analytics.liveSync,
      kpi: analytics.kpi,
      nextMonthForecast: analytics.nextMonthForecast,
      monthlyTrend: analytics.monthlyTrend,
      breakdown: {
        byEventType: analytics.breakdown.byEventType,
        byPackage: analytics.breakdown.byPackage,
        byAddon: analytics.breakdown.byAddon,
      },
      recommendations: analytics.recommendations.packageByEventType,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengambil ringkasan analitik.",
      },
      { status: 500 }
    );
  }
}
