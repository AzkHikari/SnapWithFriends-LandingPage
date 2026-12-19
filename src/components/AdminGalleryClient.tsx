"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CalendarPlus,
  Camera,
  Check,
  Cloud,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Images,
  LayoutTemplate,
  LogOut,
  MessageSquareQuote,
  Phone,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import type {
  AdminGalleryOverview,
  AdminSessionSummary,
} from "@/lib/admin-blob";
import SiteCmsPanels, { type CmsTabId } from "@/components/admin/SiteCmsPanels";
import AiChatbotPanel from "@/components/admin/AiChatbotPanel";
import AnalyticsDashboardPanel from "@/components/admin/AnalyticsDashboardPanel";
import AdminGuidelinePanel from "@/components/admin/AdminGuidelinePanel";

interface AdminGalleryClientProps {
  initialAuthenticated: boolean;
  adminConfigured: boolean;
}

type StatusFilter = "all" | "active" | "expired";
type ModeFilter = "all" | "self-service" | "event" | "special-event";

function formatSessionModeLabel(
  mode?: "self-service" | "event" | "special-event" | null
): string | null {
  if (mode === "self-service") return "Self-Service";
  if (mode === "event") return "Event Reguler";
  if (mode === "special-event") return "Event Khusus";
  return null;
}
type AdminNavTab = "cloud" | "analytics" | "ai" | CmsTabId | "guideline";

