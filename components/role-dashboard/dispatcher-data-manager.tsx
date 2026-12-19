"use client";

import Link from "next/link";
import { RecordCard } from "./record-card";
import { Status } from "@/components/fleet-dashboard/status";
import { routeEndpoints } from "@/components/fleet-dashboard/data";
import { type ReactNode } from "react";

import { useLanguage } from "@/components/language-provider";
import languages from "@/locales/languages.json";
import {
  deleteCargoPhotoAction,
  deleteDriverAction,
  deleteFleetAction,
  deleteShipmentAction,
  deleteShipmentStopAction,
  upsertCargoPhotoAction,
  upsertDriverAction,
  upsertFleetAction,
  upsertShipmentAction,
  upsertShipmentStopAction,
} from "@/lib/supabase/fleet-actions";
import type { DriverOption, FleetOption } from "@/lib/supabase/fleet-data";
import type { CargoPhoto, ShipmentCard } from "@/components/fleet-dashboard/types";

function Field({
  label,
  name,
  defaultValue,
  placeholder,
  required = true,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="space-y-2 text-sm font-semibold uppercase text-slate-600">
      <span>{label}</span>
      <input
        className="min-w-0 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 normal-case text-[#142238] focus:outline-2 focus:outline-rose-700 transition placeholder:text-slate-500 focus:border-rose-700 focus:bg-white"
        defaultValue={defaultValue}
        name={name}
        placeholder={placeholder}
        required={required}
        step={type === "number" ? "any" : undefined}
        type={type}
      />
    </label>
  );
}

function SelectField({
  children,
  label,
  name,
}: {
  children: ReactNode;
  label: string;
  name: string;
}) {
  return (
    <label className="space-y-2 text-sm font-semibold uppercase text-slate-600">
      <span>{label}</span>
      <select
        className="min-w-0 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 normal-case text-[#142238] focus:outline-2 focus:outline-rose-700 transition focus:border-rose-700 focus:bg-white"
        name={name}
        required
      >
        {children}
      </select>
    </label>
  );
}

function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button
      className="rounded-lg bg-rose-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_32px_rgba(239,102,124,0.22)] transition hover:bg-rose-800"
      type="submit"
    >
      {children}
    </button>
  );
}

function DeleteButton({ children }: { children: ReactNode }) {
  return (
    <button
      className="rounded-lg border border-[#f0b4c0] px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-[#fff2f5]"
      type="submit"
    >
      {children}
    </button>
  );
}

