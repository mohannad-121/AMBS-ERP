-- Keep using each recipient's existing per-conversation read timestamps.
create function public.ambs_team_chat_counts(read_through jsonb)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor text := lower(auth.jwt()->>'email');
begin
  if not exists(select 1 from ambs_erp.members where enabled and email=actor) then
    raise exception 'Sign in to AMBS';
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'email',m.email,'name',coalesce(m.name,m.email),'unread',(
        select count(*) from ambs_erp.team_messages t
        where t.sender=m.email and t.recipient=actor
          and t.sent_at>coalesce((read_through->>m.email)::timestamptz,'-infinity'::timestamptz)
      )
    ) order by m.name),'[]')
    from ambs_erp.members m where m.enabled and m.email<>actor
  );
end; $$;
revoke all on function public.ambs_team_chat_counts(jsonb) from public,anon;
grant execute on function public.ambs_team_chat_counts(jsonb) to authenticated;
