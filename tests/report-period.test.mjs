import assert from "node:assert/strict";
import test from "node:test";
import { caracasDate, reportRange } from "../lib/report-period.ts";
import polyline from "@mapbox/polyline";
import roads from "../lib/demo-roads.json" with { type: "json" };

test("Caracas date boundaries and missing timestamps", () => {
  assert.equal(caracasDate("2026-12-01T03:59:59Z"), "2026-11-30");
  assert.equal(caracasDate("2026-12-01T04:00:00Z"), "2026-12-01");
  assert.equal(caracasDate(null), "");
  assert.equal(caracasDate("invalid"), "");
});

test("Monday weeks cross years and calendar months handle leap years", () => {
  assert.deepEqual(reportRange("2026-01-01", "week"), {start:"2025-12-29",end:"2026-01-04"});
  assert.deepEqual(reportRange("2024-02-29", "month"), {start:"2024-02-01",end:"2024-02-29"});
  assert.equal(reportRange("", "day"), null);
});

test("all five cached OSRM paths pass each demo stop in order", () => {
  assert.equal(Object.keys(roads).length, 5);
  for (const [key, geometry] of Object.entries(roads)) {
    const path = polyline.decode(geometry);
    assert.ok(path.length > 100);
    let cursor = 0;
    for (const pair of key.split(";")) {
      const [lon, lat] = pair.split(",").map(Number);
      while (cursor < path.length && Math.hypot(path[cursor][0]-lat, path[cursor][1]-lon) > 0.0012) cursor++;
      assert.ok(cursor < path.length, pair);
    }
  }
});
