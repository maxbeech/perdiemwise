import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Funnel step "first visit -> first calculated result" (GA4, last 28 days: about 3% of
// visitors complete a calculation). Most visitors land on a guide, and the only calculator
// box used to sit after "Related guides" at the foot of the page. The entry must sit above
// the fold, before the featured image and the contents block, so a reader sees it first.
// Source reference: app/blog/[slug]/page.tsx (guide template).
const here = path.dirname(fileURLToPath(import.meta.url));
const templatePath = path.join(here, "..", "app", "blog", "[slug]", "page.tsx");
const source = readFileSync(templatePath, "utf8");

const entry = source.indexOf('aria-label="Calculate your own trip"');
const entryLink = source.indexOf('href="/calculators/per-diem-calculator"', entry);
const featured = source.indexOf("{p.featuredImage && (");
const contents = source.indexOf("{toc.length >= 4 && (");

assert.ok(
  entry > 0,
  `guide template ${templatePath} must render the calculator entry (aria-label="Calculate your own trip"); indexOf returned ${entry}`,
);
assert.ok(
  entryLink > entry && entryLink - entry < 400,
  `the entry block must link to /calculators/per-diem-calculator within 400 characters; entry at ${entry}, link at ${entryLink}`,
);
assert.ok(
  entry < featured,
  `calculator entry must come before the featured image: expected entry index < ${featured}, got ${entry}`,
);
assert.ok(
  entry < contents,
  `calculator entry must come before the contents block: expected entry index < ${contents}, got ${entry}`,
);

console.log(`blog calculator entry: ok (entry at ${entry}, featured image at ${featured}, contents at ${contents})`);
