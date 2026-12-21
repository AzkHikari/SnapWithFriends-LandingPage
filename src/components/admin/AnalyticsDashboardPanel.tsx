"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileSpreadsheet,
  MonitorSmartphone,
  Package,
  Plus,
  Radio,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import type {
  AnalyticsDataMode,
  DsAnalyticsPayload,
  MonthlyMetric,
} from "@/lib/ds-analytics";

interface AnalyticsDashboardPanelProps {
  onNotify: (msg: string) => void;
  onUnauthorized: () => void;
}

function formatRupiah(value: number): string {
  const sign = value < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(value)).toLocaleString("id-ID")}`;
}

function formatCompactIdr(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(1)} M`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)} jt`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)} rb`;
  return `${sign}${Math.round(abs)}`;
}

function getTodayWib(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const TRANSACTION_TEMPLATE_CSV = [
  "ID_Transaksi,Tanggal,Jam,Kategori,Sub_Kategori,Item_Deskripsi,ID_Booking,Jenis_Acara,Jumlah_Qty,Harga_Satuan,Kode_Promo,Diskon_IDR,Metode_Pembayaran,Nominal_IDR,sumber_data",
  'SWF-TX-901,2026-12-05,11:00,Pemasukan,Paket Event,"Paket 4,5 Jam (300 strip)",SWF-030,Wisuda,1,2000000,MAHASISWA10,200000,Transfer Bank,1800000,real',
  "SWF-TX-902,2026-12-05,11:00,Pemasukan,Add-on,Custom Frame Tema Event,SWF-030,Wisuda,1,250000,,0,Transfer Bank,250000,real",
  "SWF-TX-903,2026-12-05,07:30,Pengeluaran,Transport Event,Transport & Konsumsi Crew Event,SWF-030,Wisuda,1,175000,,0,Tunai,175000,real",
].join("\n");

const FORECAST_TEMPLATE_CSV = [
  "Bulan,Prediksi_Pemasukan_IDR,Prediksi_Pengeluaran_IDR,Prediksi_Booking,Model,Catatan",
  "2026-12,24500000,9200000,13,LinearRegression,Peak season wisuda",
].join("\n");

function downloadCsvFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const INCOME_SUBCATEGORIES = ["Paket Event", "Add-on", "Walk-in Booth"];
const EXPENSE_SUBCATEGORIES = [
  "Operasional",
  "Transport Event",
  "Bahan Baku",
  "Gaji",
  "Marketing",
  "Platform & Cloud",
];
const EVENT_TYPE_PRESETS = [
  "Wisuda",
  "Acara Kampus",
  "Ulang Tahun",
  "Wedding",
  "Corporate",
  "Pensi",
  "Walk-in Booth",
];

function computeNiceAxis(rawMax: number, steps = 4): {
  max: number;
  ticks: number[];
} {
  if (!Number.isFinite(rawMax) || rawMax <= 0) {
    return { max: steps, ticks: Array.from({ length: steps + 1 }, (_, i) => i) };
  }
  const roughStep = rawMax / steps;
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const residual = roughStep / magnitude;
  const niceFactor =
    residual <= 1
      ? 1
      : residual <= 2
      ? 2
      : residual <= 2.5
      ? 2.5
      : residual <= 5
      ? 5
      : 10;
  const step = niceFactor * magnitude;
  const max = step * steps;
  const ticks = Array.from({ length: steps + 1 }, (_, i) => Math.round(step * i));
  return { max, ticks };
}

function buildSmoothCurvePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export default function AnalyticsDashboardPanel({
  onNotify,
  onUnauthorized,
}: AnalyticsDashboardPanelProps) {
  const [data, setData] = useState<DsAnalyticsPayload | null>(null);
  const [dataMode, setDataMode] = useState<AnalyticsDataMode>("auto");
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [uploadingKind, setUploadingKind] = useState<
    "transactions" | "forecast" | null
  >(null);
  const [savingTx, setSavingTx] = useState<boolean>(false);
  const [resetting, setResetting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const [manageModalOpen, setManageModalOpen] = useState<boolean>(false);
  const [manageTab, setManageTab] = useState<"sync" | "csv">("sync");
  const [addTxModalOpen, setAddTxModalOpen] = useState<boolean>(false);
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);

  const [activeChartMonth, setActiveChartMonth] = useState<string | null>(null);
  const [chartMetricMode, setChartMetricMode] = useState<"finance" | "events">(
    "finance"
  );
  const [rightCardTab, setRightCardTab] = useState<
    "package" | "addon" | "expense"
  >("package");

  // Quick Add Transaction form state
  const [txKategori, setTxKategori] = useState<"Pemasukan" | "Pengeluaran">(
    "Pemasukan"
  );
  const [txTanggal, setTxTanggal] = useState<string>(getTodayWib);
  const [txSubKategori, setTxSubKategori] = useState<string>("Paket Event");
  const [txItemDeskripsi, setTxItemDeskripsi] = useState<string>(
    "Paket 4,5 Jam (300 strip)"
  );
  const [txJenisAcara, setTxJenisAcara] = useState<string>("Wisuda");
  const [txNominal, setTxNominal] = useState<string>("2000000");
  const [txMetode, setTxMetode] = useState<string>("Transfer Bank");
  const [txIdBooking, setTxIdBooking] = useState<string>("");
  const [txPromo, setTxPromo] = useState<string>("");
  const [txDiskon, setTxDiskon] = useState<string>("0");

  const txFileInputRef = useRef<HTMLInputElement | null>(null);
  const forecastFileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAnalytics = useCallback(
    async (month = selectedMonth, mode: AnalyticsDataMode = dataMode) => {
      setLoading(true);
      setErrorMsg("");
      try {
        const res = await fetch(
          `/api/admin/analytics?mode=${encodeURIComponent(mode)}&month=${encodeURIComponent(month)}`,
          { cache: "no-store" }
        );
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const json = (await res.json()) as {
          ok?: boolean;
          analytics?: DsAnalyticsPayload;
          error?: string;
        };
        if (!res.ok || !json.analytics) {
          setErrorMsg(json.error || "Gagal memuat data analitik.");
          return;
        }
        setData(json.analytics);
        setSelectedMonth(json.analytics.selectedMonth);
        setActiveChartMonth(null);
      } catch {
        setErrorMsg("Tidak dapat menghubungi server.");
      } finally {
        setLoading(false);
      }
    },
    [onUnauthorized, selectedMonth, dataMode]
  );

  useEffect(() => {
    loadAnalytics("all", "auto");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleModeSwitch(nextMode: "live" | "csv") {
    setDataMode(nextMode);
    setSelectedMonth("all");
    await loadAnalytics("all", nextMode);
  }

  async function handleMonthChange(nextMonth: string) {
    setSelectedMonth(nextMonth);
    await loadAnalytics(nextMonth, data?.activeMode ?? dataMode);
  }

  async function handleAddTransaction(e: React.FormEvent) {
    e.preventDefault();
    setSavingTx(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_transaction",
          transaction: {
            tanggal: txTanggal,
            kategori: txKategori,
            subKategori: txSubKategori,
            itemDeskripsi: txItemDeskripsi.trim() || txSubKategori,
            jenisAcara: txKategori === "Pemasukan" ? txJenisAcara : "",
            idBooking: txIdBooking.trim(),
            nominalIdr: Number(txNominal) || 0,
            metodePembayaran: txMetode,
            kodePromo: txKategori === "Pemasukan" ? txPromo.trim() : "",
            diskonIdr: txKategori === "Pemasukan" ? Number(txDiskon) || 0 : 0,
          },
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        analytics?: DsAnalyticsPayload;
        error?: string;
      };
      if (!res.ok || !json.analytics) {
        setErrorMsg(json.error || "Gagal menyimpan transaksi.");
        return;
      }
      setData(json.analytics);
      setDataMode("live");
      setSelectedMonth(json.analytics.selectedMonth);
      setAddTxModalOpen(false);
      setTxIdBooking("");
      setTxPromo("");
      setTxDiskon("0");
      onNotify("Transaksi live berhasil dicatat");
    } catch {
      setErrorMsg("Gagal menghubungi server.");
    } finally {
      setSavingTx(false);
    }
  }

  async function handleUploadCsv(
    kind: "transactions" | "forecast",
    file: File | undefined
  ) {
    if (!file) return;
    setUploadingKind(kind);
    setErrorMsg("");
    try {
      const formData = new FormData();
      formData.append("kind", kind);
      formData.append("file", file);

      const res = await fetch("/api/admin/analytics", {
        method: "POST",
        body: formData,
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        analytics?: DsAnalyticsPayload;
        error?: string;
      };
      if (!res.ok || !json.analytics) {
        setErrorMsg(json.error || "Gagal memproses file CSV.");
        return;
      }
      setData(json.analytics);
      setDataMode("csv");
      setSelectedMonth(json.analytics.selectedMonth);
      setManageModalOpen(false);
      onNotify(
        kind === "forecast"
          ? `CSV Prediksi (${file.name}) aktif`
          : `CSV Transaksi (${file.name}) aktif`
      );
    } catch {
      setErrorMsg("Gagal mengunggah file CSV.");
    } finally {
      setUploadingKind(null);
      if (txFileInputRef.current) txFileInputRef.current.value = "";
      if (forecastFileInputRef.current) forecastFileInputRef.current.value = "";
    }
  }

  async function handleReset(
    target: "all" | "transactions" | "forecast" | "live"
  ) {
    setResetting(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/analytics?target=${target}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        analytics?: DsAnalyticsPayload;
        error?: string;
      };
      if (!res.ok || !json.analytics) {
        setErrorMsg(json.error || "Gagal mereset data.");
        return;
      }
      setData(json.analytics);
      setDataMode(target === "live" ? "live" : "csv");
      setSelectedMonth(json.analytics.selectedMonth);
      setManageModalOpen(false);
      onNotify(
        target === "live"
          ? "Data transaksi live dikosongkan"
          : "CSV dikembalikan ke bawaan ASAH"
      );
    } catch {
      setErrorMsg("Tidak dapat menghubungi server.");
    } finally {
      setResetting(false);
    }
  }

  function handleCopyText(label: string, text: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedEndpoint(label);
    window.setTimeout(() => {
      setCopiedEndpoint((prev) => (prev === label ? null : prev));
    }, 1800);
  }

  const highlightedMetric: MonthlyMetric | null = useMemo(() => {
    if (!data || data.monthlyTrend.length === 0) return null;
    if (activeChartMonth) {
      const found = data.monthlyTrend.find((m) => m.month === activeChartMonth);
      if (found) return found;
    }
    return data.nextMonthForecast ?? data.monthlyTrend[data.monthlyTrend.length - 1];
  }, [data, activeChartMonth]);

  const highlightedStats = useMemo(() => {
    if (!data || !highlightedMetric) return null;
    const idx = data.monthlyTrend.findIndex(
      (m) => m.month === highlightedMetric.month
    );
    const prev = idx > 0 ? data.monthlyTrend[idx - 1] : null;
    const revMomPct =
      prev && prev.revenueIdr > 0
        ? Math.round(
            ((highlightedMetric.revenueIdr - prev.revenueIdr) / prev.revenueIdr) *
              1000
          ) / 10
        : null;
    const bookingsMomPct =
      prev && prev.bookings > 0
        ? Math.round(
            ((highlightedMetric.bookings - prev.bookings) / prev.bookings) * 1000
          ) / 10
        : null;
    const marginPct =
      highlightedMetric.revenueIdr > 0
        ? Math.round(
            (highlightedMetric.profitIdr / highlightedMetric.revenueIdr) * 1000
          ) / 10
        : 0;
    const aovIdr =
      highlightedMetric.bookings > 0
        ? Math.round(highlightedMetric.revenueIdr / highlightedMetric.bookings)
        : 0;
    return { revMomPct, bookingsMomPct, marginPct, aovIdr };
  }, [data, highlightedMetric]);

  const forecastComparison = useMemo(() => {
    if (!data || !data.nextMonthForecast) return null;
    const actuals = data.monthlyTrend.filter((m) => !m.isForecast);
    const lastActual = actuals[actuals.length - 1] ?? null;
    const fc = data.nextMonthForecast;
    const fcMarginPct =
      fc.revenueIdr > 0
        ? Math.round((fc.profitIdr / fc.revenueIdr) * 1000) / 10
        : 0;
    const revDeltaPct =
      lastActual && lastActual.revenueIdr > 0
        ? Math.round(
            ((fc.revenueIdr - lastActual.revenueIdr) / lastActual.revenueIdr) *
              1000
          ) / 10
        : null;
    const profitDeltaPct =
      lastActual && lastActual.profitIdr > 0
        ? Math.round(
            ((fc.profitIdr - lastActual.profitIdr) / lastActual.profitIdr) * 1000
          ) / 10
        : null;
    return {
      lastActualLabel: lastActual?.label ?? null,
      fcMarginPct,
      revDeltaPct,
      profitDeltaPct,
    };
  }, [data]);

  const chartGeometry = useMemo(() => {
    const trend = data?.monthlyTrend ?? [];
    const svgW = 640;
    const svgH = 236;
    const padL = 52;
    const padR = 16;
    const padT = 26;
    const padB = 42;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;
    const baselineY = padT + plotH;

    const rawMax =
      chartMetricMode === "finance"
        ? Math.max(
            1,
            ...trend.map((m) =>
              Math.max(m.revenueIdr, m.expenseIdr, Math.max(0, m.profitIdr))
            )
          )
        : Math.max(1, ...trend.map((m) => m.bookings));

    const axis = computeNiceAxis(rawMax, 4);
    const count = Math.max(1, trend.length);
    const slotW = plotW / count;
    const barW = Math.min(20, Math.max(9, slotW * 0.15));
    const barGap = Math.min(6, Math.max(3, barW * 0.3));

    const yFor = (val: number) =>
      baselineY - (Math.max(0, val) / axis.max) * plotH;

    const items = trend.map((m, i) => {
      const cx = padL + slotW * (i + 0.5);
      const revY = yFor(m.revenueIdr);
      const expY = yFor(m.expenseIdr);
      const profitY = yFor(Math.max(0, m.profitIdr));
      const bookingsY = yFor(m.bookings);
      return {
        metric: m,
        index: i,
        cx,
        slotX: padL + slotW * i,
        revY,
        revH: Math.max(2, baselineY - revY),
        expY,
        expH: Math.max(2, baselineY - expY),
        profitY,
        bookingsY,
      };
    });

    const firstForecastIdx = items.findIndex((it) => it.metric.isForecast);
    const actualItems =
      firstForecastIdx === -1 ? items : items.slice(0, firstForecastIdx);
    const forecastBridgeItems =
      firstForecastIdx > 0
        ? items.slice(firstForecastIdx - 1)
        : firstForecastIdx === 0
        ? items
        : [];

    const actualLinePoints = actualItems.map((it) => ({
      x: it.cx,
      y: chartMetricMode === "finance" ? it.profitY : it.bookingsY,
    }));
    const forecastLinePoints = forecastBridgeItems.map((it) => ({
      x: it.cx,
      y: chartMetricMode === "finance" ? it.profitY : it.bookingsY,
    }));

    const actualLinePath = buildSmoothCurvePath(actualLinePoints);
    const forecastLinePath = buildSmoothCurvePath(forecastLinePoints);

    const actualAreaPath =
      actualLinePoints.length > 0
        ? `${actualLinePath} L ${actualLinePoints[actualLinePoints.length - 1].x.toFixed(1)} ${baselineY} L ${actualLinePoints[0].x.toFixed(1)} ${baselineY} Z`
        : "";

    return {
      svgW,
      svgH,
      padL,
      padR,
      padT,
      plotW,
      plotH,
      baselineY,
      slotW,
      barW,
      barGap,
      axis,
      yFor,
      items,
      firstForecastIdx,
      actualLinePath,
      actualAreaPath,
      forecastLinePath,
    };
  }, [data, chartMetricMode]);

  const expenseRatioPct =
    data && data.kpi.totalRevenueIdr > 0
      ? Math.round((data.kpi.totalExpenseIdr / data.kpi.totalRevenueIdr) * 1000) /
        10
      : 0;

  const isLiveEmpty =
    data?.activeMode === "live" && data.dataQuality.totalRows === 0;

  const originBase =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://www.snapwithfriends.com";

  return (
    <div className="space-y-6">
      {/* Hidden File Inputs */}
      <input
        ref={txFileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => handleUploadCsv("transactions", e.target.files?.[0])}
      />
      <input
        ref={forecastFileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => handleUploadCsv("forecast", e.target.files?.[0])}
      />

      {/* 1. Header Minimalis (1 Baris) */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-2xl font-normal tracking-tight text-white sm:text-3xl">
              Analitik &amp; Data
            </h1>

            {/* Clean Live vs CSV Switcher */}
            {data && (
              <div className="inline-flex rounded-lg border border-white/12 bg-[#0D0D11] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleModeSwitch("live")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition cursor-pointer ${
                    data.activeMode === "live"
                      ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <Radio className="h-3 w-3" />
                  Live ({data.liveSync.totalLiveTransactions})
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch("csv")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition cursor-pointer ${
                    data.activeMode === "csv"
                      ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <FileSpreadsheet className="h-3 w-3" />
                  CSV ASAH
                </button>
              </div>
            )}
          </div>

          <p className="mt-1 text-xs text-zinc-400">
            {data
              ? data.activeMode === "live"
                ? `Data terintegrasi langsung · App (${data.liveSync.boothAppCount}) & Web (${data.liveSync.webAdminCount})`
                : `${data.period.label} · ${data.dataQuality.totalRows} transaksi (Mode Dummy / CSV ASAH)`
              : "Memuat ringkasan data..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {data && data.availableMonths.length > 0 && (
            <div className="relative inline-flex h-9 items-center rounded-lg border border-white/15 bg-[#0D0D11] transition focus-within:border-white/40">
              <Calendar className="pointer-events-none ml-2.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <select
                aria-label="Filter Periode Bulan"
                value={selectedMonth}
                onChange={(e) => handleMonthChange(e.target.value)}
                disabled={loading}
                className="h-full appearance-none bg-transparent pl-2 pr-7 text-xs text-zinc-200 outline-none cursor-pointer"
              >
                <option value="all" className="bg-[#0D0D11] text-white">
                  Semua Periode
                </option>
                {data.availableMonths.map((m) => (
                  <option
                    key={m.month}
                    value={m.month}
                    className="bg-[#0D0D11] text-white"
                  >
                    {m.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-zinc-400" />
            </div>
          )}

          <button
            type="button"
            onClick={() => setAddTxModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-3 text-xs font-semibold text-[#070709] transition hover:bg-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Catat Transaksi
          </button>

          <button
            type="button"
            onClick={() => {
              setManageTab(data?.activeMode === "csv" ? "csv" : "sync");
              setManageModalOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#0D0D11] px-3 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white cursor-pointer"
          >
            <MonitorSmartphone className="h-3.5 w-3.5" />
            Integrasi &amp; CSV
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !data ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-2xl border border-white/10 bg-[#0C0C10]"
            />
          ))}
        </div>
      ) : isLiveEmpty ? (
        /* Clean Empty State for Live Mode before first App sync / Web entry */
        <div className="rounded-2xl border border-white/10 bg-[#0C0C10] p-8 text-center">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-white/15 bg-white/[0.04]">
            <Radio className="h-5 w-5 text-emerald-300" />
          </div>
          <h2 className="mt-4 font-serif text-xl text-white">
            Belum ada transaksi live yang masuk
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-zinc-400">
            Transaksi dari Aplikasi Desktop Photobooth (
            <code className="text-zinc-200">POST /api/booth/transactions</code>)
            dan pencatatan admin web akan muncul otomatis di sini.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setAddTxModalOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-4 text-xs font-semibold text-[#070709] transition hover:bg-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Catat Transaksi Pertama
            </button>
            <button
              type="button"
              onClick={() => {
                setManageTab("sync");
                setManageModalOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 px-4 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white cursor-pointer"
            >
              <MonitorSmartphone className="h-3.5 w-3.5" />
              Panduan Sync Desktop App
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("csv")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-4 text-xs text-zinc-400 transition hover:text-white cursor-pointer"
            >
              Lihat Data CSV ASAH
            </button>
          </div>
        </div>
      ) : data ? (
        <>
          {/* 2. 4 Kartu KPI Utama */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#0C0C10] p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Pemasukan</span>
                <Wallet className="h-3.5 w-3.5 text-zinc-500" />
              </div>
              <div className="mt-2 font-serif text-2xl text-white">
                {formatRupiah(data.kpi.totalRevenueIdr)}
              </div>
              <div className="mt-1.5 text-[11px]">
                {data.kpi.revenueGrowthPct !== null ? (
                  <span
                    className={`inline-flex items-center gap-0.5 font-medium ${
                      data.kpi.revenueGrowthPct >= 0
                        ? "text-emerald-300"
                        : "text-rose-300"
                    }`}
                  >
                    {data.kpi.revenueGrowthPct >= 0 ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {data.kpi.revenueGrowthPct >= 0 ? "+" : ""}
                    {data.kpi.revenueGrowthPct}% MoM
                  </span>
                ) : (
                  <span className="text-zinc-500">Periode berjalan</span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0C0C10] p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Pengeluaran</span>
                <BarChart3 className="h-3.5 w-3.5 text-zinc-500" />
              </div>
              <div className="mt-2 font-serif text-2xl text-white">
                {formatRupiah(data.kpi.totalExpenseIdr)}
              </div>
              <div className="mt-1.5 text-[11px] text-zinc-400">
                {expenseRatioPct}% dari omzet
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0C0C10] p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Laba Bersih</span>
                <TrendingUp className="h-3.5 w-3.5 text-zinc-500" />
              </div>
              <div
                className={`mt-2 font-serif text-2xl ${
                  data.kpi.netProfitIdr >= 0 ? "text-white" : "text-rose-300"
                }`}
              >
                {formatRupiah(data.kpi.netProfitIdr)}
              </div>
              <div className="mt-1.5 text-[11px] text-emerald-300">
                Margin {data.kpi.profitMarginPct}%
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0C0C10] p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Booking / Sesi</span>
                <Package className="h-3.5 w-3.5 text-zinc-500" />
              </div>
              <div className="mt-2 font-serif text-2xl text-white">
                {data.kpi.totalBookings}{" "}
                <span className="font-sans text-xs font-normal text-zinc-500">
                  transaksi
                </span>
              </div>
              <div className="mt-1.5 text-[11px] text-zinc-400">
                AOV {formatCompactIdr(data.kpi.avgOrderValueIdr)} · Add-on{" "}
                {data.kpi.addonAttachRatePct}%
              </div>
            </div>
          </div>

          {/* 3. Blok Utama: Tren Bulanan & Prediksi (SVG Combo Chart + Forecast) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0C0C10] p-5 lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Tren Bulanan &amp; Prediksi
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-zinc-400">
                      {chartMetricMode === "finance" ? (
                        <>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-[#F4F4F5]" />
                            Masuk
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-zinc-600" />
                            Keluar
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-0.5 w-3.5 rounded-full bg-emerald-400" />
                            Kurva Laba
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-emerald-300/80">
                            <span className="h-0.5 w-3.5 border-t border-dashed border-emerald-400" />
                            Prediksi
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-0.5 w-3.5 rounded-full bg-[#F4F4F5]" />
                            Event Aktual
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-emerald-300/80">
                            <span className="h-0.5 w-3.5 border-t border-dashed border-emerald-400" />
                            Proyeksi Event
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Toggle Switch: Keuangan / Event */}
                  <div className="inline-flex rounded-lg border border-white/10 bg-[#070709] p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setChartMetricMode("finance")}
                      className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                        chartMetricMode === "finance"
                          ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Keuangan
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartMetricMode("events")}
                      className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                        chartMetricMode === "events"
                          ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Event
                    </button>
                  </div>
                </div>

                {/* Responsive SVG Combo / Area Chart */}
                <div className="mt-4 w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartGeometry.svgW} ${chartGeometry.svgH}`}
                    className="h-auto min-w-[460px] w-full select-none"
                    role="img"
                    aria-label="Grafik tren bulanan dan prediksi"
                  >
                    <defs>
                      <linearGradient
                        id="swfProfitAreaGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#34D399" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#34D399" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient
                        id="swfEventAreaGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#F4F4F5" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#F4F4F5" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient
                        id="swfRevBarGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#F4F4F5" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#D4D4D8" stopOpacity="0.55" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Gridlines & Y-Axis Scale Labels */}
                    {chartGeometry.axis.ticks.map((tick) => {
                      const y = chartGeometry.yFor(tick);
                      return (
                        <g key={tick}>
                          <line
                            x1={chartGeometry.padL}
                            x2={chartGeometry.svgW - chartGeometry.padR}
                            y1={y}
                            y2={y}
                            stroke={
                              tick === 0
                                ? "rgba(255,255,255,0.14)"
                                : "rgba(255,255,255,0.06)"
                            }
                            strokeDasharray={tick === 0 ? undefined : "3 3"}
                          />
                          <text
                            x={chartGeometry.padL - 8}
                            y={y + 3.5}
                            textAnchor="end"
                            fill="#71717A"
                            fontSize="10"
                          >
                            {chartMetricMode === "finance"
                              ? tick === 0
                                ? "0"
                                : formatCompactIdr(tick)
                              : `${tick}`}
                          </text>
                        </g>
                      );
                    })}

                    {/* Forecast Column Background Highlight */}
                    {chartGeometry.items
                      .filter((it) => it.metric.isForecast)
                      .map((it) => (
                        <g key={`fc-bg-${it.metric.month}`}>
                          <rect
                            x={it.slotX + 6}
                            y={chartGeometry.padT - 12}
                            width={Math.max(20, chartGeometry.slotW - 12)}
                            height={chartGeometry.plotH + 12}
                            rx={10}
                            fill="rgba(52, 211, 153, 0.05)"
                            stroke="rgba(52, 211, 153, 0.25)"
                            strokeDasharray="4 3"
                          />
                          <text
                            x={it.cx}
                            y={chartGeometry.padT - 2}
                            textAnchor="middle"
                            fill="#6EE7B7"
                            fontSize="8.5"
                            fontWeight="600"
                            letterSpacing="0.08em"
                          >
                            PREDIKSI
                          </text>
                        </g>
                      ))}

                    {/* Active Column Hover Highlight */}
                    {chartGeometry.items.map((it) => {
                      const isActive =
                        highlightedMetric?.month === it.metric.month;
                      if (!isActive || it.metric.isForecast) return null;
                      return (
                        <rect
                          key={`active-bg-${it.metric.month}`}
                          x={it.slotX + 6}
                          y={chartGeometry.padT - 8}
                          width={Math.max(20, chartGeometry.slotW - 12)}
                          height={chartGeometry.plotH + 8}
                          rx={10}
                          fill="rgba(255, 255, 255, 0.035)"
                        />
                      );
                    })}

                    {/* Finance Mode: Paired Bars (Masuk & Keluar) */}
                    {chartMetricMode === "finance" &&
                      chartGeometry.items.map((it) => {
                        const totalBarsW =
                          chartGeometry.barW * 2 + chartGeometry.barGap;
                        const revX = it.cx - totalBarsW / 2;
                        const expX =
                          revX + chartGeometry.barW + chartGeometry.barGap;
                        const isForecast = it.metric.isForecast;
                        return (
                          <g key={`bars-${it.metric.month}`}>
                            <rect
                              x={revX}
                              y={it.revY}
                              width={chartGeometry.barW}
                              height={it.revH}
                              rx={3.5}
                              fill="url(#swfRevBarGrad)"
                              fillOpacity={isForecast ? 0.65 : 1}
                            />
                            <rect
                              x={expX}
                              y={it.expY}
                              width={chartGeometry.barW}
                              height={it.expH}
                              rx={3.5}
                              fill="#52525B"
                              fillOpacity={isForecast ? 0.55 : 0.85}
                            />
                            <text
                              x={it.cx}
                              y={Math.max(12, it.revY - 7)}
                              textAnchor="middle"
                              fill={isForecast ? "#A7F3D0" : "#E4E4E7"}
                              fontSize="10"
                              fontWeight="600"
                            >
                              {formatCompactIdr(it.metric.revenueIdr)}
                            </text>
                          </g>
                        );
                      })}

                    {/* Area Fill Under Historical Curve */}
                    {chartGeometry.actualAreaPath && (
                      <path
                        d={chartGeometry.actualAreaPath}
                        fill={
                          chartMetricMode === "finance"
                            ? "url(#swfProfitAreaGrad)"
                            : "url(#swfEventAreaGrad)"
                        }
                      />
                    )}

                    {/* Solid Line for Historical Months */}
                    {chartGeometry.actualLinePath && (
                      <path
                        d={chartGeometry.actualLinePath}
                        fill="none"
                        stroke={
                          chartMetricMode === "finance" ? "#34D399" : "#F4F4F5"
                        }
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Dashed Line for Forecast Bridge */}
                    {chartGeometry.forecastLinePath && (
                      <path
                        d={chartGeometry.forecastLinePath}
                        fill="none"
                        stroke="#34D399"
                        strokeWidth="2.2"
                        strokeDasharray="5 4"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Data Nodes + Event Labels + X-Axis Labels + Interactive Hit Zones */}
                    {chartGeometry.items.map((it) => {
                      const isActive =
                        highlightedMetric?.month === it.metric.month;
                      const nodeY =
                        chartMetricMode === "finance"
                          ? it.profitY
                          : it.bookingsY;
                      const nodeColor =
                        chartMetricMode === "finance" || it.metric.isForecast
                          ? "#34D399"
                          : "#F4F4F5";

                      return (
                        <g
                          key={`node-${it.metric.month}`}
                          className="cursor-pointer"
                          onMouseEnter={() =>
                            setActiveChartMonth(it.metric.month)
                          }
                          onClick={() => setActiveChartMonth(it.metric.month)}
                        >
                          {/* Outer Halo on Active */}
                          {isActive && (
                            <circle
                              cx={it.cx}
                              cy={nodeY}
                              r={8}
                              fill={nodeColor}
                              fillOpacity="0.18"
                            />
                          )}
                          <circle
                            cx={it.cx}
                            cy={nodeY}
                            r={isActive ? 4.5 : 3.5}
                            fill="#0C0C10"
                            stroke={nodeColor}
                            strokeWidth="2.2"
                          />

                          {/* Event Count Label above point in Event mode */}
                          {chartMetricMode === "events" && (
                            <text
                              x={it.cx}
                              y={Math.max(14, nodeY - 10)}
                              textAnchor="middle"
                              fill={it.metric.isForecast ? "#A7F3D0" : "#F4F4F5"}
                              fontSize="11"
                              fontWeight="600"
                            >
                              {it.metric.bookings} event
                            </text>
                          )}

                          {/* X-Axis Month & Sub-Label */}
                          <text
                            x={it.cx}
                            y={chartGeometry.baselineY + 17}
                            textAnchor="middle"
                            fill={isActive ? "#FFFFFF" : "#D4D4D8"}
                            fontSize="11"
                            fontWeight={isActive ? "600" : "500"}
                          >
                            {it.metric.label}
                          </text>
                          <text
                            x={it.cx}
                            y={chartGeometry.baselineY + 31}
                            textAnchor="middle"
                            fill={it.metric.isForecast ? "#6EE7B7" : "#71717A"}
                            fontSize="9.5"
                          >
                            {it.metric.isForecast
                              ? `~${it.metric.bookings} event`
                              : `${it.metric.bookings} event`}
                          </text>

                          {/* Full-Column Invisible Hit Target */}
                          <rect
                            x={it.slotX}
                            y={0}
                            width={chartGeometry.slotW}
                            height={chartGeometry.svgH}
                            fill="transparent"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Active Month Detail Strip */}
              {highlightedMetric && highlightedStats && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#070709] px-3.5 py-2.5 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">
                      {highlightedMetric.label}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                        highlightedMetric.isForecast
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-white/[0.06] text-zinc-400"
                      }`}
                    >
                      {highlightedMetric.isForecast ? "Prediksi" : "Aktual"}
                    </span>
                  </div>

                  {chartMetricMode === "finance" ? (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-zinc-300">
                        Masuk:{" "}
                        <strong className="text-white">
                          {formatRupiah(highlightedMetric.revenueIdr)}
                        </strong>
                      </span>
                      <span className="text-zinc-400">
                        Keluar:{" "}
                        <strong className="text-zinc-200">
                          {formatRupiah(highlightedMetric.expenseIdr)}
                        </strong>
                      </span>
                      <span className="text-emerald-300">
                        Laba:{" "}
                        <strong>
                          {formatRupiah(highlightedMetric.profitIdr)}
                        </strong>{" "}
                        <span className="text-emerald-300/75">
                          ({highlightedStats.marginPct}%)
                        </span>
                      </span>
                      {highlightedStats.revMomPct !== null && (
                        <span
                          className={
                            highlightedStats.revMomPct >= 0
                              ? "text-emerald-300"
                              : "text-rose-300"
                          }
                        >
                          {highlightedStats.revMomPct >= 0 ? "+" : ""}
                          {highlightedStats.revMomPct}% MoM
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-zinc-300">
                        Total:{" "}
                        <strong className="text-white">
                          {highlightedMetric.bookings} event
                        </strong>
                      </span>
                      <span className="text-zinc-400">
                        Rata-rata/event:{" "}
                        <strong className="text-zinc-200">
                          {formatRupiah(highlightedStats.aovIdr)}
                        </strong>
                      </span>
                      {highlightedStats.bookingsMomPct !== null && (
                        <span
                          className={
                            highlightedStats.bookingsMomPct >= 0
                              ? "text-emerald-300"
                              : "text-rose-300"
                          }
                        >
                          {highlightedStats.bookingsMomPct >= 0 ? "+" : ""}
                          {highlightedStats.bookingsMomPct}% MoM
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Card: Prediksi Berikutnya (Balanced with Comparison Block) */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0C0C10] p-5 lg:col-span-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Prediksi Berikutnya
                </div>

                {data.nextMonthForecast ? (
                  <>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl text-white">
                        {data.nextMonthForecast.label}
                      </h3>
                      <span className="text-[11px] text-zinc-500">
                        {data.nextMonthForecast.model}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-[#070709] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">Estimasi Masuk</span>
                        <span className="font-semibold text-white">
                          {formatRupiah(data.nextMonthForecast.revenueIdr)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">Estimasi Keluar</span>
                        <span className="text-zinc-300">
                          {formatRupiah(data.nextMonthForecast.expenseIdr)}
                        </span>
                      </div>
                      <div className="h-px bg-white/10" />
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Estimasi Laba</span>
                        <span className="font-semibold text-emerald-300">
                          {formatRupiah(data.nextMonthForecast.profitIdr)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">Estimasi Event</span>
                        <span className="font-medium text-white">
                          {data.nextMonthForecast.bookings} event
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-xs text-zinc-500">
                    Data belum cukup untuk menghitung prediksi.
                  </p>
                )}
              </div>

              {/* Comparison vs Last Actual Month (Balances Card Height) */}
              {forecastComparison && (
                <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-400">
                      {forecastComparison.lastActualLabel
                        ? `Proyeksi vs ${forecastComparison.lastActualLabel}`
                        : "Estimasi Profitabilitas"}
                    </span>
                    <span className="font-medium text-emerald-300">
                      Margin {forecastComparison.fcMarginPct}%
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(4, forecastComparison.fcMarginPct))}%`,
                      }}
                      className="h-full rounded-full bg-emerald-400/80"
                    />
                  </div>

                  {(forecastComparison.revDeltaPct !== null ||
                    forecastComparison.profitDeltaPct !== null) && (
                    <div className="flex items-center justify-between pt-0.5 text-[11px]">
                      {forecastComparison.revDeltaPct !== null && (
                        <span className="text-zinc-400">
                          Omzet{" "}
                          <strong
                            className={
                              forecastComparison.revDeltaPct >= 0
                                ? "text-emerald-300"
                                : "text-rose-300"
                            }
                          >
                            {forecastComparison.revDeltaPct >= 0 ? "+" : ""}
                            {forecastComparison.revDeltaPct}%
                          </strong>
                        </span>
                      )}
                      {forecastComparison.profitDeltaPct !== null && (
                        <span className="text-zinc-400">
                          Laba{" "}
                          <strong
                            className={
                              forecastComparison.profitDeltaPct >= 0
                                ? "text-emerald-300"
                                : "text-rose-300"
                            }
                          >
                            {forecastComparison.profitDeltaPct >= 0 ? "+" : ""}
                            {forecastComparison.profitDeltaPct}%
                          </strong>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 4. 2 Kartu Analisis Inti (Sejajar) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#0C0C10] p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-white">
                  Segmen Acara &amp; Rekomendasi
                </h2>
                <span className="text-[11px] text-zinc-500">
                  Omzet &amp; paket favorit
                </span>
              </div>

              <div className="mt-4 space-y-3.5">
                {data.breakdown.byEventType.length > 0 ? (
                  data.breakdown.byEventType.map((ev) => (
                    <div key={ev.eventType} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-white">
                          {ev.eventType}{" "}
                          <span className="font-normal text-zinc-500">
                            · {ev.bookings} event
                          </span>
                        </span>
                        <span className="shrink-0 font-medium text-zinc-200">
                          {formatRupiah(ev.revenueIdr)}{" "}
                          <span className="text-[11px] font-normal text-zinc-500">
                            ({ev.sharePct}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          style={{
                            width: `${Math.min(100, Math.max(4, ev.sharePct))}%`,
                          }}
                          className="h-full rounded-full bg-[#F4F4F5]"
                        />
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        Rekomendasi:{" "}
                        <span className="text-zinc-300">{ev.topPackage}</span>
                        {ev.topAddon && ev.topAddon !== "Tanpa Add-on Dominan"
                          ? ` + ${ev.topAddon}`
                          : ""}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-zinc-500">
                    Belum ada transaksi pemasukan pada periode ini.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0C0C10] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Ringkasan Produk &amp; Biaya
                </h2>

                <div className="inline-flex rounded-lg border border-white/10 bg-[#070709] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setRightCardTab("package")}
                    className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                      rightCardTab === "package"
                        ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Paket
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightCardTab("addon")}
                    className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                      rightCardTab === "addon"
                        ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Add-on
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightCardTab("expense")}
                    className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                      rightCardTab === "expense"
                        ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Pengeluaran
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3.5">
                {rightCardTab === "package" &&
                  (data.breakdown.byPackage.length > 0 ? (
                    data.breakdown.byPackage.map((pkg) => (
                      <div key={pkg.name} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-medium text-white">
                            {pkg.name}{" "}
                            <span className="font-normal text-zinc-500">
                              · {pkg.bookings}x
                            </span>
                          </span>
                          <span className="shrink-0 text-zinc-200">
                            {formatRupiah(pkg.revenueIdr)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            style={{
                              width: `${Math.min(100, Math.max(4, pkg.sharePct))}%`,
                            }}
                            className="h-full rounded-full bg-emerald-400/80"
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-zinc-500">
                      Belum ada transaksi paket pada periode ini.
                    </p>
                  ))}

                {rightCardTab === "addon" &&
                  (data.breakdown.byAddon.length > 0 ? (
                    data.breakdown.byAddon.map((ad) => (
                      <div key={ad.name} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-medium text-white">
                            {ad.name}{" "}
                            <span className="font-normal text-zinc-500">
                              · {ad.qty} qty
                            </span>
                          </span>
                          <span className="shrink-0 text-zinc-200">
                            {formatRupiah(ad.revenueIdr)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            style={{
                              width: `${Math.min(100, Math.max(4, ad.sharePct))}%`,
                            }}
                            className="h-full rounded-full bg-zinc-300"
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-zinc-500">
                      Belum ada data add-on pada periode ini.
                    </p>
                  ))}

                {rightCardTab === "expense" &&
                  (data.breakdown.byExpenseCategory.length > 0 ? (
                    data.breakdown.byExpenseCategory.map((ex) => (
                      <div key={ex.subCategory} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-medium text-zinc-200">
                            {ex.subCategory}{" "}
                            <span className="font-normal text-zinc-500">
                              ({ex.sharePct}%)
                            </span>
                          </span>
                          <span className="shrink-0 text-zinc-200">
                            {formatRupiah(ex.totalIdr)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            style={{
                              width: `${Math.min(100, Math.max(3, ex.sharePct))}%`,
                            }}
                            className="h-full rounded-full bg-rose-400/70"
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-zinc-500">
                      Belum ada pengeluaran tercatat pada periode ini.
                    </p>
                  ))}
              </div>
            </div>
          </div>
        </>
      ) : null}

      {/* Modal 1: Catat Transaksi Langsung (Live Web Admin) */}
      {addTxModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setAddTxModalOpen(false)}
        >
          <form
            onSubmit={handleAddTransaction}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-white/15 bg-[#0C0C10] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Catat Transaksi Live
              </h2>
              <button
                type="button"
                onClick={() => setAddTxModalOpen(false)}
                aria-label="Tutup"
                className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#070709] p-1 text-xs">
              {(["Pemasukan", "Pengeluaran"] as const).map((kat) => (
                <button
                  key={kat}
                  type="button"
                  onClick={() => {
                    setTxKategori(kat);
                    const nextSub =
                      kat === "Pemasukan"
                        ? INCOME_SUBCATEGORIES[0]
                        : EXPENSE_SUBCATEGORIES[0];
                    setTxSubKategori(nextSub);
                    setTxItemDeskripsi(
                      kat === "Pemasukan"
                        ? "Paket 4,5 Jam (300 strip)"
                        : "Biaya Operasional"
                    );
                  }}
                  className={`rounded-lg py-2 font-medium transition cursor-pointer ${
                    txKategori === kat
                      ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {kat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400">Tanggal</label>
                <input
                  type="date"
                  required
                  value={txTanggal}
                  onChange={(e) => setTxTanggal(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#070709] px-2.5 text-xs text-white outline-none focus:border-white/40"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400">
                  Sub-Kategori
                </label>
                <select
                  value={txSubKategori}
                  onChange={(e) => setTxSubKategori(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#070709] px-2.5 text-xs text-white outline-none focus:border-white/40"
                >
                  {(txKategori === "Pemasukan"
                    ? INCOME_SUBCATEGORIES
                    : EXPENSE_SUBCATEGORIES
                  ).map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400">
                Deskripsi Item / Paket
              </label>
              <input
                type="text"
                required
                value={txItemDeskripsi}
                onChange={(e) => setTxItemDeskripsi(e.target.value)}
                placeholder="Contoh: Paket 4,5 Jam (300 strip)"
                className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#070709] px-3 text-xs text-white outline-none focus:border-white/40"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={txNominal}
                  onChange={(e) => setTxNominal(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#070709] px-3 text-xs text-white outline-none focus:border-white/40"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400">
                  Metode Bayar
                </label>
                <select
                  value={txMetode}
                  onChange={(e) => setTxMetode(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#070709] px-2.5 text-xs text-white outline-none focus:border-white/40"
                >
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="QRIS">QRIS</option>
                  <option value="Tunai">Tunai</option>
                </select>
              </div>
            </div>

            {txKategori === "Pemasukan" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-zinc-400">
                    Jenis Acara
                  </label>
                  <select
                    value={txJenisAcara}
                    onChange={(e) => setTxJenisAcara(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#070709] px-2.5 text-xs text-white outline-none focus:border-white/40"
                  >
                    {EVENT_TYPE_PRESETS.map((ev) => (
                      <option key={ev} value={ev}>
                        {ev}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400">
                    ID Booking (Opsional)
                  </label>
                  <input
                    type="text"
                    value={txIdBooking}
                    onChange={(e) => setTxIdBooking(e.target.value)}
                    placeholder="SWF-030"
                    className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#070709] px-3 text-xs text-white outline-none focus:border-white/40"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={savingTx}
              className="h-10 w-full rounded-xl bg-[#F4F4F5] text-xs font-semibold text-[#070709] transition hover:bg-white disabled:opacity-40 cursor-pointer"
            >
              {savingTx ? "Menyimpan..." : "Simpan ke Data Live"}
            </button>
          </form>
        </div>
      )}

      {/* Modal 2: Integrasi Desktop App & CSV ASAH */}
      {manageModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setManageModalOpen(false)}
        >
          <div
            className="w-full max-w-lg space-y-4 rounded-2xl border border-white/15 bg-[#0C0C10] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Integrasi Live &amp; CSV ASAH
              </h2>
              <button
                type="button"
                onClick={() => setManageModalOpen(false)}
                aria-label="Tutup"
                className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#070709] p-1 text-xs">
              <button
                type="button"
                onClick={() => setManageTab("sync")}
                className={`rounded-lg py-2 font-medium transition cursor-pointer ${
                  manageTab === "sync"
                    ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Integrasi App &amp; Web
              </button>
              <button
                type="button"
                onClick={() => setManageTab("csv")}
                className={`rounded-lg py-2 font-medium transition cursor-pointer ${
                  manageTab === "csv"
                    ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                CSV ASAH (Dummy)
              </button>
            </div>

            {manageTab === "sync" ? (
              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-white/10 bg-[#070709] p-3">
                    <div className="text-[11px] text-zinc-400">
                      Dari Desktop App
                    </div>
                    <div className="mt-1 font-serif text-xl text-white">
                      {data?.liveSync.boothAppCount ?? 0}{" "}
                      <span className="font-sans text-[11px] text-zinc-500">
                        tx
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#070709] p-3">
                    <div className="text-[11px] text-zinc-400">
                      Dari Admin Website
                    </div>
                    <div className="mt-1 font-serif text-xl text-white">
                      {data?.liveSync.webAdminCount ?? 0}{" "}
                      <span className="font-sans text-[11px] text-zinc-500">
                        tx
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-white/10 bg-[#070709] p-3.5">
                  <div className="text-[11px] font-medium text-zinc-300">
                    Endpoint API untuk Desktop App (Header: `x-booth-api-key`)
                  </div>
                  {[
                    {
                      label: "POST Sync Transaksi",
                      url: `${originBase}/api/booth/transactions`,
                    },
                    {
                      label: "GET Analitik App",
                      url: `${originBase}/api/booth/analytics`,
                    },
                    {
                      label: "GET Rekomendasi Web",
                      url: `${originBase}/api/recommendations`,
                    },
                  ].map((ep) => (
                    <div
                      key={ep.label}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] text-zinc-500">
                          {ep.label}
                        </div>
                        <div className="truncate font-mono text-[11px] text-zinc-200">
                          {ep.url}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyText(ep.label, ep.url)}
                        className="shrink-0 rounded-md border border-white/12 px-2 py-1 text-[10px] text-zinc-300 hover:border-white/30 hover:text-white cursor-pointer"
                      >
                        {copiedEndpoint === ep.label ? (
                          <Check className="h-3 w-3 text-emerald-300" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <a
                    href="/api/admin/analytics?format=csv&mode=live"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-[11px] text-zinc-200 hover:border-white/35 hover:text-white"
                  >
                    <Download className="h-3 w-3" />
                    Export Data Live ke CSV
                  </a>
                  {data && data.liveSync.totalLiveTransactions > 0 && (
                    <button
                      type="button"
                      onClick={() => handleReset("live")}
                      disabled={resetting}
                      className="inline-flex items-center gap-1 text-[11px] text-rose-300 hover:text-rose-200 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Kosongkan Live
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3.5 text-xs">
                <p className="text-zinc-400">
                  Mode CSV tetap disediakan khusus untuk kebutuhan dummy /
                  pengumpulan tugas Data Science ASAH.
                </p>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => txFileInputRef.current?.click()}
                    disabled={
                      uploadingKind !== null ||
                      (data ? !data.storageAvailable : false)
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F4F4F5] px-4 py-2.5 text-xs font-semibold text-[#070709] transition hover:bg-white disabled:opacity-40 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingKind === "transactions"
                      ? "Mengunggah CSV..."
                      : "Upload CSV Transaksi (ASAH)"}
                  </button>

                  <button
                    type="button"
                    onClick={() => forecastFileInputRef.current?.click()}
                    disabled={
                      uploadingKind !== null ||
                      (data ? !data.storageAvailable : false)
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#070709] px-4 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white disabled:opacity-40 cursor-pointer"
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    {uploadingKind === "forecast"
                      ? "Mengunggah Prediksi..."
                      : "Upload CSV Prediksi DS (Opsional)"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsvFile(
                          "template_transaksi_swf.csv",
                          TRANSACTION_TEMPLATE_CSV
                        )
                      }
                      className="inline-flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      Template Transaksi
                    </button>
                    <span className="text-zinc-600">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsvFile(
                          "template_prediksi_ds_swf.csv",
                          FORECAST_TEMPLATE_CSV
                        )
                      }
                      className="inline-flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      Template Prediksi
                    </button>
                  </div>

                  {data &&
                    (data.source === "blob-csv" ||
                      data.source === "local-csv" ||
                      data.forecastSource === "ds-csv") && (
                      <button
                        type="button"
                        onClick={() => handleReset("all")}
                        disabled={resetting}
                        className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset CSV Bawaan
                      </button>
                    )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
