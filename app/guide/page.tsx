import type { Metadata } from "next";
import { GuideHeader } from "@/components/guide/guide-header";
import { GuideHero } from "@/components/guide/guide-hero";
import { GuideNav } from "@/components/guide/guide-nav";
import { GuideSafety } from "@/components/guide/guide-safety";
import { GuideNetwork } from "@/components/guide/guide-network";
import { GuideOperation } from "@/components/guide/guide-operation";
import { GuideTroubleshooting } from "@/components/guide/guide-troubleshooting";
import { GuideMaintenance } from "@/components/guide/guide-maintenance";
import { Footer } from "@/components/landing/footer";
import { GuideStructuredData } from "@/components/seo/guide-structured-data";
import { ogImage, siteName } from "@/lib/site-config";

const guideTitle = "Panduan Penggunaan SASSY";
const guideDescription =
  "Panduan operator SASSY: keselamatan, persiapan jaringan, pengoperasian, troubleshooting, dan maintenance alat pengukusan kain dan kulit.";

export const metadata: Metadata = {
  title: "Panduan Penggunaan",
  description: guideDescription,
  keywords: [
    "panduan SASSY",
    "cara menggunakan steamer",
    "operator alat",
    "pemantauan suhu",
    "ESP32-S3",
    "dashboard admin",
  ],
  alternates: {
    canonical: "/guide",
  },
  openGraph: {
    type: "article",
    locale: "id_ID",
    url: "/guide",
    siteName,
    title: guideTitle,
    description: guideDescription,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: guideTitle,
    description: guideDescription,
    images: [ogImage.url],
  },
};

export default function GuidePage() {
  return (
    <div id="top" className="min-h-[100svh] bg-[#F8F9F5] text-[#2B3024]">
      <GuideStructuredData />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#536431] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#6E8143]"
      >
        Lewati ke konten
      </a>
      <GuideHeader />
      <main id="content">
        <GuideHero />

        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 py-8 sm:py-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10 lg:py-12">
            <GuideNav />

            <div className="min-w-0 space-y-6 print:space-y-10">
              <GuideSafety />
              <GuideNetwork />
              <GuideOperation />
              <GuideTroubleshooting />
              <GuideMaintenance />
            </div>
          </div>
        </div>
      </main>
      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}
