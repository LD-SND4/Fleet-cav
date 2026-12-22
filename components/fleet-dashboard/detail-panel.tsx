"use client";

import { routeEndpoints } from "@/components/fleet-dashboard/data";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMobileScreenButton, faTruck } from "@fortawesome/free-solid-svg-icons";
import { RouteMap } from "@/components/map/current-location-map";
import { useLanguage } from "@/components/language-provider";
import { Status } from "./status";
import type { ShipmentCard } from "./types";

export function DetailPanel({ shipment: s, viewer }: { shipment: ShipmentCard; viewer: boolean }) {
  const es = useLanguage().languageKey === "es";
  const [driver, setDriver] = useState(false);
  const metrics = [
    [es ? "Llegada estimada" : "Estimated arrival", s.eta],
    [es ? "Tiempo restante" : "Time left", s.timeLeft],
    [es ? "Distancia" : "Distance", s.distanceKm + " km"],
    [es ? "Peso" : "Weight", s.weightKg.toLocaleString(es ? "es-VE" : "en-US") + " kg"],
  ];

  return (
    <article className="@container min-w-0 space-y-5 rounded-xl border border-slate-200 bg-white p-5 break-words sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
          <FontAwesomeIcon icon={faTruck} /> {s.id} · {s.fleetLabel} <Status status={s.status} />
        </div>
        {!viewer && <button className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold hover:bg-slate-50" aria-pressed={driver} onClick={() => setDriver(!driver)}>
          <FontAwesomeIcon icon={faMobileScreenButton} className="mr-2" />
          {driver ? (es ? "Volver al despacho" : "Back to dispatch") : (es ? "Vista del conductor" : "Driver preview")}
        </button>}
      </div>
      <div>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{routeEndpoints(s)}</h2>
        <p className="mt-1 text-sm text-slate-600">{!viewer && s.driverName + " · "}{s.cargoSummary}</p>
      </div>
      <div className={driver ? "grid items-start gap-5 @2xl:has-[figure]:grid-cols-[minmax(0,1fr)_minmax(16rem,34%)]" : "space-y-5"}>
        <RouteMap shipment={s} expanded={driver} />
        <div className="min-w-0 space-y-5">
          <dl className={"grid grid-cols-2 gap-4 " + (driver ? "rounded-xl bg-slate-50 p-4" : "border-y border-slate-200 py-4 sm:grid-cols-4")}>
            {metrics.map(([label, value]) => <div key={label}>
              <dt className="text-xs text-slate-600">{label}</dt><dd className={driver ? "mt-1 text-lg font-semibold tabular-nums" : "mt-1 font-semibold"}>{value || "—"}</dd>
            </div>)}
          </dl>
          <section className="min-w-0">
            <h3 className="mb-3 font-semibold">{es ? "Itinerario" : "Itinerary"}</h3>
            <ol className={driver ? "max-h-80 overflow-y-auto pr-1" : undefined}>
              {s.stops.map((stop, index) => {
                const start = index === 0;
                const end = !start && index === s.stops.length - 1;
                const label = start ? (es ? "Origen" : "Start") : end ? (es ? "Destino" : "End") : (es ? "Parada" : "Stop");
                return (
                  <li key={index} className="relative flex items-center gap-3 pb-4 last:pb-0">
                    {index < s.stops.length - 1 && <span className="absolute top-7 bottom-0 left-[13px] border-l-2 border-dashed border-slate-300" />}
                    <span className={"relative grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold " + (start ? "bg-emerald-700 text-white" : end ? "bg-rose-700 text-white" : "bg-blue-50 text-blue-800")}>
                      {start ? "A" : end ? "B" : index}
                    </span>
                    <div><p className="text-xs text-slate-600">{label}</p><p className="text-sm font-semibold">{stop}</p></div>
                  </li>
                );
              })}
            </ol>
            {!s.stops.length && <p className="text-sm text-slate-600">{es ? "Sin paradas registradas" : "No stops recorded"}</p>}
          </section>
        </div>
      </div>
      {!viewer && !driver && <details className="border-t border-slate-200 pt-4 text-sm">
        <summary className="cursor-pointer font-semibold">{es ? "Combustible y telemetría" : "Fuel and telemetry"}</summary>
        <div className="mt-3 flex flex-wrap gap-4 text-slate-600">
          <span>USD {s.fuelCostUsd.toFixed(2)}</span>
          {s.fuelEfficiencyKmPerGallon != null && <span>{s.fuelEfficiencyKmPerGallon} km/gal</span>}
          {s.averageSpeedKmh != null && <span>{s.averageSpeedKmh} km/h</span>}
          {s.temperatureCelsius != null && <span>{s.temperatureCelsius} °C</span>}
          {s.currentLatitude != null && s.currentLongitude != null && <span>{s.currentLatitude}, {s.currentLongitude}</span>}
        </div>
      </details>}
    </article>
  );
}
