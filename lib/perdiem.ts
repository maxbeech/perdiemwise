import {
  STANDARD_MIE,
  firstLastForMie,
  fiscalYearOfDate,
  getLegacyLocation,
  getLocation,
  getLocationForFiscalYear,
  mieAfterMeals,
  renamedTo,
  standardRateForFiscalYear,
  tierForMie,
  type GsaLocation,
  type ProvidedMeals,
} from "./gsa";
import { TripInputError } from "./trip-input-error";

// Longest trip priced. Anything longer is a date-entry slip, and working through
// centuries of days would freeze the page.
export const MAX_TRIP_DAYS = 366;

// PerDiemWise per-diem engine — computes a federal-travel per diem the way the
// GSA rules require:
//   • M&IE is paid at 75% on the first and last calendar day of travel and at
//     100% on each full day in between (FTR §301-11.101, GSA M&IE table).
//   • Lodging is paid per night (one night per overnight stay), capped at that
//     location's nightly lodging rate for the month the night falls in.
//   • A location not separately listed by GSA uses the standard CONUS rate.
//   • Each night is priced at the rates of the federal fiscal year it falls in
//     (FY2026 to 30 Sep 2026, FY2027 from 1 Oct 2026), so a trip that crosses
//     1 October is billed correctly on both sides.
// All numbers come from lib/gsa-rates.json (FY2026) and lib/gsa-rates-fy2027.json
// (real GSA data); nothing here is fabricated. See /methodology.

export type DayType = "first" | "full" | "last" | "single";

export interface DayLine {
  date: string; // YYYY-MM-DD
  type: DayType;
  lodging: number; // nightly lodging for the night beginning this day (0 on the last/departure day)
  mie: number; // M&IE allowed for this day
}

export interface ResolvedLocation {
  city: string;
  state: string;
  county: string | null;
  mie: number;
  isStandard: boolean;
}

export interface TripResult {
  location: ResolvedLocation;
  days: number;
  nights: number;
  lines: DayLine[];
  lodgingTotal: number;
  mieTotal: number;
  mealsDeducted: number; // total M&IE removed because meals were provided
  total: number;
}

const MS_PER_DAY = 86_400_000;

/** Parse a YYYY-MM-DD date as a UTC calendar day (no timezone drift). */
export function parseDay(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
}

function fmt(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Whole calendar days from start..end inclusive (end >= start). */
export function dayCount(start: string, end: string): number {
  const a = parseDay(start).getTime();
  const b = parseDay(end).getTime();
  return Math.floor((b - a) / MS_PER_DAY) + 1;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Resolve a location slug (or null) to its rates, falling back to standard CONUS. */
export function resolveLocation(slug: string | null): {
  resolved: ResolvedLocation;
  raw: GsaLocation | null;
} {
  const raw = slug ? (getLocation(slug) ?? renamedTo(slug) ?? getLegacyLocation(slug)) : null;
  if (!raw) {
    return {
      resolved: {
        city: "Standard CONUS rate",
        state: "US",
        county: null,
        mie: STANDARD_MIE,
        isStandard: true,
      },
      raw: null,
    };
  }
  return {
    resolved: {
      city: raw.city,
      state: raw.state,
      county: raw.county,
      mie: raw.mie,
      isStandard: false,
    },
    raw,
  };
}

/**
 * Nightly lodging cap for a given date at a location (or standard CONUS), taken
 * from the fiscal year that date falls in. `raw` supplies the slug; a location
 * GSA did not list in that fiscal year is billed at that year's standard rate.
 */
export function lodgingForNight(raw: GsaLocation | null, date: Date): number {
  const fy = fiscalYearOfDate(date);
  const standard = standardRateForFiscalYear(fy).lodging;
  if (!raw) return standard;
  const listed = getLocationForFiscalYear(raw.slug, fy);
  if (!listed) return standard;
  return listed.lodging[date.getUTCMonth()] ?? standard;
}

export interface TripInput {
  locationSlug: string | null;
  startDate: string;
  endDate: string;
  providedMeals?: ProvidedMeals;
}

export { TripInputError };

// A date input reports years such as 0002 while somebody is still typing one.
const EARLIEST_YEAR = 2000;

/**
 * Compute a full per-diem trip. Throws if the dates are invalid so callers can
 * show an explicit error rather than a fabricated result.
 */
export function calculateTrip(input: TripInput): TripResult {
  const { locationSlug, startDate, endDate } = input;
  if (!startDate || !endDate) throw new TripInputError("Both a start and end date are required.");
  const start = parseDay(startDate);
  const end = parseDay(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()))
    throw new TripInputError("Enter valid travel dates.");
  if (Number(startDate.slice(0, 4)) < EARLIEST_YEAR || Number(endDate.slice(0, 4)) < EARLIEST_YEAR)
    throw new TripInputError("Enter valid travel dates.");
  if (end.getTime() < start.getTime())
    throw new TripInputError("The return date cannot be before the departure date.");

  const { resolved, raw } = resolveLocation(locationSlug);
  const days = dayCount(startDate, endDate);
  if (days > MAX_TRIP_DAYS) throw new TripInputError(`A trip can be up to ${MAX_TRIP_DAYS} days.`);
  const fullMie = resolved.mie;
  const firstLastMie = firstLastForMie(fullMie);
  const tier = tierForMie(fullMie);
  const provided = input.providedMeals ?? {};

  const lines: DayLine[] = [];
  let mealsDeducted = 0;

  const pushDay = (date: Date, type: DayType, lodging: number, base: number) => {
    const mie = mieAfterMeals(base, tier, provided);
    mealsDeducted += round2(base - mie);
    lines.push({ date: fmt(date), type, lodging, mie });
  };

  if (days === 1) {
    // Same-day travel (no overnight): 75% M&IE, no lodging.
    pushDay(start, "single", 0, firstLastMie);
  } else {
    for (let i = 0; i < days; i++) {
      const date = new Date(start.getTime() + i * MS_PER_DAY);
      const isFirst = i === 0;
      const isLast = i === days - 1;
      const type: DayType = isFirst ? "first" : isLast ? "last" : "full";
      // Lodging is for the night that begins on this day, so the last
      // (departure) day has no lodging.
      const lodging = isLast ? 0 : lodgingForNight(raw, date);
      pushDay(date, type, lodging, isFirst || isLast ? firstLastMie : fullMie);
    }
  }

  const lodgingTotal = round2(lines.reduce((s, l) => s + l.lodging, 0));
  const mieTotal = round2(lines.reduce((s, l) => s + l.mie, 0));
  return {
    location: resolved,
    days,
    nights: Math.max(0, days - 1),
    lines,
    lodgingTotal,
    mieTotal,
    mealsDeducted: round2(mealsDeducted),
    total: round2(lodgingTotal + mieTotal),
  };
}
