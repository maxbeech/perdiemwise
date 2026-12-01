// Analytics consent for the per-user properties (oh_user_ref, oh_plan, oh_is_test)
// and for the once-per-browser free_user event, which needs browser storage.
//
// The product has no consent banner yet. This module is the one place that
// decides whether those properties may be sent: only a visitor whose browser
// holds the granted value below counts. A banner, once built, writes that value
// and nothing else in the product needs to change. Until then no per-user
// property is sent, which is deliberate: consent is never assumed.
//
// Keep this free of React so the rule is unit-tested in isolation.

/** localStorage key a consent banner writes. Value must be exactly "granted". */
export const ANALYTICS_CONSENT_KEY = "perdiemwise.analytics-consent";
export const ANALYTICS_CONSENT_GRANTED = "granted";

/**
 * True only when the visitor has granted analytics consent. A missing,
 * different or unreadable value (storage blocked, no window) means no consent.
 * `read` is injectable so the rule can be tested without a browser.
 */
export function analyticsConsentGranted(
  read: () => string | null = () => window.localStorage.getItem(ANALYTICS_CONSENT_KEY),
): boolean {
  try {
    return read() === ANALYTICS_CONSENT_GRANTED;
  } catch {
    return false;
  }
}
