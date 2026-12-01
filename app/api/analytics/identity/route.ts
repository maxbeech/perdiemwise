import { NextResponse } from "next/server";
import { getAccount } from "@/lib/account";
import { analyticsIdentityFor, type AnalyticsIdentity } from "@/lib/analytics-contract";
import { captureServerError } from "@/lib/observability";

// Tells the browser who to report events for. Only the one-way user reference,
// the plan and the test-user marker leave the server, never the user id or the
// email address. A failure answers 503 rather than "signed out": a signed-in
// visitor must not be reported as anonymous because a lookup broke.
export async function GET() {
  try {
    const account = await getAccount();
    const body: AnalyticsIdentity = account ? await analyticsIdentityFor(account) : { userRef: null };
    return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    captureServerError(e, { scope: "analytics-identity" });
    return NextResponse.json({ error: "Identity unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
