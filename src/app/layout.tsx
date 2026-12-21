import type { Metadata, Viewport } from "next";
import "@fontsource/newsreader/300.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "@fontsource/newsreader/300-italic.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/newsreader/500-italic.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "./globals.css";

const SITE_URL = "https://www.snapwithfriends.com";
const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:
    "Snap With Friends — Sewa Photobooth Bogor (Wedding, Event & Instant QR)",
  description:
    "Layanan sewa photobooth Bogor & Jabodetabek dari Snap With Friends (SWF) untuk wedding, corporate, ulang tahun, dan pensi. Cetak cepat kualitas studio, custom desain frame, dan Instant QR Softcopy + Live Photo langsung ke HP.",
  keywords: [
    "sewa photobooth bogor",
    "photobooth bogor",
    "photobooth wedding bogor",
    "photobooth jabodetabek",
    "sewa photobooth jabodetabek",
    "photobooth event bogor",
    "photobooth depok",
    "photobooth jakarta",
    "Snap With Friends",
    "SWF Photobooth",
    "instant QR photobooth",
    "custom frame 2x6 strip",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
  icons: {
    icon: "/images/logo/logo-swf-no-bg.png",
    apple: "/images/logo/logo-swf-black-bg-feeds.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Snap With Friends",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "Snap With Friends",
    title:
      "Snap With Friends — Sewa Photobooth Bogor (Wedding, Event & Instant QR)",
    description:
      "Sewa photobooth Bogor & Jabodetabek. Cetak cepat kualitas studio, custom desain frame, dan softcopy + Live Photo instan lewat QR Code.",
    images: [
      {
        url: "/images/strips/photorex_13276_20260905-200203.jpg",
        width: 1200,
        height: 1800,
        alt: "Snap With Friends — Hasil Cetak Photobooth Bogor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Snap With Friends — Sewa Photobooth Bogor (Wedding, Event & Instant QR)",
    description:
      "Sewa photobooth Bogor & Jabodetabek. Cetak cepat kualitas studio, custom desain frame, dan softcopy instan lewat QR Code.",
    images: ["/images/strips/photorex_13276_20260905-200203.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#070709",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body
        className="min-h-screen bg-[#070709] text-[#F4F4F5] selection:bg-white selection:text-black"
        suppressHydrationWarning
      >
        {/* Global subtle analog film grain layer */}
        <div
          aria-hidden="true"
          suppressHydrationWarning
          className="darkroom-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.045] mix-blend-overlay"
        />
        {children}
      </body>
    </html>
  );
}
