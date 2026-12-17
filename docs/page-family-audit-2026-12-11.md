# Page family audit, 11 December 2026

Scope: every templated page family on perdiemwise.com, judged against Google's August and September 2026 spam updates (pages that differ only by a swapped name). Search Console data is for `sc-domain:perdiemwise.com`, 12 September to 10 December 2026 (90 days). Nothing was noindexed, redirected or deleted. Every such action is a proposal in section 4 for a person to approve.

## 1. Inventory

| Family | Route | URLs | What varies per page | Words per page, before | Words per page, after | Clicks | Impressions | Avg position |
|---|---|---|---|---|---|---|---|---|
| City rates | `/per-diem/[city]` | 297 current + 2 legacy | Name, 12 monthly caps, M&IE tier | 426 to 541 | 875 to 1,088 | 6 | 6,799 (217 pages) | 16.5 |
| State hubs | `/states/[state]` | 51 | List of that state's cities and caps | 307 to 448 | 445 to 624 | 5 | 2,741 (37 pages) | 16.6 |
| Blog guides | `/blog/[slug]` | 40 existing + 9 new hubs | Hand-written | 1,200 to 2,500 | same, plus 9 hubs of 1,900 to 2,500 | 23 | 9,326 (41 pages) | 28.1 |
| Home | `/` | 1 | n/a | n/a | n/a | 15 | 3,420 | 19.7 |
| Calculators | `/calculators/[slug]` | 4 | Tool | n/a | n/a | 0 | 12 | 21.8 |
| Audience pages | `/for/[audience]` | 2 | Hand-written | n/a | n/a | 0 | 3 | 59.3 |
| Hub indexes | `/per-diem`, `/states`, `/blog`, `/calculators` | 4 | n/a | n/a | n/a | 0 | about 9 each | 33 for `/per-diem` |

Word counts come from rendering the page component before and after the change (HTML tags, scripts and styles stripped, site header and footer excluded). City pages measured: San Francisco, Chicago, Houston, Wilmington, Nantucket; state pages: New York, Texas, Delaware, DC.

Site totals: 51 clicks, about 22,000 impressions. The sitemap held 406 URLs.

## 2. Judgement: which pages carry unique value

**City pages (297).** Before this sprint they were the clearest spam-update risk. The prose was a template with the city name, state and 12 numbers swapped in, and, worse, the site still served FY2026 rates (standard $110) although FY2027 ($113) took effect on 1 October 2026. 217 of them earn impressions, so searchers want them; the page was just thin and out of date. They carry unique value only if each page says something the others do not, so the rewrite adds data that differs per city:

- FY2027 peak and low caps with the change from FY2026 (261 locations rose, 18 fell, 18 flat, at the peak cap).
- Month-by-month FY2026 versus FY2027 table, with the months at peak named.
- National rank by peak cap, and five comparable cities by rate.
- A priced three-night trip, computed by the same engine as the calculator (including 75 per cent first and last day M&IE).
- Season shape (flat, summer, winter, autumn or split) in words, and the swing in dollars.
- Five FAQs that use that city's numbers, plus FAQPage and BreadcrumbList JSON-LD.
- Links to four hub guides and to the state page.

Pages in the 82 zero-impression group are the least likely to pass a "unique value" test (see section 4).

**State pages (51).** Value is real for the big states (New York 929 impressions at position 8.9, Virginia 459, Illinois 278, Washington 267, Nevada 193, Texas 152). Small states mostly list one or two cities, so those pages stay thin even after enrichment (Delaware 445 words). They now carry a summary paragraph, a "peak versus FY2026" column, a year-on-year FAQ and a link to the by-state guide.

**Blog (40 posts).** Hand-written, not templated. Two issues: dated titles that no longer match what people search, and no links up to hub pages. Nine hub guides were added and every other guide now links to the relevant hubs through a "Start here" box.

**Calculators, audience pages, hub indexes.** Few impressions because they have not been linked from content. They are not templated duplicates. Keep.

## 3. What changed in this sprint

1. **FY2027 data.** New `lib/gsa-rates-fy2027.json` from the official GSA API (297 listings; the FY2026 file had 298). FY2026 kept for trips dated before 1 October 2026; the engine prices each night at the rates of the fiscal year it falls in.
2. **City and state pages rewritten** as described above. Titles: "City, ST Per Diem Rates FY2027: $X to $Y a Night" within 60 characters; descriptions within 155 with the year-on-year move.
3. **Legacy URLs kept live.** `oak-brook-terrace-il` (renamed to `oakbrook-terrace-il` by GSA) and `allentown-easton-bethlehem-pa` (dropped, now the standard rate) still return 200, are self-canonical, show their FY2026 rates and say plainly that the listing changed.
4. **Nine hub pages**: per diem handbook, mileage reimbursement handbook, employer travel reimbursement handbook, per diem by job, per diem mileage rate, and four FY2027 data guides (what changed, highest cities, rates by state, seasonal rates). Home, blog index, llms.txt and every other guide link to them.
5. **Titles and descriptions** rewritten where impressions were high and clicks low: home (about 800 impressions for per diem and mileage queries, 0 clicks), San Francisco (2,748 impressions, 3 clicks), and the blog posts at positions 4 to 20.
6. **Truck driver calculator** extended to 30 September 2027 (IRS Notice 2026-60; rates unchanged at $80 and $86). It previously threw an error for any trip after 30 September 2026.
7. **Sitemap**: honest `lastModified` dates (they were all set to build time), legacy URLs at low priority, hubs at 0.8.

