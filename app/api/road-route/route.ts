import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";
import { getShipmentCardByVehicleId } from "@/lib/supabase/fleet-data";
import demoRoads from "@/lib/demo-roads.json";

function result(geometry: string | null, status = 200, source: "osrm" | "cache" | null = null) {
  return NextResponse.json({ geometry, source }, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: NextRequest) {
  const profile = await requireAuthenticatedProfile();
  if (!profile.permissions.some(role => role === "dispatcher" || role === "viewer")) return result(null, 403);
  const id = request.nextUrl.searchParams.get("shipment");
  if (!id) return result(null, 400);
  const shipment = await getShipmentCardByVehicleId(id);
  if (!shipment) return result(null, 404);
  const points = shipment.stopCoordinates;
  if (!points || points.length < 2 || points.length !== shipment.stops.length ||
    points.some(p => !p || !Number.isFinite(p[0]) || !Number.isFinite(p[1]) ||
      Math.abs(p[0]) > 90 || Math.abs(p[1]) > 180)) return result(null);

  const coordinates = points.map(p => p && p[1] + "," + p[0]).join(";");
  // Only an exact match of every ordered stop can reuse a stored road.
  const host = process.env.OSRM_BASE_URL?.replace(/\/+$/, "");
  if (profile.isDemo || !host) {
    const routes: Record<string, string> = demoRoads;
    const cached = routes[coordinates];
    return cached ? result(cached, 200, "cache") : result(null);
  }
  try {
    const url = host + "/route/v1/driving/" + coordinates + "?overview=full&geometries=polyline&steps=false";
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000), redirect: "error" });
    if (!response.ok) return result(null, 502);
    const data = await response.json();
    const geometry = data.routes?.[0]?.geometry;
    return data.code === "Ok" && typeof geometry === "string" && geometry.length > 0 && geometry.length <= 2000000
      ? result(geometry, 200, "osrm") : result(null, 502);
  } catch {
    return result(null, 502);
  }
}
