import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";
import {
  getCmsStorageMode,
  isCmsStorageAvailable,
  isLocalDevCmsAllowed,
} from "@/lib/site-config";

/**
 * Data Science & Live Operational Analytics Engine
 *
 * Supports two seamlessly integrated data modes:
 * 1. `live`: Real-time transactions synced directly from Desktop Photobooth App (`POST /api/booth/transactions`)
 *            and Website Admin (`+ Transaksi` for WhatsApp bookings & operational expenses).
 *            Stored in Vercel Blob under `cms/ds-analytics-live.json` (isolated from 7-day `sessions/` Cron).
 * 2. `csv`:  CSV dataset (for Capstone ASAH dummy requirement or DS notebook exports),
 *            stored in `cms/ds-analytics-transactions.json` or fallback `data-science/data/data_transaksi_photobooth.csv`.
 */

const LIVE_LEDGER_BLOB_PATH = "cms/ds-analytics-live.json";
const TRANSACTIONS_BLOB_PATH = "cms/ds-analytics-transactions.json";
const FORECAST_BLOB_PATH = "cms/ds-analytics-forecast.json";

const LOCAL_LIVE_LEDGER_FILE = path.join(
  process.cwd(),
  ".local-cms",
  "ds-analytics-live.json"
);
const LOCAL_TRANSACTIONS_FILE = path.join(
  process.cwd(),
  ".local-cms",
  "ds-analytics-transactions.json"
);
const LOCAL_FORECAST_FILE = path.join(
  process.cwd(),
  ".local-cms",
  "ds-analytics-forecast.json"
);

const DEFAULT_CSV_FILE = path.join(
  process.cwd(),
  "data-science",
  "data",
  "data_transaksi_photobooth.csv"
);
const FALLBACK_DICTIONARY_FILE = path.join(
  process.cwd(),
  "data-science",
  "docs",
  "data_dictionary.md"
);

export type AnalyticsDataMode = "auto" | "live" | "csv";

export interface TransactionRow {
  idTransaksi: string;
  tanggal: string;
  jam: string;
  kategori: "Pemasukan" | "Pengeluaran" | string;
  subKategori: string;
  itemDeskripsi: string;
  idBooking: string;
  jenisAcara: string;
  jumlahQty: number;
  hargaSatuan: number;
  kodePromo: string;
  diskonIdr: number;
  metodePembayaran: string;
  nominalIdr: number;
  sumberData: string;
}

export interface IncomingTransactionInput {
  idTransaksi?: string;
  id?: string;
  tanggal?: string;
  date?: string;
  timestamp?: string;
  jam?: string;
  time?: string;
  kategori?: string;
  category?: string;
  subKategori?: string;
  subCategory?: string;
  itemDeskripsi?: string;
  description?: string;
  item?: string;
  idBooking?: string;
  bookingId?: string;
  sessionCode?: string;
  jenisAcara?: string;
  eventType?: string;
  eventName?: string;
  jumlahQty?: number | string;
  qty?: number | string;
  printCount?: number | string;
  hargaSatuan?: number | string;
  unitPrice?: number | string;
  kodePromo?: string;
  promoCode?: string;
  voucherCode?: string;
  diskonIdr?: number | string;
  discountIdr?: number | string;
  discount?: number | string;
  metodePembayaran?: string;
  paymentMethod?: string;
  nominalIdr?: number | string;
  amount?: number | string;
  totalIdr?: number | string;
  sumberData?: string;
  source?: string;
}

export interface ForecastCsvRow {
  month: string;
  label: string;
  revenueIdr: number;
  expenseIdr: number;
  profitIdr: number;
  bookings: number;
  model: string;
  note: string;
}

export interface MonthlyMetric {
  month: string;
  label: string;
  revenueIdr: number;
  expenseIdr: number;
  profitIdr: number;
  bookings: number;
  transactions: number;
  isForecast: boolean;
  model?: string;
  note?: string;
}

export interface EventTypeBreakdown {
  eventType: string;
  bookings: number;
  revenueIdr: number;
  sharePct: number;
  topPackage: string;
  topAddon: string;
  avgRevenueIdr: number;
}

export interface PackageBreakdown {
  name: string;
  bookings: number;
  qty: number;
  revenueIdr: number;
  sharePct: number;
}

export interface AddonBreakdown {
  name: string;
  qty: number;
  revenueIdr: number;
  sharePct: number;
}

export interface ExpenseBreakdown {
  subCategory: string;
  transactions: number;
  totalIdr: number;
  sharePct: number;
}

export interface PaymentMethodBreakdown {
  method: string;
  transactions: number;
  totalIdr: number;
  sharePct: number;
}

export interface PromoBreakdown {
  promoCode: string;
  usageCount: number;
  totalDiscountIdr: number;
  generatedRevenueIdr: number;
}

export interface BusinessInsight {
  id: string;
  category: "revenue" | "cost" | "promo" | "growth";
  priority: "high" | "medium";
  title: string;
  summary: string;
  action: string;
}

export interface EventRecommendation {
  eventType: string;
  bookings: number;
  recommendedPackage: string;
  recommendedAddon: string;
  avgRevenueIdr: number;
  sharePct: number;
}

export interface LiveSyncStats {
  totalLiveTransactions: number;
  boothAppCount: number;
  webAdminCount: number;
  lastSyncedAtIso?: string;
}

