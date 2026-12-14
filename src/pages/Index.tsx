import { Hero } from "@/components/Hero";
import { InvoiceForm } from "@/components/InvoiceForm";
import { FeatureBlocks } from "@/components/FeatureBlocks";
import { SEOContent } from "@/components/SEOContent";
import { FAQ } from "@/components/FAQ";
import { SocialShare } from "@/components/SocialShare";
import { Footer } from "@/components/Footer";
import { Helmet } from "react-helmet";
import { StructuredData } from "@/components/StructuredData";
import { AdsenseSlot } from "@/components/AdsenseSlot";
import { useIsMobile } from "@/hooks/use-mobile";
import { FAQStructuredData } from "@/components/FAQStructuredData";
import { Link } from "react-router-dom";
import { useI18n, fileLocaleToPath, allLocales } from "@/lib/i18n";
import { canonicalUrl } from "@/lib/env";
import { getIndustries } from "@/lib/industry";

const Index = () => {
  const { t, locale } = useI18n();
  const isMobile = useIsMobile();
  const selfCanonical = canonicalUrl(fileLocaleToPath(locale));
  return (
    <>
      <Helmet>
        <title>{t("seo.title.home")}</title>
        <meta name="description" content={t("seo.description.home")} />
        <meta property="og:title" content={t("seo.title.home")} />
        <meta property="og:description" content={t("seo.description.home")} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="canonical" href={selfCanonical} />
        {allLocales.map((l) => (
          <link key={l} rel="alternate" hrefLang={l.toLowerCase()} href={canonicalUrl(fileLocaleToPath(l))} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={canonicalUrl("/en/")} />
      </Helmet>
      <StructuredData />
      <FAQStructuredData />

      <div className="min-h-screen">
        <Hero />
        <InvoiceForm />
        <FeatureBlocks />
        <SEOContent />
        <section className="container mx-auto px-4 py-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">{t("home.industryTemplatesTitle")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {getIndustries(locale).slice(0, 9).map((d) => (
              <Link key={d.slug} to={`${fileLocaleToPath(locale)}industry/${d.slug}`} className="rounded-lg border p-4 hover:bg-muted">
                <div className="font-semibold">{d.industryName}</div>
                <div className="text-sm text-muted-foreground">{d.seoDescription}</div>
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <Link to={`${fileLocaleToPath(locale)}industries`} className="inline-block text-primary hover:underline">
              {t("home.viewAllIndustries")}
            </Link>
          </div>
        </section>
        <FAQ />
        <SocialShare />

        {/* Mobile-only ad near footer */}
        {isMobile && (
          <section className="py-8 bg-accent md:hidden">
            <div className="container mx-auto px-4 text-center">
              <AdsenseSlot name="slot3" sizeHint="300x250 or responsive" className="inline-block" />
            </div>
          </section>
        )}

        <Footer />
      </div>
    </>
  );
};

export default Index;
