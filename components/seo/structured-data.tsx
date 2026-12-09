import { faqItems } from "@/components/landing/faq-data";
import { ogImage, siteDescription, siteLogo, siteName, siteUrl } from "@/lib/site-config";

function JsonLd({
  id,
  data,
}: {
  id: string;
  data: Record<string, unknown>;
}) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function SiteStructuredData() {
  const organizationId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;

  return (
    <JsonLd
      id="site-structured-data"
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": organizationId,
            name: "SASSY",
            alternateName: siteName,
            url: siteUrl,
            description: siteDescription,
            image: `${siteUrl}${ogImage.url}`,
            logo: {
              "@type": "ImageObject",
              url: `${siteUrl}${siteLogo.url}`,
              width: siteLogo.width,
              height: siteLogo.height,
            },
          },
          {
            "@type": "WebSite",
            "@id": websiteId,
            url: siteUrl,
            name: siteName,
            description: siteDescription,
            inLanguage: "id-ID",
            publisher: { "@id": organizationId },
          },
        ],
      }}
    />
  );
}

export function FaqStructuredData() {
  return (
    <JsonLd
      id="faq-structured-data"
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        inLanguage: "id-ID",
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      }}
    />
  );
}
