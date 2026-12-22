-- Optional, after the fleet schema. Populate from verified records separately.
begin;

create table if not exists public.dispatcher_vehicles (
  id text primary key,
  label text not null check (btrim(label) <> ''),
  status text not null check (status in ('in_use', 'available', 'needs_repair', 'repairing', 'off_duty'))
);

-- Preserve the existing drivers.id type without assuming text or UUID.
do $$
begin
  if to_regclass('public.dispatcher_driver_details') is null then
    create table public.dispatcher_driver_details as
      select id as driver_id from public.drivers with no data;
    alter table public.dispatcher_driver_details
      add primary key (driver_id),
      add foreign key (driver_id) references public.drivers(id) on delete cascade,
      add column duty_status text not null default 'unknown'
        check (duty_status in ('on_duty', 'off_duty', 'vacation', 'medical', 'unknown')),
      add column contract_type text not null default 'unknown'
        check (contract_type in ('direct', 'agency', 'unknown')),
      add column employer text;
  end if;
end $$;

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

create index if not exists maintenance_requests_requested_idx on public.maintenance_requests (requested_at desc);
create index if not exists maintenance_requests_vehicle_idx on public.maintenance_requests (vehicle_id);

-- No browser policies. Dispatcher permissions are checked by server code.
alter table public.dispatcher_vehicles enable row level security;
alter table public.dispatcher_driver_details enable row level security;
alter table public.maintenance_requests enable row level security;
revoke all on public.dispatcher_vehicles, public.dispatcher_driver_details, public.maintenance_requests
  from public, anon, authenticated;
grant select on public.dispatcher_vehicles, public.dispatcher_driver_details, public.maintenance_requests to service_role;
grant update (status, decided_by, decided_at, note) on public.maintenance_requests to service_role;

commit;
