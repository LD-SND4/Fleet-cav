"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartColumn, faChevronDown, faClipboardList, faHouse, faLocationDot,
  faRoute, faTableCellsLarge, faTruck, faUser,
} from "@fortawesome/free-solid-svg-icons";

import { useLanguage } from "@/components/language-provider";
import { isPermissionDisabled, permissionRoles, permissionRoutes, type PermissionRole } from "@/lib/auth/permissions";
import languages from "@/locales/languages.json";

const icons = {
  overview: faTableCellsLarge,
  dispatcherTracking: faLocationDot,
  switchUser: faUser,
  home: faHouse,
  tracking: faLocationDot,
  requests: faClipboardList,
  fleets: faTruck,
  data: faChartColumn,
  route: faRoute,
  defaultFleet: faTruck,
};

export type RoleNavItem = { labelKey: keyof typeof languages.en.roleDashboard.nav; href: string };

export function WorkspaceViewSidebar({
  activePermission,
  workspacePermissions,
  navItems = [],
  currentHref,
}: {
  activePermission: PermissionRole;
  workspacePermissions: PermissionRole[];
  navItems?: RoleNavItem[];
  currentHref?: string;
}) {
  const router = useRouter();
  const { languageKey } = useLanguage();
  const { roles, viewSwitcher, nav } = languages[languageKey].roleDashboard;
  const options = permissionRoles.filter((role) => workspacePermissions.includes(role) && !isPermissionDisabled(role));

  return (
    <aside className="min-w-0 bg-[#142238] text-white">
      <div className="px-4 py-3 lg:sticky lg:top-0 lg:max-h-screen lg:overflow-y-auto lg:py-6">
        <div className="flex items-center justify-between gap-3 lg:block">
          <Link href={permissionRoutes[activePermission]} className="flex shrink-0 items-center gap-2 text-xl font-bold tracking-tight lg:px-2">
            <svg aria-hidden="true" viewBox="0 0 36 36" className="size-8 lg:size-9">
              <path fill="#ff7483" d="M8 3h28l-5 8H14L5 28H0L8 3Z" />
              <path fill="#ff7483" d="M16 15h13l-5 8h-8l-5 10H6Z" />
            </svg>
            Fleet-cav
          </Link>
          <div className="relative min-w-0 rounded-lg border border-white/15 bg-white/5 text-sm font-medium lg:mt-7">
            {options.length > 1 ? (
              <>
                <select
                  aria-label={viewSwitcher.title}
                  className="block w-full cursor-pointer appearance-none truncate rounded-lg py-2.5 pr-8 pl-3 focus-visible:outline-2 focus-visible:outline-rose-300"
                  value={activePermission}
                  onChange={(event) => {
                    const role = options.find((key) => key === event.target.value);
                    if (role) router.push(permissionRoutes[role]);
                  }}
                >
                  {options.map((role) => (
                    <option key={role} value={role} className="bg-[#142238] text-white">{roles[role]}</option>
                  ))}
                </select>
                <FontAwesomeIcon icon={faChevronDown} aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs" />
              </>
            ) : (
              <p className="truncate px-3 py-2">{roles[activePermission]}</p>
            )}
          </div>
        </div>
        {navItems.length > 1 && <nav aria-label={roles[activePermission]} className="mt-3 flex gap-1 overflow-x-auto lg:mt-6 lg:flex-col lg:gap-2 lg:border-t lg:border-white/10 lg:pt-6">
          {navItems.map(({ labelKey, href }) => {
            const active = currentHref === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-300 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm ${active ? "bg-white/10 text-white lg:shadow-[inset_3px_0_#ff7483]" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}
              >
                <FontAwesomeIcon aria-hidden icon={icons[labelKey]} className={`w-5 text-base ${active ? "text-[#ff8290]" : ""}`} />
                {nav[labelKey]}
              </Link>
            );
          })}
        </nav>}
      </div>
    </aside>
  );
}
