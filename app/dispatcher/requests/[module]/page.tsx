import { notFound } from "next/navigation";
import DispatcherRequestsPage from "../page";

export default async function DispatcherRequestModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  if (!["trucks", "cargos", "repair", "drivers", "reports"].includes(module)) notFound();
  return <DispatcherRequestsPage />;
}
