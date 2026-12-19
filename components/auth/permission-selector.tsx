import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartColumn, faEye, faRoute, faTruck } from "@fortawesome/free-solid-svg-icons";
import { useLanguage } from "@/components/language-provider";
import { isPermissionDisabled, permissionRoles, type PermissionRole } from "@/lib/auth/permissions";
import languages from "@/locales/languages.json";

const roles = {
  admin: { icon: faChartColumn, es: "Costos y rendimiento", en: "Costs and performance" },
  dispatcher: { icon: faRoute, es: "Rutas y asignaciones", en: "Routes and assignments" },
  viewer: { icon: faEye, es: "Consulta de envíos", en: "Shipment tracking" },
  driver: { icon: faTruck, es: "Ruta y entregas", en: "Route and deliveries" },
};

export function PermissionSelector({ content, disabled, onToggle, selectedPermissions }: {
  content: typeof languages.en.appLogin.permissions;
  disabled: boolean;
  onToggle: (permission: PermissionRole) => void;
  selectedPermissions: PermissionRole[];
}) {
  const { languageKey } = useLanguage();
  const es = languageKey === "es";
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-slate-700">
        {es ? "Solicita uno o más accesos" : "Request one or more roles"}
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {permissionRoles.map(role => {
          const locked = isPermissionDisabled(role);
          const selected = selectedPermissions.includes(role) && !locked;
          return (
            <label key={role} className={"min-w-0 rounded-xl border p-3 " + (locked
              ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500"
              : selected ? "cursor-pointer border-rose-600 bg-rose-50" : "cursor-pointer border-slate-200 hover:border-rose-400")}>
              <span className="mb-1.5 flex items-center justify-between">
                <FontAwesomeIcon className={selected ? "text-rose-700" : "text-slate-500"} icon={roles[role].icon} />
                <input type="checkbox" checked={selected} disabled={disabled || locked} onChange={() => onToggle(role)} className="size-4 accent-rose-700" />
              </span>
              <span className="block text-sm font-semibold break-words">{content.roles[role].label}</span>
              <span className="block text-xs leading-5 text-slate-600">
                {locked ? (es ? "No disponible" : "Unavailable") : roles[role][languageKey]}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
