"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, ExternalLink } from "lucide-react";
import ChatbotAvatarPhoto, {
  type AvatarState,
} from "@/components/ChatbotAvatarPhoto";
import {
  QUICK_REPLY_CHIPS,
  CHATBOT_FALLBACK_MESSAGE,
  SWF_CONTACT,
  WHATSAPP_DEFAULT_GREETING,
  buildWhatsappChatUrl,
  type SwfContactConfig,
} from "@/config/swf-data";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  showWhatsappCta?: boolean;
  isFallback?: boolean;
}

interface ChatbotWidgetProps {
  open: boolean;
  onToggle: (next: boolean) => void;
  contact?: SwfContactConfig;
  whatsappGreeting?: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Halo Kak! Aku Evelyn, asisten virtual Snap With Friends. Mau tanya soal format cetak, harga paket, atau custom frame? Pilih pertanyaan cepat di bawah atau langsung ketik ya!",
};

function renderFormattedMessage(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function ChatbotWidget({
  open,
  onToggle,
  contact = SWF_CONTACT,
  whatsappGreeting = WHATSAPP_DEFAULT_GREETING,
}: ChatbotWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [avatarState, setAvatarState] = useState<AvatarState>("idle");
  const bottomRef = useRef<HTMLDivElement>(null);
  const avatarTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function scheduleAvatarReset(delayMs: number) {
    if (avatarTimerRef.current) clearTimeout(avatarTimerRef.current);
    avatarTimerRef.current = setTimeout(() => {
      setAvatarState("idle");
      avatarTimerRef.current = null;
    }, delayMs);
  }

  useEffect(() => {
    return () => {
      if (avatarTimerRef.current) clearTimeout(avatarTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);
    if (avatarTimerRef.current) {
      clearTimeout(avatarTimerRef.current);
      avatarTimerRef.current = null;
    }
    setAvatarState("thinking");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== "welcome")
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json().catch(() => null);

      const replyText =
        data && typeof data.reply === "string" && data.reply.trim()
          ? data.reply
          : CHATBOT_FALLBACK_MESSAGE;
      const isFallback = Boolean(data?.fallback || !res.ok);

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: replyText,
        showWhatsappCta: Boolean(data?.showWhatsappCta || !res.ok),
        isFallback,
      };
      setMessages((prev) => [...prev, botMsg]);

      if (isFallback) {
        setAvatarState("sorry");
        scheduleAvatarReset(3200);
      } else {
        setAvatarState("talking");
        const talkMs = Math.min(4500, Math.max(1800, replyText.length * 25));
        scheduleAvatarReset(talkMs);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: CHATBOT_FALLBACK_MESSAGE,
          showWhatsappCta: true,
          isFallback: true,
        },
      ]);
      setAvatarState("sorry");
      scheduleAvatarReset(3200);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  const showChips = messages.length <= 2 && !loading;

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-50 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.24 }}
            className="mb-3 flex h-[480px] max-h-[76dvh] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0B0B0F]/95 shadow-[0_24px_80px_rgba(0,0,0,0.88)] backdrop-blur-2xl sm:h-[500px]"
            role="dialog"
            aria-label="Evelyn - Asisten CS Snap With Friends"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <ChatbotAvatarPhoto
                  state={loading ? "thinking" : avatarState}
                  size={72}
                  className="shrink-0"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    Evelyn
                  </p>
                  <p className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white shadow-[0_0_6px_#fff]" />
                    <span className="truncate">Asisten SWF · Online 24/7</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Tutup chat"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[86%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-[#F4F4F5] text-[#070709]"
                        : "rounded-bl-sm border border-white/10 bg-white/[0.05] text-zinc-200"
                    }`}
                  >
                    {msg.role === "assistant"
                      ? renderFormattedMessage(msg.content)
                      : msg.content}
                  </div>
                  {msg.showWhatsappCta && msg.role === "assistant" && (
                    <a
                      href={buildWhatsappChatUrl(
                        whatsappGreeting,
                        contact.whatsappUrl
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white hover:text-[#070709]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Chat Admin via WhatsApp
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.05] px-3 py-2">
                    <ChatbotAvatarPhoto state="thinking" size={56} />
                  </div>
                </div>
              )}

              {/* Quick-Reply Chips per PRD 3.1 */}
              {showChips && (
                <div className="pt-2">
                  <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                    Pertanyaan Cepat
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_REPLY_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => sendMessage(chip)}
                        className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-left text-xs text-zinc-200 transition hover:border-white/40 hover:bg-white/[0.1] hover:text-white"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-white/10 bg-[#08080B] p-3"
            >
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 focus-within:border-white/40">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder="Tulis pertanyaanmu di sini..."
                  className="flex-1 bg-transparent px-1.5 py-1 text-base text-white placeholder:text-zinc-500 focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  aria-label="Kirim pesan"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[#070709] transition hover:bg-white disabled:opacity-35"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Bubble: "Tanya SWF" per PRD 3.1 */}
      <button
        type="button"
        onClick={() => onToggle(!open)}
        className="silver-halo ml-auto flex items-center gap-2 rounded-full border border-white/25 bg-[#101015]/95 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-xl transition hover:scale-[1.03] hover:bg-white hover:text-[#070709] sm:gap-2.5 sm:px-5 sm:py-3 sm:text-sm"
        aria-expanded={open}
        aria-label="Buka asisten chat Tanya SWF"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
        </span>
        <span>{open ? "Tutup Chat" : "Tanya SWF"}</span>
        <MessageCircle className="h-4 w-4" />
      </button>
    </div>
  );
}
