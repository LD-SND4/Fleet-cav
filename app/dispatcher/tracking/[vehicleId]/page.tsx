import { ShipmentBrowser } from "@/components/fleet-dashboard/shell";
import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";
import { getShipmentCards, toVehicleSlug } from "@/lib/supabase/fleet-data";

export const dynamic = "force-dynamic";

export default async function DispatcherVehicleTrackingPage({
  params,
}: {
  params: Promise<{ vehicleId: string }>;
}) {
  const { vehicleId } = await params;
  await requireAuthenticatedProfile("dispatcher");
  const shipments = await getShipmentCards();

  const shipment = shipments.find((card) => toVehicleSlug(card.id) === vehicleId.toLowerCase()) ?? null;
  return <ShipmentBrowser selectedShipment={shipment} shipments={shipments} />;
}
