import { ogImage, siteName, siteUrl } from "@/lib/site-config";

export function GuideStructuredData() {
  const pageUrl = `${siteUrl}/guide`;
  const organizationId = `${siteUrl}/#organization`;

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${pageUrl}#article`,
        headline: "Panduan Penggunaan SASSY",
        description:
          "Panduan operator SASSY untuk keselamatan, persiapan jaringan, pengoperasian, troubleshooting, dan maintenance.",
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        inLanguage: "id-ID",
        dateModified: "2026-12-15",
        image: `${siteUrl}${ogImage.url}`,
        author: {
          "@type": "Organization",
          "@id": organizationId,
          name: "Tim SASSY",
          url: siteUrl,
        },
        publisher: {
          "@type": "Organization",
          "@id": organizationId,
          name: siteName,
          url: siteUrl,
        },
        audience: {
          "@type": "Audience",
          audienceType: "Operator alat SASSY",
        },
        about: [
          { "@type": "Thing", name: "Pengoperasian steamer SASSY" },
          { "@type": "Thing", name: "Keselamatan pengukusan" },
          { "@type": "Thing", name: "Pemantauan telemetri ESP32-S3" },
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: `${siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Panduan Penggunaan",
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <script
      id="guide-structured-data"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
