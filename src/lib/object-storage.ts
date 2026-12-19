import {
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  del as vercelDel,
  list as vercelList,
  put as vercelPut,
} from "@vercel/blob";

export type CloudStorageProvider = "r2" | "blob";

export interface StorageObjectItem {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: Date;
}

export interface ListStorageResult {
  blobs: StorageObjectItem[];
  hasMore: boolean;
  cursor?: string;
}

export interface PutStorageOptions {
  access?: "public";
  addRandomSuffix?: boolean;
  allowOverwrite?: boolean;
  contentType?: string;
}

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

let cachedR2Client: S3Client | null = null;
let cachedR2Fingerprint = "";

function readR2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim() ?? "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() ?? "";
  const bucketName = process.env.R2_BUCKET_NAME?.trim() ?? "";
  const publicBaseUrl = (process.env.R2_PUBLIC_URL?.trim() ?? "").replace(
    /\/+$/,
    ""
  );

  if (
    !accountId ||
    !accessKeyId ||
    !secretAccessKey ||
    !bucketName ||
    !publicBaseUrl
  ) {
    return null;
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
  };
}

function getR2Client(cfg: R2Config): S3Client {
  const fingerprint = `${cfg.accountId}:${cfg.accessKeyId}:${cfg.bucketName}`;
  if (cachedR2Client && cachedR2Fingerprint === fingerprint) {
    return cachedR2Client;
  }

  cachedR2Client = new S3Client({
    region: "auto",
    endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
  cachedR2Fingerprint = fingerprint;
  return cachedR2Client;
}

export function isR2Configured(): boolean {
  return readR2Config() !== null;
}

export function isVercelBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

/**
 * Prioritas storage:
 * 1. Cloudflare R2 (jika 5 env R2_* terisi lengkap)
 * 2. Vercel Blob (fallback otomatis jika R2 belum diset)
 */
export function getActiveStorageProvider(): CloudStorageProvider | null {
  if (isR2Configured()) return "r2";
  if (isVercelBlobConfigured()) return "blob";
  return null;
}

export function isCloudStorageConfigured(): boolean {
  return getActiveStorageProvider() !== null;
}

export function getCloudStorageQuotaBytes(): number {
  const provider = getActiveStorageProvider();
  if (provider === "r2") {
    return 10 * 1024 * 1024 * 1024; // 10 GB Free Tier Cloudflare R2
  }
  return 1 * 1024 * 1024 * 1024; // 1 GB Hobby Tier Vercel Blob
}

export function getUnconfiguredStorageMessage(): string {
  return "Cloud storage (Cloudflare R2 atau Vercel Blob) belum terhubung di environment variables.";
}

function normalizeKey(pathname: string): string {
  return pathname.replace(/^\/+/, "");
}

function appendRandomSuffix(key: string): string {
  const suffix = globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  const lastSlash = key.lastIndexOf("/");
  const lastDot = key.lastIndexOf(".");
  if (lastDot > lastSlash) {
    return `${key.slice(0, lastDot)}-${suffix}${key.slice(lastDot)}`;
  }
  return `${key}-${suffix}`;
}

function buildR2PublicUrl(publicBaseUrl: string, key: string): string {
  const encodedPath = key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${publicBaseUrl}/${encodedPath}`;
}

function extractKeyFromUrlOrKey(
  value: string,
  publicBaseUrl: string
): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const baseWithSlash = `${publicBaseUrl}/`;
  if (trimmed.startsWith(baseWithSlash)) {
    const rel = trimmed.slice(baseWithSlash.length);
    return rel
      .split("/")
      .map((s) => {
        try {
          return decodeURIComponent(s);
        } catch {
          return s;
        }
      })
      .join("/");
  }

  try {
    const parsed = new URL(trimmed);
    return normalizeKey(decodeURIComponent(parsed.pathname));
  } catch {
    return normalizeKey(trimmed);
  }
}

function toBuffer(
  body: string | ArrayBuffer | Uint8Array | Buffer
): Buffer {
  if (typeof body === "string") return Buffer.from(body, "utf8");
  if (Buffer.isBuffer(body)) return body;
  if (body instanceof Uint8Array) {
    return Buffer.from(body.buffer, body.byteOffset, body.byteLength);
  }
  return Buffer.from(body);
}

export async function putStorageObject(
  pathname: string,
  body: string | ArrayBuffer | Uint8Array | Buffer,
  options: PutStorageOptions = {}
): Promise<{ url: string; pathname: string }> {
  const r2 = readR2Config();
  if (r2) {
    const cleanKey = normalizeKey(pathname);
    const finalKey = options.addRandomSuffix
      ? appendRandomSuffix(cleanKey)
      : cleanKey;
    const isJson =
      finalKey.endsWith(".json") ||
      (options.contentType ?? "").includes("application/json");
    const client = getR2Client(r2);

    await client.send(
      new PutObjectCommand({
        Bucket: r2.bucketName,
        Key: finalKey,
        Body: toBuffer(body),
        ContentType: options.contentType || "application/octet-stream",
        CacheControl: isJson
          ? "no-cache, max-age=0"
          : "public, max-age=31536000, immutable",
      })
    );

    return {
      url: buildR2PublicUrl(r2.publicBaseUrl, finalKey),
      pathname: finalKey,
    };
  }

  if (isVercelBlobConfigured()) {
    const payload =
      typeof body === "string" || Buffer.isBuffer(body)
        ? body
        : body instanceof Uint8Array
          ? Buffer.from(body.buffer, body.byteOffset, body.byteLength)
          : body;
    const result = await vercelPut(pathname, payload, {
      access: "public",
      addRandomSuffix: options.addRandomSuffix ?? false,
      allowOverwrite: options.allowOverwrite ?? true,
      contentType: options.contentType,
    });
    return {
      url: result.url,
      pathname: result.pathname,
    };
  }

  throw new Error(getUnconfiguredStorageMessage());
}

export async function listStorageObjects(params: {
  prefix?: string;
  limit?: number;
  cursor?: string;
}): Promise<ListStorageResult> {
  const r2 = readR2Config();
  if (r2) {
    const client = getR2Client(r2);
    const res = await client.send(
      new ListObjectsV2Command({
        Bucket: r2.bucketName,
        Prefix: params.prefix ? normalizeKey(params.prefix) : undefined,
        MaxKeys: params.limit ?? 1000,
        ContinuationToken: params.cursor,
      })
    );

    const blobs: StorageObjectItem[] = (res.Contents ?? [])
      .filter((item): item is typeof item & { Key: string } =>
        Boolean(item.Key)
      )
      .map((item) => ({
        url: buildR2PublicUrl(r2.publicBaseUrl, item.Key),
        pathname: item.Key,
        size: item.Size ?? 0,
        uploadedAt: item.LastModified ?? new Date(),
      }));

    return {
      blobs,
      hasMore: Boolean(res.IsTruncated),
      cursor: res.NextContinuationToken,
    };
  }

  if (isVercelBlobConfigured()) {
    const page = await vercelList({
      prefix: params.prefix,
      limit: params.limit,
      cursor: params.cursor,
    });
    return {
      blobs: page.blobs.map((b) => ({
        url: b.url,
        pathname: b.pathname,
        size: b.size ?? 0,
        uploadedAt: b.uploadedAt ? new Date(b.uploadedAt) : new Date(),
      })),
      hasMore: page.hasMore,
      cursor: page.cursor,
    };
  }

  throw new Error(getUnconfiguredStorageMessage());
}

export async function deleteStorageObjects(
  urlsOrKeys: string | string[]
): Promise<void> {
  const items = Array.isArray(urlsOrKeys) ? urlsOrKeys : [urlsOrKeys];
  if (items.length === 0) return;

  const r2 = readR2Config();
  if (r2) {
    const keys = items
      .map((item) => extractKeyFromUrlOrKey(item, r2.publicBaseUrl))
      .filter((k): k is string => Boolean(k));
    if (keys.length === 0) return;

    const client = getR2Client(r2);
    // S3 DeleteObjects supports up to 1000 keys per request
    for (let i = 0; i < keys.length; i += 1000) {
      const batch = keys.slice(i, i + 1000);
      await client.send(
        new DeleteObjectsCommand({
          Bucket: r2.bucketName,
          Delete: {
            Objects: batch.map((Key) => ({ Key })),
            Quiet: true,
          },
        })
      );
    }
    return;
  }

  if (isVercelBlobConfigured()) {
    await vercelDel(items);
    return;
  }

  throw new Error(getUnconfiguredStorageMessage());
}

/**
 * Membaca objek JSON langsung berdasarkan key:
 * - Di Cloudflare R2: langsung `GetObjectCommand` (tanpa extra ListObjects & tanpa cache CDN)
 * - Di Vercel Blob: `list({ prefix, limit: 1 })` + fetch `no-store`
 */
export async function readStorageJson<T>(
  pathname: string
): Promise<{ data: T; uploadedAt: Date | null } | null> {
  const cleanKey = normalizeKey(pathname);
  const r2 = readR2Config();

  if (r2) {
    try {
      const client = getR2Client(r2);
      const res = await client.send(
        new GetObjectCommand({
          Bucket: r2.bucketName,
          Key: cleanKey,
        })
      );
      if (!res.Body) return null;
      const text = await res.Body.transformToString("utf8");
      return {
        data: JSON.parse(text) as T,
        uploadedAt: res.LastModified ?? null,
      };
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "name" in err
          ? String((err as { name?: unknown }).name)
          : "";
      const status =
        typeof err === "object" &&
        err !== null &&
        "$metadata" in err &&
        typeof (err as { $metadata?: { httpStatusCode?: unknown } }).$metadata
          ?.httpStatusCode === "number"
          ? (err as { $metadata: { httpStatusCode: number } }).$metadata
              .httpStatusCode
          : 0;
      if (code === "NoSuchKey" || code === "NotFound" || status === 404) {
        return null;
      }
      throw err;
    }
  }

  if (isVercelBlobConfigured()) {
    const { blobs } = await vercelList({ prefix: cleanKey, limit: 1 });
    const found = blobs.find((b) => b.pathname === cleanKey);
    if (!found?.url) return null;
    const res = await fetch(found.url, { cache: "no-store" });
    if (!res.ok) return null;
    return {
      data: (await res.json()) as T,
      uploadedAt: found.uploadedAt ? new Date(found.uploadedAt) : null,
    };
  }

  return null;
}
