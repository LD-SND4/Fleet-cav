-- Fleet-cav Venezuela context seed.
-- Archives the known placeholder records, then inserts the local synthetic
-- operations dataset with stable business identifiers.
begin;

create schema if not exists fleet_cav_legacy;
revoke all on schema fleet_cav_legacy from public, anon, authenticated;

create table if not exists fleet_cav_legacy.fleets as table public.fleets with no data;
create table if not exists fleet_cav_legacy.drivers as table public.drivers with no data;
create table if not exists fleet_cav_legacy.shipments as table public.shipments with no data;
create table if not exists fleet_cav_legacy.shipment_stops as table public.shipment_stops with no data;
create table if not exists fleet_cav_legacy.cargo_photos as table public.cargo_photos with no data;
create table if not exists fleet_cav_legacy.vehicle_telemetry as table public.vehicle_telemetry with no data;
create table if not exists fleet_cav_legacy.driver_events as table public.driver_events with no data;

insert into fleet_cav_legacy.fleets
select f.* from public.fleets f
where f.id like 'FLT-%'
  and not exists (select 1 from fleet_cav_legacy.fleets old where old.id = f.id);
insert into fleet_cav_legacy.drivers
select d.* from public.drivers d
where d.full_name in ('Michael Torres', 'Sarah Mitchell', 'Daniel Rivera', 'Emily Carter', 'James Walker')
  and not exists (select 1 from fleet_cav_legacy.drivers old where old.id = d.id);
insert into fleet_cav_legacy.shipments
select s.* from public.shipments s
where s.id like 'SHP-%'
  and not exists (select 1 from fleet_cav_legacy.shipments old where old.id = s.id);
insert into fleet_cav_legacy.shipment_stops
select s.* from public.shipment_stops s
where s.shipment_id like 'SHP-%'
  and not exists (
    select 1 from fleet_cav_legacy.shipment_stops old
    where old.shipment_id = s.shipment_id and old.stop_order = s.stop_order
  );
insert into fleet_cav_legacy.cargo_photos
select p.* from public.cargo_photos p
where p.shipment_id like 'SHP-%'
  and not exists (select 1 from fleet_cav_legacy.cargo_photos old where old.id = p.id);
insert into fleet_cav_legacy.vehicle_telemetry
select t.* from public.vehicle_telemetry t
where t.shipment_id like 'SHP-%'
  and not exists (select 1 from fleet_cav_legacy.vehicle_telemetry old where old.id = t.id);
insert into fleet_cav_legacy.driver_events
select e.* from public.driver_events e
where e.shipment_id like 'SHP-%'
  and not exists (select 1 from fleet_cav_legacy.driver_events old where old.id = e.id);

delete from public.cargo_photos where shipment_id like 'SHP-%';
delete from public.shipment_stops where shipment_id like 'SHP-%';
delete from public.vehicle_telemetry where shipment_id like 'SHP-%';
delete from public.driver_events where shipment_id like 'SHP-%';
delete from public.shipments where id like 'SHP-%';
delete from public.fleets where id like 'FLT-%';
delete from public.drivers
where full_name in ('Michael Torres', 'Sarah Mitchell', 'Daniel Rivera', 'Emily Carter', 'James Walker');

insert into public.fleets (id, label, route_name) values
  ('VE-01', 'Caracas Centro', 'Caracas · Distrito Capital'),
  ('VE-02', 'Aragua', 'Maracay → La Victoria · Aragua'),
  ('VE-03', 'Occidente', 'Caracas → Maracaibo · Zulia'),
  ('VE-04', 'Oriente', 'Barcelona → Ciudad Guayana · Bolívar'),
  ('VE-05', 'Puerto Cabello', 'Valencia → Puerto Cabello · Carabobo')
on conflict (id) do update set
  label = excluded.label,
  route_name = excluded.route_name;

insert into public.drivers (full_name, phone_number, license_number) values
  ('Ana Rivero', '+58 400 000 0001', 'VE-D-0001'),
  ('Bruno Pérez', '+58 400 000 0002', 'VE-D-0002'),
  ('Camila Reyes', '+58 400 000 0003', 'VE-D-0003'),
  ('Diego Lunares', '+58 400 000 0004', 'VE-D-0004'),
  ('Elena Díaz', '+58 400 000 0005', 'VE-D-0005')
on conflict (full_name) do update set
  phone_number = excluded.phone_number,
  license_number = excluded.license_number;

insert into public.shipments (
  id, fleet_id, driver_id, cargo_summary, weight_kg, fuel_usage_gallons,
  fuel_cost_usd, distance_km, deliveries_today, status, eta_text,
  time_left_text, vehicle_type, is_active, created_at, current_latitude,
  current_longitude, average_speed_kmh, fuel_efficiency_km_per_gallon,
  started_at, delivered_at, updated_at
)
select v.id, v.fleet_id, d.id, v.cargo_summary, v.weight_kg, v.fuel_usage_gallons,
  v.fuel_cost_usd, v.distance_km, v.deliveries_today, v.status, v.eta_text,
  v.time_left_text, v.vehicle_type, v.is_active, now() - v.age, v.current_latitude,
  v.current_longitude, v.average_speed_kmh, v.fuel_efficiency_km_per_gallon,
  case when v.status = 'Waiting' then null else now() - v.age + interval '15 minutes' end,
  case when v.status = 'Inactive' then now() - interval '2 hours' else null end,
  now()
