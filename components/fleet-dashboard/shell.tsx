"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/components/language-provider";
import { DetailPanel } from "./detail-panel";
import { Status } from "./status";
import type { ShipmentCard } from "./types";

export function ShipmentBrowser({ selectedShipment, shipments, viewer = false }: {
  selectedShipment: ShipmentCard | null;
  shipments: ShipmentCard[];
  viewer?: boolean;
}) {
  const es = useLanguage().languageKey === "es";
  const selectedId = useSearchParams().get("shipment");
  const selected = viewer && selectedId
    ? shipments.find(s => s.id === selectedId && s.fleetId === selectedShipment?.fleetId) ?? selectedShipment
    : selectedShipment;
  const router = useRouter();
  const href = (s: ShipmentCard) => viewer
    ? "/viewer/fleet/" + encodeURIComponent(s.fleetId) + "?shipment=" + encodeURIComponent(s.id)
    : "/dispatcher/tracking/" + encodeURIComponent(s.id.toLowerCase());
  const title = es ? "Envíos" : "Shipments";

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(15rem,28%)_minmax(0,1fr)]">
      <nav aria-label={title} className="min-w-0 rounded-xl border border-slate-200 bg-white p-2">
        <select className="block w-full truncate rounded-lg bg-white p-2 text-sm font-semibold lg:hidden" aria-label={title} value={selected?.id ?? ""} onChange={event => {
          const item = shipments.find(s => s.id === event.target.value);
          if (item) router.push(href(item));
        }}>
          {!selected && <option value="" disabled>{title}</option>}
          {shipments.map(s => <option key={s.id} value={s.id}>{s.id} · {s.routeName}</option>)}
        </select>
        <h2 className="hidden lg:block px-3 py-2 font-semibold">{title} <span className="ml-1 text-sm text-slate-500">{shipments.length}</span></h2>
        <div className="hidden lg:flex gap-1 overflow-auto lg:max-h-[70vh] lg:flex-col">
          {shipments.map(s => (
            <Link
              key={s.id}
              href={href(s)}
              aria-current={selected?.id === s.id ? "page" : undefined}
              className="w-60 shrink-0 rounded-lg border border-transparent p-3 text-sm break-words hover:bg-slate-50 aria-[current=page]:border-rose-200 aria-[current=page]:bg-rose-50 lg:w-full"
            >
              <span className="mb-2 flex flex-wrap items-center justify-between gap-1">
                <strong>{s.id}</strong><Status status={s.status} />
              </span>
              <span className="text-slate-600">{s.routeName}</span>
            </Link>
          ))}
        </div>
      </nav>
      {selected ? <DetailPanel key={selected.id} shipment={selected} viewer={viewer} /> :
        <p className="rounded-xl border border-slate-200 bg-white p-6">{es ? "Envío no encontrado." : "Shipment not found."}</p>}
    </div>
  );
}
