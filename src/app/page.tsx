import LandingPageClient from "@/components/LandingPageClient";
import { getSiteConfig } from "@/lib/site-config";

export const revalidate = 60;

export default async function HomePage() {
  const siteConfig = await getSiteConfig();
  return <LandingPageClient siteConfig={siteConfig} />;
}
