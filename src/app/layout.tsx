import type { Metadata, Viewport } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://snapwithfriend.com"),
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
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://snapwithfriend.com",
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${dmSans.variable} dark`}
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