## 4. Proposed actions for a person to approve (not applied)

### 4a. Redirect proposals

| URL | Evidence | Proposal |
|---|---|---|
| `/per-diem/oak-brook-terrace-il` | 16 impressions, 0 clicks, position 43. GSA renamed the listing to "Oakbrook Terrace, IL" in FY2027 (`/per-diem/oakbrook-terrace-il`). | 301 to `/per-diem/oakbrook-terrace-il` after 90 days. Until then it stays live with a pointer to the new page. |
| `/per-diem/allentown-easton-bethlehem-pa` | 6 impressions, 0 clicks, position 8.7. GSA dropped the listing; the area now takes the standard rate. | 301 to `/states/pennsylvania` once impressions fall to zero. Keep for now: Allentown travellers on trips dated before 1 October 2026 may still need the FY2026 figure. |

### 4b. Noindex candidates (review in March 2027)

Criteria: no impressions in 90 days, a flat rate all year, and a cap of $140 or less (within $27 of the standard $113). These add the least beyond the standard rate. **Do not noindex yet**: they were only rewritten today and need at least one crawl cycle.

| Page | Cap |
|---|---|
| `/per-diem/hot-springs-ar` | flat |
| `/per-diem/barstow-ontario-victorville-ca` | flat |
| `/per-diem/oakhurst-ca` | flat |
| `/per-diem/point-arena-gualala-ca` | flat |
| `/per-diem/visalia-ca` | flat |
| `/per-diem/wilmington-de` | flat |
| `/per-diem/oakbrook-terrace-il` | flat |
| `/per-diem/andover-ma` | flat |
| `/per-diem/plymouth-taunton-new-bedford-ma` | flat |
| `/per-diem/southaven-ms` | flat |
| `/per-diem/starkville-ms` | flat |
| `/per-diem/hamilton-oh` | flat |
| `/per-diem/bucks-pa` | flat |
| `/per-diem/gettysburg-pa` | flat |
| `/per-diem/lancaster-pa` | flat |
| `/per-diem/malvern-frazer-berwyn-pa` | flat |
| `/per-diem/pecos-tx` | flat |
| `/per-diem/charles-town-wv` | flat |

Exclusions: `/per-diem/houston-tx` is flat with no impressions in the sample, but "houston per diem" has 320 searches a month, so keep it indexed and improve it. `oakbrook-terrace-il` is the target of the redirect above.

The wider zero-impression group is 82 of 297 city pages (54 seasonal, 28 flat). Seasonal pages have more unique data and are not proposed.

### 4c. Review only

- `/per-diem/yosemite-national-park-ca`: 252 impressions at position 5.3 for "cost of living in yosemite" with 0 clicks. Wrong intent for a per diem page, but it ranks and harms nothing. Leave as is.
- 14 state pages with no impressions in the Search Console export (Alabama, Alaska, Arkansas, California, District of Columbia, Georgia, Hawaii, Indiana, Massachusetts, Minnesota, North Dakota, Oklahoma, Oregon, Wyoming). Keep: they are hubs for real rate pages. California and Massachusetts hold large cities, so check indexing first with the URL Inspection tool before judging.
- `/blog/best-mileage-tracking-apps-compared`: 1,070 impressions at position 67. Needs a sharper angle, not removal.

## 5. How to measure

Re-run the Search Console query by page in 6 and 12 weeks. A good outcome is city page impressions holding above 6,700 and clicks rising from 6; hub pages ranking for "per diem" and "mileage reimbursement" terms; no new "Crawled, currently not indexed" entries for `/per-diem/*`. If the flat-rate list in 4b is still at zero impressions in March 2027, noindex it with `follow` and keep it in the sitemap-free state.

## 6. Applied (17 December 2026)

The owner approved the section 4 proposals on 17 December 2026.

- **4a applied.** `/per-diem/oak-brook-terrace-il` 301s to `/per-diem/oakbrook-terrace-il`; `/per-diem/allentown-easton-bethlehem-pa` 301s to `/states/pennsylvania`. Rules are in `lib/redirects.ts` (single source), served via `redirects()` in `next.config.ts` with `statusCode: 301`. Both slugs removed from the sitemap and `generateStaticParams`; the legacy page component was deleted; the "What changed" guide now links to the redirect destinations. The earlier "after 90 days / once impressions fall to zero" triggers were waived by the approval. Tests: `test/redirects.test.mts`.
- **4b held.** The 18 flat-rate noindex candidates stay indexed as the section says "do not noindex yet" and "review in March 2027". Nothing noindexed.
- **4c held.** Review-only items (Yosemite, 14 state pages, mileage apps post) unchanged.
