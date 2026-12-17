import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PERMANENT_REDIRECTS } from "../lib/redirects.ts";
import { LOCATIONS } from "../lib/gsa.ts";
import * as sitemapModule from "../app/sitemap.ts";
// tsx may wrap the default export once more under CJS interop.
const sitemap = ((sitemapModule as any).default?.default ?? (sitemapModule as any).default) as () => { url: string }[];

let failed = 0;
function test(name: string, fn: () => void) {
  try { fn(); console.log(`  ok  ${name}`); } catch (e) { failed++; console.error(`  FAIL ${name}\n`, e); }
}
console.log("redirects");

test("retired per-diem slugs redirect to live destinations", () => {
  assert.deepEqual(PERMANENT_REDIRECTS.map((r) => r.source).sort(), ["/per-diem/allentown-easton-bethlehem-pa", "/per-diem/oak-brook-terrace-il"]);
  const dest = Object.fromEntries(PERMANENT_REDIRECTS.map((r) => [r.source, r.destination]));
  assert.equal(dest["/per-diem/oak-brook-terrace-il"], "/per-diem/oakbrook-terrace-il");
  assert.equal(dest["/per-diem/allentown-easton-bethlehem-pa"], "/states/pennsylvania");
  assert.ok(LOCATIONS.some((l) => l.slug === "oakbrook-terrace-il"));
});

test("no source is its own destination, no duplicate sources, no chains", () => {
  const sources = PERMANENT_REDIRECTS.map((r) => r.source);
  assert.equal(new Set(sources).size, sources.length);
  for (const r of PERMANENT_REDIRECTS) { assert.notEqual(r.source, r.destination); assert.ok(!sources.includes(r.destination)); }
});

test("next.config.ts serves them from the single list as 301", () => {
  const src = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  assert.match(src, /PERMANENT_REDIRECTS\.map\(\(r\) => \(\{ \.\.\.r, statusCode: 301 \}\)\)/);
  assert.ok(!/oak-brook|allentown/.test(src), "no duplicate hard-coded rules");
});

test("sitemap lists neither redirected URL but lists the destination", () => {
  const urls = sitemap().map((u) => u.url);
  for (const r of PERMANENT_REDIRECTS) assert.ok(!urls.some((u) => u.endsWith(r.source)), r.source);
  assert.ok(urls.some((u) => u.endsWith("/per-diem/oakbrook-terrace-il")));
});

if (failed) process.exit(1);
