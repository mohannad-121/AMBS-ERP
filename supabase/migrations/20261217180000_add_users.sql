-- Settings > Users & sign-ins (Dec 2026): the super admin adds a user, changes a user and switches a sign-in off or on from inside AMBS.
-- Before this only the on/off switch for staff existed; a new person had to be added to the table by hand.
-- Who may do what (checked here, not in the browser):
--   the super admin (owner): staff and administrators;   an administrator: staff only;
--   nobody: the super admin's own row, or his own row (nobody can lock himself out).
-- The person makes the password himself: "Create account" on the sign-in page sends a code to this email.
grant insert (email, role, name, enabled), update (role, name, enabled) on ambs_erp.members to service_role;

create or replace function public.ambs_erp_member_save(p_actor text, p_email text, p_name text, p_role text, p_on boolean)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare
  v_actor text;
  v_old text;
  v_email text := lower(btrim(p_email));
begin
  select role into v_actor from ambs_erp.members where email = lower(p_actor) and enabled;
  if v_actor is null or v_actor not in ('owner', 'admin') then return false; end if;
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or length(v_email) > 200 or p_on is null then return false; end if;
  if p_role is null or p_role not in ('admin', 'staff') or v_email = lower(p_actor) then return false; end if;
  select role into v_old from ambs_erp.members where email = v_email for update;
  if v_old = 'owner' then return false; end if;
  if v_actor = 'admin' and (p_role <> 'staff' or coalesce(v_old, 'staff') <> 'staff') then return false; end if;
  insert into ambs_erp.members(email, role, name, enabled) values (v_email, p_role, nullif(left(btrim(p_name), 120), ''), p_on)
    on conflict (email) do update set role = excluded.role, name = coalesce(excluded.name, ambs_erp.members.name), enabled = excluded.enabled;
  return true;
end;
$$;
revoke all on function public.ambs_erp_member_save(text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.ambs_erp_member_save(text, text, text, text, boolean) to service_role;
