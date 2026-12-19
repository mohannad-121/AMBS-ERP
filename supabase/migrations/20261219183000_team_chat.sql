create table ambs_erp.team_messages (
  id uuid primary key, sender text not null, recipient text not null,
  body text not null check(length(body) between 1 and 3000),
  kind text, record_id text, sent_at timestamptz not null default now()
);
create index team_messages_thread on ambs_erp.team_messages(sender,recipient,sent_at desc);
alter table ambs_erp.team_messages enable row level security;

-- The API derives the sender from the authenticated session on every operation.
create function public.ambs_team_chat(peer text default null, msg text default null, nonce uuid default null,
  link_kind text default null, link_id text default null, older timestamptz default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor text := lower(auth.jwt()->>'email'); result jsonb;
begin
  if not exists(select 1 from ambs_erp.members where enabled and email=actor) then raise exception 'Sign in to AMBS'; end if;
  if peer is null then
    return (select coalesce(jsonb_agg(jsonb_build_object('email',m.email,'name',coalesce(m.name,m.email),'latest',(
      select max(sent_at) from ambs_erp.team_messages where sender=m.email and recipient=actor
    )) order by m.name),'[]') from ambs_erp.members m where enabled and email<>actor);
  end if;
  if peer=actor or not exists(select 1 from ambs_erp.members where enabled and email=peer) then raise exception 'Teammate unavailable'; end if;
  if msg is not null then
    if nonce is null or (link_kind is null)<>(link_id is null) or link_kind not in ('customers','sales','parts','products') or length(link_id)>180 then raise exception 'Invalid message'; end if;
    insert into ambs_erp.team_messages(id,sender,recipient,body,kind,record_id)
    values(nonce,actor,peer,trim(msg),link_kind,link_id) on conflict(id) do nothing;
    if found then perform realtime.send('{}'::jsonb,'chat','ambs-driver-photos',true); end if;
  end if;
  select coalesce(jsonb_agg(to_jsonb(t) order by sent_at,id),'[]') into result from
    (select * from ambs_erp.team_messages where ((sender=actor and recipient=peer) or (sender=peer and recipient=actor))
      and (older is null or sent_at<older) order by sent_at desc,id desc limit 60) t;
  return result;
end; $$;
revoke all on function public.ambs_team_chat(text,text,uuid,text,text,timestamptz) from public,anon;
grant execute on function public.ambs_team_chat(text,text,uuid,text,text,timestamptz) to authenticated;
