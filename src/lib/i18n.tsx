import React from "react";

export type FileLocale = "en" | "es" | "pt-BR" | "fr" | "de" | "zh-CN";
export type PathLocale = "en" | "es" | "pt-br" | "fr" | "de" | "zh-cn";

const pathToFile: Record<PathLocale, FileLocale> = {
  en: "en",
  es: "es",
  "pt-br": "pt-BR",
  fr: "fr",
  de: "de",
  "zh-cn": "zh-CN",
};

const fileToPath: Record<FileLocale, PathLocale> = {
  en: "en",
  es: "es",
  "pt-BR": "pt-br",
  fr: "fr",
  de: "de",
  "zh-CN": "zh-cn",
};

export type Messages = Record<string, string>;

type I18nContextValue = {
  locale: FileLocale;
  messages: Messages;
  t: (key: string) => string;
  setLocale: (next: FileLocale) => void;
};

const I18nContext = React.createContext<I18nContextValue | null>(null);

const supportedPathLocales: PathLocale[] = ["en", "es", "pt-br", "fr", "de", "zh-cn"];

export const getLocaleFromPath = (pathname: string): PathLocale => {
  const seg = (pathname || "/").replace(/^\//, "").split("/")[0].toLowerCase();
  return (supportedPathLocales.includes(seg as PathLocale) ? (seg as PathLocale) : "en");
};

export const getInitialLocale = (): FileLocale => {
  try {
    const fromPath = pathToFile[getLocaleFromPath(typeof window !== "undefined" ? window.location.pathname : "/")];
    return fromPath || (localStorage.getItem("locale") as FileLocale) || "en";
  } catch {
    return "en";
  }
};

export const navigateToLocale = (next: FileLocale) => {
  const pathLocale = fileToPath[next];
  const current = typeof window !== "undefined" ? window.location.pathname : "/";
  const parts = current.replace(/^\//, "").split("/");
  const first = parts[0]?.toLowerCase() || "";
  const isLocalized = supportedPathLocales.includes(first as PathLocale);
  const rest = isLocalized ? parts.slice(1).join("/") : parts.join("/");
  const target = `/${pathLocale}/${rest}`.replace(/\/+$/, "/");
  try {
    localStorage.setItem("locale", next);
  } catch { /* Storage can be unavailable in private browsing. */ }
  if (typeof window !== "undefined") {
    window.location.pathname = target;
  }
};

export const loadLocale = async (locale: FileLocale): Promise<Messages> => {
  const res = await fetch(`/i18n/${locale}.json`, { cache: "no-store" });
  const json = (await res.json()) as Messages;
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale.toLowerCase();
  }
  try {
    localStorage.setItem("locale", locale);
  } catch { /* Storage can be unavailable in private browsing. */ }
  return json;
};

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = React.useState<FileLocale>(getInitialLocale());
  const [messages, setMessages] = React.useState<Messages>({});

  React.useEffect(() => {
    loadLocale(locale).then(setMessages).catch(() => setMessages({}));
  }, [locale]);

  const setLocale = (next: FileLocale) => {
    setLocaleState(next);
    navigateToLocale(next);
  };

  const t = React.useCallback((key: string) => {
    return messages[key] ?? key;
  }, [messages]);

  return (
    <I18nContext.Provider value={{ locale, messages, t, setLocale }}>{children}</I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = React.useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};

export const fileLocaleToPath = (l: FileLocale): string => `/${fileToPath[l]}/`;
export const allLocales: FileLocale[] = ["en", "es", "pt-BR", "fr", "de", "zh-CN"];
