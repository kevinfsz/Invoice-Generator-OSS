import React from "react";
import { Helmet } from "react-helmet";
import { InvoiceForm } from "@/components/InvoiceForm";
import { useI18n, fileLocaleToPath, allLocales } from "@/lib/i18n";
import { canonicalUrl } from "@/lib/env";
import { getIndustries, type IndustryData } from "@/lib/industry";
import { Link } from "react-router-dom";

type Props = {
  data: IndustryData;
  prefill: React.ComponentProps<typeof InvoiceForm>["prefill"];
};

function getMistakeMeta(text: string) {
  const s = text.toLowerCase();
  if (s.includes("licens") || s.includes("copyright")) return { desc: "Clarify licensing scope and transfer timing in invoice notes", anchor: "customizing" };
  if (s.includes("revision")) return { desc: "Set revision rounds and time window to prevent scope creep", anchor: "making" };
  if (s.includes("change order")) return { desc: "Require written, signed change orders with IDs before billing", anchor: "making" };
  if (s.includes("retainage")) return { desc: "State retainage %, cumulative retained, and release conditions clearly", anchor: "requirements" };
  if (s.includes("hs code")) return { desc: "Provide HS codes and origin per item; match the packing list", anchor: "requirements" };
  if (s.includes("incoterms")) return { desc: "Specify Incoterms, responsibilities, cost allocation, and ports", anchor: "requirements" };
  if (s.includes("swift") || s.includes("iban") || s.includes("bank")) return { desc: "Include banking identifiers and payment terms to avoid failures", anchor: "payments" };
  if (s.includes("kill fee")) return { desc: "Define kill fee % and triggers to protect effort", anchor: "making" };
  if (s.includes("timesheet") || s.includes("hours")) return { desc: "Track hours with timesheets and activity summaries to justify charges", anchor: "making" };
  return { desc: "Make rules and evidence explicit in invoice and contract terms", anchor: "how" };
}

function IndustryHead({ data }: Pick<Props, "data">) {
  const { slug, seoTitle, seoDescription, industryName, faqs } = data;
  const { t, locale } = useI18n();
  const home = fileLocaleToPath(locale);
  const canonical = canonicalUrl(`${home}industry/${slug}`);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("footer.title"), item: canonicalUrl(home) },
      { "@type": "ListItem", position: 2, name: t("industries.title"), item: canonicalUrl(`${home}industries`) },
      { "@type": "ListItem", position: 3, name: industryName, item: canonical },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <Helmet>
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:url" content={canonical} />
      <meta name="twitter:card" content="summary_large_image" />
      <link rel="canonical" href={canonical} />
      {allLocales.map(l => (
        <link key={l} rel="alternate" hrefLang={l.toLowerCase()} href={canonicalUrl(`${fileLocaleToPath(l)}industry/${slug}`)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl(`/en/industry/${slug}`)} />
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
    </Helmet>
  );
}

export function IndustryInvoicePage({ data, prefill }: Props) {
  const { slug, industryName, heroTitle, introText, painPoints, defaultLineItems, faqs } = data;
  const { bestPractices, clauseExamples, commonMistakes } = data;
  const { t, locale } = useI18n();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <IndustryHead data={data} />
      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-12">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {heroTitle}
          </h1>
          {introText && (
            <p className="mt-3 text-muted-foreground">{introText}</p>
          )}
          <div className="mt-6">
            <a
              href="#invoice-builder"
              className="inline-flex items-center rounded-md bg-blue-600 px-5 py-3 text-white shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              {t("industry.ctaEdit")}
            </a>
          </div>
          <div className="mt-8">
            <InvoiceForm key={`${locale}:${slug}`} prefill={prefill} />
          </div>
        </section>

        {/* SEO Content Section (Below the fold) */}
        <article className="container mx-auto px-4 pb-16">
          {painPoints.length > 0 && (
            <section className="prose prose-blue dark:prose-invert max-w-none">
              <h2>{t("industry.whyUsePrefix")} {industryName}?</h2>
              <ul>
                {painPoints.map(point => <li key={point}>{point}</li>)}
              </ul>
            </section>
          )}

          <section className="prose prose-blue dark:prose-invert max-w-none mt-10">
            <h2>{t("industry.commonItemsPrefix")} {industryName}</h2>
            <ul>
              {defaultLineItems.map(item => <li key={item.description}>{item.description}</li>)}
            </ul>
          </section>

          {bestPractices.length > 0 && (
            <section className="prose prose-blue dark:prose-invert max-w-none mt-10">
              <h2>{t("industry.bestPracticesTitle")} {industryName}</h2>
              <ul>
                {bestPractices.map((bp, idx) => (
                  <li key={idx}>{bp}</li>
                ))}
              </ul>
            </section>
          )}

          {clauseExamples.length > 0 && (
            <section className="prose prose-blue dark:prose-invert max-w-none mt-10">
              <h2>{t("industry.clauseExamplesTitle")} {industryName}</h2>
              <ul>
                {clauseExamples.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </section>
          )}

          {commonMistakes.length > 0 && (
            <section className="prose prose-blue dark:prose-invert max-w-none mt-10">
              <h2>{t("industry.commonMistakesTitle")}</h2>
              <ul>
                {commonMistakes.map((m, idx) => {
                  const meta = getMistakeMeta(m);
                  const href = `${fileLocaleToPath(locale)}help#${meta.anchor}`;
                  return (
                    <li key={idx}>
                      {m}
                      <span className="block text-sm text-muted-foreground">{meta.desc} · <a href={href}>{t("industry.learnMore")}</a></span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="prose prose-blue dark:prose-invert max-w-none mt-10">
            <h2>{t("industry.relatedTitle")}</h2>
            <ul>
              {getIndustries(locale)
                .filter((d) => d.slug !== slug)
                .slice(0, 5)
                .map((d) => (
                  <li key={d.slug}>
                    <Link to={`${fileLocaleToPath(locale)}industry/${d.slug}`}>{d.industryName}</Link>
                  </li>
                ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link to={`${fileLocaleToPath(locale)}industries`}>{t("home.viewAllIndustries")}</Link>
              <a href="#invoice-builder" className="text-primary underline">
                {t("industry.ctaEdit")} → {t("action.downloadPdf")}
              </a>
            </div>
          </section>

          <section className="prose prose-blue dark:prose-invert max-w-none mt-10">
            <h2>{t("industry.faqTitle")}</h2>
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <details key={idx} className="rounded-lg border p-4">
                  <summary className="cursor-pointer font-medium">
                    {faq.question}
                  </summary>
                  <div className="mt-2 text-foreground">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </section>
        </article>
      </main>

      <footer className="border-t bg-muted">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} {t("footer.title")} {t("footer.rightsReserved")}
        </div>
      </footer>
    </div>
  );
}

export default IndustryInvoicePage;
