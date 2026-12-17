import type { Post } from "./posts";
import {
  FISCAL_YEAR,
  LEGACY_LOCATIONS,
  LOCATIONS,
  MIE_BREAKDOWN,
  PREVIOUS_FISCAL_YEAR,
  PREVIOUS_STANDARD_LODGING,
  STANDARD_LODGING,
  STANDARD_MIE,
  getLocation,
  type GsaLocation,
} from "./gsa";
import { calculateTrip } from "./perdiem";
import { US_STATES } from "./states";
import { averageNightly, describeMonths, lowOf, monthsAt, peakOf, seasonShape, yearChange, MONTH_NAMES, tripExample, standardTripTotal } from "./location-insights";

// Four data-study guides. Every table and every headline figure in them is
// recalculated from the two official GSA datasets at build time, so the prose
// can never drift from the rate pages it links to.

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "-" : ""}${usd(Math.abs(n))}`;
const place = (l: GsaLocation) => `${l.city}, ${l.state}`;
const link = (l: GsaLocation, text = place(l)) => `[${text}](/per-diem/${l.slug})`;
const pct = (n: number) => `${Math.round(n * 10) / 10}%`;

const FEDERAL_REGISTER = {
  label: "Federal Register: maximum per diem reimbursement rates for the continental United States (FY2027)",
  url: "https://www.federalregister.gov/documents/2026/09/10/2026-18439/maximum-per-diem-reimbursement-rates-for-the-continental-united-states-conus",
};
const GSA_RATES = { label: "GSA per diem rates, official lookup and data", url: "https://www.gsa.gov/travel/plan-book/per-diem-rates" };

const moves = LOCATIONS.map((l) => ({ l, c: yearChange(l) })).filter((x) => x.c.peakChange !== null);
const rises = moves.filter((x) => (x.c.peakChange as number) > 0);
const falls = moves.filter((x) => (x.c.peakChange as number) < 0);
const flat = moves.filter((x) => x.c.peakChange === 0);
const changes = moves.map((x) => x.c.peakChange as number).sort((a, b) => a - b);
const median = (xs: number[]) => (xs.length % 2 ? xs[(xs.length - 1) / 2] : (xs[xs.length / 2 - 1] + xs[xs.length / 2]) / 2);
const medianChange = median(changes);
const medianPct = median(moves.map((x) => x.c.peakChangePct as number).sort((a, b) => a - b));
const byRise = [...moves].sort((a, b) => (b.c.peakChange as number) - (a.c.peakChange as number) || a.l.slug.localeCompare(b.l.slug));
const byPeak = [...LOCATIONS].sort((a, b) => peakOf(b) - peakOf(a) || a.slug.localeCompare(b.slug));
const flatSorted = LOCATIONS.filter((l) => peakOf(l) === lowOf(l)).sort((a, b) => peakOf(b) - peakOf(a) || a.slug.localeCompare(b.slug));
const at = (slug: string) => {
  const l = getLocation(slug);
  if (!l) throw new Error(`pillar guide needs location ${slug}`);
  return l;
};
const sf = at("san-francisco-ca");
const abq = at("albuquerque-nm");
const dc = at("district-of-columbia-dc");
const dropped = LEGACY_LOCATIONS[0];
const standardChange = STANDARD_LODGING - PREVIOUS_STANDARD_LODGING;

// ---------------------------------------------------------------------------
// 1. What changed
// ---------------------------------------------------------------------------

function tripAcrossOctober(l: GsaLocation) {
  const r = calculateTrip({ locationSlug: l.slug, startDate: "2026-09-29", endDate: "2026-10-02" });
  return r;
}

const octTrip = tripAcrossOctober(sf);

const changedPost: Post = {
  slug: "gsa-per-diem-rates-fy2027-what-changed",
  title: "GSA Per Diem Rates FY2027: Every Change vs FY2026",
  description: `${rises.length} of ${moves.length} GSA locations raised their FY2027 lodging cap. See the biggest rises and falls and the new $${STANDARD_LODGING} standard rate.`,
  keyword: "gsa per diem rates fy2027",
  supportingKeywords: ["per diem rates 2027", "fy2027 per diem rates", "gsa per diem 2027", "standard per diem rate 2027", "conus per diem rates 2027", "per diem rate increase 2027", "gsa lodging rates fy2027", "per diem rates 2026 vs 2027"],
  longTailPhrases: ["what is the gsa per diem rate for fy2027", "which cities had the biggest per diem increase in fy2027", "does fy2027 per diem apply to trips that start in september"],
  category: "News",
  date: "2026-12-08",
  readMins: 9,
  sources: [FEDERAL_REGISTER, GSA_RATES],
  body: [
    { type: "callout", title: "TL;DR", text: `GSA's FY${FISCAL_YEAR} per diem rates took effect on 1 October 2026 and run to 30 September 2027. The standard CONUS lodging rate rose ${usd(standardChange)} to ${usd(STANDARD_LODGING)} a night (from ${usd(PREVIOUS_STANDARD_LODGING)}). M&IE is unchanged at ${usd(STANDARD_MIE)}. Of the ${moves.length} separately listed locations we can compare, ${rises.length} have a higher peak lodging cap, ${falls.length} have a lower one and ${flat.length} are level. The typical rise is ${usd(medianChange)} a night, or ${pct(medianPct)}.` },
    { type: "p", text: `Each October GSA publishes a fresh set of maximum lodging and meals rates for the continental United States, and each October travellers ask the same thing: did my city go up? This guide answers that with the data. We compared every location in GSA's [FY${PREVIOUS_FISCAL_YEAR} table](/blog/per-diem-rates-2026-conus-table) with the FY${FISCAL_YEAR} table published in the [Federal Register](${FEDERAL_REGISTER.url}), pulled from the GSA per diem API on 11 December 2026.` },
    { type: "p", text: `If you only need one city, use the [per diem rates by city](/per-diem) index or the [state pages](/states). If you want to understand the whole picture, read on, then see the [per diem handbook](/blog/per-diem-handbook) for how the rules fit together.` },
    { type: "h2", text: "The standard rate: what changed for everywhere else" },
    { type: "p", text: `Most of the country is not separately listed, so most trips are priced at the standard CONUS rate. That rate is now ${usd(STANDARD_LODGING)} for lodging plus ${usd(STANDARD_MIE)} for meals and incidental expenses, or ${usd(STANDARD_LODGING + STANDARD_MIE)} a day. Last year it was ${usd(PREVIOUS_STANDARD_LODGING)} plus ${usd(STANDARD_MIE)}. The lodging increase is ${pct((standardChange / PREVIOUS_STANDARD_LODGING) * 100)}. The meals figure did not move, and neither did any of the five M&IE tiers.` },
    { type: "table", caption: "Standard CONUS per diem, FY2026 against FY2027", headers: ["Component", `FY${PREVIOUS_FISCAL_YEAR}`, `FY${FISCAL_YEAR}`, "Change"], rows: [
      ["Lodging per night", usd(PREVIOUS_STANDARD_LODGING), usd(STANDARD_LODGING), signed(standardChange)],
      ["Meals and incidentals per day", usd(STANDARD_MIE), usd(STANDARD_MIE), "no change"],
      ["Combined full day", usd(PREVIOUS_STANDARD_LODGING + STANDARD_MIE), usd(STANDARD_LODGING + STANDARD_MIE), signed(standardChange)],
      ["First and last day M&IE (75%)", usd(STANDARD_MIE * 0.75), usd(STANDARD_MIE * 0.75), "no change"],
    ] },
    { type: "p", text: `For the standard rate in more depth, including when it applies and when a city drops onto it, see [the standard CONUS per diem rate explained](/blog/standard-conus-per-diem-rate-explained).` },
    { type: "h2", text: "How many listed cities went up?" },
    { type: "p", text: `Most of them. ${rises.length} of the ${moves.length} comparable locations raised their peak lodging cap, which is ${pct((rises.length / moves.length) * 100)}. ${falls.length} fell and ${flat.length} did not change. The middle location rose by ${usd(medianChange)}. ${moves.filter((x) => (x.c.peakChange as number) >= 10).length} locations rose by $10 or more a night, and ${moves.filter((x) => (x.c.peakChange as number) >= 20).length} rose by $20 or more.` },
    { type: "table", caption: "Direction of the FY2027 change in peak lodging caps, all comparable locations", headers: ["Direction", "Locations", "Share"], rows: [
      ["Higher than FY2026", String(rises.length), pct((rises.length / moves.length) * 100)],
      ["Lower than FY2026", String(falls.length), pct((falls.length / moves.length) * 100)],
      ["Unchanged", String(flat.length), pct((flat.length / moves.length) * 100)],
      ["Rise of $10 or more", String(moves.filter((x) => (x.c.peakChange as number) >= 10).length), pct((moves.filter((x) => (x.c.peakChange as number) >= 10).length / moves.length) * 100)],
    ] },
    { type: "p", text: `Two notes on method. We compare the highest monthly cap in each year, because that is the figure most people quote, and we show the full month-by-month movement on each city page. And we count the three District of Columbia listings (Washington itself plus its Maryland and Virginia counties) separately, as GSA does.` },
    { type: "h2", text: "The 15 biggest increases" },
    { type: "table", caption: "Largest rises in peak lodging cap, FY2027 against FY2026", headers: ["Location", `FY${PREVIOUS_FISCAL_YEAR} peak`, `FY${FISCAL_YEAR} peak`, "Rise", "Change"], rows: byRise.slice(0, 15).map(({ l, c }) => [place(l), usd(peakOf(c.previous as GsaLocation)), usd(peakOf(l)), signed(c.peakChange as number), pct(c.peakChangePct as number)]) },
    { type: "p", text: `Two moves stand out. ${link(abq, "Albuquerque")} jumped from ${usd(peakOf(yearChange(abq).previous as GsaLocation))} to ${usd(peakOf(abq))} a night, a rise of ${pct(yearChange(abq).peakChangePct as number)}, the largest in cash and in percentage terms. ${link(sf, "San Francisco")} rose ${usd(yearChange(sf).peakChange as number)} to ${usd(peakOf(sf))}, the second-largest cash rise and the one that matters most to expense teams because so much business travel lands there. On a three-night trip at the peak rate, the lodging cap alone is ${usd((yearChange(sf).peakChange as number) * 3)} higher than a year ago.` },
    { type: "p", text: `The notice that sets the rates does not give a reason for each location. GSA bases lodging caps on hotel pricing data for the area, so a large jump generally means local hotel prices rose, a convention or military calendar changed, or a new survey replaced an old one. Treat any explanation beyond that as a guess.` },
    { type: "h2", text: "Where the cap went down" },
    { type: "p", text: `${falls.length} locations have a lower peak cap than last year. Falls are smaller than rises: the biggest is ${usd(Math.abs([...falls].sort((a, b) => (a.c.peakChange as number) - (b.c.peakChange as number))[0].c.peakChange as number))}. Check them before you assume your own budget will stretch further, because the monthly pattern can differ from the peak.` },
    { type: "table", caption: "Largest falls in peak lodging cap, FY2027 against FY2026", headers: ["Location", `FY${PREVIOUS_FISCAL_YEAR} peak`, `FY${FISCAL_YEAR} peak`, "Fall"], rows: [...falls].sort((a, b) => (a.c.peakChange as number) - (b.c.peakChange as number)).slice(0, 8).map(({ l, c }) => [place(l), usd(peakOf(c.previous as GsaLocation)), usd(peakOf(l)), signed(c.peakChange as number)]) },
    { type: "h2", text: "Listings that were renamed or dropped" },
    { type: "p", text: `GSA lists ${LOCATIONS.length} locations for FY${FISCAL_YEAR} against ${LOCATIONS.length + 1} the year before. ${dropped ? `${dropped.city} (${dropped.county} counties, ${dropped.state}) no longer has its own listing, so trips there are now paid at the ${usd(STANDARD_LODGING)} standard lodging rate against a peak of ${usd(peakOf(dropped))} in FY${PREVIOUS_FISCAL_YEAR}.` : ""} One listing was respelled: the area GSA called Oak Brook Terrace is now Oakbrook Terrace, with a higher cap.` },
    { type: "p", text: `The old URLs now redirect: the former Oak Brook Terrace page goes to the [Oakbrook Terrace page](/per-diem/oakbrook-terrace-il)${dropped ? ` and the former ${dropped.city} page goes to the [Pennsylvania state page](/states/pennsylvania), which lists the places that still have their own rate` : ""}.` },
    { type: "h2", text: "What if my trip crosses 1 October?" },
    { type: "p", text: `Each night belongs to the fiscal year it falls in. A trip that starts in late September 2026 and ends in October is billed partly at FY${PREVIOUS_FISCAL_YEAR} rates and partly at FY${FISCAL_YEAR} rates. The calculator on this site does that split for you. Here is a trip to ${place(sf)} from 29 September to 2 October 2026.` },
    { type: "table", caption: "Night-by-night lodging for a San Francisco trip across the fiscal year boundary", headers: ["Night of", "Fiscal year", "Lodging cap"], rows: octTrip.lines.filter((x) => x.lodging > 0).map((x) => [x.date, Number(x.date.slice(5, 7)) >= 10 || x.date.startsWith("2027") ? `FY${FISCAL_YEAR}` : `FY${PREVIOUS_FISCAL_YEAR}`, usd(x.lodging)]) },
    { type: "p", text: `The lodging total for that trip is ${usd(octTrip.lodgingTotal)}, and M&IE comes to ${usd(octTrip.mieTotal)} using the [75 percent rule on the first and last day](/blog/gsa-per-diem-first-and-last-day-75-percent-rule). The total is ${usd(octTrip.total)}. Pricing all three nights at the FY${FISCAL_YEAR} peak of ${usd(peakOf(sf))} would overstate lodging by ${usd(peakOf(sf) * 3 - octTrip.lodgingTotal)}.` },
    { type: "h2", text: "What to do now" },
    { type: "ol", items: [
      `Look up each destination on the [rates by city](/per-diem) index and note the month, not just the year. Seasonal caps can swing more than the annual change, see [seasonal per diem rates](/blog/seasonal-per-diem-rates-fy2027).`,
      `Update any policy or template that quotes $${PREVIOUS_STANDARD_LODGING}. The [per diem policy example](/blog/per-diem-policy-example) shows how the standard rate fits in.`,
      `Check which trips straddle 1 October and price each night at its own year's rate.`,
      `If you reimburse mileage as well, remember that is a separate figure: see [per diem and mileage rates for 2026 and 2027](/blog/per-diem-mileage-rate-2026-2027).`,
      `Rank your regular destinations against the national list in [the highest per diem cities](/blog/highest-per-diem-cities-fy2027).`,
    ] },
    { type: "faq", items: [
      { q: "What is the GSA standard per diem rate for FY2027?", a: `${usd(STANDARD_LODGING)} a night for lodging and ${usd(STANDARD_MIE)} a day for meals and incidental expenses, ${usd(STANDARD_LODGING + STANDARD_MIE)} combined, for travel from 1 October 2026 to 30 September 2027. The lodging rate was ${usd(PREVIOUS_STANDARD_LODGING)} in FY${PREVIOUS_FISCAL_YEAR}.` },
      { q: "Did the M&IE rates change for FY2027?", a: `No. The five M&IE tiers (${MIE_BREAKDOWN.map((t) => usd(t.total)).join(", ")}) are the same as in FY${PREVIOUS_FISCAL_YEAR}, and every listed location kept its tier.` },
      { q: "Which city had the biggest per diem increase for FY2027?", a: `${place(byRise[0].l)}, where the peak lodging cap rose ${usd(byRise[0].c.peakChange as number)} to ${usd(peakOf(byRise[0].l))}. ${place(sf)} was next at ${usd(yearChange(sf).peakChange as number)}.` },
      { q: "Do the new rates apply to trips already booked?", a: `They apply by the date of each night. A night on or after 1 October 2026 uses FY${FISCAL_YEAR} rates even if the trip was booked earlier.` },
      { q: "Where do these figures come from?", a: `They come from the GSA per diem API and the Federal Register notice for FY${FISCAL_YEAR}. Our methodology page explains how we load them and how the calculator applies them.` },
    ] },
    { type: "p", text: `Ready to price a trip? Open the [per diem calculator](/calculators/per-diem-calculator), pick a city and your dates, and it applies the right year to each night. The [methodology page](/methodology) shows where every figure comes from.` },
  ],
};

