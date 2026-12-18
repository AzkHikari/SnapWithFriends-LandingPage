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

interface RagContextItem {
  id: string;
  category: string;
  title: string;
  content: string;
  score: number;
}

interface AnalyzeApiResult {
  intent: string;
  confidence: number;
  escalate_to_operator: boolean;
  contexts: RagContextItem[];
}

const RATE_LIMIT_MAX = 15; // Maksimal 15 pesan per jam per IP (PRD 3.2)
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const MAX_HISTORY_MESSAGES = 8; // Batasi riwayat percakapan maks 6-8 pesan terakhir
const MAX_INPUT_CHARS = 500;
const INTENT_RAG_API_URL =
  process.env.INTENT_RAG_API_URL || "http://127.0.0.1:8000";

async function analyzeWithFastApi(
  text: string
): Promise<AnalyzeApiResult | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(`${INTENT_RAG_API_URL}/api/v1/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, top_k: 3 }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as AnalyzeApiResult;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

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

  // 1. Klasifikasi intent & retrieval konteks RAG via FastAPI (graceful if offline)
  const analyzeResult = await analyzeWithFastApi(latestUserMessage);

  // 2. Jika intent adalah keluhan, teruskan langsung ke operator / WhatsApp
  if (analyzeResult?.escalate_to_operator) {
    return NextResponse.json({
      reply:
        "Mohon maaf atas kendalanya ya Kak. Keluhan Kakak langsung kami teruskan ke operator SWF agar segera dibantu (cek mesin/cetak ulang/QR). Silakan hubungi operator di lokasi atau klik tombol WhatsApp di bawah ini ya!",
      fallback: false,
      escalated: true,
      intent: analyzeResult.intent,
      confidence: analyzeResult.confidence,
      showWhatsappCta: true,
      whatsappUrl: SWF_CONTACT.whatsappUrl,
      remainingQuota: limit.remaining,
    });
  }

  const ragContextText =
    analyzeResult && analyzeResult.contexts.length > 0
      ? analyzeResult.contexts
          .map((c, i) => `[${i + 1}] (${c.category}) ${c.content}`)
          .join("\n\n")
      : undefined;

  const systemPrompt = buildChatbotSystemPrompt({
    ragContext: ragContextText,
    detectedIntent: analyzeResult?.intent,
  });

  const groqApiKey = process.env.GROQ_API_KEY?.trim();
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  const hasGroq = Boolean(
    groqApiKey && groqApiKey !== "your_groq_api_key_here"
  );
  const hasGemini = Boolean(
    geminiApiKey && geminiApiKey !== "your_gemini_api_key_here"
  );

  if (!hasGroq && !hasGemini) {
    return fallbackResponse(503, "api_key_not_configured");
  }

  try {
    let rawReply = "";

    if (hasGemini && geminiApiKey) {
      // Format recent multi-turn history compactly for stateless server call
      const transcript = sanitizedMessages
        .map((m) =>
          m.role === "user"
            ? `Pengunjung: ${m.content}`
            : `Admin SWF: ${m.content}`
        )
        .join("\n");

      const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("upstream_timeout")), 12000)
      );

      const interaction = await Promise.race([
        ai.interactions.create({
          model: modelName,
          system_instruction: systemPrompt,
          input: `${transcript}\nAdmin SWF:`,
          store: false,
          generation_config: {
            max_output_tokens: 380,
          },
        }),
        timeoutPromise,
      ]);

      rawReply =
        typeof interaction.output_text === "string"
          ? interaction.output_text
          : "";
    } else if (hasGroq && groqApiKey) {
      const groqModel = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const groqRes = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${groqApiKey}`,
            },
            body: JSON.stringify({
              model: groqModel,
              messages: [
                { role: "system", content: systemPrompt },
                ...sanitizedMessages.map((m) => ({
                  role: m.role,
                  content: m.content,
                })),
              ],
              max_tokens: 380,
              temperature: 0.4,
            }),
            signal: controller.signal,
          }
        );

        if (!groqRes.ok) {
          const errText = await groqRes.text().catch(() => "");
          console.error(
            `[/api/chat] Groq HTTP ${groqRes.status}:`,
            errText.slice(0, 400)
          );
          const errObj = new Error("groq_upstream_error") as Error & {
            status?: number;
          };
          errObj.status = groqRes.status;
          throw errObj;
        }

        const groqJson = (await groqRes.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        rawReply = groqJson.choices?.[0]?.message?.content ?? "";
      } finally {
        clearTimeout(timer);
      }
    }

    const replyText =
      rawReply.trim().length > 0 ? rawReply.trim() : CHATBOT_FALLBACK_MESSAGE;

    const isFallback = replyText === CHATBOT_FALLBACK_MESSAGE;

    return NextResponse.json({
      reply: replyText,
      fallback: isFallback,
      intent: analyzeResult?.intent ?? null,
      confidence: analyzeResult?.confidence ?? null,
      ragSources: analyzeResult?.contexts.map((c) => c.id) ?? [],
      showWhatsappCta:
        isFallback || detectBookingIntent(latestUserMessage, replyText),
      whatsappUrl: SWF_CONTACT.whatsappUrl,
      remainingQuota: limit.remaining,
    });
  } catch (err: unknown) {
    console.error("[/api/chat] upstream exception:", err);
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