export interface DsAnalyticsPayload {
  storageMode: "blob" | "local" | "unconfigured";
  storageAvailable: boolean;
  activeMode: "live" | "csv";
  requestedMode: AnalyticsDataMode;
  source: "live-integrated" | "blob-csv" | "local-csv" | "default-csv";
  fileName: string;
  updatedAtIso?: string;
  liveSync: LiveSyncStats;
  forecastSource: "ds-csv" | "auto-trend";
  forecastFileName?: string;
  forecastUpdatedAtIso?: string;
  dataQuality: {
    totalRows: number;
    skippedRows: number;
    hasDummyData: boolean;
    hasRealData: boolean;
    sources: string[];
  };
  availableMonths: { month: string; label: string }[];
  selectedMonth: string;
  period: {
    start: string;
    end: string;
    label: string;
  };
  kpi: {
    totalRevenueIdr: number;
    totalExpenseIdr: number;
    netProfitIdr: number;
    profitMarginPct: number;
    totalBookings: number;
    avgOrderValueIdr: number;
    addonAttachRatePct: number;
    totalDiscountIdr: number;
    revenueGrowthPct: number | null;
  };
  monthlyTrend: MonthlyMetric[];
  nextMonthForecast: MonthlyMetric | null;
  breakdown: {
    byEventType: EventTypeBreakdown[];
    byPackage: PackageBreakdown[];
    byAddon: AddonBreakdown[];
    byExpenseCategory: ExpenseBreakdown[];
    byPaymentMethod: PaymentMethodBreakdown[];
    byPromo: PromoBreakdown[];
  };
  recommendations: {
    businessInsights: BusinessInsight[];
    packageByEventType: EventRecommendation[];
  };
  transactions: TransactionRow[];
}

interface StoredCsvEnvelope {
  fileName: string;
  uploadedAtIso: string;
  csvText: string;
}

interface StoredLiveLedger {
  updatedAtIso: string;
  transactions: TransactionRow[];
}

const MONTH_NAMES_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatMonthLabel(ym: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(ym.trim());
  if (!match) return ym;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const name = MONTH_NAMES_ID[monthIdx] ?? match[2];
  return `${name} ${year}`;
}

function getNextMonthYm(ym: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(ym.trim());
  if (!match) return ym;
  let year = Number(match[1]);
  let month = Number(match[2]) + 1;
  if (month > 12) {
    month = 1;
    year += 1;
  }
  return `${year}-${String(month).padStart(2, "0")}`;
}

function getWibNowDateAndTime(): { tanggal: string; jam: string } {
  const now = new Date();
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const timeParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  return { tanggal: dateParts, jam: timeParts };
}

function extractDateTimeFromIso(iso: string): { tanggal: string; jam: string } | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const tanggal = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
  const jam = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return { tanggal, jam };
}

function normalizeHeader(h: string): string {
  return h
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[\s\-]+/g, "_");
}

function parseNumber(raw: string | number | undefined): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  if (!raw) return 0;
  const cleaned = String(raw)
    .trim()
    .replace(/^rp\.?\s*/i, "")
    .replace(/\s+/g, "");
  if (!cleaned) return 0;

  if (/^-?\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    return Number(cleaned.replace(/\./g, "")) || 0;
  }
  const normalized = cleaned.replace(/,/g, "");
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
}

/**
 * RFC-4180 compliant CSV parser (supports quoted commas, escaped quotes, CRLF/LF).
 */
export function parseCsvMatrix(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else if (ch === "\r") {
      // ignore CR
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) {
    rows.push(row);
  }

  return rows;
}

function pickField(record: Record<string, string>, aliases: string[]): string {
  for (const alias of aliases) {
    const val = record[alias];
    if (val !== undefined && val !== "") return val;
  }
  return "";
}

function normalizeDate(raw: string): string {
  const s = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/.exec(s);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  const iso = extractDateTimeFromIso(s);
  if (iso) return iso.tanggal;
  return s;
}

function normalizeKategori(raw: string): "Pemasukan" | "Pengeluaran" | string {
  const lower = raw.trim().toLowerCase();
  if (lower === "pemasukan" || lower === "income" || lower === "revenue") {
    return "Pemasukan";
  }
  if (lower === "pengeluaran" || lower === "expense" || lower === "cost") {
    return "Pengeluaran";
  }
  return raw.trim() || "Pemasukan";
}

export function normalizeIncomingTransaction(
  input: IncomingTransactionInput,
  defaultSource: "booth_app" | "web_admin"
): TransactionRow {
  const nowWib = getWibNowDateAndTime();
  const fromIso = input.timestamp
    ? extractDateTimeFromIso(input.timestamp)
    : null;

  const rawDate = input.tanggal || input.date || fromIso?.tanggal || nowWib.tanggal;
  const tanggal = normalizeDate(rawDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    throw new Error("Format tanggal harus YYYY-MM-DD.");
  }

  const jam = (input.jam || input.time || fromIso?.jam || nowWib.jam)
    .trim()
    .slice(0, 5);

  const kategori = normalizeKategori(
    input.kategori || input.category || "Pemasukan"
  );

  const jumlahQty = Math.max(
    1,
    Math.round(parseNumber(input.jumlahQty ?? input.qty ?? input.printCount) || 1)
  );
  const diskonIdr = Math.max(
    0,
    Math.round(parseNumber(input.diskonIdr ?? input.discountIdr ?? input.discount))
  );
  const nominalRaw = Math.round(
    parseNumber(input.nominalIdr ?? input.amount ?? input.totalIdr)
  );
  const hargaSatuanRaw = Math.round(
    parseNumber(input.hargaSatuan ?? input.unitPrice)
  );
  const nominalIdr =
    nominalRaw > 0
      ? nominalRaw
      : Math.max(0, hargaSatuanRaw * jumlahQty - diskonIdr);

  if (nominalIdr <= 0) {
    throw new Error("Nominal transaksi (Nominal_IDR) harus lebih dari 0.");
  }

  const hargaSatuan =
    hargaSatuanRaw > 0
      ? hargaSatuanRaw
      : Math.round((nominalIdr + diskonIdr) / jumlahQty);

  const defaultSub =
    kategori === "Pengeluaran"
      ? "Operasional"
      : defaultSource === "booth_app"
      ? "Paket Event"
      : "Paket Event";

  const subKategori = (input.subKategori || input.subCategory || defaultSub).trim();
  const itemDeskripsi = (
    input.itemDeskripsi ||
    input.description ||
    input.item ||
    (defaultSource === "booth_app" ? "Sesi Photobooth" : subKategori)
  ).trim();

  const idBooking = (
    input.idBooking ||
    input.bookingId ||
    input.sessionCode ||
    ""
  ).trim();

  const jenisAcara = (
    input.jenisAcara ||
    input.eventType ||
    input.eventName ||
    (kategori === "Pemasukan" && defaultSource === "booth_app"
      ? "Walk-in Booth"
      : "")
  ).trim();

  const kodePromo = (
    input.kodePromo ||
    input.promoCode ||
    input.voucherCode ||
    ""
  )
    .trim()
    .toUpperCase();

  const metodePembayaran = (
    input.metodePembayaran ||
    input.paymentMethod ||
    (defaultSource === "booth_app" ? "QRIS" : "Transfer Bank")
  ).trim();

  const generatedId = `${
    defaultSource === "booth_app" ? "APP" : "WEB"
  }-${tanggal.replace(/-/g, "")}-${Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase()}`;

  const idTransaksi = (input.idTransaksi || input.id || generatedId).trim();
  const sumberData = (input.sumberData || input.source || defaultSource).trim();

  return {
    idTransaksi,
    tanggal,
    jam,
    kategori,
    subKategori,
    itemDeskripsi,
    idBooking,
    jenisAcara,
    jumlahQty,
    hargaSatuan,
    kodePromo,
    diskonIdr,
    metodePembayaran,
    nominalIdr,
    sumberData,
  };
}

