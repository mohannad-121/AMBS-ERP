-- Pictures and attached files (photos, logos, scanned papers) live in their own table instead of inside the
-- workspace snapshot. The snapshot keeps a short reference "ambs-pic:<sha-256 of the data>", so every save and
-- every reload moves a few kilobytes instead of every photo. The id is the content hash: the same picture is
-- stored once, and a stored picture never changes.
create table if not exists ambs_erp.pictures (
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  data text not null check (data ~ '^data:(image/(png|jpeg|jpg|webp|gif)|application/pdf);base64,' and length(data) <= 9000000),
  created_at timestamptz not null default now()
);
revoke all on ambs_erp.pictures from public, anon, authenticated;
grant select, insert on ambs_erp.pictures to service_role;
alter table ambs_erp.pictures enable row level security;

-- Store pictures (already checked by the edge function: id = sha-256 of data). Owner is view-only.
create or replace function public.ambs_erp_pictures_add(p_email text, p_items jsonb)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role <> 'owner') then
    return false;
  end if;
  insert into ambs_erp.pictures(id, data)
  select x->>'id', x->>'data' from jsonb_array_elements(p_items) x
  on conflict (id) do nothing;
  return true;
end;
$$;

-- Read pictures by id, for members only: { "<id>": "data:…" }.
create or replace function public.ambs_erp_pictures_get(p_email text, p_ids text[])
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce((select jsonb_object_agg(p.id, p.data) from ambs_erp.pictures p where p.id = any(p_ids)), '{}'::jsonb)
   where exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled);
$$;

-- Which of these ids are not stored (a save may only point at stored pictures).
create or replace function public.ambs_erp_pictures_missing(p_ids text[])
returns text[] language sql stable security invoker set search_path = ''
as $$
  select coalesce(array_agg(i), '{}') from unnest(p_ids) i where not exists (select 1 from ambs_erp.pictures p where p.id = i);
$$;

revoke all on function public.ambs_erp_pictures_add(text, jsonb), public.ambs_erp_pictures_get(text, text[]),
  public.ambs_erp_pictures_missing(text[]) from public, anon, authenticated;
grant execute on function public.ambs_erp_pictures_add(text, jsonb), public.ambs_erp_pictures_get(text, text[]),
  public.ambs_erp_pictures_missing(text[]) to service_role;
