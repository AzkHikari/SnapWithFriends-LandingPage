import type { NextConfig } from "next";
import path from "path";

const r2CustomHostname = (() => {
  const raw = process.env.R2_PUBLIC_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
})();

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "**.public.blob.vercel-storage.com",
  },
  {
    protocol: "https",
    hostname: "**.r2.dev",
  },
  {
    protocol: "https",
    hostname: "**.snapwithfriends.com",
  },
  {
    protocol: "https",
    hostname: "**.swfriends.my.id",
  },
];

if (
  r2CustomHostname &&
  !r2CustomHostname.endsWith(".r2.dev") &&
  !r2CustomHostname.endsWith(".swfriends.my.id")
) {
  remotePatterns.push({
    protocol: "https",
    hostname: r2CustomHostname,
  });
}

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90, 95, 100],
    deviceSizes: [375, 640, 768, 1024, 1280, 1440, 1920, 2560],
    remotePatterns,
  },
};

export default nextConfig;
