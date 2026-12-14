export type AppEnv = {
  gaId: string | null;
  adsensePubId: string | null;
  adsenseSlots: Record<string, string | null>;
  siteUrl: string | null;
  envName: string;
  isProd: boolean;
  isDev: boolean;
  privacyMode: boolean;
};

const readString = (value: unknown): string | null =>
  typeof value === "string" ? value.trim() || null : null;

export const getEnv = (): AppEnv => {
  const e = import.meta.env;
  return {
    gaId: readString(e.VITE_GA_ID),
    adsensePubId: readString(e.VITE_ADSENSE_PUB_ID),
    adsenseSlots: {
      slot1: readString(e.VITE_ADSENSE_SLOT_1),
      slot2: readString(e.VITE_ADSENSE_SLOT_2),
      slot3: readString(e.VITE_ADSENSE_SLOT_3),
    },
    siteUrl: readString(e.VITE_SITE_URL),
    envName: readString(e.VITE_ENV_NAME) ?? (e.PROD ? "production" : "development"),
    isProd: e.PROD,
    isDev: e.DEV,
    privacyMode: /^(1|true|yes|on)$/i.test(readString(e.VITE_PRIVACY_MODE) ?? ""),
  };
};

export const canonicalUrl = (path = "/"): string => {
  const { siteUrl } = getEnv();
  const base = siteUrl || (typeof window !== "undefined" ? window.location.origin : "");
  try {
    const url = new URL(path, base);
    return url.toString();
  } catch {
    return base + path;
  }
};
