import { DispatcherDataManager } from "@/components/role-dashboard/dispatcher-data-manager";
import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";
import { getCargoPhotos, getDriverOptions, getFleetOptions, getShipmentCards } from "@/lib/supabase/fleet-data";

export const dynamic = "force-dynamic";

export default async function DispatcherDataPage() {
  const [profile, cargoPhotos, drivers, fleets, shipments] = await Promise.all([
    requireAuthenticatedProfile("dispatcher"),
    getCargoPhotos(),
    getDriverOptions(),
    getFleetOptions(),
    getShipmentCards(),
  ]);

  return (
    <DispatcherDataManager
      isDemo={profile.isDemo}
      cargoPhotos={cargoPhotos}
      drivers={drivers}
      fleets={fleets}
      shipments={shipments}
    />
  );
}
