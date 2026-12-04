-- Live driver locations.
-- Each driver gets a private link (a long random token). The driver opens it on the phone and taps "Start sharing";
-- the page sends the phone's position to the ambs-erp function, which keeps only the latest one per driver.
-- Employees (members) read the latest positions for the Drivers map. Nothing here is reachable without the
-- service role: the function checks the token (drivers) or the signed-in member (employees).
create table if not exists ambs_erp.driver_links (
  token text primary key check (length(token) between 40 and 80),
  driver_id text not null check (length(driver_id) between 1 and 120),
  created_by text,
  created_at timestamptz not null default now(),
  revoked boolean not null default false
);
create index if not exists driver_links_driver on ambs_erp.driver_links(driver_id) where not revoked;

create table if not exists ambs_erp.driver_locations (
  driver_id text primary key,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  accuracy double precision,
  speed double precision,
  heading double precision,
  at timestamptz not null default now()
);

revoke all on ambs_erp.driver_links, ambs_erp.driver_locations from public, anon, authenticated;
grant select, insert, update on ambs_erp.driver_links, ambs_erp.driver_locations to service_role;
alter table ambs_erp.driver_links enable row level security;
alter table ambs_erp.driver_locations enable row level security;

-- The driver's link: the current one, or a new one (p_renew revokes the old links of that driver).
create or replace function public.ambs_erp_driver_link(p_email text, p_driver text, p_renew boolean default false)
returns text language plpgsql security invoker set search_path = ''
as $$
declare v_token text;
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled) then
    return null;
  end if;
  if p_renew then
    update ambs_erp.driver_links set revoked = true where driver_id = p_driver and not revoked;
  else
    select l.token into v_token from ambs_erp.driver_links l
     where l.driver_id = p_driver and not l.revoked order by l.created_at desc limit 1;
    if v_token is not null then return v_token; end if;
  end if;
  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into ambs_erp.driver_links(token, driver_id, created_by) values (v_token, p_driver, lower(p_email));
  return v_token;
end;
$$;

-- A position from the driver's phone; true when the link is valid.
create or replace function public.ambs_erp_driver_ping(p_token text, p_lat double precision, p_lng double precision,
  p_accuracy double precision, p_speed double precision, p_heading double precision)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare v_driver text;
begin
  select l.driver_id into v_driver from ambs_erp.driver_links l where l.token = p_token and not l.revoked;
  if v_driver is null then return false; end if;
  insert into ambs_erp.driver_locations(driver_id, lat, lng, accuracy, speed, heading, at)
  values (v_driver, p_lat, p_lng, p_accuracy, p_speed, p_heading, now())
  on conflict (driver_id) do update set lat = excluded.lat, lng = excluded.lng, accuracy = excluded.accuracy,
    speed = excluded.speed, heading = excluded.heading, at = now();
  return true;
end;
$$;

-- Latest position of every driver, for signed-in members only (null otherwise).
create or replace function public.ambs_erp_driver_locations(p_email text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_agg(jsonb_build_object('driverId', d.driver_id, 'lat', d.lat, 'lng', d.lng,
           'accuracy', d.accuracy, 'speed', d.speed, 'heading', d.heading, 'at', d.at))
           from ambs_erp.driver_locations d), '[]'::jsonb)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

revoke all on function public.ambs_erp_driver_link(text, text, boolean),
  public.ambs_erp_driver_ping(text, double precision, double precision, double precision, double precision, double precision),
  public.ambs_erp_driver_locations(text) from public, anon, authenticated;
grant execute on function public.ambs_erp_driver_link(text, text, boolean),
  public.ambs_erp_driver_ping(text, double precision, double precision, double precision, double precision, double precision),
  public.ambs_erp_driver_locations(text) to service_role;
