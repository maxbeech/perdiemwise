import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PerDiemCalculator from "@/components/PerDiemCalculator";
import RateTable from "@/components/RateTable";
import {
  FISCAL_YEAR,
  LEGACY_SLUGS,
  LOCATIONS,
  MIE_BREAKDOWN,
  PREVIOUS_FISCAL_YEAR,
  PREVIOUS_STANDARD_LODGING,
  STANDARD_LODGING,
  STANDARD_MIE,
  firstLastForMie,
  getLegacyLocation,
  getLocation,
  previousLocation,
  renamedTo,
  tierForMie,
  type GsaLocation,
} from "@/lib/gsa";
import { stateName, stateSlug, locationsInState } from "@/lib/states";
import {
  MONTH_NAMES,
  averageNightly,
  comparableLocations,
  describeMonths,
  lowOf,
  monthsAt,
  peakOf,
  rankOf,
  seasonShape,
  standardTripTotal,
  tripExamples,
  yearChange,
} from "@/lib/location-insights";
import { SITE } from "@/lib/site";
import { Container, Eyebrow } from "@/components/ui";

export const dynamicParams = false;
export const revalidate = 604800; // 1 week

export function generateStaticParams() {
  return [...LOCATIONS.map((l) => l.slug), ...LEGACY_SLUGS].map((city) => ({ city }));
}

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${usd(Math.abs(n))}`;
const ordinal = (n: number) => {
  const v = n % 100;
  const suffix = v >= 11 && v <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10 > 3 ? 0 : n % 10] ?? "th";
  return `${n}${suffix}`;
};

/** A listing GSA no longer carries under this slug for FY2027, shown with its last (FY2026) rates. */
function legacyFor(slug: string): GsaLocation | null {
  return getLegacyLocation(slug) ?? (renamedTo(slug) ? previousLocation(slug) : null);
}

function fit(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const loc = getLocation(city);
  if (!loc) {
    const old = legacyFor(city);
    if (!old) return {};
    const to = renamedTo(city);
    return {
      title: { absolute: `${old.city}, ${old.state} Per Diem: FY${FISCAL_YEAR} Status | PerDiemWise` },
      description: fit(to ? `GSA now lists ${old.city}, ${old.state} as ${to.city}. See the FY${PREVIOUS_FISCAL_YEAR} rates it replaced and the FY${FISCAL_YEAR} per diem for the same area.` : `GSA no longer lists ${old.city}, ${old.state} separately for FY${FISCAL_YEAR}, so the standard ${usd(STANDARD_LODGING)} lodging rate applies. See the last rates and what changed.`, 154),
      alternates: { canonical: `/per-diem/${old.slug}` },
    };
  }
  const peak = peakOf(loc);
  const low = lowOf(loc);
  const change = yearChange(loc);
  const place = `${loc.city}, ${loc.state}`;
  const title = [
    `${place} Per Diem Rates FY${FISCAL_YEAR}: ${peak === low ? usd(peak) : `${usd(low)}–${usd(peak)}`} a Night`,
    `${place} Per Diem FY${FISCAL_YEAR}: ${usd(peak)} Lodging, ${usd(loc.mie)} M&IE`,
    `${place} Per Diem Rates (FY${FISCAL_YEAR})`,
  ].find((t) => t.length <= 60) ?? `${loc.city} Per Diem (FY${FISCAL_YEAR})`;
  const moved =
    change.direction === "up" ? ` Up ${usd(change.peakChange as number)} on FY${PREVIOUS_FISCAL_YEAR}.`
    : change.direction === "down" ? ` Down ${usd(Math.abs(change.peakChange as number))} on FY${PREVIOUS_FISCAL_YEAR}.`
    : change.direction === "same" ? ` Unchanged from FY${PREVIOUS_FISCAL_YEAR}.` : "";
  const description = fit(
    `GSA per diem for ${place}: ${peak === low ? `${usd(peak)} lodging` : `${usd(low)}–${usd(peak)} lodging`}, ${usd(loc.mie)} meals a day.${moved} Month-by-month table and trip calculator.`,
    154,
  );
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/per-diem/${loc.slug}` },
  };
}

