import React from "react";
import { Helmet } from "react-helmet";
import { getIndustries } from "@/lib/industry";
import { useI18n, fileLocaleToPath, allLocales } from "@/lib/i18n";
import { canonicalUrl } from "@/lib/env";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";

const Industries = () => {
  const { t, locale } = useI18n();
  const industries = React.useMemo(() => getIndustries(locale), [locale]);
  const [q, setQ] = React.useState("");
  const term = q.trim().toLowerCase();
  const filtered = industries.filter(({ industryName, seoDescription, slug }) =>
    [industryName, seoDescription, slug].some(value => value.toLowerCase().includes(term))
  );
  const selfCanonical = canonicalUrl(`${fileLocaleToPath(locale)}industries`);
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: industries.map((d, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: d.industryName,
      url: canonicalUrl(`${fileLocaleToPath(locale)}industry/${d.slug}`),
    })),
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("footer.title"), item: canonicalUrl(fileLocaleToPath(locale)) },
      { "@type": "ListItem", position: 2, name: t("industries.title"), item: selfCanonical },
    ],
  };
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>{t("industries.title")}</title>
        <meta name="description" content={t("industries.description")} />
        <meta property="og:title" content={t("industries.title")} />
        <meta property="og:description" content={t("industries.description")} />
        <meta property="og:url" content={selfCanonical} />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="canonical" href={selfCanonical} />
        {allLocales.map((l) => (
          <link key={l} rel="alternate" hrefLang={l.toLowerCase()} href={canonicalUrl(`${fileLocaleToPath(l)}industries`)} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={canonicalUrl(`/en/industries`)} />
        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <section className="container mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{t("industries.title")}</h1>
        <p className="text-muted-foreground mb-6">{t("industries.description")}</p>
        <div className="flex items-center gap-3 mb-6">
          <Input type="search" aria-label={t("industries.searchPlaceholder")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("industries.searchPlaceholder")} className="max-w-md" />
          <div role="status" className="text-sm text-muted-foreground">{t("industries.count").replace("{n}", String(filtered.length))}</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 && (
            <div className="col-span-full text-sm text-muted-foreground">{t("industries.noResults")}</div>
          )}
          {filtered.map((d) => (
            <Link key={d.slug} to={`${fileLocaleToPath(locale)}industry/${d.slug}`} className="rounded-lg border p-4 hover:bg-muted">
              <div className="font-semibold">{d.industryName}</div>
              <div className="text-sm text-muted-foreground">{d.seoDescription}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Industries;
