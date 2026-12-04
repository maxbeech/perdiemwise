"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { analyticsEnabled } from "@/lib/openhelm-analytics";
import { getAnalyticsConsent, storeAnalyticsConsent, subscribeAnalyticsConsent } from "@/lib/analytics-consent";

export default function AnalyticsPreferences() {
  const control = useRef<HTMLButtonElement>(null);
  const choice = useSyncExternalStore(subscribeAnalyticsConsent, getAnalyticsConsent, () => null);
  const [edit, setEdit] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  if (!analyticsEnabled) return null;

  function choose(next: "granted" | "denied") {
    const saved = storeAnalyticsConsent(next);
    setSaveFailed(!saved);
    if (saved) {
      setEdit(false);
      control.current?.focus();
    }
  }

  return (
    <div>
      <button ref={control} type="button" className="text-ink-soft underline-offset-4 hover:underline"
        aria-expanded={edit} onClick={() => { setEdit(!edit); setSaveFailed(false); }}>
        Analytics preferences
      </button>
      {edit && (
        <div className="mt-3 max-w-xs space-y-3 rounded-lg border border-line bg-paper p-3">
          <p className="text-sm text-ink-soft">Allow us to connect usage across visits to improve the calculator and account features.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={choice === "denied"} onClick={() => choose("denied")}
              className="rounded-md border border-line px-3 py-1.5 text-sm">Decline</button>
            <button type="button" aria-pressed={choice === "granted"} onClick={() => choose("granted")}
              className="rounded-md border border-line px-3 py-1.5 text-sm font-medium">Allow</button>
          </div>
          {saveFailed && <p role="alert" className="text-sm">Your browser blocked this preference from being saved.</p>}
        </div>
      )}
    </div>
  );
}
