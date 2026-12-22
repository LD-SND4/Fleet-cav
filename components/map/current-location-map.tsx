"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap } from "leaflet";
import { drawRoad, getRoad, type RoadSource } from "./road-layer";
import { useLanguage } from "@/components/language-provider";
import type { ShipmentCard } from "@/components/fleet-dashboard/types";

type Point = [number, number];

function valid(point: Point | null | undefined): point is Point {
  return !!point && Number.isFinite(point[0]) && Number.isFinite(point[1]) &&
    Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180;
}

export function RouteMap({ shipment, expanded = false }: { shipment: ShipmentCard; expanded?: boolean }) {
  const es = useLanguage().languageKey === "es";
  const container = useRef<HTMLDivElement>(null);
  const reset = useRef<() => void>(() => {});
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [road, setRoad] = useState<"loading" | RoadSource | "missing" | "partial">("loading");
  const [tilesUnavailable, setTilesUnavailable] = useState(false);
  const { currentLatitude, currentLongitude, stopCoordinates, stops } = shipment;
  const hasRoute = stops.length > 1 && stops.every((_, i) => valid(stopCoordinates?.[i]));
  const hasTruck = currentLatitude != null && currentLongitude != null && valid([currentLatitude, currentLongitude]);
  const hasPoints = hasTruck || stopCoordinates?.some(valid);

  useEffect(() => {
    const element = container.current;
    if (!element || !hasPoints) return;
    const controller = new AbortController();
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
      // Draw only consecutive known stops. A missing waypoint must break the guide.
      const segments: Point[][] = [];
      points.forEach((point, index) => {
        const previous = points[index - 1];
        if (valid(previous) && valid(point)) segments.push([previous, point]);
      });
      const guide = L.layerGroup();
      if (segments.length) {
        const style = { dashArray: "9 12", interactive: false };
        L.polyline(segments, { ...style, color: "white", weight: 8 }).addTo(guide);
        L.polyline(segments, { ...style, color: "#254ac2", weight: 4 }).addTo(guide);
        guide.addTo(view);
      }
      setRoad(hasRoute ? "loading" : segments.length ? "partial" : "missing");
      points.forEach((point, index) => {
        if (!valid(point)) return;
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
      observer = new ResizeObserver(reset.current);
      observer.observe(target);
      setState("ready");
      if (hasRoute) {
        const route = await getRoad(shipment.id, controller.signal).catch(() => null);
        if (disposed) return;
        if (route) {
          const { path } = route;
          guide.remove();
          bounds.extend(L.latLngBounds(path));
          reset.current();
          drawRoad(L, view, path);
        }
        setRoad(route?.source ?? "missing");
      }
    }
    draw(element).catch(() => { if (!disposed) setState("error"); });
    return () => {
      disposed = true;
      controller.abort();
      observer?.disconnect();
      map?.remove();
    };
  }, [currentLatitude, currentLongitude, hasPoints, hasTruck, hasRoute, shipment.id, stopCoordinates, stops]);

  if (!hasPoints) return null;
  return (
    <figure className="min-w-0">
      <div className={"relative isolate overflow-hidden rounded-xl border border-slate-200 bg-slate-100 " +
        (expanded ? "h-72 @2xl:h-[clamp(24rem,48vh,32rem)]" : "h-64 sm:h-[340px]")}>
        <div ref={container} className="size-full" aria-label={es ? "Mapa de ruta" : "Route map"} />
        {state === "ready" ? (
          <button className="absolute top-3 right-3 z-[1000] rounded-lg bg-white px-3 py-2 text-xs font-semibold shadow" onClick={() => reset.current()}>
            {es ? "Centrar" : "Recenter"}
          </button>
        ) : <p className="absolute inset-0 z-[1000] grid place-items-center text-sm" role="status">
          {state === "error" ? (es ? "Mapa no disponible" : "Map unavailable") : (es ? "Cargando mapa…" : "Loading map…")}
        </p>}
      </div>
      <figcaption className="mt-2 text-xs text-slate-600">
        {!hasRoute ? (es ? "Faltan coordenadas de las paradas" : "Some stop coordinates are missing")
          : road === "loading" ? (es ? "Calculando recorrido…" : "Calculating route…")
          : road === "cache" ? (es ? "Ruta por carretera guardada en caché" : "Cached road route")
          : road === "osrm" ? (es ? "Ruta prevista por carretera · OSRM" : "Planned road route · OSRM")
          : (es ? "Ruta por carretera no disponible" : "Road route unavailable")}
        {state === "ready" && (road === "partial" || (hasRoute && (road === "loading" || road === "missing"))) &&
          (es ? " · Línea discontinua entre paradas, no apta para navegación" : " · Dashed lines connect stops, not for navigation")}
        {hasTruck && (es ? " · Última posición registrada" : " · Last recorded vehicle position")}
        {tilesUnavailable && (es ? " · Mapa base no disponible" : " · Basemap unavailable")}
      </figcaption>
    </figure>
  );
}
