import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { US_STATES, getState, locationsInState } from "@/lib/states";
import { STANDARD_LODGING, STANDARD_MIE, firstLastForMie, FISCAL_YEAR, PREVIOUS_FISCAL_YEAR, LEGACY_LOCATIONS, PREVIOUS_STANDARD_LODGING } from "@/lib/gsa";
import { describeMonths, lowOf, monthsAt, peakOf, seasonShape, summariseState, yearChange } from "@/lib/location-insights";
import { SITE } from "@/lib/site";
import { Container, Eyebrow } from "@/components/ui";

export const dynamicParams = false;
export const revalidate = 604800;

export function generateStaticParams() {
  return US_STATES.map((s) => ({ state: s.slug }));
}

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${usd(Math.abs(n))}`;

export async function generateMetadata({ params }: { params: Promise<{ state: string }> }): Promise<Metadata> {
  const { state } = await params;
  const s = getState(state);
  if (!s) return {};
  const sum = summariseState(s.code);
  const detail =
    s.oconus ? `${s.name} uses Department of Defense rates, not GSA CONUS. See what applies.`
    : sum.count === 0 ? `No GSA-listed cities: the ${usd(STANDARD_LODGING)} lodging and ${usd(STANDARD_MIE)} M&IE standard rate applies statewide.`
    : `${sum.count} listed ${sum.count === 1 ? "city" : "cities"}, from ${usd(peakOf(sum.lowest!))} to ${usd(peakOf(sum.highest!))} a night for lodging. Compare with FY${PREVIOUS_FISCAL_YEAR}.`;
  return {
    title: { absolute: `${s.name} Per Diem Rates FY${FISCAL_YEAR}: Every City | PerDiemWise` },
    description: `${s.name} GSA per diem, FY${FISCAL_YEAR}: ${detail}`.slice(0, 154),
    alternates: { canonical: `/states/${s.slug}` },
  };
}

export default async function StatePage({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  const s = getState(state);
  if (!s) notFound();
  const cities = locationsInState(s.code);
  const sum = summariseState(s.code);
  const { highest, lowest } = sum;
  const dropped = LEGACY_LOCATIONS.filter((l) => l.state === s.code);

  const faq = s.oconus
    ? [
        { q: `Does the GSA standard CONUS rate apply in ${s.name}?`, a: `No. ${s.name} is outside the continental United States, so its per diem rates are set by the Department of Defense rather than the GSA CONUS table used on this site.` },
        { q: `Where can I find the ${s.name} per diem rate?`, a: `Look up the DoD Overseas/Non-Foreign per diem rates for ${s.name} directly, since GSA's CONUS dataset, the one PerDiemWise's calculators use, does not cover it. Our guide to OCONUS and CONUS rates explains the split.` },
      ]
    : [
        {
          q: `Does every city in ${s.name} have its own per diem rate?`,
          a: cities.length
            ? `No. Only ${cities.length} ${cities.length === 1 ? "location has" : "locations have"} a separately listed GSA rate in ${s.name} for FY${FISCAL_YEAR}. Every other city or county in the state uses the standard CONUS rate of ${usd(STANDARD_LODGING)} lodging and ${usd(STANDARD_MIE)} M&IE.`
            : `No. ${s.name} has no separately listed GSA locations, so the entire state uses the standard CONUS rate of ${usd(STANDARD_LODGING)} lodging and ${usd(STANDARD_MIE)} M&IE.`,
        },
        ...(highest && lowest && highest.slug !== lowest.slug
          ? [{ q: `Which city in ${s.name} has the highest per diem rate?`, a: `${highest.city} has the highest listed lodging cap in ${s.name}, at ${usd(peakOf(highest))} a night, compared with ${usd(peakOf(lowest))} in ${lowest.city}. The gap is ${usd(peakOf(highest) - peakOf(lowest))} a night, or ${usd((peakOf(highest) - peakOf(lowest)) * 3)} over a three-night trip.` }]
          : []),
        ...(cities.length
          ? [{ q: `Did ${s.name} per diem rates change for FY${FISCAL_YEAR}?`, a: `${sum.risers} of the ${sum.risers + sum.fallers + sum.unchanged} ${s.name} locations that were also listed in FY${PREVIOUS_FISCAL_YEAR} have a higher peak lodging cap, ${sum.fallers} have a lower one and ${sum.unchanged} are unchanged.${sum.biggestRise ? ` The biggest rise is ${sum.biggestRise.loc.city} at ${signed(sum.biggestRise.change)} a night.` : ""} The standard rate rose from ${usd(PREVIOUS_STANDARD_LODGING)} to ${usd(STANDARD_LODGING)}.` }]
          : [{ q: `Did the rate for ${s.name} change for FY${FISCAL_YEAR}?`, a: `The standard CONUS lodging rate that covers ${s.name} rose from ${usd(PREVIOUS_STANDARD_LODGING)} to ${usd(STANDARD_LODGING)} a night on 1 October 2026. M&IE is unchanged at ${usd(STANDARD_MIE)}.` }]),
        { q: `How do I calculate per diem for a multi-city trip through ${s.name}?`, a: `Use the calculator on each city's page for the nights spent there, then add the totals together. Lodging caps and M&IE tiers can differ from one ${s.name} city to the next, so a single flat rate for the whole trip would be inaccurate.` },
      ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "By state", item: `${SITE.url}/states` },
          { "@type": "ListItem", position: 3, name: s.name, item: `${SITE.url}/states/${s.slug}` },
        ],
      },
    ],
  };

  const topSeasonal = cities
    .filter((l) => peakOf(l) !== lowOf(l))
    .sort((a, b) => peakOf(b) - lowOf(b) - (peakOf(a) - lowOf(a)))[0];

  return (
    <Container className="py-12 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-muted">
        <Link href="/states" className="hover:text-accent">By state</Link>
      </nav>

      <Eyebrow className="mt-4">By state · FY{FISCAL_YEAR}</Eyebrow>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {s.name} per diem rates (FY{FISCAL_YEAR})
      </h1>

      {s.oconus ? (
        <p className="mt-5 max-w-2xl rounded-xl bg-clay/10 p-4 text-sm text-clay">
          {s.name} is outside the continental US (OCONUS). Its per diem rates are set by the Department of
          Defense, not the GSA CONUS table, so they aren&apos;t listed here. The standard CONUS rate does not apply.
        </p>
      ) : (
        <p className="mt-3 max-w-2xl text-ink-soft">
          {cities.length > 0
            ? `${s.name} has ${cities.length} ${cities.length === 1 ? "city" : "cities"} with ${cities.length === 1 ? "its" : "their"} own GSA rate for FY${FISCAL_YEAR}${highest && lowest && highest.slug !== lowest.slug ? `, with peak lodging caps from ${usd(peakOf(lowest))} in ${lowest.city} to ${usd(peakOf(highest))} in ${highest.city}` : highest ? `, at ${usd(peakOf(highest))} a night in ${highest.city}` : ""}. Everywhere else in the state uses the standard rate.`
            : `${s.name} has no separately listed GSA cities. The whole state uses the standard CONUS rate.`}
        </p>
      )}

      {!s.oconus && (
        <div className="mt-5 max-w-2xl rounded-xl border border-line bg-paper-2/50 p-4 text-sm">
          <strong className="text-ink">Standard rate (everywhere not listed):</strong>{" "}
          <span className="tnum">{usd(STANDARD_LODGING)}</span> lodging + <span className="tnum">{usd(STANDARD_MIE)}</span> M&amp;IE per day (<span className="tnum">{usd(firstLastForMie(STANDARD_MIE))}</span> first/last day).
        </div>
      )}

      {cities.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-paper-2/50 text-left">
              <tr>
                <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide text-muted">City / county</th>
                <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide text-muted">Lodging</th>
                <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide text-muted">Peak vs FY{PREVIOUS_FISCAL_YEAR}</th>
                <th className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide text-muted">M&amp;IE</th>
              </tr>
            </thead>
            <tbody>
              {cities.map((l) => {
                const peak = peakOf(l), low = lowOf(l);
                const c = yearChange(l);
                return (
                  <tr key={l.slug} className="border-t border-line hover:bg-paper-2/40">
                    <td className="px-4 py-2.5">
                      <Link href={`/per-diem/${l.slug}`} className="font-medium text-accent hover:underline">{l.city}</Link>
                      {l.county ? <span className="text-muted"> · {l.county}</span> : null}
                    </td>
                    <td className="tnum px-4 py-2.5 text-ink-soft">{peak === low ? usd(peak) : `${usd(low)}–${usd(peak)}`}</td>
                    <td className="tnum px-4 py-2.5 text-ink-soft">{c.peakChange === null ? "new" : c.peakChange === 0 ? "none" : signed(c.peakChange)}</td>
                    <td className="tnum px-4 py-2.5 text-ink-soft">{usd(l.mie)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <section className="mt-14 max-w-2xl">
        <h2 className="font-display text-xl font-semibold text-ink">About {s.name} per diem</h2>
        <div className="mt-3 space-y-3 leading-relaxed text-ink-soft">
          {s.oconus ? (
            <p>
              {s.name} sits outside the continental United States, so it falls under the Department of Defense&apos;s Overseas/Non-Foreign per diem system rather than the GSA CONUS table this site is built on. If you&apos;re travelling here for federal or federally-reimbursed business, look up the DoD rate directly rather than using the standard CONUS figures elsewhere on this site. Our guide to <Link href="/blog/oconus-vs-conus-per-diem" className="text-accent hover:underline">OCONUS and CONUS per diem</Link> explains how the two systems differ.
            </p>
          ) : (
            <>
              <p>
                {cities.length > 0
                  ? `GSA has surveyed and listed a non-standard rate for ${cities.length} ${cities.length === 1 ? "location" : "locations"} in ${s.name}, and the average peak cap across them is ${usd(sum.averagePeak as number)} a night${sum.averagePeak && sum.averagePeak > STANDARD_LODGING ? `, ${usd(sum.averagePeak - STANDARD_LODGING)} above the standard rate` : ""}. ${sum.seasonal > 0 ? `${sum.seasonal} of them change by month${topSeasonal ? `; the widest swing is ${topSeasonal.city}, from ${usd(lowOf(topSeasonal))} in ${describeMonths(monthsAt(topSeasonal, lowOf(topSeasonal)))} to ${usd(peakOf(topSeasonal))} in ${describeMonths(monthsAt(topSeasonal, peakOf(topSeasonal)))} (${seasonShape(topSeasonal)} peak)` : ""}.` : "None changes by month, so the cap is flat all year."} Every other city or county in the state defaults to the standard CONUS rate of ${usd(STANDARD_LODGING)} lodging and ${usd(STANDARD_MIE)} M&IE.`
                  : `${s.name} has no city with a separately surveyed GSA rate, so the standard CONUS rate of ${usd(STANDARD_LODGING)} lodging and ${usd(STANDARD_MIE)} M&IE applies statewide. That standard lodging figure rose from ${usd(PREVIOUS_STANDARD_LODGING)} on 1 October 2026.`}
              </p>
              {cities.length > 0 && (
                <p>
                  Against FY{PREVIOUS_FISCAL_YEAR}, {sum.risers} listings rose, {sum.fallers} fell and {sum.unchanged} stayed level on peak lodging.
                  {sum.biggestRise ? ` ${sum.biggestRise.loc.city} rose most, by ${usd(sum.biggestRise.change)} a night.` : ""}
                  {sum.biggestFall ? ` ${sum.biggestFall.loc.city} fell most, by ${usd(Math.abs(sum.biggestFall.change))}.` : ""}
                  {dropped.some((d) => d.state === s.code) ? ` ${dropped.filter((d) => d.state === s.code).map((d) => d.city).join(" and ")} lost ${dropped.filter((d) => d.state === s.code).length === 1 ? "its" : "their"} separate listing and now ${dropped.filter((d) => d.state === s.code).length === 1 ? "uses" : "use"} the standard rate.` : ""}
                </p>
              )}
              <p>
                On the first and last day of any trip, M&amp;IE is paid at 75% under the <Link href="/blog/gsa-per-diem-first-and-last-day-75-percent-rule" className="text-accent hover:underline">first/last-day rule</Link>: {usd(firstLastForMie(STANDARD_MIE))} at the standard rate{cities.length > 0 ? ", or the equivalent 75% figure for whichever listed city you're travelling to" : ""}. See <Link href="/blog/how-to-calculate-per-diem-for-a-business-trip" className="text-accent hover:underline">how to calculate per diem for a business trip</Link> for a worked example, or compare all states in the <Link href="/blog/per-diem-rates-by-state-fy2027" className="text-accent hover:underline">state-by-state per diem comparison</Link>.
              </p>
            </>
          )}
        </div>

        <h2 className="mt-10 font-display text-xl font-semibold text-ink">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          {faq.map((f) => (
            <div key={f.q}>
              <h3 className="font-display text-base font-semibold text-ink">{f.q}</h3>
              <p className="mt-1 leading-relaxed text-ink-soft">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-10 text-sm text-muted">
        <Link href="/calculators/per-diem-calculator" className="text-accent hover:underline">Calculate a trip →</Link>{" "}
        {SITE.name} is an independent tool, not affiliated with the GSA.
      </p>
    </Container>
  );
}
