"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { trackEvent } from "@/lib/analytics-events";
import { captureServerError, captureServerMessage } from "@/lib/observability";

export default function AcceptTeamInvite() {
  return <Suspense fallback={<main className="mx-auto max-w-xl px-5 py-20"><p className="text-sm text-muted">Loading invitation…</p></main>}><AcceptTeamInviteForm /></Suspense>;
}

function AcceptTeamInviteForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState("Ready to accept this invitation.");
  const opened = useRef(false);

  // Once per visit to a link that carries a token; the token itself is never sent.
  useEffect(() => {
    if (!token || opened.current) return;
    opened.current = true;
    trackEvent("team_invite_opened", {});
  }, [token]);

  async function accept() {
    setStatus("Accepting invitation…");
    try {
      const res = await fetch("/api/team/invite/accept", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
      const data = await res.json();
      if (res.ok) {
        trackEvent("team_invite_accepted", {});
        setStatus("Invitation accepted. Open your team workspace.");
      } else {
        captureServerMessage("team_invite_accept_failed", { scope: "team-invite-accept-page", step: "accept", status: res.status });
        trackEvent("team_invite_accept_failed", { reason: `http_${res.status}` });
        setStatus(data.error ?? "Could not accept invitation.");
      }
    } catch (e) {
      captureServerError(e, { scope: "team-invite-accept-page", step: "accept" });
      trackEvent("team_invite_accept_failed", { reason: "exception" });
      setStatus("Could not accept invitation. Please try again.");
    }
  }
  return <main className="mx-auto max-w-xl px-5 py-20"><p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Team invitation</p><h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">Join a PerDiemWise workspace</h1><p className="mt-4 text-muted">{status}</p><button type="button" onClick={accept} className="mt-7 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-dark">Accept invitation</button></main>;
}
