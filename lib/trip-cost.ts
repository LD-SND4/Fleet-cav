import type { ShipmentCard } from "@/components/fleet-dashboard/types";

const litersPerUsGallon = 3.785411784;

function nonnegative(value: number) {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function calculateTripCost(
  shipment: Pick<ShipmentCard, "fuelUsageGallons" | "fuelCostUsd" | "distanceKm">,
  pricePerLiter?: number,
  tolls = 0,
  other = 0,
) {
  const liters = nonnegative(shipment.fuelUsageGallons) * litersPerUsGallon;
  const recorded = nonnegative(shipment.fuelCostUsd);
  const override = pricePerLiter !== undefined && Number.isFinite(pricePerLiter) && pricePerLiter >= 0;
  const fuel = override && liters > 0 ? liters * pricePerLiter : recorded;
  const total = fuel + nonnegative(tolls) + nonnegative(other);
  const distance = nonnegative(shipment.distanceKm);

  return {
    liters,
    pricePerLiter: liters ? fuel / liters : null,
    fuel,
    total,
    perKm: distance ? total / distance : null,
  };
}
