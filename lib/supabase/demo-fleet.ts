import "server-only";

import type { ShipmentCard } from "@/components/fleet-dashboard/types";

// Illustrative trip estimates in US gallons, using a fictional USD 1.90 per gallon.
function trip(card: Omit<ShipmentCard, "fuelCostUsd" | "fuelEfficiencyKmPerGallon" | "active">): ShipmentCard {
  return {
    ...card,
    active: card.status === "On Route",
    fuelCostUsd: Number((card.fuelUsageGallons * 1.9).toFixed(2)),
    fuelEfficiencyKmPerGallon: Number((card.distanceKm / card.fuelUsageGallons).toFixed(1)),
  };
}

export const demoShipments = [
  trip({
    id: "CCS-101", fleetId: "VE-01", fleetLabel: "Caracas Centro",
    routeName: "Caracas · Distrito Capital",
    stops: ["Catia, Distrito Capital", "La Candelaria, Distrito Capital", "Los Chaguaramos, Distrito Capital"],
    stopCoordinates: [[10.516, -66.947], [10.505, -66.903], [10.483, -66.889]],
    currentLatitude: 10.505, currentLongitude: -66.906,
    driverName: "Ana Rivero", vehicleType: "van", cargoSummary: "Cajas de pan artesanal",
    weightKg: 420, distanceKm: 18, fuelUsageGallons: 0.9, deliveriesToday: 4,
    status: "On Route", averageSpeedKmh: 21, eta: "10:35", timeLeft: "25 min",
  }),
  trip({
    id: "ARA-202", fleetId: "VE-02", fleetLabel: "Aragua",
    routeName: "Maracay → La Victoria · Aragua",
    stops: ["Maracay, Aragua", "Turmero, Aragua", "La Victoria, Aragua"],
    stopCoordinates: [[10.247, -67.596], [10.229, -67.473], [10.228, -67.332]],
    currentLatitude: 10.224, currentLongitude: -67.476,
    driverName: "Bruno Pérez", vehicleType: "box", cargoSummary: "Productos lácteos refrigerados",
    weightKg: 2800, temperatureCelsius: 4, distanceKm: 42, fuelUsageGallons: 2.8, deliveriesToday: 2,
    status: "Waiting", averageSpeedKmh: 0, eta: "11:05", timeLeft: "55 min",
  }),
  trip({
    id: "ZUL-303", fleetId: "VE-03", fleetLabel: "Occidente",
    routeName: "Caracas → Maracaibo · Zulia",
    stops: ["Caracas, Distrito Capital", "Valencia, Carabobo", "Barquisimeto, Lara", "Carora, Lara", "Maracaibo, Zulia"],
    stopCoordinates: [[10.505, -66.914], [10.162, -68.008], [10.063, -69.336], [10.175, -70.081], [10.642, -71.612]],
    currentLatitude: 10.063, currentLongitude: -69.336,
    driverName: "Camila Reyes", vehicleType: "semi", cargoSummary: "Paletas de harina de maíz",
    weightKg: 18400, distanceKm: 715, fuelUsageGallons: 89.4, deliveriesToday: 2,
    status: "On Route", averageSpeedKmh: 64, eta: "16:10", timeLeft: "6 h",
  }),
  trip({
    id: "ORI-404", fleetId: "VE-04", fleetLabel: "Oriente",
    routeName: "Barcelona → Ciudad Guayana · Bolívar",
    stops: ["Barcelona, Anzoátegui", "El Tigre, Anzoátegui", "Ciudad Bolívar, Bolívar", "Ciudad Guayana, Bolívar"],
    stopCoordinates: [[10.136, -64.686], [8.887, -64.245], [8.122, -63.55], [8.353, -62.652]],
    currentLatitude: 8.887, currentLongitude: -64.245,
    driverName: "Diego Lunares", vehicleType: "semi", cargoSummary: "Repuestos industriales",
    weightKg: 12900, distanceKm: 435, fuelUsageGallons: 48.3, deliveriesToday: 1,
    status: "On Route", averageSpeedKmh: 58, eta: "15:10", timeLeft: "5 h",
  }),
  trip({
    id: "CAR-505", fleetId: "VE-05", fleetLabel: "Puerto Cabello",
    routeName: "Valencia → Puerto Cabello · Carabobo",
    stops: ["Valencia, Carabobo", "Naguanagua, Carabobo", "Puerto Cabello, Carabobo"],
    stopCoordinates: [[10.162, -68.008], [10.256, -68.018], [10.472, -68.012]],
    currentLatitude: 10.472, currentLongitude: -68.012,
    driverName: "Elena Díaz", vehicleType: "box", cargoSummary: "Envases de cartón",
    weightKg: 1750, distanceKm: 58, fuelUsageGallons: 4.1, deliveriesToday: 3,
    status: "Inactive", averageSpeedKmh: 0, eta: "09:45", timeLeft: "0 min",
  }),
];

export const demoFleets = demoShipments.map(({ fleetId, fleetLabel, routeName }) => ({
  id: fleetId, label: fleetLabel, route_name: routeName,
}));

export const demoDrivers = demoShipments.map(({ id, driverName }, index) => ({
  id: `driver-${id}`, full_name: driverName, license_number: null, phone_number: syntheticPhone(index),
}));

export function syntheticPhone(index: number) {
  return "+58 400 000 " + String(index + 1).padStart(4, "0");
}

export function getDemoShipments(now = Date.now()) {
  return demoShipments.map((shipment, index) => ({
    ...shipment,
    createdAt: new Date(now - (index + 1) * 3600000).toISOString(),
    startedAt: shipment.status === "Waiting" ? null : new Date(now - (index + 0.5) * 3600000).toISOString(),
    deliveredAt: shipment.status === "Inactive" ? new Date(now).toISOString() : null,
  }));
}
