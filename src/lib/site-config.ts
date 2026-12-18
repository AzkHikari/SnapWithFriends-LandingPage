import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { list, put } from "@vercel/blob";
import {
  ADDONS,
  DEFAULT_HERO_STRIPS,
  EVENT_TYPES,
  FAQS,
  FRAME_SHOWCASE,
  GALLERY_ITEMS,
  PACKAGES,
  SWF_CONTACT,
  TESTIMONIALS,
  WHATSAPP_DEFAULT_GREETING,
  type AddonOption,
  type FaqItem,
  type FrameShowcaseItem,
  type GalleryItem,
  type HeroStripItem,
  type PackageOption,
  type SwfContactConfig,
  type TestimonialItem,
} from "@/config/swf-data";

/**
 * Dynamic Landing Page CMS Config stored in Vercel Blob under `cms/landing-config.json`.
 * Completely isolated from `sessions/` so the 7-day Cron auto-cleanup never touches CMS data
 * or CMS uploaded images (`cms/media/...`).
 */

export const CMS_CONFIG_BLOB_PATH = "cms/landing-config.json";
const LOCAL_CMS_CONFIG_FILE = path.join(
  process.cwd(),
  ".local-cms",
  "landing-config.json"
);

export function isLocalDevCmsAllowed(): boolean {
  return !process.env.BLOB_READ_WRITE_TOKEN && process.env.VERCEL !== "1";
}

export function isCmsStorageAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN) || isLocalDevCmsAllowed();
}

export function getCmsStorageMode(): "blob" | "local" | "unconfigured" {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (isLocalDevCmsAllowed()) return "local";
  return "unconfigured";
}

export interface SiteConfig {
  contact: SwfContactConfig;
  whatsappGreeting: string;
  heroStrips: HeroStripItem[];
  eventTypes: string[];
  packages: PackageOption[];
  addons: AddonOption[];
  frames: FrameShowcaseItem[];
  galleryItems: GalleryItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  updatedAtIso?: string;
}

export type SiteConfigSection =
  | "heroStrips"
  | "frames"
  | "pricelist"
  | "galleryItems"
  | "testimonialsAndFaqs"
  | "contact";

export function getDefaultSiteConfig(): SiteConfig {
  return {
    contact: { ...SWF_CONTACT },
    whatsappGreeting: WHATSAPP_DEFAULT_GREETING,
    heroStrips: DEFAULT_HERO_STRIPS.map((s) => ({ ...s })),
    eventTypes: [...EVENT_TYPES],
    packages: PACKAGES.map((p) => ({ ...p, inclusions: [...p.inclusions] })),
    addons: ADDONS.map((a) => ({ ...a })),
    frames: FRAME_SHOWCASE.map((f) => ({ ...f })),
    galleryItems: GALLERY_ITEMS.map((g) => ({ ...g })),
    testimonials: TESTIMONIALS.map((t) => ({ ...t })),
    faqs: FAQS.map((f) => ({ ...f })),
  };
}

function cleanStr(val: unknown, fallback: string): string {
  return typeof val === "string" && val.trim().length > 0
    ? val.trim()
    : fallback;
}

function sanitizeImageUrl(val: unknown, fallback: string): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }
  return fallback;
}

function normalizeWhatsappRaw(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits || SWF_CONTACT.whatsappRaw;
}

