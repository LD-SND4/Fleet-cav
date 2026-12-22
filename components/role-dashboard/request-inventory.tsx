import { useState } from "react";
import { useLanguage } from "@/components/language-provider";
import type { RequestData } from "@/lib/requests/types";

const labels = {
  in_use: ["En uso", "In use"],
  available: ["Disponible", "Available"],
  needs_repair: ["Requiere reparación", "Needs repair"],
  repairing: ["En reparación", "Under repair"],
  off_duty: ["Fuera de servicio", "Off duty"],
  on_duty: ["En servicio", "On duty"],
  vacation: ["Vacaciones", "Vacation"],
  medical: ["Control médico", "Medical check"],
  direct: ["Contrato directo", "Direct contract"],
  agency: ["Por agencia", "Agency contract"],
  unknown: ["Sin datos", "Unknown"],
  delivered: ["Entregado", "Delivered"],
  "On Route": ["En ruta", "On route"],
  Waiting: ["En espera", "Waiting"],
  Inactive: ["Inactivo", "Inactive"],
};

export function RequestInventory({ data, category }: {
  data: RequestData;
  category: "trucks" | "drivers" | "cargos";
}) {
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const es = useLanguage().languageKey === "es";
  const translate = (status: keyof typeof labels) => labels[status][es ? 0 : 1];
  const number = new Intl.NumberFormat(es ? "es-VE" : "en-US");
  const entries = category === "trucks"
    ? data.vehicles.map((vehicle) => ({
        id: vehicle.id, title: vehicle.label, status: vehicle.status, detail: null,
      }))
    : category === "drivers"
      ? data.drivers.map((driver) => ({
          id: driver.id, title: driver.name, status: driver.status,
          detail: (
            <>
              <span>{es ? "Contrato" : "Contract"} · {translate(driver.contract)}</span>
              <span>{es ? "Empleador" : "Employer"} · {driver.employer || "—"}</span>
              <span>{es ? "Teléfono" : "Phone"} · {driver.phone || "—"}</span>
            </>
          ),
        }))
      : data.shipments.map((shipment) => ({
          id: shipment.id, title: shipment.cargoSummary, status: shipment.deliveredAt ? "delivered" as const : shipment.status,
          detail: (
            <>
              <span>{shipment.fleetLabel} · {shipment.routeName}</span>
              {shipment.deliveredAt && <span>{new Date(shipment.deliveredAt).toLocaleDateString(es ? "es-VE" : "en-US", { timeZone: "America/Caracas" })}</span>}
              <span>{number.format(shipment.weightKg)} kg</span>
            </>
          ),
        }));
  const statuses = category === "trucks"
    ? ["in_use", "available", "needs_repair", "repairing", "off_duty"] as const
    : category === "drivers"
      ? ["on_duty", "off_duty", "vacation", "medical", "unknown"] as const
      : ["On Route", "Waiting", "Inactive", "delivered"] as const;

  const query = search.trim().toLocaleLowerCase();
  const visible = entries.filter(entry => (!filter || filter === entry.status) &&
    (entry.id + " " + entry.title).toLocaleLowerCase().includes(query));
  const chip = "rounded-lg bg-slate-100 px-3 py-2 hover:bg-slate-200 aria-pressed:bg-[#142238] aria-pressed:text-white";
  if (!entries.length) return <p>{es ? "Sin registros disponibles." : "No records available."}</p>;

  return (
    <>
      <div className="flex flex-wrap gap-2 text-sm">
        <button className={chip} aria-pressed={!filter} onClick={() => setFilter("")}>Total · {entries.length}</button>
        {statuses.map((status) => (
          <button key={status} className={chip} aria-pressed={filter === status} onClick={() => setFilter(status)}>
            {translate(status)} · <strong>{entries.filter((entry) => entry.status === status).length}</strong>
          </button>
        ))}
      </div>
      <input type="search" value={search} onChange={e => setSearch(e.target.value)}
        aria-label={es ? "Buscar por nombre o código" : "Search by name or ID"}
        placeholder={es ? "Buscar por nombre o código" : "Search by name or ID"}
        className="w-full rounded-lg border border-slate-300 p-3 text-sm" />
      {!visible.length && <p role="status">{es ? "Sin resultados" : "No matches"}</p>}
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
        {visible.map((entry) => (
          <li key={entry.id} className="space-y-2 p-4 wrap-anywhere">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-semibold">{entry.title}{category !== "drivers" && <span className="ml-2 text-xs font-medium text-slate-500">{entry.id}</span>}</strong>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium">{translate(entry.status)}</span>
            </div>
            {entry.detail && <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">{entry.detail}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}
