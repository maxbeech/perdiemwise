import {
  FISCAL_YEAR,
  LOCATIONS,
  PREVIOUS_FISCAL_YEAR,
  PREVIOUS_STANDARD_LODGING,
  STANDARD_LODGING,
  STANDARD_MIE,
  firstLastForMie,
  previousLocation,
  type GsaLocation,
} from "./gsa";
import { calculateTrip } from "./perdiem";

// Derived facts about a GSA location, computed from the two official GSA datasets
// (FY2026 and FY2027). Nothing here is typed in by hand: every figure on a city
// or state page that comes from this module is recalculated from the data, so
// each page says something specific about its own destination.

export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function peakOf(l: GsaLocation): number {
  return Math.max(...l.lodging);
}
export function lowOf(l: GsaLocation): number {
  return Math.min(...l.lodging);
}
/** Lodging label for the city index: the single monthly cap, or the year's low–high range (e.g. "$144–$221"). */
export function lodgingRangeLabel(l: GsaLocation): string {
  const lo = lowOf(l);
  const hi = peakOf(l);
  return lo === hi ? `$${lo}` : `$${lo}–$${hi}`;
}
/** Day-weighted average nightly lodging cap across the fiscal year. */
export function averageNightly(l: GsaLocation): number {
  const total = l.lodging.reduce((s, v, i) => s + v * DAYS_IN_MONTH[i], 0);
  return total / DAYS_IN_MONTH.reduce((a, b) => a + b, 0);
}

export type SeasonShape = "flat" | "summer" | "winter" | "autumn" | "spring" | "split";

/** Where in the calendar the lodging cap peaks. */
export function seasonShape(l: GsaLocation): SeasonShape {
  const peak = peakOf(l);
  if (peak === lowOf(l)) return "flat";
  const peakIdx = l.lodging.map((v, i) => (v === peak ? i : -1)).filter((i) => i >= 0);
  const inSet = (set: number[]) => peakIdx.every((i) => set.includes(i));
  if (inSet([5, 6, 7])) return "summer";
  if (inSet([11, 0, 1, 2])) return "winter";
  if (inSet([8, 9, 10])) return "autumn";
  if (inSet([3, 4])) return "spring";
  return "split";
}

export function monthsAt(l: GsaLocation, rate: number): string[] {
  return MONTH_NAMES.filter((_, i) => l.lodging[i] === rate);
}

/** Collapses a month list into readable ranges, e.g. ["June","July","August"] becomes "June to August". */
export function describeMonths(months: string[]): string {
  if (months.length === 0) return "";
  if (months.length === 12) return "every month";
  const idx = months.map((m) => MONTH_NAMES.indexOf(m)).sort((a, b) => a - b);
  const runs: number[][] = [];
  for (const i of idx) {
    const run = runs[runs.length - 1];
    if (run && i === run[run.length - 1] + 1) run.push(i);
    else runs.push([i]);
  }
  // A run that ends in December and one that starts in January are one winter run.
  if (runs.length > 1 && runs[0][0] === 0 && runs[runs.length - 1].at(-1) === 11) {
    const last = runs.pop()!;
    runs[0] = [...last, ...runs[0]];
  }
  return runs
    .map((r) => (r.length === 1 ? MONTH_NAMES[r[0]] : r.length === 2 ? `${MONTH_NAMES[r[0]]} and ${MONTH_NAMES[r[1]]}` : `${MONTH_NAMES[r[0]]} to ${MONTH_NAMES[r[r.length - 1]]}`))
    .join(" and ");
}

export interface RankInfo {
  /** 1 = highest peak lodging cap of all listed GSA locations. */
  national: number;
  nationalOf: number;
  /** Rank within the state's listed locations. */
  inState: number;
  inStateOf: number;
  /** Share of listed locations with a strictly lower peak cap, 0 to 100. */
  percentile: number;
}

function sortedByPeak(list: GsaLocation[]): GsaLocation[] {
  return [...list].sort((a, b) => peakOf(b) - peakOf(a) || a.slug.localeCompare(b.slug));
}

export function rankOf(l: GsaLocation): RankInfo {
  const all = sortedByPeak(LOCATIONS);
  const inState = sortedByPeak(LOCATIONS.filter((x) => x.state === l.state));
  const lower = LOCATIONS.filter((x) => peakOf(x) < peakOf(l)).length;
  return {
    national: all.findIndex((x) => x.slug === l.slug) + 1,
    nationalOf: all.length,
    inState: inState.findIndex((x) => x.slug === l.slug) + 1,
    inStateOf: inState.length,
    percentile: Math.round((lower / LOCATIONS.length) * 100),
  };
}

export interface YearChange {
  previous: GsaLocation | null;
  /** Change in the peak lodging cap, FY2027 minus FY2026 (null if not listed in FY2026). */
  peakChange: number | null;
  lowChange: number | null;
  mieChange: number | null;
  /** Change as a percentage of the FY2026 peak cap. */
  peakChangePct: number | null;
  direction: "up" | "down" | "same" | "new";
  monthly: { month: string; prev: number | null; curr: number; change: number | null }[];
}

