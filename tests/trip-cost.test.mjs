import assert from "node:assert/strict";
import test from "node:test";
import { calculateTripCost } from "../lib/trip-cost.ts";

const trip = { fuelUsageGallons: 0.9, fuelCostUsd: 1.71, distanceKm: 18 };

test("recorded fuel is preserved without a price override", () => {
  assert.equal(calculateTripCost(trip).fuel, 1.71);
  assert.equal(calculateTripCost(trip, 0).fuel, 0);
});

test("convert US gallons before adding tolls and other expenses", () => {
  const estimate = calculateTripCost(trip, 1, 2, 3);
  assert.equal(estimate.total.toFixed(2), "8.41");
  assert.equal(estimate.perKm.toFixed(2), "0.47");
});

test("missing volume and distance do not manufacture rates", () => {
  const estimate = calculateTripCost({ ...trip, fuelUsageGallons: 0, distanceKm: 0 }, 1, 2);
  assert.equal(estimate.pricePerLiter, null);
  assert.equal(estimate.total, 3.71);
  assert.equal(estimate.perKm, null);
});
