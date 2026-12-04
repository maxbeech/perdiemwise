"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics-events";
import { captureServerError, captureServerMessage } from "@/lib/observability";

// Opens the Stripe Billing Portal for the signed-in Pro user.
export default function ManageBillingButton() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function open() {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) { trackEvent("billing_portal_opened", {}); window.location.href = data.url; return; }
      captureServerMessage("billing_portal_failed", { scope: "manage-billing", status: res.status });
      trackEvent("billing_portal_failed", { reason: `http_${res.status}` });
      setMsg(data.error ?? "Could not open billing.");
    } catch (e) {
      captureServerError(e, { scope: "manage-billing" });
      trackEvent("billing_portal_failed", { reason: "exception" });
      setMsg("Could not open billing. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={open} disabled={loading}
        className="inline-flex h-10 items-center justify-center rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-ink transition hover:border-accent hover:text-accent disabled:opacity-60"
      >
        {loading ? "Opening…" : "Manage billing"}
      </button>
      {msg && <p className="mt-2 text-xs text-clay">{msg}</p>}
    </div>
  );
}