export function sanitizeSiteConfig(raw: unknown): SiteConfig {
  const defaults = getDefaultSiteConfig();
  if (!raw || typeof raw !== "object") return defaults;
  const input = raw as Partial<SiteConfig>;

  // Contact
  const rawContact =
    input.contact && typeof input.contact === "object"
      ? (input.contact as Partial<SwfContactConfig>)
      : {};
  const waRaw = normalizeWhatsappRaw(
    cleanStr(rawContact.whatsappRaw, defaults.contact.whatsappRaw)
  );
  const igHandleRaw = cleanStr(
    rawContact.instagramHandle,
    defaults.contact.instagramHandle
  );
  const igHandle = igHandleRaw.startsWith("@") ? igHandleRaw : `@${igHandleRaw}`;
  const igSlug = igHandle.replace(/^@/, "");

  const contact: SwfContactConfig = {
    brandName: cleanStr(rawContact.brandName, defaults.contact.brandName),
    shortName: cleanStr(rawContact.shortName, defaults.contact.shortName),
    domain: cleanStr(rawContact.domain, defaults.contact.domain),
    galleryBaseUrl: cleanStr(
      rawContact.galleryBaseUrl,
      defaults.contact.galleryBaseUrl
    ),
    whatsappRaw: waRaw,
    whatsappDisplay: cleanStr(
      rawContact.whatsappDisplay,
      defaults.contact.whatsappDisplay
    ),
    whatsappUrl: `https://wa.me/${waRaw}`,
    instagramHandle: igHandle,
    instagramUrl: cleanStr(
      rawContact.instagramUrl,
      `https://www.instagram.com/${igSlug}/`
    ),
    serviceArea: cleanStr(rawContact.serviceArea, defaults.contact.serviceArea),
  };

  // Hero strips (strictly 3 slots: left, center, right)
  const heroStrips: HeroStripItem[] = defaults.heroStrips.map((def, idx) => {
    const candidate = Array.isArray(input.heroStrips)
      ? input.heroStrips[idx]
      : undefined;
    return {
      id: def.id,
      position: def.position,
      label: def.label,
      src: sanitizeImageUrl(candidate?.src, def.src),
      alt: cleanStr(candidate?.alt, def.alt),
    };
  });

  // Event types
  const eventTypes: string[] =
    Array.isArray(input.eventTypes) && input.eventTypes.length > 0
      ? input.eventTypes
          .map((e) => (typeof e === "string" ? e.trim() : ""))
          .filter(Boolean)
      : defaults.eventTypes;

  // Packages
  const packages: PackageOption[] =
    Array.isArray(input.packages) && input.packages.length > 0
      ? input.packages
          .filter((p) => p && typeof p === "object")
          .map((p, idx) => {
            const parsedPrice =
              p.price === null || p.price === undefined
                ? null
                : Number.isFinite(Number(p.price)) && Number(p.price) >= 0
                  ? Math.round(Number(p.price))
                  : null;
            const inclusions = Array.isArray(p.inclusions)
              ? p.inclusions
                  .map((inc) => (typeof inc === "string" ? inc.trim() : ""))
                  .filter(Boolean)
              : [];
            return {
              id: cleanStr(p.id, `pkg-${idx + 1}`),
              label: cleanStr(p.label, `Paket ${idx + 1}`),
              duration: cleanStr(p.duration, cleanStr(p.label, `Paket ${idx + 1}`)),
              price: parsedPrice,
              strips: cleanStr(p.strips, "Menyesuaikan"),
              badge:
                typeof p.badge === "string" && p.badge.trim().length > 0
                  ? p.badge.trim()
                  : undefined,
              inclusions:
                inclusions.length > 0
                  ? inclusions
                  : ["Instant QR Softcopy & Live Photo"],
            };
          })
      : defaults.packages;

  // Add-ons
  const addons: AddonOption[] = Array.isArray(input.addons)
    ? input.addons
        .filter((a) => a && typeof a === "object")
        .map((a, idx) => ({
          id: cleanStr(a.id, `addon-${idx + 1}`),
          label: cleanStr(a.label, `Add-on ${idx + 1}`),
          price:
            Number.isFinite(Number(a.price)) && Number(a.price) >= 0
              ? Math.round(Number(a.price))
              : 0,
          note: typeof a.note === "string" ? a.note.trim() : "",
        }))
    : defaults.addons;

  // Frames
  const frames: FrameShowcaseItem[] =
    Array.isArray(input.frames) && input.frames.length > 0
      ? input.frames
          .filter((f) => f && typeof f === "object")
          .map((f, idx) => ({
            id: cleanStr(f.id, `frame-${idx + 1}`),
            number: cleanStr(
              f.number,
              `N°${String(idx + 1).padStart(2, "0")}`
            ),
            first: cleanStr(f.first, "SWF"),
            second: typeof f.second === "string" ? f.second.trim() : "",
            category: cleanStr(f.category, "2×2 Portrait"),
            image: sanitizeImageUrl(
              f.image,
              defaults.frames[idx % defaults.frames.length].image
            ),
            poses: cleanStr(f.poses, "2–3 Pose · Double 2×6 (4R)"),
            paper: cleanStr(f.paper, "Glossy Studio 260gsm"),
            softcopy: cleanStr(f.softcopy, "Instant QR + Live Photo"),
            customizable: cleanStr(f.customizable, "Logo & Tema Acara"),
            description: cleanStr(
              f.description,
              "Template frame eksklusif Snap With Friends."
            ),
          }))
      : defaults.frames;

  // Gallery items
  const galleryItems: GalleryItem[] =
    Array.isArray(input.galleryItems) && input.galleryItems.length > 0
      ? input.galleryItems
          .filter((g) => g && typeof g === "object")
          .map((g, idx) => ({
            id: cleanStr(g.id, `gal-${idx + 1}`),
            src: sanitizeImageUrl(
              g.src,
              defaults.galleryItems[idx % defaults.galleryItems.length].src
            ),
            alt: cleanStr(g.alt, "Foto Snap With Friends"),
            title: cleanStr(g.title, `Momen SWF ${idx + 1}`),
            tag: cleanStr(
              g.tag,
              g.category === "studio" ? "Studio Photo" : "2×6 Strip"
            ),
            category: g.category === "studio" ? "studio" : "strip",
            spec: cleanStr(
              g.spec,
              g.category === "studio"
                ? "DSLR 3:2 · Full-Res Softcopy"
                : "Print 2:3 · Glossy 260gsm"
            ),
          }))
      : defaults.galleryItems;

  // Testimonials
  const testimonials: TestimonialItem[] = Array.isArray(input.testimonials)
    ? input.testimonials
        .filter((t) => t && typeof t === "object")
        .map((t, idx) => ({
          id: cleanStr(t.id, `t-${idx + 1}`),
          name: cleanStr(t.name, "Klien SWF"),
          role: cleanStr(t.role, "Event Client"),
          eventType: cleanStr(t.eventType, "Event"),
          quote: cleanStr(t.quote, "Pengalaman photobooth yang seru dan rapi."),
        }))
    : defaults.testimonials;

  // FAQs
  const faqs: FaqItem[] = Array.isArray(input.faqs)
    ? input.faqs
        .filter((f) => f && typeof f === "object")
        .map((f, idx) => ({
          id: cleanStr(f.id, `faq-${idx + 1}`),
          question: cleanStr(f.question, "Pertanyaan Umum"),
          answer: cleanStr(f.answer, "Hubungi admin SWF untuk informasi lebih lanjut."),
        }))
    : defaults.faqs;

  return {
    contact,
    whatsappGreeting: cleanStr(
      input.whatsappGreeting,
      defaults.whatsappGreeting
    ),
    heroStrips,
    eventTypes: eventTypes.length > 0 ? eventTypes : defaults.eventTypes,
    packages,
    addons,
    frames,
    galleryItems,
    testimonials,
    faqs,
    updatedAtIso:
      typeof input.updatedAtIso === "string" ? input.updatedAtIso : undefined,
  };
}

