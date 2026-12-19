import { DispatcherOverview } from "@/components/role-dashboard/role-overviews";
import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";
import { getShipmentCards } from "@/lib/supabase/fleet-data";

export const dynamic = "force-dynamic";

export default async function DispatcherPage() {
  await requireAuthenticatedProfile("dispatcher");
  const shipments = await getShipmentCards();

  return (
    <DispatcherOverview shipments={shipments} />
  );
}
