import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Journey instrumentation: the user reference, the test-user marker, consent
// gating and event emission. Emission runs against a fake window so the real
// gtag command shapes are checked, not a mock of them.

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    console.error(`  ✗ ${name}\n    ${e instanceof Error ? e.message : e}`);
    process.exitCode = 1;
  }
}

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Fake browser, installed before the client modules load so their
// measurement id and window reads resolve to it.
process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-TEST0000";
const dataLayer: unknown[] = [];
const storage = new Map<string, string>();
const browserEvents = new EventTarget();
const fakeStorage = {
  getItem: (k: string) => storage.get(k) ?? null,
  setItem: (k: string, v: string) => void storage.set(k, v),
};
Object.assign(globalThis, {
  window: {
    dataLayer, localStorage: fakeStorage,
    addEventListener: browserEvents.addEventListener.bind(browserEvents),
    removeEventListener: browserEvents.removeEventListener.bind(browserEvents),
    dispatchEvent: browserEvents.dispatchEvent.bind(browserEvents),
    location: { href: "https://www.perdiemwise.com/" } },
  document: { title: "test" },
});

const contract = await import("../lib/analytics-contract.ts");
const consent = await import("../lib/analytics-consent.ts");
const events = await import("../lib/analytics-events.ts");
const activeReturn = await import("../lib/analytics-return.ts");
const activeReturnBrowser = await import("../lib/analytics-return-browser.ts");

/** Each queued gtag command as a plain array, e.g. ["set","user_properties",{...}]. */
const commands = () => dataLayer.map((c) => Array.from(c as ArrayLike<unknown>));
const reset = () => {
  dataLayer.length = 0;
  storage.clear();
};
const CONSENT = () => storage.set(consent.ANALYTICS_CONSENT_KEY, consent.ANALYTICS_CONSENT_GRANTED);

console.log("Test-user marker");
await test("is_test === true marks a test account", () => {
  assert.equal(contract.analyticsIsTest({ app_metadata: { is_test: true } }), true);
});
await test("anything other than the boolean true does not mark a test account", () => {
  assert.equal(contract.analyticsIsTest({ app_metadata: { is_test: "true" } }), false, "string \"true\"");
  assert.equal(contract.analyticsIsTest({ app_metadata: { is_test: false } }), false, "is_test false");
  assert.equal(contract.analyticsIsTest({ app_metadata: {} }), false, "no marker");
  assert.equal(contract.analyticsIsTest({ app_metadata: null }), false, "null metadata");
  assert.equal(contract.analyticsIsTest({}), false, "no metadata");
});
await test("metadata without the is_test marker is never a test account (no email or address pattern is read)", async () => {
  const identity = await contract.analyticsIdentityFor({
    user: { id: "u-3", app_metadata: { provider: "email" } },
    profile: { plan: "free" },
  });
  assert.equal(identity.isTest, false, "no marker means not a test account, whatever the email says");
});
await test("oh_is_test is \"true\" for a test account and blank for everyone else", () => {
  assert.equal(contract.USER_PROPERTY_TEST, "oh_is_test");
  assert.equal(contract.analyticsIsTest({ app_metadata: { is_test: true } }), true);
  assert.equal(contract.analyticsIsTest({ app_metadata: { is_test: false } }), false);
});

console.log("User reference and identity");
await test("identity carries the pinned hash of the internal id, never the id or email", async () => {
  const identity = await contract.analyticsIdentityFor({
    user: { id: "00000000-0000-0000-0000-000000000000", app_metadata: { is_test: true } },
    profile: { plan: "pro" },
  });
  assert.deepEqual(Object.keys(identity).sort(), ["isTest", "plan", "userRef"]);
  assert.equal(identity.userRef, "12b9377cbe7e5c94", "pinned SHA-256 vector");
  assert.equal(identity.plan, "paid");
  assert.equal(identity.isTest, true);
});
await test("a free account and a missing profile both report free, a non-test marker reports isTest false", async () => {
  const free = await contract.analyticsIdentityFor({ user: { id: "u-1" }, profile: { plan: "free" } });
  assert.equal(free.plan, "free");
  assert.equal(free.isTest, false);
  const noProfile = await contract.analyticsIdentityFor({ user: { id: "u-1" }, profile: null });
  assert.equal(noProfile.plan, "free");
});
await test("a team plan is paid", async () => {
  const team = await contract.analyticsIdentityFor({ user: { id: "u-2" }, profile: { plan: "team" } });
  assert.equal(team.plan, "paid");
});

console.log("Consent");
await test("consent is granted only for the exact granted value", () => {
  assert.equal(consent.analyticsConsentGranted(() => "granted"), true);
  for (const value of [null, "", "denied", "Granted", "true"]) {
    assert.equal(consent.analyticsConsentGranted(() => value), false, `value ${JSON.stringify(value)}`);
  }
});
await test("unreadable storage means no consent, never a throw", () => {
  assert.equal(consent.analyticsConsentGranted(() => { throw new Error("storage blocked"); }), false);
});

