import { DispatcherRequestsOverview } from "@/components/role-dashboard/dispatcher-requests";
import { getRequestData } from "@/lib/requests/data";

export default async function DispatcherRequestsPage() {
  const data = await getRequestData();
  return <DispatcherRequestsOverview data={data} />;
}
