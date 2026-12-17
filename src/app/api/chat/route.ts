import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  buildChatbotSystemPrompt,
  CHATBOT_FALLBACK_MESSAGE,
  SWF_CONTACT,
} from "@/config/swf-data";

export const runtime = "nodejs";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

const RATE_LIMIT_MAX = 15; // Maksimal 15 pesan per jam per IP (PRD 3.2)
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const MAX_HISTORY_MESSAGES = 8; // Batasi riwayat percakapan maks 6-8 pesan terakhir
const MAX_INPUT_CHARS = 500;

// In-memory sliding window limiter (cocok untuk MVP / single-instance / VPS)
const ipHits = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") ?? "127.0.0.1";
}

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const prev = ipHits.get(ip) ?? [];
  const active = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (active.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, active);
    return { allowed: false, remaining: 0 };
  }

  active.push(now);
  ipHits.set(ip, active);
  return { allowed: true, remaining: RATE_LIMIT_MAX - active.length };
}

function detectBookingIntent(userText: string, replyText: string): boolean {
  const combined = `${userText} ${replyText}`.toLowerCase();
  return (
    combined.includes("wa.me") ||
    combined.includes("whatsapp") ||
    combined.includes("booking") ||
    combined.includes("pesan") ||
    combined.includes("tersedia") ||
    combined.includes("tanggal") ||
    combined.includes("custom") ||
    combined.includes("dp")
  );
}

function fallbackResponse(status: number, reason: string) {
  return NextResponse.json(
    {
      reply: CHATBOT_FALLBACK_MESSAGE,
      fallback: true,
      showWhatsappCta: true,
      whatsappUrl: SWF_CONTACT.whatsappUrl,
      reason,
    },
    { status }
  );
}

export async function POST(req: NextRequest) {
  // Optional header to let QA/DoD testing simulate HTTP 429 graceful fallback
  if (req.headers.get("x-simulate-limit") === "true") {
    return fallbackResponse(429, "simulated_rate_limit");
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return fallbackResponse(429, "ip_rate_limited");
  }

  let body: { messages?: IncomingMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Format request tidak valid." },
      { status: 400 }
    );
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const sanitizedMessages = rawMessages
    .filter(
      (m): m is IncomingMessage =>
        Boolean(m) &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, MAX_INPUT_CHARS),
    }));

  if (sanitizedMessages.length === 0) {
    return NextResponse.json(
      { error: "Pesan tidak boleh kosong." },
      { status: 400 }
    );
  }

  const latestUserMessage =
    [...sanitizedMessages].reverse().find((m) => m.role === "user")?.content ??
    "";

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return fallbackResponse(503, "api_key_not_configured");
  }

  // Format recent multi-turn history compactly for stateless server call
  const transcript = sanitizedMessages
    .map((m) =>
      m.role === "user" ? `Pengunjung: ${m.content}` : `Admin SWF: ${m.content}`
    )
    .join("\n");

  const modelName = process.env.GEMINI_MODEL || "gemini-4-hydrogen";

  try {
    const ai = new GoogleGenAI({ apiKey });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("upstream_timeout")), 12000)
    );

    const interaction = await Promise.race([
      ai.interactions.create({
        model: modelName,
        system_instruction: buildChatbotSystemPrompt(),
        input: `${transcript}\nAdmin SWF:`,
        store: false,
        generation_config: {
          max_output_tokens: 380,
        },
      }),
      timeoutPromise,
    ]);

    const replyText =
      typeof interaction.output_text === "string" &&
      interaction.output_text.trim().length > 0
        ? interaction.output_text.trim()
        : CHATBOT_FALLBACK_MESSAGE;

    const isFallback = replyText === CHATBOT_FALLBACK_MESSAGE;

    return NextResponse.json({
      reply: replyText,
      fallback: isFallback,
      showWhatsappCta:
        isFallback || detectBookingIntent(latestUserMessage, replyText),
      whatsappUrl: SWF_CONTACT.whatsappUrl,
      remainingQuota: limit.remaining,
    });
  } catch (err: unknown) {
    const status =
      typeof err === "object" &&
      err !== null &&
      "status" in err &&
      typeof (err as { status?: number }).status === "number"
        ? (err as { status: number }).status
        : 503;

    if (status === 429) {
      return fallbackResponse(429, "upstream_quota_exceeded");
    }
    return fallbackResponse(503, "upstream_unavailable");
  }
}
