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

export const metadata: Metadata = {
  metadataBase: new URL("https://www.swfriends.my.id"),
  title: "Snap With Friends — Photobooth Event, Custom Frame & Instant QR",
  description:
    "Layanan photobooth profesional Snap With Friends (SWF) untuk wedding, corporate, ulang tahun, dan pensi. Cetak cepat studio, custom desain frame, dan Instant QR Softcopy & GIF langsung ke HP.",
  keywords: [
    "Snap With Friends",
    "SWF Photobooth",
    "sewa photobooth",
    "photobooth wedding",
    "photobooth corporate",
    "photobooth pensi",
    "instant QR photobooth",
    "custom frame 2x6 strip",
  ],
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
    url: "https://www.swfriends.my.id",
    siteName: "Snap With Friends",
    title: "Snap With Friends — Editorial Photobooth & Instant QR Softcopy",
    description:
      "Cetak cepat kualitas studio, custom desain frame, dan softcopy + GIF instan lewat QR Code. Hitung estimasi paket acaramu langsung di web.",
    images: [
      {
        url: "/images/strips/photorex_13276_20260905-200203.jpg",
        width: 1200,
        height: 1800,
        alt: "Snap With Friends Photo Strip",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Snap With Friends — Editorial Photobooth & Instant QR Softcopy",
    description:
      "Cetak cepat kualitas studio, custom desain frame, dan softcopy + GIF instan lewat QR Code.",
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
    <html
      lang="id"
      className="dark"
      suppressHydrationWarning
    >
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
