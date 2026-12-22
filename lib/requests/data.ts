import "server-only";

import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";
import { getReportShipments, readAllPages } from "@/lib/supabase/fleet-data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { demoRequestData } from "./demo";
import type { RequestData } from "./types";

export async function getRequestData(): Promise<RequestData> {
  const profile = await requireAuthenticatedProfile("dispatcher");
  if (profile.isDemo) return demoRequestData();

  const client = createSupabaseServerClient();
  if (!client) return {
    isDemo: false, unavailable: true, incompleteLoads: true,
    vehicles: [], drivers: [], maintenance: [], shipments: [],
  };

  const [report, drivers, vehicles, details, maintenance] = await Promise.all([
    getReportShipments(client),
    readAllPages((cursor) => {
      const page = client.from("drivers").select("id,full_name,phone_number").order("id").limit(500);
      return cursor ? page.gt("id", cursor) : page;
    }),
    readAllPages((cursor) => {
      const page = client.from("dispatcher_vehicles").select("id,label,status").order("id").limit(500);
      return cursor ? page.gt("id", cursor) : page;
    }),
    readAllPages((cursor) => {
      const page = client.from("dispatcher_driver_details")
        .select("id:driver_id,duty_status,contract_type,employer").order("driver_id").limit(500);
      return cursor ? page.gt("driver_id", cursor) : page;
    }),
    readAllPages((cursor) => {
      const page = client.from("maintenance_requests")
        .select("id,vehicle_id,description,cost_usd,status,requested_at,decided_at,note").order("id").limit(500);
      return cursor ? page.gt("id", cursor) : page;
    }),
  ]);
  const legacyDrivers = drivers ?? await readAllPages((cursor) => {
    const page = client.from("drivers").select("id,full_name").order("id").limit(500);
    return cursor ? page.gt("id", cursor) : page;
  });
  const byDriver = new Map(details?.map((row) => [row.id, row]));

  return {
    isDemo: false,
    unavailable: !vehicles || !details || !maintenance || !drivers,
    ...report,
    vehicles: (vehicles ?? []).sort((a, b) => a.label.localeCompare(b.label)),
    drivers: (legacyDrivers ?? []).sort((a, b) => a.full_name.localeCompare(b.full_name)).map((driver) => {
      const { id, full_name } = driver;
      const detail = byDriver.get(id);
      return {
        id, name: full_name, phone: "phone_number" in driver && typeof driver.phone_number === "string" ? driver.phone_number : null,
        status: detail?.duty_status ?? "unknown",
        contract: detail?.contract_type ?? "unknown",
        employer: detail?.employer ?? null,
      };
    }),
    maintenance: (maintenance ?? []).sort((a, b) => Date.parse(b.requested_at) - Date.parse(a.requested_at)).map((row) => ({
      id: row.id,
      vehicleId: row.vehicle_id,
      description: row.description,
      costUsd: Number(row.cost_usd),
      status: row.status,
      requestedAt: row.requested_at,
      decidedAt: row.decided_at,
      note: row.note,
    })),
  };
}
