"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTruck, faBox, faScrewdriverWrench, faUser, faChartColumn, faChevronRight, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useLanguage } from "@/components/language-provider";
import type { RequestData } from "@/lib/requests/types";
import { FleetReports } from "./fleet-reports";
import { RequestInventory } from "./request-inventory";
import { RequestMaintenance } from "./request-maintenance";

const basePath = "/dispatcher/requests";
const modules = [
  { key: "trucks", icon: faTruck, es: "Vehículos", en: "Vehicles", color: "bg-blue-50 text-blue-700" },
  { key: "cargos", icon: faBox, es: "Carga", en: "Cargo", color: "bg-violet-50 text-violet-700" },
  { key: "repair", icon: faScrewdriverWrench, es: "Mantenimiento", en: "Maintenance", color: "bg-amber-50 text-amber-800" },
  { key: "drivers", icon: faUser, es: "Conductores", en: "Drivers", color: "bg-emerald-50 text-emerald-700" },
  { key: "reports", icon: faChartColumn, es: "Reportes", en: "Reports", color: "bg-rose-50 text-rose-700" },
] as const;

export function DispatcherRequestsOverview({ data }: { data: RequestData }) {
  const { languageKey } = useLanguage();
  const es = languageKey === "es";
  const pathname = usePathname();
  const active = modules.find((item) => pathname === basePath + "/" + item.key);
  const dialog = useRef<HTMLDialogElement>(null);
  const enteredHere = useRef(false);
  const [maintenance, setMaintenance] = useState(data.maintenance);
  const pending = maintenance.filter((item) => item.status === "pending").length;
  const available = data.vehicles.filter(vehicle => vehicle.status === "available").length;
  const repairs = data.vehicles.filter(vehicle => vehicle.status === "repairing" || vehicle.status === "needs_repair").length;
  const onDuty = data.drivers.filter(driver => driver.status === "on_duty").length;
  const inTransit = data.shipments.filter(s => !s.deliveredAt && s.status === "On Route").length;
  const estimate = maintenance.filter(r => r.status === "pending").reduce((sum,r) => sum + r.costUsd, 0);
  const detail = {
    trucks: available + (es ? " disponibles · " : " available · ") + repairs + (es ? " en taller o por reparar" : " in shop or needing repairs"),
    drivers: onDuty + (es ? " en servicio" : " on duty"),
    cargos: inTransit + (es ? " en ruta" : " on route"),
    repair: (es ? "Presupuesto pendiente · USD " : "Pending estimate · USD ") + estimate.toFixed(2),
    reports: es ? "Día, semana o mes · PDF y Excel" : "Day, week or month · PDF and Excel",
  };
  const summary = {
    trucks: [data.vehicles.length, es ? "registrados" : "registered"],
    cargos: [data.shipments.reduce((sum, item) => sum + item.weightKg, 0).toLocaleString(es ? "es-VE" : "en-US"), "kg"],
    repair: [pending, es ? "pendientes" : "pending"],
    drivers: [data.drivers.length, es ? "registrados" : "registered"],
    reports: [data.shipments.length, es ? "envíos" : "shipments"],
  };

  useEffect(() => {
    const element = dialog.current;
    if (active) element?.showModal();
    return () => element?.close();
  }, [active]);

  function close() {
    if (enteredHere.current) window.history.back();
    else window.history.replaceState(null, "", basePath);
  }

  const warning = data.unavailable && (
    <p role="status" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-950">
      {es ? "Datos parciales. Verifica la configuración de las tablas de solicitudes y el acceso del servidor." : "Partial data. Check the request tables and server access settings."}
    </p>
  );

  return (
    <section className="space-y-5">
      {warning}
      <h2 className="text-lg font-semibold">{es ? "Resumen de operaciones" : "Operations overview"}</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-haspopup="dialog"
            onClick={() => {
              enteredHere.current = true;
              window.history.pushState(null, "", basePath + "/" + item.key);
            }}
            className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-rose-600"
          >
            <span className="flex items-center gap-3 font-semibold">
              <span className={`grid size-10 place-items-center rounded-xl ${item.color}`}>
                <FontAwesomeIcon icon={item.icon} aria-hidden />
              </span>
              {item[languageKey]}
              <FontAwesomeIcon icon={faChevronRight} className="ml-auto text-xs text-slate-500" aria-hidden />
            </span>
            <span className="mt-4 block text-sm text-slate-600">
              <strong className="mr-2 text-2xl font-semibold text-[#142238]">{summary[item.key][0]}</strong>
              {summary[item.key][1]}
            </span>
            <span className="mt-2 block text-sm text-slate-600">{detail[item.key]}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="request-title"
        onCancel={(event) => { event.preventDefault(); close(); }}
        className="m-auto max-h-[90dvh] w-[min(94vw,56rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white text-[#142238] shadow-xl backdrop:bg-[#142238]/60"
      >
        {active && (
          <>
            <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
              <h2 id="request-title" className="text-xl font-semibold">{active[languageKey]}</h2>
              <button type="button" aria-label={es ? "Cerrar" : "Close"} onClick={close} className="size-10 rounded-full bg-slate-100 hover:bg-slate-200">
                <FontAwesomeIcon icon={faXmark} aria-hidden />
              </button>
            </header>
            <div className="space-y-4 p-4 sm:p-6">
              {warning}
              {active.key === "reports" ? <FleetReports incomplete={data.incompleteLoads} missingDates={data.missingEventDates} isDemo={data.isDemo} shipments={data.shipments} /> :
                active.key === "repair" ? (
                  <RequestMaintenance data={data} maintenance={maintenance} setMaintenance={setMaintenance} />
                ) : <RequestInventory data={data} category={active.key} />}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