const SIDEBAR_ITEMS: {
  id: AdminNavTab;
  label: string;
  group: "cloud" | "cms" | "guide";
  icon: typeof Cloud;
}[] = [
  { id: "cloud", label: "Galeri Cloud", group: "cloud", icon: Cloud },
  { id: "analytics", label: "Analitik & Data", group: "cloud", icon: BarChart3 },
  { id: "ai", label: "Chatbot & AI", group: "cms", icon: Sparkles },
  { id: "hero", label: "Hero & Strip", group: "cms", icon: LayoutTemplate },
  { id: "frames", label: "Koleksi Frame", group: "cms", icon: Images },
  { id: "pricelist", label: "Pricelist", group: "cms", icon: Tag },
  { id: "gallery", label: "Galeri Landing", group: "cms", icon: Camera },
  {
    id: "testimonials",
    label: "Testimoni & FAQ",
    group: "cms",
    icon: MessageSquareQuote,
  },
  { id: "contact", label: "Kontak & Brand", group: "cms", icon: Phone },
  {
    id: "guideline",
    label: "Dokumen Guideline",
    group: "guide",
    icon: BookOpen,
  },
];

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  if (mb < 0.1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${mb.toFixed(1)} MB`;
}

export default function AdminGalleryClient({
  initialAuthenticated,
  adminConfigured,
}: AdminGalleryClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [overview, setOverview] = useState<AdminGalleryOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [toast, setToast] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(
    null
  );
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [cleaningUp, setCleaningUp] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminNavTab>("cloud");

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? "" : prev));
    }, 2600);
  }, []);

  const handleUnauthorized = useCallback(() => {
    setAuthenticated(false);
  }, []);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/sessions", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as AdminGalleryOverview & {
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memuat data galeri cloud.");
        return;
      }
      setOverview(data);
      setSelectedCodes((prev) =>
        prev.filter((code) => data.sessions.some((s) => s.code === code))
      );
    } catch {
      setErrorMsg("Tidak dapat menghubungi server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadSessions();
    }
  }, [authenticated, loadSessions]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim()) return;
    setLoggingIn(true);
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Password salah.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setLoginError("Gagal menghubungi server.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" }).catch(() => {});
    setAuthenticated(false);
    setOverview(null);
    setSelectedCodes([]);
  }

  async function handleDeleteOne(code: string) {
    setBusyCode(code);
    setConfirmDeleteCode(null);
    try {
      const res = await fetch(
        `/api/admin/sessions/${encodeURIComponent(code)}`,
        { method: "DELETE" }
      );
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        notify("Gagal menghapus sesi");
        return;
      }
      notify(`Sesi ${code} dihapus dari cloud`);
      await loadSessions();
    } finally {
      setBusyCode(null);
    }
  }

  async function handleExtendOne(code: string) {
    setBusyCode(code);
    try {
      const res = await fetch(
        `/api/admin/sessions/${encodeURIComponent(code)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ days: 7 }),
        }
      );
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        notify("Gagal memperpanjang masa simpan");
        return;
      }
      notify(`Masa simpan ${code} diperpanjang +7 hari`);
      await loadSessions();
    } finally {
      setBusyCode(null);
    }
  }

  async function handleBulkDelete() {
    if (selectedCodes.length === 0) return;
    setConfirmBulkDelete(false);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codes: selectedCodes }),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as {
        deletedSessions?: string[];
      };
      const count = data.deletedSessions?.length ?? selectedCodes.length;
      setSelectedCodes([]);
      notify(`${count} sesi dihapus dari cloud`);
      await loadSessions();
    } finally {
      setLoading(false);
    }
  }

  async function handleCleanupExpired() {
    setCleaningUp(true);
    try {
      const res = await fetch("/api/admin/cleanup", { method: "POST" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as {
        deletedSessionsCount?: number;
      };
      const n = data.deletedSessionsCount ?? 0;
      notify(
        n > 0
          ? `${n} sesi kadaluarsa dibersihkan`
          : "Tidak ada sesi kadaluarsa"
      );
      await loadSessions();
    } finally {
      setCleaningUp(false);
    }
  }

  function handleCopyLink(code: string) {
    const url = `${window.location.origin}/g/${code}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedCode(code);
    notify(`Link ${code} disalin`);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 1800);
  }

  function handlePrintStrip(session: AdminSessionSummary) {
    if (!session.stripUrl) {
      notify("Foto strip tidak tersedia untuk dicetak");
      return;
    }

    // Hidden iframe with exact 4R (4x6 inch) borderless @page layout so browser prints ONLY the strip
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      iframe.remove();
      notify("Gagal membuka dialog cetak");
      return;
    }

    const safeUrl = session.stripUrl.replace(/"/g, "&quot;");
    doc.open();
    doc.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${session.code} — Photo Strip</title>
  <style>
    @page { size: 4in 6in; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    img {
      width: 4in;
      height: 6in;
      max-width: 100%;
      max-height: 100%;
      object-fit: cover;
      display: block;
    }
  </style>
</head>
<body>
  <img id="strip-img" src="${safeUrl}" />
</body>
</html>`);
    doc.close();

    const trigger = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(() => iframe.remove(), 1500);
      }
    };

    const img = doc.getElementById("strip-img") as HTMLImageElement | null;
    if (!img || (img.complete && img.naturalWidth > 0)) {
      window.setTimeout(trigger, 100);
    } else {
      img.onload = () => window.setTimeout(trigger, 100);
      img.onerror = () => {
        iframe.remove();
        notify("Gagal memuat gambar untuk dicetak");
      };
    }
  }

  const filteredSessions: AdminSessionSummary[] = useMemo(() => {
    const list = overview?.sessions ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((s) => {
      if (filter === "active" && s.isExpired) return false;
      if (filter === "expired" && !s.isExpired) return false;
      if (modeFilter !== "all" && s.sessionMode !== modeFilter) return false;
      if (!q) return true;
      const modeLabel = (formatSessionModeLabel(s.sessionMode) ?? "").toLowerCase();
      return (
        s.code.toLowerCase().includes(q) ||
        s.eventName.toLowerCase().includes(q) ||
        s.eventDate.toLowerCase().includes(q) ||
        modeLabel.includes(q)
      );
    });
  }, [overview, search, filter, modeFilter]);

  const allFilteredSelected =
    filteredSessions.length > 0 &&
    filteredSessions.every((s) => selectedCodes.includes(s.code));

  function toggleSelectAllFiltered() {
    if (allFilteredSelected) {
      setSelectedCodes((prev) =>
        prev.filter((c) => !filteredSessions.some((s) => s.code === c))
      );
    } else {
      const merged = new Set([
        ...selectedCodes,
        ...filteredSessions.map((s) => s.code),
      ]);
      setSelectedCodes(Array.from(merged));
    }
    setConfirmBulkDelete(false);
  }

  function toggleSelectCode(code: string) {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
    setConfirmBulkDelete(false);
  }

  const quotaPct = overview
    ? Math.min(
        100,
        Math.round((overview.stats.totalBytes / overview.stats.quotaBytes) * 100)
      )
    : 0;

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#070709] text-[#F4F4F5] flex flex-col">
        <header className="border-b border-white/10 bg-[#070709]/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="relative h-8 w-24">
                <Image
                  src="/images/logo/logo-swf-no-bg.png"
                  alt="Snap With Friends"
                  fill
                  className="object-contain object-left brightness-0 invert"
                  sizes="96px"
                />
              </div>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-white/30 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Beranda
            </Link>
          </div>
        </header>

        <main className="flex-1 grid place-items-center px-5 py-12">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-[340px] space-y-4"
          >
            <h1 className="font-serif text-3xl font-normal tracking-tight text-white text-center mb-6">
              Admin
            </h1>

            {!adminConfigured && (
              <p className="text-center text-xs text-zinc-400">
                Akses admin belum diaktifkan.
              </p>
            )}

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setLoginError("");
                }}
                placeholder="Password"
                autoFocus
                disabled={!adminConfigured}
                className="h-11 w-full rounded-[10px] border border-white/15 bg-[#0D0D11] pl-3.5 pr-10 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-white/40 disabled:opacity-40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center text-zinc-500 transition hover:text-zinc-200 cursor-pointer"
                aria-label="Tampilkan password"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {loginError && (
              <p className="text-center text-xs text-red-400">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !adminConfigured || !password.trim()}
              className="h-11 w-full rounded-[10px] bg-[#F4F4F5] text-sm font-semibold text-[#070709] transition hover:bg-white disabled:opacity-35 cursor-pointer"
            >
              {loggingIn ? "Memeriksa..." : "Masuk"}
            </button>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#070709] text-[#F4F4F5]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070709]/85 backdrop-blur-xl">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="relative h-8 w-24 shrink-0">
              <Image
                src="/images/logo/logo-swf-no-bg.png"
                alt="Snap With Friends"
                fill
                className="object-contain object-left brightness-0 invert"
                sizes="96px"
              />
            </Link>
            <span className="hidden h-4 w-px bg-white/15 sm:block" />
            <span className="hidden text-xs font-medium text-zinc-400 sm:block">
              Admin Galeri
            </span>
          </div>

          <div className="flex items-center gap-2">
            {toast && (
              <span className="hidden items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-3 py-1.5 text-xs font-semibold text-[#070709] sm:inline-flex">
                <Check className="h-3.5 w-3.5" />
                {toast}
              </span>
            )}
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 px-3 text-xs text-zinc-300 transition hover:border-white/30 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Beranda</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 px-3 text-xs text-zinc-300 transition hover:border-white/30 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Horizontal Sidebar Tabs */}
      <nav
        aria-label="Navigasi Admin Mobile"
        className="flex gap-1.5 overflow-x-auto border-b border-white/10 bg-[#070709] px-4 py-2.5 lg:hidden"
      >
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs transition cursor-pointer ${
                active
                  ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                  : "border border-white/10 bg-[#0D0D11] font-medium text-zinc-400 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop App-style Split Layout: Left Sidebar + Main Content */}
      <div className="flex flex-1">
        <aside
          aria-label="Navigasi Admin"
          className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-[#070709] px-3 py-5 lg:flex"
        >
          <div className="sticky top-[76px] space-y-1">
            {SIDEBAR_ITEMS.filter((i) => i.group === "cloud").map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-left text-[13px] transition cursor-pointer ${
                    active
                      ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                      : "font-medium text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="px-3.5 pb-1.5 pt-5 text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
              Konten Website
            </div>

            {SIDEBAR_ITEMS.filter((i) => i.group === "cms").map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-left text-[13px] transition cursor-pointer ${
                    active
                      ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                      : "font-medium text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="px-3.5 pb-1.5 pt-5 text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
              Bantuan
            </div>

            {SIDEBAR_ITEMS.filter((i) => i.group === "guide").map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex h-10 w-full items-center gap-3 rounded-xl px-3.5 text-left text-[13px] transition cursor-pointer ${
                    active
                      ? "bg-[#F4F4F5] font-semibold text-[#070709]"
                      : "font-medium text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-5xl space-y-6 px-4 py-7 sm:px-6 sm:py-10">
            {/* Mobile toast */}
            {toast && (
              <div className="flex items-center gap-2 rounded-xl bg-[#F4F4F5] px-3.5 py-2.5 text-xs font-semibold text-[#070709] sm:hidden">
                <Check className="h-3.5 w-3.5 shrink-0" />
                {toast}
              </div>
            )}

            {activeTab === "guideline" ? (
              <AdminGuidelinePanel onNavigate={(tab) => setActiveTab(tab)} />
            ) : activeTab === "analytics" ? (
              <AnalyticsDashboardPanel
                onNotify={notify}
                onUnauthorized={handleUnauthorized}
              />
            ) : activeTab === "ai" ? (
              <AiChatbotPanel
                onNotify={notify}
                onUnauthorized={handleUnauthorized}
              />
            ) : activeTab !== "cloud" ? (
              <SiteCmsPanels
                activeTab={activeTab}
                onNotify={notify}
                onUnauthorized={handleUnauthorized}
              />
            ) : (
              <>
                {/* Title & Global Actions */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl font-normal tracking-tight text-white">
              Galeri Cloud
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Retensi otomatis {overview?.stats.retentionDays ?? 7} hari
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCleanupExpired}
              disabled={cleaningUp || loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {cleaningUp ? "Membersihkan..." : "Bersihkan Expired"}
            </button>
            <button
              type="button"
              onClick={loadSessions}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-3.5 text-xs font-semibold text-[#070709] transition hover:bg-white disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </button>
          </div>
        </div>

        {/* Storage & Stats */}
        <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3 sm:gap-6">
            <div>
              <div className="text-[11px] font-medium text-zinc-400">
                Sesi Aktif
              </div>
              <div className="mt-1 text-2xl font-semibold text-white">
                {overview?.stats.activeSessions ?? 0}
                {(overview?.stats.expiredSessions ?? 0) > 0 && (
                  <span className="ml-1.5 text-xs font-normal text-zinc-500">
                    (+{overview?.stats.expiredSessions} exp)
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-zinc-400">
                Total File
              </div>
              <div className="mt-1 text-2xl font-semibold text-white">
                {overview?.stats.totalFiles ?? 0}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-zinc-400">
                Storage Terpakai
              </div>
              <div className="mt-1 text-2xl font-semibold text-white">
                {formatBytes(overview?.stats.totalBytes ?? 0)}
                <span className="ml-1 text-xs font-normal text-zinc-500">
                  /{" "}
                  {overview?.stats.quotaBytes
                    ? `${Math.max(
                        1,
                        Math.round(overview.stats.quotaBytes / (1024 * 1024 * 1024))
                      )} GB`
                    : "1 GB"}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(quotaPct, (overview?.stats.totalBytes ?? 0) > 0 ? 2 : 0)}%`,
                  background: quotaPct >= 85 ? "#EF4444" : "#F4F4F5",
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-zinc-500">
              <span>{quotaPct}% terpakai</span>
              <span>Auto-hapus harian pukul 03.00 WIB</span>
            </div>
          </div>
        </div>

        {/* Search, Filter & Bulk Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode SWF-XXXXX atau nama event..."
              className="h-10 w-full rounded-xl border border-white/12 bg-[#0D0D11] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-white/35"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as ModeFilter)}
              aria-label="Filter mode sesi"
              className="h-10 rounded-xl border border-white/12 bg-[#0D0D11] px-3 text-xs text-zinc-200 outline-none focus:border-white/35 cursor-pointer"
            >
              <option value="all">Semua Mode</option>
              <option value="self-service">Self-Service</option>
              <option value="event">Event Reguler</option>
              <option value="special-event">Event Khusus</option>
            </select>

            <div className="inline-flex rounded-xl border border-white/12 bg-[#0D0D11] p-1">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "active", label: "Aktif" },
                  { id: "expired", label: "Kadaluarsa" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`h-8 rounded-lg px-3 text-xs font-medium transition cursor-pointer ${
                    filter === tab.id
                      ? "bg-[#F4F4F5] text-[#070709]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {filteredSessions.length > 0 && (
              <button
                type="button"
                onClick={toggleSelectAllFiltered}
                className="h-10 rounded-xl border border-white/12 bg-[#0D0D11] px-3 text-xs font-medium text-zinc-300 transition hover:border-white/30 hover:text-white cursor-pointer"
              >
                {allFilteredSelected ? "Batal Pilih" : "Pilih Semua"}
              </button>
            )}

            {selectedCodes.length > 0 &&
              (confirmBulkDelete ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleBulkDelete}
                    className="h-10 rounded-xl bg-red-600 px-3.5 text-xs font-semibold text-white transition hover:bg-red-500 cursor-pointer"
                  >
                    Yakin Hapus ({selectedCodes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDelete(false)}
                    className="h-10 rounded-xl border border-white/15 px-3 text-xs text-zinc-300 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmBulkDelete(true)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus ({selectedCodes.length})
                </button>
              ))}
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        {/* Session List */}
        {loading && !overview ? (
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] py-16 text-center text-xs text-zinc-400">
            Memuat daftar galeri cloud...
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] py-16 text-center text-xs text-zinc-400">
            {overview?.sessions.length === 0
              ? "Belum ada sesi foto di Vercel Blob."
              : "Tidak ada sesi yang cocok dengan pencarian/filter."}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredSessions.map((session) => {
              const isSelected = selectedCodes.includes(session.code);
              const isBusy = busyCode === session.code;
              const isConfirming = confirmDeleteCode === session.code;

              return (
                <div
                  key={session.code}
                  className={`flex flex-col gap-4 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                    isSelected
                      ? "border-white/40 bg-white/[0.05]"
                      : "border-white/10 bg-[#0D0D11]"
                  }`}
                >
                  {/* Left: Checkbox + Thumbnail + Metadata */}
                  <div className="flex items-start gap-3.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectCode(session.code)}
                      aria-label={`Pilih ${session.code}`}
                      className="mt-1 h-4 w-4 shrink-0 accent-white cursor-pointer"
                    />

                    <Link
                      href={`/g/${session.code}`}
                      target="_blank"
                      className="relative block h-[78px] w-[52px] shrink-0 overflow-hidden rounded-[4px] border border-white/15 bg-black"
                    >
                      {session.stripUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={session.stripUrl}
                          alt={session.code}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-[10px] text-zinc-600">
                          —
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-white">
                          {session.code}
                        </span>
                        <span
                          className={`text-[11px] font-medium ${
                            session.isExpired
                              ? "text-red-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {session.isExpired ? "Kadaluarsa" : "Aktif"}
                        </span>
                        {formatSessionModeLabel(session.sessionMode) && (
                          <span className="rounded-md border border-white/12 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                            {formatSessionModeLabel(session.sessionMode)}
                          </span>
                        )}
                        <span className="text-[11px] text-zinc-500">
                          · 1 strip + {session.rawCount} pose (
                          {formatBytes(session.totalBytes)})
                        </span>
                      </div>

                      <div className="truncate text-sm font-medium text-zinc-200">
                        {session.eventName}
                        {session.eventDate ? (
                          <span className="ml-1.5 text-xs font-normal text-zinc-400">
                            · {session.eventDate}
                          </span>
                        ) : null}
                      </div>

                      <div className="text-xs text-zinc-400">
                        {session.expiresAtLabel}
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 pl-7 sm:shrink-0 sm:pl-0">
                    <button
                      type="button"
                      disabled={!session.stripUrl}
                      onClick={() => handlePrintStrip(session)}
                      title="Cetak Photo Strip (4R)"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 px-2.5 text-xs text-zinc-200 transition hover:border-white/35 hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Cetak</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyLink(session.code)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 px-2.5 text-xs text-zinc-200 transition hover:border-white/35 hover:text-white cursor-pointer"
                    >
                      {copiedCode === session.code ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>Salin</span>
                    </button>

                    <Link
                      href={`/g/${session.code}`}
                      target="_blank"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 px-2.5 text-xs text-zinc-200 transition hover:border-white/35 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Buka</span>
                    </Link>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleExtendOne(session.code)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 px-2.5 text-xs text-zinc-200 transition hover:border-white/35 hover:text-white disabled:opacity-40 cursor-pointer"
                      title="Perpanjang masa simpan +7 hari"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      <span>+7 Hari</span>
                    </button>

                    {isConfirming ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteOne(session.code)}
                          className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
                        >
                          Yakin?
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCode(null)}
                          className="h-9 rounded-lg border border-white/12 px-2.5 text-xs text-zinc-400 hover:text-white cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteCode(session.code)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