// ---------------------------------------------------------------------------
// 2. Highest per diem cities
// ---------------------------------------------------------------------------

const top25 = byPeak.slice(0, 25);
const cheapest = [...LOCATIONS].sort((a, b) => peakOf(a) - peakOf(b) || a.slug.localeCompare(b.slug)).slice(0, 12);
const bands: [string, number, number][] = [
  ["Under $130", 0, 129],
  ["$130 to $159", 130, 159],
  ["$160 to $199", 160, 199],
  ["$200 to $299", 200, 299],
  ["$300 and above", 300, 9999],
];
const byAverage = [...LOCATIONS].sort((a, b) => averageNightly(b) - averageNightly(a) || a.slug.localeCompare(b.slug));
const tierCounts = MIE_BREAKDOWN.map((t) => ({ t, n: LOCATIONS.filter((l) => l.mie === t.total).length }));
const medianPeak = median(LOCATIONS.map(peakOf).sort((a, b) => a - b));
const top = byPeak[0];

const highestPost: Post = {
  slug: "highest-per-diem-cities-fy2027",
  title: "Highest Per Diem Cities FY2027: Top 25 Ranked",
  description: `${top.city} tops the FY2027 GSA list at ${usd(peakOf(top))} a night. See the 25 highest per diem cities, the cheapest listings and a full price-band breakdown.`,
  keyword: "highest per diem cities",
  supportingKeywords: ["highest per diem rates", "most expensive per diem cities", "gsa per diem rates by city 2027", "per diem rates by city fy2027", "highest gsa lodging rate", "per diem rate ranking", "lowest per diem rates", "per diem rates for major cities"],
  longTailPhrases: ["which city has the highest gsa per diem rate", "what is the highest per diem rate in the us", "which cities have per diem above $300"],
  category: "News",
  date: "2026-12-09",
  readMins: 8,
  sources: [GSA_RATES, FEDERAL_REGISTER],
  body: [
    { type: "callout", title: "TL;DR", text: `For FY${FISCAL_YEAR} the highest GSA lodging cap is ${usd(peakOf(top))} a night in ${place(top)}, in its peak month. ${LOCATIONS.filter((l) => peakOf(l) >= 300).length} of ${LOCATIONS.length} listings peak at $300 or more and ${LOCATIONS.filter((l) => peakOf(l) >= 200).length} peak at $200 or more. The middle listing peaks at ${usd(medianPeak)}. The standard rate that covers everywhere else is ${usd(STANDARD_LODGING)}.` },
    { type: "p", text: `GSA does not publish a league table. It publishes one rate per location, and most of the lists you will find online sort by city name. That makes it hard to answer a simple budgeting question: where does lodging per diem run highest, and by how much? We ranked all ${LOCATIONS.length} FY${FISCAL_YEAR} listings by their peak monthly lodging cap, then checked how the order changes when you look at a full-year average instead.` },
    { type: "h2", text: "The 25 highest per diem cities for FY2027" },
    { type: "table", caption: "Top 25 GSA locations by peak monthly lodging cap, FY2027", headers: ["Rank", "Location", "Peak lodging", "Lowest month", "FY2026 peak", "M&IE"], rows: top25.map((l, i) => [String(i + 1), place(l), usd(peakOf(l)), usd(lowOf(l)), usd(peakOf(yearChange(l).previous as GsaLocation)), usd(l.mie)]) },
    { type: "p", text: `Resort towns dominate the top of the table: ${link(top)}, ${link(at("nantucket-ma"), "Nantucket, MA")}, ${link(at("marthas-vineyard-ma"), "Martha's Vineyard, MA")}, ${link(at("key-west-fl"), "Key West, FL")}, ${link(at("aspen-co"), "Aspen, CO")} and ${link(at("vail-co"), "Vail, CO")}. These listings carry big seasonal swings, so the peak is a ceiling that applies in a few months only. Large cities appear next: ${link(at("boston-cambridge-ma"), "Boston")}, ${link(at("new-york-city-ny"), "New York City")} and ${link(sf, "San Francisco")} all sit above $320 at their peak, and the three ${link(dc, "District of Columbia")} listings share a ${usd(peakOf(dc))} cap.` },
    { type: "p", text: `For the capital specifically, see [the Washington DC per diem rate](/blog/washington-dc-per-diem-rate). For New York's pattern through the year, see [New York per diem seasonal rates](/blog/per-diem-nyc-seasonal-rates).` },
    { type: "h2", text: "Does the ranking change if you use the yearly average?" },
    { type: "p", text: `Yes, and the shift is useful. A peak cap tells you the most a night can cost in the best month. An average, weighted by the number of days in each month, tells you what a randomly timed trip will look like. The order changes because a place with one very high month falls down the list, while a year-round expensive city climbs.` },
    { type: "table", caption: "Top 10 locations by day-weighted average lodging cap, FY2027", headers: ["Average rank", "Location", "Average nightly cap", "Peak rank", "Peak cap"], rows: byAverage.slice(0, 10).map((l, i) => [String(i + 1), place(l), usd(Math.round(averageNightly(l) * 100) / 100), String(byPeak.findIndex((x) => x.slug === l.slug) + 1), usd(peakOf(l))]) },
    { type: "p", text: `${place(byAverage[0])} leads on the average view, and the order below it is reshuffled. The highest flat-cap listing, ${place(flatSorted[0])}, ranks ${byAverage.findIndex((x) => x.slug === flatSorted[0].slug) + 1} on average against ${byPeak.findIndex((x) => x.slug === flatSorted[0].slug) + 1} on peak. A city with a flat cap, such as ${link(flatSorted[0])}, which holds a steady ${usd(peakOf(flatSorted[0]))} all year, looks stronger on this view than a resort with a short spike.` },
    { type: "h2", text: "How the listings spread across price bands" },
    { type: "table", caption: "Number of GSA locations by peak lodging cap band, FY2027", headers: ["Peak lodging band", "Locations", "Share of listings"], rows: bands.map(([label, lo, hi]) => { const n = LOCATIONS.filter((l) => peakOf(l) >= lo && peakOf(l) <= hi).length; return [label, String(n), pct((n / LOCATIONS.length) * 100)]; }) },
    { type: "p", text: `No listed location peaks below ${usd(peakOf(cheapest[0]))}, and that is already above the ${usd(STANDARD_LODGING)} standard rate. This is by design: GSA only lists a place separately when the standard rate would be too low for it. The standard rate is the floor, and the question is how far above it a city sits.` },
    { type: "h2", text: "The lowest listed per diem cities" },
    { type: "table", caption: "12 listed GSA locations with the lowest peak lodging cap, FY2027", headers: ["Location", "Peak lodging", "M&IE", "Above standard rate by"], rows: cheapest.map((l) => [place(l), usd(peakOf(l)), usd(l.mie), usd(peakOf(l) - STANDARD_LODGING)]) },
    { type: "p", text: `These listings are close to the standard rate on lodging, but several carry a higher meals rate. A location can be cheap for lodging and still pay $74 or $80 for M&IE. That is why the calculator prices lodging and meals separately.` },
    { type: "h2", text: "What the M&IE tier tells you" },
    { type: "table", caption: "Number of GSA locations in each M&IE tier, FY2027", headers: ["M&IE tier", "Locations", "First and last day (75%)"], rows: tierCounts.map(({ t, n }) => [usd(t.total), String(n), usd(t.firstLast)]) },
    { type: "p", text: `Only ${tierCounts.find((x) => x.t.total === 92)?.n ?? 0} listings reach the top meals tier of $92, and ${top25.filter((l) => l.mie === 92).length} of the 25 highest-lodging locations are among them. Details of how each tier splits into breakfast, lunch, dinner and incidentals are in the [M&IE breakdown guide](/blog/meals-and-incidentals-mie-breakdown-explained).` },
    { type: "h2", text: "What does a trip to the top cities actually cost?" },
    { type: "table", caption: "Three-night trip at each location's peak month, FY2027 rates", headers: ["Location", "Month", "Lodging, 3 nights", "M&IE, 4 days", "Total"], rows: top25.slice(0, 8).map((l) => { const e = tripExample(l, l.lodging.indexOf(peakOf(l)), "Peak"); return [place(l), e.month, usd(e.lodgingTotal), usd(e.mieTotal), usd(e.total)]; }) },
    { type: "p", text: `Compare that with ${usd(calculateTrip({ locationSlug: null, startDate: "2027-03-06", endDate: "2027-03-09" }).total)} for the same trip at the standard rate. The gap is the reason it pays to look up the exact city and month rather than apply a company-wide figure. See [how to calculate per diem for a business trip](/blog/how-to-calculate-per-diem-for-a-business-trip) for the arithmetic.` },
    { type: "h2", text: "How to use this list" },
    { type: "ul", items: [
      `Budgeting a conference? Use the monthly cap from the city page, not the headline peak. [Seasonal per diem rates](/blog/seasonal-per-diem-rates-fy2027) shows which listings swing hardest.`,
      `Setting a company rate? A single cap for all cities will overpay in most places and underpay in a few. The [per diem policy guide](/blog/how-to-set-per-diem-policy) covers the options.`,
      `Comparing states? [Per diem rates by state](/blog/per-diem-rates-by-state-fy2027) averages the listings state by state.`,
      `Wondering what changed? [Every FY2027 change](/blog/gsa-per-diem-rates-fy2027-what-changed) is tabled against last year.`,
    ] },
    { type: "faq", items: [
      { q: "Which city has the highest per diem rate in the US?", a: `For FY${FISCAL_YEAR}, ${place(top)} has the highest peak lodging cap at ${usd(peakOf(top))} a night. ${place(byPeak[1])} follows at ${usd(peakOf(byPeak[1]))}.` },
      { q: "Is the highest per diem the same all year?", a: `No. The top listings are seasonal. ${place(top)} falls to ${usd(lowOf(top))} in its lowest month, so the peak applies only in ${describeMonths(monthsAt(top, peakOf(top)))}.` },
      { q: "What is the lowest listed per diem rate?", a: `${place(cheapest[0])} has the lowest peak lodging cap of any separately listed location at ${usd(peakOf(cheapest[0]))}, ${usd(peakOf(cheapest[0]) - STANDARD_LODGING)} above the standard rate.` },
      { q: "Do these rates apply to private employers?", a: `GSA rates bind federal employees. Private employers often use them as a tax-free ceiling for per diem under an accountable plan, but they can set lower rates. See the [accountable plan guide](/blog/irs-accountable-plan-travel-expenses).` },
    ] },
    { type: "p", text: `Look up any city on the [rates by city index](/per-diem), or run the numbers for your trip in the [per diem calculator](/calculators/per-diem-calculator).` },
  ],
};

