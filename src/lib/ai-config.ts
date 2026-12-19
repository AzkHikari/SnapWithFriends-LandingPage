import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  deleteStorageObjects,
  getUnconfiguredStorageMessage,
  isCloudStorageConfigured,
  listStorageObjects,
  putStorageObject,
  readStorageJson,
} from "@/lib/object-storage";
import { getCmsStorageMode, isCmsStorageAvailable, isLocalDevCmsAllowed } from "@/lib/site-config";

export type AiProvider = "auto" | "gemini" | "groq" | "round-robin";

export interface AiChatbotConfig {
  provider: AiProvider;
  geminiApiKey: string;
  geminiModel: string;
  groqApiKey: string;
  groqModel: string;
  intentRagApiUrl: string;
  updatedAtIso?: string;
}

export interface MaskedAiChatbotConfig {
  provider: AiProvider;
  geminiModel: string;
  groqModel: string;
  intentRagApiUrl: string;
  hasGeminiKey: boolean;
  geminiKeyPreview: string;
  hasGroqKey: boolean;
  groqKeyPreview: string;
  updatedAtIso?: string;
}

const AI_CONFIG_BLOB_PATH = "cms/ai-config.json";
const LOCAL_AI_CONFIG_FILE = path.join(
  process.cwd(),
  ".local-cms",
  "ai-config.json"
);

function getEncryptionKey(): Buffer {
  const secret =
    process.env.SWF_ADMIN_PASSWORD ||
    process.env.GEMINI_API_KEY ||
    "swf-local-dev-ai-config-key";
  return createHash("sha256").update(secret).digest();
}

