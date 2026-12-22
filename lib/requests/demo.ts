import "server-only";

import { demoDrivers, getDemoShipments, syntheticPhone } from "@/lib/supabase/demo-fleet";
import type { RequestData } from "./types";

export function demoRequestData(now = Date.now()): RequestData {
  const hoursAgo = (hours: number) => new Date(now - hours * 3600000).toISOString();
  const current = getDemoShipments(now);
  const completed = current.find((shipment) => shipment.deliveredAt)!;
  const history = [1, 3, 7, 12, 19, 26, 34].map((days) => ({
    ...completed,
    id: "HIST-" + days,
    createdAt: hoursAgo(days * 24 + 2),
    startedAt: hoursAgo(days * 24 + 1),
    deliveredAt: hoursAgo(days * 24),
    deliveriesToday: 0,
  }));

  return {
    isDemo: true,
    unavailable: false,
    shipments: [...current, ...history],
    vehicles: [
      ...current.map(({ id, fleetLabel, deliveredAt }) => ({
        id, label: fleetLabel, status: deliveredAt ? "available" as const : "in_use" as const,
      })),
      { id: "VE-606", label: "Furgón · Miranda", status: "needs_repair" },
      { id: "VE-707", label: "Camión · Lara", status: "repairing" },
      { id: "VE-808", label: "Gandola · Zulia", status: "off_duty" },
      { id: "VE-909", label: "Camión · Mérida", status: "needs_repair" },
    ],
    drivers: [
      ...demoDrivers.map(({ id, full_name, phone_number }, index) => ({
        id, name: full_name, phone: phone_number,
        status: index === 4 ? "off_duty" as const : "on_duty" as const,
        contract: index % 2 ? "agency" as const : "direct" as const,
        employer: index % 2 ? "Rutas Demo" : "Fleet-cav",
      })),
      { id: "D6", name: "Pablo Rojas", phone: syntheticPhone(5), status: "vacation", contract: "direct", employer: "Fleet-cav" },
      { id: "D7", name: "Luz Mora", phone: syntheticPhone(6), status: "medical", contract: "agency", employer: "Rutas Demo" },
    ],
    maintenance: [
      {
        id: "M-103", vehicleId: "VE-606", description: "Cambio de pastillas de freno",
        costUsd: 185, status: "pending", requestedAt: hoursAgo(2), decidedAt: null, note: null,
      },
      {
        id: "M-102", vehicleId: "VE-909", description: "Reemplazo de bomba de agua",
        costUsd: 320, status: "pending", requestedAt: hoursAgo(10), decidedAt: null, note: null,
      },
      {
        id: "M-101", vehicleId: "VE-707", description: "Reparación del alternador",
        costUsd: 150, status: "approved", requestedAt: hoursAgo(48), decidedAt: hoursAgo(35), note: null,
      },
    ],
  };
}
