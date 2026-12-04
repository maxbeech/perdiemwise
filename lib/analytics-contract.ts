import { USER_PROPERTY_TEST, userRefFor, type AnalyticsPlan } from "./openhelm-analytics-mp";
export { USER_PROPERTY_TEST };

// The OpenHelm journey contract for PerDiemWise, kept free of React and Next so
// it can be unit-tested and used from both routes and components. Event names
// follow GA4's recommended names where one exists.

/**
 * Every custom event the product sends, with the params each one carries. No
 * personal data: never an email, a raw user id, a city or a trip total.
 *
 * `reason` on a failure event is a code, never free text: `http_<status>` for a
 * rejected response, `exception` for a thrown request or unreadable body.
 */
export interface AnalyticsEventMap {
  sign_up: { method: "email_link" };
  login: { method: "email_link" };
  login_link_requested: Record<string, never>;
  login_failed: { reason: "rate_limited" | "otp_request" | "link_invalid" };
  calculation_completed: { calculator: CalculatorId };
  calculation_failed: { calculator: CalculatorId };
  /** First free use per browser: a calculation or a sign-up, whichever came first. */
  free_user: { source: "calculation" | "sign_up" };
  trip_saved: { kind: string };
  trip_save_failed: { kind: string };
  begin_checkout: { plan: PaidPlanId; interval: string; currency: "USD"; value: number };
  checkout_sign_in_required: { plan: PaidPlanId };
  checkout_failed: { plan: PaidPlanId; reason: string };
  checkout_cancelled: Record<string, never>;
  purchase: { transaction_id: string; plan: PaidPlanId; currency: string; value: number };
  purchase_confirmation_failed: { reason: "payment_unverified" | "plan_not_active" };
  oh_first_visit: ActiveReturnEventParams;
  oh_active_return: ActiveReturnEventParams;
  billing_portal_opened: Record<string, never>;
  billing_portal_failed: { reason: string };
  team_created: Record<string, never>;
  team_create_failed: { reason: string };
  team_invite_created: Record<string, never>;
  team_invite_failed: { reason: string };
  team_invite_opened: Record<string, never>;
  team_invite_accepted: Record<string, never>;
  team_invite_accept_failed: { reason: string };
}

export type AnalyticsEventName = keyof AnalyticsEventMap;
export type CalculatorId = "per_diem" | "mileage" | "truck_driver";
export type PaidPlanId = "pro" | "team";
export type ActiveReturnEventParams = {
  oh_cohort_date: string;
  oh_return_contract: "active-return-v1";
  oh_return_gap_ms: number;
  oh_return_window_ms: number;
};

/** What the browser needs to know about the signed-in visitor, from /api/analytics/identity. */
export interface AnalyticsIdentity {
  userRef: string | null;
  plan?: AnalyticsPlan;
  isTest?: boolean;
}

/**
 * The test-user marker. OpenHelm's test accounts carry `is_test: true` in auth
 * app metadata; nothing else counts. An email pattern, a domain or a hard-coded
 * address never does, so a real customer cannot be tagged by what their address
 * looks like.
 */
export function analyticsIsTest(user: { app_metadata?: Record<string, unknown> | null }): boolean {
  return user.app_metadata?.is_test === true;
}

/**
 * The identity the browser may report: a one-way user ref, the plan and the
 * test marker. Never the user id or the email. Signed-out visitors get no ref
 * and no plan; the browser reports them as anonymous.
 */
export async function analyticsIdentityFor(account: {
  user: { id: string; app_metadata?: Record<string, unknown> | null };
  profile?: { plan?: string | null } | null;
}): Promise<AnalyticsIdentity> {
  return {
    userRef: await analyticsUserRef(account.user.id),
    plan: analyticsPlan(account.profile?.plan),
    isTest: analyticsIsTest(account.user),
  };
}

/**
/** Query param the auth callback adds so the next page can send sign_up or login. */
export const AUTH_EVENT_PARAM = "oh_auth";
export type AuthEvent = "sign_up" | "login";

/** First 16 hex chars of SHA-256 of the Supabase user id. Compute on the server. */
export const analyticsUserRef = (userId: string): Promise<string> => userRefFor(userId);

/**
 * `oh_plan` for a signed-in user. "paid" means the profile currently holds an
 * active Pro or Team subscription (the Stripe webhook mirrors that onto
 * profiles.plan and drops it to free when the subscription ends).
 */
export function analyticsPlan(profilePlan: string | null | undefined): AnalyticsPlan {
  return profilePlan === "pro" || profilePlan === "team" ? "paid" : "free";
}

/**
 * Magic links sign people up and in with one flow. A user whose email was
 * confirmed by this very sign-in is new; anyone else is returning.
 */
export function authEventFor(user: { email_confirmed_at?: string | null; last_sign_in_at?: string | null }): AuthEvent {
  const confirmed = Date.parse(user.email_confirmed_at ?? "");
  const lastSignIn = Date.parse(user.last_sign_in_at ?? "");
  if (!Number.isFinite(confirmed) || !Number.isFinite(lastSignIn)) return "login";
  return Math.abs(lastSignIn - confirmed) < 10_000 ? "sign_up" : "login";
}

/** Add the auth event marker to a same-site path, keeping any query it has. */
export function withAuthEvent(path: string, event: AuthEvent): string {
  return `${path}${path.includes("?") ? "&" : "?"}${AUTH_EVENT_PARAM}=${event}`;
}

/** A Stripe checkout session reduced to what `purchase` needs, or null when it
 *  was not a paid session for this user. */
export function purchaseFromSession(
  session: { id: string; payment_status?: string; client_reference_id?: string | null; amount_total?: number | null; currency?: string | null; metadata?: Record<string, string> | null },
  userId: string,
  plan: PaidPlanId,
): AnalyticsEventMap["purchase"] | null {
  if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") return null;
  if (session.client_reference_id !== userId) return null;
  if (typeof session.amount_total !== "number") return null;
  return {
    transaction_id: session.id,
    plan,
    currency: (session.currency ?? "usd").toUpperCase(),
    value: session.amount_total / 100,
  };
}
