"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, RotateCcw, Save, Sparkles, Trash2 } from "lucide-react";
import type {
  AiProvider,
  MaskedAiChatbotConfig,
} from "@/lib/ai-config";

interface AiChatbotPanelProps {
  onNotify: (msg: string) => void;
  onUnauthorized: () => void;
}

export default function AiChatbotPanel({
  onNotify,
  onUnauthorized,
}: AiChatbotPanelProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [storageMode, setStorageMode] = useState<
    "blob" | "local" | "unconfigured"
  >("local");

  const [provider, setProvider] = useState<AiProvider>("auto");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [geminiModel, setGeminiModel] = useState("gemini-2.5-flash");
  const [groqApiKey, setGroqApiKey] = useState("");
  const [groqModel, setGroqModel] = useState("openai/gpt-oss-20b");
  const [intentRagApiUrl, setIntentRagApiUrl] = useState(
    "http://127.0.0.1:8000"
  );

  const [hasGeminiKey, setHasGeminiKey] = useState(false);
  const [geminiKeyPreview, setGeminiKeyPreview] = useState("");
  const [hasGroqKey, setHasGroqKey] = useState(false);
  const [groqKeyPreview, setGroqKeyPreview] = useState("");
  const [updatedAtIso, setUpdatedAtIso] = useState<string | undefined>();

  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showGroqKey, setShowGroqKey] = useState(false);

  const applyMasked = (cfg: MaskedAiChatbotConfig) => {
    setProvider(cfg.provider);
    setGeminiModel(cfg.geminiModel);
    setGroqModel(cfg.groqModel);
    setIntentRagApiUrl(cfg.intentRagApiUrl);
    setHasGeminiKey(cfg.hasGeminiKey);
    setGeminiKeyPreview(cfg.geminiKeyPreview);
    setHasGroqKey(cfg.hasGroqKey);
    setGroqKeyPreview(cfg.groqKeyPreview);
    setUpdatedAtIso(cfg.updatedAtIso);
    setGeminiApiKey("");
    setGroqApiKey("");
  };

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/ai-config", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat pengaturan AI.");
      applyMasked(data.config);
      if (data.storageMode) setStorageMode(data.storageMode);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memuat pengaturan AI."
      );
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/ai-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          geminiApiKey: geminiApiKey.trim() || undefined,
          geminiModel: geminiModel.trim(),
          groqApiKey: groqApiKey.trim() || undefined,
          groqModel: groqModel.trim(),
          intentRagApiUrl: intentRagApiUrl.trim(),
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan.");
      applyMasked(data.config);
      onNotify("Pengaturan AI & Chatbot disimpan.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan AI."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleClearKey(target: "gemini" | "groq") {
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/ai-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          target === "gemini"
            ? { clearGeminiKey: true }
            : { clearGroqKey: true }
        ),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus key.");
      applyMasked(data.config);
      onNotify(
        target === "gemini"
          ? "API key Gemini tersimpan dihapus."
          : "API key Groq tersimpan dihapus."
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menghapus key.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setResetting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/ai-config", { method: "DELETE" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mereset.");
      applyMasked(data.config);
      onNotify("Pengaturan AI direset ke default .env.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal mereset.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-white">
            Chatbot &amp; AI
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Atur API key dan model untuk Evelyn tanpa perlu redeploy. API key
            dienkripsi AES-256-GCM saat disimpan (
            {storageMode === "blob"
              ? "Vercel Blob"
              : storageMode === "local"
                ? "Lokal .local-cms"
                : "Storage belum aktif"}
            ).
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={loading || saving || resetting}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white disabled:opacity-40 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {resetting ? "Mereset..." : "Reset ke .env"}
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-white/12 bg-[#0D0D11] py-16 text-center text-xs text-zinc-400">
          Memuat pengaturan AI...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          {/* Provider */}
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-zinc-300" />
              Provider AI Aktif
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  id: "auto" as AiProvider,
                  title: "Otomatis",
                  desc: "Gemini dulu, lalu Groq jika Gemini habis/kosong",
                },
                {
                  id: "round-robin" as AiProvider,
                  title: "Round Robin",
                  desc: "Rotasi bergantian di semua key Gemini & Groq",
                },
                {
                  id: "gemini" as AiProvider,
                  title: "Google Gemini",
                  desc: "Hanya pakai key Gemini (rotasi jika >1 key)",
                },
                {
                  id: "groq" as AiProvider,
                  title: "Groq",
                  desc: "Hanya pakai key Groq (rotasi jika >1 key)",
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProvider(opt.id)}
                  className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                    provider === opt.id
                      ? "border-white/50 bg-white/[0.08] text-white"
                      : "border-white/10 bg-white/[0.02] text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.title}</div>
                  <div className="mt-0.5 text-[11px] text-zinc-400">
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Gemini Config */}
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Google Gemini API
                </h2>
                <p className="text-[11px] text-zinc-400">
                  {hasGeminiKey
                    ? `Key aktif: ${geminiKeyPreview} (kosongkan jika tidak ingin mengganti)`
                    : "Belum ada API key tersimpan"}
                </p>
              </div>
              {hasGeminiKey && (
                <button
                  type="button"
                  onClick={() => handleClearKey("gemini")}
                  disabled={saving}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 text-[11px] text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Hapus Key
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
                  Gemini API Key (bisa &gt;1 key, pisahkan baris baru / koma)
                </label>
                <div className="relative">
                  <textarea
                    rows={2}
                    value={geminiApiKey}
                    onChange={(e) => setGeminiApiKey(e.target.value)}
                    placeholder={
                      hasGeminiKey
                        ? "Isi untuk mengganti key tersimpan"
                        : "AIza...\nAIza... (opsional key ke-2)"
                    }
                    className={`w-full rounded-xl border border-white/15 bg-black/40 py-2 pl-3 pr-10 text-xs text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none ${
                      showGeminiKey ? "" : "font-mono"
                    }`}
                    style={
                      showGeminiKey
                        ? undefined
                        : ({ WebkitTextSecurity: "disc" } as React.CSSProperties)
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey((v) => !v)}
                    className="absolute right-2.5 top-3 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Toggle Gemini API Key"
                  >
                    {showGeminiKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
                  Gemini Model
                </label>
                <input
                  type="text"
                  value={geminiModel}
                  onChange={(e) => setGeminiModel(e.target.value)}
                  placeholder="gemini-2.5-flash"
                  className="h-10 w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Groq Config */}
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Groq API</h2>
                <p className="text-[11px] text-zinc-400">
                  {hasGroqKey
                    ? `Key aktif: ${groqKeyPreview} (kosongkan jika tidak ingin mengganti)`
                    : "Belum ada API key tersimpan"}
                </p>
              </div>
              {hasGroqKey && (
                <button
                  type="button"
                  onClick={() => handleClearKey("groq")}
                  disabled={saving}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 text-[11px] text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Hapus Key
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
                  Groq API Key (bisa &gt;1 key, pisahkan baris baru / koma)
                </label>
                <div className="relative">
                  <textarea
                    rows={2}
                    value={groqApiKey}
                    onChange={(e) => setGroqApiKey(e.target.value)}
                    placeholder={
                      hasGroqKey
                        ? "Isi untuk mengganti key tersimpan"
                        : "gsk_...\ngsk_... (opsional key ke-2)"
                    }
                    className={`w-full rounded-xl border border-white/15 bg-black/40 py-2 pl-3 pr-10 text-xs text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none ${
                      showGroqKey ? "" : "font-mono"
                    }`}
                    style={
                      showGroqKey
                        ? undefined
                        : ({ WebkitTextSecurity: "disc" } as React.CSSProperties)
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowGroqKey((v) => !v)}
                    className="absolute right-2.5 top-3 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Toggle Groq API Key"
                  >
                    {showGroqKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
                  Groq Model
                </label>
                <input
                  type="text"
                  value={groqModel}
                  onChange={(e) => setGroqModel(e.target.value)}
                  placeholder="openai/gpt-oss-20b"
                  className="h-10 w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* FastAPI Intent + RAG URL */}
          <div className="rounded-2xl border border-white/12 bg-[#0D0D11] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              Server FastAPI (Intent &amp; ChromaDB RAG)
            </h2>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
                INTENT_RAG_API_URL
              </label>
              <input
                type="url"
                value={intentRagApiUrl}
                onChange={(e) => setIntentRagApiUrl(e.target.value)}
                placeholder="http://127.0.0.1:8000"
                className="h-10 w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-zinc-500">
              {updatedAtIso
                ? `Terakhir diperbarui: ${new Date(updatedAtIso).toLocaleString("id-ID")}`
                : "Menggunakan nilai default .env"}
            </p>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#F4F4F5] px-5 text-xs font-semibold text-[#070709] transition hover:bg-white disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Menyimpan..." : "Simpan Pengaturan AI"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