// ---------------------------------------------------------------------------
// 3. By state
// ---------------------------------------------------------------------------

interface StateRow { code: string; name: string; slug: string; list: GsaLocation[]; avg: number; top: GsaLocation; rise: number }
const stateRows: StateRow[] = US_STATES.map((s) => {
  const list = LOCATIONS.filter((l) => l.state === s.code);
  const topL = [...list].sort((a, b) => peakOf(b) - peakOf(a))[0];
  return {
    code: s.code,
    name: s.name,
    slug: s.slug,
    list,
    avg: list.length ? Math.round(list.reduce((a, l) => a + peakOf(l), 0) / list.length) : 0,
    top: topL,
    rise: list.filter((l) => (yearChange(l).peakChange ?? 0) > 0).length,
  };
});
const listedStates = stateRows.filter((r) => r.list.length > 0).sort((a, b) => b.avg - a.avg || a.name.localeCompare(b.name));
const noListings = stateRows.filter((r) => r.list.length === 0);
const mostListings = [...listedStates].sort((a, b) => b.list.length - a.list.length || a.name.localeCompare(b.name));

const stateGuide: Post = {
  slug: "per-diem-rates-by-state-fy2027",
  title: "Per Diem Rates by State FY2027: All 50 Compared",
  description: `Compare FY2027 GSA per diem across every state: average cap, highest city and how many cities each state lists. ${noListings.length} have none. Check your state.`,
  keyword: "per diem rates by state",
  supportingKeywords: ["per diem by state", "state per diem rates 2027", "gsa per diem rates by state", "per diem rates per state", "per diem rates by state fy2027", "per diem california", "per diem new york", "per diem rates for each state"],
  longTailPhrases: ["which state has the highest per diem rate", "do all states have their own per diem rates", "how many cities in each state have a gsa per diem rate"],
  category: "News",
  date: "2026-12-10",
  readMins: 8,
  sources: [GSA_RATES, FEDERAL_REGISTER],
  body: [
    { type: "callout", title: "TL;DR", text: `GSA sets per diem by place, not by state. Of the 50 states and DC, ${listedStates.length} have at least one separately listed city for FY${FISCAL_YEAR}, and ${noListings.length} use the ${usd(STANDARD_LODGING)} standard lodging rate everywhere. ${listedStates[0].name} has the highest average peak cap at ${usd(listedStates[0].avg)}. ${mostListings[0].name} lists the most places (${mostListings[0].list.length}).` },
    { type: "p", text: `People search for state per diem rates as if each state set one number. It does not work that way for GSA rates. The federal government publishes a single standard rate for the continental US and then names individual cities and counties that need more. A state page is therefore a summary of those named places plus a reminder that everywhere else falls back to the standard rate. This guide ranks the states on that basis, using the FY${FISCAL_YEAR} table.` },
    { type: "p", text: `For one state in full, open its page from the [state index](/states). For a single city, use [rates by city](/per-diem).` },
    { type: "h2", text: "Which state has the highest per diem rate?" },
    { type: "table", caption: "States ranked by average peak lodging cap across their listed GSA locations, FY2027", headers: ["Rank", "State", "Listed locations", "Average peak cap", "Highest location", "Highest peak cap"], rows: listedStates.slice(0, 15).map((r, i) => [String(i + 1), `[${r.name}](/states/${r.slug})`, String(r.list.length), usd(r.avg), r.top.city, usd(peakOf(r.top))]) },
    { type: "p", text: `Read the average with care. It averages only the listed places, so a state with one resort listing can outrank a state with ten mid-sized cities. ${listedStates[0].name}, for instance, averages ${usd(listedStates[0].avg)} across ${listedStates[0].list.length} ${listedStates[0].list.length === 1 ? "listing" : "listings"}. The top three by average are ${listedStates.slice(0, 3).map((r) => r.name).join(", ")}.` },
    { type: "h2", text: "Which states list the most cities?" },
    { type: "table", caption: "States with the most separately listed GSA locations, FY2027", headers: ["State", "Listed locations", "Average peak cap", "Locations with a rise on FY2026"], rows: mostListings.slice(0, 10).map((r) => [`[${r.name}](/states/${r.slug})`, String(r.list.length), usd(r.avg), String(r.rise)]) },
    { type: "p", text: `A state with many listings has more to check before you travel. If you cross it, the sensible approach is to price each leg at the city where you sleep. See [how to calculate per diem for a business trip](/blog/how-to-calculate-per-diem-for-a-business-trip) for a multi-stop example.` },
    { type: "h2", text: "Which states have no separately listed city?" },
    { type: "p", text: `${noListings.length} of the 50 states plus DC have no separately listed city in the CONUS table. ${noListings.map((r) => r.name).join(", ")}. Alaska and Hawaii are outside the continental US, so their rates come from the Department of Defense rather than the GSA CONUS table. The rest use the standard rate of ${usd(STANDARD_LODGING)} lodging and ${usd(STANDARD_MIE)} M&IE across the whole state, a rise of ${usd(STANDARD_LODGING - PREVIOUS_STANDARD_LODGING)} on last year. See [OCONUS versus CONUS per diem](/blog/oconus-vs-conus-per-diem) for the split.` },
    { type: "h2", text: "California, New York, Florida and Texas compared" },
    { type: "p", text: `These four states account for much of the travel on any expense report, so it is worth setting them side by side.` },
    { type: "table", caption: "Four large travel states compared, FY2027", headers: ["State", "Listed locations", "Average peak cap", "Highest location", "Highest peak cap", "Listings with a rise"], rows: ["CA", "NY", "FL", "TX"].map((c) => stateRows.find((r) => r.code === c) as StateRow).map((r) => [`[${r.name}](/states/${r.slug})`, String(r.list.length), usd(r.avg), r.top.city, usd(peakOf(r.top)), `${r.rise} of ${r.list.length}`]) },
    { type: "p", text: `California's ${stateRows.find((r) => r.code === "CA")!.list.length} listings include ${link(sf, "San Francisco")}, which rose ${usd(yearChange(sf).peakChange as number)} for FY${FISCAL_YEAR}. Florida lists resort areas such as ${link(at("key-west-fl"), "Key West")} and ${link(at("naples-fl"), "Naples")} next to inland cities, so the range inside the state is wide. In Texas, Dallas and San Antonio both fell for FY${FISCAL_YEAR}, by ${usd(Math.abs(yearChange(at("dallas-tx")).peakChange as number))} and ${usd(Math.abs(yearChange(at("san-antonio-tx")).peakChange as number))}.` },
    { type: "h2", text: "How the year-on-year change splits by state" },
    { type: "table", caption: "States where the most listed locations raised their peak cap, FY2027 against FY2026", headers: ["State", "Locations with a rise", "Listed locations", "Largest rise"], rows: [...listedStates].sort((a, b) => b.rise - a.rise || b.list.length - a.list.length).slice(0, 10).map((r) => { const best = [...r.list].sort((a, b) => (yearChange(b).peakChange ?? 0) - (yearChange(a).peakChange ?? 0))[0]; return [`[${r.name}](/states/${r.slug})`, String(r.rise), String(r.list.length), `${best.city} (${signed(yearChange(best).peakChange as number)})`]; }) },
    { type: "p", text: `The full picture of what moved is in [every FY2027 change](/blog/gsa-per-diem-rates-fy2027-what-changed).` },
    { type: "h2", text: "What a three-night trip costs in each state's top location" },
    { type: "p", text: `Averages are a poor guide to a real trip, so here is the same three-night stay (12 to 15 January 2027) priced in the highest-capped location of the five states with the highest averages. Every figure comes from the same engine as the calculator, with M&IE at the 75 percent rate on the first and last day.` },
    { type: "table", caption: "Three nights from 12 to 15 January 2027 in the top location of the five highest-average states, FY2027", headers: ["State", "Location", "January cap", "Lodging", "M&IE", "Trip total"], rows: listedStates.slice(0, 5).map((r) => { const t = calculateTrip({ locationSlug: r.top.slug, startDate: "2027-01-12", endDate: "2027-01-15" }); return [`[${r.name}](/states/${r.slug})`, r.top.city, usd(r.top.lodging[0]), usd(t.lodgingTotal), usd(t.mieTotal), usd(t.total)]; }) },
    { type: "p", text: `The same stay at the ${usd(STANDARD_LODGING)} standard rate costs ${usd(standardTripTotal())}. The gap between that figure and the table is the cost of a state's best-known destination, and it is the reason a state-level average should never be used as a budget line. Because a January cap can sit well below a location's peak, check the month on the city page before you quote a figure to anyone.` },
    { type: "p", text: `Two more cautions. First, a state page lists places, not rules: a neighbouring county that is not named uses the standard rate even if it borders an expensive city. Second, the table follows the date of each night, so a trip that starts in September 2026 mixes FY${PREVIOUS_FISCAL_YEAR} and FY${FISCAL_YEAR} rates. Our [seasonal guide](/blog/seasonal-per-diem-rates-fy2027) shows how the month changes the cap.` },
    { type: "h2", text: "What if my city is not on the state page?" },
    { type: "p", text: `Then the standard rate applies: ${usd(STANDARD_LODGING)} for lodging and ${usd(STANDARD_MIE)} for meals and incidentals, with the first and last day at ${usd(STANDARD_MIE * 0.75)} for meals. A county can also be listed under a neighbouring city's name, so check the county field on the state page if you are close to a listed city. [The standard CONUS rate explained](/blog/standard-conus-per-diem-rate-explained) covers the fallback in detail.` },
    { type: "faq", items: [
      { q: "Does each state have its own per diem rate?", a: `No. GSA sets rates for named cities and counties and a standard rate for everywhere else. Some states list many places, and ${noListings.length - 2} continental states list none.` },
      { q: "Which state has the highest per diem?", a: `${listedStates[0].name} has the highest average peak lodging cap across its listings at ${usd(listedStates[0].avg)}. The single highest location is ${place(top)} at ${usd(peakOf(top))}.` },
      { q: "Where do Alaska and Hawaii get their rates?", a: `They are outside the continental US, so rates come from the Department of Defense, not the GSA CONUS table. The standard CONUS rate does not apply to them.` },
      { q: "Do state governments use the GSA rates?", a: `Many state agencies and private employers use them as a reference, but each sets its own policy. Federal travel must follow the GSA rates. Read the [per diem policy guide](/blog/how-to-set-per-diem-policy) before adopting them.` },
    ] },
    { type: "p", text: `Pick your state on the [state index](/states) or go straight to the [per diem calculator](/calculators/per-diem-calculator).` },
  ],
};

