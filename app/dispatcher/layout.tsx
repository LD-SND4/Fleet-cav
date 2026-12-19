import type { ReactNode } from "react";
import { RoleLayoutShell } from "@/components/role-dashboard/role-layout-shell";
import { requireAuthenticatedProfile } from "@/lib/auth/require-authenticated-profile";

export default async function DispatcherLayout({ children }: { children: ReactNode }) {
  const profile = await requireAuthenticatedProfile("dispatcher");
  return (
    <RoleLayoutShell
      isDemo={profile.isDemo}
      roleKey="dispatcher"
      descriptionKey="dispatcherHome"
      navItems={[
        { labelKey: "home", href: "/dispatcher" },
        { labelKey: "tracking", href: "/dispatcher/tracking" },
        { labelKey: "fleets", href: "/dispatcher/data" },
        { labelKey: "requests", href: "/dispatcher/requests" },
      ]}
      workspacePermissions={profile.permissions}
    >
      {children}
    </RoleLayoutShell>
  );
}
