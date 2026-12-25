"use client";

import { useEffect, useRef } from "react";
import { identify, track } from "./openhelm-analytics";
import {
  type AnalyticsEventMap,
  type AnalyticsEventName,
  type CalculatorId,
  type PaidPlanId,
} from "./analytics-contract";
import type { AnalyticsPlan } from "./openhelm-analytics-mp";
import { analyticsConsentGranted } from "./analytics-consent";
import { PRICING } from "./stripe";
import { captureServerMessage } from "./observability";

/** Typed wrapper over `track`: only the events in the contract, with their params. */
export function trackEvent<N extends AnalyticsEventName>(name: N, params: AnalyticsEventMap[N]): void {
  track(name, params);
}

/** localStorage key for the once-per-browser free_user event. */
const FREE_USER_KEY = "perdiemwise.free-user-sent";

/**
 * Send `free_user` once per browser, for whichever comes first: a completed
 * calculation or a sign-up. Needs consent because the once-per-browser rule is
 * a stored flag; without consent it is not sent at all, rather than sent again
 * on every visit.
 */
export function trackFreeUserOnce(source: AnalyticsEventMap["free_user"]["source"]): boolean {
  if (typeof window === "undefined" || !analyticsConsentGranted()) return false;
  try {
    if (window.localStorage.getItem(FREE_USER_KEY)) return false;
    window.localStorage.setItem(FREE_USER_KEY, "1");
  } catch {
    // Storage blocked: accept a possible repeat over losing the first use.
  }
  trackEvent("free_user", { source });
  return true;
}

/**
 * Say who a signed-in visitor is, consent permitting. Sets oh_user_ref and
 * oh_plan, plus oh_is_test only for a product test account, through the shared
 * identify() client. Call it before the visitor's events, and again after a
 * confirmed payment with plan "paid".
 */
export function identifyVisitor({ userRef, plan, isTest }: { userRef: string; plan: AnalyticsPlan; isTest: boolean }): boolean {
  if (!analyticsConsentGranted()) return false;
  return identify({ userRef, plan, isTest });
}

/** Mark a visitor with no account as oh_plan "anonymous", consent permitting. */
export function identifyAnonymousVisitor(): boolean {
  if (!analyticsConsentGranted()) return false;
  return identify({ plan: "anonymous" });
}

const SETTLE_MS = 1200;

/**
 * Report a calculator that produced a result (`signature` set), rejected its
 * inputs (`failed: "input"`, analytics only) or broke (`failed: "fault"`, also
 * sent to Sentry). Waits for the inputs to settle so typing a mileage figure
 * sends one event, and never repeats the same result.
 */
export function useTrackCalculation(calculator: CalculatorId, signature: string | null, failed: false | "input" | "fault"): void {
  const lastSent = useRef<string | null>(null);
  useEffect(() => {
    const key = failed ? `failed:${failed}` : signature;
    if (!key || lastSent.current === key) return;
    const timer = setTimeout(() => {
      lastSent.current = key;
      trackEvent(failed ? "calculation_failed" : "calculation_completed", { calculator });
      if (failed === "fault") {
        captureServerMessage("calculation_failed", { scope: "calculator", calculator });
      } else if (!failed) {
        trackFreeUserOnce("calculation");
      }
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [calculator, signature, failed]);
}

/** Send the right event for a /api/checkout response. */
export function trackCheckoutResponse(
  plan: PaidPlanId,
  interval: "monthly" | "annual",
  res: { status: number },
  data: { url?: string; needsAuth?: boolean },
): void {
  if (data.url) {
    const price = plan === "team" ? (interval === "annual" ? PRICING.teamAnnual : PRICING.teamMonthly) : PRICING[interval];
    trackEvent("begin_checkout", { plan, interval, currency: "USD", value: price.amount });
  } else if (data.needsAuth) {
    trackEvent("checkout_sign_in_required", { plan });
  } else {
    // A rejected checkout leaves the user on the pricing page with an error: report it, not just count it.
    captureServerMessage("checkout_failed", { scope: "checkout", plan, status: res.status });
    trackEvent("checkout_failed", { plan, reason: `http_${res.status}` });
  }
}
