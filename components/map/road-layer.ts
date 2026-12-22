import { decode } from "@mapbox/polyline";
import type { Map as LeafletMap } from "leaflet";

export type RoadSource = "osrm" | "cache";
type Road = { path: [number, number][]; source: RoadSource };

export async function getRoad(id: string, signal: AbortSignal): Promise<Road | null> {
  const response = await fetch("/api/road-route?shipment=" + encodeURIComponent(id), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  });
  if (!response.ok) return null;
  const { geometry, source } = await response.json();
  if (typeof geometry !== "string" || (source !== "osrm" && source !== "cache")) return null;
  const path = decode(geometry);
  return path.length > 1 && path.every(([lat, lng]) => Math.abs(lat) <= 90 && Math.abs(lng) <= 180) ? { path, source } : null;
}

export function drawRoad(L: typeof import("leaflet"), view: LeafletMap, path: [number, number][]) {
  L.polyline(path, { color: "white", weight: 9, opacity: 0.9, interactive: false }).addTo(view);
  L.polyline(path, { color: "#254ac2", weight: 5, interactive: false }).addTo(view);
  const arrows = L.layerGroup().addTo(view);
  // Space chevrons by screen distance along the road, including after zooming or panning.
  function direction() {
    arrows.clearLayers();
    const box = view.getBounds();
    let a = view.project(path[0]);
    let remaining = 55;
    for (let i = 1; i < path.length; i++) {
      const b = view.project(path[i]);
      const length = a.distanceTo(b);
      if (!length) continue;
      for (; remaining <= length; remaining += 110) {
        const position = view.unproject(a.add(b.subtract(a).multiplyBy(remaining / length)));
        if (!box.contains(position)) continue;
        const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        const icon = L.divIcon({
          className: "route-arrow", iconSize: [16, 16],
          html: '<svg viewBox="0 0 16 16" style="transform:rotate(' + angle + 'deg)"><path d="M4 1l8 7-8 7" stroke="#254ac2" stroke-width="6" fill="none"/><path d="M4 1l8 7-8 7" stroke="white" stroke-width="3" fill="none"/></svg>',
        });
        L.marker(position, { icon, interactive: false, keyboard: false, zIndexOffset: -1000 }).addTo(arrows);
      }
      remaining -= length;
      a = b;
    }
  }
  view.on("moveend", direction);
  direction();
}
