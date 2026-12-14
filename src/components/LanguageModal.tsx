import React from "react";
import { Languages } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n, allLocales } from "@/lib/i18n";

const labelMap: Record<string, string> = {
  en: "English",
  es: "Español",
  "pt-BR": "Português (Brasil)",
  fr: "Français",
  de: "Deutsch",
  "zh-CN": "简体中文",
};

export const LanguageModal: React.FC<{ className?: string }> = ({ className }) => {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = React.useState(false);

  const onSelect = (next: typeof locale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          aria-label={t("i18n.changeLanguage")}
          className={`inline-flex items-center justify-center rounded-md text-foreground hover:bg-accent transition-colors focus:outline-none focus:ring-0 ${className || ""}`}
          style={{ width: 48, height: 48 }}
        >
          <Languages className="w-5 h-5" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("i18n.changeLanguage")}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          {allLocales.map((l) => (
            <button
              key={l}
              onClick={() => onSelect(l)}
              className={`px-4 py-3 rounded-md border text-sm transition-colors hover:bg-accent ${l === locale ? "bg-accent" : "bg-background"}`}
              aria-current={l === locale ? "true" : undefined}
            >
              {labelMap[l]}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
