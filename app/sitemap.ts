import type { MetadataRoute } from "next";
import { CALCS } from "@/lib/calculators";
import { LEGACY_SLUGS, LOCATIONS } from "@/lib/gsa";
import { US_STATES } from "@/lib/states";
import { POSTS } from "@/lib/posts";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Rates were reloaded from the GSA API on this date; posts carry their own dates.
  const now = new Date("2026-12-11T00:00:00Z");
  const urls: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified: now, priority: 1 },
    { url: `${SITE.url}/calculators`, lastModified: now, priority: 0.8 },
    { url: `${SITE.url}/per-diem`, lastModified: now, priority: 0.8 },
    { url: `${SITE.url}/states`, lastModified: now, priority: 0.7 },
    { url: `${SITE.url}/blog`, lastModified: now, priority: 0.7 },
    { url: `${SITE.url}/pricing`, lastModified: now, priority: 0.6 },
    { url: `${SITE.url}/methodology`, lastModified: now, priority: 0.5 },
    { url: `${SITE.url}/for/truck-drivers`, lastModified: now, priority: 0.7 },
    { url: `${SITE.url}/for/bookkeepers`, lastModified: now, priority: 0.7 },
  ];
  for (const c of CALCS) urls.push({ url: `${SITE.url}/calculators/${c.slug}`, lastModified: now, priority: 0.8 });
  for (const l of LOCATIONS) urls.push({ url: `${SITE.url}/per-diem/${l.slug}`, lastModified: now, priority: 0.6 });
  // Pages for listings GSA no longer carries under that slug stay live and crawlable.
  for (const slug of LEGACY_SLUGS) urls.push({ url: `${SITE.url}/per-diem/${slug}`, lastModified: now, priority: 0.3 });
  for (const s of US_STATES) urls.push({ url: `${SITE.url}/states/${s.slug}`, lastModified: now, priority: 0.5 });
  for (const p of POSTS) urls.push({ url: `${SITE.url}/blog/${p.slug}`, lastModified: new Date(`${p.updated ?? p.date}T00:00:00Z`), priority: p.pillar ? 0.8 : 0.6 });
  return urls;
}
