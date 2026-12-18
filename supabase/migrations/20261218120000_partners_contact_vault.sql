-- Contacts became one list, like res.partner of Odoo (Dec 2026): state.partners holds the companies, the persons and the
-- people and addresses of a company (parentId). The contact vault keeps reading the customer side of it. The vault table
-- is not changed: a customer, a person or an address of a customer is kept under the kind 'customers', as before.
create or replace function ambs_erp.keep_contacts() returns trigger language plpgsql security invoker set search_path = ''
as $$
declare k text;
begin
  foreach k in array array['partners', 'leads', 'locations'] loop
    if (new.snapshot->'state'->k) is distinct from (old.snapshot->'state'->k) then
      insert into ambs_erp.contact_vault(kind, id, data)
      select case when k = 'partners' then 'customers' else k end, n.v->>'id', n.v - 'image' - 'drawings' - 'proposals'
        from jsonb_array_elements(coalesce(new.snapshot->'state'->k, '[]'::jsonb)) n(v)
        left join (select o.v from jsonb_array_elements(coalesce(old.snapshot->'state'->k, '[]'::jsonb)) o(v)) p on p.v->>'id' = n.v->>'id'
       where (k <> 'locations' or n.v->>'ownerType' = 'customers')
         -- partners: the customers and the people and addresses of a company; vendors are not contacts of a salesman
         and (k <> 'partners' or coalesce(n.v->>'isCustomer', '') = 'true' or n.v ? 'parentId')
         and n.v->>'id' is not null and coalesce(n.v->>'example', '') <> 'true'
         and (p.v is null or (p.v - 'image' - 'drawings' - 'proposals') is distinct from (n.v - 'image' - 'drawings' - 'proposals'));
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function ambs_erp.keep_contacts() from public, anon, authenticated;
grant execute on function ambs_erp.keep_contacts() to service_role;