from (values
  ('CCS-101', 'VE-01', 'Ana Rivero', 'Cajas de pan artesanal', 420, 0.9::numeric, 1.71::numeric, 18, 4, 'On Route', '10:35', '25 min', 'van', true, interval '1 hour', 21::numeric, 20::numeric, 10.505::numeric, -66.906::numeric, interval '1 hour'),
  ('ARA-202', 'VE-02', 'Bruno Pérez', 'Productos lácteos refrigerados', 2800, 2.8::numeric, 5.32::numeric, 42, 2, 'Waiting', '11:05', '55 min', 'box', false, interval '2 hours', 0::numeric, 15::numeric, 10.224::numeric, -67.476::numeric, interval '2 hours'),
  ('ZUL-303', 'VE-03', 'Camila Reyes', 'Paletas de harina de maíz', 18400, 89.4::numeric, 169.86::numeric, 715, 2, 'On Route', '16:10', '6 h', 'semi', true, interval '3 hours', 64::numeric, 8::numeric, 10.063::numeric, -69.336::numeric, interval '3 hours'),
  ('ORI-404', 'VE-04', 'Diego Lunares', 'Repuestos industriales', 12900, 48.3::numeric, 91.77::numeric, 435, 1, 'On Route', '15:10', '5 h', 'semi', true, interval '4 hours', 58::numeric, 9::numeric, 8.887::numeric, -64.245::numeric, interval '4 hours'),
  ('CAR-505', 'VE-05', 'Elena Díaz', 'Envases de cartón', 1750, 4.1::numeric, 7.79::numeric, 58, 3, 'Inactive', '09:45', '0 min', 'box', false, interval '5 hours', 0::numeric, 14::numeric, 10.472::numeric, -68.012::numeric, interval '5 hours')
) as v(id, fleet_id, driver_name, cargo_summary, weight_kg, fuel_usage_gallons, fuel_cost_usd,
       distance_km, deliveries_today, status, eta_text, time_left_text, vehicle_type, is_active,
       age, average_speed_kmh, fuel_efficiency_km_per_gallon, current_latitude, current_longitude, started_age)
join public.drivers d on d.full_name = v.driver_name
on conflict (id) do update set
  fleet_id = excluded.fleet_id,
  driver_id = excluded.driver_id,
  cargo_summary = excluded.cargo_summary,
  weight_kg = excluded.weight_kg,
  fuel_usage_gallons = excluded.fuel_usage_gallons,
  fuel_cost_usd = excluded.fuel_cost_usd,
  distance_km = excluded.distance_km,
  deliveries_today = excluded.deliveries_today,
  status = excluded.status,
  eta_text = excluded.eta_text,
  time_left_text = excluded.time_left_text,
  vehicle_type = excluded.vehicle_type,
  is_active = excluded.is_active,
  current_latitude = excluded.current_latitude,
  current_longitude = excluded.current_longitude,
  average_speed_kmh = excluded.average_speed_kmh,
  fuel_efficiency_km_per_gallon = excluded.fuel_efficiency_km_per_gallon,
  started_at = excluded.started_at,
  delivered_at = excluded.delivered_at,
  updated_at = now();

insert into public.shipment_stops (shipment_id, address, stop_order, latitude, longitude, completed) values
  ('CCS-101', 'Catia, Distrito Capital', 1, 10.516, -66.947, true),
  ('CCS-101', 'La Candelaria, Distrito Capital', 2, 10.505, -66.903, false),
  ('CCS-101', 'Los Chaguaramos, Distrito Capital', 3, 10.483, -66.889, false),
  ('ARA-202', 'Maracay, Aragua', 1, 10.247, -67.596, false),
  ('ARA-202', 'Turmero, Aragua', 2, 10.229, -67.473, false),
  ('ARA-202', 'La Victoria, Aragua', 3, 10.228, -67.332, false),
  ('ZUL-303', 'Caracas, Distrito Capital', 1, 10.505, -66.914, true),
  ('ZUL-303', 'Valencia, Carabobo', 2, 10.162, -68.008, false),
  ('ZUL-303', 'Barquisimeto, Lara', 3, 10.063, -69.336, false),
  ('ZUL-303', 'Carora, Lara', 4, 10.175, -70.081, false),
  ('ZUL-303', 'Maracaibo, Zulia', 5, 10.642, -71.612, false),
  ('ORI-404', 'Barcelona, Anzoátegui', 1, 10.136, -64.686, true),
  ('ORI-404', 'El Tigre, Anzoátegui', 2, 8.887, -64.245, false),
  ('ORI-404', 'Ciudad Bolívar, Bolívar', 3, 8.122, -63.550, false),
  ('ORI-404', 'Ciudad Guayana, Bolívar', 4, 8.353, -62.652, false),
  ('CAR-505', 'Valencia, Carabobo', 1, 10.162, -68.008, true),
  ('CAR-505', 'Naguanagua, Carabobo', 2, 10.256, -68.018, true),
  ('CAR-505', 'Puerto Cabello, Carabobo', 3, 10.472, -68.012, true)
