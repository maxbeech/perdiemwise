"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { identifyAnonymousVisitor, identifyVisitor, trackEvent, trackFreeUserOnce } from "@/lib/analytics-events";
import { AUTH_EVENT_PARAM, type AnalyticsIdentity } from "@/lib/analytics-contract";
import { captureServerError, captureServerMessage } from "@/lib/observability";
import { analyticsEnabled, clearAnalyticsIdentity, MEASUREMENT_ID, track } from "@/lib/openhelm-analytics";
import { ANALYTICS_CONSENT_KEY, getAnalyticsConsent, subscribeAnalyticsConsent } from "@/lib/analytics-consent";
import { ActiveReturnTracker } from "@/lib/active-return-tracker";

// Sets the OpenHelm user properties once the visitor is known, then sends the
// events a page load can only learn about from its URL: the sign-in that just
// completed (the auth callback adds `oh_auth`), a dead sign-in link, a
// cancelled checkout. Identity goes first so those events carry it. Renders
// nothing, and only calls the server when a Supabase session cookie exists, so
// anonymous visitors cost nothing. Identity is sent only with analytics consent
// (see lib/analytics-consent.ts); the events themselves are sent as before.
export default function AnalyticsSession() {
  const handledArrival = useRef(false);
  const identitySet = useRef(false);
  const consent = useSyncExternalStore(subscribeAnalyticsConsent, getAnalyticsConsent, () => null);
  const [identityReady, setIdentityReady] = useState(false);

  useEffect(() => {
    if (!analyticsEnabled) return;
    if (consent !== "granted" && identitySet.current) {
      clearAnalyticsIdentity();
      identitySet.current = false;
    }
    let active = true;
    const url = new URL(window.location.href);
    const authEvent = url.searchParams.get(AUTH_EVENT_PARAM);
    const hasSession = document.cookie.includes("-auth-token");

    async function run() {
      let resolved = !hasSession;
      if (hasSession && consent === "granted") {
        try {
          const res = await fetch("/api/analytics/identity", { cache: "no-store" });
          if (!res.ok) throw new Error(`identity responded HTTP ${res.status}`);
          const who = (await res.json()) as AnalyticsIdentity;
          if (!active) return;
          identitySet.current = who.userRef && who.plan
            ? identifyVisitor({ userRef: who.userRef, plan: who.plan, isTest: who.isTest === true })
            : identifyAnonymousVisitor();
          resolved = true;
        } catch (e) {
          // Journey events still follow their existing path, but active-return
          // measurement waits: its first visit must not precede user properties.
          captureServerError(e, { scope: "analytics-session", step: "identity" });
        }
      } else if (consent === "granted") {
        identitySet.current = identifyAnonymousVisitor();
      }
      if (!active) return;
      setIdentityReady(resolved);
      if (handledArrival.current) return;
      handledArrival.current = true;
      if (authEvent === "sign_up" || authEvent === "login") {
        trackEvent(authEvent, { method: "email_link" });
        if (authEvent === "sign_up") trackFreeUserOnce("sign_up");
        url.searchParams.delete(AUTH_EVENT_PARAM);
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
      if (url.pathname === "/login" && url.searchParams.get("error") === "link") {
        captureServerMessage("login_failed", { scope: "analytics-session", reason: "link_invalid" });
        trackEvent("login_failed", { reason: "link_invalid" });
      }
      if (url.pathname === "/pricing" && url.searchParams.get("checkout") === "cancel") {
        trackEvent("checkout_cancelled", {});
      }
    }
    void run();
    return () => { active = false; };
  }, [consent]);

  return analyticsEnabled && consent === "granted" && identityReady ? (
    <ActiveReturnTracker measurementId={MEASUREMENT_ID} consentStorageKey={ANALYTICS_CONSENT_KEY} send={track} />
  ) : null;
}