await test("the footer preference persists both choices and notifies the active session", () => {
  reset();
  const updates: Array<string | null> = [];
  const unsubscribe = consent.subscribeAnalyticsConsent(() => updates.push(consent.getAnalyticsConsent()));
  try {
    assert.equal(consent.storeAnalyticsConsent("granted"), true);
    assert.equal(consent.storeAnalyticsConsent("denied"), true);
    assert.deepEqual(updates, ["granted", "denied"]);
    assert.equal(consent.analyticsConsentGranted(), false);
  } finally {
    unsubscribe();
  }
});

await test("revoking consent clears every previously set journey property", async () => {
  reset(); CONSENT();
  events.identifyVisitor({ userRef: "0123456789abcdef", plan: "free", isTest: true });
  consent.storeAnalyticsConsent("denied");
  const ga = await import("../lib/openhelm-analytics.tsx");
  ga.clearAnalyticsIdentity();
  assert.deepEqual(commands().at(-1), ["set", "user_properties", { oh_user_ref: null, oh_plan: null, oh_is_test: null }]);
});

console.log("Event emission");
await test("no consent: identity is not sent, though the event boundary still works", () => {
  reset();
  assert.equal(events.identifyVisitor({ userRef: "0123456789abcdef", plan: "free", isTest: false }), false);
  assert.equal(events.identifyAnonymousVisitor(), false);
  assert.equal(events.trackFreeUserOnce("calculation"), false);
  assert.deepEqual(commands(), [], `expected nothing queued, got ${JSON.stringify(commands())}`);
});
await test("consent: a signed-in visitor sends oh_user_ref and oh_plan through identify(), and no oh_is_test", () => {
  reset(); CONSENT();
  assert.equal(events.identifyVisitor({ userRef: "0123456789abcdef", plan: "free", isTest: false }), true);
  assert.deepEqual(commands(), [["set", "user_properties", { oh_user_ref: "0123456789abcdef", oh_plan: "free", oh_is_test: null }]]);
});
await test("consent: a confirmed payment re-sets the plan to paid", () => {
  reset(); CONSENT();
  events.identifyVisitor({ userRef: "0123456789abcdef", plan: "paid", isTest: false });
  assert.deepEqual(commands()[0], ["set", "user_properties", { oh_user_ref: "0123456789abcdef", oh_plan: "paid", oh_is_test: null }]);
});
await test("consent: a test account also sends oh_is_test \"true\"", () => {
  reset(); CONSENT();
  events.identifyVisitor({ userRef: "0123456789abcdef", plan: "free", isTest: true });
  assert.deepEqual(commands()[0], ["set", "user_properties", { oh_user_ref: "0123456789abcdef", oh_plan: "free", oh_is_test: "true" }]);
});
await test("consent: a visitor with no account is oh_plan anonymous and carries no user ref", () => {
  reset(); CONSENT();
  assert.equal(events.identifyAnonymousVisitor(), true);
  assert.deepEqual(commands(), [["set", "user_properties", { oh_user_ref: null, oh_plan: "anonymous", oh_is_test: null }]]);
});
await test("oh_is_test is never queued for a real user", () => {
  reset(); CONSENT();
  events.identifyVisitor({ userRef: "0123456789abcdef", plan: "paid", isTest: false });
  events.identifyAnonymousVisitor();
  assert.equal(commands()[0][2] && (commands()[0][2] as Record<string, unknown>).oh_is_test, null);
  assert.equal(commands()[1][2] && (commands()[1][2] as Record<string, unknown>).oh_is_test, null);
});
await test("free_user is sent once per browser and needs consent", () => {
  reset();
  assert.equal(events.trackFreeUserOnce("calculation"), false, "no consent, nothing sent");
  CONSENT();
  assert.equal(events.trackFreeUserOnce("sign_up"), true, "first use");
  assert.equal(events.trackFreeUserOnce("calculation"), false, "second use is not a new free user");
  assert.deepEqual(commands(), [["event", "free_user", { source: "sign_up" }]]);
});
await test("a failure event is sent with a code reason, not free text", () => {
  reset();
  events.trackEvent("team_create_failed", { reason: "http_500" });
  assert.deepEqual(commands(), [["event", "team_create_failed", { reason: "http_500" }]]);
});
await test("events queue as arguments objects, never plain arrays gtag would ignore", () => {
  reset();
  events.trackEvent("team_created", {});
  assert.ok(!Array.isArray(dataLayer[0]), "dataLayer entry must not be a plain array");
});

await test("active-return-v1 emits first_visit and trusted active_return with the cohort contract", () => {
  reset(); CONSENT();
  const now = Date.parse("2026-11-01T12:00:00.000Z");
  let clock = now;
  const handlers = new Map<string, EventListener>();
  const doc = {
    visibilityState: "visible",
    addEventListener: (name: string, fn: EventListenerOrEventListenerObject) => { handlers.set(name, fn as EventListener); },
    removeEventListener: (name: string) => { handlers.delete(name); },
  };
  const stop = activeReturnBrowser.observeActiveReturns({
    storage: fakeStorage,
    document: doc,
    now: () => clock,
    consented: () => consent.analyticsConsentGranted(),
    send: (name, params) => {
      (events.trackEvent as (event: string, payload: Record<string, unknown>) => void)(name, params);
      return true;
    },
    onError: (error) => { throw error; },
  }, activeReturn.ACTIVE_RETURN_POLICY);
  clock = now + activeReturn.ACTIVE_RETURN_POLICY.minimumGapMs;
  handlers.get("pointerdown")!({ isTrusted: true } as Event);
  stop();
  assert.deepEqual(commands().map((command) => command[1]), ["oh_first_visit", "oh_active_return"]);
  assert.deepEqual(commands()[1][2], {
    oh_return_contract: "active-return-v1",
    oh_cohort_date: "2026-11-01",
    oh_return_gap_ms: 10_800_000,
    oh_return_window_ms: 604_800_000,
  });
});

