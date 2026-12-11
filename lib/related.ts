import { POSTS, type Post } from "@/lib/posts";

const STOP = new Set(["the", "a", "an", "of", "to", "for", "and", "in", "is", "vs", "how", "what", "are", "from", "explained", "guide", "compared", "2026"]);

function tokens(p: Post): Set<string> {
  return new Set(`${p.slug} ${p.keyword}`.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2 && !STOP.has(t)));
}

/** Posts most related to `slug` by shared slug/keyword terms. Posts that no
 *  other guide has picked yet are favoured on ties so every guide gets
 *  internal links from related pages. */
export function relatedPosts(slug: string, limit = 4): Post[] {
  const me = POSTS.find((p) => p.slug === slug);
  if (!me) return [];
  const mine = tokens(me);
  return POSTS.filter((p) => p.slug !== slug)
    .map((p) => {
      let score = 0;
      for (const t of tokens(p)) if (mine.has(t)) score += 1;
      if (p.category && p.category === me.category) score += 0.5;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || (a.p.date < b.p.date ? 1 : -1))
    .slice(0, limit)
    .map((x) => x.p);
}

/** Slugs of the hub guides, in the order they should be offered. */
export const HUB_ORDER = [
  "per-diem-handbook",
  "mileage-reimbursement-handbook",
  "employer-travel-reimbursement-handbook",
  "per-diem-by-job-handbook",
  "per-diem-mileage-rate-2026-2027",
  "gsa-per-diem-rates-fy2027-what-changed",
  "highest-per-diem-cities-fy2027",
  "per-diem-rates-by-state-fy2027",
  "seasonal-per-diem-rates-fy2027",
];

/**
 * The hub guides most relevant to a post, so every spoke links up to a hub.
 * Chosen by topic words in the slug and keyword; always includes the hub that
 * matches the post's main subject.
 */
export function hubsFor(slug: string, limit = 3): Post[] {
  const me = POSTS.find((p) => p.slug === slug);
  if (!me) return [];
  const text = `${me.slug} ${me.keyword}`.toLowerCase();
  const scored = HUB_ORDER.filter((h) => h !== slug)
    .map((h, i) => {
      let score = 0;
      const mileage = /mileage|car-allowance|favr|va-/.test(text);
      const employer = /policy|accountable|expense|employer|voucher|stipend|rights|software/.test(text);
      const job = /nurse|contractor|driver|trucker|self-employed/.test(text);
      const rates = /rate|conus|gsa|city|state|season|lodging|dc|nyc|washington/.test(text);
      if (h === "per-diem-handbook") score = mileage ? 1 : 3;
      if (h === "mileage-reimbursement-handbook") score = mileage ? 4 : 0.5;
      if (h === "employer-travel-reimbursement-handbook") score = employer ? 3 : 0.4;
      if (h === "per-diem-by-job-handbook") score = job ? 3.5 : 0.3;
      if (h === "per-diem-mileage-rate-2026-2027") score = /per-diem-vs-mileage|gsa-mileage|mileage/.test(text) && /per diem|per-diem/.test(text) ? 3 : 0.2;
      if (["gsa-per-diem-rates-fy2027-what-changed", "highest-per-diem-cities-fy2027", "per-diem-rates-by-state-fy2027", "seasonal-per-diem-rates-fy2027"].includes(h)) score = rates ? 2 - i * 0.05 : 0.1;
      return { h, score, i };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit);
  return scored.map((x) => POSTS.find((p) => p.slug === x.h)).filter((p): p is Post => Boolean(p));
}
