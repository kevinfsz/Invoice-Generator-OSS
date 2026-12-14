export type FileLocale = "en" | "es" | "pt-BR" | "fr" | "de" | "zh-CN";

const defaultCurrencyByLocale: Record<FileLocale, string> = {
  en: "USD",
  es: "EUR",
  "pt-BR": "BRL",
  fr: "EUR",
  de: "EUR",
  "zh-CN": "CNY",
};

export const getDefaultCurrency = (locale: FileLocale): string => defaultCurrencyByLocale[locale] || "USD";

export const formatCurrency = (
  amount: number,
  opts: { locale: FileLocale; currency?: string }
): string => {
  const currency = opts.currency || getDefaultCurrency(opts.locale);
  try {
    return new Intl.NumberFormat(opts.locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(
      amount || 0
    );
  } catch {
    return `${currency} ${Number(amount || 0).toFixed(2)}`;
  }
};

export const formatDate = (value: string | Date, opts: { locale: FileLocale }): string => {
  try {
    const d = typeof value === "string" ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + "T00:00:00" : value) : value;
    if (isNaN(d.getTime())) return String(value);
    return new Intl.DateTimeFormat(opts.locale, { year: "numeric", month: "short", day: "numeric" }).format(d);
  } catch {
    return typeof value === "string" ? value : value.toISOString().split("T")[0];
  }
};