export function DispatcherDataManager({
  cargoPhotos,
  drivers,
  isDemo,
  fleets,
  shipments,
}: {
  cargoPhotos: CargoPhoto[];
  drivers: DriverOption[];
  isDemo: boolean;
  fleets: FleetOption[];
  shipments: ShipmentCard[];
}) {
  const { languageKey } = useLanguage();
  const content = languages[languageKey].roleDashboard.dispatcherData;

  const es = languageKey === "es";

  return (
    <section className="grid min-w-0 gap-4 pb-8 md:grid-cols-2 xl:grid-cols-3 text-[#142238]">
      <h2 className="col-span-full text-xl font-semibold">{es ? "Registros de flota" : "Fleet records"}</h2>
      <RecordCard kind="fleets"
        title={content.lists.fleets}
        count={fleets.length}
        editor={!isDemo && (
          <form action={upsertFleetAction} className="mt-4 space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label={content.fields.fleetId} name="id" placeholder={content.placeholders.fleetId} />
              <Field label={content.fields.label} name="label" placeholder={content.placeholders.fleetLabel} />
              <Field label={content.fields.routeName} name="route_name" placeholder={content.placeholders.routeName} />
            </div>
            <SubmitButton>{content.actions.saveFleet}</SubmitButton>
          </form>
        )}
      >
        {fleets.map((fleet) => (
          <li className="flex items-center justify-between gap-3 py-3" key={fleet.id}>
            <span>
              <span className="block font-semibold text-[#142238]">{fleet.label}</span>
              <span className="text-sm text-slate-600">{fleet.id} · {fleet.route_name}</span>
            </span>
            {!isDemo && (
              <form action={deleteFleetAction}>
                <input name="id" type="hidden" value={fleet.id} />
                <DeleteButton>{content.actions.delete}</DeleteButton>
              </form>
            )}
          </li>
        ))}
      </RecordCard>
      <RecordCard kind="drivers"
        title={content.lists.drivers}
        count={drivers.length}
        editor={!isDemo && (
          <form action={upsertDriverAction} className="mt-4 space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label={content.fields.fullName} name="full_name" placeholder={content.placeholders.driverName} />
              <Field label={content.fields.phoneNumber} name="phone_number" placeholder={content.placeholders.phoneNumber} required={false} />
              <Field label={content.fields.licenseNumber} name="license_number" placeholder={content.placeholders.licenseNumber} required={false} />
            </div>
            <SubmitButton>{content.actions.saveDriver}</SubmitButton>
          </form>
        )}
      >
        {drivers.map((driver) => (
          <li className="flex items-center justify-between gap-3 py-3" key={driver.id}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600" aria-hidden>{driver.full_name.split(" ").slice(0, 2).map(word => word[0]).join("")}</span>
            <span className="grow">
              <span className="block font-semibold text-[#142238]">{driver.full_name}</span>
              <span className="text-sm text-slate-600">{driver.phone_number || driver.license_number || (isDemo ? driver.id.replace("driver-", "") : driver.id)}</span>
            </span>
            {!isDemo && (
              <form action={deleteDriverAction}>
                <input name="id" type="hidden" value={driver.id} />
                <DeleteButton>{content.actions.delete}</DeleteButton>
              </form>
            )}
          </li>
        ))}
      </RecordCard>
      <RecordCard kind="shipments"
        title={content.lists.shipments}
        count={shipments.length}
        editor={!isDemo && (
          <form action={upsertShipmentAction} className="mt-4 space-y-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field label={content.fields.shipmentId} name="id" placeholder={content.placeholders.shipmentId} />
              <SelectField label={content.fields.fleet} name="fleet_id">
                <option value="">{content.select.fleet}</option>
                {fleets.map((fleet) => (
                  <option key={fleet.id} value={fleet.id}>
                    {fleet.label}
                  </option>
                ))}
              </SelectField>
              <SelectField label={content.fields.driver} name="driver_id">
                <option value="">{content.select.driver}</option>
                {drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.full_name}
                  </option>
                ))}
              </SelectField>
              <SelectField label={content.fields.status} name="status">
                <option value="On Route">{content.statuses.onRoute}</option>
                <option value="Waiting">{content.statuses.waiting}</option>
                <option value="Inactive">{content.statuses.inactive}</option>
              </SelectField>
              <SelectField label={content.fields.vehicle} name="vehicle_type">
                <option value="box">{content.vehicles.box}</option>
                <option value="semi">{content.vehicles.semi}</option>
                <option value="van">{content.vehicles.van}</option>
              </SelectField>
              <Field label={content.fields.currentLatitude} name="current_latitude" placeholder={content.placeholders.latitude} required={false} type="number" />
              <Field label={content.fields.currentLongitude} name="current_longitude" placeholder={content.placeholders.longitude} required={false} type="number" />
              <Field label={content.fields.averageSpeedKmh} name="average_speed_kmh" required={false} type="number" />
              <Field label={content.fields.temperatureCelsius} name="temperature_celsius" required={false} type="number" />
              <Field label={content.fields.weightKg} name="weight_kg" required={false} type="number" />
              <Field label={content.fields.fuelGallons} name="fuel_usage_gallons" required={false} type="number" />
              <Field label={content.fields.fuelCostUsd} name="fuel_cost_usd" required={false} type="number" />
              <Field label={content.fields.fuelEfficiency} name="fuel_efficiency_km_per_gallon" required={false} type="number" />
              <Field label={content.fields.distanceKm} name="distance_km" required={false} type="number" />
              <Field label={content.fields.deliveriesToday} name="deliveries_today" required={false} type="number" />
              <Field label={content.fields.etaText} name="eta_text" placeholder={content.placeholders.etaText} required={false} />
              <Field label={content.fields.timeLeft} name="time_left_text" placeholder={content.placeholders.timeLeft} required={false} />
              <Field label={content.fields.startedAt} name="started_at" required={false} type="datetime-local" />
              <Field label={content.fields.deliveredAt} name="delivered_at" required={false} type="datetime-local" />
            </div>
            <label className="block space-y-2 text-sm font-semibold uppercase text-slate-600">
              <span>{content.fields.cargoSummary}</span>
              <textarea
                className="min-h-24 min-w-0 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 normal-case text-[#142238] focus:outline-2 focus:outline-rose-700 transition placeholder:text-slate-500 focus:border-rose-700 focus:bg-white"
                name="cargo_summary"
                placeholder={content.placeholders.cargoSummary}
              />
            </label>
            <label className="flex items-center gap-3 text-sm font-semibold text-[#394150]">
              <input className="h-4 w-4 accent-rose-700" name="is_active" type="checkbox" />
              {content.actions.markActive}
            </label>
            <SubmitButton>{content.actions.saveShipment}</SubmitButton>
          </form>
        )}
      >
        {shipments.map((shipment) => (
          <li className="space-y-3 py-3" key={shipment.id}>
            <div className="flex items-start justify-between gap-3">
              <Link className="min-w-0 grow hover:text-rose-700" href={"/dispatcher/tracking/" + encodeURIComponent(shipment.id.toLowerCase())}>
                <span className="flex flex-wrap items-center justify-between gap-x-2 font-semibold">{shipment.id}<Status status={shipment.status} /></span>
                <span className="block text-slate-600">{routeEndpoints(shipment)} · {shipment.distanceKm} km</span>
              </Link>
              {!isDemo && (
                <form action={deleteShipmentAction}>
                  <input name="id" type="hidden" value={shipment.id} />
                  <DeleteButton>{content.actions.delete}</DeleteButton>
                </form>
              )}
            </div>
          </li>
        ))}
      </RecordCard>
      <RecordCard kind="stops"
        title={es ? "Paradas" : "Stops"}
        count={shipments.reduce((total, shipment) => total + shipment.stops.length, 0)}
        editor={!isDemo && (
          <form action={upsertShipmentStopAction} className="mt-4 space-y-4">
            <p className="text-sm text-slate-600">{es ? "La primera parada es el origen (A) y la última es el destino (B). Agrega coordenadas en cada parada para ver el recorrido." : "The first stop is the start (A) and the last is the destination (B). Add coordinates at every stop to see the path."}</p>
            <SelectField label={content.forms.shipment} name="shipment_id">
              <option value="">{content.select.shipment}</option>
              {shipments.map((shipment) => (
                <option key={shipment.id} value={shipment.id}>
                  {shipment.id}
                </option>
              ))}
            </SelectField>
            <div className="grid gap-4 md:grid-cols-[8rem_1fr_10rem_10rem]">
              <Field label={content.fields.order} name="stop_order" type="number" />
              <Field label={content.fields.address} name="address" placeholder={content.placeholders.address} />
              <Field label={content.fields.latitude} name="latitude" placeholder={content.placeholders.latitude} required={false} type="number" />
              <Field label={content.fields.longitude} name="longitude" placeholder={content.placeholders.longitude} required={false} type="number" />
            </div>
            <label className="flex items-center gap-3 text-sm font-semibold text-[#394150]">
              <input className="h-4 w-4 accent-rose-700" name="completed" type="checkbox" />
              {content.fields.completed}
            </label>
            <SubmitButton>{content.actions.saveStop}</SubmitButton>
          </form>
        )}
      >
        {shipments.filter(shipment => shipment.stops.length).map(shipment => (
          <li key={shipment.id} className="flex flex-wrap items-center gap-3 py-3">
            <Link className="font-semibold text-blue-800 hover:underline" href={"/dispatcher/tracking/" + encodeURIComponent(shipment.id.toLowerCase())}>{shipment.id}</Link>
            <ol className="flex min-w-0 flex-1 basis-56 flex-wrap items-center gap-2 text-slate-600">
              {shipment.stops.map((stop, index) => (
                <li key={index} className="flex flex-wrap items-center gap-2">
                  {index > 0 && <span aria-hidden className="text-slate-400">→</span>}
                  {index === 0 ? <b className="text-emerald-700">A</b> : index === shipment.stops.length - 1 ? <b className="text-rose-700">B</b> : null}
                  {stop}
                  {!isDemo && (
                    <form action={deleteShipmentStopAction}>
                      <input name="shipment_id" type="hidden" value={shipment.id} />
                      <input name="stop_order" type="hidden" value={shipment.stopOrders?.[index] ?? index + 1} />
                      <DeleteButton>{content.actions.remove}</DeleteButton>
                    </form>
                  )}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </RecordCard>
      <RecordCard kind="photos"
        title={content.lists.cargoPhotos}
        count={cargoPhotos.length}
        editor={!isDemo && (
          <form action={upsertCargoPhotoAction} className="mt-4 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={content.fields.photoId} name="id" placeholder={content.placeholders.photoId} />
              <SelectField label={content.forms.shipment} name="shipment_id">
                <option value="">{content.select.shipment}</option>
                {shipments.map((shipment) => (
                  <option key={shipment.id} value={shipment.id}>
                    {shipment.id}
                  </option>
                ))}
              </SelectField>
              <Field label={content.fields.title} name="title" placeholder={content.placeholders.photoTitle} />
              <Field label={content.fields.imageUrl} name="image_url" placeholder={content.placeholders.imageUrl} required={false} />
              <Field label={content.fields.location} name="location" placeholder={content.placeholders.address} required={false} />
              <Field label={content.fields.capturedTime} name="captured_time_text" placeholder={content.placeholders.capturedTime} required={false} />
            </div>
            <SubmitButton>{content.actions.saveCargoPhoto}</SubmitButton>
          </form>
        )}
      >
        {cargoPhotos.map((photo) => (
          <li className="flex items-center justify-between gap-3 py-3" key={photo.id}>
            <span>
              <span className="block font-semibold text-[#142238]">{photo.title}</span>
              <span className="text-sm text-slate-600">{photo.location || photo.id}</span>
            </span>
            {!isDemo && (
              <form action={deleteCargoPhotoAction}>
                <input name="id" type="hidden" value={photo.id} />
                <DeleteButton>{content.actions.delete}</DeleteButton>
              </form>
            )}
          </li>
        ))}
      </RecordCard>
    </section>
  );
}