export function serializeTransactionsToCsv(rows: TransactionRow[]): string {
  const header =
    "ID_Transaksi,Tanggal,Jam,Kategori,Sub_Kategori,Item_Deskripsi,ID_Booking,Jenis_Acara,Jumlah_Qty,Harga_Satuan,Kode_Promo,Diskon_IDR,Metode_Pembayaran,Nominal_IDR,sumber_data";

  const escapeCell = (val: string | number): string => {
    const s = String(val ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = rows.map((r) =>
    [
      r.idTransaksi,
      r.tanggal,
      r.jam,
      r.kategori,
      r.subKategori,
      r.itemDeskripsi,
      r.idBooking,
      r.jenisAcara,
      r.jumlahQty,
      r.hargaSatuan,
      r.kodePromo,
      r.diskonIdr,
      r.metodePembayaran,
      r.nominalIdr,
      r.sumberData,
    ]
      .map(escapeCell)
      .join(",")
  );

  return [header, ...lines].join("\n");
}

export function parseTransactionCsv(csvText: string): {
  rows: TransactionRow[];
  skippedRows: number;
} {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    throw new Error("File CSV kosong atau hanya berisi header.");
  }

  let headerIdx = 0;
  for (let i = 0; i < Math.min(matrix.length, 5); i++) {
    const normalized = matrix[i].map(normalizeHeader);
    const hasTanggal = normalized.some((h) =>
      ["tanggal", "date", "tgl"].includes(h)
    );
    const hasNominal = normalized.some((h) =>
      ["nominal_idr", "nominal", "amount", "total_idr"].includes(h)
    );
    if (hasTanggal && hasNominal) {
      headerIdx = i;
      break;
    }
  }

  const headers = matrix[headerIdx].map(normalizeHeader);
  const hasTanggal = headers.some((h) =>
    ["tanggal", "date", "tgl"].includes(h)
  );
  const hasKategori = headers.some((h) =>
    ["kategori", "category", "tipe", "type"].includes(h)
  );
  const hasNominal = headers.some((h) =>
    ["nominal_idr", "nominal", "amount", "total_idr"].includes(h)
  );

  if (!hasTanggal || !hasKategori || !hasNominal) {
    throw new Error(
      "Format kolom CSV transaksi tidak sesuai. Minimal harus memiliki kolom: Tanggal, Kategori, dan Nominal_IDR."
    );
  }

  const rows: TransactionRow[] = [];
  let skippedRows = 0;

  for (let i = headerIdx + 1; i < matrix.length; i++) {
    const cells = matrix[i];
    const rec: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      rec[headers[c]] = cells[c] ?? "";
    }

    const tanggal = normalizeDate(pickField(rec, ["tanggal", "date", "tgl"]));
    const kategori = normalizeKategori(
      pickField(rec, ["kategori", "category", "tipe", "type"])
    );
    const nominalIdr = parseNumber(
      pickField(rec, ["nominal_idr", "nominal", "amount", "total_idr"])
    );

    if (!tanggal || !kategori || nominalIdr <= 0) {
      skippedRows += 1;
      continue;
    }

    rows.push({
      idTransaksi:
        pickField(rec, ["id_transaksi", "transaction_id", "id"]) ||
        `TX-${String(i).padStart(3, "0")}`,
      tanggal,
      jam: pickField(rec, ["jam", "time"]),
      kategori,
      subKategori:
        pickField(rec, ["sub_kategori", "sub_category", "subkategori"]) ||
        "Lainnya",
      itemDeskripsi:
        pickField(rec, ["item_deskripsi", "deskripsi", "item", "description"]) ||
        "-",
      idBooking: pickField(rec, ["id_booking", "booking_id"]),
      jenisAcara: pickField(rec, ["jenis_acara", "event_type", "acara"]),
      jumlahQty: Math.max(
        1,
        parseNumber(pickField(rec, ["jumlah_qty", "qty", "jumlah"])) || 1
      ),
      hargaSatuan: parseNumber(
        pickField(rec, ["harga_satuan", "unit_price", "harga"])
      ),
      kodePromo: pickField(rec, ["kode_promo", "promo_code", "promo"]),
      diskonIdr: parseNumber(
        pickField(rec, ["diskon_idr", "diskon", "discount_idr", "discount"])
      ),
      metodePembayaran:
        pickField(rec, ["metode_pembayaran", "payment_method", "metode"]) ||
        "Lainnya",
      nominalIdr,
      sumberData:
        pickField(rec, ["sumber_data", "source", "data_source"]) || "csv",
    });
  }

  if (rows.length === 0) {
    throw new Error(
      "Tidak ada baris transaksi valid yang dapat dibaca dari file CSV."
    );
  }

  return { rows, skippedRows };
}

