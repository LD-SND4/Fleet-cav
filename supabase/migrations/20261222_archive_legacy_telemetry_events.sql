-- Preserve any legacy telemetry and driver events before a future data refresh.
begin;

create table if not exists fleet_cav_legacy.vehicle_telemetry as table public.vehicle_telemetry with no data;
create table if not exists fleet_cav_legacy.driver_events as table public.driver_events with no data;

insert into fleet_cav_legacy.vehicle_telemetry
select t.* from public.vehicle_telemetry t
where t.shipment_id like 'SHP-%'
  and not exists (select 1 from fleet_cav_legacy.vehicle_telemetry old where old.id = t.id);

insert into fleet_cav_legacy.driver_events
select e.* from public.driver_events e
where e.shipment_id like 'SHP-%'
  and not exists (select 1 from fleet_cav_legacy.driver_events old where old.id = e.id);

commit;
