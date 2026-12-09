import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { AuthSessionSync } from "@/components/providers/auth-session-sync";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { IdleMonitor } from "@/components/providers/idle-monitor";
import { Toaster } from "@/components/ui/toaster";
import {
  ogImage,
  siteDescription,
  siteKeywords,
  siteName,
  siteUrl,
} from "@/lib/site-config";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName,
    template: `%s · ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: siteKeywords,
  authors: [{ name: "Tim SASSY" }],
  creator: "Tim SASSY",
  publisher: siteName,
  category: "technology",
  formatDetection: {
    telephone: false,
  },
  verification: {
    google: "6aDAUh0nHz31wv6n7naD5y_BixR5bYOMIZHUs4yoUl4",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName,
    title: siteName,
    description: siteDescription,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: [ogImage.url],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#536431",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={cn("antialiased", jakarta.variable)}>
      <body className="min-h-screen flex flex-col font-sans bg-brand-bg text-foreground selection:bg-brand-green selection:text-white">
        <Toaster />
        <ScrollProgress />
        <AuthSessionSync>
          <IdleMonitor />
          {children}
        </AuthSessionSync>
      </body>
    </html>
  );
}
