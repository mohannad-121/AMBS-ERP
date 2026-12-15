-- Time clock (Dec 2026): the route of a salesman between check in and end of shift, and short notifications for his phone.
-- The phone gets a private token after signing in. It sends positions with that token, also while the phone is locked.
-- A position is only stored while the shift is running: the server switches the flag on at check in and off at the end.
create table if not exists ambs_erp.staff_phones (
  email text primary key,
  token text not null unique check (token ~ '^[0-9a-f]{64}$'),
  on_since timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists ambs_erp.staff_points (
  email text not null,
  at timestamptz not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  accuracy real,
  primary key (email, at)
);
create table if not exists ambs_erp.staff_news (
  id bigint generated always as identity primary key,
  email text not null,
  text text not null check (length(text) <= 300),
  route text not null default '',
  at timestamptz not null default now()
);
create index if not exists staff_news_email on ambs_erp.staff_news (email, id);
alter table ambs_erp.staff_phones enable row level security;
alter table ambs_erp.staff_points enable row level security;
alter table ambs_erp.staff_news enable row level security;
revoke all on ambs_erp.staff_phones, ambs_erp.staff_points, ambs_erp.staff_news from public, anon, authenticated;
grant select, insert, update, delete on ambs_erp.staff_phones to service_role;
grant select, insert, delete on ambs_erp.staff_points, ambs_erp.staff_news to service_role;

-- The private token of the signed-in person's phone. A new one replaces the old one (sign out, lost phone).
create or replace function public.ambs_erp_staff_link(p_email text, p_renew boolean default false)
returns text language plpgsql security invoker set search_path = ''
as $$
declare v text;
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled) then return null; end if;
  v := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into ambs_erp.staff_phones(email, token) values (lower(p_email), v)
  on conflict (email) do update set token = case when p_renew then excluded.token else ambs_erp.staff_phones.token end
  returning token into v;
  return v;
end;
$$;

-- Check in / end of shift. Routes are kept for 90 days, notifications for 14 days.
create or replace function public.ambs_erp_staff_on(p_email text, p_on boolean)
returns void language plpgsql security invoker set search_path = ''
as $$
begin
  perform public.ambs_erp_staff_link(p_email, false);
  update ambs_erp.staff_phones set on_since = case when p_on then now() end where email = lower(p_email);
  delete from ambs_erp.staff_points where at < now() - interval '90 days';
  delete from ambs_erp.staff_news where at < now() - interval '14 days';
end;
$$;

-- Positions from the phone, and the notifications newer than p_after. Null = the token is not valid (any more).
create or replace function public.ambs_erp_staff_ping(p_token text, p_points jsonb, p_after bigint)
returns jsonb language plpgsql security invoker set search_path = ''
as $$
declare v_email text; v_on timestamptz;
begin
  select p.email, p.on_since into v_email, v_on from ambs_erp.staff_phones p
    join ambs_erp.members m on m.email = p.email and m.enabled where p.token = p_token;
  if v_email is null then return null; end if;
  if v_on < now() - interval '16 hours' then v_on := null; update ambs_erp.staff_phones set on_since = null where email = v_email; end if;   -- forgot to end the shift
  if v_on is not null then
    insert into ambs_erp.staff_points(email, at, lat, lng, accuracy)
    select v_email, x.at, x.lat, x.lng, x.acc from jsonb_to_recordset(p_points) x(at timestamptz, lat double precision, lng double precision, acc real)
     where x.at between v_on - interval '1 minute' and now() + interval '2 minutes' and x.lat between -90 and 90 and x.lng between -180 and 180
    on conflict do nothing;
  end if;
  return jsonb_build_object('on', v_on is not null,
    'last', coalesce((select max(n.id) from ambs_erp.staff_news n where n.email = v_email), 0),
    'news', case when p_after is null then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'text', n.text, 'route', n.route, 'at', n.at) order by n.id)
      from (select * from ambs_erp.staff_news where email = v_email and id > p_after and at > now() - interval '1 day' order by id desc limit 8) n), '[]'::jsonb) end);
end;
$$;

-- The routes of one UAE day: the owner and administrators see everybody, everyone else only himself.
create or replace function public.ambs_erp_staff_route(p_email text, p_day date)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_object_agg(g.email, g.pts) from (
      select p.email, jsonb_agg(jsonb_build_array(floor(extract(epoch from p.at))::bigint, round(p.lat::numeric, 6), round(p.lng::numeric, 6), round(p.accuracy::numeric)) order by p.at) pts
        from ambs_erp.staff_points p
       where p.at >= (p_day::timestamp at time zone 'Asia/Dubai') and p.at < ((p_day + 1)::timestamp at time zone 'Asia/Dubai')
         and (m.role in ('owner', 'admin') or p.email = m.email)
       group by p.email) g), '{}'::jsonb)
    from ambs_erp.members m where m.email = lower(p_email) and m.enabled;
$$;

-- A notification for some people, and for the owner and administrators when p_boss. Never for the person who did it.
create or replace function public.ambs_erp_staff_tell(p_actor text, p_to text[], p_boss boolean, p_text text, p_route text)
returns void language sql security invoker set search_path = ''
as $$
  insert into ambs_erp.staff_news(email, text, route)
  select m.email, left(p_text, 300), left(coalesce(p_route, ''), 40) from ambs_erp.members m
   where m.enabled and m.email <> lower(p_actor) and (m.email = any(coalesce(p_to, '{}')) or p_boss and m.role in ('owner', 'admin'));
$$;

revoke all on function public.ambs_erp_staff_link(text, boolean), public.ambs_erp_staff_on(text, boolean), public.ambs_erp_staff_ping(text, jsonb, bigint),
  public.ambs_erp_staff_route(text, date), public.ambs_erp_staff_tell(text, text[], boolean, text, text) from public, anon, authenticated;
grant execute on function public.ambs_erp_staff_link(text, boolean), public.ambs_erp_staff_on(text, boolean), public.ambs_erp_staff_ping(text, jsonb, bigint),
  public.ambs_erp_staff_route(text, date), public.ambs_erp_staff_tell(text, text[], boolean, text, text) to service_role;
