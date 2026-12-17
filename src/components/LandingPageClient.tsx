"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FrameDollyShowcase from "@/components/FrameDollyShowcase";
import BookingCalculator from "@/components/BookingCalculator";
import HowItWorks from "@/components/HowItWorks";
import GalleryTestimonialsFaq from "@/components/GalleryTestimonialsFaq";
import Footer from "@/components/Footer";
import QrDownloadModal from "@/components/QrDownloadModal";
import ChatbotWidget from "@/components/ChatbotWidget";
import type { FrameShowcaseItem } from "@/config/swf-data";

export default function LandingPageClient() {
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState<FrameShowcaseItem | null>(
    null
  );

  return (
    <div className="relative min-h-screen bg-[#070709] text-[#F4F4F5]">
      <Navbar
        onOpenQrModal={() => setQrModalOpen(true)}
        selectedFrameCount={selectedFrame ? 1 : 0}
        selectedFrameName={
          selectedFrame
            ? `${selectedFrame.first} ${selectedFrame.second}`
            : null
        }
      />

      <main>
        <HeroSection onOpenChat={() => setChatOpen(true)} />

        {/* Subtle luminous hairline divider */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        <FrameDollyShowcase
          selectedFrameId={selectedFrame?.id ?? null}
          onSelectFrame={(frame) => setSelectedFrame(frame)}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        <BookingCalculator
          selectedFrame={selectedFrame}
          onClearFrame={() => setSelectedFrame(null)}
        />

        <HowItWorks />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        <GalleryTestimonialsFaq />
      </main>

      <Footer onOpenQrModal={() => setQrModalOpen(true)} />

      <QrDownloadModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />

      <ChatbotWidget open={chatOpen} onToggle={setChatOpen} />
    </div>
  );
}
