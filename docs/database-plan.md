# Phase 4: from one big file to database tables

For the owner, and for the developer who builds it. **This is a plan. Nothing in it is built, and nothing in the live database was changed.**

## The plan in one minute

- Today all of AMBS is one block of data, called the workspace. Every save sends the whole block, and every open page then loads it again.
- A save is refused above **12 MB**. Raising that number is not a solution: the server also has a limit on processor time, and saving gets slower as the block grows.
- The plan moves the lists that grow into real database tables, one at a time: **stock movements first, then sales and invoices**, then the rest.
- Each list first runs as a **second copy**. The old way stays in charge until both copies have been equal for 14 days in a row.
- Every stage has its own switch to go back, and no data is lost by going back.
- **First step: measure the real size** (next section). The answer decides how urgent this is.

## 1. See the current size (read-only)

Open the Supabase dashboard › SQL Editor, paste **one** block, press Run. These are only `select` questions: they read and cannot change anything. They show sizes and counts, no names or prices. They were tested on a local copy of your database structure with demo data.

**A. Size of every table**

```sql size1
select 'WHOLE DATABASE' as "table", null::bigint as "rows (about)", pg_size_pretty(pg_database_size(current_database())) as "size", pg_database_size(current_database()) as bytes
union all
select n.nspname || '.' || c.relname, coalesce(s.n_live_tup, 0), pg_size_pretty(pg_total_relation_size(c.oid)), pg_total_relation_size(c.oid)
  from pg_class c join pg_namespace n on n.oid = c.relnamespace left join pg_stat_user_tables s on s.relid = c.oid
 where c.relkind in ('r', 'p') and n.nspname = 'ambs_erp'
 order by bytes desc;
```

**B. What is inside the workspace, list by list**

```sql size2
with w as (select snapshot from ambs_erp.workspace where id),
lists as (
  select 'state' as part, k, v from w, jsonb_each(snapshot->'state') x(k, v)
  union all
  select 'archive', k, v from w, jsonb_each(snapshot->'legacy') x(k, v)),
sizes as (
  select part, k as list, case when jsonb_typeof(v) = 'array' then jsonb_array_length(v) end as records,
         octet_length(v::text)::bigint as bytes from lists)
select part, list, records, round(bytes / 1048576.0, 2) as mb,
       round(100.0 * bytes / sum(bytes) over (), 1) as "% of workspace",
       round(100.0 * sum(bytes) over (order by bytes desc, part, list) / (12 * 1048576), 1) as "% of the 12 MB limit, added up"
  from sizes order by bytes desc, part, list;
```

The **last row** of the last column shows how much of the 12 MB is used. It reads a little high, because the database writes extra spaces.

**C. How fast it grows, per month**

```sql size3
with s as (select snapshot->'state' as v from ambs_erp.workspace where id),
r as (
  select 'stock movements' as list, left(e->>'at', 7) as month, octet_length(e::text) as bytes from s, jsonb_array_elements(v->'events') e
  union all select 'sales', left(e->>'date', 7), octet_length(e::text) from s, jsonb_array_elements(v->'sales') e
  union all select 'purchases', left(coalesce(e->>'date', e->>'at'), 7), octet_length(e::text) from s, jsonb_array_elements(v->'purchases') e
  union all select 'trips', left(e->>'date', 7), octet_length(e::text) from s, jsonb_array_elements(v->'trips') e)
select list, month, count(*) as records, round(sum(bytes) / 1024.0, 1) as kb, round(avg(bytes)) as "bytes per record"
  from r group by list, month order by month desc, list;
```

**How to read the answers**

Months left = (12 MB − size now) ÷ growth per month.

| Size now | Meaning |
|---|---|
| Under 3 MB and more than 24 months left | No hurry. Build stages 0 and 1, then look again |
| 3 to 6 MB, or 12 to 24 months left | Start now and do the stages one after the other |
| Over 6 MB, or less than 12 months left | Urgent. Do stage 2 (send only changes) before anything else that is new |

