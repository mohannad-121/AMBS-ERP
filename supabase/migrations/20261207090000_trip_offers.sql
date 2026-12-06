-- Trip requests ("tickets"). Assigning a driver sends a ticket on WhatsApp: where from, where to, the price.
-- The driver opens it (driver.html?o=<token>, no sign-in: the long random token is the key) and accepts or declines.
-- Accepting gives the driver the live-location link for this trip; declining means no trip (the office app then
-- removes it and the order is waiting for a driver again). A new ticket for the same trip cancels the older one.
create table if not exists ambs_erp.trip_offers (
  token text primary key check (token ~ '^[a-f0-9]{64}$'),
  trip_id text not null check (length(trip_id) between 1 and 120),
  driver_id text not null check (length(driver_id) between 1 and 120),
  ticket jsonb not null check (pg_column_size(ticket) <= 16000),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  link_token text,
  created_by text,
  created_at timestamptz not null default now(),
  answered_at timestamptz
);
create index if not exists trip_offers_trip on ambs_erp.trip_offers(trip_id, created_at desc);
create index if not exists trip_offers_recent on ambs_erp.trip_offers(created_at desc);
revoke all on ambs_erp.trip_offers from public, anon, authenticated;
grant select, insert, update on ambs_erp.trip_offers to service_role;
alter table ambs_erp.trip_offers enable row level security;

-- The office sends a ticket (members who may edit only). Older pending tickets of the trip are cancelled.
create or replace function public.ambs_erp_offer_create(p_email text, p_trip text, p_driver text, p_ticket jsonb)
returns text language plpgsql security invoker set search_path = ''
as $$
declare v_token text;
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role <> 'owner') then
    return null;
  end if;
  update ambs_erp.trip_offers set status = 'cancelled', answered_at = now() where trip_id = p_trip and status = 'pending';
  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into ambs_erp.trip_offers(token, trip_id, driver_id, ticket, created_by) values (v_token, p_trip, p_driver, p_ticket, lower(p_email));
  return v_token;
end;
$$;

-- What the driver's page shows: the ticket, its state and (once accepted) the live-location link token.
create or replace function public.ambs_erp_offer_read(p_token text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object('status', o.status, 'ticket', o.ticket, 'tripId', o.trip_id,
           'link', case when o.status = 'accepted' then o.link_token end, 'answeredAt', o.answered_at)
    from ambs_erp.trip_offers o where o.token = p_token;
$$;

-- The driver answers. Only a pending ticket can be answered; accepting hands out the driver's live-location link.
create or replace function public.ambs_erp_offer_answer(p_token text, p_accept boolean)
returns jsonb language plpgsql security invoker set search_path = ''
as $$
declare o ambs_erp.trip_offers; v_link text;
begin
  select * into o from ambs_erp.trip_offers where token = p_token for update;
  if not found then return null; end if;
  if o.status = 'pending' then
    if p_accept then
      select l.token into v_link from ambs_erp.driver_links l
       where l.driver_id = o.driver_id and not l.revoked order by l.created_at desc limit 1;
      if v_link is null then
        v_link := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
        insert into ambs_erp.driver_links(token, driver_id, created_by) values (v_link, o.driver_id, 'trip request');
      end if;
      update ambs_erp.trip_offers set status = 'accepted', link_token = v_link, answered_at = now() where token = p_token;
    else
      update ambs_erp.trip_offers set status = 'declined', answered_at = now() where token = p_token;
    end if;
  end if;
  return public.ambs_erp_offer_read(p_token);
end;
$$;

-- The latest ticket of each trip from the last 60 days, for signed-in members (null otherwise).
create or replace function public.ambs_erp_offers(p_email text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_agg(jsonb_build_object('token', x.token, 'tripId', x.trip_id, 'driverId', x.driver_id,
           'status', x.status, 'at', x.created_at, 'answeredAt', x.answered_at))
           from (select distinct on (o.trip_id) o.* from ambs_erp.trip_offers o
                  where o.created_at > now() - interval '60 days'
                  order by o.trip_id, o.created_at desc) x), '[]'::jsonb)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

revoke all on function public.ambs_erp_offer_create(text, text, text, jsonb), public.ambs_erp_offer_read(text),
  public.ambs_erp_offer_answer(text, boolean), public.ambs_erp_offers(text) from public, anon, authenticated;
grant execute on function public.ambs_erp_offer_create(text, text, text, jsonb), public.ambs_erp_offer_read(text),
  public.ambs_erp_offer_answer(text, boolean), public.ambs_erp_offers(text) to service_role;
