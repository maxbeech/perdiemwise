/**
 * Permanent redirects for retired URLs. Single source of truth: next.config.ts
 * serves them (framework-level 301s) and test/redirects.test.mts checks them.
 * Approved 2026-12-17 from docs/page-family-audit-2026-12-11.md section 4a.
 */
export const PERMANENT_REDIRECTS: { source: string; destination: string }[] = [
  // GSA respelled the listing for FY2027.
  { source: "/per-diem/oak-brook-terrace-il", destination: "/per-diem/oakbrook-terrace-il" },
  // GSA dropped the listing; the area now takes the standard rate.
  { source: "/per-diem/allentown-easton-bethlehem-pa", destination: "/states/pennsylvania" },
];