export function parseForecastCsv(csvText: string): ForecastCsvRow[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    throw new Error("File CSV prediksi kosong atau hanya berisi header.");
  }

  const headers = matrix[0].map(normalizeHeader);
  const hasMonth = headers.some((h) =>
    ["bulan", "month", "periode", "period"].includes(h)
  );
  const hasRev = headers.some((h) =>
    [
      "prediksi_pemasukan_idr",
      "prediksi_pemasukan",
      "predicted_revenue_idr",
      "revenue_idr",
      "pemasukan_idr",
    ].includes(h)
  );

  if (!hasMonth || !hasRev) {
    throw new Error(
      "Format kolom CSV prediksi tidak sesuai. Minimal harus memiliki kolom: Bulan dan Prediksi_Pemasukan_IDR."
    );
  }

  const results: ForecastCsvRow[] = [];

  for (let i = 1; i < matrix.length; i++) {
    const cells = matrix[i];
    const rec: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      rec[headers[c]] = cells[c] ?? "";
    }

    const rawMonth = pickField(rec, ["bulan", "month", "periode", "period"]);
    const month = rawMonth.slice(0, 7);
    const revenueIdr = Math.round(
      parseNumber(
        pickField(rec, [
          "prediksi_pemasukan_idr",
          "prediksi_pemasukan",
          "predicted_revenue_idr",
          "revenue_idr",
          "pemasukan_idr",
        ])
      )
    );
    const expenseIdr = Math.round(
      parseNumber(
        pickField(rec, [
          "prediksi_pengeluaran_idr",
          "prediksi_pengeluaran",
          "predicted_expense_idr",
          "expense_idr",
          "pengeluaran_idr",
        ])
      )
    );
    const bookings = Math.round(
      parseNumber(
        pickField(rec, [
          "prediksi_booking",
          "predicted_bookings",
          "bookings",
          "booking",
        ])
      )
    );

    if (!/^\d{4}-\d{2}$/.test(month) || revenueIdr <= 0) continue;

    results.push({
      month,
      label: formatMonthLabel(month),
      revenueIdr,
      expenseIdr,
      profitIdr: revenueIdr - expenseIdr,
      bookings,
      model: pickField(rec, ["model", "algoritma", "algorithm"]) || "Model DS",
      note: pickField(rec, ["catatan", "notes", "note", "keterangan"]),
    });
  }

  if (results.length === 0) {
    throw new Error(
      "Tidak ada baris prediksi valid. Gunakan format Bulan YYYY-MM (contoh: 2026-12)."
    );
  }

  return results.sort((a, b) => a.month.localeCompare(b.month));
}

async function readJsonFromStorage<T>(
  blobPath: string,
  localPath: string
): Promise<{ data: T | null; storage: "blob" | "local" | null }> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { blobs } = await list({ prefix: blobPath, limit: 1 });
      const found = blobs.find((b) => b.pathname === blobPath);
      if (found?.url) {
        const res = await fetch(found.url, { cache: "no-store" });
        if (res.ok) {
          return { data: (await res.json()) as T, storage: "blob" };
        }
      }
    } catch {
      return { data: null, storage: null };
    }
  } else if (isLocalDevCmsAllowed()) {
    try {
      const raw = await readFile(localPath, "utf8");
      return { data: JSON.parse(raw) as T, storage: "local" };
    } catch {
      return { data: null, storage: null };
    }
  }
  return { data: null, storage: null };
}

async function writeJsonToStorage<T>(
  blobPath: string,
  localPath: string,
  payload: T
): Promise<void> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    await put(blobPath, JSON.stringify(payload), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
    });
  } else if (isLocalDevCmsAllowed()) {
    await mkdir(path.dirname(localPath), { recursive: true });
    await writeFile(localPath, JSON.stringify(payload, null, 2), "utf8");
  } else {
    throw new Error("BLOB_READ_WRITE_TOKEN belum terhubung di Vercel.");
  }
}

async function deleteFromStorage(
  blobPath: string,
  localPath: string
): Promise<void> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { blobs } = await list({ prefix: blobPath, limit: 1 });
      const found = blobs.find((b) => b.pathname === blobPath);
      if (found?.url) await del(found.url);
    } catch {
      // ignore
    }
  } else if (isLocalDevCmsAllowed()) {
    try {
      await unlink(localPath);
    } catch {
      // ignore
    }
  }
}

async function readDefaultTransactionCsv(): Promise<{
  csvText: string;
  fileName: string;
}> {
  try {
    const text = await readFile(DEFAULT_CSV_FILE, "utf8");
    return { csvText: text, fileName: "data_transaksi_photobooth.csv" };
  } catch {
    const text = await readFile(FALLBACK_DICTIONARY_FILE, "utf8");
    return { csvText: text, fileName: "data_transaksi_photobooth_dummy_v3.csv" };
  }
}

async function readLiveLedger(): Promise<StoredLiveLedger> {
  const { data } = await readJsonFromStorage<StoredLiveLedger>(
    LIVE_LEDGER_BLOB_PATH,
    LOCAL_LIVE_LEDGER_FILE
  );
  if (data && Array.isArray(data.transactions)) {
    return data;
  }
  return { updatedAtIso: "", transactions: [] };
}

function buildLiveSyncStats(ledger: StoredLiveLedger): LiveSyncStats {
  let boothAppCount = 0;
  let webAdminCount = 0;
  for (const tx of ledger.transactions) {
    if (tx.sumberData === "booth_app") boothAppCount += 1;
    else webAdminCount += 1;
  }
  return {
    totalLiveTransactions: ledger.transactions.length,
    boothAppCount,
    webAdminCount,
    lastSyncedAtIso: ledger.updatedAtIso || undefined,
  };
}

