import React from "react";
import { Link } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import { LanguageModal } from "@/components/LanguageModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useI18n, fileLocaleToPath } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import "./NavBar.scss";

export const NavBar: React.FC = () => {
  const { t, locale } = useI18n();
  const home = fileLocaleToPath(locale);
  const { theme } = useTheme();
  const helpText = t("nav.help");
  const guideText = t("nav.guide");
  return (
    <header className={`navbar navbar-shadow ${theme === "dark" ? "dark" : ""}`}>
      <div className="navbar-inner container mx-auto">
        <Link to={home} className="brand">
          <img src="/invoice-mark.svg" alt="Invoice Generator" className="w-8 h-8" />
          <span>Invoice Generator</span>
        </Link>
        <nav className="nav-menu">
          <NavLink to={home} className="opacity-85" activeClassName="opacity-100 font-semibold">
            Home
          </NavLink>
          <NavLink to={home + "help"} className="opacity-85" activeClassName="opacity-100 font-semibold">
            {helpText === "nav.help" ? "help" : helpText}
          </NavLink>
          <NavLink to={home + "guide"} className="opacity-85" activeClassName="opacity-100 font-semibold">
            {guideText === "nav.guide" ? "Invoicing Guide" : guideText}
          </NavLink>
        </nav>
        <div className="action-icons">
          <LanguageModal />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
