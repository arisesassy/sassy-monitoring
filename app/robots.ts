import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sassy.biz.id";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/history", "/profile", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
