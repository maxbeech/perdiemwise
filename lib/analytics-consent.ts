export const ANALYTICS_CONSENT_KEY = "perdiemwise.analytics-consent";
export const ANALYTICS_CONSENT_GRANTED = "granted";
const CHANGE = "perdiemwise:analytics-consent";

type AnalyticsChoice = typeof ANALYTICS_CONSENT_GRANTED | "denied";

export function getAnalyticsConsent(
  read: () => string | null = () => window.localStorage.getItem(ANALYTICS_CONSENT_KEY),
): AnalyticsChoice | null {
  try {
    const value = read();
    return value === ANALYTICS_CONSENT_GRANTED || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function analyticsConsentGranted(read?: () => string | null): boolean {
  return getAnalyticsConsent(read) === ANALYTICS_CONSENT_GRANTED;
}

export function storeAnalyticsConsent(choice: AnalyticsChoice): boolean {
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, choice);
    window.dispatchEvent(new Event(CHANGE));
    return true;
  } catch {
    return false;
  }
}

export function subscribeAnalyticsConsent(update: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === ANALYTICS_CONSENT_KEY || event.key === null) update();
  }
  window.addEventListener(CHANGE, update);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE, update);
    window.removeEventListener("storage", onStorage);
  };
}
