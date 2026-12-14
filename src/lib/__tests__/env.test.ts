import { afterEach, describe, expect, it, vi } from "vitest";
import { canonicalUrl, getEnv } from "@/lib/env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("env helpers", () => {
  it("treats absent or blank configuration as unset even with a local .env", () => {
    vi.stubEnv("PROD", true);
    vi.stubEnv("DEV", false);
    vi.stubEnv("VITE_ENV_NAME", "  ");
    vi.stubEnv("VITE_GA_ID", undefined);
    vi.stubEnv("VITE_ADSENSE_PUB_ID", " ");
    vi.stubEnv("VITE_ADSENSE_SLOT_1", undefined);
    vi.stubEnv("VITE_ADSENSE_SLOT_2", "");
    vi.stubEnv("VITE_ADSENSE_SLOT_3", " ");
    vi.stubEnv("VITE_SITE_URL", undefined);
    vi.stubEnv("VITE_PRIVACY_MODE", undefined);

    expect(getEnv()).toEqual({
      gaId: null,
      adsensePubId: null,
      adsenseSlots: { slot1: null, slot2: null, slot3: null },
      siteUrl: null,
      envName: "production",
      isProd: true,
      isDev: false,
      privacyMode: false,
    });
    expect(canonicalUrl("/about")).toBe(window.location.origin + "/about");
  });

  it("trims configured IDs and uses the configured canonical origin", () => {
    vi.stubEnv("VITE_GA_ID", " G-TEST1234 ");
    vi.stubEnv("VITE_ADSENSE_PUB_ID", " ca-pub-123 ");
    vi.stubEnv("VITE_ADSENSE_SLOT_1", " 111 ");
    vi.stubEnv("VITE_ADSENSE_SLOT_2", "222");
    vi.stubEnv("VITE_ADSENSE_SLOT_3", "333");
    vi.stubEnv("VITE_SITE_URL", " https://example.org/ ");

    expect(getEnv()).toMatchObject({
      gaId: "G-TEST1234",
      adsensePubId: "ca-pub-123",
      adsenseSlots: { slot1: "111", slot2: "222", slot3: "333" },
    });
    expect(canonicalUrl("/about")).toBe("https://example.org/about");
  });

  it.each(["1", " TRUE ", "Yes", "on"])("enables privacy mode for %s", (flag) => {
    vi.stubEnv("VITE_PRIVACY_MODE", flag);
    expect(getEnv().privacyMode).toBe(true);
  });

  it.each(["0", "false", "no", "off", ""])("disables privacy mode for %s", (flag) => {
    vi.stubEnv("VITE_PRIVACY_MODE", flag);
    expect(getEnv().privacyMode).toBe(false);
  });
});