function projectLinearNext(values: number[]): number {
  const n = values.length;
  if (n === 0) return 0;
  if (n === 1) return Math.round(values[0]);

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumX2 += i * i;
  }
  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return Math.round(sumY / n);
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return Math.max(0, Math.round(intercept + slope * n));
}

function roundPct(part: number, total: number): number {
  if (!total || !Number.isFinite(part / total)) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function computeAnalytics(params: {
  allRows: TransactionRow[];
  skippedRows: number;
  selectedMonth: string;
  activeMode: "live" | "csv";
  requestedMode: AnalyticsDataMode;
  source: "live-integrated" | "blob-csv" | "local-csv" | "default-csv";
  fileName: string;
  updatedAtIso?: string;
  liveSync: LiveSyncStats;
  dsForecasts: ForecastCsvRow[] | null;
  forecastFileName?: string;
  forecastUpdatedAtIso?: string;
}): DsAnalyticsPayload {
  const {
    allRows,
    skippedRows,
    activeMode,
    requestedMode,
    source,
    fileName,
    updatedAtIso,
    liveSync,
    dsForecasts,
    forecastFileName,
    forecastUpdatedAtIso,
  } = params;

  const monthMap = new Map<
    string,
    {
      revenueIdr: number;
      expenseIdr: number;
      bookings: Set<string>;
      transactions: number;
    }
  >();

  for (const r of allRows) {
    const ym = r.tanggal.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(ym)) continue;
    let bucket = monthMap.get(ym);
    if (!bucket) {
      bucket = {
        revenueIdr: 0,
        expenseIdr: 0,
        bookings: new Set<string>(),
        transactions: 0,
      };
      monthMap.set(ym, bucket);
    }
    bucket.transactions += 1;
    if (r.kategori === "Pemasukan") {
      bucket.revenueIdr += r.nominalIdr;
      bucket.bookings.add(r.idBooking || r.idTransaksi);
    } else if (r.kategori === "Pengeluaran") {
      bucket.expenseIdr += r.nominalIdr;
    }
  }

  const sortedMonths = Array.from(monthMap.keys()).sort();
  const availableMonths = sortedMonths.map((month) => ({
    month,
    label: formatMonthLabel(month),
  }));

  const selectedMonth =
    params.selectedMonth !== "all" && sortedMonths.includes(params.selectedMonth)
      ? params.selectedMonth
      : "all";

  const filteredRows =
    selectedMonth === "all"
      ? allRows
      : allRows.filter((r) => r.tanggal.startsWith(selectedMonth));

  const sourceSet = new Set(
    filteredRows.map((r) => r.sumberData.trim().toLowerCase()).filter(Boolean)
  );
  const sources = Array.from(sourceSet);
  const hasDummyData = sources.some((s) => s.includes("dummy"));
  const hasRealData = sources.some((s) => !s.includes("dummy"));

  const sortedDates = filteredRows
    .map((r) => r.tanggal)
    .filter(Boolean)
    .sort();
  const periodStart = sortedDates[0] ?? "-";
  const periodEnd = sortedDates[sortedDates.length - 1] ?? "-";
  const periodLabel =
    selectedMonth !== "all"
      ? formatMonthLabel(selectedMonth)
      : sortedMonths.length > 1
      ? `${formatMonthLabel(sortedMonths[0])} – ${formatMonthLabel(
          sortedMonths[sortedMonths.length - 1]
        )}`
      : sortedMonths[0]
      ? formatMonthLabel(sortedMonths[0])
      : "Belum ada transaksi";

  let totalRevenueIdr = 0;
  let totalExpenseIdr = 0;
  let totalDiscountIdr = 0;

  const bookingIds = new Set<string>();
  const bookingWithAddonIds = new Set<string>();

  const eventMap = new Map<
    string,
    {
      bookings: Set<string>;
      revenueIdr: number;
      packages: Map<string, number>;
      addons: Map<string, number>;
    }
  >();
  const packageMap = new Map<
    string,
    { bookings: Set<string>; qty: number; revenueIdr: number }
  >();
  const addonMap = new Map<string, { qty: number; revenueIdr: number }>();
  const expenseMap = new Map<
    string,
    { transactions: number; totalIdr: number }
  >();
  const paymentMap = new Map<
    string,
    { transactions: number; totalIdr: number }
  >();
  const promoMap = new Map<
    string,
    { usageCount: number; totalDiscountIdr: number; generatedRevenueIdr: number }
  >();

  for (const r of filteredRows) {
    if (r.kategori === "Pemasukan") {
      totalRevenueIdr += r.nominalIdr;
      totalDiscountIdr += r.diskonIdr;
      const bookingKey = r.idBooking || r.idTransaksi;
      bookingIds.add(bookingKey);

      const pm = paymentMap.get(r.metodePembayaran) ?? {
        transactions: 0,
        totalIdr: 0,
      };
      pm.transactions += 1;
      pm.totalIdr += r.nominalIdr;
      paymentMap.set(r.metodePembayaran, pm);

      if (r.kodePromo) {
        const promo = promoMap.get(r.kodePromo) ?? {
          usageCount: 0,
          totalDiscountIdr: 0,
          generatedRevenueIdr: 0,
        };
        promo.usageCount += 1;
        promo.totalDiscountIdr += r.diskonIdr;
        promo.generatedRevenueIdr += r.nominalIdr;
        promoMap.set(r.kodePromo, promo);
      }

      const subLower = r.subKategori.toLowerCase();
      const isAddon = subLower.includes("add");
      const isPackage = !isAddon;

      if (isAddon) {
        bookingWithAddonIds.add(bookingKey);
        const ad = addonMap.get(r.itemDeskripsi) ?? { qty: 0, revenueIdr: 0 };
        ad.qty += r.jumlahQty;
        ad.revenueIdr += r.nominalIdr;
        addonMap.set(r.itemDeskripsi, ad);
      } else {
        const pk = packageMap.get(r.itemDeskripsi) ?? {
          bookings: new Set<string>(),
          qty: 0,
          revenueIdr: 0,
        };
        pk.bookings.add(bookingKey);
        pk.qty += r.jumlahQty;
        pk.revenueIdr += r.nominalIdr;
        packageMap.set(r.itemDeskripsi, pk);
      }

      if (r.jenisAcara) {
        const ev = eventMap.get(r.jenisAcara) ?? {
          bookings: new Set<string>(),
          revenueIdr: 0,
          packages: new Map<string, number>(),
          addons: new Map<string, number>(),
        };
        ev.bookings.add(bookingKey);
        ev.revenueIdr += r.nominalIdr;
        if (isPackage) {
          ev.packages.set(
            r.itemDeskripsi,
            (ev.packages.get(r.itemDeskripsi) ?? 0) + 1
          );
        } else {
          ev.addons.set(
            r.itemDeskripsi,
            (ev.addons.get(r.itemDeskripsi) ?? 0) + r.jumlahQty
          );
        }
        eventMap.set(r.jenisAcara, ev);
      }
    } else if (r.kategori === "Pengeluaran") {
      totalExpenseIdr += r.nominalIdr;
      const ex = expenseMap.get(r.subKategori) ?? {
        transactions: 0,
        totalIdr: 0,
      };
      ex.transactions += 1;
      ex.totalIdr += r.nominalIdr;
      expenseMap.set(r.subKategori, ex);
    }
  }

  const netProfitIdr = totalRevenueIdr - totalExpenseIdr;
  const profitMarginPct = roundPct(netProfitIdr, totalRevenueIdr);
  const totalBookings = bookingIds.size;
  const avgOrderValueIdr =
    totalBookings > 0 ? Math.round(totalRevenueIdr / totalBookings) : 0;
  const addonAttachRatePct = roundPct(bookingWithAddonIds.size, totalBookings);

  const historicalTrend: MonthlyMetric[] = sortedMonths.map((month) => {
    const b = monthMap.get(month)!;
    return {
      month,
      label: formatMonthLabel(month),
      revenueIdr: b.revenueIdr,
      expenseIdr: b.expenseIdr,
      profitIdr: b.revenueIdr - b.expenseIdr,
      bookings: b.bookings.size,
      transactions: b.transactions,
      isForecast: false,
    };
  });

  let revenueGrowthPct: number | null = null;
  if (selectedMonth !== "all") {
    const idx = historicalTrend.findIndex((m) => m.month === selectedMonth);
    if (idx > 0 && historicalTrend[idx - 1].revenueIdr > 0) {
      const prev = historicalTrend[idx - 1].revenueIdr;
      const curr = historicalTrend[idx].revenueIdr;
      revenueGrowthPct = Math.round(((curr - prev) / prev) * 1000) / 10;
    }
  } else if (historicalTrend.length >= 2) {
    const prev = historicalTrend[historicalTrend.length - 2].revenueIdr;
    const curr = historicalTrend[historicalTrend.length - 1].revenueIdr;
    if (prev > 0) {
      revenueGrowthPct = Math.round(((curr - prev) / prev) * 1000) / 10;
    }
  }

  let forecastMetrics: MonthlyMetric[] = [];
  const forecastSource: "ds-csv" | "auto-trend" =
    dsForecasts && dsForecasts.length > 0 && activeMode === "csv"
      ? "ds-csv"
      : "auto-trend";

  if (forecastSource === "ds-csv" && dsForecasts) {
    forecastMetrics = dsForecasts.map((f) => ({
      month: f.month,
      label: f.label,
      revenueIdr: f.revenueIdr,
      expenseIdr: f.expenseIdr,
      profitIdr: f.profitIdr,
      bookings: f.bookings,
      transactions: 0,
      isForecast: true,
      model: f.model,
      note: f.note || undefined,
    }));
  } else if (historicalTrend.length > 0) {
    const lastMonth = historicalTrend[historicalTrend.length - 1].month;
    const nextMonth = getNextMonthYm(lastMonth);
    const predRev = projectLinearNext(historicalTrend.map((m) => m.revenueIdr));
    const predExp = projectLinearNext(historicalTrend.map((m) => m.expenseIdr));
    const predBookings = Math.max(
      1,
      projectLinearNext(historicalTrend.map((m) => m.bookings))
    );
    forecastMetrics = [
      {
        month: nextMonth,
        label: formatMonthLabel(nextMonth),
        revenueIdr: predRev,
        expenseIdr: predExp,
        profitIdr: predRev - predExp,
        bookings: predBookings,
        transactions: 0,
        isForecast: true,
        model: "Proyeksi Regresi Linear",
      },
    ];
  }

  const monthlyTrend = [...historicalTrend, ...forecastMetrics];
  const nextMonthForecast = forecastMetrics[0] ?? null;

  const byEventType: EventTypeBreakdown[] = Array.from(eventMap.entries())
    .map(([eventType, info]) => {
      const topPackage =
        Array.from(info.packages.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ??
        "-";
      const topAddon =
        Array.from(info.addons.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ??
        "Tanpa Add-on Dominan";
      const bookings = info.bookings.size;
      return {
        eventType,
        bookings,
        revenueIdr: info.revenueIdr,
        sharePct: roundPct(info.revenueIdr, totalRevenueIdr),
        topPackage,
        topAddon,
        avgRevenueIdr: bookings > 0 ? Math.round(info.revenueIdr / bookings) : 0,
      };
    })
    .sort((a, b) => b.revenueIdr - a.revenueIdr);

  const packageRevTotal = Array.from(packageMap.values()).reduce(
    (s, p) => s + p.revenueIdr,
    0
  );
  const byPackage: PackageBreakdown[] = Array.from(packageMap.entries())
    .map(([name, info]) => ({
      name,
      bookings: info.bookings.size || info.qty,
      qty: info.qty,
      revenueIdr: info.revenueIdr,
      sharePct: roundPct(info.revenueIdr, packageRevTotal),
    }))
    .sort((a, b) => b.revenueIdr - a.revenueIdr);

  const addonRevTotal = Array.from(addonMap.values()).reduce(
    (s, a) => s + a.revenueIdr,
    0
  );
  const byAddon: AddonBreakdown[] = Array.from(addonMap.entries())
    .map(([name, info]) => ({
      name,
      qty: info.qty,
      revenueIdr: info.revenueIdr,
      sharePct: roundPct(info.revenueIdr, addonRevTotal),
    }))
    .sort((a, b) => b.revenueIdr - a.revenueIdr);

  const byExpenseCategory: ExpenseBreakdown[] = Array.from(expenseMap.entries())
    .map(([subCategory, info]) => ({
      subCategory,
      transactions: info.transactions,
      totalIdr: info.totalIdr,
      sharePct: roundPct(info.totalIdr, totalExpenseIdr),
    }))
    .sort((a, b) => b.totalIdr - a.totalIdr);

  const byPaymentMethod: PaymentMethodBreakdown[] = Array.from(
    paymentMap.entries()
  )
    .map(([method, info]) => ({
      method,
      transactions: info.transactions,
      totalIdr: info.totalIdr,
      sharePct: roundPct(info.totalIdr, totalRevenueIdr),
    }))
    .sort((a, b) => b.totalIdr - a.totalIdr);

  const byPromo: PromoBreakdown[] = Array.from(promoMap.entries())
    .map(([promoCode, info]) => ({
      promoCode,
      usageCount: info.usageCount,
      totalDiscountIdr: info.totalDiscountIdr,
      generatedRevenueIdr: info.generatedRevenueIdr,
    }))
    .sort((a, b) => b.generatedRevenueIdr - a.generatedRevenueIdr);

  const businessInsights: BusinessInsight[] = [];
  if (byEventType[0]) {
    const topEv = byEventType[0];
    businessInsights.push({
      id: "top-event",
      category: "revenue",
      priority: "high",
      title: `Segmen ${topEv.eventType} penyumbang omzet terbesar (${topEv.sharePct}%)`,
      summary: `${topEv.bookings} event menghasilkan Rp ${topEv.revenueIdr.toLocaleString("id-ID")} dengan paket favorit ${topEv.topPackage}.`,
      action: `Fokuskan promo & frame tema ${topEv.eventType}.`,
    });
  }

  const packageByEventType: EventRecommendation[] = byEventType.map((ev) => ({
    eventType: ev.eventType,
    bookings: ev.bookings,
    recommendedPackage: ev.topPackage,
    recommendedAddon: ev.topAddon,
    avgRevenueIdr: ev.avgRevenueIdr,
    sharePct: ev.sharePct,
  }));

  const sortedTransactions = [...filteredRows]
    .sort((a, b) => {
      const cmp = b.tanggal.localeCompare(a.tanggal);
      if (cmp !== 0) return cmp;
      return b.jam.localeCompare(a.jam);
    })
    .slice(0, 500);

  return {
    storageMode: getCmsStorageMode(),
    storageAvailable: isCmsStorageAvailable(),
    activeMode,
    requestedMode,
    source,
    fileName,
    updatedAtIso,
    liveSync,
    forecastSource,
    forecastFileName: activeMode === "csv" ? forecastFileName : undefined,
    forecastUpdatedAtIso: activeMode === "csv" ? forecastUpdatedAtIso : undefined,
    dataQuality: {
      totalRows: filteredRows.length,
      skippedRows,
      hasDummyData,
      hasRealData,
      sources,
    },
    availableMonths,
    selectedMonth,
    period: {
      start: periodStart,
      end: periodEnd,
      label: periodLabel,
    },
    kpi: {
      totalRevenueIdr,
      totalExpenseIdr,
      netProfitIdr,
      profitMarginPct,
      totalBookings,
      avgOrderValueIdr,
      addonAttachRatePct,
      totalDiscountIdr,
      revenueGrowthPct,
    },
    monthlyTrend,
    nextMonthForecast,
    breakdown: {
      byEventType,
      byPackage,
      byAddon,
      byExpenseCategory,
      byPaymentMethod,
      byPromo,
    },
    recommendations: {
      businessInsights,
      packageByEventType,
    },
    transactions: sortedTransactions,
  };
}

export async function getDsAnalytics(
  selectedMonth = "all",
  requestedMode: AnalyticsDataMode = "auto"
): Promise<DsAnalyticsPayload> {
  const liveLedger = await readLiveLedger();
  const liveSync = buildLiveSyncStats(liveLedger);

  const shouldUseLive =
    requestedMode === "live" ||
    (requestedMode === "auto" && liveLedger.transactions.length > 0);

  if (shouldUseLive) {
    return computeAnalytics({
      allRows: liveLedger.transactions,
      skippedRows: 0,
      selectedMonth,
      activeMode: "live",
      requestedMode,
      source: "live-integrated",
      fileName: "Live Sync (Desktop App + Website)",
      updatedAtIso: liveLedger.updatedAtIso || undefined,
      liveSync,
      dsForecasts: null,
    });
  }

  const storedTx = await readJsonFromStorage<StoredCsvEnvelope>(
    TRANSACTIONS_BLOB_PATH,
    LOCAL_TRANSACTIONS_FILE
  );

  let csvText: string;
  let fileName: string;
  let source: "blob-csv" | "local-csv" | "default-csv";
  let updatedAtIso: string | undefined;

  if (storedTx.data?.csvText?.trim() && storedTx.storage) {
    csvText = storedTx.data.csvText;
    fileName = storedTx.data.fileName;
    source = storedTx.storage === "blob" ? "blob-csv" : "local-csv";
    updatedAtIso = storedTx.data.uploadedAtIso;
  } else {
    const fallback = await readDefaultTransactionCsv();
    csvText = fallback.csvText;
    fileName = fallback.fileName;
    source = "default-csv";
  }

  const { rows, skippedRows } = parseTransactionCsv(csvText);

  const storedFc = await readJsonFromStorage<StoredCsvEnvelope>(
    FORECAST_BLOB_PATH,
    LOCAL_FORECAST_FILE
  );
  let dsForecasts: ForecastCsvRow[] | null = null;
  let forecastFileName: string | undefined;
  let forecastUpdatedAtIso: string | undefined;

  if (storedFc.data?.csvText?.trim()) {
    try {
      dsForecasts = parseForecastCsv(storedFc.data.csvText);
      forecastFileName = storedFc.data.fileName;
      forecastUpdatedAtIso = storedFc.data.uploadedAtIso;
    } catch {
      dsForecasts = null;
    }
  }

  return computeAnalytics({
    allRows: rows,
    skippedRows,
    selectedMonth,
    activeMode: "csv",
    requestedMode,
    source,
    fileName,
    updatedAtIso,
    liveSync,
    dsForecasts,
    forecastFileName,
    forecastUpdatedAtIso,
  });
}

/**
 * Upsert one or many live transactions (idempotent by `idTransaksi`).
 * Used by both Desktop Photobooth App (`POST /api/booth/transactions`) and Website Admin (`+ Transaksi`).
 */
export async function upsertLiveTransactions(
  inputs: IncomingTransactionInput[],
  defaultSource: "booth_app" | "web_admin"
): Promise<{
  inserted: number;
  updated: number;
  totalLive: number;
  transactions: TransactionRow[];
}> {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new Error("Daftar transaksi kosong.");
  }

  const normalized = inputs.map((item) =>
    normalizeIncomingTransaction(item, defaultSource)
  );

  const ledger = await readLiveLedger();
  const byId = new Map<string, TransactionRow>();
  for (const existing of ledger.transactions) {
    byId.set(existing.idTransaksi, existing);
  }

  let inserted = 0;
  let updated = 0;
  for (const row of normalized) {
    if (byId.has(row.idTransaksi)) {
      updated += 1;
    } else {
      inserted += 1;
    }
    byId.set(row.idTransaksi, row);
  }

  const merged = Array.from(byId.values()).sort((a, b) => {
    const cmp = b.tanggal.localeCompare(a.tanggal);
    if (cmp !== 0) return cmp;
    return b.jam.localeCompare(a.jam);
  });

  await writeJsonToStorage<StoredLiveLedger>(
    LIVE_LEDGER_BLOB_PATH,
    LOCAL_LIVE_LEDGER_FILE,
    {
      updatedAtIso: new Date().toISOString(),
      transactions: merged,
    }
  );

  return {
    inserted,
    updated,
    totalLive: merged.length,
    transactions: normalized,
  };
}

export async function deleteLiveTransaction(idTransaksi: string): Promise<boolean> {
  const ledger = await readLiveLedger();
  const next = ledger.transactions.filter(
    (t) => t.idTransaksi !== idTransaksi.trim()
  );
  if (next.length === ledger.transactions.length) return false;

  await writeJsonToStorage<StoredLiveLedger>(
    LIVE_LEDGER_BLOB_PATH,
    LOCAL_LIVE_LEDGER_FILE,
    {
      updatedAtIso: new Date().toISOString(),
      transactions: next,
    }
  );
  return true;
}

export async function getExportableCsv(mode: AnalyticsDataMode = "auto"): Promise<{
  filename: string;
  csvText: string;
}> {
  const analytics = await getDsAnalytics("all", mode);
  const csvText = serializeTransactionsToCsv(analytics.transactions);
  const tag = analytics.activeMode === "live" ? "live" : "csv";
  const today = getWibNowDateAndTime().tanggal;
  return {
    filename: `swf-transaksi-${tag}-${today}.csv`,
    csvText,
  };
}

export async function saveTransactionCsv(
  fileName: string,
  csvText: string
): Promise<DsAnalyticsPayload> {
  parseTransactionCsv(csvText);

  const cleanName =
    fileName.replace(/[^a-zA-Z0-9._\- ]/g, "").trim() || "transaksi-ds.csv";

  await writeJsonToStorage<StoredCsvEnvelope>(
    TRANSACTIONS_BLOB_PATH,
    LOCAL_TRANSACTIONS_FILE,
    {
      fileName: cleanName,
      uploadedAtIso: new Date().toISOString(),
      csvText,
    }
  );

  return getDsAnalytics("all", "csv");
}

export async function saveForecastCsv(
  fileName: string,
  csvText: string
): Promise<DsAnalyticsPayload> {
  parseForecastCsv(csvText);

  const cleanName =
    fileName.replace(/[^a-zA-Z0-9._\- ]/g, "").trim() || "prediksi-ds.csv";

  await writeJsonToStorage<StoredCsvEnvelope>(
    FORECAST_BLOB_PATH,
    LOCAL_FORECAST_FILE,
    {
      fileName: cleanName,
      uploadedAtIso: new Date().toISOString(),
      csvText,
    }
  );

  return getDsAnalytics("all", "csv");
}

export async function resetDsAnalytics(
  target: "all" | "transactions" | "forecast" | "live" = "all"
): Promise<DsAnalyticsPayload> {
  if (target === "live") {
    await deleteFromStorage(LIVE_LEDGER_BLOB_PATH, LOCAL_LIVE_LEDGER_FILE);
    return getDsAnalytics("all", "live");
  }
  if (target === "all" || target === "transactions") {
    await deleteFromStorage(TRANSACTIONS_BLOB_PATH, LOCAL_TRANSACTIONS_FILE);
  }
  if (target === "all" || target === "forecast") {
    await deleteFromStorage(FORECAST_BLOB_PATH, LOCAL_FORECAST_FILE);
  }
  return getDsAnalytics("all", "csv");
}
