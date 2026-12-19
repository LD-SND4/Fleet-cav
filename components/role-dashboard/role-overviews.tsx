"use client";

import { routeEndpoints } from "@/components/fleet-dashboard/data";

import Link from "next/link";
import { useRef, useState } from "react";
import { FontAwesomeIcon as Icon } from "@fortawesome/react-fontawesome";
import {
  faBox, faCalculator, faChevronRight, faClock, faGasPump, faMagnifyingGlass,
  faRoute, faTruck, faXmark, faWeightHanging, faBoxesStacked,
} from "@fortawesome/free-solid-svg-icons";

import { useLanguage } from "@/components/language-provider";
import { Status, states } from "@/components/fleet-dashboard/status";
import { ShipmentBrowser } from "@/components/fleet-dashboard/shell";
import type { ShipmentCard } from "@/components/fleet-dashboard/types";
import languages from "@/locales/languages.json";
import { TripCostEstimator } from "./trip-cost-estimator";

type Props = { shipments: ShipmentCard[] };

export function AdminOverview(props: Props) {
  return <Operations {...props} admin />;
}

export function DispatcherOverview(props: Props) {
  return <Operations {...props} />;
}

function Operations({ shipments, admin = false }: Props & { admin?: boolean }) {
  const { languageKey } = useLanguage();
  const es = languageKey === "es";
  const locale = es ? "es-VE" : "en-US";
  const labels = languages[languageKey].roleDashboard.status;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const onRoad = shipments.filter(item => item.status === "On Route");
  const initial = onRoad[0] ?? shipments[0];
  const sum = (key: "fuelCostUsd" | "weightKg" | "deliveriesToday") =>
    shipments.reduce((total, shipment) => total + shipment[key], 0);
  const number = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const metrics = [
    { icon: faTruck, color: "bg-blue-50 text-blue-700", name: es ? "Envíos" : "Shipments", value: shipments.length },
    { icon: faRoute, color: "bg-emerald-50 text-emerald-700", name: labels.onRoute, value: onRoad.length },
    admin
      ? { icon: faWeightHanging, color: "bg-violet-50 text-violet-700", name: es ? "Peso total" : "Total weight", value: number(sum("weightKg")), unit: "kg" }
      : { icon: faClock, color: "bg-amber-50 text-amber-700", name: labels.waiting, value: shipments.filter(item => item.status === "Waiting").length },
    admin
      ? { icon: faGasPump, color: "bg-rose-50 text-rose-700", name: es ? "Combustible" : "Fuel spend", value: number(sum("fuelCostUsd")), unit: "USD" }
      : { icon: faBoxesStacked, color: "bg-violet-50 text-violet-700", name: es ? "Entregas de hoy" : "Deliveries today", value: sum("deliveriesToday") },
  ];
  const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const search = normalize(query);
  const results = shipments.filter(item =>
    (!filter || item.status === filter) &&
    normalize([item.id, item.fleetId, item.fleetLabel, item.driverName, item.routeName, ...item.stops, item.cargoSummary].join(" ")).includes(search)
  );
  const placeholder = es ? "Buscar ruta, conductor o carga" : "Search routes, drivers or cargo";
  const all = es ? "Todos los estados" : "All statuses";
  const reset = () => { setFilter(""); setQuery(""); };

  return (
    <div className="space-y-5 text-[#142238]">
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(metric => (
          <div key={metric.name} className="flex flex-col justify-between gap-1 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row-reverse sm:items-center sm:p-5">
            <dt className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm">
              <span className={"grid size-7 shrink-0 place-items-center rounded-lg sm:size-11 " + metric.color}><Icon icon={metric.icon} aria-hidden /></span>
              <span className="sm:sr-only">{metric.name}</span>
            </dt>
            <dd className="break-words text-2xl font-semibold tracking-tight tabular-nums">
              <span aria-hidden className="mb-1 hidden text-sm font-medium tracking-normal text-slate-600 sm:block">{metric.name}</span>
              {metric.value} <span className="text-sm font-medium text-slate-500">{metric.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-6">
          <h2 className="text-lg font-semibold">{es ? "Envíos de la flota" : "Fleet shipments"}</h2>
          {initial && <>
            <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-rose-700 px-3.5 text-sm font-semibold text-white hover:bg-rose-800" onClick={() => dialog.current?.showModal()}>
              <Icon icon={faCalculator} /> {es ? "Estimar costo" : "Estimate cost"}
            </button>
            <dialog ref={dialog} aria-label={es ? "Estimar costo" : "Estimate cost"} className="m-auto max-h-[90dvh] w-[min(44rem,94vw)] rounded-2xl backdrop:bg-slate-950/50">
              <button aria-label={es ? "Cerrar" : "Close"} className="absolute top-2 right-2 size-10 rounded-lg hover:bg-slate-100" onClick={() => dialog.current?.close()}><Icon icon={faXmark} /></button>
              <TripCostEstimator shipments={shipments} initialShipment={initial} />
            </dialog>
          </>}
        </div>
        <div className="flex flex-wrap gap-3 px-4 py-4 sm:px-6">
          <label className="flex h-11 min-w-0 grow items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm text-slate-500 focus-within:ring-2 focus-within:ring-rose-600 sm:max-w-md">
            <Icon icon={faMagnifyingGlass} />
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label={placeholder} placeholder={placeholder} className="w-full min-w-0 text-slate-900 outline-none placeholder:text-slate-500" />
          </label>
          <select className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm" aria-label={all} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">{all}</option>
            {Object.entries(states).map(([key, state]) => <option key={key} value={key}>{labels[state.key]}</option>)}
          </select>
          <span role="status" className="ml-auto self-center text-sm text-slate-500">{results.length} {es ? "de" : "of"} {shipments.length}</span>
        </div>
        <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_1rem] gap-4 border-t border-slate-200 bg-slate-50 px-6 py-3 text-xs font-semibold text-slate-600 lg:grid">
          <span>{es ? "Ruta / Envío" : "Route / Shipment"}</span><span>{es ? "Conductor" : "Driver"}</span>
          <span>{es ? "Estado" : "Status"}</span><span>{es ? "Distancia" : "Distance"}</span>
          <span>{admin ? (es ? "Combustible" : "Fuel") : (es ? "Llegada" : "Arrival")}</span>
        </div>
        <ul>
          {results.map(item => (
            <li key={item.id} className="border-t border-slate-200">
              <Link href={"/dispatcher/tracking/" + encodeURIComponent(item.id.toLowerCase())}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-4 text-sm hover:bg-slate-50 focus-visible:-outline-offset-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_1rem] lg:gap-4">
                <div className="min-w-0">
                  <strong className="block break-words font-semibold group-hover:text-rose-700">{routeEndpoints(item)}</strong>
                  <span className="mt-1 block break-words text-xs text-slate-500">{item.id} · {item.fleetLabel}</span>
                </div>
                <span className="break-words text-slate-600">{item.driverName}</span>
                <div className="col-start-2 row-start-1 justify-self-end lg:col-auto lg:row-auto lg:justify-self-start"><Status status={item.status} /></div>
                <span className="text-right text-slate-600 tabular-nums lg:text-left">{number(item.distanceKm)} km</span>
                <span className="font-medium tabular-nums"><span className="lg:hidden">{admin ? "" : "ETA "}</span>{admin ? "USD " + number(item.fuelCostUsd) : item.eta}</span>
                <Icon icon={faChevronRight} className="justify-self-end text-xs text-slate-400 group-hover:text-rose-700" />
              </Link>
            </li>
          ))}
        </ul>
        {!results.length && <div className="border-t border-slate-200 p-10 text-center text-slate-600">
          <Icon icon={faBox} className="mb-3 text-2xl" />
          <p>{es ? "No hay envíos para mostrar." : "No shipments to display."}</p>
          {initial ? <button className="mt-3 text-rose-700 underline" onClick={reset}>{es ? "Limpiar filtros" : "Clear filters"}</button>
            : <Link className="mt-3 block text-rose-700 underline" href="/dispatcher/data">{es ? "Gestionar flotas" : "Manage fleets"}</Link>}
        </div>}
      </section>
    </div>
  );
}

export function ViewerFleetOverview({ selectedFleetId, shipments }: Props & { selectedFleetId: string }) {
  const selected = shipments.find(item => item.fleetId.toLowerCase() === selectedFleetId.toLowerCase());
  return <ShipmentBrowser viewer shipments={shipments} selectedShipment={selected ?? null} />;
}
