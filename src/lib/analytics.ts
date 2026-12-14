import { getEnv } from "@/lib/env";

type ConsentCategory = "statistics" | "marketing";

declare global {
  interface Window {
    Cookiebot?: { consent?: Partial<Record<ConsentCategory, boolean>> };
    dataLayer?: IArguments[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const consentEvents = [
  "CookiebotOnConsentReady",
  "CookiebotOnLoad",
  "CookiebotOnAccept",
  "CookiebotOnDecline",
];

export const hasConsent = (category: ConsentCategory): boolean => {
  try {
    return typeof window !== "undefined" && window.Cookiebot?.consent?.[category] === true;
  } catch {
    // An inaccessible consent manager cannot establish permission.
    return false;
  }
};

export const subscribeConsent = (listener: () => void) => {
  consentEvents.forEach((event) => window.addEventListener(event, listener));
  return () => consentEvents.forEach((event) => window.removeEventListener(event, listener));
};

const loadCookiebot = () => {
  const id = import.meta.env.VITE_COOKIEBOT_ID?.trim();
  if (!id || document.getElementById("Cookiebot")) return;
  try {
    if (window.Cookiebot) return;
  } catch {
    // Respect browser restrictions on the consent manager.
    return;
  }
  const script = document.createElement("script");
  script.id = "Cookiebot";
  script.src = "https://consent.cookiebot.com/uc.js";
  script.dataset.cbid = id;
  script.dataset.blockingmode = "auto";
  document.head.appendChild(script);
};

const loadAnalytics = (gaId: string) => {
  if (document.getElementById("google-analytics")) return false;

  window.dataLayer ??= [];
  window.gtag ??= function () {
    // eslint-disable-next-line prefer-rest-params -- gtag.js expects an Arguments object, not an array.
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", gaId, { anonymize_ip: true, send_page_view: false });

  const script = document.createElement("script");
  script.id = "google-analytics";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(script);
  return true;
};

export const trackPageView = (path: string) => {
  const { gaId, isProd, privacyMode } = getEnv();
  if (!isProd || privacyMode || !gaId || !hasConsent("statistics")) return;
  // The child route effect can run before the app's initialization effect.
  if (!window.gtag) loadAnalytics(gaId);
  window.gtag?.("event", "page_view", { page_path: path.split(/[?#]/, 1)[0] });
};

const syncAnalytics = (sendPageView: boolean) => {
  const { gaId, isProd, privacyMode } = getEnv();
  if (!gaId || !isProd || privacyMode) return;
  const allowed = hasConsent("statistics");
  window[`ga-disable-${gaId}`] = !allowed;
  if (allowed && loadAnalytics(gaId) && sendPageView) {
    trackPageView(window.location.pathname);
  }
};

const onConsentChange = () => syncAnalytics(true);

export const initAnalytics = () => {
  const { gaId, adsensePubId, isProd, privacyMode } = getEnv();
  if (typeof window === "undefined" || !isProd || privacyMode || (!gaId && !adsensePubId)) return;

  if (gaId) {
    subscribeConsent(onConsentChange);
    syncAnalytics(false);
  }
  loadCookiebot();
};