## 2. How it works today, and where it hurts

One save by one person:

1. The page downloads the newest workspace.
2. It changes one thing, for example one delivery.
3. It sends the **whole** workspace back.
4. The server checks the **whole** workspace and stores it with a new revision number.
5. All open pages get a signal, and each one downloads the whole workspace.

Measured on the developer's PC, with copies of the demo data (not your data):

| Workspace | Sales | Stock movements | Main server checks for one save |
|---:|---:|---:|---:|
| 0.4 MB | 80 | 142 | 0.05 s |
| 1.9 MB | 640 | 765 | 0.2 s |
| 4.6 MB | 1,600 | 1,833 | 0.3 s |
| 10.0 MB | 3,600 | 4,058 | 0.8 s |

This leaves out the database, the internet, and comparing old stock movements and pictures. Supabase allows **2 seconds of processor time and 256 MB of memory** for a server call ([limits](https://supabase.com/docs/guides/functions/limits)), and its processors may be slower than this PC. So saves can start to fail **before** 12 MB. That is the main reason not to simply raise the limit.

With 8 open pages and a 10 MB workspace, one small save moves the workspace 9 times: once down and once up for the person who saves, and once to each of the 7 other pages.

**Already good, and kept**

- Pictures, delivery photos, driver positions, chat and backups already have their own tables.
- The browser can never read a business table directly. Everything passes through the AMBS server function.
- Two people saving at once cannot overwrite each other: the second save starts again on the newest data (up to 4 tries).

**What makes the move hard**

- More than 60 places in the website code read the full list of stock movements, and about as many read sales.
- The ledger is worked out in the browser from all documents, so today the browser needs the full history.
- The server checks compare lists with each other: received quantities must match the stock movements, for example.

## 3. Rules for every stage

1. **One list, one boss.** For each list, exactly one place is the truth: the old block or the new table. A switch on the server says which.
2. **Both or neither.** While two copies exist, they are written in one database transaction. A failed save changes nothing in either.
3. **Four steps:** second copy → compare → switch → keep the old copy 30 more days.
4. **The server function stays the only door.** No page, phone or app gets direct access to the new tables.
5. **Saved is saved.** The rules of Phases 2 and 3 stay: confirmed documents are closed, mistakes are reversed. The database refuses changes too, as a second lock.
6. **Old open pages keep working** until everybody has reloaded.
7. **Small lists stay as they are.** Settings, attributes, work centers and similar lists hardly grow. Moving them brings risk and no benefit.

## 4. The stages

| Stage | What | What you notice | Go back by |
|---|---|---|---|
| 0 | Measure, test project, warning at 6 MB | A size line in System › Backups | Nothing to undo |
| 1 | Stock movements: second copy | Nothing | Turn the copy off |
| 2 | Send only what changed | Saving is faster | Switch: whole saves again |
| 3 | Stock movements: the table is the truth | Pages open faster | Switch, see section 9 |
| 4 | Sales, invoices, credit notes, payments | Faster lists | Same, own switch |
| 5 | Purchases and bills, then trips and production, then contacts | Faster lists | Same, own switch each |

Each stage is its own piece of work, with its own tests, report and OK from you.

### Stage 0: prepare

- Run A, B and C on the live database and write the numbers down.
- Make a **second Supabase project only for tests**, filled with a real backup in which names, phones, emails and prices are replaced.
- Add a warning for the owner when the workspace passes 6 MB, and a stronger one at 8 MB.
- If the block comes close to 12 MB before stage 2 is ready, the limit may be raised a little once, as a short emergency step. It is never the solution.

### Stage 1: stock movements, second copy

Stock movements are the right first list: they are never changed after saving, they grow with every delivery, and Phase 3 gave each line its own cost.

```sql stock
create table ambs_erp.stock_moves (
  epoch       integer     not null,              -- goes up by 1 after Clear data or going back to a backup
  id          text        not null,              -- the same id as today
  position    bigint      not null,              -- the order in which movements were saved
  type        text        not null,
  moved_at    timestamptz not null,
  reference   text,
  made_by     text,
  purchase_id text,
  estimated   boolean     not null default false,
  example     boolean     not null default false,
  record      jsonb       not null,              -- the whole movement, exactly as AMBS has it today
  saved_rev   integer     not null,              -- the save that brought it
  primary key (epoch, id),
  unique (epoch, position)
);
create table ambs_erp.stock_move_lines (
  epoch     integer not null,
  move_id   text    not null,
  line_no   integer not null,
  sku       text    not null,
  location  text    not null,
  qty       numeric not null,                    -- + in, - out
  unit_cost numeric,                             -- empty = cost not known
  add_value numeric,                             -- value without pieces (landed cost)
  primary key (epoch, move_id, line_no),
  foreign key (epoch, move_id) references ambs_erp.stock_moves (epoch, id)
);
create index stock_lines_item on ambs_erp.stock_move_lines (epoch, sku, location);
create index stock_moves_day  on ambs_erp.stock_moves (epoch, moved_at);

alter table ambs_erp.stock_moves      enable row level security;
alter table ambs_erp.stock_move_lines enable row level security;
grant select, insert on ambs_erp.stock_moves, ambs_erp.stock_move_lines to service_role;   -- no change, no delete
```

These tables, filling them from the workspace, and the compare question below were tried on a local test database with the demo data: 142 movements, 410 lines, **no difference**, and the stock value was equal to the fil. Changing or deleting a row was refused.

**Special cases the code must handle**

| Case today | In the tables |
|---|---|
| Clear data, going back to a backup | The old rows stay. `epoch` goes up by 1 and the new state is loaded under the new number |
| Practice, demo and guide movements are removed | One database function that can delete only rows marked `example` |
| The one-time cost step (Phase 3) still finds movements without a cost | One database function that can fill an **empty** cost, never change one |
| Merging duplicate products or contacts | Movements keep their old id today. The same stays true |

### Stage 2: send only what changed

- The page sends "this delivery is new, this order changed" instead of the whole workspace. A save becomes a few kilobytes.
- Every record gets a version number.
- The server keeps a **list of changes**: number, list, record, who, when.
- Whole saves from old open pages are still accepted. The server works out what changed and continues the same way.
- The full check of all data still runs on every save in this stage. When a list moves to tables, its checks move to the records of that save, and the full check also runs every night.

This stage removes the 12 MB problem for sending. Stages 3 to 5 remove it for storing and checking.

### Stage 3: stock movements, the table is the truth

1. The server reads movements from the table and puts them in the answer. The pages see no difference.
2. Stock on hand and average cost per item and place come from a **balance table**, updated in the same save. The database refuses a balance below zero.
3. The ledger gets **day totals** from the server: stock value and cost of sales per day.
4. Only then does the browser stop downloading old movements. It gets balances, day totals and the last 90 days. Older movements load when somebody opens them.
5. After 30 quiet days, movements are no longer stored in the block.

Step 4 is the biggest website change of the whole plan, because of those 60 places. It is done page by page, each one compared with the old result.

### Stage 4: sales and invoices

| Table | Holds | Rule in the database |
|---|---|---|
| `sales_orders`, `sales_lines` | Quotations and orders | Order number is unique |
| `invoices`, `invoice_lines` | Invoices with saved net, VAT and total | A confirmed invoice cannot be changed; number is unique |
| `credit_notes`, `credit_lines` | Credit notes with saved amounts | Same |
| `payments` | Payments and their reversals | Only add. One reversal per payment |
| `returns` | Returned goods | Linked to the stock movement |
| `document_numbers` | The last number per type and year | Given inside the save, so there are **no gaps and no doubles** |

- Amounts are stored to the fil, as saved by Phase 2. They are never worked out again.
- Fields that are only shown (terms, notes, paper format) stay together in one `record` field, so new fields do not need a new table.
- A delivery touches stock and the order: both are saved in one transaction.
- The links customers open to accept a quotation read the whole workspace today. They move to the new tables in this stage.

### Stage 5: the rest, one by one

1. **Purchases, vendor bills, advances, landed costs, journal entries**
2. **Trips, production orders, transfers**
3. **Contacts, leads, visits, time clock.** Last, because the privacy rules for salesmen are the strictest here. The contact safe (`contact_vault`) is filled from the block today and must be moved at the same moment.

After that the block holds only settings and small lists.

## 5. Who may see and do what

The rules stay in `privacy.js` on the server. The new tables are closed to everybody except the server function.

| Role | Stock movements | Sales and invoices |
|---|---|---|
| Owner, administrators | Everything | Everything |
| Manager, Accounts | Everything, with cost | Everything. Reversing is for Accounts (and owner, administrators) |
| Purchase, Store and staff without a role | As today: they receive everything, with cost | As today |
| Operations | Movements **without cost**; the server adds the cost | Running orders without prices; no quotations, no invoices |
| Sales | Movements without cost, names or notes | Own customers and orders; other salesmen's rows masked |
| Drivers | Nothing | Nothing (only the trip of their link) |

- For each role a test compares, field by field, what the old way sends and what the new way sends. **One extra field is a failure.**
- Why not direct table access with database rules per role? The rules hide single fields and depend on dates, sharing and approvals. Copying them into the database would mean keeping two versions of the most sensitive part of AMBS.
- As a second lock, the server's database user gets only the rights it needs: add, but not change or delete, for movements and payments.

## 6. Two people saving at the same time

- Each save takes a short lock on one counter row, so saves pass one after the other. With small saves this lasts a moment.
- **Different records:** both saves succeed. Today the second one has to start again.
- **Same record:** the second person's version number is old, so nothing is overwritten. The page takes the newest record and tries again, or shows who changed it.
- **Last pieces in stock:** 10 left, two people deliver 8 each. The first succeeds and the second gets "Only 2 left", decided by the database.
- **Invoice numbers:** given inside the lock, so two people never get the same number.
- **Pressing Save twice, or a lost connection:** every save has its own id. The same id a second time is answered with the first result and not saved again.

## 7. Real time

- The signal stays as it is: private, members only, no data in it. It also carries the change number.
- The page asks "what is new since change 4811?" and gets only those records, filtered for that person.
- If a record is no longer allowed for somebody, the answer says "remove it", so it disappears from their screen.
- A page that was away for a long time gets a full load once.
- The question every 2 minutes stays as a safety net.

## 8. Backups and restore

Today: a full copy every night at 02:00, kept 30 days, plus one per month for a year. The copies are in the **same Supabase project** as the live data.

| | In the new way |
|---|---|
| Nightly copy | The same full file, put together from block and tables at one moment. Same format, so old and new copies can both be opened |
| Going back to a copy | As today: first a copy of now, then the chosen one. Tables are loaded under a new `epoch` in the same transaction |
| Download from Export & import | Same file as today |
| Space | 42 full copies grow with your data. Query A shows it. Later copies can be packed smaller |
| **Copy outside Supabase** | **New and recommended now:** once a week, one encrypted file to a place that belongs to the company. If the project were ever lost, the nightly copies would be lost with it |

Before each switch, a restore is practised in the test project and compared. A backup that was never restored does not count. According to our notes, going back to a copy has never been tried on live data.

Please also look in the Supabase dashboard under Database › Backups to see which backups your own plan includes.

## 9. Proving that old and new are the same

**Compare question for stage 1.** It lists only differences, so an empty answer is good:

```sql compare
with old as (
  select l->>'sku' as sku, l->>'location' as location, sum((l->>'delta')::numeric) as qty,
         sum((l->>'delta')::numeric * coalesce((l->>'cost')::numeric, 0) + coalesce((l->>'addCost')::numeric, 0)) as value
    from ambs_erp.workspace w, jsonb_array_elements(w.snapshot->'state'->'events') e, jsonb_array_elements(e->'lines') l
   where w.id group by 1, 2),
new as (
  select sku, location, sum(qty) as qty, sum(qty * coalesce(unit_cost, 0) + coalesce(add_value, 0)) as value
    from ambs_erp.stock_move_lines where epoch = 1 group by 1, 2)
select coalesce(o.sku, n.sku) as sku, coalesce(o.location, n.location) as location, o.qty as qty_old, n.qty as qty_new, o.value as value_old, n.value as value_new
  from old o full join new n on n.sku = o.sku and n.location = o.location
 where o.qty is distinct from n.qty or o.value is distinct from n.value;
```

**Every night, and before every switch**

| Stock | Sales and invoices |
|---|---|
| Same number of movements, same order, every record equal field by field | Same number of orders, invoices, credit notes and payments, every record equal |
| Same pieces per item and place | Same net, VAT and total per invoice, to the fil |
| Same value per item | Same amount due per customer |
| Same stock value report and ledger account 1400, month by month | Same VAT return, trial balance and customer statements, month by month |

`scripts/check-backup.mjs` already compares the last row on a backup file. It will be extended for each stage.

**A switch is allowed only when all of these are true**

1. 14 days in a row with 0 differences, with at least one month end among them for sales.
2. All tests pass, including two people saving at once and one test per role.
3. A restore was practised.
4. Going back was practised in the test project.
5. You said OK.

One difference stops the count. It is explained and fixed, and the 14 days start again.

### Going back, stage by stage

| Stage | How | Data |
|---|---|---|
| 1 | Stop writing the second copy | The block was always the truth: nothing to do |
| 2 | The server takes only whole saves again; pages reload | Nothing to do |
| 3 and 4, first 30 days | Set the switch back to "block" | The block is still written in every save, so it is complete |
| 3 and 4, later | Rebuild the block from the tables, compare, then set the switch back | Rebuilt by a function tested before the 30 days end |
| 5 | Same as 3 and 4, for each list | Same |

- New tables are never deleted when going back. They are kept to find the cause.
- After stage 3 the block may grow past 12 MB if everything goes back into it. So stage 2 stays on, even when stage 3 goes back.
- A backup is restored only when the data itself is wrong, never just to go back to an older version.

## 10. Phone apps

| App | How it talks to AMBS | Effect |
|---|---|---|
| Driver app and driver page | Own server addresses and own tables for positions, photos and trip requests | None in stages 1 to 4. Before trips move in stage 5, every address is tested with the installed app. No new app version is planned |
| Sales app | Shows the normal website, and sends positions to its own address | Gets every change by itself. No new APK is planned |

The apps can stay open for days with an old page. That is why the server keeps taking whole saves until it has seen none for 30 days. Then old pages are asked to reload.

## 11. Risks

| Risk | What we do about it |
|---|---|
| A salesman or Operations sees too much | One test per role, field by field. Contacts move last |
| The two copies drift apart | One transaction for both, comparison every night, message to the owner |
| A check that looks at two lists is forgotten | Every rule in `validation.js` gets a line in a list: moved, or still in the full check |
| The website still expects the full history somewhere | Step 4 of stage 3 is done page by page, with old and new result compared |
| Too much at once | One list at a time. No new features in the same release |

## 12. Not known yet

- The real size and monthly growth: please run the questions of section 1.
- Which Supabase plan you have, and its limits for database size and backups.
- How fast the live server is compared with the PC used for the measurements.

## 13. Decisions for the owner

1. **Order.** Recommended: put Phases 1 to 3 live first and use them through one month end. Then build stages 0 and 1.
2. **A second Supabase project for tests**, yes or no? Recommended: yes. Please check first what it costs on your plan.
3. **A weekly copy outside Supabase**, yes or no, and where? Recommended: yes, and it does not need to wait for the rest.
4. **History on the screen.** Is it fine that pages show the last 90 days of stock movements at once, and older ones after a click?
