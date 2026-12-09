import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ogImage, siteName } from "@/lib/site-config";

const description =
  "Masuk ke dashboard admin SASSY untuk memantau suhu, pembakaran, dan sesi pengukusan.";

export const metadata: Metadata = {
  title: "Masuk Admin",
  description,
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/login",
    siteName,
    title: "Masuk Admin",
    description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Masuk Admin",
    description,
    images: [ogImage.url],
  },
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
