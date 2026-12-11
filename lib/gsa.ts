import ratesFy2026 from "./gsa-rates.json";
import ratesFy2027 from "./gsa-rates-fy2027.json";

// Typed accessors over the real GSA CONUS per diem datasets (lib/gsa-rates.json is
// FY2026, lib/gsa-rates-fy2027.json is FY2027 — see /methodology for provenance).
// The current fiscal year (FY2027, 1 Oct 2026 to 30 Sep 2027) drives every page;
// FY2026 is kept so a trip dated before 1 October 2026 is still priced at the
// rates that applied on those nights. This module is the single source of truth
// for rate lookups across the site and the calculator.

export interface MieTier {
  total: number;
  breakfast: number;
  lunch: number;
  dinner: number;
  incidental: number;
  firstLast: number; // 75% of total, per the GSA first/last travel-day rule
}

export interface GsaLocation {
  slug: string;
  city: string;
  state: string; // 2-letter code
  county: string | null;
  lodging: number[]; // 12 monthly caps, index 0 = January … 11 = December
  mie: number; // M&IE tier total for this location
}

interface RateSet {
  fiscalYear: number;
  fiscalYearLabel: string;
  source: string;
  sourceUrl: string;
  apiSource: string;
  fetched: string;
  standardLodging: number;
  standardMie: number;
  mieBreakdown: MieTier[];
  locations: GsaLocation[];
}

const FY2026 = ratesFy2026 as RateSet;
const FY2027 = ratesFy2027 as RateSet;
const CURRENT = FY2027;

export const FISCAL_YEAR: number = CURRENT.fiscalYear;
export const FISCAL_YEAR_LABEL: string = CURRENT.fiscalYearLabel;
export const GSA_SOURCE = {
  name: CURRENT.source,
  url: CURRENT.sourceUrl,
  api: CURRENT.apiSource,
  fetched: CURRENT.fetched,
};

export const STANDARD_LODGING: number = CURRENT.standardLodging;
export const STANDARD_MIE: number = CURRENT.standardMie;
export const MIE_BREAKDOWN: MieTier[] = CURRENT.mieBreakdown;
export const LOCATIONS: GsaLocation[] = CURRENT.locations;

/** The fiscal year before the current one, kept for year-on-year comparison and for trips dated before 1 October 2026. */
export const PREVIOUS_FISCAL_YEAR: number = FY2026.fiscalYear;
export const PREVIOUS_STANDARD_LODGING: number = FY2026.standardLodging;
export const PREVIOUS_STANDARD_MIE: number = FY2026.standardMie;
export const PREVIOUS_LOCATIONS: GsaLocation[] = FY2026.locations;

const BY_SLUG = new Map(LOCATIONS.map((l) => [l.slug, l]));
const PREV_BY_SLUG = new Map(PREVIOUS_LOCATIONS.map((l) => [l.slug, l]));

/** GSA renamed one listing between fiscal years; map current slug to the FY2026 slug. */
const FY2026_SLUG_ALIASES: Record<string, string> = {
  "oakbrook-terrace-il": "oak-brook-terrace-il",
};
/** And the reverse: an FY2026 slug that still has a live page but is now listed under another slug. */
const CURRENT_SLUG_FOR_LEGACY: Record<string, string> = {
  "oak-brook-terrace-il": "oakbrook-terrace-il",
};

export function getLocation(slug: string): GsaLocation | null {
  return BY_SLUG.get(slug) ?? null;
}

/** FY2026 listings that GSA no longer lists separately for FY2027 (their pages stay live, marked as such). */
export const LEGACY_LOCATIONS: GsaLocation[] = PREVIOUS_LOCATIONS.filter(
  (l) => !BY_SLUG.has(l.slug) && !CURRENT_SLUG_FOR_LEGACY[l.slug],
);
const LEGACY_BY_SLUG = new Map(LEGACY_LOCATIONS.map((l) => [l.slug, l]));

