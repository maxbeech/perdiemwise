"use client";

import { useEffect } from "react";
import { identifyVisitor, trackEvent } from "@/lib/analytics-events";
import type { AnalyticsEventMap } from "@/lib/analytics-contract";

// Rendered on /account after Stripe sends the customer back with a paid
// session the server has checked. Sends `purchase` once per session (a reload
// must not count twice) and moves the user to the paid plan right away rather
// than waiting for the webhook to catch up. The plan is re-set here, after the
// payment is confirmed, so every later event in this visit carries "paid".
export default function PurchaseTracker({
  purchase,
  userRef,
  isTest = false,
}: {
  purchase: AnalyticsEventMap["purchase"];
  userRef: string;
  /** Absent means not a test account, which is the rule for every real customer. */
  isTest?: boolean;
}) {
  useEffect(() => {
    const key = `oh_purchase_${purchase.transaction_id}`;
    try {
      if (window.localStorage.getItem(key)) return;
      window.localStorage.setItem(key, "1");
    } catch {
      // Storage blocked: accept a possible repeat over losing the purchase.
    }
    identifyVisitor({ userRef, plan: "paid", isTest });
    trackEvent("purchase", purchase);
  }, [purchase, userRef, isTest]);
  return null;
}