on conflict (shipment_id, stop_order) do update set
  address = excluded.address,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  completed = excluded.completed;

create table if not exists public.dispatcher_vehicles (
  id text primary key,
  label text not null check (btrim(label) <> ''),
  status text not null check (status in ('in_use', 'available', 'needs_repair', 'repairing', 'off_duty'))
);
alter table public.dispatcher_vehicles enable row level security;
revoke all on public.dispatcher_vehicles from public, anon, authenticated;
grant select on public.dispatcher_vehicles to service_role;

insert into public.dispatcher_vehicles (id, label, status) values
  ('VE-01', 'Caracas Centro · Van', 'in_use'),
  ('VE-02', 'Aragua · Furgón', 'available'),
  ('VE-03', 'Occidente · Gandola', 'in_use'),
  ('VE-04', 'Oriente · Gandola', 'in_use'),
  ('VE-05', 'Puerto Cabello · Furgón', 'off_duty'),
  ('VE-606', 'Miranda · Furgón', 'needs_repair'),
  ('VE-707', 'Lara · Camión', 'repairing'),
  ('VE-808', 'Zulia · Gandola', 'off_duty'),
  ('VE-909', 'Mérida · Camión', 'needs_repair')
on conflict (id) do update set label = excluded.label, status = excluded.status;

create table if not exists public.dispatcher_driver_details (
  driver_id uuid primary key references public.drivers(id) on delete cascade,
  duty_status text not null default 'unknown' check (duty_status in ('on_duty', 'off_duty', 'vacation', 'medical', 'unknown')),
  contract_type text not null default 'unknown' check (contract_type in ('direct', 'agency', 'unknown')),
  employer text
);
alter table public.dispatcher_driver_details enable row level security;
revoke all on public.dispatcher_driver_details from public, anon, authenticated;
grant select on public.dispatcher_driver_details to service_role;

insert into public.dispatcher_driver_details (driver_id, duty_status, contract_type, employer)
select d.id, x.duty_status, x.contract_type, x.employer
from (values
  ('Ana Rivero', 'on_duty', 'direct', 'Fleet-cav'),
  ('Bruno Pérez', 'on_duty', 'agency', 'Rutas Demo'),
  ('Camila Reyes', 'on_duty', 'direct', 'Fleet-cav'),
  ('Diego Lunares', 'on_duty', 'agency', 'Rutas Demo'),
  ('Elena Díaz', 'off_duty', 'direct', 'Fleet-cav')
) as x(full_name, duty_status, contract_type, employer)
join public.drivers d on d.full_name = x.full_name
on conflict (driver_id) do update set
  duty_status = excluded.duty_status,
  contract_type = excluded.contract_type,
  employer = excluded.employer;

create table if not exists public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  vehicle_id text not null references public.dispatcher_vehicles(id),
  description text not null check (btrim(description) <> ''),
  cost_usd numeric(12,2) not null check (cost_usd >= 0 and cost_usd <> 'NaN'::numeric),
  status text not null default 'pending' check (status in ('pending', 'approved', 'denied')),
  requested_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references auth.users(id),
  note text check (length(note) <= 500),
  check (
    (status = 'pending' and decided_at is null and decided_by is null and note is null)
    or (status <> 'pending' and decided_at >= requested_at and decided_at is not null and decided_by is not null)
  )
);
alter table public.maintenance_requests enable row level security;
revoke all on public.maintenance_requests from public, anon, authenticated;
grant select on public.maintenance_requests to service_role;
grant update (status, decided_by, decided_at, note) on public.maintenance_requests to service_role;

insert into public.maintenance_requests (vehicle_id, description, cost_usd, status, requested_at)
select 'VE-606', 'Cambio de pastillas de freno', 185, 'pending', now() - interval '2 hours'
where not exists (
  select 1 from public.maintenance_requests
  where vehicle_id = 'VE-606' and status = 'pending'
);
insert into public.maintenance_requests (vehicle_id, description, cost_usd, status, requested_at)
select 'VE-909', 'Reemplazo de bomba de agua', 320, 'pending', now() - interval '10 hours'
where not exists (
  select 1 from public.maintenance_requests
  where vehicle_id = 'VE-909' and status = 'pending'
);

create index if not exists maintenance_requests_requested_idx on public.maintenance_requests (requested_at desc);
create index if not exists maintenance_requests_vehicle_idx on public.maintenance_requests (vehicle_id);

commit;
