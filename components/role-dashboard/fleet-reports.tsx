"use client";

import { useState } from "react";
import { useLanguage } from "@/components/language-provider";
import type { ShipmentCard } from "@/components/fleet-dashboard/types";
import { caracasDate, reportRange } from "@/lib/report-period";
import { calculateTripCost } from "@/lib/trip-cost";
import { downloadReport } from "@/lib/export-loads";

const periods = ["day", "week", "month"] as const;
const events = ["createdAt", "startedAt", "deliveredAt"] as const;
const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function FleetReports({ shipments, isDemo, incomplete, missingDates }: { shipments: ShipmentCard[]; isDemo: boolean; incomplete?: boolean; missingDates?: boolean }) {
  const es = useLanguage().languageKey === "es";
  const [period, setPeriod] = useState<typeof periods[number]>("day");
  const [event, setEvent] = useState<typeof events[number]>("createdAt");
  const [date, setDate] = useState(() => caracasDate(new Date().toISOString()));
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const range = reportRange(date, period);
  const periodLabels = es ? ["Día", "Semana", "Mes"] : ["Day", "Week", "Month"];
  const eventLabels = es ? ["Creadas", "Iniciadas", "Entregadas"] : ["Created", "Started", "Delivered"];
  if (incomplete) return <p role="alert">{es ? "No se pudieron cargar todos los envíos. Actualiza la página antes de exportar." : "Some shipments could not be loaded. Refresh before exporting."}</p>;
  const matches = (timestamp?: string | null) => {
    const day = caracasDate(timestamp);
    return range && day >= range.start && day <= range.end;
  };
  const loads = shipments.filter(s => matches(s[event])).sort((a,b) => (b[event] ?? "").localeCompare(a[event] ?? ""));
  const total = (key: "fuelCostUsd" | "distanceKm" | "weightKg") => round(loads.reduce((n, s) => n + s[key], 0));
  const name = eventLabels[events.indexOf(event)];
  const dates = range ? range.start + (period === "day" ? "" : " / " + range.end) : "";
  const fuel = es ? "Combustible" : "Fuel";
  const summary = [name + " " + loads.length, total("weightKg") + " kg", total("distanceKm") + " km", fuel + " USD " + total("fuelCostUsd").toFixed(2)].join("  ·  ");
  const headers = ["ID", es ? "Fecha" : "Date", es ? "Carga" : "Cargo", es ? "Ruta" : "Route", "kg", "km", "L", fuel + " USD", "USD/L", "USD/km"];
  const rows = loads.map(s => {
    const cost = calculateTripCost(s);
    return [s.id, caracasDate(s[event]), s.cargoSummary, s.routeName.replaceAll("→", "->"), s.weightKg,
      s.distanceKm, round(cost.liters), round(cost.fuel), cost.pricePerLiter === null ? "" : round(cost.pricePerLiter, 4),
      cost.perKm === null ? "" : round(cost.perKm, 4)];
  });

  async function save(format: "PDF" | "Excel") {
    setBusy(format);
    setMessage("");
    try {
      await downloadReport(format, {
        title: "Fleet-cav " + (isDemo ? "DEMO " : "") + "· " + dates + " · Caracas",
        summary, headers, rows, filename: ["fleet-cav", event, period, range?.start].join("-"),
      });
      setMessage(es ? "Archivo generado." : "File generated.");
    } catch {
      setMessage(es ? "No se pudo generar el archivo." : "Could not generate file.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {periods.map((p,i) => <button key={p} aria-pressed={period === p} className="rounded-md px-3 py-2 font-medium aria-pressed:bg-white aria-pressed:shadow-sm" onClick={() => { setPeriod(p); setMessage(""); }}>{periodLabels[i]}</button>)}
        </div>
        <input aria-label={es ? "Fecha de referencia" : "Reference date"} className="min-w-0 rounded-lg border border-slate-300 p-2" type="date" value={date} onChange={e => { setDate(e.target.value); setMessage(""); }} />
      </div>
      <p className="text-slate-600">{dates || (es ? "Selecciona una fecha" : "Choose a date")} · America/Caracas</p>
      {missingDates && <p role="status">{es ? "Esta fuente solo incluye fechas de creación." : "This source only includes creation dates."}</p>}
      <div className="grid grid-cols-3 gap-2">
        {events.map((key,i) => <button key={key} disabled={missingDates && i > 0} aria-pressed={event === key} onClick={() => { setEvent(key); setMessage(""); }}
          className="rounded-xl border border-slate-200 px-1 py-3 text-xs aria-pressed:border-blue-600 aria-pressed:bg-blue-50 sm:text-sm">
          {eventLabels[i]}<strong className="block text-xl">{missingDates && i > 0 ? "—" : shipments.filter(s => matches(s[key])).length}</strong>
        </button>)}
      </div>
      <p className="font-semibold">{summary}</p>
      <p className="text-xs text-slate-600">{es ? "Solo cargas con fecha registrada. Los costos corresponden al combustible de cada viaje." : "Only dated loads are counted. Costs cover recorded trip fuel."}</p>
      {rows.length ? <div className="max-h-64 overflow-auto rounded-lg border border-slate-200">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="sticky top-0 bg-slate-100"><tr>{headers.map(label => <th className="p-3" key={label}>{label}</th>)}</tr></thead>
          <tbody>{rows.map(row => <tr className="border-t border-slate-100" key={row[0]}>{row.map((value,i) => <td key={i} className="p-3">{value === "" ? "—" : value}</td>)}</tr>)}</tbody>
        </table>
      </div> : <p>{es ? "Sin cargas en esta selección." : "No loads in this selection."}</p>}
      <div className="flex flex-wrap gap-2">
        {(["PDF","Excel"] as const).map(format => <button key={format} disabled={!!busy || !rows.length}
          className="rounded-lg bg-[#142238] px-4 py-3 font-semibold text-white disabled:opacity-50" onClick={() => save(format)}>
          {busy === format ? "…" : (es ? "Descargar " : "Download ") + format}
        </button>)}
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