export async function getSiteConfigWithMeta(): Promise<{
  config: SiteConfig;
  source: "blob" | "local" | "default";
}> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { blobs } = await list({
        prefix: CMS_CONFIG_BLOB_PATH,
        limit: 1,
      });
      const configBlob = blobs.find((b) => b.pathname === CMS_CONFIG_BLOB_PATH);
      if (configBlob?.url) {
        const res = await fetch(configBlob.url, { cache: "no-store" });
        if (res.ok) {
          const parsed: unknown = await res.json();
          return {
            config: sanitizeSiteConfig(parsed),
            source: "blob",
          };
        }
      }
    } catch {
      // Fallback cleanly to default config if Blob is unreachable
    }
  } else if (isLocalDevCmsAllowed()) {
    try {
      const raw = await readFile(LOCAL_CMS_CONFIG_FILE, "utf8");
      const parsed: unknown = JSON.parse(raw);
      return {
        config: sanitizeSiteConfig(parsed),
        source: "local",
      };
    } catch {
      // Local file does not exist yet — use defaults
    }
  }

  return {
    config: getDefaultSiteConfig(),
    source: "default",
  };
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const { config } = await getSiteConfigWithMeta();
  return config;
}

export async function saveSiteConfig(rawConfig: unknown): Promise<SiteConfig> {
  const sanitized = sanitizeSiteConfig(rawConfig);
  const toStore: SiteConfig = {
    ...sanitized,
    updatedAtIso: new Date().toISOString(),
  };

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    await put(CMS_CONFIG_BLOB_PATH, JSON.stringify(toStore, null, 2), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
    });
  } else if (isLocalDevCmsAllowed()) {
    await mkdir(path.dirname(LOCAL_CMS_CONFIG_FILE), { recursive: true });
    await writeFile(
      LOCAL_CMS_CONFIG_FILE,
      JSON.stringify(toStore, null, 2),
      "utf8"
    );
  } else {
    throw new Error("BLOB_READ_WRITE_TOKEN belum terhubung di Vercel.");
  }

  return toStore;
}

export async function resetSiteConfigSection(
  section?: SiteConfigSection
): Promise<SiteConfig> {
  const defaults = getDefaultSiteConfig();
  if (!section) {
    return saveSiteConfig(defaults);
  }

  const current = await getSiteConfig();
  const next: SiteConfig = { ...current };

  if (section === "heroStrips") {
    next.heroStrips = defaults.heroStrips;
  } else if (section === "frames") {
    next.frames = defaults.frames;
  } else if (section === "pricelist") {
    next.eventTypes = defaults.eventTypes;
    next.packages = defaults.packages;
    next.addons = defaults.addons;
  } else if (section === "galleryItems") {
    next.galleryItems = defaults.galleryItems;
  } else if (section === "testimonialsAndFaqs") {
    next.testimonials = defaults.testimonials;
    next.faqs = defaults.faqs;
  } else if (section === "contact") {
    next.contact = defaults.contact;
    next.whatsappGreeting = defaults.whatsappGreeting;
  }

  return saveSiteConfig(next);
}
