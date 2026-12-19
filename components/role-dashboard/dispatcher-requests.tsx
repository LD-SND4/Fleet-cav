"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTruck, faBox, faScrewdriverWrench, faUser, faChartColumn, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { useLanguage } from "@/components/language-provider";

const modules = [
  { key: "trucks", icon: faTruck, es: "Vehículos", en: "Vehicles", href: "/dispatcher/data" },
  { key: "cargos", icon: faBox, es: "Carga", en: "Cargo", href: "/dispatcher/data" },
  { key: "repair", icon: faScrewdriverWrench, es: "Mantenimiento", en: "Maintenance" },
  { key: "drivers", icon: faUser, es: "Conductores", en: "Drivers", href: "/dispatcher/data" },
  { key: "reports", icon: faChartColumn, es: "Reportes", en: "Reports", href: "/dispatcher" },
];

export function DispatcherRequestsOverview() {
  const { languageKey } = useLanguage();
  const es = languageKey === "es";
  return (
    <section className="max-w-3xl rounded-xl border border-slate-200 bg-white">
      <div className="p-5">
        <h2 className="text-lg font-semibold">{es ? "Tipos de solicitud" : "Request types"}</h2>
        <p className="mt-1 text-sm text-slate-600">{es ? "La creación de solicitudes aún no está disponible." : "Request submission is not available yet."}</p>
      </div>
      {modules.map(item => (
        <Link key={item.key} href={"/dispatcher/requests/" + item.key} className="flex items-center gap-4 border-t border-slate-200 p-5 font-medium hover:bg-slate-50">
          <FontAwesomeIcon className="w-5 text-slate-500" icon={item.icon} />
          {item[languageKey]}
          <FontAwesomeIcon className="ml-auto text-xs text-slate-500" icon={faChevronRight} />
        </Link>
      ))}
    </section>
  );
}

export function DispatcherRequestModule({ moduleKey }: { moduleKey: string }) {
  const { languageKey } = useLanguage();
  const es = languageKey === "es";
  const item = modules.find(entry => entry.key === moduleKey);
  return (
    <section className="max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <Link className="text-sm text-rose-700 hover:underline" href="/dispatcher/requests">
        ← {es ? "Todas las solicitudes" : "All requests"}
      </Link>
      <h2 className="text-xl font-semibold">{item?.[languageKey] ?? (es ? "Categoría desconocida" : "Unknown category")}</h2>
      <p className="text-sm text-slate-600">
        {es ? "La creación de solicitudes aún no está disponible." : "Request submission is not available yet."}
      </p>
      {item?.href && <Link className="inline-block rounded-lg bg-[#142238] px-4 py-3 text-sm font-semibold text-white" href={item.href}>
        {item.key === "reports" ? (es ? "Ver resumen" : "View overview") : (es ? "Ver registros de flota" : "View fleet records")}
      </Link>}
    </section>
  );
}
