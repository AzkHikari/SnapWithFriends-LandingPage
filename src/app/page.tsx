import LandingPageClient from "@/components/LandingPageClient";
import { getSiteConfig } from "@/lib/site-config";

export const revalidate = 60;

const SITE_URL = "https://www.snapwithfriends.com";

export default async function HomePage() {
  const siteConfig = await getSiteConfig();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#business`,
        name: siteConfig.contact.brandName || "Snap With Friends",
        alternateName: "SWF Photobooth Bogor",
        description:
          "Layanan sewa photobooth Bogor & Jabodetabek untuk wedding, corporate, ulang tahun, dan pensi dengan cetak cepat studio, custom frame, dan Instant QR Softcopy + Live Photo.",
        url: SITE_URL,
        logo: `${SITE_URL}/images/logo/logo-swf-black-bg-feeds.png`,
        image: `${SITE_URL}/images/strips/photorex_13276_20260905-200203.jpg`,
        telephone: `+${siteConfig.contact.whatsappRaw || "6281564983340"}`,
        priceRange: "Rp 1.150.000 - Rp 2.000.000+",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bogor",
          addressRegion: "Jawa Barat",
          addressCountry: "ID",
        },
        areaServed: [
          { "@type": "City", name: "Bogor" },
          { "@type": "City", name: "Depok" },
          { "@type": "City", name: "Jakarta" },
          { "@type": "City", name: "Tangerang" },
          { "@type": "City", name: "Bekasi" },
        ],
        sameAs: siteConfig.contact.instagramUrl
          ? [siteConfig.contact.instagramUrl]
          : [],
        makesOffer: siteConfig.packages
          .filter(
            (pkg): pkg is typeof pkg & { price: number } =>
              typeof pkg.price === "number" && pkg.price > 0
          )
          .map((pkg) => ({
            "@type": "Offer",
            name: `Sewa Photobooth Bogor — ${pkg.label}`,
            price: String(pkg.price),
            priceCurrency: "IDR",
            availability: "https://schema.org/InStock",
            url: `${SITE_URL}/#pricelist`,
          })),
      },
      ...(siteConfig.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${SITE_URL}/#faq`,
              mainEntity: siteConfig.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPageClient siteConfig={siteConfig} />
    </>
  );
}
