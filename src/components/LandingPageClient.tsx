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
import type { SiteConfig } from "@/lib/site-config";

interface LandingPageClientProps {
  siteConfig: SiteConfig;
}

export default function LandingPageClient({
  siteConfig,
}: LandingPageClientProps) {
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
        <HeroSection
          onOpenChat={() => setChatOpen(true)}
          heroStrips={siteConfig.heroStrips}
        />

        {/* Subtle luminous hairline divider */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        <FrameDollyShowcase
          frames={siteConfig.frames}
          selectedFrameId={selectedFrame?.id ?? null}
          onSelectFrame={(frame) => setSelectedFrame(frame)}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        <BookingCalculator
          eventTypes={siteConfig.eventTypes}
          packages={siteConfig.packages}
          addons={siteConfig.addons}
          contact={siteConfig.contact}
          selectedFrame={selectedFrame}
          onClearFrame={() => setSelectedFrame(null)}
        />

        <HowItWorks />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        <GalleryTestimonialsFaq
          galleryItems={siteConfig.galleryItems}
          testimonials={siteConfig.testimonials}
          faqs={siteConfig.faqs}
        />
      </main>

      <Footer
        onOpenQrModal={() => setQrModalOpen(true)}
        contact={siteConfig.contact}
        whatsappGreeting={siteConfig.whatsappGreeting}
      />

      <QrDownloadModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />

      <ChatbotWidget
        open={chatOpen}
        onToggle={setChatOpen}
        contact={siteConfig.contact}
        whatsappGreeting={siteConfig.whatsappGreeting}
      />
    </div>
  );
}
