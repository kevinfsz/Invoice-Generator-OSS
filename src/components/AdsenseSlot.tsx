import React from "react";
import { hasConsent, subscribeConsent } from "@/lib/analytics";
import { getEnv } from "@/lib/env";

declare global {
  interface Window {
    adsbygoogle?: { push: (request: Record<string, never>) => unknown };
  }
}

type Props = {
  name?: "slot1" | "slot2" | "slot3";
  slotId?: string;
  sizeHint?: string;
  className?: string;
};

const hasMarketingConsent = () => hasConsent("marketing");

const loadAdsense = (publisher: string) => {
  if (document.getElementById("google-adsense")) return;

  const script = document.createElement("script");
  script.id = "google-adsense";
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisher)}`;
  script.crossOrigin = "anonymous";
  document.head.appendChild(script);
};

export const AdsenseSlot: React.FC<Props> = ({ name, slotId, sizeHint, className }) => {
  const { adsensePubId, adsenseSlots, isProd, privacyMode } = getEnv();
  const resolvedSlot = slotId?.trim() || (name && adsenseSlots[name]);
  const marketingAllowed = React.useSyncExternalStore(subscribeConsent, hasMarketingConsent, () => false);
  const enabled = isProd && !privacyMode && marketingAllowed && !!adsensePubId && !!resolvedSlot;

  React.useEffect(() => {
    if (!enabled || !hasMarketingConsent()) return;
    loadAdsense(adsensePubId);
    const timer = window.setTimeout(() => {
      if (!hasMarketingConsent()) return;
      try {
        window.adsbygoogle ??= [];
        window.adsbygoogle.push({});
      } catch (error) {
        console.warn("AdSense could not fill the slot", error);
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [enabled, adsensePubId, resolvedSlot]);

  if (!enabled) {
    return (
      <div className={className || "p-4 bg-muted/50 rounded border border-dashed border-border text-center"}>
        <span className="text-xs font-mono text-muted-foreground">
          [GOOGLE ADSENSE – {name?.toUpperCase() || "SLOT"} {privacyMode ? "| PRIVACY MODE" : sizeHint ? `| ${sizeHint}` : "(configure env)"}]
        </span>
      </div>
    );
  }

  return (
    <ins
      key={resolvedSlot}
      className={"adsbygoogle " + (className || "")}
      style={{ display: "block" }}
      data-ad-client={adsensePubId}
      data-ad-slot={resolvedSlot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
};