/** Slugs whose pages stay live although GSA no longer lists them under that slug for FY2027. */
export const LEGACY_SLUGS: string[] = [...LEGACY_LOCATIONS.map((l) => l.slug), ...Object.keys(CURRENT_SLUG_FOR_LEGACY)];

/** A location that existed in FY2026 but is gone from FY2027 (null for current or unknown slugs). */
export function getLegacyLocation(slug: string): GsaLocation | null {
  return LEGACY_BY_SLUG.get(slug) ?? null;
}

/** An old slug that GSA renamed: returns the FY2027 listing that replaced it. */
export function renamedTo(slug: string): GsaLocation | null {
  const to = CURRENT_SLUG_FOR_LEGACY[slug];
  return to ? getLocation(to) : null;
}

/** The FY2026 rate for a current location (null if GSA did not list it in FY2026). */
export function previousLocation(slug: string): GsaLocation | null {
  return PREV_BY_SLUG.get(FY2026_SLUG_ALIASES[slug] ?? slug) ?? null;
}

/** US federal fiscal year (1 Oct to 30 Sep) a calendar date falls in. */
export function fiscalYearOfDate(date: Date): number {
  return date.getUTCMonth() >= 9 ? date.getUTCFullYear() + 1 : date.getUTCFullYear();
}

/**
 * The listing in force for a fiscal year. Dates before FY2026 use FY2026 and
 * dates after FY2027 use FY2027, the closest published data; null means the
 * standard CONUS rate applied (or applies) there.
 */
export function getLocationForFiscalYear(slug: string, fiscalYear: number): GsaLocation | null {
  if (fiscalYear <= FY2026.fiscalYear) {
    return PREV_BY_SLUG.get(FY2026_SLUG_ALIASES[slug] ?? slug) ?? null;
  }
  return BY_SLUG.get(slug) ?? renamedTo(slug);
}

export function standardRateForFiscalYear(fiscalYear: number): { lodging: number; mie: number } {
  const set = fiscalYear <= FY2026.fiscalYear ? FY2026 : FY2027;
  return { lodging: set.standardLodging, mie: set.standardMie };
}

/** The M&IE tier for a given total (every GSA location maps to one of five tiers). */
export function tierForMie(mieTotal: number): MieTier {
  const tier = MIE_BREAKDOWN.find((t) => t.total === mieTotal);
  if (tier) return tier;
  // Fallback for any non-standard total: derive a proportional breakdown.
  return {
    total: mieTotal,
    breakfast: Math.round(mieTotal * 0.23),
    lunch: Math.round(mieTotal * 0.28),
    dinner: Math.round(mieTotal * 0.41),
    incidental: 5,
    firstLast: Math.round(mieTotal * 0.75 * 4) / 4,
  };
}

/** The first/last-day (75%) M&IE amount for a given M&IE total. */
export function firstLastForMie(mieTotal: number): number {
  return tierForMie(mieTotal).firstLast;
}

export interface ProvidedMeals {
  breakfast?: boolean;
  lunch?: boolean;
  dinner?: boolean;
}

/** Dollar value of the meals provided to a traveller for one day at a tier. */
export function mealDeduction(tier: MieTier, provided: ProvidedMeals): number {
  let d = 0;
  if (provided.breakfast) d += tier.breakfast;
  if (provided.lunch) d += tier.lunch;
  if (provided.dinner) d += tier.dinner;
  return d;
}

/**
 * M&IE payable for one day after deducting any provided meals. Per GSA rules,
 * a provided meal is deducted from the day's M&IE; the incidental portion is
 * always retained, so the result never drops below it.
 */
export function mieAfterMeals(baseMie: number, tier: MieTier, provided: ProvidedMeals): number {
  const after = baseMie - mealDeduction(tier, provided);
  return Math.max(tier.incidental, Math.round(after * 100) / 100);
}

/** The standard CONUS location used whenever a destination is not separately listed. */
export const STANDARD_LOCATION = {
  city: "Standard CONUS rate",
  state: "US",
  lodging: STANDARD_LODGING,
  mie: STANDARD_MIE,
};
