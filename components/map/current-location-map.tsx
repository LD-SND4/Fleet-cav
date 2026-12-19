"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap } from "leaflet";
import { useLanguage } from "@/components/language-provider";
import type { ShipmentCard } from "@/components/fleet-dashboard/types";

type Point = [number, number];

function valid(point: Point | null | undefined): point is Point {
  return !!point && Number.isFinite(point[0]) && Number.isFinite(point[1]) &&
    Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180;
}

export function RouteMap({ shipment }: { shipment: ShipmentCard }) {
  const es = useLanguage().languageKey === "es";
  const container = useRef<HTMLDivElement>(null);
  const reset = useRef<() => void>(() => {});
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [tilesUnavailable, setTilesUnavailable] = useState(false);
  const { currentLatitude, currentLongitude, stopCoordinates, stops } = shipment;
  const hasRoute = stops.length > 1 && stops.every((_, i) => valid(stopCoordinates?.[i]));
  const hasTruck = currentLatitude != null && currentLongitude != null && valid([currentLatitude, currentLongitude]);
  const hasPoints = hasTruck || stopCoordinates?.some(valid);

  useEffect(() => {
    const element = container.current;
    if (!element || !hasPoints) return;
    let disposed = false;
    let map: LeafletMap | undefined;
    let observer: ResizeObserver | undefined;

    async function draw(target: HTMLDivElement) {
      const L = await import("leaflet");
      if (disposed) return;
      const view = L.map(target, { scrollWheelZoom: false, zoomSnap: 0.25, zoomControl: false });
      map = view;
      L.control.zoom({ position: "bottomright" }).addTo(view);
      let loaded = false;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).on("tileload", () => {
        loaded = true;
        if (!disposed) setTilesUnavailable(false);
      }).on("tileerror", () => {
        if (!disposed && !loaded) setTilesUnavailable(true);
      }).addTo(view);

      const points = stops.map((_, index) => stopCoordinates?.[index] ?? null);
      const bounds = L.latLngBounds(points.filter(valid));
      const arrows = L.layerGroup().addTo(view);
      function direction() {
        arrows.clearLayers();
        points.forEach((end, i) => {
          const start = points[i - 1];
          if (!valid(start) || !valid(end)) return;
          const a = view.project(start);
          const b = view.project(end);
          if (a.distanceTo(b) < 48) return;
          const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
          const icon = L.divIcon({
            className: "route-arrow", iconSize: [16, 16],
            html: '<svg viewBox="0 0 16 16" style="transform:rotate(' + angle + 'deg)"><path d="M4 1l8 7-8 7" stroke="#254ac2" stroke-width="6" fill="none"/><path d="M4 1l8 7-8 7" stroke="white" stroke-width="3" fill="none"/></svg>',
          });
          L.marker(view.unproject(a.add(b).divideBy(2)), { icon, interactive: false, keyboard: false }).addTo(arrows);
        });
      }

      points.forEach((point, index) => {
        if (!valid(point)) return;
        const previous = points[index - 1];
        if (valid(previous)) {
          L.polyline([previous, point], { color: "white", weight: 9, opacity: 0.9 }).addTo(view);
          L.polyline([previous, point], { color: "#254ac2", weight: 5 }).addTo(view);
        }
        const first = index === 0;
        const last = index === points.length - 1 && !first;
        const size = first || last ? 32 : 23;
        const icon = L.divIcon({
          className: "route-pin " + (first ? "route-start" : last ? "route-end" : ""),
          iconSize: [size, size], html: first ? "A" : last ? "B" : String(index),
        });
        const label = document.createElement("span");
        label.textContent = stops[index];
        L.marker(point, { icon, title: stops[index], zIndexOffset: first || last ? 500 : 0 }).bindTooltip(label).addTo(view);
      });

      if (hasTruck && currentLatitude != null && currentLongitude != null) {
        const location: Point = [currentLatitude, currentLongitude];
        bounds.extend(location);
        const icon = L.divIcon({
          className: "route-truck", iconSize: [32, 32], iconAnchor: [16, 44],
          html: '<svg viewBox="0 0 24 24" width="20" fill="white"><path d="M1 5h13v11H1zM15 8h4l4 5v3h-8z"/><circle cx="6" cy="18" r="2.3"/><circle cx="18" cy="18" r="2.3"/></svg>',
        });
        L.marker(location, { icon, zIndexOffset: 900, keyboard: false, interactive: false }).addTo(view);
      }

      reset.current = () => {
        view.invalidateSize();
        view.fitBounds(bounds, { paddingTopLeft: [35, 56], paddingBottomRight: [48, 42], maxZoom: 14, animate: false });
      };
      reset.current();
      direction();
      view.on("zoomend", direction);
      observer = new ResizeObserver(reset.current);
      observer.observe(target);
      setState("ready");
    }
    draw(element).catch(() => { if (!disposed) setState("error"); });
    return () => {
      disposed = true;
      observer?.disconnect();
      map?.remove();
    };
  }, [currentLatitude, currentLongitude, hasPoints, hasTruck, stopCoordinates, stops]);

  if (!hasPoints) return null;
  return (
    <figure className="min-w-0">
      <div className="relative isolate overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        <div ref={container} className="h-64 w-full sm:h-[340px]" aria-label={es ? "Mapa de ruta" : "Route map"} />
        {state === "ready" ? (
          <button className="absolute top-3 right-3 z-[1000] rounded-lg bg-white px-3 py-2 text-xs font-semibold shadow" onClick={() => reset.current()}>
            {es ? "Centrar" : "Recenter"}
          </button>
        ) : <p className="absolute inset-0 z-[1000] grid place-items-center text-sm" role="status">
          {state === "error" ? (es ? "Mapa no disponible" : "Map unavailable") : (es ? "Cargando mapa…" : "Loading map…")}
        </p>}
      </div>
      <figcaption className="mt-2 text-xs text-slate-600">
        {hasRoute ? (es ? "Trayecto aproximado entre paradas" : "Approximate path between stops")
          : (es ? "Faltan coordenadas para trazar la ruta completa" : "Some stop coordinates are missing")}
        {hasTruck && (es ? " · Última posición registrada" : " · Last recorded vehicle position")}
        {tilesUnavailable && (es ? " · Mapa base no disponible" : " · Basemap unavailable")}
      </figcaption>
    </figure>
  );
}
