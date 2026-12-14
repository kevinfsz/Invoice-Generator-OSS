import { readFileSync } from "node:fs";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { AdsenseSlot } from "@/components/AdsenseSlot";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initAnalytics, trackPageView } from "@/lib/analytics";

const gaScripts = () => document.querySelectorAll('script[src*="googletagmanager.com"]');
const consent = (statistics: boolean, marketing = false) => {
  vi.stubGlobal("Cookiebot", { consent: { statistics, marketing } });
};

beforeEach(() => {
  vi.stubEnv("PROD", true);
  vi.stubEnv("DEV", false);
  vi.stubEnv("VITE_GA_ID", "G-TEST1234");
  vi.stubEnv("VITE_COOKIEBOT_ID", "demo-id");
  vi.stubEnv("VITE_ADSENSE_PUB_ID", "");
  vi.stubEnv("VITE_PRIVACY_MODE", "false");
  vi.stubGlobal("Cookiebot", undefined);
  vi.stubGlobal("gtag", undefined);
  vi.stubGlobal("dataLayer", []);
  vi.stubGlobal("ga-disable-G-TEST1234", undefined);
});

afterEach(() => {
  document.querySelectorAll("head script[src^='https://']").forEach((script) => script.remove());
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("analytics page views", () => {
  it.each([
    ["development", false, "G-TEST1234", "false"],
    ["missing ID", true, "", "false"],
    ["privacy mode", true, "G-TEST1234", " YES "],
  ] as const)("blocks initialization and existing tags in %s", (_, prod, id, privacy) => {
    vi.stubEnv("PROD", prod);
    vi.stubEnv("DEV", !prod);
    vi.stubEnv("VITE_GA_ID", id);
    vi.stubEnv("VITE_PRIVACY_MODE", privacy);
    consent(true, true);
    const spy = vi.fn();
    vi.stubGlobal("gtag", spy);

    initAnalytics();
    window.dispatchEvent(new Event("CookiebotOnAccept"));
    trackPageView("/about");

    expect(document.querySelector("script[src^='https://']")).toBeNull();
    expect(spy).not.toHaveBeenCalled();
    expect(window.dataLayer).toHaveLength(0);
  });

  it("sends page views in production with a GA ID and statistics consent", () => {
    consent(true);
    const spy = vi.fn();
    vi.stubGlobal("gtag", spy);
    trackPageView("/about?utm=test");
    expect(spy).toHaveBeenCalledWith("event", "page_view", { page_path: "/about" });
  });

  it.each([
    undefined,
    {},
    { consent: { statistics: false, marketing: true } },
    { consent: { statistics: "false" } },
    { get consent(): never { throw new Error("consent unavailable"); } },
  ])("blocks GA until statistics consent is explicitly true (case %#)", (cookiebot) => {
    vi.stubGlobal("Cookiebot", cookiebot);
    const spy = vi.fn();
    vi.stubGlobal("gtag", spy);
    trackPageView("/about");
    initAnalytics();
    window.dispatchEvent(new Event("CookiebotOnLoad"));

    expect(spy).not.toHaveBeenCalled();
    expect(gaScripts()).toHaveLength(0);
    expect(window.dataLayer).toHaveLength(0);
  });

  it("keeps the app usable when access to the Cookiebot global is blocked", () => {
    Object.defineProperty(window, "Cookiebot", {
      configurable: true,
      get() { throw new Error("blocked"); },
    });
    initAnalytics();
    trackPageView("/about");
    expect(gaScripts()).toHaveLength(0);
    expect(window.dataLayer).toHaveLength(0);
  });

  it("does not load the original deployment’s consent manager for forks", () => {
    vi.stubEnv("VITE_COOKIEBOT_ID", "");
    initAnalytics();
    expect(document.getElementById("Cookiebot")).toBeNull();
  });

  it("loads just Cookiebot while waiting, then sends the current page once and respects withdrawal", () => {
    initAnalytics();
    initAnalytics();
    expect(document.querySelectorAll('script#Cookiebot[src="https://consent.cookiebot.com/uc.js"]')).toHaveLength(1);
    expect(gaScripts()).toHaveLength(0);
    trackPageView("/before-consent");

    consent(true);
    for (const event of ["CookiebotOnConsentReady", "CookiebotOnLoad", "CookiebotOnAccept"]) {
      window.dispatchEvent(new Event(event));
    }
    expect(gaScripts()).toHaveLength(1);
    expect(window.dataLayer.map((entry) => Array.from(entry))).toEqual([
      ["js", expect.any(Date)],
      ["config", "G-TEST1234", { anonymize_ip: true, send_page_view: false }],
      ["event", "page_view", { page_path: window.location.pathname + window.location.search }],
    ]);

    consent(false);
    window.dispatchEvent(new Event("CookiebotOnDecline"));
    trackPageView("/after-withdrawal");
    expect(window["ga-disable-G-TEST1234"]).toBe(true);
    expect(window.dataLayer).toHaveLength(3);

    consent(true);
    window.dispatchEvent(new Event("CookiebotOnAccept"));
    trackPageView("/after-renewal");
    expect(window["ga-disable-G-TEST1234"]).toBe(false);
    expect(gaScripts()).toHaveLength(1);
    expect(window.dataLayer).toHaveLength(4);
  });

  it("captures a route mounted before the app effect with saved consent", () => {
    consent(true);
    trackPageView("/about");
    initAnalytics();
    expect(gaScripts()).toHaveLength(1);
    expect(window.dataLayer).toHaveLength(3);
    expect(Array.from(window.dataLayer[2])).toEqual(["event", "page_view", { page_path: "/about" }]);
  });

  it("keeps third-party loaders out of the static HTML entry point", () => {
    const html = readFileSync("index.html", "utf8");
    expect(html).not.toMatch(/consent\.cookiebot\.com|googletagmanager\.com|googlesyndication\.com/i);
  });
});

describe("AdSense consent", () => {
  let root: ReturnType<typeof createRoot>;
  let container: HTMLDivElement;
  const adScripts = () => document.querySelectorAll('script[src*="googlesyndication.com"]');
  const renderSlot = () => act(() => root.render(createElement(AdsenseSlot, { name: "slot1" })));

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("adsbygoogle", []);
    vi.stubEnv("VITE_GA_ID", "");
    vi.stubEnv("VITE_ADSENSE_PUB_ID", "ca-pub-123");
    vi.stubEnv("VITE_ADSENSE_SLOT_1", "123");
    container = document.createElement("div");
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    vi.useRealTimers();
  });

  it("waits for marketing consent even on an ads-only site and requests each slot once", () => {
    initAnalytics();
    renderSlot();
    expect(document.getElementById("Cookiebot")).not.toBeNull();
    expect(adScripts()).toHaveLength(0);
    expect(container.querySelector("ins")).toBeNull();

    consent(true, false);
    act(() => { window.dispatchEvent(new Event("CookiebotOnLoad")); });
    expect(adScripts()).toHaveLength(0);

    consent(false, true);
    act(() => { window.dispatchEvent(new Event("CookiebotOnConsentReady")); });
    expect(container.querySelector("ins")?.dataset.adSlot).toBe("123");
    act(() => { window.dispatchEvent(new Event("CookiebotOnAccept")); });
    vi.runAllTimers();
    expect(gaScripts()).toHaveLength(0);
    expect(adScripts()).toHaveLength(1);
    expect(window.adsbygoogle).toHaveLength(1);
  });

  it.each(["privacy", "development", "missing slot", "missing publisher", "unreadable consent"])(
    "does not load or queue ads with %s",
    (reason) => {
      consent(true, true);
      if (reason === "privacy") vi.stubEnv("VITE_PRIVACY_MODE", "on");
      if (reason === "development") vi.stubEnv("PROD", false);
      if (reason === "missing slot") vi.stubEnv("VITE_ADSENSE_SLOT_1", "");
      if (reason === "missing publisher") vi.stubEnv("VITE_ADSENSE_PUB_ID", "");
      if (reason === "unreadable consent") {
        vi.stubGlobal("Cookiebot", { get consent(): never { throw new Error("unavailable"); } });
      }

      renderSlot();
      vi.runAllTimers();
      expect(container.querySelector("ins")).toBeNull();
      expect(adScripts()).toHaveLength(0);
      expect(window.adsbygoogle).toHaveLength(0);
    },
  );

  it("rechecks consent before requesting an ad even if the event is delayed", () => {
    consent(false, true);
    renderSlot();
    consent(false, false);
    vi.runAllTimers();
    expect(window.adsbygoogle).toHaveLength(0);
  });

  it("removes the ad slot and cancels pending requests on withdrawal", () => {
    consent(false, true);
    renderSlot();
    expect(container.querySelector("ins")).not.toBeNull();
    consent(false, false);
    act(() => { window.dispatchEvent(new Event("CookiebotOnDecline")); });
    vi.runAllTimers();
    expect(container.querySelector("ins")).toBeNull();
    expect(window.adsbygoogle).toHaveLength(0);
  });
});
