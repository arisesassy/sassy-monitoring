import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll";
import { AuthSessionSync } from "@/components/providers/auth-session-sync";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { IdleMonitor } from "@/components/providers/idle-monitor";
import { Toaster } from "@/components/ui/toaster";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sassy.biz.id";
const siteTitle = "SASSY Monitoring";
const siteDescription =
  "IoT Monitoring Dashboard untuk Sistem Pengukusan SASSY";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s · ${siteTitle}`,
  },
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: siteTitle,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/images/home-hero-device.webp",
        alt: "Perangkat SASSY",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/images/home-hero-device.webp"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={cn("antialiased", jakarta.variable)}>
      <body className="min-h-screen flex flex-col font-sans bg-brand-bg text-foreground selection:bg-brand-green selection:text-white">
        <Toaster />
        <ScrollProgress />
        <AuthSessionSync>
          <IdleMonitor />
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </AuthSessionSync>
      </body>
    </html>
  );
}
