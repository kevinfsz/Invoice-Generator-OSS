import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n";

export const Footer = () => {
  const { t } = useI18n();
  return (
    <footer className="bg-background text-foreground py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-bold text-lg mb-4">{t("footer.title")}</h3>
            <p className="text-sm opacity-80">{t("footer.tagline")}</p>
            <a className="inline-block mt-4 underline" href="https://github.com/kevinfsz/Invoice-Generator-OSS">GitHub</a>
          </div>
          <div>
            <h4 className="font-semibold mb-4">{t("footer.quickLinks")}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="opacity-80 hover:opacity-100 transition-opacity">{t("footer.about")}</Link>
              </li>
              <li>
                <Link to="/privacy" className="opacity-80 hover:opacity-100 transition-opacity">{t("footer.privacy")}</Link>
              </li>
              <li>
                <Link to="/terms" className="opacity-80 hover:opacity-100 transition-opacity">{t("footer.terms")}</Link>
              </li>
              <li>
                <Link to="/contact" className="opacity-80 hover:opacity-100 transition-opacity">{t("footer.contact")}</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">{t("footer.features")}</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li>{t("footer.feature.freeMaker")}</li>
              <li>{t("footer.feature.pdf")}</li>
              <li>{t("footer.feature.multiCurrency")}</li>
              <li>{t("footer.feature.logoUpload")}</li>
              <li>{t("footer.feature.noSignup")}</li>
            </ul>
          </div>

        </div>
        <div className="pt-8 border-t border-border text-center text-sm opacity-80">
          <p>&copy; {new Date().getFullYear()} {t("footer.title")}. {t("footer.rightsReserved")}</p>
        </div>
      </div>
    </footer>
  );
};
