import { ViewerFleetOverview } from "@/components/role-dashboard/role-overviews";
import { redirect } from "next/navigation";

import { getDefaultShipmentCard } from "@/lib/supabase/fleet-data";

export const dynamic = "force-dynamic";

export default async function ViewerPage() {
  const shipment = await getDefaultShipmentCard();

  if (!shipment) {
    return <ViewerFleetOverview selectedFleetId="" shipments={[]} />;
  }

  redirect(`/viewer/fleet/${encodeURIComponent(shipment.fleetId)}`);
}
