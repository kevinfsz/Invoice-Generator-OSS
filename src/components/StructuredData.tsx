import { Helmet } from "react-helmet";
import { getEnv, canonicalUrl } from "@/lib/env";
import { useI18n, fileLocaleToPath } from "@/lib/i18n";

export const StructuredData = () => {
  const { t, locale } = useI18n();
  const { siteUrl } = getEnv();
  const origin = siteUrl || (typeof window !== "undefined" ? window.location.origin : "");
  const pageUrl = canonicalUrl(fileLocaleToPath(locale));

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: t("structured.siteName"),
    url: pageUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${origin}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const software = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: t("structured.softwareName"),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    url: pageUrl,
  };

  return (
    <Helmet>
      <link rel="canonical" href={pageUrl} />
      <script type="application/ld+json">{JSON.stringify(website)}</script>
      <script type="application/ld+json">{JSON.stringify(software)}</script>
    </Helmet>
  );
};