export function yearChange(l: GsaLocation): YearChange {
  const prev = previousLocation(l.slug);
  const monthly = l.lodging.map((curr, i) => ({
    month: MONTH_NAMES[i],
    prev: prev ? prev.lodging[i] : null,
    curr,
    change: prev ? curr - prev.lodging[i] : null,
  }));
  if (!prev) return { previous: null, peakChange: null, lowChange: null, mieChange: null, peakChangePct: null, direction: "new", monthly };
  const peakChange = peakOf(l) - peakOf(prev);
  return {
    previous: prev,
    peakChange,
    lowChange: lowOf(l) - lowOf(prev),
    mieChange: l.mie - prev.mie,
    peakChangePct: Math.round((peakChange / peakOf(prev)) * 1000) / 10,
    direction: peakChange > 0 ? "up" : peakChange < 0 ? "down" : "same",
    monthly,
  };
}

/** Locations in other states with the closest peak lodging cap: honest "comparable" links. */
export function comparableLocations(l: GsaLocation, limit = 5): GsaLocation[] {
  return LOCATIONS.filter((x) => x.slug !== l.slug && x.state !== l.state)
    .sort((a, b) => Math.abs(peakOf(a) - peakOf(l)) - Math.abs(peakOf(b) - peakOf(l)) || peakOf(b) - peakOf(a) || a.slug.localeCompare(b.slug))
    .slice(0, limit);
}

export interface TripExample {
  label: string;
  month: string;
  lodgingRate: number;
  nights: number;
  lodgingTotal: number;
  mieTotal: number;
  total: number;
}

/** Fiscal-year date (2026-10 to 2027-09) in a given calendar month, for the engine. */
function fiscalDate(monthIdx: number, day: number): string {
  const year = monthIdx >= 9 ? 2026 : 2027;
  return `${year}-${String(monthIdx + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** A four-day, three-night trip priced by the real engine in a given month. */
export function tripExample(l: GsaLocation, monthIdx: number, label: string): TripExample {
  // Start on the 6th and return on the 9th: three nights, all inside the month.
  const r = calculateTrip({ locationSlug: l.slug, startDate: fiscalDate(monthIdx, 6), endDate: fiscalDate(monthIdx, 9) });
  return {
    label,
    month: MONTH_NAMES[monthIdx],
    lodgingRate: l.lodging[monthIdx],
    nights: r.nights,
    lodgingTotal: r.lodgingTotal,
    mieTotal: r.mieTotal,
    total: r.total,
  };
}

export function tripExamples(l: GsaLocation): TripExample[] {
  const peakIdx = l.lodging.indexOf(peakOf(l));
  const lowIdx = l.lodging.indexOf(lowOf(l));
  if (peakIdx === lowIdx || peakOf(l) === lowOf(l)) return [tripExample(l, peakIdx, "Any month")];
  return [tripExample(l, lowIdx, "Cheapest month"), tripExample(l, peakIdx, "Dearest month")];
}

export function standardTripTotal(): number {
  return calculateTrip({ locationSlug: null, startDate: "2027-03-06", endDate: "2027-03-09" }).total;
}

export interface StateSummary {
  count: number;
  highest: GsaLocation | null;
  lowest: GsaLocation | null;
  averagePeak: number | null;
  risers: number;
  fallers: number;
  unchanged: number;
  biggestRise: { loc: GsaLocation; change: number } | null;
  biggestFall: { loc: GsaLocation; change: number } | null;
  seasonal: number;
}

export function summariseState(code: string): StateSummary {
  const list = LOCATIONS.filter((l) => l.state === code);
  if (list.length === 0) {
    return { count: 0, highest: null, lowest: null, averagePeak: null, risers: 0, fallers: 0, unchanged: 0, biggestRise: null, biggestFall: null, seasonal: 0 };
  }
  const byPeak = sortedByPeak(list);
  let risers = 0, fallers = 0, unchanged = 0;
  let biggestRise: StateSummary["biggestRise"] = null;
  let biggestFall: StateSummary["biggestFall"] = null;
  for (const l of list) {
    const c = yearChange(l);
    if (c.peakChange === null) continue;
    if (c.peakChange > 0) risers++;
    else if (c.peakChange < 0) fallers++;
    else unchanged++;
    if (c.peakChange > 0 && (!biggestRise || c.peakChange > biggestRise.change)) biggestRise = { loc: l, change: c.peakChange };
    if (c.peakChange < 0 && (!biggestFall || c.peakChange < biggestFall.change)) biggestFall = { loc: l, change: c.peakChange };
  }
  return {
    count: list.length,
    highest: byPeak[0],
    lowest: byPeak[byPeak.length - 1],
    averagePeak: Math.round(list.reduce((s, l) => s + peakOf(l), 0) / list.length),
    risers,
    fallers,
    unchanged,
    biggestRise,
    biggestFall,
    seasonal: list.filter((l) => peakOf(l) !== lowOf(l)).length,
  };
}

/** Whole-dataset facts used by the hub pages and the data-study guides. */
export function nationalFacts() {
  const changes = LOCATIONS.map((l) => ({ loc: l, c: yearChange(l) })).filter((x) => x.c.peakChange !== null);
  const risers = changes.filter((x) => (x.c.peakChange as number) > 0).length;
  const fallers = changes.filter((x) => (x.c.peakChange as number) < 0).length;
  return {
    fiscalYear: FISCAL_YEAR,
    previousFiscalYear: PREVIOUS_FISCAL_YEAR,
    locations: LOCATIONS.length,
    risers,
    fallers,
    unchanged: changes.length - risers - fallers,
    standardLodging: STANDARD_LODGING,
    previousStandardLodging: PREVIOUS_STANDARD_LODGING,
    standardMie: STANDARD_MIE,
    standardFirstLast: firstLastForMie(STANDARD_MIE),
  };
}
