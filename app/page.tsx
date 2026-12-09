import type { Metadata } from "next";
import { CinematicHero } from "@/components/ui/cinematic-landing-hero";
import { AboutSassy } from "@/components/landing/about-sassy";
import { DeviceModel } from "@/components/landing/device-model";
import { ElectronicsFlow } from "@/components/landing/electronics-flow";
import { KeyComponents } from "@/components/landing/key-components";
import { TeamSection } from "@/components/landing/team-section";
import { Faq } from "@/components/landing/faq";
import { BottomCta } from "@/components/landing/bottom-cta";
import { Footer } from "@/components/landing/footer";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll";
import {
  FaqStructuredData,
  SiteStructuredData,
} from "@/components/seo/structured-data";
import { ogImage, siteDescription, siteKeywords, siteName } from "@/lib/site-config";

const homeTitle = "SASSY — Pengukusan Kain & Kulit Terukur";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: siteDescription,
  keywords: siteKeywords,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName,
    title: homeTitle,
    description: siteDescription,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: siteDescription,
    images: [ogImage.url],
  },
};

export default function Home() {
  return (
    <>
      <SiteStructuredData />
      <FaqStructuredData />
      <SmoothScrollProvider>
        <main className="min-h-[100dvh] overflow-x-clip bg-[#F8F9F5] text-[#2B3024]">
          <CinematicHero />
          <AboutSassy />
          <DeviceModel />
          <ElectronicsFlow />
          <KeyComponents />
          <TeamSection />
          <Faq />
          <BottomCta />
        </main>
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}
