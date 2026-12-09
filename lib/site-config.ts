const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.sassy.biz.id";

export const siteUrl = rawSiteUrl.replace(/\/+$/, "");

export const siteName = "SASSY Monitoring";

export const siteDescription =
  "SASSY memantau suhu dan pembakaran saat mengukus kain dan kulit, didukung telemetri ESP32-S3 dan dashboard admin.";

export const siteKeywords = [
  "SASSY",
  "pengukusan kain",
  "pengukusan kulit",
  "pemantauan suhu",
  "IoT monitoring",
  "ESP32-S3",
  "dashboard admin",
];

export const ogImage = {
  url: "/images/og-sassy.png",
  width: 1200,
  height: 630,
  alt: "Perangkat pengukusan SASSY dengan gambaran pemantauan suhu dan pembakaran.",
};

export const siteLogo = {
  url: "/images/sassy-logo.png",
  width: 512,
  height: 512,
};
