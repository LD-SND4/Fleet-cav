import type { ShipmentCard } from "./types";
import type { SidebarItem } from "./types";

export const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dispatcher" },
  { label: "Fleets", href: "/dispatcher/data" },
  { label: "Tracking", href: "/dispatcher/tracking", active: true },
  {
    label: "Request",
    href: "/dispatcher/requests",
    children: [
      { label: "Trucks", href: "/dispatcher/requests/trucks" },
      { label: "Cargos", href: "/dispatcher/requests/cargos" },
      { label: "Repair", href: "/dispatcher/requests/repair" },
      { label: "Drivers", href: "/dispatcher/requests/drivers" },
      { label: "Reports", href: "/dispatcher/requests/reports" },
    ],
  },
  { label: "Analysis", href: "/dispatcher/analysis" },
  { label: "History", href: "/dispatcher/history" },
];

export function toVehicleSlug(vehicleId: string) {
  return vehicleId.toLowerCase();
}

export function routeEndpoints({ stops, routeName }: Pick<ShipmentCard, "stops" | "routeName">) {
  if (stops.length < 2) return routeName;
  const start = stops[0].split(",")[0].trim();
  const end = stops[stops.length - 1].split(",")[0].trim();
  return start && end ? start + " → " + end : routeName;
}
