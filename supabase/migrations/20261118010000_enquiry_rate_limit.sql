begin;

create table if not exists public.enquiry_rate_limits (
  key_hash text primary key check (key_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1 check (request_count between 1 and 1000)
);

alter table public.enquiry_rate_limits enable row level security;
revoke all on public.enquiry_rate_limits from public, anon, authenticated;

create or replace function public.cbg_allow_enquiry(p_key_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  if p_key_hash !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  insert into public.enquiry_rate_limits (key_hash, window_started_at, request_count)
  values (p_key_hash, pg_catalog.now(), 1)
  on conflict (key_hash) do update
  set
    request_count = case
      when public.enquiry_rate_limits.window_started_at < pg_catalog.now() - interval '1 hour' then 1
      else public.enquiry_rate_limits.request_count + 1
    end,
    window_started_at = case
      when public.enquiry_rate_limits.window_started_at < pg_catalog.now() - interval '1 hour' then pg_catalog.now()
      else public.enquiry_rate_limits.window_started_at
    end
  returning request_count into current_count;

  return current_count <= 5;
end;
$$;

revoke all on function public.cbg_allow_enquiry(text) from public, anon, authenticated;
grant execute on function public.cbg_allow_enquiry(text) to service_role;

commit;