// ---------------------------------------------------------------------------
// 4. Seasonal
// ---------------------------------------------------------------------------

const seasonal = LOCATIONS.filter((l) => peakOf(l) !== lowOf(l));
const flatLocs = LOCATIONS.filter((l) => peakOf(l) === lowOf(l));
const swings = [...seasonal].sort((a, b) => peakOf(b) - lowOf(b) - (peakOf(a) - lowOf(a)) || a.slug.localeCompare(b.slug));
const shapeCount = (s: string) => seasonal.filter((l) => seasonShape(l) === s).length;
const widest = swings[0];
const monthPeakCounts = MONTH_NAMES.map((_, i) => seasonal.filter((l) => l.lodging[i] === peakOf(l)).length);

/** First boundary in the fiscal year where a seasonal city's cap changes, for the worked example. */
function boundaryExample(l: GsaLocation) {
  // Walk the fiscal year in calendar order Oct..Sep and find the first month whose cap differs from the month before.
  const order = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8];
  let boundary = -1;
  for (let i = 1; i < order.length; i++) {
    if (l.lodging[order[i]] !== l.lodging[order[i - 1]]) {
      boundary = i;
      break;
    }
  }
  const m = order[boundary];
  const year = m >= 9 ? 2026 : 2027;
  const prevM = order[boundary - 1];
  const prevYear = prevM >= 9 ? 2026 : 2027;
  const pad = (n: number) => String(n).padStart(2, "0");
  const lastDay = new Date(Date.UTC(prevYear, prevM + 1, 0)).getUTCDate();
  const start = `${prevYear}-${pad(prevM + 1)}-${pad(lastDay - 2)}`;
  const end = `${year}-${pad(m + 1)}-03`;
  return { r: calculateTrip({ locationSlug: l.slug, startDate: start, endDate: end }), start, end, from: MONTH_NAMES[prevM], to: MONTH_NAMES[m] };
}
const bx = boundaryExample(widest);

