-- Cancelling a trip after it was accepted (an accident, a breakdown…), by the driver or by the office, with a reason.
-- driver_cancelled: the driver cancelled from the phone (live sharing closes). office_cancelled: the office cancelled;
-- the driver's page sees it, stops sharing and shows the reason.
alter table ambs_erp.trip_offers drop constraint if exists trip_offers_status_check;
alter table ambs_erp.trip_offers add constraint trip_offers_status_check
  check (status in ('pending', 'accepted', 'declined', 'cancelled', 'driver_cancelled', 'office_cancelled'));
alter table ambs_erp.trip_offers add column if not exists cancel_reason text check (cancel_reason is null or length(cancel_reason) <= 300);

-- The driver cancels an accepted (or still pending) trip, with the live-location link token and the trip id.
create or replace function public.ambs_erp_trip_driver_cancel(p_link text, p_trip text, p_reason text)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare v_driver text; v_offer text;
begin
  select l.driver_id into v_driver from ambs_erp.driver_links l where l.token = p_link and not l.revoked;
  if v_driver is null then return false; end if;
  select o.token into v_offer from ambs_erp.trip_offers o
   where o.trip_id = p_trip and o.driver_id = v_driver and o.status in ('pending', 'accepted')
   order by o.created_at desc limit 1;
  if v_offer is null then return false; end if;
  update ambs_erp.trip_offers set status = 'driver_cancelled', cancel_reason = left(p_reason, 300), answered_at = now() where token = v_offer;
  update ambs_erp.driver_locations set ended_at = now() where driver_id = v_driver;
  return true;
end;
$$;

-- The office cancels a trip (members who may edit only): its open request is closed with the reason.
create or replace function public.ambs_erp_trip_office_cancel(p_email text, p_trip text, p_reason text)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role <> 'owner') then
    return null;
  end if;
  update ambs_erp.trip_offers set status = 'office_cancelled', cancel_reason = left(p_reason, 300), answered_at = now()
   where trip_id = p_trip and status in ('pending', 'accepted');
  return true;
end;
$$;

-- The state of this driver's request for a trip, for the driver's live page (link token + trip id).
create or replace function public.ambs_erp_trip_state(p_link text, p_trip text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object('status', o.status, 'reason', o.cancel_reason, 'no', o.ticket->>'no')
    from ambs_erp.trip_offers o join ambs_erp.driver_links l on l.driver_id = o.driver_id
   where l.token = p_link and not l.revoked and o.trip_id = p_trip
   order by o.created_at desc limit 1;
$$;

-- The office list now carries the reason too.
create or replace function public.ambs_erp_offers(p_email text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_agg(jsonb_build_object('token', x.token, 'tripId', x.trip_id, 'driverId', x.driver_id,
           'status', x.status, 'reason', x.cancel_reason, 'at', x.created_at, 'answeredAt', x.answered_at))
           from (select distinct on (o.trip_id) o.* from ambs_erp.trip_offers o
                  where o.created_at > now() - interval '60 days'
                  order by o.trip_id, o.created_at desc) x), '[]'::jsonb)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

-- The ticket page shows the reason when a trip was cancelled.
create or replace function public.ambs_erp_offer_read(p_token text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object('status', o.status, 'ticket', o.ticket, 'tripId', o.trip_id, 'reason', o.cancel_reason,
           'link', case when o.status = 'accepted' then o.link_token end, 'answeredAt', o.answered_at)
    from ambs_erp.trip_offers o where o.token = p_token;
$$;

revoke all on function public.ambs_erp_trip_driver_cancel(text, text, text), public.ambs_erp_trip_office_cancel(text, text, text),
  public.ambs_erp_trip_state(text, text) from public, anon, authenticated;
grant execute on function public.ambs_erp_trip_driver_cancel(text, text, text), public.ambs_erp_trip_office_cancel(text, text, text),
  public.ambs_erp_trip_state(text, text) to service_role;
