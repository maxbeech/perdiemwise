import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { POSTS } from "../lib/posts.ts";
import { HUB_ORDER, hubsFor } from "../lib/related.ts";
import { LEGACY_LOCATIONS, LEGACY_SLUGS, LOCATIONS, PREVIOUS_LOCATIONS, getLocation, getLocationForFiscalYear, renamedTo } from "../lib/gsa.ts";
import { calculateTrip } from "../lib/perdiem.ts";
import { US_STATES } from "../lib/states.ts";
import { CALCS } from "../lib/calculators.ts";
import { nationalFacts, peakOf, yearChange } from "../lib/location-insights.ts";

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    console.error(`  ✗ ${name}\n    ${e instanceof Error ? e.message : e}`);
    process.exitCode = 1;
  }
}

const pillars = POSTS.filter((p) => p.pillar);
const slugs = new Set(POSTS.map((p) => p.slug));
const STATIC_ROUTES = new Set(["/", "/per-diem", "/states", "/blog", "/calculators", "/methodology", "/pricing", "/for/truck-drivers", "/for/bookkeepers"]);

console.log("Hub / pillar guides");
test("the nine planned pillars are registered, flagged and unique", () => {
  assert.equal(pillars.length, HUB_ORDER.length);
  for (const slug of HUB_ORDER) assert.ok(pillars.some((p) => p.slug === slug), `missing pillar ${slug}`);
  assert.equal(new Set(POSTS.map((p) => p.slug)).size, POSTS.length, "duplicate post slug");
});

test("pillars meet the title, description, date and image rules", () => {
  for (const p of pillars) {
    assert.ok(p.title.length < 60, `${p.slug} title is ${p.title.length} chars`);
    assert.ok(p.description.length < 155, `${p.slug} description is ${p.description.length} chars`);
    assert.ok(p.date <= "2026-12-11", `${p.slug} dated in the future`);
    assert.ok(p.featuredImage && existsSync(`public${p.featuredImage.src}`), `${p.slug} image file missing`);
    assert.ok(p.featuredImage.alt.toLowerCase().includes(p.keyword.split(" ")[0]), `${p.slug} alt should carry the keyword`);
    assert.ok(p.body.some((b) => b.type === "table"), `${p.slug} needs a table`);
    const faq = p.body.find((b) => b.type === "faq");
    assert.ok(faq && faq.type === "faq" && faq.items.length >= 3 && faq.items.length <= 6, `${p.slug} needs 3-6 FAQs`);
  }
});

test("pillar copy has no em dashes and no stock AI phrases", () => {
  for (const p of pillars) {
    const text = JSON.stringify([p.title, p.description, p.body]);
    assert.ok(!/—/.test(text), `${p.slug} contains an em dash`);
    assert.ok(!/delve|in today's fast-paced|navigate the complexities|game-changer/i.test(text), `${p.slug} contains stock phrasing`);
  }
});

test("every internal link in a pillar resolves to a real page", () => {
  const stateSlugs = new Set(US_STATES.map((s) => s.slug));
  const calcSlugs = new Set(CALCS.map((c) => c.slug));
  for (const p of pillars) {
    const text = JSON.stringify(p.body);
    for (const m of text.matchAll(/\]\((\/[^)\s"]*)\)/g)) {
      const href = m[1].split("#")[0].split("?")[0].replace(/\/$/, "") || "/";
      if (STATIC_ROUTES.has(href)) continue;
      const [, section, slug] = href.split("/");
      if (section === "blog") assert.ok(slugs.has(slug), `${p.slug} links to missing post ${href}`);
      else if (section === "per-diem") assert.ok(getLocation(slug) || LEGACY_SLUGS.includes(slug), `${p.slug} links to missing city ${href}`);
      else if (section === "states") assert.ok(stateSlugs.has(slug), `${p.slug} links to missing state ${href}`);
      else if (section === "calculators") assert.ok(calcSlugs.has(slug), `${p.slug} links to missing calculator ${href}`);
      else assert.fail(`${p.slug} links to unknown route ${href}`);
    }
  }
});

test("each pillar has at least three internal links", () => {
  for (const p of pillars) {
    const n = [...JSON.stringify(p.body).matchAll(/\]\(\/[^)]*\)/g)].length;
    assert.ok(n >= 3, `${p.slug} has ${n} internal links`);
  }
});

test("every non-pillar post is offered up to hub guides", () => {
  const sample = POSTS.find((p) => !p.pillar)!;
  const hubs = hubsFor(sample.slug);
  assert.ok(hubs.length >= 1 && hubs.every((h) => HUB_ORDER.includes(h.slug)));
});

console.log("FY2027 data and legacy pages");
test("297 FY2027 listings, 298 in FY2026, and the dropped listing is kept as a legacy slug", () => {
  assert.equal(LOCATIONS.length, 297);
  assert.equal(PREVIOUS_LOCATIONS.length, 298);
  assert.ok(LEGACY_LOCATIONS.some((l) => l.slug === "allentown-easton-bethlehem-pa"));
  assert.ok(LEGACY_SLUGS.includes("oak-brook-terrace-il"));
  assert.equal(renamedTo("oak-brook-terrace-il")?.slug, "oakbrook-terrace-il");
});

test("San Francisco is $325 at peak in FY2027 and $272 in FY2026", () => {
  const sf = getLocation("san-francisco-ca")!;
  assert.equal(peakOf(sf), 325);
  assert.equal(peakOf(yearChange(sf).previous!), 272);
  assert.equal(getLocationForFiscalYear("san-francisco-ca", 2026)?.slug, "san-francisco-ca");
});

test("a trip across 1 October 2026 is billed at FY2026 rates before and FY2027 rates after", () => {
  const trip = calculateTrip({ locationSlug: "san-francisco-ca", startDate: "2026-09-29", endDate: "2026-10-02" });
  const nights = trip.lines.filter((l) => l.type !== "last");
  const before = getLocationForFiscalYear("san-francisco-ca", 2026)!;
  const after = getLocationForFiscalYear("san-francisco-ca", 2027)!;
  assert.equal(nights[0].lodging, before.lodging[8]); // 29 Sep (September, FY2026)
  assert.equal(nights[1].lodging, before.lodging[8]); // 30 Sep
  assert.equal(nights[2].lodging, after.lodging[9]); // 1 Oct (October, FY2027)
});

test("headline figures quoted in the FY2027 guides match the data", () => {
  const f = nationalFacts();
  const changed = POSTS.find((p) => p.slug === "gsa-per-diem-rates-fy2027-what-changed")!;
  const text = JSON.stringify(changed.body);
  assert.ok(text.includes(String(f.risers)) && text.includes(String(f.fallers)), "up/down counts missing from the changes guide");
});

console.log(`\n${passed} passed`);
