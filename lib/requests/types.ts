import type { ShipmentCard } from "@/components/fleet-dashboard/types";

export type RequestData = {
  isDemo: boolean;
  unavailable: boolean;
  incompleteLoads?: boolean;
  missingEventDates?: boolean;
  vehicles: {
    id: string;
    label: string;
    status: "in_use" | "available" | "needs_repair" | "repairing" | "off_duty";
  }[];
  drivers: {
    id: string;
    name: string;
    phone: string | null;
    status: "on_duty" | "off_duty" | "vacation" | "medical" | "unknown";
    contract: "direct" | "agency" | "unknown";
    employer: string | null;
  }[];
  maintenance: {
    id: string;
    vehicleId: string;
    description: string;
    costUsd: number;
    status: "pending" | "approved" | "denied";
    requestedAt: string;
    decidedAt: string | null;
    note: string | null;
  }[];
  shipments: ShipmentCard[];
};
