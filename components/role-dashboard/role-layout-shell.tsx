"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { useLanguage } from "@/components/language-provider";
import { AccountProfileModal } from "@/components/shared/account-profile-modal";
import { WorkspaceViewSidebar, type RoleNavItem } from "@/components/shared/workspace-view-sidebar";
import type { PermissionRole } from "@/lib/auth/permissions";
import languages from "@/locales/languages.json";

export function RoleLayoutShell({
  roleKey,
  navItems,
  workspacePermissions,
  isDemo = false,
  children,
}: {
  roleKey: PermissionRole;
  descriptionKey: keyof typeof languages.en.roleDashboard.descriptions;
  navItems: RoleNavItem[];
  workspacePermissions?: PermissionRole[];
  isDemo?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { languageKey, setLanguageKey } = useLanguage();
  const content = languages[languageKey].roleDashboard;
  const permissions = workspacePermissions?.length ? workspacePermissions : [roleKey];
  const items = navItems.filter((item) => item.href !== "/login");
  const current = items
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const title = current?.href === "/dispatcher"
    ? languageKey === "es" ? "Centro de despacho" : "Dispatch center"
    : current ? content.nav[current.labelKey] : content.roles[roleKey];

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#142238] lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <WorkspaceViewSidebar
        activePermission={roleKey}
        workspacePermissions={permissions}
        navItems={items}
        currentHref={current?.href}
      />
      <div className="min-w-0">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex min-h-18 max-w-[1500px] items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-base leading-tight font-bold tracking-tight sm:text-xl">{title}</h1>
              {isDemo && (
                <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900">
                  {languageKey === "es" ? "Demo · Solo lectura" : "Demo · Read only"}
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <div className="flex rounded-lg bg-slate-100 p-1">
                {(["es", "en"] as const).map((key) => (
                  <button
                    aria-label={key === "es" ? "Español" : "English"}
                    aria-pressed={languageKey === key}
                    className={`rounded-md px-2 py-2 text-xs font-semibold uppercase sm:px-3 ${languageKey === key ? "bg-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
                    key={key}
                    onClick={() => setLanguageKey(key)}
                    type="button"
                  >
                    {key}
                  </button>
                ))}
              </div>
              <AccountProfileModal workspacePermissions={permissions} />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
