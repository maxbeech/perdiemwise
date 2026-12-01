/** Mount inside the same configuration and consent boundary as the Google tag. */
"use client";
import { useEffect } from "react";
import { observeActiveReturns } from "./analytics-return-browser";
import { captureServerError } from "./observability";

export function ActiveReturnTracker({
  measurementId,
  consentStorageKey,
  send,
}: {
  measurementId: string;
  consentStorageKey: string;
  send: (event: string, params: Record<string, unknown>) => boolean;
}) {
  useEffect(() => {
    if (!measurementId) return;
    try {
      return observeActiveReturns({
        storage: window.localStorage,
        document,
        now: () => Date.now(),
        consented: () => window.localStorage.getItem(consentStorageKey) === "granted",
        send: (event, params) => send(event, params),
        onError: (error) => captureServerError(error, { scope: "active-return-tracker" }),
      });
    } catch (error) {
      captureServerError(error, { scope: "active-return-tracker", step: "install" });
    }
  }, [measurementId, consentStorageKey, send]);
  return null;
}
