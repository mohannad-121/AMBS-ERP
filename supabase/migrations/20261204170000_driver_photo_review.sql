-- Delivery photo approval.
-- The driver's photo now waits for the office: status pending -> approved / denied. The live location stays open
-- while it waits; Approve closes it (the office then marks the trip delivered), Deny tells the driver (with a reason)
-- and the office talks to them on WhatsApp. The driver's page asks for the decision with its link token.
alter table ambs_erp.driver_photos
  add column if not exists status text not null default 'pending',
  add column if not exists decided_by text,
  add column if not exists decided_at timestamptz,
  add column if not exists review_note text;
alter table ambs_erp.driver_photos drop constraint if exists driver_photos_status_check;
alter table ambs_erp.driver_photos add constraint driver_photos_status_check check (status in ('pending', 'approved', 'denied'));
alter table ambs_erp.driver_photos drop constraint if exists driver_photos_note_check;
alter table ambs_erp.driver_photos add constraint driver_photos_note_check check (review_note is null or length(review_note) <= 500);
-- photos sent before approvals existed already closed the trip's sharing: they count as approved
update ambs_erp.driver_photos set status = 'approved', decided_at = coalesce(decided_at, at) where decided_at is null and status = 'pending';
grant update on ambs_erp.driver_photos to service_role;
create index if not exists driver_photos_pending on ambs_erp.driver_photos(at) where status = 'pending';

-- The driver finishes: a photo waits for approval (sharing stays open); no photo (Stop sharing) closes the sharing.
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
  else
    update ambs_erp.driver_locations set ended_at = now() where driver_id = v_driver;
  end if;
  return true;
end;
$$;

-- What the driver's page needs to know: the decision on the driver's latest photo, and whether sharing is closed.
create or replace function public.ambs_erp_driver_state(p_token text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'photo', (select jsonb_build_object('id', p.id, 'status', p.status, 'note', p.review_note, 'at', p.at, 'decidedAt', p.decided_at)
                from ambs_erp.driver_photos p where p.driver_id = l.driver_id order by p.at desc limit 1),
    'ended', coalesce((select d.ended_at is not null from ambs_erp.driver_locations d where d.driver_id = l.driver_id), false))
  from ambs_erp.driver_links l where l.token = p_token and not l.revoked;
$$;

-- Photos waiting for approval (without the image, for the office's bell), members only.
create or replace function public.ambs_erp_driver_pending(p_email text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'driverId', p.driver_id, 'tripId', p.trip_id,
           'lat', p.lat, 'lng', p.lng, 'at', p.at) order by p.at)
           from ambs_erp.driver_photos p where p.status = 'pending'), '[]'::jsonb)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

-- One photo with its image, members only.
create or replace function public.ambs_erp_driver_photo(p_email text, p_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select (select jsonb_build_object('id', p.id, 'driverId', p.driver_id, 'tripId', p.trip_id, 'photo', p.photo, 'lat', p.lat,
           'lng', p.lng, 'at', p.at, 'status', p.status, 'decidedBy', p.decided_by, 'decidedAt', p.decided_at, 'note', p.review_note)
           from ambs_erp.driver_photos p where p.id = p_id)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

-- Photos of one trip (or the latest 20 of one driver) with their decision, members only.
create or replace function public.ambs_erp_driver_photos(p_email text, p_trip text, p_driver text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'driverId', x.driver_id, 'tripId', x.trip_id,
           'photo', x.photo, 'lat', x.lat, 'lng', x.lng, 'at', x.at, 'status', x.status, 'decidedBy', x.decided_by,
           'decidedAt', x.decided_at, 'note', x.review_note) order by x.at desc)
           from (select * from ambs_erp.driver_photos p
                  where (p_trip is not null and p.trip_id = p_trip) or (p_trip is null and p.driver_id = p_driver)
                  order by p.at desc limit 20) x), '[]'::jsonb)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

-- The office decides (not the view-only owner). Approve closes the driver's live location.
-- Returns the photo's driver / trip / status, or null without access; a photo decided before keeps its decision.
create or replace function public.ambs_erp_driver_review(p_email text, p_id uuid, p_approve boolean, p_note text)
returns jsonb language plpgsql security invoker set search_path = ''
as $$
declare v ambs_erp.driver_photos%rowtype;
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role <> 'owner') then
    return null;
  end if;
  select * into v from ambs_erp.driver_photos where id = p_id for update;
  if not found then return jsonb_build_object('missing', true); end if;
  if v.status = 'pending' then
    update ambs_erp.driver_photos set status = case when p_approve then 'approved' else 'denied' end,
      decided_by = lower(p_email), decided_at = now(), review_note = nullif(left(coalesce(p_note, ''), 500), '')
     where id = p_id returning * into v;
    if p_approve then update ambs_erp.driver_locations set ended_at = now() where driver_id = v.driver_id; end if;
  end if;
  return jsonb_build_object('id', v.id, 'driverId', v.driver_id, 'tripId', v.trip_id, 'status', v.status,
    'decidedBy', v.decided_by, 'decidedAt', v.decided_at);
end;
$$;

revoke all on function public.ambs_erp_driver_state(text), public.ambs_erp_driver_pending(text),
  public.ambs_erp_driver_photo(text, uuid), public.ambs_erp_driver_review(text, uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.ambs_erp_driver_state(text), public.ambs_erp_driver_pending(text),
  public.ambs_erp_driver_photo(text, uuid), public.ambs_erp_driver_review(text, uuid, boolean, text) to service_role;
