"use client";

import { useState } from "react";
import type { ShipmentCard } from "@/components/fleet-dashboard/types";
import { useLanguage } from "@/components/language-provider";
import { calculateTripCost } from "@/lib/trip-cost";

type Props = { shipments: ShipmentCard[]; initialShipment: ShipmentCard };
const fieldStyle = "mt-2 block min-w-0 max-w-full w-full truncate rounded-lg border border-slate-300 bg-white p-3 font-normal focus:outline-2 focus:outline-rose-600";

export function TripCostEstimator({ shipments, initialShipment }: Props) {
  const { languageKey } = useLanguage();
  const [selected, setSelected] = useState(initialShipment.id);
  const shipment = shipments.find((item) => item.id === selected) ?? initialShipment;
  const es = languageKey === "es";

  return (
    <section className="min-w-0 max-w-full space-y-5 rounded-3xl border border-slate-200 bg-white p-5 text-slate-900 sm:p-6">
      <div>
        <h2 className="pr-8 text-xl font-semibold">{es ? "Costo estimado del viaje" : "Trip cost estimate"}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {es ? "Los cambios no se guardan y se reinician al cambiar de envío." : "Changes are temporary and reset when you switch shipments."}
        </p>
      </div>
      <label className="block min-w-0 text-sm font-semibold">
        {es ? "Envío" : "Shipment"}
        <select className={fieldStyle} value={shipment.id} onChange={(event) => setSelected(event.target.value)}>
          {shipments.map((item) => (
            <option key={item.id} value={item.id}>{item.fleetLabel} · {item.routeName}</option>
          ))}
        </select>
      </label>
      <Expenses key={shipment.id} shipment={shipment} es={es} />
    </section>
  );
}

function Expenses({ shipment, es }: { shipment: ShipmentCard; es: boolean }) {
  const base = calculateTripCost(shipment);
  const defaultPrice = base.pricePerLiter?.toFixed(4) ?? "";
  const [values, setValues] = useState({
    price: defaultPrice,
    tolls: "0",
    other: "0",
  });
  const labels = {
    price: es ? "Combustible (USD/L)" : "Fuel (USD/L)",
    tolls: es ? "Peajes (USD)" : "Tolls (USD)",
    other: es ? "Otros gastos (USD)" : "Other expenses (USD)",
  };
  const valid = (value: string) => value !== "" && Number.isFinite(Number(value)) && Number(value) >= 0;
  const price = values.price === defaultPrice ? undefined : Number(values.price);
  const estimate = valid(values.tolls) && valid(values.other) && (base.liters === 0 || valid(values.price))
    ? calculateTripCost(shipment, price, Number(values.tolls), Number(values.other))
    : null;
  const locale = es ? "es-VE" : "en-US";
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "USD", currencyDisplay: "code" });
  const quantity = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });

  return (
    <>
      <p className="break-words text-sm text-slate-700">
        {shipment.cargoSummary} · {quantity.format(shipment.weightKg)} kg · {quantity.format(shipment.distanceKm)} km · {quantity.format(base.liters)} L
      </p>
      {!base.liters && (
        <p className="text-sm text-slate-600">
          {es
            ? "Sin litros registrados, se usa el costo de combustible registrado y se desactiva el precio por litro."
            : "No liters recorded. The estimate uses the recorded fuel cost, so the price per liter is disabled."}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        {(["price", "tolls", "other"] as const).map((key) => (
          <label key={key} className="min-w-0 text-sm font-semibold">
            {labels[key]}
            <input
              className={fieldStyle}
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              disabled={key === "price" && !base.liters}
              placeholder={key === "price" && !base.liters ? (es ? "Sin consumo" : "No fuel usage") : undefined}
              required
              aria-invalid={!(key === "price" && !base.liters) && !valid(values[key])}
              value={values[key]}
              onChange={(event) => setValues({ ...values, [key]: event.target.value })}
            />
          </label>
        ))}
      </div>
      <div aria-live="polite" className="rounded-xl bg-slate-50 p-4 text-sm">
        {estimate ? (
          <dl className="grid gap-3 break-words tabular-nums sm:grid-cols-3">
            <div><dt>{es ? "Combustible" : "Fuel cost"}</dt><dd className="font-semibold">{money.format(estimate.fuel)}</dd></div>
            <div><dt>Total</dt><dd className="font-bold text-rose-800">{money.format(estimate.total)}</dd></div>
            <div><dt>{es ? "Costo por km" : "Cost per km"}</dt><dd className="font-semibold">{estimate.perKm === null ? "—" : money.format(estimate.perKm)}</dd></div>
          </dl>
        ) : (
          <p className="text-rose-800">{es ? "Ingresa importes de cero o más en todos los campos." : "Enter zero or more in each field."}</p>
        )}
      </div>
    </>
  );
}
