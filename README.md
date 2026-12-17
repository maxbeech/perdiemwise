# PerDiemWise

Free **GSA per diem & IRS mileage calculator** — [www.perdiemwise.com](https://www.perdiemwise.com)

PerDiemWise calculates a US business trip's per diem from the **official GSA FY2027
CONUS rates** (lodging + meals & incidentals) with the **75% first-and-last-day rule**
built in, plus mileage reimbursement at the **2026 IRS standard mileage rates**.

Built by the MaxedLabs Product Factory (Plan 38).

## Real data, no fabrication
- **Per diem:** GSA FY2027 CONUS dataset (`lib/gsa-rates-fy2027.json`) — 297 non-standard
  listings + the standard rate ($113 lodging, $68 M&IE), pulled from the GSA per diem API on
  11 Dec 2026. The FY2026 file (`lib/gsa-rates.json`) is kept: the engine prices each night
  at the rates of the fiscal year it falls in (FY2027 starts 1 Oct 2026). Listings GSA dropped
  or renamed 301 to their replacement (`lib/redirects.ts`, served by `next.config.ts`). See `/methodology`.
- **Mileage:** 2026 IRS optional standard mileage rates, date-aware across both 2026
  periods — 72.5¢ business / 20.5¢ medical / 14¢ charitable (Jan 1–Jun 30), then
  76¢ / 23.5¢ / 14¢ from Jul 1 after a mid-year IRS adjustment. See
  `IRS_MILEAGE_2026_PERIODS` and `mileageRateForDate()` in `lib/site.ts`.
- **Blog:** 49 hand-authored SEO posts (40 guides + 9 hub/pillar guides in `lib/pillar-*.ts`, flagged `pillar: true` and linked from home, the blog index and every guide) (`lib/posts.ts`) across Academy/News/Reviews
  categories, each with a featured image (`public/images/blog/`), official source links,
  FAQ/HowTo JSON-LD and internal links — no CMS. The 15-post October campaign is
  guarded by `test/blog-content.test.mts`.
- Destinations not separately listed by GSA fall back to the standard CONUS rate, and the
  UI says so explicitly — never a guessed number.

## Design system
A deliberate "premium expense ledger" aesthetic — warm ivory paper, deep ink, a forest-emerald
accent, **Fraunces** (display) + **Hanken Grotesk** (body) + **IBM Plex Mono** (every figure, via
the `.tnum` class). Tokens live in `app/globals.css` (`@theme`); reusable primitives
(`Container`, `Button`, `Eyebrow`, `Badge`, `Card`, `SectionHead`) in `components/ui.tsx` — the
single source of truth for layout and styling across every page.

## Stack
Next.js 16 (App Router, SSG/ISR, `proxy.ts`) · Tailwind CSS 4 · TypeScript · `tsx` tests ·
`next/font` · **Supabase** (auth + Postgres, RLS) · **Stripe** (subscriptions + webhook +
billing portal). Marketing/city pages stay fully static; only `/account`, `/login` and the
API routes are dynamic — the auth session proxy is scoped to those, so the SEO surface never
pays a per-request auth cost.

## Develop
```bash
npm install
npm test        # engine + data-integrity unit tests
npm run dev     # http://localhost:3000
npm run build   # production build
```

## SEO footprint
~410 static pages: a per-city per-diem page for each GSA location (`/per-diem/<city-st>`, each with its own computed data: year-on-year change, rank, a priced trip, comparable cities) (the two retired FY2026 slugs 301 per `lib/redirects.ts`),
a hub for each state (`/states/<state>`), three calculators, and the guides. Sitemap,
robots, JSON-LD and canonical URLs included.

## Features
- **Per diem trip calculator** — per-night lodging (each night at its month's GSA rate),
  M&IE with the 75% first/last-day rule, same-day-trip and standard-CONUS fallback.
- **Provided-meal deductions** — tick breakfast/lunch/dinner provided; M&IE is reduced
  accordingly (incidentals always retained), on both the trip and M&IE calculators.
- **Mileage reimbursement** — 2026 IRS rates (business/medical/charity), multi-leg.
- **OCONUS awareness** — Alaska/Hawaii/territories/international are flagged (they use
  DoD/State Dept rates, not the GSA CONUS table) instead of silently using the standard rate.
- **Accessibility** — the city picker is a keyboard-navigable ARIA combobox (single shared
  `CityCombobox` component — one source of truth).
- **Copy summary** — copies an itemised voucher-ready breakdown (with a selectable-box
  fallback if the clipboard API is blocked).

## Pro tier (accounts + subscription)
Signed-in users get a passwordless (magic-link) account; **Pro** ($9/mo or $90/yr) unlocks:
- **Cloud-synced trips** — save from either calculator to your account; they follow you across
  devices (Supabase `trips` table, RLS-scoped; writes require an active Pro plan).
- **Professional expense report** — a print-perfect, IRS/GSA-compliant PDF at `/account/report`
  (per-diem day-by-day + mileage log + grand total), recomputed live from GSA data so the export
  is always internally consistent. "Download / Print PDF" uses the browser's print-to-PDF (zero deps).
- **CSV export** and **batch** of multiple trips into one report.
- **Running-year ledger** — the account dashboard totals saved records for the current year as they are logged.
- **Truck-driver records** — the IRS transportation-industry $80 CONUS / $86 OCONUS rate and 80% deduction are available on the dedicated driver calculator; saved records appear in Pro reports.
- **Team workspace** — bookkeepers can create a workspace, issue expiring invite links and review member trip totals in one ledger. Team billing uses real Stripe price IDs when configured.
- **Billing self-service** via the Stripe Billing Portal.

Free stays fully useful: all calculators, provided-meal deductions, OCONUS awareness, copy-ready
summaries, and up to 10 on-device (localStorage) saved trips. Pro keeps the ongoing ledger in the cloud.

### Architecture
`lib/supabase/{client,server,admin}.ts` (browser / SSR / service-role) · `proxy.ts` refreshes the
session on auth routes · `lib/account.ts` is the server "who am I + am I Pro" source of truth ·
`lib/stripe.ts` the price registry. Checkout (`/api/checkout`) ties the subscription to the user;
the **webhook** (`/api/stripe/webhook`) is the *only* path that can set `plan = 'pro'` (users have
no write policy on that column). Schema: `supabase/migrations/0001_accounts_and_trips.sql`.

## Hosting
Hosted on Helm7 (a Next.js container behind Helm7's ingress; `npm start` honours `$PORT`).
Supabase (database, auth) and Stripe stay where they are. Point the Stripe webhook at
`https://www.perdiemwise.com/api/stripe/webhook` (the apex redirects, and a webhook does not follow redirects).

## Environment
- `https://www.perdiemwise.com` is the immutable public origin for canonical tags, XML sitemap,
  robots, structured data and customer-facing return URLs. `/llms.txt` is generated from the same calculator, guide, site and price data. Helm7 must keep both apex hosts on a
  permanent redirect to this origin.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — auth + DB.
- `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_PRICE_ID_MONTHLY`,
  `STRIPE_PRICE_ID_ANNUAL`, `STRIPE_PRICE_ID_TEAM_MONTHLY`, `STRIPE_PRICE_ID_TEAM_ANNUAL`, `STRIPE_WEBHOOK_SECRET` — subscriptions. Absent → checkout degrades to a
  503 early-access note; the free tools are unaffected. Use **test** keys locally (`stripe listen`
  for the webhook secret), **live** keys in Helm7 production.
- `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` — error monitoring, logs and user feedback (org `maxed-labs`,
  project `perdiemwise_web`). Not secret; set both in Helm7 (the public one is inlined at build).
  Absent → reporting is off and production logs a console error saying so. `SENTRY_ORG` and
  `SENTRY_PROJECT` default to the values above. `SENTRY_AUTH_TOKEN` is optional (source-map upload
  only). See `.env.example`.

## Observability
- Init: `instrumentation.ts` (server + edge) and `instrumentation-client.ts` (browser), both using
  `lib/sentry-options.ts`. Browser traffic goes through a tunnel route chosen per build.
- Browser noise that is not ours (wallet extensions, in-app webview bridges, a stackless `undefined`
  rejection, React DOM errors on a translated page) is dropped by `lib/sentry-client-noise.ts`,
  generated from `ProductFactory/_services/sentry-client-noise`; edit it there, not here.
- Report failures with `captureServerError(err, { scope, ...ids })` from `lib/observability.ts`;
  pass ids, codes and counts only (anything else is replaced). Use `logEvent` for structured logs.
- `lib/scrub.ts` is the one scrubber for errors, logs, breadcrumbs and transactions. It fails closed.
- The feedback control is `components/FeedbackButton.tsx` (header, mobile menu, footer).
- Known non-actionable browser noise is filtered in `lib/sentry-filters.ts`.
- `lib/openhelm-mail.ts` and `lib/openhelm-analytics-mp.ts` are generated shared clients; their console
  output reaches Sentry as logs, and callers decide whether a failure is an Issue.

## Analytics (journeys)
- Events are typed in `lib/analytics-contract.ts` (`AnalyticsEventMap`) and sent only through
  `lib/analytics-events.ts`, which sits on the generated shared client `lib/openhelm-analytics.tsx`.
  The journey map lives in OpenHelm's "User journeys" table; each failure event is also a Sentry capture.
- Three user properties identify a visitor for the User funnel:
  `oh_user_ref` (first 16 hex chars of SHA-256 over the internal user id, computed in
  `/api/analytics/identity`; the raw id and email never leave the server), `oh_plan`
  (`anonymous`, `free` or `paid`, re-set after a confirmed payment) and `oh_is_test`
  (`"true"` only when auth app metadata carries `is_test: true`; absent for everyone else).
- Consent gates those properties and the once-per-browser `free_user` event. `lib/analytics-consent.ts`
  reads `localStorage["perdiemwise.analytics-consent"] === "granted"`.
  Open Analytics preferences in the footer to set that choice.
- The shared `active-return-v1` tracker emits `oh_first_visit` and `oh_active_return` only after consent,
  and only from a visible, trusted interaction that begins a new session after 30 minutes idle and at least
  three hours after first visit, within a seven-day cohort window. It sends `oh_cohort_date` and
  `oh_return_contract`; no timer or GA returning-user flag creates a return.
- The Perdiemwise GA4 stream at `https://www.perdiemwise.com` has enhanced measurement disabled. The
  shared client owns explicit page views (`send_page_view: false`), so history, form, search, outbound,
  scroll, download and video auto events do not duplicate app instrumentation.
- Test with `npx tsx test/journey-analytics.test.mts`; the pinned hash vector is in `test/analytics.test.mts`.

The Sentry scrubber (`lib/scrub.ts`) redacts secrets of any length, backs up to a clean boundary when it truncates, and fails closed; its regression tests are in `test/scrub-hardening.test.mts`.

## Roadmap (next)
Google OAuth sign-in; custom employer rate with taxable-excess flag;
multi-destination trips; OCONUS/international rate data; historical fiscal-year rates.

## Browser analytics

GA4 is configured with `NEXT_PUBLIC_GA_MEASUREMENT_ID`. The reviewed value action is `calculation_completed` (Completes a calculation). Portfolio returns use `active-return-v1`: a visible visit followed by a trusted interaction in a new session, at least three hours later and within seven days. Thirty idle minutes separate sessions; timers and passive tabs do not count. These are consented browser cohorts, not cross-device or native-app retention. Only complete seven-day cohorts can be compared.

The generated return modules come from OpenHelm/shared/src through Products/_services/openhelm-analytics. Keep existing consent gates, exclude explicit test identities (`oh_is_test`), and run the return contract tests alongside the full test suite before release. Register the `oh_cohort_date` and `oh_return_contract` event dimensions in the selected GA property.

Generated Node analytics tests assert the empty error count without narrowing the mutable collection to `never[]`; storage-error checks remain unchanged.

The complete test command also runs the existing Vitest billing ownership guards; Vitest is an explicit development dependency. Node `.mts` suites retain their own runner.

2026-11-06: The shared GA bootstrap disables implicit page views before startup, so the explicit route tracker owns the initial and subsequent SPA page views. Product value and active-return events remain enabled.

Page-view deduplication uses the actual browser URL at emission, preventing a stale React snapshot from double-counting URL hydration. The four-case Node check runs as `pageview-startup.check.mjs`, independently of Vitest discovery.
