import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import IndustryInvoicePage from "@/components/IndustryInvoicePage";
import { applyIndustryTemplate, getIndustry } from "@/lib/industry";
import { fileLocaleToPath, useI18n } from "@/lib/i18n";

export default function Industry() {
  const { slug = "" } = useParams();
  const { locale, t } = useI18n();
  const match = getIndustry(slug, locale);

  if (!match) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <Helmet>
          <title>404</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <h1 className="mb-4 text-3xl font-bold">404</h1>
        <Link className="text-primary underline" to={`${fileLocaleToPath(locale)}industries`}>
          {t("home.viewAllIndustries")}
        </Link>
      </main>
    );
  }

  const prefill = applyIndustryTemplate(match.slug, undefined, locale);
  return <IndustryInvoicePage data={match} prefill={prefill} />;
}