const seasonalPost: Post = {
  slug: "seasonal-per-diem-rates-fy2027",
  title: "Seasonal Per Diem Rates FY2027: Cities That Swing",
  description: `${seasonal.length} of ${LOCATIONS.length} GSA locations change lodging caps by month. See the widest swings, when each peaks and how to price trips that cross a boundary.`,
  keyword: "seasonal per diem rates",
  supportingKeywords: ["per diem rates by month", "seasonal gsa lodging rates", "per diem peak season", "gsa per diem by month", "lodging per diem varies by month", "per diem resort towns", "per diem rates 2027 by month", "monthly per diem rates"],
  longTailPhrases: ["which cities have seasonal per diem rates", "how does gsa per diem change by month", "what per diem do i use if my trip spans two months"],
  category: "Academy",
  date: "2026-12-11",
  readMins: 8,
  sources: [GSA_RATES, FEDERAL_REGISTER],
  body: [
    { type: "callout", title: "TL;DR", text: `${seasonal.length} of ${LOCATIONS.length} GSA locations (${pct((seasonal.length / LOCATIONS.length) * 100)}) use a different lodging cap in different months of FY${FISCAL_YEAR}; ${flatLocs.length} hold one cap all year. The widest swing is ${place(widest)}, from ${usd(lowOf(widest))} to ${usd(peakOf(widest))} a night, a gap of ${usd(peakOf(widest) - lowOf(widest))}. Each night is billed at its own month's cap, so a trip that crosses a boundary uses two rates.` },
    { type: "p", text: `A flat annual figure is how most people think of per diem, and for about half of the listed cities that is right. For the other half it is wrong, sometimes by hundreds of dollars a night. The monthly cap is where the real budgeting detail sits, and it is the part search results rarely show. We scanned every FY${FISCAL_YEAR} listing for month-to-month movement and grouped the results by when each place peaks.` },
    { type: "h2", text: "Which GSA cities have the widest seasonal swing?" },
    { type: "table", caption: "20 locations with the widest gap between highest and lowest monthly lodging cap, FY2027", headers: ["Location", "Lowest cap", "Highest cap", "Gap", "Peak months"], rows: swings.slice(0, 20).map((l) => [place(l), usd(lowOf(l)), usd(peakOf(l)), usd(peakOf(l) - lowOf(l)), describeMonths(monthsAt(l, peakOf(l)))]) },
    { type: "p", text: `${link(widest, widest.city)} leads, and it is the clearest case for pricing by month: the cap is ${usd(lowOf(widest))} in ${describeMonths(monthsAt(widest, lowOf(widest)))} and ${usd(peakOf(widest))} in ${describeMonths(monthsAt(widest, peakOf(widest)))}. Island and mountain resorts take most of the top 20, with big cities such as ${link(at("new-york-city-ny"), "New York City")} (highest in ${describeMonths(monthsAt(at("new-york-city-ny"), peakOf(at("new-york-city-ny"))))}) and ${link(at("boston-cambridge-ma"), "Boston")} (highest in ${describeMonths(monthsAt(at("boston-cambridge-ma"), peakOf(at("boston-cambridge-ma"))))}) close behind. See [New York per diem seasonal rates](/blog/per-diem-nyc-seasonal-rates) for that pattern.` },
    { type: "h2", text: "When do seasonal cities peak?" },
    { type: "table", caption: "Seasonal GSA locations grouped by when their lodging cap peaks, FY2027", headers: ["Peak season", "Locations", "Highest-capped example"], rows: ([["Summer (June to August)", "summer"], ["Winter (December to March)", "winter"], ["Autumn (September to November)", "autumn"], ["Spring (April and May)", "spring"], ["Split or mixed (more than one peak window)", "split"]] as [string, string][]).map(([label, key]) => { const members = seasonal.filter((l) => seasonShape(l) === key).sort((a, b) => peakOf(b) - peakOf(a)); return [label, String(members.length), members[0] ? `${place(members[0])} (${usd(peakOf(members[0]))})` : "none"]; }) },
    { type: "p", text: `The "split" group is the largest, at ${shapeCount("split")} locations. These cities have high caps in more than one stretch of the year, or a peak that straddles two seasons, so a trip can cross several boundaries. Summer comes next with ${shapeCount("summer")}, then winter with ${shapeCount("winter")}. Only ${shapeCount("autumn")} peak in autumn and ${shapeCount("spring")} in spring. The [lodging rates by season guide](/blog/lodging-rates-change-by-season) explains how GSA sets these cycles.` },
    { type: "h2", text: "How many cities have the same rate all year?" },
    { type: "p", text: `${flatLocs.length} locations, or ${pct((flatLocs.length / LOCATIONS.length) * 100)}, hold one lodging cap in every month. The highest flat caps are ${flatSorted.slice(0, 4).map((l) => `${link(l)} (${usd(peakOf(l))})`).join(", ")}. Big-city listings are not always flat: ${link(sf, "San Francisco")} runs from ${usd(lowOf(sf))} to ${usd(peakOf(sf))} depending on the month. Always check the month before you budget.` },
    { type: "h2", text: "Which months are most expensive across the country?" },
    { type: "table", caption: "How many seasonal locations are at their highest cap in each month, and their average cap, FY2027", headers: ["Month", "Locations at their peak cap", "Average cap across seasonal locations"], rows: MONTH_NAMES.map((m, i) => [m, String(seasonal.filter((l) => l.lodging[i] === peakOf(l)).length), usd(seasonal.reduce((sum, l) => sum + l.lodging[i], 0) / seasonal.length)]) },
    { type: "p", text: `The busiest month for peak caps is ${MONTH_NAMES[monthPeakCounts.indexOf(Math.max(...monthPeakCounts))]}, when ${Math.max(...monthPeakCounts)} of the ${seasonal.length} seasonal locations are at their highest cap. The quietest is ${MONTH_NAMES[monthPeakCounts.indexOf(Math.min(...monthPeakCounts))]}, with ${Math.min(...monthPeakCounts)}. A traveller booking a national roadshow can use this to see which months push the budget up across many cities at once, rather than one resort at a time.` },
    { type: "p", text: `Keep in mind that the average column mixes cheap and dear places, so it moves less than any single resort does. Use it to compare months, not to price a trip. For a real trip, open the city page, which shows all 12 months and the change from FY${PREVIOUS_FISCAL_YEAR}.` },
    { type: "h2", text: "A worked example: a trip that crosses a boundary" },
    { type: "p", text: `Take ${place(widest)}. A traveller leaves on ${bx.start} and returns on ${bx.end}, crossing from ${bx.from} into ${bx.to}. The calculator bills each night at the cap for that night's month.` },
    { type: "table", caption: `Night-by-night lodging for a trip to ${place(widest)} crossing from ${bx.from} to ${bx.to}`, headers: ["Night of", "Lodging cap"], rows: bx.r.lines.filter((x) => x.lodging > 0).map((x) => [x.date, usd(x.lodging)]) },
    { type: "p", text: `Lodging comes to ${usd(bx.r.lodgingTotal)} across ${bx.r.nights} nights. M&IE adds ${usd(bx.r.mieTotal)} using the [75 percent rule for the first and last day](/blog/gsa-per-diem-first-and-last-day-75-percent-rule), so the trip total is ${usd(bx.r.total)}. If the traveller had applied the higher cap to every night the claim would be wrong, and if they had used the lower cap on every night they would have been underpaid.` },
    { type: "h2", text: "Common mistakes with seasonal rates" },
    { type: "ul", items: [
      `Using the date of the booking instead of the date of each night. The cap follows the night.`,
      `Quoting the city's headline rate without the month. A search result that says "$${peakOf(widest)}" for ${widest.city} hides a ${usd(lowOf(widest))} month.`,
      `Forgetting the fiscal year. A November 2026 night uses FY${FISCAL_YEAR} while a September 2026 night uses FY${PREVIOUS_FISCAL_YEAR}. See [what changed in FY2027](/blog/gsa-per-diem-rates-fy2027-what-changed).`,
      `Treating the cap as the hotel price. Per diem is a ceiling for reimbursement. Your room may cost more or less. The [per diem versus actual expense guide](/blog/per-diem-vs-actual-expense-reimbursement) explains the difference.`,
      `Applying a high-cost cap to a neighbouring town. A county not named in the listing uses the standard rate.`,
    ] },
    { type: "h2", text: "How to plan around the calendar" },
    { type: "p", text: `If the date is flexible, the table above tells you what a move of one month is worth. For a three-night stay in ${widest.city}, moving from the peak to the low month cuts the lodging cap by ${usd((peakOf(widest) - lowOf(widest)) * 3)}. That is the reimbursement ceiling, not necessarily the hotel bill, but it frames what a company will pay. If the date is fixed, check the month on the city page, then run the trip through the [calculator](/calculators/per-diem-calculator). The [highest per diem cities](/blog/highest-per-diem-cities-fy2027) guide shows which places carry the biggest peaks, and [per diem by state](/blog/per-diem-rates-by-state-fy2027) shows where they cluster.` },
    { type: "faq", items: [
      { q: "Does per diem change by month?", a: `For ${seasonal.length} of the ${LOCATIONS.length} separately listed locations, yes. The other ${flatLocs.length} have one cap all year, and everywhere not listed uses the flat ${usd(STANDARD_LODGING)} standard rate.` },
      { q: "What per diem applies if my trip spans two months?", a: `Each night uses the cap for the month it falls in. A trip that spans a boundary uses both caps, and M&IE stays the same because it does not vary by month.` },
      { q: "Which city has the biggest seasonal difference?", a: `${place(widest)}, with a gap of ${usd(peakOf(widest) - lowOf(widest))} a night between its highest and lowest month in FY${FISCAL_YEAR}.` },
      { q: "Is the per diem the same for the whole fiscal year?", a: `No. Rates are set for one fiscal year at a time, from 1 October to 30 September, and a city's cap can also vary by month inside that year.` },
    ] },
    { type: "p", text: `Check the month for your own destination on the [per diem rates by city](/per-diem) pages, or price the whole trip in the [per diem calculator](/calculators/per-diem-calculator).` },
  ],
};

export const DATA_PILLAR_POSTS: Post[] = [changedPost, highestPost, stateGuide, seasonalPost];
