import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "swf_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

export function getAdminSecret(): string {
  // Khusus env var terpisah untuk web admin — tidak pernah fallback ke GALLERY_API_KEY
  return process.env.SWF_ADMIN_PASSWORD?.trim() || "";
}

function getSigningSecret(): string {
  return process.env.SWF_ADMIN_SESSION_SECRET?.trim() || getAdminSecret();
}

export function isAdminConfigured(): boolean {
  return getAdminSecret().length > 0;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(candidate: string): boolean {
  const secret = getAdminSecret();
  if (!secret || !candidate) return false;
  return safeEqual(candidate.trim(), secret);
}

function signPayload(payload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`swf-admin:${payload}`)
    .digest("hex");
}

export function createAdminCookieValue(): string {
  const secret = getSigningSecret();
  const exp = String(Date.now() + SESSION_TTL_MS);
  const sig = signPayload(exp, secret);
  return `${exp}.${sig}`;
}

export function verifyAdminCookieValue(rawCookie: string | undefined): boolean {
  const secret = getSigningSecret();
  if (!secret || !rawCookie) return false;

  const parts = rawCookie.split(".");
  if (parts.length !== 2) return false;
  const [expStr, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;

  const expectedSig = signPayload(expStr, secret);
  return safeEqual(sig, expectedSig);
}

export async function isAdminSessionActive(): Promise<boolean> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminCookieValue(raw);
}
