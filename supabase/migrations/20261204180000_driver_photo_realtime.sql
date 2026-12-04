-- Real-time delivery photo notifications.
-- When a driver sends a photo (or the office decides on one) the database broadcasts a tiny signal
-- {id, status, driverId} on the private Realtime channel "ambs-driver-photos". Open AMBS tabs listen and reload
-- the waiting list at once (no image or trip data travels in the signal). Only signed-in AMBS members can listen.

-- true when the signed-in user (JWT email) is an enabled AMBS member
create or replace function public.ambs_erp_is_member()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from ambs_erp.members m
                  where m.email = lower(coalesce(auth.jwt() ->> 'email', '')) and m.enabled);
$$;
revoke all on function public.ambs_erp_is_member() from public, anon;
grant execute on function public.ambs_erp_is_member() to authenticated;

drop policy if exists "ambs members receive driver photo signals" on realtime.messages;
create policy "ambs members receive driver photo signals" on realtime.messages
  for select to authenticated
  using (realtime.topic() = 'ambs-driver-photos' and public.ambs_erp_is_member());

create or replace function ambs_erp.driver_photo_signal()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  begin
    perform realtime.send(jsonb_build_object('id', new.id, 'status', new.status, 'driverId', new.driver_id),
      'photo', 'ambs-driver-photos', true);
  exception when others then null;   -- a missed signal never blocks the photo; the app also checks every minute
  end;
  return new;
end;
$$;
revoke all on function ambs_erp.driver_photo_signal() from public, anon, authenticated;

drop trigger if exists driver_photo_signal on ambs_erp.driver_photos;
create trigger driver_photo_signal after insert or update of status on ambs_erp.driver_photos
  for each row execute function ambs_erp.driver_photo_signal();
