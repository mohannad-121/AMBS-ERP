-- The owner (super admin) may do everything an administrator can: upload pictures, send and cancel trip requests,
-- and approve delivery photos. Until now these four functions refused him because his account was view-only.
-- Only the member check changes; each function keeps the rest of its definition and its grants.
do $$
declare f regprocedure; d text;
begin
  foreach f in array array[
    'public.ambs_erp_driver_review(text, uuid, boolean, text)'::regprocedure,
    'public.ambs_erp_pictures_add(text, jsonb)'::regprocedure,
    'public.ambs_erp_offer_create(text, text, text, jsonb)'::regprocedure,
    'public.ambs_erp_trip_office_cancel(text, text, text)'::regprocedure]
  loop
    d := pg_get_functiondef(f);
    if position(' and m.role <> ''owner''' in d) > 0 then
      execute replace(d, ' and m.role <> ''owner''', '');
    end if;
  end loop;
end;
$$;
