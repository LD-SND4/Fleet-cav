import { DispatcherRequestsOverview } from "@/components/role-dashboard/dispatcher-requests";
import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";

export default async function DispatcherRequestsPage() {
  await requireAuthenticatedProfile("dispatcher");

  return (
    <DispatcherRequestsOverview />
  );
}