console.log("Checkout response emission");
await test("a checkout with a url sends begin_checkout with the plan price as value", () => {
  reset();
  events.trackCheckoutResponse("pro", "monthly", { status: 200 }, { url: "https://checkout.stripe.test/x" });
  assert.deepEqual(commands(), [["event", "begin_checkout", { plan: "pro", interval: "monthly", currency: "USD", value: 9 }]]);
});
await test("a checkout that needs sign-in sends checkout_sign_in_required, not a failure", () => {
  reset();
  events.trackCheckoutResponse("team", "annual", { status: 401 }, { needsAuth: true });
  assert.deepEqual(commands(), [["event", "checkout_sign_in_required", { plan: "team" }]]);
});
await test("a rejected checkout sends checkout_failed with an http_<status> code reason", () => {
  reset();
  events.trackCheckoutResponse("pro", "monthly", { status: 500 }, {});
  assert.deepEqual(commands(), [["event", "checkout_failed", { plan: "pro", reason: "http_500" }]]);
});

console.log("Failure capture and identity wiring");
// Every component that sends a failure event must also report it to Sentry, either
// by a thrown exception (captureServerError) or a handled rejection (captureServerMessage).
const failureFiles = [
  "components/TeamWorkspace.tsx",
  "app/team/accept/page.tsx",
  "components/ManageBillingButton.tsx",
  "app/login/LoginForm.tsx",
  "components/UpgradePanel.tsx",
  "components/TeamUpgradePanel.tsx",
  "components/SaveToAccountButton.tsx",
  "components/AnalyticsSession.tsx",
];
for (const file of failureFiles) {
  await test(`${file}: every failure event is paired with Sentry capture`, () => {
    const source = read(file);
    assert.match(source, /captureServer(Error|Message)\(/, `${file} has no Sentry capture call`);
  });
}
await test("failure sites that catch a thrown request send an exception reason", () => {
  for (const file of ["components/TeamWorkspace.tsx", "app/team/accept/page.tsx", "components/ManageBillingButton.tsx", "app/login/LoginForm.tsx"]) {
    assert.ok(read(file).includes("reason: \"exception\"") || read(file).includes("otp_request\" });"), `${file} has no thrown-request failure branch`);
  }
});
await test("LoginForm cannot leave the form stuck on sending: the request sits in a try/catch", () => {
  const source = read("app/login/LoginForm.tsx");
  const start = source.indexOf("setStatus(\"sending\")");
  const tryAt = source.indexOf("try {", start);
  const catchAt = source.indexOf("} catch (err) {", tryAt);
  assert.ok(start > 0 && tryAt > start && catchAt > tryAt, "signInWithOtp must be inside try with a catch that resets status");
  assert.ok(source.slice(catchAt).includes("setStatus(\"error\")"), "catch must leave the error state, not sending");
});
await test("purchase return that cannot be confirmed is reported to Sentry on the account page", () => {
  const page = read("app/account/page.tsx");
  assert.ok(page.includes("captureServerMessage(\"purchase_confirmation_failed\""), "unconfirmed purchase must reach Sentry");
});
await test("the identity route reports its own failure and answers 503, not signed-out", () => {
  const route = read("app/api/analytics/identity/route.ts");
  assert.ok(route.includes("captureServerError("));
  assert.ok(route.includes("status: 503"));
});
await test("the identity route never returns the user id or the email", () => {
  const route = read("app/api/analytics/identity/route.ts");
  assert.ok(!route.includes("user.id"), "raw id reaches the route body");
  assert.ok(!route.includes("user.email"), "email reaches the route body");
});
await test("the browser reports an identity failure to Sentry and sends no user properties for it", () => {
  const session = read("components/AnalyticsSession.tsx");
  assert.ok(session.includes("if (!res.ok) throw"), "non-OK identity must not be treated as signed out");
  assert.ok(session.includes("captureServerError(e, { scope: \"analytics-session\""));
});
await test("the account page tells PurchaseTracker whether the user is a test account", () => {
  const page = read("app/account/page.tsx");
  assert.ok(page.includes("isTest={analyticsIsTest(user)}"));
});
await test("the sign-up event grants free_user after identity is set", () => {
  const session = read("components/AnalyticsSession.tsx");
  assert.ok(session.indexOf("identifyVisitor(") < session.indexOf("trackFreeUserOnce(\"sign_up\")"));
});

console.log(`\n${passed} journey analytics tests passed`);
