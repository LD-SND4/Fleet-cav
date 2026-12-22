-- Enforce a consistent approval state for dispatcher maintenance requests.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.maintenance_requests'::regclass
      and conname = 'maintenance_requests_decision_consistency'
  ) then
    alter table public.maintenance_requests
      add constraint maintenance_requests_decision_consistency check (
        (status = 'pending' and decided_at is null and decided_by is null and note is null)
        or (status <> 'pending' and decided_at >= requested_at and decided_at is not null and decided_by is not null)
      );
  end if;
end $$;
