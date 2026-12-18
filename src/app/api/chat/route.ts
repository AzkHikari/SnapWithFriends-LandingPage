import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  buildChatbotSystemPrompt,
  CHATBOT_FALLBACK_MESSAGE,
  SWF_CONTACT,
} from "@/config/swf-data";
import { getAiConfig, parseApiKeys } from "@/lib/ai-config";

let roundRobinCounter = 0;

interface ProviderSlot {
  provider: "gemini" | "groq";
  apiKey: string;
  model: string;
}

function rotateSlots(slots: ProviderSlot[], offset: number): ProviderSlot[] {
  if (slots.length <= 1) return slots;
  const idx = offset % slots.length;
  return [...slots.slice(idx), ...slots.slice(0, idx)];
}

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
  text: string,
  baseUrl: string
): Promise<AnalyzeApiResult | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const cleanBase = baseUrl.replace(/\/+$/, "");
    const res = await fetch(`${cleanBase}/api/v1/analyze`, {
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

  const aiConfig = await getAiConfig();

  // 1. Klasifikasi intent & retrieval konteks RAG via FastAPI (graceful if offline)
  const analyzeResult = await analyzeWithFastApi(
    latestUserMessage,
    aiConfig.intentRagApiUrl || INTENT_RAG_API_URL
  );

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

  const geminiKeys = parseApiKeys(aiConfig.geminiApiKey);
  const groqKeys = parseApiKeys(aiConfig.groqApiKey);
  const geminiModel = aiConfig.geminiModel || "gemini-2.5-flash";
  const groqModel = aiConfig.groqModel || "openai/gpt-oss-20b";

  const geminiSlots: ProviderSlot[] = geminiKeys.map((apiKey) => ({
    provider: "gemini",
    apiKey,
    model: geminiModel,
  }));
  const groqSlots: ProviderSlot[] = groqKeys.map((apiKey) => ({
    provider: "groq",
    apiKey,
    model: groqModel,
  }));

  const currentOffset = roundRobinCounter++;
  let candidateSlots: ProviderSlot[] = [];

  if (aiConfig.provider === "gemini") {
    candidateSlots = rotateSlots(geminiSlots, currentOffset);
  } else if (aiConfig.provider === "groq") {
    candidateSlots = rotateSlots(groqSlots, currentOffset);
  } else if (aiConfig.provider === "round-robin") {
    const interleaved: ProviderSlot[] = [];
    const maxLen = Math.max(geminiSlots.length, groqSlots.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < geminiSlots.length) interleaved.push(geminiSlots[i]);
      if (i < groqSlots.length) interleaved.push(groqSlots[i]);
    }
    candidateSlots = rotateSlots(interleaved, currentOffset);
  } else {
    // "auto": round-robin within Gemini keys first, then fall back to Groq keys
    candidateSlots = [
      ...rotateSlots(geminiSlots, currentOffset),
      ...rotateSlots(groqSlots, currentOffset),
    ];
  }

  if (candidateSlots.length === 0) {
    return fallbackResponse(503, "api_key_not_configured");
  }

  let lastErr: unknown = null;
  let rawReply = "";

  for (const slot of candidateSlots) {
    try {
      if (slot.provider === "gemini") {
        const transcript = sanitizedMessages
          .map((m) =>
            m.role === "user"
              ? `Pengunjung: ${m.content}`
              : `Admin SWF: ${m.content}`
          )
          .join("\n");

        const ai = new GoogleGenAI({ apiKey: slot.apiKey });
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("upstream_timeout")), 12000)
        );

        const interaction = await Promise.race([
          ai.interactions.create({
            model: slot.model,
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
      } else {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        try {
          const groqRes = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${slot.apiKey}`,
              },
              body: JSON.stringify({
                model: slot.model,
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

      if (rawReply.trim().length > 0) {
        break;
      }
    } catch (err: unknown) {
      lastErr = err;
      console.error(`[/api/chat] slot (${slot.provider}) failed:`, err);
      // Continue to next slot in round-robin ring
    }
  }

  if (rawReply.trim().length === 0 && lastErr !== null) {
    const status =
      typeof lastErr === "object" &&
      lastErr !== null &&
      "status" in lastErr &&
      typeof (lastErr as { status?: number }).status === "number"
        ? (lastErr as { status: number }).status
        : 503;

    if (status === 429) {
      return fallbackResponse(429, "upstream_quota_exceeded");
    }
    return fallbackResponse(503, "upstream_unavailable");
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
}
