import { useI18n } from "@/lib/i18n";

export const SEOContent = () => {
  const { t } = useI18n();
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4 max-w-4xl">
        <article className="prose prose-lg max-w-none">
          <h2 className="text-3xl font-bold mb-6">{t("seoContent.h2Why")}</h2>

          <p className="text-muted-foreground mb-4">{t("seoContent.pIntro")}</p>

          <h3 className="text-2xl font-semibold mt-8 mb-4">{t("seoContent.h3Fast")}</h3>
          <p className="text-muted-foreground mb-4">{t("seoContent.pFast")}</p>

          <h3 className="text-2xl font-semibold mt-8 mb-4">{t("seoContent.h3Freelancers")}</h3>
          <p className="text-muted-foreground mb-4">{t("seoContent.pFreelancers")}</p>

          <h3 className="text-2xl font-semibold mt-8 mb-4">{t("seoContent.h3NoSignup")}</h3>
          <p className="text-muted-foreground mb-4">{t("seoContent.pNoSignup")}</p>

          <h3 className="text-2xl font-semibold mt-8 mb-4">{t("seoContent.h3BrowserLocal")}</h3>
          <p className="text-muted-foreground mb-4">{t("seoContent.pBrowserLocal")}</p>

          <h3 className="text-2xl font-semibold mt-8 mb-4">{t("seoContent.h3MultiCurrency")}</h3>
          <p className="text-muted-foreground mb-4">{t("seoContent.pMultiCurrency")}</p>

          <h3 className="text-2xl font-semibold mt-8 mb-4">{t("seoContent.h3ProfessionalLayout")}</h3>
          <p className="text-muted-foreground mb-4">{t("seoContent.pProfessionalLayout")}</p>

          <div className="mt-12 p-6 bg-accent rounded-lg border border-border">
            <h4 className="text-xl font-semibold mb-3">{t("seoContent.ctaTitle")}</h4>
            <p className="text-muted-foreground">{t("seoContent.ctaBody")}</p>
          </div>
        </article>
      </div>
    </section>
  );
};
