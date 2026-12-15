-- Sales security (Dec 2026).
-- 1. The contact vault: every version of every customer, lead and project contact is kept here for ever. It is written by the
--    database itself on every save, nobody can change or delete it from the app, so contacts survive a mistake or a leaver.
create table if not exists ambs_erp.contact_vault (
  seq bigint generated always as identity primary key,
  kind text not null check (kind in ('customers', 'leads', 'locations')),
  id text not null,
  data jsonb not null,
  saved_at timestamptz not null default now()
);
create index if not exists contact_vault_id on ambs_erp.contact_vault (kind, id, seq desc);
alter table ambs_erp.contact_vault enable row level security;
revoke all on ambs_erp.contact_vault from public, anon, authenticated;
grant select, insert on ambs_erp.contact_vault to service_role;

create or replace function ambs_erp.keep_contacts() returns trigger language plpgsql security invoker set search_path = ''
as $$
declare k text;
begin
  foreach k in array array['customers', 'leads', 'locations'] loop
    if (new.snapshot->'state'->k) is distinct from (old.snapshot->'state'->k) then
      insert into ambs_erp.contact_vault(kind, id, data)
      select k, n.v->>'id', n.v - 'image' - 'drawings' - 'proposals'
        from jsonb_array_elements(coalesce(new.snapshot->'state'->k, '[]'::jsonb)) n(v)
        left join (select o.v from jsonb_array_elements(coalesce(old.snapshot->'state'->k, '[]'::jsonb)) o(v)) p on p.v->>'id' = n.v->>'id'
       where (k <> 'locations' or n.v->>'ownerType' = 'customers') and n.v->>'id' is not null and coalesce(n.v->>'example', '') <> 'true'
         and (p.v is null or (p.v - 'image' - 'drawings' - 'proposals') is distinct from (n.v - 'image' - 'drawings' - 'proposals'));
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function ambs_erp.keep_contacts() from public, anon, authenticated;
grant execute on function ambs_erp.keep_contacts() to service_role;
drop trigger if exists keep_contacts on ambs_erp.workspace;
create trigger keep_contacts after update of snapshot on ambs_erp.workspace for each row execute function ambs_erp.keep_contacts();

-- today's contacts are the first version
insert into ambs_erp.contact_vault(kind, id, data)
select k, v->>'id', v - 'image' - 'drawings' - 'proposals'
  from ambs_erp.workspace w, unnest(array['customers', 'leads', 'locations']) k, jsonb_array_elements(coalesce(w.snapshot->'state'->k, '[]'::jsonb)) v
 where w.id and (k <> 'locations' or v->>'ownerType' = 'customers') and coalesce(v->>'example', '') <> 'true'
   and not exists (select 1 from ambs_erp.contact_vault x where x.kind = k and x.id = v->>'id');

-- the latest version of every contact ever saved, for the owner and administrators
create or replace function public.ambs_erp_vault(p_email text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select case when exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role in ('owner', 'admin')) then
    coalesce((select jsonb_agg(jsonb_build_object('kind', t.kind, 'id', t.id, 'data', t.data, 'at', t.saved_at))
      from (select distinct on (kind, id) kind, id, data, saved_at from ambs_erp.contact_vault order by kind, id, seq desc) t), '[]'::jsonb) end;
$$;

-- 2. Who signs in, from where: one line per person, device and hour.
create table if not exists ambs_erp.signins (
  email text not null, hour timestamptz not null, ip text not null default '', agent text not null default '', last_at timestamptz not null default now(),
  primary key (email, hour, ip, agent)
);
alter table ambs_erp.signins enable row level security;
revoke all on ambs_erp.signins from public, anon, authenticated;
grant select, insert, update on ambs_erp.signins to service_role;
create or replace function public.ambs_erp_signin(p_email text, p_ip text, p_agent text)
returns void language sql security invoker set search_path = ''
as $$
  insert into ambs_erp.signins(email, hour, ip, agent) select m.email, date_trunc('hour', now()), left(coalesce(p_ip, ''), 60), left(coalesce(p_agent, ''), 200)
    from ambs_erp.members m where m.email = lower(p_email) and m.enabled
  on conflict (email, hour, ip, agent) do update set last_at = now();
$$;
create or replace function public.ambs_erp_people(p_email text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select case when exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role in ('owner', 'admin')) then jsonb_build_object(
    'members', (select jsonb_agg(jsonb_build_object('email', email, 'role', role, 'name', name, 'enabled', enabled) order by email) from ambs_erp.members),
    'signins', coalesce((select jsonb_agg(jsonb_build_object('email', t.email, 'at', t.last_at, 'ip', t.ip, 'agent', t.agent)) from
      (select * from ambs_erp.signins where last_at > now() - interval '30 days' order by last_at desc limit 300) t), '[]'::jsonb)) end;
$$;

-- 3. Switching off (or on) the sign-in of an employee: owner and administrators only, and only for staff accounts.
grant update (enabled) on ambs_erp.members to service_role;
create or replace function public.ambs_erp_access(p_actor text, p_email text, p_on boolean)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_actor) and m.enabled and m.role in ('owner', 'admin')) then return false; end if;
  update ambs_erp.members set enabled = p_on where email = lower(p_email) and role = 'staff';
  return found;
end;
$$;

-- 4. Is this person a salesman? (drivers, trips and delivery photos are closed to them)
create or replace function public.ambs_erp_is_sales(p_email text)
returns boolean language sql stable security invoker set search_path = ''
as $$
  select exists (select 1 from ambs_erp.members m, ambs_erp.workspace w where m.email = lower(p_email) and m.enabled and m.role = 'staff' and w.id
    and w.snapshot->'state'->'settings'->'roles'->>lower(p_email) = 'Sales');
$$;

revoke all on function public.ambs_erp_vault(text), public.ambs_erp_signin(text, text, text), public.ambs_erp_people(text), public.ambs_erp_access(text, text, boolean), public.ambs_erp_is_sales(text)
  from public, anon, authenticated;
grant execute on function public.ambs_erp_vault(text), public.ambs_erp_signin(text, text, text), public.ambs_erp_people(text), public.ambs_erp_access(text, text, boolean), public.ambs_erp_is_sales(text)
  to service_role;