function LegacyPage({ old, slug }: { old: GsaLocation; slug: string }) {
  const to = renamedTo(slug);
  const peak = peakOf(old);
  const low = lowOf(old);
  const range = peak === low ? usd(peak) : `${usd(low)}–${usd(peak)}`;
  return (
    <Container className="py-12 sm:py-16">
      <nav className="text-sm text-muted">
        <Link href="/per-diem" className="hover:text-accent">Per diem rates</Link>
        {" · "}
        <Link href={`/states/${stateSlug(old.state)}`} className="hover:text-accent">{stateName(old.state)}</Link>
      </nav>
      <Eyebrow className="mt-4">FY{PREVIOUS_FISCAL_YEAR} listing</Eyebrow>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {old.city}, {old.state} per diem: what changed for FY{FISCAL_YEAR}
      </h1>
      <div className="mt-5 max-w-2xl rounded-xl border border-line bg-paper-2/50 p-4 text-sm leading-relaxed text-ink-soft">
        {to ? (
          <>
            GSA carries this area under the spelling <strong className="text-ink">{to.city}</strong> for FY{FISCAL_YEAR}. Use the{" "}
            <Link href={`/per-diem/${to.slug}`} className="text-accent hover:underline">{to.city}, {to.state} per diem page</Link> for the current rate
            ({usd(peakOf(to))} a night for lodging, {usd(to.mie)} for meals and incidentals). The figures below are what GSA published for FY{PREVIOUS_FISCAL_YEAR}.
          </>
        ) : (
          <>
            GSA does not list {old.city} separately for FY{FISCAL_YEAR} (1 October 2026 to 30 September 2027). Travel there is now paid at the
            standard CONUS rate of {usd(STANDARD_LODGING)} lodging and {usd(STANDARD_MIE)} meals and incidentals, against the {range} lodging
            and {usd(old.mie)} M&amp;IE it carried in FY{PREVIOUS_FISCAL_YEAR}. A trip dated before 1 October 2026 still uses the old figures, and the calculator below applies the right year to each night.
          </>
        )}
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-xl font-semibold text-ink">FY{PREVIOUS_FISCAL_YEAR} rate table</h2>
          <RateTable loc={old} />
          <p className="mt-2 text-xs text-muted">Last published rates for {old.city}{old.county ? ` (${old.county} County)` : ""}, valid for nights up to 30 September 2026.</p>
        </div>
        <div>
          <h2 className="mb-3 font-display text-xl font-semibold text-ink">Calculate a trip</h2>
          <PerDiemCalculator initialSlug={old.slug} />
        </div>
      </div>

      <section className="mt-12 max-w-2xl text-sm leading-relaxed text-ink-soft">
        <p>
          Which listing applies depends on the date of each night, not the date you claim. See the{" "}
          <Link href="/blog/gsa-per-diem-rates-fy2027-what-changed" className="text-accent hover:underline">full list of FY{FISCAL_YEAR} changes</Link>,{" "}
          the <Link href={`/states/${stateSlug(old.state)}`} className="text-accent hover:underline">{stateName(old.state)} rate table</Link> or the{" "}
          <Link href="/blog/per-diem-handbook" className="text-accent hover:underline">per diem handbook</Link> for how fiscal-year changes work.
        </p>
      </section>
    </Container>
  );
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const loc = getLocation(city);
  if (!loc) {
    const old = legacyFor(city);
    if (!old) notFound();
    return <LegacyPage old={old} slug={city} />;
  }

  const peak = peakOf(loc);
  const low = lowOf(loc);
  const seasonal = peak !== low;
  const shape = seasonShape(loc);
  const place = `${loc.city}, ${loc.state}`;
  const state = stateName(loc.state);
  const peakMonths = monthsAt(loc, peak);
  const lowMonths = monthsAt(loc, low);
  const lodgingDelta = peak - STANDARD_LODGING;
  const mieDelta = loc.mie - STANDARD_MIE;
  const change = yearChange(loc);
  const rank = rankOf(loc);
  const tier = tierForMie(loc.mie);
  const examples = tripExamples(loc);
  const standardTotal = standardTripTotal();
  const avg = averageNightly(loc);
  const siblings = locationsInState(loc.state).filter((l) => l.slug !== loc.slug);
  const comparable = comparableLocations(loc, 4);
  const prev = change.previous;

  const rankLine =
    rank.national <= 10
      ? `${place} has the ${rank.national === 1 ? "highest" : `${ordinal(rank.national)}-highest`} peak lodging cap of the ${rank.nationalOf} locations GSA lists separately.`
      : rank.percentile >= 75
        ? `${place} sits in the top quarter of the ${rank.nationalOf} separately listed GSA locations for lodging (${ordinal(rank.national)} highest).`
        : rank.percentile >= 40
          ? `${place} is a mid-table listing: ${rank.percentile}% of the ${rank.nationalOf} separately listed GSA locations have a lower peak lodging cap.`
          : `${place} is at the cheaper end of the GSA list: ${100 - rank.percentile}% of the ${rank.nationalOf} separately listed locations have an equal or higher peak lodging cap.`;

  const changeLine =
    change.direction === "new"
      ? `GSA did not list ${loc.city} separately in FY${PREVIOUS_FISCAL_YEAR}, so there is no year-on-year comparison for it.`
      : change.direction === "same"
        ? `The peak lodging cap is unchanged from FY${PREVIOUS_FISCAL_YEAR} at ${usd(peak)}${change.lowChange ? `, although the off-season floor moved by ${signed(change.lowChange as number)}` : ""}.`
        : change.direction === "up"
          ? `The peak lodging cap rose ${usd(change.peakChange as number)} (${change.peakChangePct}%) from ${usd((prev as GsaLocation).lodging.reduce((a, b) => Math.max(a, b)))} in FY${PREVIOUS_FISCAL_YEAR}.`
          : `The peak lodging cap fell ${usd(Math.abs(change.peakChange as number))} (${Math.abs(change.peakChangePct as number)}%) from ${usd((prev as GsaLocation).lodging.reduce((a, b) => Math.max(a, b)))} in FY${PREVIOUS_FISCAL_YEAR}.`;

  const seasonText: Record<string, string> = {
    flat: `Lodging holds at ${usd(peak)} a night in every month of FY${FISCAL_YEAR}, so a trip priced in October costs the same per night as one in July.`,
    summer: `GSA treats ${loc.city} as a summer destination: the cap is highest in ${describeMonths(peakMonths)} and lowest in ${describeMonths(lowMonths)}.`,
    winter: `GSA treats ${loc.city} as a cold-season destination: the cap is highest in ${describeMonths(peakMonths)} and lowest in ${describeMonths(lowMonths)}.`,
    autumn: `Demand in ${loc.city} peaks in the autumn, and so does the cap: ${describeMonths(peakMonths)} is the dearest stretch, ${describeMonths(lowMonths)} the cheapest.`,
    spring: `The cap in ${loc.city} peaks in spring, in ${describeMonths(peakMonths)}, and falls to its floor in ${describeMonths(lowMonths)}.`,
    split: `The cap does not follow one season here: it is highest in ${describeMonths(peakMonths)} and lowest in ${describeMonths(lowMonths)}.`,
  };

  const faq = [
    { q: `What is the per diem rate for ${place}?`, a: `For FY${FISCAL_YEAR} (1 October 2026 to 30 September 2027), ${loc.city} has a GSA lodging cap of ${seasonal ? `${usd(low)} to ${usd(peak)} a night depending on the month` : `${usd(peak)} a night`} and a meals and incidentals rate of ${usd(loc.mie)} a day (${usd(firstLastForMie(loc.mie))} on the first and last travel day).` },
    { q: `Did the ${loc.city} per diem change from last year?`, a: change.direction === "new" ? `${loc.city} was not listed separately in FY${PREVIOUS_FISCAL_YEAR}, so it was paid at the ${usd(PREVIOUS_STANDARD_LODGING)} standard rate then. It now has its own listing.` : change.direction === "same" ? `The peak lodging cap did not change, and the M&IE rate stays at ${usd(loc.mie)}. Trips that started before 1 October 2026 still use the FY${PREVIOUS_FISCAL_YEAR} table.` : `Yes. ${changeLine} M&IE ${change.mieChange ? `moved by ${signed(change.mieChange as number)}` : `is unchanged at ${usd(loc.mie)}`}. Trips with nights before 1 October 2026 use the FY${PREVIOUS_FISCAL_YEAR} rates for those nights.` },
    { q: `Does the ${loc.city} per diem rate change by month?`, a: seasonal ? `Yes. It runs from ${usd(low)} in ${describeMonths(lowMonths)} to ${usd(peak)} in ${describeMonths(peakMonths)}. Each night is billed at the cap for the month that night falls in, so a trip that crosses a boundary uses both figures.` : `No. ${loc.city} has one lodging cap of ${usd(peak)} for all twelve months of FY${FISCAL_YEAR}.` },
    { q: `How much is a three-night trip to ${loc.city}?`, a: `${examples.map((e) => `A three-night trip in ${e.month} comes to ${usd(e.total)} (${usd(e.lodgingTotal)} lodging, ${usd(e.mieTotal)} meals and incidentals)`).join(". ")}. The same trip at the standard rate costs ${usd(standardTotal)}.` },
    { q: `Is ${loc.city} per diem the same for the whole of ${state}?`, a: `No. Only ${siblings.length + 1} ${siblings.length ? "locations are" : "location is"} listed separately in ${state}. Everywhere else in the state uses the standard rate of ${usd(STANDARD_LODGING)} lodging and ${usd(STANDARD_MIE)} M&IE.${loc.county ? ` The ${loc.city} rate applies to ${loc.county} ${/ \/ /.test(loc.county) ? "Counties" : "County"}.` : ""}` },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Per diem rates", item: `${SITE.url}/per-diem` },
          { "@type": "ListItem", position: 2, name: state, item: `${SITE.url}/states/${stateSlug(loc.state)}` },
          { "@type": "ListItem", position: 3, name: place, item: `${SITE.url}/per-diem/${loc.slug}` },
        ],
      },
    ],
  };

  const stat = (label: string, value: string, note?: string) => (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="font-mono text-[11px] uppercase tracking-wide text-muted">{label}</p>
      <p className="tnum mt-1 font-display text-2xl font-semibold text-ink">{value}</p>
      {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
    </div>
  );

  return (
    <Container className="py-12 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="text-sm text-muted">
        <Link href="/per-diem" className="hover:text-accent">Per diem rates</Link>
        {" · "}
        <Link href={`/states/${stateSlug(loc.state)}`} className="hover:text-accent">{state}</Link>
      </nav>

      <Eyebrow className="mt-4">Per diem rates · FY{FISCAL_YEAR}</Eyebrow>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {place} per diem rates
      </h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        Official FY{FISCAL_YEAR} GSA per diem for {loc.city}{loc.county ? ` (${loc.county} ${/ \/ /.test(loc.county) ? "Counties" : "County"})` : ""}, {state}, valid from 1 October 2026 to 30 September 2027.
        Lodging is capped at {seasonal ? `${usd(low)} to ${usd(peak)} a night depending on the month` : `${usd(peak)} a night`}, and
        meals &amp; incidentals are {usd(loc.mie)} a day ({usd(firstLastForMie(loc.mie))} on your first and last travel day). {changeLine}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stat("Peak lodging", usd(peak), seasonal ? `${usd(low)} at the low point` : "Flat all year")}
        {stat("Meals & incidentals", usd(loc.mie), `${usd(firstLastForMie(loc.mie))} on travel days`)}
        {stat(`Change on FY${PREVIOUS_FISCAL_YEAR}`, change.peakChange === null ? "New listing" : change.peakChange === 0 ? "No change" : signed(change.peakChange), change.peakChangePct !== null && change.peakChange !== 0 ? `${change.peakChangePct > 0 ? "+" : "−"}${Math.abs(change.peakChangePct)}% on the peak cap` : "Peak lodging cap")}
        {stat("Lodging rank", `${ordinal(rank.national)} of ${rank.nationalOf}`, rank.inStateOf > 1 ? `${ordinal(rank.inState)} of ${rank.inStateOf} in ${state}` : `Only listing in ${state}`)}
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-xl font-semibold text-ink">{loc.city} rate table</h2>
          <RateTable loc={loc} />
          {seasonal && <p className="mt-2 text-xs text-muted">Lodging changes by month here. The calculator uses the right rate for each night of your trip.</p>}
        </div>
        <div>
          <h2 className="mb-3 font-display text-xl font-semibold text-ink">Calculate a trip to {loc.city}</h2>
          <PerDiemCalculator initialSlug={loc.slug} />
        </div>
      </div>

      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-xl font-semibold text-ink">What a trip to {loc.city} costs under FY{FISCAL_YEAR} rates</h2>
        <p className="mt-3 leading-relaxed text-ink-soft">
          Here is a three-night trip (four calendar days, with M&amp;IE at 75% on the first and last day) priced by the same engine as the calculator.
          {examples.length > 1
            ? ` The gap between the cheapest and dearest month is ${usd(examples[1].total - examples[0].total)} for the trip.`
            : ""}{" "}
          At the standard rate of {usd(STANDARD_LODGING)} lodging and {usd(STANDARD_MIE)} M&amp;IE the same trip costs {usd(standardTotal)}.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-paper-2/50 text-left text-muted">
              <tr>
                {["Scenario", "Lodging a night", "Lodging, 3 nights", "M&IE, 4 days", "Trip total"].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {examples.map((e) => (
                <tr key={e.label} className="border-t border-line">
                  <td className="px-4 py-2 text-ink">{e.label} ({e.month})</td>
                  <td className="tnum px-4 py-2 text-ink-soft">{usd(e.lodgingRate)}</td>
                  <td className="tnum px-4 py-2 text-ink-soft">{usd(e.lodgingTotal)}</td>
                  <td className="tnum px-4 py-2 text-ink-soft">{usd(e.mieTotal)}</td>
                  <td className="tnum px-4 py-2 font-medium text-ink">{usd(e.total)}</td>
                </tr>
              ))}
              <tr className="border-t border-line bg-paper-2/40">
                <td className="px-4 py-2 text-muted">Standard CONUS rate</td>
                <td className="tnum px-4 py-2 text-muted">{usd(STANDARD_LODGING)}</td>
                <td className="tnum px-4 py-2 text-muted">{usd(STANDARD_LODGING * 3)}</td>
                <td className="tnum px-4 py-2 text-muted">{usd(standardTotal - STANDARD_LODGING * 3)}</td>
                <td className="tnum px-4 py-2 text-muted">{usd(standardTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          {lodgingDelta === 0
            ? `${loc.city}'s peak lodging cap matches the standard rate, so the difference from an unlisted destination comes only from M&IE.`
            : `At its peak, ${loc.city}'s lodging cap is ${usd(Math.abs(lodgingDelta))} a night ${lodgingDelta > 0 ? "above" : "below"} the standard rate, which adds ${signed(lodgingDelta * 3)} to a three-night trip.`}
          {" "}Weighted by days in each month, the cap averages {usd(Math.round(avg * 100) / 100)} a night across the fiscal year.
        </p>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-xl font-semibold text-ink">{loc.city} lodging, FY{FISCAL_YEAR} against FY{PREVIOUS_FISCAL_YEAR}</h2>
        <p className="mt-3 leading-relaxed text-ink-soft">
          {changeLine} {seasonText[shape]}
          {prev && change.direction !== "same" && change.lowChange !== null && change.lowChange !== change.peakChange
            ? ` The off-season floor moved ${change.lowChange === 0 ? "not at all" : `by ${signed(change.lowChange)}`}, so ${Math.abs(change.lowChange) < Math.abs(change.peakChange as number) ? "the season gap has widened" : "the season gap has narrowed"}.`
            : ""}
        </p>
        {prev ? (
          <div className="mt-4 overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm">
              <caption className="sr-only">{loc.city} monthly lodging caps, FY{PREVIOUS_FISCAL_YEAR} and FY{FISCAL_YEAR}</caption>
              <thead className="bg-paper-2/50 text-left text-muted">
                <tr>
                  <th className="px-4 py-2 font-medium">Month</th>
                  <th className="px-4 py-2 font-medium">FY{PREVIOUS_FISCAL_YEAR}</th>
                  <th className="px-4 py-2 font-medium">FY{FISCAL_YEAR}</th>
                  <th className="px-4 py-2 font-medium">Change</th>
                </tr>
              </thead>
              <tbody>
                {change.monthly.map((m) => (
                  <tr key={m.month} className="border-t border-line">
                    <td className="px-4 py-1.5 text-ink">{m.month}</td>
                    <td className="tnum px-4 py-1.5 text-ink-soft">{m.prev === null ? "n/a" : usd(m.prev)}</td>
                    <td className="tnum px-4 py-1.5 text-ink-soft">{usd(m.curr)}</td>
                    <td className={`tnum px-4 py-1.5 ${m.change && m.change > 0 ? "text-ink" : "text-muted"}`}>{m.change === null ? "n/a" : m.change === 0 ? "none" : signed(m.change)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <p className="mt-3 text-sm text-ink-soft">
          Each night is billed at the rate of the fiscal year it falls in, so a trip that straddles 1 October uses the {MONTH_NAMES[8]} figure from FY{PREVIOUS_FISCAL_YEAR} and the {MONTH_NAMES[9]} figure from FY{FISCAL_YEAR}.
          See <Link href="/blog/gsa-per-diem-rates-fy2027-what-changed" className="text-accent hover:underline">every FY{FISCAL_YEAR} change in one table</Link>.
        </p>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-xl font-semibold text-ink">How {loc.city} compares</h2>
        <p className="mt-3 leading-relaxed text-ink-soft">
          {rankLine}{" "}
          {rank.inStateOf > 1 ? `Within ${state} it is ${rank.inState === 1 ? "the most expensive listing" : rank.inState === rank.inStateOf ? "the cheapest listing" : `${ordinal(rank.inState)} of ${rank.inStateOf}`} on peak lodging. ` : `It is the only separately listed location in ${state}, so every other ${state} destination uses the standard rate. `}
          {mieDelta === 0 ? `Its ${usd(loc.mie)} M&IE rate is the same as the standard rate.` : `Its ${usd(loc.mie)} M&IE rate is ${usd(Math.abs(mieDelta))} ${mieDelta > 0 ? "above" : "below"} the standard ${usd(STANDARD_MIE)}.`}
        </p>
        {comparable.length > 0 && (
          <p className="mt-3 text-sm text-ink-soft">
            Destinations in other states with a similar peak cap:{" "}
            {comparable.map((l, i) => (
              <span key={l.slug}>
                <Link href={`/per-diem/${l.slug}`} className="text-accent hover:underline">{l.city}, {l.state}</Link> ({usd(peakOf(l))}){i < comparable.length - 1 ? ", " : "."}
              </span>
            ))}
          </p>
        )}
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-xl font-semibold text-ink">What the {usd(loc.mie)} M&amp;IE rate is made of</h2>
        <p className="mt-3 leading-relaxed text-ink-soft">
          GSA splits the {usd(loc.mie)} daily rate for {loc.city} into set amounts. If a hotel, conference or client provides a meal, the matching amount comes off that day&apos;s claim,
          while the {usd(tier.incidental)} for incidentals always stays. Full details are in the{" "}
          <Link href="/blog/meals-and-incidentals-mie-breakdown-explained" className="text-accent hover:underline">M&amp;IE breakdown guide</Link>.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-paper-2/50 text-left text-muted">
              <tr>{["Breakfast", "Lunch", "Dinner", "Incidentals", "Full day", "First and last day (75%)"].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              <tr className="border-t border-line">
                {[tier.breakfast, tier.lunch, tier.dinner, tier.incidental, tier.total, tier.firstLast].map((v, i) => <td key={i} className="tnum px-4 py-2 text-ink-soft">{usd(v)}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          {loc.city} sits in the {usd(loc.mie)} tier, one of {MIE_BREAKDOWN.length} GSA tiers ({MIE_BREAKDOWN.map((t) => usd(t.total)).join(", ")}). A day with lunch provided is paid at {usd(Math.max(tier.incidental, loc.mie - tier.lunch))}.
        </p>
      </section>

      {siblings.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-xl font-semibold text-ink">Other {state} per diem rates</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {siblings.slice(0, 24).map((l) => (
              <Link key={l.slug} href={`/per-diem/${l.slug}`} className="rounded-xl border border-line bg-surface px-3 py-1.5 text-ink-soft hover:border-accent/40 hover:shadow-sm">
                {l.city} <span className="tnum text-muted">{usd(peakOf(l))}</span>
              </Link>
            ))}
            <Link href={`/states/${stateSlug(loc.state)}`} className="rounded-xl border border-accent/40 bg-accent-tint px-3 py-1.5 text-accent-dark hover:shadow-sm">All {state} rates →</Link>
          </div>
        </section>
      )}

      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-xl font-semibold text-ink">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          {faq.map((f) => (
            <div key={f.q}>
              <h3 className="font-display text-base font-semibold text-ink">{f.q}</h3>
              <p className="mt-1 leading-relaxed text-ink-soft">{f.a}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-10 font-display text-xl font-semibold text-ink">Guides that use these rates</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-soft">
          <li><Link href="/blog/per-diem-handbook" className="text-accent hover:underline">The per diem handbook</Link>: rules, tax treatment and claims in one place.</li>
          <li><Link href="/blog/highest-per-diem-cities-fy2027" className="text-accent hover:underline">Highest per diem cities in FY{FISCAL_YEAR}</Link>, ranked.</li>
          <li><Link href="/blog/seasonal-per-diem-rates-fy2027" className="text-accent hover:underline">Seasonal per diem rates</Link>: which cities move by month.</li>
          <li><Link href="/blog/gsa-per-diem-first-and-last-day-75-percent-rule" className="text-accent hover:underline">The 75% first and last day rule</Link>.</li>
        </ul>
      </section>

      <p className="mt-10 text-sm text-muted">
        Rates from the{" "}
        <Link href="/methodology" className="text-accent hover:underline">GSA FY{FISCAL_YEAR} dataset</Link>, retrieved 11 December 2026 from the GSA per diem API.{" "}
        {SITE.name} is an independent tool, not affiliated with the GSA.
      </p>
    </Container>
  );
}
