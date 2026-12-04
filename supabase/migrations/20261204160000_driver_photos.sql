-- Delivery photo from the driver + closing the live location.
-- On the driver's page (driver.html) the driver takes a photo at the delivery and taps "Approve & finish":
-- the photo is kept with the trip (when the link came from the trip's WhatsApp message) and the live location
-- is closed (ended_at), so the driver no longer shows on the Drivers map.
alter table ambs_erp.driver_locations add column if not exists ended_at timestamptz;

create table if not exists ambs_erp.driver_photos (
  id uuid primary key default gen_random_uuid(),
  driver_id text not null,
  trip_id text check (trip_id is null or length(trip_id) between 1 and 120),
  photo text not null check (photo like 'data:image/jpeg;base64,%' and length(photo) <= 3000000),
  lat double precision,
  lng double precision,
  at timestamptz not null default now()
);
create index if not exists driver_photos_trip on ambs_erp.driver_photos(trip_id);
create index if not exists driver_photos_driver on ambs_erp.driver_photos(driver_id, at desc);
revoke all on ambs_erp.driver_photos from public, anon, authenticated;
grant select, insert on ambs_erp.driver_photos to service_role;
alter table ambs_erp.driver_photos enable row level security;

-- a new position re-opens the live location
create or replace function public.ambs_erp_driver_ping(p_token text, p_lat double precision, p_lng double precision,
  p_accuracy double precision, p_speed double precision, p_heading double precision)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare v_driver text;
begin
  select l.driver_id into v_driver from ambs_erp.driver_links l where l.token = p_token and not l.revoked;
  if v_driver is null then return false; end if;
  insert into ambs_erp.driver_locations(driver_id, lat, lng, accuracy, speed, heading, at, ended_at)
  values (v_driver, p_lat, p_lng, p_accuracy, p_speed, p_heading, now(), null)
  on conflict (driver_id) do update set lat = excluded.lat, lng = excluded.lng, accuracy = excluded.accuracy,
    speed = excluded.speed, heading = excluded.heading, at = now(), ended_at = null;
  return true;
end;
$$;

-- The driver finishes: optional photo (kept with the trip), then the live location is closed.
create or replace function public.ambs_erp_driver_finish(p_token text, p_trip text, p_photo text,
  p_lat double precision, p_lng double precision)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare v_driver text;
begin
  select l.driver_id into v_driver from ambs_erp.driver_links l where l.token = p_token and not l.revoked;
  if v_driver is null then return false; end if;
  if p_photo is not null then
    insert into ambs_erp.driver_photos(driver_id, trip_id, photo, lat, lng) values (v_driver, nullif(p_trip, ''), p_photo, p_lat, p_lng);
  end if;
  update ambs_erp.driver_locations set ended_at = now() where driver_id = v_driver;
  return true;
end;
$$;

-- Latest position of every driver (with ended_at), for signed-in members only.
create or replace function public.ambs_erp_driver_locations(p_email text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_agg(jsonb_build_object('driverId', d.driver_id, 'lat', d.lat, 'lng', d.lng,
           'accuracy', d.accuracy, 'speed', d.speed, 'heading', d.heading, 'at', d.at, 'endedAt', d.ended_at))
           from ambs_erp.driver_locations d), '[]'::jsonb)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

-- Delivery photos of one trip (or the latest 20 of one driver), for signed-in members only.
create or replace function public.ambs_erp_driver_photos(p_email text, p_trip text, p_driver text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'driverId', x.driver_id, 'tripId', x.trip_id,
           'photo', x.photo, 'lat', x.lat, 'lng', x.lng, 'at', x.at) order by x.at desc)
           from (select * from ambs_erp.driver_photos p
                  where (p_trip is not null and p.trip_id = p_trip) or (p_trip is null and p.driver_id = p_driver)
                  order by p.at desc limit 20) x), '[]'::jsonb)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

revoke all on function public.ambs_erp_driver_finish(text, text, text, double precision, double precision),
  public.ambs_erp_driver_photos(text, text, text) from public, anon, authenticated;
grant execute on function public.ambs_erp_driver_finish(text, text, text, double precision, double precision),
  public.ambs_erp_driver_photos(text, text, text) to service_role;
