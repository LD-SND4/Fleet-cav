import { DispatcherRequestModule } from "@/components/role-dashboard/dispatcher-requests";
import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";

export default async function DispatcherRequestModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const [{ module }] = await Promise.all([
    params,
    requireAuthenticatedProfile("dispatcher"),
  ]);

  return (
    <DispatcherRequestModule moduleKey={module} />
  );
}