function encryptSecret(plain: string): string {
  if (!plain) return "";
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plain, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

function decryptSecret(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  if (!value.startsWith("enc:v1:")) return value;
  try {
    const [, , ivB64, tagB64, dataB64] = value.split(":");
    const decipher = createDecipheriv(
      "aes-256-gcm",
      getEncryptionKey(),
      Buffer.from(ivB64, "base64")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
}

export function parseApiKeys(raw: string): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const keys: string[] = [];
  for (const part of raw.split(/[\n,;]+/)) {
    const k = part.trim();
    if (
      k &&
      k !== "your_gemini_api_key_here" &&
      k !== "your_groq_api_key_here" &&
      !seen.has(k)
    ) {
      seen.add(k);
      keys.push(k);
    }
  }
  return keys;
}

export function maskApiKey(raw: string): string {
  const keys = parseApiKeys(raw);
  if (keys.length === 0) return "";
  const masked = keys.map((k) =>
    k.length <= 8 ? "••••••••" : `${k.slice(0, 4)}••••${k.slice(-4)}`
  );
  if (keys.length === 1) return masked[0];
  return `${keys.length} key (${masked.join(", ")})`;
}

export function getEnvFallbackAiConfig(): AiChatbotConfig {
  return {
    provider: "auto",
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() ?? "",
    geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
    groqApiKey: process.env.GROQ_API_KEY?.trim() ?? "",
    groqModel: process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b",
    intentRagApiUrl:
      process.env.INTENT_RAG_API_URL?.trim() || "http://127.0.0.1:8000",
  };
}

function normalizeProvider(val: unknown): AiProvider {
  if (
    val === "gemini" ||
    val === "groq" ||
    val === "auto" ||
    val === "round-robin"
  ) {
    return val;
  }
  return "auto";
}

interface StoredAiConfigPayload {
  provider?: unknown;
  geminiApiKey?: unknown;
  geminiModel?: unknown;
  groqApiKey?: unknown;
  groqModel?: unknown;
  intentRagApiUrl?: unknown;
  updatedAtIso?: unknown;
}

async function readStoredRaw(): Promise<StoredAiConfigPayload | null> {
  if (isCloudStorageConfigured()) {
    try {
      const found = await readStorageJson<StoredAiConfigPayload>(
        AI_CONFIG_BLOB_PATH
      );
      if (found) return found.data;
    } catch {
      return null;
    }
  } else if (isLocalDevCmsAllowed()) {
    try {
      const raw = await readFile(LOCAL_AI_CONFIG_FILE, "utf8");
      return JSON.parse(raw) as StoredAiConfigPayload;
    } catch {
      return null;
    }
  }
  return null;
}

export async function getAiConfig(): Promise<AiChatbotConfig> {
  const envFallback = getEnvFallbackAiConfig();
  const stored = await readStoredRaw();
  if (!stored) return envFallback;

  const storedGemini = decryptSecret(stored.geminiApiKey).trim();
  const storedGroq = decryptSecret(stored.groqApiKey).trim();

  return {
    provider: normalizeProvider(stored.provider),
    geminiApiKey: storedGemini || envFallback.geminiApiKey,
    geminiModel:
      typeof stored.geminiModel === "string" && stored.geminiModel.trim()
        ? stored.geminiModel.trim()
        : envFallback.geminiModel,
    groqApiKey: storedGroq || envFallback.groqApiKey,
    groqModel:
      typeof stored.groqModel === "string" && stored.groqModel.trim()
        ? stored.groqModel.trim()
        : envFallback.groqModel,
    intentRagApiUrl:
      typeof stored.intentRagApiUrl === "string" &&
      stored.intentRagApiUrl.trim()
        ? stored.intentRagApiUrl.trim()
        : envFallback.intentRagApiUrl,
    updatedAtIso:
      typeof stored.updatedAtIso === "string" ? stored.updatedAtIso : undefined,
  };
}

export async function getMaskedAiConfig(): Promise<{
  config: MaskedAiChatbotConfig;
  storageMode: "blob" | "local" | "unconfigured";
  storageAvailable: boolean;
}> {
  const resolved = await getAiConfig();
  return {
    config: {
      provider: resolved.provider,
      geminiModel: resolved.geminiModel,
      groqModel: resolved.groqModel,
      intentRagApiUrl: resolved.intentRagApiUrl,
      hasGeminiKey: Boolean(resolved.geminiApiKey),
      geminiKeyPreview: maskApiKey(resolved.geminiApiKey),
      hasGroqKey: Boolean(resolved.groqApiKey),
      groqKeyPreview: maskApiKey(resolved.groqApiKey),
      updatedAtIso: resolved.updatedAtIso,
    },
    storageMode: getCmsStorageMode(),
    storageAvailable: isCmsStorageAvailable(),
  };
}

export async function saveAiConfig(input: {
  provider?: AiProvider;
  geminiApiKey?: string;
  geminiModel?: string;
  groqApiKey?: string;
  groqModel?: string;
  intentRagApiUrl?: string;
  clearGeminiKey?: boolean;
  clearGroqKey?: boolean;
}): Promise<MaskedAiChatbotConfig> {
  const existingStored = await readStoredRaw();
  const existingGemini = decryptSecret(existingStored?.geminiApiKey).trim();
  const existingGroq = decryptSecret(existingStored?.groqApiKey).trim();

  const nextGemini = input.clearGeminiKey
    ? ""
    : input.geminiApiKey?.trim() || existingGemini;
  const nextGroq = input.clearGroqKey
    ? ""
    : input.groqApiKey?.trim() || existingGroq;

  const envFallback = getEnvFallbackAiConfig();
  const updatedAtIso = new Date().toISOString();

  const payloadToStore = {
    provider: normalizeProvider(input.provider ?? existingStored?.provider),
    geminiApiKey: encryptSecret(nextGemini),
    geminiModel:
      input.geminiModel?.trim() ||
      (typeof existingStored?.geminiModel === "string"
        ? existingStored.geminiModel
        : "") ||
      envFallback.geminiModel,
    groqApiKey: encryptSecret(nextGroq),
    groqModel:
      input.groqModel?.trim() ||
      (typeof existingStored?.groqModel === "string"
        ? existingStored.groqModel
        : "") ||
      envFallback.groqModel,
    intentRagApiUrl:
      input.intentRagApiUrl?.trim() ||
      (typeof existingStored?.intentRagApiUrl === "string"
        ? existingStored.intentRagApiUrl
        : "") ||
      envFallback.intentRagApiUrl,
    updatedAtIso,
  };

  if (isCloudStorageConfigured()) {
    await putStorageObject(
      AI_CONFIG_BLOB_PATH,
      JSON.stringify(payloadToStore, null, 2),
      {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json; charset=utf-8",
      }
    );
  } else if (isLocalDevCmsAllowed()) {
    await mkdir(path.dirname(LOCAL_AI_CONFIG_FILE), { recursive: true });
    await writeFile(
      LOCAL_AI_CONFIG_FILE,
      JSON.stringify(payloadToStore, null, 2),
      "utf8"
    );
  } else {
    throw new Error(getUnconfiguredStorageMessage());
  }

  const { config } = await getMaskedAiConfig();
  return config;
}

export async function resetAiConfig(): Promise<MaskedAiChatbotConfig> {
  if (isCloudStorageConfigured()) {
    try {
      const { blobs } = await listStorageObjects({
        prefix: AI_CONFIG_BLOB_PATH,
        limit: 1,
      });
      const found = blobs.find((b) => b.pathname === AI_CONFIG_BLOB_PATH);
      if (found?.url) await deleteStorageObjects(found.url);
    } catch {
      // ignore if not found
    }
  } else if (isLocalDevCmsAllowed()) {
    try {
      await unlink(LOCAL_AI_CONFIG_FILE);
    } catch {
      // ignore if not found
    }
  }
  const { config } = await getMaskedAiConfig();
  return config;
}
