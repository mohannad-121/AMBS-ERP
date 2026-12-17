-- Automatic backup (17 Dec 2026): every night at 02:00 UAE time the database keeps a full copy of the workspace.
-- Kept: every copy of the last 30 days, and the first nightly copy of each month for a year. Pictures and delivery photos are
-- never deleted from their own tables, so a copy that points at them stays complete.
create table if not exists ambs_erp.backups (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  kind text not null check (kind in ('night', 'manual', 'before')),   -- before: the state just before somebody went back to a copy
  by_email text not null default '',
  revision integer not null,
  info jsonb not null default '{}'::jsonb,
  snapshot jsonb not null
);
create index if not exists backups_at on ambs_erp.backups (at desc);
alter table ambs_erp.backups enable row level security;
revoke all on ambs_erp.backups from public, anon, authenticated, service_role;
grant select, insert on ambs_erp.backups to service_role;   -- the website can never change or delete a copy

create or replace function ambs_erp.backup_take(p_kind text, p_by text)
returns bigint language plpgsql security invoker set search_path = ''
as $$
declare new_id bigint;
begin
  insert into ambs_erp.backups(kind, by_email, revision, info, snapshot)
  select p_kind, lower(coalesce(p_by, '')), w.revision,
    (select jsonb_object_agg(k, case when jsonb_typeof(w.snapshot->'state'->k) = 'array' then jsonb_array_length(w.snapshot->'state'->k) else 0 end)
      from unnest(array['customers', 'leads', 'sales', 'purchases', 'trips']) k), w.snapshot
    from ambs_erp.workspace w where w.id and w.snapshot is not null
  returning id into new_id;
  return new_id;
end;
$$;

-- the nightly job: first the new copy, then the old ones go (if the copy fails, nothing is removed)
create or replace function ambs_erp.backup_night()
returns bigint language plpgsql security invoker set search_path = ''
as $$
declare new_id bigint;
begin
  new_id := ambs_erp.backup_take('night', '');
  if new_id is null then return null; end if;
  delete from ambs_erp.backups b where b.at < now() - interval '30 days' and not (b.at > now() - interval '1 year' and b.id in
    (select distinct on (date_trunc('month', n.at at time zone 'Asia/Dubai')) n.id from ambs_erp.backups n where n.kind = 'night'
      order by date_trunc('month', n.at at time zone 'Asia/Dubai'), n.at));
  return new_id;
end;
$$;

-- the list, without the data itself (owner and administrators only)
create or replace function public.ambs_erp_backups(p_email text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select case when exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role in ('owner', 'admin')) then
    coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'at', b.at, 'kind', b.kind, 'by', b.by_email, 'revision', b.revision, 'info', b.info) order by b.at desc, b.id desc)
      from ambs_erp.backups b), '[]'::jsonb) end;
$$;

-- a copy right now; nothing new is stored when nothing changed since the last copy
create or replace function public.ambs_erp_backup_now(p_email text)
returns bigint language plpgsql security invoker set search_path = ''
as $$
declare last_id bigint;
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role in ('owner', 'admin')) then return null; end if;
  select b.id into last_id from ambs_erp.backups b join ambs_erp.workspace w on w.id and w.revision = b.revision order by b.id desc limit 1;
  return coalesce(last_id, ambs_erp.backup_take('manual', p_email));
end;
$$;

-- go back to a copy: today's data is kept as a copy first, so this can be undone the same way
create or replace function public.ambs_erp_backup_restore(p_email text, p_actor uuid, p_id bigint)
returns integer language plpgsql security invoker set search_path = ''
as $$
declare copy jsonb; next_revision integer;
begin
  if not exists (select 1 from ambs_erp.members m where m.email = lower(p_email) and m.enabled and m.role in ('owner', 'admin')) then return null; end if;
  select b.snapshot into copy from ambs_erp.backups b where b.id = p_id;
  if copy is null then return null; end if;
  perform 1 from ambs_erp.workspace w where w.id for update;   -- a colleague who saves now waits, then has to reload
  perform ambs_erp.backup_take('before', p_email);
  update ambs_erp.workspace set revision = revision + 1, snapshot = copy, updated_at = now() where id returning revision into next_revision;
  insert into ambs_erp.audit(revision, actor) values (next_revision, p_actor);
  return next_revision;
end;
$$;

revoke all on function ambs_erp.backup_take(text, text), ambs_erp.backup_night(), public.ambs_erp_backups(text), public.ambs_erp_backup_now(text),
  public.ambs_erp_backup_restore(text, uuid, bigint) from public, anon, authenticated;
grant execute on function ambs_erp.backup_take(text, text), public.ambs_erp_backups(text), public.ambs_erp_backup_now(text),
  public.ambs_erp_backup_restore(text, uuid, bigint) to service_role;

-- every night at 22:00 UTC = 02:00 in the UAE
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('ambs-nightly-backup', '0 22 * * *', 'select ambs_erp.backup_night()');
-- the first copy, now
select ambs_erp.backup_night();
