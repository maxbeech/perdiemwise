// Tests for the /per-diem city index: the lodging label each entry shows.
// A failure prints the slug and its lodging array, so a bad label names its city.
import assert from "node:assert/strict";
import { LOCATIONS, getLocation } from "../lib/gsa.ts";
import { lodgingRangeLabel, lowOf, peakOf } from "../lib/location-insights.ts";

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`ok  ${name}`);
  } catch (err) {
    console.error(`FAIL ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

test("a flat-rate city shows one lodging figure", () => {
  const albany = getLocation("albany-ny");
  assert.ok(albany, "albany-ny must exist in FY2027 data");
  assert.equal(lodgingRangeLabel(albany), "$133", `albany-ny lodging ${JSON.stringify(albany.lodging)}`);
});

test("a seasonal city shows its low–high range", () => {
  const gulf = getLocation("gulf-shores-al");
  assert.ok(gulf, "gulf-shores-al must exist in FY2027 data");
  assert.equal(lowOf(gulf), 144, `low for gulf-shores-al ${JSON.stringify(gulf.lodging)}`);
  assert.equal(peakOf(gulf), 221, `peak for gulf-shores-al ${JSON.stringify(gulf.lodging)}`);
  assert.equal(lodgingRangeLabel(gulf), "$144–$221");
});

test("every city's label matches its lodging data", () => {
  for (const l of LOCATIONS) {
    const label = lodgingRangeLabel(l);
    const expected = lowOf(l) === peakOf(l) ? `$${lowOf(l)}` : `$${lowOf(l)}–$${peakOf(l)}`;
    assert.equal(label, expected, `${l.slug} label mismatch, lodging ${JSON.stringify(l.lodging)}`);
    assert.match(label, /^\$\d+(–\$\d+)?$/, `${l.slug} label ${label} is malformed`);
  }
});

console.log(`${passed} per-diem index tests run`);
