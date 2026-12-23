/* AMBS sales rules and privacy. ONE file, kept identical in two places (copy it after every edit):
     supabase/functions/ambs-erp/privacy.js   the server: what a salesman receives, what he may save, and every sales action
     public/assets/privacy.js                 the browser: the same rules for the screens, and for the local demo
   Operations (business role): opsView() and opsMerge() below.
   A salesman (business role "Sales") works on his own customers, leads and sales. Everybody else's are sent to him
   masked: the row stays (numbers, stock reservations and links keep working) but the name, contacts, prices and
   conversation are removed. Costs, vendors, drivers, employees and accounting never reach him.
   The owner, administrators and the other roles receive everything.

   view()    the workspace as a salesman receives it
   merge()   what is stored when a salesman saves (hidden rows come back untouched, contacts are locked after a day,
             contacts and leads are never deleted)
   finish()  after anybody's save: server-kept lists cannot be edited, and important changes are written to the owner's log
   act()     the sales actions: ask / approve, share a project, check in and out, visits, postpone or cancel with a reason,
             move contacts between salesmen, the owner's time limits, work hours, breaks, day log, messages
   news()    the short notification for the phones after an action
   Times (days, owner's choice in settings.crm): no sign of life for `sleep` days = Sleeping (still private, he is warned),
   `float` days = Floating (every salesman sees it and may take it). A customer with a running order never floats. */
(function (root) {
  const DAY = 86400000;
  const DEFAULTS = { sleep: 90, float: 104, quote: 7, edit: 24 };   // days, days, days, hours
  const ITEMS = ['materials', 'parts', 'products', 'variants', 'attributes', 'recipes'];
  const KEPT = ['crmReqs', 'shifts', 'visits', 'crmLog', 'crmMail', 'crmMsgs'];         // written only by act() and finish()
  const CAP = { crmReqs: 2000, shifts: 6000, visits: 12000, crmLog: 8000, crmMail: 500, crmMsgs: 2000 };
  const OPEN_LEAD = ['Initial', 'Ongoing', 'New', 'Contacted', 'Interested'];   // the last three: leads saved before Dec 2026
  const LEVELS = ['High', 'Med', 'Low'];
  const lc = v => String(v || '').trim().toLowerCase();
  const txt = (v, n) => String(v ?? '').trim().slice(0, n);
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const empty = v => v == null || v === '' || Array.isArray(v) && !v.length;
  const day = v => { const t = Date.parse(String(v || '').slice(0, 10)); return Number.isFinite(t) ? t : 0; };
  const isDay = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && Number.isFinite(Date.parse(v));
  const must = (ok, text) => { if (!ok) throw new Error(text); };
  const times = s => { const c = s?.settings?.crm || {}, t = { ...DEFAULTS };
    for (const k in t) if (Number.isInteger(c[k]) && c[k] > 0) t[k] = c[k];
    if (t.float <= t.sleep) t.float = t.sleep + 1;
    return t; };

  /* the work day (UAE time, UTC+4 all year): a check-in after `start` is late; `off` = days of the week without work (0 = Sunday) */
  const CLOCK = { start: '08:45', end: '18:00' }, OFF = [0], UAE = 4 * 3600000;
  const isTime = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || ''));
  const hours = s => { const c = s?.settings?.crm || {}; return { start: isTime(c.start) ? c.start : CLOCK.start, end: isTime(c.end) ? c.end : CLOCK.end, off: OFF }; };
  const atTime = (d, hm) => new Date(Date.parse(d + 'T' + hm + ':00.000Z') - UAE).toISOString();
  const offOn = (s, who, d) => (s.crmReqs || []).some(r => r.type === 'off' && r.status === 'Approved' && r.by === lc(who) && r.from <= d && r.to >= d);
  const workDay = (s, who, d) => !OFF.includes(new Date(d + 'T00:00:00Z').getUTCDay()) && !offOn(s, who, d);
  /* whole minutes after the start of the work day; 0 = in time, a day off, or not the first check-in of that day */
  const lateBy = (s, who, d, at) => !workDay(s, who, d) || (s.shifts || []).some(x => x.by === lc(who) && x.day === d && x.in < at) ? 0 : Math.max(0, Math.floor((Date.parse(at) - Date.parse(atTime(d, hours(s).start))) / 60000));
  /* a shift nobody ended closes at the end of that work day */
  const shut = (s, x) => { const end = atTime(x.day, hours(s).end), out = end > x.in ? end : x.in; return { ...x, out, auto: true, ...(x.breaks ? { breaks: x.breaks.map(b => b.to ? b : { ...b, to: out > b.from ? out : b.from }) } : {}) }; };
  const worked = (x, now) => { const end = Date.parse(x.out || now), rest = (x.breaks || []).reduce((n, b) => n + Math.max(0, Math.min(end, Date.parse(b.to || now)) - Date.parse(b.from)), 0); return Math.max(0, end - Date.parse(x.in) - rest); };

  /* last sign of life per customer and per lead (ms): owned since, sales and conversation, calls, visits, "postponed until" */
  function touches(s) {
    const c = new Map(), l = new Map(), busy = new Set();
    const up = (m, k, v) => { const t = day(v); if (k && t > (m.get(k) || 0)) m.set(k, t); };
    for (const x of custRows(s)) { up(c, x.id, x.ownedAt); up(c, x.id, x.hold?.at); up(c, x.id, x.hold?.until); for (const g of x.log || []) up(c, x.id, g.at); }
    for (const o of s.sales || []) {
      up(c, o.partnerId, o.date); up(c, o.partnerId, o.at); up(c, o.partnerId, o.touchedAt);
      for (const t of o.talks || []) up(c, o.partnerId, t.at);
      if (['Confirmed', 'Partially delivered'].includes(o.status)) busy.add(o.partnerId);
    }
    for (const x of s.leads || []) {
      up(l, x.id, x.ownedAt); up(l, x.id, x.at); up(l, x.id, x.hold?.at); up(l, x.id, x.hold?.until);
      for (const g of x.log || []) { up(l, x.id, g.at); up(c, x.partnerId, g.at); }
    }
    for (const v of s.visits || []) if (v.status === 'Done') { up(c, v.partnerId, v.doneAt); up(l, v.leadId, v.doneAt); }
    return { c, l, busy };
  }
  /* {state:'Active'|'Sleeping'|'Floating', days, left (days until floating), warn} ; rows nobody owns do not age */
  function ageOf(row, last, today, busy, t) {
    if (!row || !row.owner || busy || !last) return { state: 'Active', days: 0, left: t.float, warn: false };
    const days = Math.max(0, Math.floor((day(today) - last) / DAY));
    const state = days >= t.float ? 'Floating' : days >= t.sleep ? 'Sleeping' : 'Active';
    return { state, days, left: Math.max(0, t.float - days), warn: state === 'Sleeping' };
  }
  function ages(s, today) {
    const t = touches(s), lim = times(s);
    return {
      customer: c => ageOf(c, t.c.get(c.id), today, t.busy.has(c.id), lim),
      lead: l => OPEN_LEAD.includes(l.stage) ? ageOf(l, t.l.get(l.id), today, false, lim) : ageOf(null, 0, today, false, lim),
    };
  }
  /* days a quotation has been waiting without any change (null when it is not an open quotation) */
  function quoteIdle(o, today) {
    if (o?.status !== 'Draft' || !['Quotation', 'Sent'].includes(o.stage || 'Quotation')) return null;
    let last = Math.max(day(o.touchedAt), day(o.at), day(o.date));
    for (const t of o.talks || []) last = Math.max(last, day(t.at));
    return last ? Math.max(0, Math.floor((day(today) - last) / DAY)) : 0;
  }
  const sharedWith = (l, me) => (l?.sharedWith || []).includes(me);
  /* contacts are one list, like res.partner of Odoo: a company or a person, a customer and/or a vendor, and its own people and
     addresses (parentId = the company). A person follows its company: whoever may see the company sees its people. */
  const TB = t => t === 'customers' || t === 'suppliers' || t === 'processors' ? 'partners' : t;
  const isCust = r => !!r && !r.parentId && !!r.isCustomer;
  const isVend = r => !!r && !r.parentId && !r.isCustomer && !!(r.isSupplier || r.isProcessor);
  const custRows = s => (s.partners || []).filter(isCust);
  const vendIds = s => new Set((s.partners || []).filter(isVend).map(r => r.id));
  const usedId = (s, id) => JSON.stringify(['sales', 'leads', 'locations', 'visits', 'trips', 'jobs', 'purchases', 'orders', 'transfers', 'events', 'sendLog'].map(t => s[t] || [])).includes('"' + id + '"');

  /* ---- the pipeline board: a card can be put in any open column and in any place of it ----
     r.pipe = {from: the stage of the record itself when the card was moved, st: the column chosen (when it is another one), n: its place, at, by}.
     It is only a place on the board: when the record moves on by itself (a quotation is made, sent …) the card follows the record again. */
  const BOARD = Object.assign(Object.create(null), { Initial: 'New contact', Ongoing: 'Negotiating', Request: 'Customer request', Quotation: 'Quotation ready', Sent: 'Quotation sent' });
  const ownStage = k => /^c_[a-z0-9]{3,16}$/.test(k || '');      // a column the owner added (CRM > Configuration > Stages)
  const stageName = (s, k) => BOARD[k] || (s?.settings?.stages || []).find(x => x.k === k)?.name || k;
  const realStage = (table, r) => table === 'leads' ? !OPEN_LEAD.includes(r?.stage) ? '' : ['Initial', 'New'].includes(r.stage) ? 'Initial' : 'Ongoing' :
    r?.status !== 'Draft' ? '' : ['Request', 'Sent'].includes(r.stage) ? r.stage : 'Quotation';
  function board(table, r) {
    const real = realStage(table, r), p = real && r.pipe?.from === real ? r.pipe : null;
    return { real, stage: p && (BOARD[p.st] || ownStage(p.st)) ? p.st : real, n: Number.isFinite(p?.n) ? p.n : null, at: p?.at || '', by: p?.by || '' };
  }
  const pipeOk = p => p == null || typeof p === 'object' && !Array.isArray(p) && (p.st === undefined || !!BOARD[p.st] || ownStage(p.st)) && !!BOARD[p.from] && (p.n === undefined || Number.isFinite(p.n)) && JSON.stringify(p).length < 400;

  /* what salesman `me` may see of the workspace */
  function plan(s, me, today) {
    me = lc(me);
    const a = ages(s, today), cust = new Map(custRows(s).map(c => [c.id, c])), vend = vendIds(s);
    const hidCust = new Set(), part = new Set(), hidSales = new Set(), hidLeads = new Set(), hidNos = new Set(), mySites = new Set();
    for (const l of s.locations || []) if (l.ownerType === 'customers' && sharedWith(l, me)) mySites.add(l.id);
    for (const c of cust.values()) if (lc(c.owner) !== me && a.customer(c).state !== 'Floating') hidCust.add(c.id);
    for (const l of s.locations || []) if (mySites.has(l.id) && hidCust.has(l.partnerId)) part.add(l.partnerId);
    for (const o of s.sales || []) {
      const mine = (o.owner ? lc(o.owner) === me : lc(cust.get(o.partnerId)?.owner) === me) ||
        mySites.has(o.siteId) ||                                                     // a project shared with me: all its quotations
        lc(cust.get(o.partnerId)?.owner) === me && (s.locations || []).some(l => l.id === o.siteId && (l.sharedWith || []).length);   // and my own project that I share
      if (!mine) { hidSales.add(o.id); if (o.no) hidNos.add(o.no); }
    }
    for (const l of s.leads || []) if (lc(l.owner) !== me && a.lead(l).state !== 'Floating') hidLeads.add(l.id);
    const open = new Set((s.locations || []).filter(l => mySites.has(l.id) && l.contactPartnerId).map(l => l.contactPartnerId));   // the person to call on a project shared with me
    const hidden = (table, r) => !r || typeof r.id !== 'string' ? false : (table = TB(table)) === 'partners' ? (r.parentId ? hidCust.has(r.parentId) && !open.has(r.id) : hidCust.has(r.id)) :
      table === 'sales' ? hidSales.has(r.id) : table === 'leads' ? hidLeads.has(r.id) :
      table === 'locations' ? r.ownerType === 'customers' && hidCust.has(r.partnerId) && !mySites.has(r.id) :
      table === 'sendLog' ? [...hidNos].some(no => String(r.ref || '').includes(no)) || vend.has(r.partnerId) || r.partyType === 'suppliers' :
      LINKED.includes(table) ? hidSales.has(r.salesId) || hidCust.has(r.partnerId) && !(r.salesId && !hidSales.has(r.salesId)) : false;
    return { hidden, a, part };
  }
  const LINKED = ['trips', 'transfers', 'jobs', 'plans', 'orders'];
  const NONE = ['pplans', 'planSnaps', 'journals', 'accounts', 'certs', 'reviews', 'waCards', 'waAsks', 'checks', 'tenders', 'holds', 'ecos', 'changes', 'counts', 'forecasts', 'fcPlans', 'services', 'marks', 'scans'];   // not a salesman's business: never sent
  const GUARDED = ['partners', 'locations', 'sales', 'leads', 'sendLog', ...LINKED];
  const TEXT_KEYS = ['notes', 'note', 'address', 'address2', 'phone', 'email', 'contact', 'reference', 'mapUrl', 'url',
    'remarks', 'customerName', 'project', 'description', 'system', 'toLocation', 'receiver', 'receiverPhone', 'lat', 'lng'];
  function mask(table, r, part) {
    if (TB(table) === 'partners') {
      if (r.parentId) return { id: r.id, parentId: r.parentId, name: 'Private contact', type: r.type || 'contact', active: r.active !== false, masked: true, at: r.at };
      const base = { id: r.id, isCompany: r.isCompany !== false, isCustomer: true, ...(r.customerCode ? { customerCode: r.customerCode } : {}), phone: '', email: '', address: '', mapUrl: '', at: r.at };
      return part && part.has(r.id) ? { ...base, name: r.name, active: r.active !== false, partial: true, owner: r.owner } : { ...base, name: 'Private customer', active: false, masked: true };
    }
    if (table === 'leads') return { id: r.id, no: r.no, company: 'Private lead', source: 'Other', stage: r.stage, masked: true, at: r.at };
    if (table === 'sales') {
      const o = { masked: true };
      for (const k of ['id', 'no', 'partnerId', 'siteId', 'status', 'stage', 'date', 'at', 'due', 'location', 'example', 'guide']) if (r[k] !== undefined) o[k] = r[k];
      o.reference = ''; o.notes = '';
      o.lines = (r.lines || []).map(l => ({ sku: l.sku, qty: l.qty, price: 0, delivered: l.delivered || 0,
        ...(l.dropped ? { dropped: l.dropped } : {}), ...(l.options ? { options: l.options } : {}), ...(l.multi ? { multi: l.multi } : {}) }));
      return o;
    }
    if (table === 'locations') return { id: r.id, name: 'Private site', address: '', city: '', url: '', notes: '', lat: null, lng: null, stock: r.stock, active: r.active,
      delivery: r.delivery, project: r.project, ownerType: r.ownerType, partnerId: r.partnerId, masked: true, at: r.at };
    if (table === 'sendLog') return { ...r, to: '' };
    const o = { ...r };
    delete o.x; delete o.signedCopy;
    if (table === 'jobs' && typeof o.name === 'string') o.name = 'Private';
    if (o.destinationSnapshot) o.destinationSnapshot = { name: 'Private site', address: '', city: '', url: '', lat: null, lng: null };
    for (const k of TEXT_KEYS) if (k in o) { if (typeof o[k] === 'string') o[k] = ''; else delete o[k]; }
    return o;
  }
  /* what things cost us is never sent to a salesman */
  const COST = /^(cost|rate|rateKg|ratePc|subPrice|landed|landedCosts|bills|payments|hire|hirePrice|lc|advance|.*Cost|.*Costs)$/;
  function noCost(v) {
    if (Array.isArray(v)) return v.map(noCost);
    if (!v || typeof v !== 'object') return v;
    const o = {};
    for (const k in v) if (!COST.test(k)) o[k] = noCost(v[k]);
    return o;
  }
  const trim = (r, name) => ({ id: r.id, ...(r.code ? { code: r.code } : {}), name, active: r.active, at: r.at });
  function pubReq(r, me) { if (r.by !== me) return r; const o = { ...r }; delete o.siteId; if (!r.asked) delete o.to; return o; }   // he knows whom he asked, nothing more

  /* the workspace as salesman `me` receives it */
  function view(s, me, today) {
    me = lc(me);
    const p = plan(s, me, today), out = { ...s };
    for (const table of NONE) if (Array.isArray(s[table])) out[table] = []; delete out.watch;   // the alert log names quotations
    for (const table of GUARDED) if (Array.isArray(s[table])) out[table] = s[table].map(r => p.hidden(table, r) ? mask(table, r, p.part) : r);
    for (const table of ['materials', 'parts', 'products', 'variants', 'recipes', 'workcenters', 'events', ...LINKED]) if (Array.isArray(out[table])) out[table] = out[table].map(noCost);
    const vend = vendIds(s), buy = l => (l || []).map(x => { const o = noCost(x); delete o.price; return o; });
    if (Array.isArray(out.partners)) out.partners = out.partners.filter(r => !(r.parentId && vend.has(r.parentId))).map(r => isVend(r) ? { ...trim(r, 'Vendor'), isCompany: true,
      ...(r.isSupplier ? { isSupplier: true } : {}), ...(r.isProcessor ? { isProcessor: true } : {}), ...(r.supplierCode ? { supplierCode: r.supplierCode } : {}), phone: '', email: '', address: '',
      ...(r.leadTime != null ? { leadTime: r.leadTime } : {}), ...(r.import ? { import: true } : {}), supplies: buy(r.supplies) } : r.supplies ? { ...r, supplies: buy(r.supplies) } : r);
    if (Array.isArray(s.locations)) out.locations = out.locations.map(l => ['suppliers', 'processors'].includes(l.ownerType) ?
      { ...l, name: 'Vendor site', address: '', url: '', city: '', notes: '', lat: null, lng: null } : l);
    if (Array.isArray(s.purchases)) out.purchases = s.purchases.map(r => ({ id: r.id, no: r.no, partnerId: r.partnerId, location: r.location, status: r.status, date: r.date, due: r.due,
      salesId: r.salesId, at: r.at, notes: '', lines: (r.lines || []).map(l => ({ sku: l.sku, qty: l.qty, received: l.received || 0, price: 0 })) }));
    if (Array.isArray(s.drivers)) out.drivers = s.drivers.map(r => ({ ...trim(r, 'Driver'), phone: '', vehicles: [] }));
    if (Array.isArray(s.employees)) out.employees = s.employees.filter(e => e.department === 'Sales').map(e => ({ id: e.id, name: e.name, department: 'Sales', active: e.active, ...(lc(e.email) === me ? { email: e.email } : {}) }));
    out.events = (out.events || []).filter(e => !root.AMBS_COSTS.isValue(e)).map(e => { const o = { ...e }; for (const k of ['partnerId', 'partyType', 'note', 'notes', 'reference', 'by', 'image', 'x']) delete o[k]; return o; });
    const set = s.settings || {}, roles = {};
    for (const k in set.roles || {}) if (set.roles[k] === 'Sales') roles[k] = 'Sales';
    out.settings = { ...set, roles };
    if (set.goals) out.settings.goals = set.goals[me] ? { [me]: set.goals[me] } : {};   // the target of another salesman is not his business
    out.crmLog = [];
    out.shifts = (s.shifts || []).filter(r => r.by === me);
    out.visits = (s.visits || []).filter(r => r.by === me);
    out.crmMail = (s.crmMail || []).filter(r => r.by === me);
    out.crmMsgs = (s.crmMsgs || []).filter(r => r.to === me);
    out.crmReqs = (s.crmReqs || []).filter(r => r.by === me || r.type === 'project' && r.to === me).map(r => pubReq(r, me));
    return out;
  }

  /* office staff receive everything except who checked in where and the owner's log */
  const staffView = (s, me) => ({ ...s, crmLog: [], crmMsgs: [], crmReqs: (s.crmReqs || []).filter(r => !['time', 'off'].includes(r.type)), shifts: (s.shifts || []).filter(r => r.by === lc(me)) });

  /* ---- Operations (business role): products, purchasing, customers, vendors, drivers and deliveries, and nothing of sales, CRM or
     accounting. A confirmed order reaches him as what must be bought, made and delivered, without prices; a quotation does not reach
     him at all (only its number, when something is already made or bought for it). His save is compared with what he was sent, so
     what he was not sent can never be changed or lost by it. ---- */
  const isOps = (settings, person) => (settings?.roles || {})[lc(person)] === 'Operations';
  const OPS_NONE = ['leads', 'accounts', 'journals', 'crmLog', 'crmMsgs', 'crmReqs', 'crmMail', 'visits'];
  const OPS_SALE = ['id', 'no', 'partnerId', 'siteId', 'status', 'date', 'at', 'due', 'expMonth', 'location', 'example', 'guide', 'demo', 'contactPartnerId', 'plan', 'drawings', 'reference', 'notes'];
  const OPS_HIDE = { partners: ['log', 'next', 'nextWhat', 'acts', 'hold', 'priority', 'creditLimit', 'sharedWith'], locations: ['proposals', 'sharedWith'], purchases: ['bills', 'payments', 'advances', 'lcDoc'] };
  const RUNNING = ['Confirmed', 'Partially delivered', 'Delivered'];
  const without = (r, keys) => { if (!keys.some(k => k in r)) return r; const o = { ...r }; for (const k of keys) delete o[k]; return o; };
  function opsSale(r) {
    const run = RUNNING.includes(r.status), o = run ? {} : { masked: true };
    for (const k of run ? OPS_SALE : ['id', 'no', 'partnerId', 'siteId', 'status', 'date', 'at', 'location', 'example', 'guide', 'demo']) if (r[k] !== undefined) o[k] = r[k];
    o.reference = o.reference || ''; o.notes = o.notes || '';
    o.lines = (r.lines || []).map(l => { const x = { ...l, price: 0 }; for (const k of ['discount', 'cost', 'margin', 'vat', 'total']) delete x[k]; return x; });
    return o;
  }
  function opsView(s, me) {
    const out = { ...staffView(s, me) };
    for (const t of OPS_NONE) if (Array.isArray(s[t])) out[t] = [];
    for (const t in OPS_HIDE) if (Array.isArray(s[t])) out[t] = s[t].map(r => r && typeof r === 'object' ? without(r, OPS_HIDE[t]) : r);
    const used = JSON.stringify(['orders', 'purchases', 'plans', 'jobs', 'events', 'trips', 'transfers', 'pplans', 'waAsks'].map(t => s[t] || []));
    out.sales = (s.sales || []).filter(r => RUNNING.includes(r.status) || used.includes('"' + r.id + '"')).map(opsSale);
    if (Array.isArray(s.sendLog)) { const vend = vendIds(s); out.sendLog = s.sendLog.filter(r => vend.has(r.partnerId) || r.partyType === 'suppliers'); }
    // what an item costs is not sent to him either (costs.js); the server gives his stock movements their cost. Purchase prices stay: he buys
    for (const t of ['materials', 'parts', 'products', 'variants', 'workcenters']) if (Array.isArray(s[t])) out[t] = s[t].map(noCost);
    out.events = (s.events || []).filter(e => !root.AMBS_COSTS.isValue(e)).map(noCost);
    if (s.settings?.goals) out.settings = without(s.settings, ['goals']);
    out.changes = root.AMBS_TRAIL ? root.AMBS_TRAIL.forOps(out, s.changes) : [];   // record history without prices (trail.js)
    delete out.watch;   // the alert log names quotations; Operations sees his alerts on the page
    return out;
  }
  /* put the changes between `sent` and `got` on top of `cur` */
  const ided = a => a.every(r => r && typeof r === 'object' && typeof r.id === 'string');
  function graft(cur, sent, got) {
    if (same(sent, got)) return cur;
    if (Array.isArray(cur) && Array.isArray(sent) && Array.isArray(got)) {
      if (cur.length + sent.length + got.length && ided(cur) && ided(sent) && ided(got)) {
        const S = new Map(sent.map(r => [r.id, r])), G = new Map(got.map(r => [r.id, r])), there = new Set(cur.map(r => r.id));
        return [...cur.filter(r => !S.has(r.id) || G.has(r.id)).map(r => S.has(r.id) ? graft(r, S.get(r.id), G.get(r.id)) : r), ...got.filter(r => !there.has(r.id))];
      }
      return cur.length === sent.length && sent.length === got.length ? got.map((g, i) => graft(cur[i], sent[i], g)) : got;
    }
    const obj = v => v && typeof v === 'object' && !Array.isArray(v);
    if (obj(cur) && obj(sent) && obj(got)) {
      const o = {};
      for (const k of new Set([...Object.keys(cur), ...Object.keys(got)])) {
        if (k in cur && !(k in sent)) o[k] = cur[k];
        else if (k in got) o[k] = k in sent ? graft(cur[k], sent[k], got[k]) : got[k];
      }
      return o;
    }
    return got;
  }
  function opsMerge(cur, cand, me) {
    const sent = opsView(cur, me), out = { ...cur }, by = list => new Map((list || []).map(r => [r?.id, r])), no = 'This is not part of your work.';
    for (const t in cand) if (Array.isArray(cand[t]) && !OPS_NONE.includes(t) && t !== 'shifts') out[t] = Array.isArray(cur[t]) ? graft(cur[t], sent[t] || [], cand[t]) : cand[t];
    out.settings = cand.settings ? graft(cur.settings, sent.settings, cand.settings) : cur.settings;      // a real change is refused by the server
    // orders: only what is delivered changes; the order itself, its prices and its invoices stay
    const was = by(cur.sales), now = by(cand.sales);
    must((cand.sales || []).every(r => was.has(r.id)), 'Quotations and orders are not part of your work.');
    must(sent.sales.every(r => now.has(r.id)), 'Orders cannot be deleted.');
    out.sales = (out.sales || []).map(r => { const o = was.get(r.id); if (o === r) return o;
      must(RUNNING.includes(o.status) && RUNNING.includes(r.status) && r.lines?.length === (o.lines || []).length && r.partnerId === o.partnerId, 'Quotations and orders are not part of your work.');
      return { ...r, no: o.no, lines: r.lines.map((l, i) => { const x = { ...l, qty: o.lines[i].qty }; if ('price' in o.lines[i]) x.price = o.lines[i].price; else delete x.price; return x; }) }; });
    // customers are added and corrected, never deleted or put away
    const C = by(cand.partners), was0 = by(cur.partners);
    for (const r of cur.partners || []) { if (!isCust(r) && !(r.parentId && isCust(was0.get(r.parentId)))) continue; const n = C.get(r.id); if (r.example && !n) continue;
      must(n && !(r.active !== false && n.active === false), r.parentId ? 'You can add and edit contacts, but not delete them.' : 'You can add and edit customers, but not delete them.'); }
    const L = by(cand.locations);
    for (const r of cur.locations || []) if (r.ownerType === 'customers' && !r.example) { const n = L.get(r.id);
      must(n && !(r.active !== false && n.active === false), 'You can add and edit projects, but not delete them.'); }
    // a purchase that accounts has billed or paid keeps its lines
    const P = by(cand.purchases);
    for (const r of cur.purchases || []) if (r.bills?.length || r.advances?.length || r.payments?.length || r.lcDoc) { const n = P.get(r.id);
      must(n, 'Purchase ' + r.no + ' has a vendor bill or a payment. It cannot be deleted.');
      if (r.bills?.length) must(n.lines?.length >= r.lines.length && r.lines.every((l, i) => n.lines[i].sku === l.sku), 'Purchase ' + r.no + ' already has a vendor bill. Its items cannot be removed.'); }
    return out;
  }

  /* ---- the one-day rule: after `edit` hours a salesman needs the owner's permission to change a contact ---- */
  const FREE = ['noMail', 'priority', 'interests', 'tags', 'next', 'nextWhat', 'acts', 'log', 'notes', 'owner', 'ownedAt', 'addedAt', 'hold', 'at', 'masked', 'partial'];
  const LOCKED = { partners: null, leads: ['company', 'contact', 'contactPartnerId', 'phone', 'mobile', 'email'], locations: ['contactPartnerId'] };
  const granted = (s, table, id, me, stamp) => (s.crmReqs || []).find(r => r.type === 'edit' && TB(r.table) === TB(table) && r.id2 === id && r.by === lc(me) && r.status === 'Approved' && r.until > stamp);
  function mayEdit(s, table, row, me, stamp) {
    if (!row) return true;
    const added = Date.parse(row.addedAt || '') || 0;   // a person of a company: the permission for the company counts too
    return Date.parse(stamp) - added < times(s).edit * 3600000 || !!granted(s, table, row.id, me, stamp) || !!row.parentId && !!granted(s, table, row.parentId, me, stamp);
  }
  /* the contact fields that change between two versions; filling in an empty field is always fine */
  const kept = (x, y) => same(x, y) || !!x && !!y && typeof x === 'object' && typeof y === 'object' && Object.keys(x).every(k => empty(x[k]) || same(x[k], y[k]));
  function contactChanges(table, was, now) {
    const keys = LOCKED[table] || [...new Set([...Object.keys(was), ...Object.keys(now)])].filter(k => !FREE.includes(k));
    return keys.filter(k => !same(was[k], now[k]) && !empty(was[k]) &&
      !(['positions', 'contacts'].includes(k) && Array.isArray(now[k]) && Array.isArray(was[k]) && was[k].every((x, i) => kept(x, now[k][i]))));
  }
  function checkContact(s, table, was, now, me, stamp) {
    const diff = contactChanges(table, was, now);
    must(!diff.length || mayEdit(s, table, was, me, stamp), 'This contact is locked after ' + times(s).edit + ' hours. Click “Ask to edit” to get permission.');
  }

  /* what is stored when salesman `me` saves `cand` over `cur` */
  function merge(cur, cand, me, today, stamp) {
    me = lc(me);
    const p = plan(cur, me, today), out = { ...cur };                // everything he does not sell stays exactly as it is
    const byId = list => new Map((list || []).filter(r => r && typeof r.id === 'string').map(r => [r.id, r]));
    const P0 = byId(cur.partners), P1 = byId(cand.partners), side = r => isCust(r) || !!r?.parentId && isCust(P0.get(r.parentId));   // the customer side of the contacts is his
    for (const table of ['partners', 'leads', 'sales', 'locations']) {
      const before = cur[table] || [], after = cand[table] || [], next = byId(after), was = new Set(before.map(r => r?.id)), rows = [];
      const own = table !== 'locations';
      for (const r of before) {
        const n = next.get(r?.id);
        if (p.hidden(table, r) || typeof r?.id !== 'string' || table === 'locations' && r.ownerType !== 'customers' || table === 'partners' && !side(r)) { rows.push(r); continue; }
        if (!n) {   // contacts and leads are never deleted by a salesman; a request only on the day it was written
          if (table === 'sales' && lc(r.owner) === me && r.status === 'Draft' && String(r.at || '').slice(0, 10) === String(stamp).slice(0, 10)) continue;
          if (table === 'partners' && r.parentId && !usedId(cur, r.id) && mayEdit(cur, table, r, me, stamp)) continue;   // a person nobody uses, while it may still be changed
          rows.push(r); continue;
        }
        const row = { ...n }; delete row.masked; delete row.partial;
        for (const k of ['addedAt', 'hold', 'sharedWith']) if (r[k] !== undefined) row[k] = r[k]; else delete row[k];
        if (table === 'partners' && r.parentId) { row.parentId = r.parentId; for (const k of ['owner', 'ownedAt', 'isCustomer', 'isSupplier', 'isProcessor', 'isCompany']) delete row[k]; }
        else if (own) {
          const floating = table !== 'sales' && lc(r.owner) !== me;      // visible and not his = floating
          if (floating && lc(n.owner) === me) { row.owner = me; row.ownedAt = stamp; }
          else { if (r.owner) row.owner = r.owner; else delete row.owner; if (r.ownedAt) row.ownedAt = r.ownedAt; else delete row.ownedAt; }
        } else { row.ownerType = r.ownerType; row.partnerId = r.partnerId; row.stock = r.stock; }
        if (table === 'sales') {                                         // deliveries, invoices and payments are not his to change
          if (r.invoices) row.invoices = r.invoices; else delete row.invoices;
          if (['Partially delivered', 'Delivered'].includes(r.status) || !['Draft', 'Confirmed', 'Cancelled'].includes(row.status)) row.status = r.status;
          if (row.invoices && (row.status === 'Cancelled' || row.status === 'Draft' && r.status !== 'Draft')) { must(!row.invoices.some(i => i.status === 'Posted'), 'This order has a confirmed invoice.');
            row.invoices = row.invoices.filter(i => i.status !== 'Draft'); if (!row.invoices.length) delete row.invoices; }
          if ((r.lines || []).some(l => l.delivered > 0)) row.lines = r.lines; else row.lines = (row.lines || []).map(l => ({ ...l, delivered: 0 }));
        }
        if (LOCKED[table] !== undefined && !same(r, row)) checkContact(cur, table, r, row, me, stamp);
        if (table === 'locations' && r.active !== false && row.active === false) must(mayEdit(cur, table, r, me, stamp), 'Only the office can remove a project after ' + times(cur).edit + ' hours.');
        rows.push(row);
      }
      for (const n of after) {
        if (!n || was.has(n.id) || n.masked || n.partial) continue;
        const row = { ...n }; delete row.hold; delete row.sharedWith;
        if (table === 'sales') { delete row.invoices; row.status = 'Draft'; row.lines = (row.lines || []).map(l => ({ ...l, delivered: 0 })); }
        if (table === 'partners' && row.parentId) {                      // a new person: only for a customer he may see
          const up = P0.get(row.parentId) || P1.get(row.parentId);
          if (!up || !isCust(up) || P0.has(up.id) && p.hidden('partners', up) || up.partial || up.masked) continue;
          for (const k of ['owner', 'ownedAt', 'isCustomer', 'isSupplier', 'isProcessor', 'isCompany']) delete row[k];
        } else if (table === 'partners' && !isCust(row)) continue;        // vendors belong to the office
        else if (own) Object.assign(row, { owner: me }, table === 'sales' ? {} : { ownedAt: stamp });
        else if (row.ownerType !== 'customers') continue;                // our stores and vendor sites belong to the office
        rows.push(row);
      }
      out[table] = rows;
    }
    // messages he sent; production and purchase drafts his confirmation made; his cancelled order's open trips
    const add = (table, fix = r => r) => { const was = new Set((cur[table] || []).map(r => r.id));
      out[table] = [...(cur[table] || []), ...(cand[table] || []).filter(r => r && !was.has(r.id)).map(fix)]; };
    const cost = sku => { for (const t of ['variants', 'parts', 'materials']) { const r = (cur[t] || []).find(x => x.id === sku);
      if (r) { const c = r.cost ?? r.ratePc ?? (t === 'variants' ? (cur.parts || []).find(x => x.id === r.partId)?.cost : null); return Number.isFinite(c) ? c : 0; } } return 0; };
    const price = (supplier, sku) => { const x = ((cur.partners || []).find(r => r.id === supplier)?.supplies || []).find(y => y.sku === sku); return Number.isFinite(x?.price) ? x.price : cost(sku); };
    add('sendLog', r => ({ ...r, by: r.by }));
    if ((out.sendLog || []).length > 3000) out.sendLog = out.sendLog.slice(-3000);
    add('orders', r => ({ ...r, status: 'Draft' }));
    add('transfers', r => ({ ...r, status: r.status === 'Ready' ? 'Ready' : 'Draft' }));
    add('purchases', r => ({ ...r, status: 'Draft', approvedBy: undefined, lines: (r.lines || []).map(l => ({ ...l, received: 0, price: price(r.partnerId, l.sku) })) }));
    const grown = byId(cand.purchases);
    out.purchases = out.purchases.map(r => { const n = grown.get(r.id);
      if (!n || r.status !== 'Draft' || !(cur.purchases || []).includes(r)) return r;
      const lines = r.lines.map(l => ({ ...l }));
      for (const l of n.lines || []) { const x = lines.find(y => y.sku === l.sku);
        if (!x) lines.push({ ...l, received: 0, price: price(r.partnerId, l.sku) }); else if (l.qty > x.qty) x.qty = l.qty; }
      return same(lines, r.lines) ? r : { ...r, lines }; });
    // a won order that goes back to a quotation takes its untouched production and purchase drafts with it
    const undone = new Set((cur.sales || []).filter(r => r.status === 'Confirmed' && out.sales.some(n => n.id === r.id && n.status === 'Draft')).map(r => r.id));
    if (undone.size) { out.orders = (out.orders || []).filter(o => !(undone.has(o.salesId) && o.status === 'Draft' && !o.received));
      out.purchases = (out.purchases || []).filter(x => !(undone.has(x.salesId) && !x.salesIds?.length && x.status === 'Draft' && (x.lines || []).every(l => !l.received))); }
    for (const table of ['trips', 'transfers']) { const n = byId(cand[table]);
      out[table] = (out[table] || []).map(r => !p.hidden(table, r) && r.status !== 'Cancelled' && n.get(r.id)?.status === 'Cancelled' && ['Next', 'On the way', 'Draft', 'Ready'].includes(r.status) ? { ...r, status: 'Cancelled' } : r); }
    if ((cand.variants || []).length) add('variants');                   // a configuration made for his order
    // a request or quotation for a floating customer makes the salesman its owner again
    const mineNew = new Set((out.sales || []).filter(o => lc(o.owner) === me && !(cur.sales || []).some(x => x.id === o.id)).map(o => o.partnerId));
    out.partners = (out.partners || []).map(c => {
      if (!mineNew.has(c.id) || !isCust(c) || lc(c.owner) === me) return c;
      const old = P0.get(c.id);
      if (old && p.part.has(c.id)) return old;                           // a shared project: the customer stays with his salesman
      must(!old || !p.hidden('partners', old), 'This customer belongs to another salesman.');
      return { ...c, owner: me, ownedAt: stamp };
    });
    for (const o of out.sales) if (!(cur.sales || []).some(x => x.id === o.id) && p.part.has(o.partnerId))
      must((cur.locations || []).some(l => l.id === o.siteId && sharedWith(l, me)), 'Choose the project that is shared with you.');
    for (const l of out.locations) if (!(cur.locations || []).some(x => x.id === l.id))
      must(!(cur.partners || []).some(c => c.id === l.partnerId && isCust(c) && p.hidden('partners', c)), 'This customer belongs to another salesman.');
    return out;
  }

  /* ---- nearly the same company name ---- one or two wrong letters, the words in another order, or only a general word more
     ("Emaar" and "Emaar Properties"). Names with other numbers in them are never the same ("Tower 1" and "Tower 2"). */
  const PLAIN = new Set('general trading contracting contractors contractor construction constructions building buildings builders group international properties property real estate services service engineering engineers projects project works industries industrial technical uae dubai abu dhabi sharjah ajman middle east interiors holding holdings solutions'.split(' '));
  function nameParts(v) {
    const w = String(v || '').toLowerCase().normalize('NFKD').replace(/&/g, ' and ').replace(/[.'’]/g, '').replace(/\(demo\)/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
      .replace(/( (llc|l l c|fze|fzco|fzc|fz|dmcc|dwc|est|establishment|co|company|ltd|limited|pjsc|psc|wll|inc))+$/, '').split(' ').filter(x => x && !['al', 'el', 'the', 'and'].includes(x)).map(x => x.replace(/^(al|el)(?=\p{L}{4})/u, '').replace(/ph/g, 'f').replace(/(\D)\1+/g, '$1'));
    const plain = w.filter(x => PLAIN.has(x)), core = w.filter(x => !PLAIN.has(x));
    return { all: w.join(''), sorted: [...w].sort().join(''), core: core.join(''), plain, nums: w.filter(x => /\d/.test(x)).sort().join(' ') };
  }
  function apart(a, b, most) {            // how many letters are different; stops when it is more than `most`
    if (Math.abs(a.length - b.length) > most) return most + 1;
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const next = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) { next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (next[j] < low) low = next[j]; }
      if (low > most) return most + 1; row = next; }
    return row[b.length];
  }
  function alikeParts(x, y) {
    if (!x.all || !y.all || x.nums !== y.nums) return false;
    if (x.all === y.all || x.sorted === y.sorted) return true;
    if (x.core.length >= 4 && x.core === y.core && (x.plain.every(w => y.plain.includes(w)) || y.plain.every(w => x.plain.includes(w)))) return true;
    const n = Math.min(x.all.length, y.all.length), most = n >= 12 ? 2 : n >= 6 ? 1 : 0;
    return most > 0 && apart(x.all, y.all, most) <= most;
  }
  const alike = (a, b) => alikeParts(nameParts(a), nameParts(b));
  /* many names at once: only names with the same beginning, the same end or the same words are compared */
  function nameBook() {
    const at = new Map(), keys = p => ['a' + p.all.slice(0, 3), 'z' + p.all.slice(-3), 'c' + p.core, 's' + p.sorted];
    return { add(name, ref) { const p = nameParts(name), e = { p, ref }; if (p.all) for (const k of keys(p)) at.has(k) ? at.get(k).push(e) : at.set(k, [e]); },
      find(name) { const p = nameParts(name), out = new Set(); if (p.all) for (const k of keys(p)) for (const e of at.get(k) || []) if (!out.has(e.ref) && alikeParts(p, e.p)) out.add(e.ref); return [...out]; } };
  }

  /* ---- is this company already a customer (or a vendor)? ---- the same Google place, the same name without LLC, FZE, dots and spaces, the same TRN,
     the same phone, the same email, or nearly the same name */
  const firm = v => String(v || '').toLowerCase().normalize('NFKD').replace(/&/g, ' and ').replace(/[.'’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .replace(/( (llc|l l c|fze|fzco|fzc|fz|dmcc|dwc|est|establishment|co|company|ltd|limited|pjsc|psc|wll|inc))+$/, '').replace(/ /g, '');
  const digits = v => String(v || '').replace(/\D/g, '').replace(/^(00)?971/, '').replace(/^0/, '');
  function taken(s, r) {
    const name = firm(r?.name), tel = digits(r?.phone), trn = String(r?.trn || '').replace(/\D/g, ''), mail = lc(r?.email), list = (s.partners || []).filter(c => (r?.table === 'suppliers' ? !c.parentId && (c.isSupplier || c.isProcessor) : isCust(c)) && c.id !== r?.id && c.active !== false && !c.masked), hit = (kind, f) => { const c = list.find(f); return c && { kind, id: c.id }; };
    const parts = nameParts(r?.name), skip = new Set(s.settings?.notSame || []);
    return r?.placeId && hit('place', c => c.placeId === r.placeId) || name.length > 1 && hit('name', c => firm(c.name) === name) || trn.length === 15 && hit('trn', c => String(c.trn || '').replace(/\D/g, '') === trn) ||
      tel.length > 6 && hit('phone', c => digits(c.phone) === tel) || mail && hit('email', c => lc(c.email) === mail) || parts.all && hit('like', c => !skip.has(pairKey(c.id, r.id)) && alikeParts(parts, nameParts(c.name))) || null;
  }
  const pairKey = (a, b) => [a, b].sort().join('|');

  /* ---- two copies become one ---- everything that belongs to `drop` (quotations, projects, visits, opportunities, purchases …) goes to `keep`; empty boxes of
     `keep` are filled, and what is different goes to its notes. Posted stock movements never change, so a copy that is named in one is archived, not deleted. */
  function join(s, T, keepId, dropId, me, stamp) {
    const goods = T === 'materials' || T === 'parts', tab = goods ? T : 'partners', get = id => (s[tab] || []).find(r => r.id === id), a = get(keepId), b = get(dropId), word = goods ? 'item' : T === 'customers' ? 'customer' : 'vendor';
    must(a && b && a !== b, 'This ' + word + ' no longer exists. Open the page again.'); must(a.active !== false, a.name + ' is archived. Keep the other one.');
    const empty = v => v === undefined || v === null || v === '' || Array.isArray(v) && !v.length, posted = JSON.stringify(s.events || []);
    if (goods) {
      must(lc(a.unit) === lc(b.unit), a.name + ': one is counted in ' + a.unit + ' and the other in ' + b.unit + ', so they cannot be merged.');
      must(!posted.includes(JSON.stringify(b.id)), b.name + ' (' + b.code + ') has stock movements. Keep that one, or first bring its stock to 0 and archive it.');
      must(!(s.variants || []).some(v => v.partId === b.id) && !(s.recipes || []).some(r => r.id === b.id), b.name + ' (' + b.code + ') has variants or its own bill of materials. Keep that one.');
    }
    const swap = (from, to) => { const walk = v => { if (v === from) return to; if (!v || typeof v !== 'object') return v;
        if (Array.isArray(v)) { let on = false; const n = v.map(x => { const y = walk(x); if (y !== x) on = true; return y; }); return on ? n : v; }
        let on = false; const n = {}; for (const k in v) { const y = walk(v[k]), q = k === from ? to : k; if (y !== v[k] || q !== k) on = true; n[q] = y; } return on ? n : v; };
      for (const t of Object.keys(s)) if (Array.isArray(s[t]) && t !== 'events' && t !== tab) s[t] = walk(s[t]); };
    const before = new Set([...(s.sales || []), ...(s.leads || [])].filter(r => r.partnerId === b.id).map(r => r.id)), sites = new Set((s.locations || []).filter(l => l.partnerId === b.id).map(l => l.id));
    swap(b.id, a.id);
    const n = { ...a }, box = T === 'suppliers' ? 'details' : 'notes', more = [], PLACE = ['address', 'street', 'street2', 'city', 'state', 'zip', 'country', 'mapUrl', 'url', 'lat', 'lng', 'placeId'];
    const SKIP = new Set(['id', 'code', 'name', 'at', 'active', 'mergedInto', 'owner', 'ownedAt', 'addedAt', 'createdBy', 'createdAt', 'editedBy', 'editedAt', 'contacts', 'positions', 'position', 'contactPhone', 'demo', 'example', 'aka', box, ...(a.address ? PLACE : [])]);
    for (const k in b) { if (SKIP.has(k) || empty(b[k])) continue;
      if (empty(n[k])) n[k] = b[k];
      else if (Array.isArray(n[k]) && Array.isArray(b[k])) { const id = x => k === 'supplies' ? x?.sku : JSON.stringify(x), had = new Set(n[k].map(id)); n[k] = [...n[k], ...b[k].filter(x => !had.has(id(x)))]; }
      else if (k === 'x' && typeof b.x === 'object') n.x = { ...b.x, ...Object.fromEntries(Object.entries(a.x).filter(([, v]) => !empty(v))) }; }
    if (!goods) {
      // the people and addresses of the copy move to the company that stays
      must(s.partners.filter(r => r.parentId === a.id || r.parentId === b.id).length <= 50, a.name + ' would have more than 50 contacts.');
      s.partners = s.partners.map(r => r.parentId === b.id ? { ...r, parentId: a.id, at: stamp } : r);
      if (firm(a.name) !== firm(b.name)) more.push('Also called: ' + b.name);
      if (b.phone && digits(b.phone) !== digits(n.phone)) more.push('Phone: ' + b.phone);
      if (b.email && lc(b.email) !== lc(n.email)) more.push('Email: ' + b.email);
      if (b.trn && b.trn !== n.trn) more.push('TRN: ' + b.trn);
      if (b.address && a.address && words(b.address) !== words(a.address)) more.push('Address: ' + b.address);
      if (T === 'customers') {
        if (!n.owner && b.owner) { n.owner = b.owner; n.ownedAt = b.ownedAt || stamp; }
        for (const t of ['sales', 'leads']) s[t] = (s[t] || []).map(r => { if (!before.has(r.id) || lc(r.owner) === lc(n.owner)) return r; const x = { ...r }; if (n.owner) { x.owner = n.owner; if (t === 'leads') x.ownedAt = stamp; } else { delete x.owner; delete x.ownedAt; } return x; });
      }
      /* the same project on both: one project */
      for (const id of sites) { const l = s.locations.find(x => x.id === id), twin = l && !l.stock && l.active !== false && s.locations.find(x => x.id !== id && x.partnerId === a.id && x.ownerType === T && x.active !== false && !x.stock && !!x.project === !!l.project && words(x.name) === words(l.name) && (l.project || words(x.address) === words(l.address)));
        if (!twin || posted.includes(JSON.stringify(id))) continue;
        const x = { ...twin }; for (const k in l) if (empty(x[k]) && !empty(l[k])) x[k] = l[k]; else if (['drawings', 'proposals', 'files'].includes(k) && Array.isArray(l[k])) x[k] = [...x[k], ...l[k]];
        s.locations = s.locations.filter(y => y.id !== id).map(y => y.id === twin.id ? x : y); swap(id, twin.id); }
    }
    const aka = [...new Set([...(a.aka || []), ...(b.aka || []), goods ? b.code : b.name])].filter(x => x && x !== (goods ? a.code : a.name)).slice(-30); if (aka.length) n.aka = aka;   // an Excel file with the old name finds this one
    const notes = [a[box], b[box] !== a[box] && b[box], ...more].filter(Boolean).join('\n').slice(0, 4000); if (notes) n[box] = notes;
    if (b.addedAt && (!n.addedAt || b.addedAt < n.addedAt)) n.addedAt = b.addedAt;
    n.at = stamp; n.editedBy = me; n.editedAt = stamp;
    s[tab] = s[tab].map(r => r.id === a.id ? n : r.mergedInto === b.id ? { ...r, mergedInto: a.id } : r).flatMap(r => r.id !== b.id ? [r] : posted.includes(JSON.stringify(b.id)) ? [{ ...b, active: false, mergedInto: a.id, at: stamp }] : []);
    if (!b.example) log(s, me, stamp, 'contact', 'Merged ' + word + ' ' + b.name + (b.code ? ' (' + b.code + ')' : '') + ' into ' + a.name + (a.code ? ' (' + a.code + ')' : ''), [T, a.id]);
  }

  /* ---- the owner's log ---- */
  const newId = () => (root.crypto?.randomUUID ? root.crypto.randomUUID() : 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9));
  function log(s, who, stamp, kind, text, ref) {
    s.crmLog = [...(s.crmLog || []), { id: newId(), at: stamp, by: lc(who), kind, text: txt(text, 400), ...(ref ? { ref } : {}) }].slice(-CAP.crmLog);
  }
  const FIELD = { name: 'name', company: 'company', phone: 'phone', email: 'email', contact: 'contact person', contactName: 'contact person', contactPhone: 'contact phone', address: 'address',
    positions: 'contact people', job: 'job position', mobile: 'personal number', website: 'website', active: 'archived / active', owner: 'salesman', trn: 'TRN' };
  const show = v => Array.isArray(v) ? v.map(x => [x?.position, x?.phone].filter(Boolean).join(' ')).join(', ') : v === undefined || v === '' ? '(empty)' : String(v).slice(0, 80);
  /* after any save: `next` is about to be stored over `cur` by `who` {email, role} */
  function finish(cur, next, who, stamp) {
    if (!cur) return next;
    const me = lc(who.email), admin = ['admin', 'owner'].includes(who.role), s = { ...next };
    for (const t of KEPT) if (!admin || (next.partners || []).length) s[t] = cur[t] || [];   // only “Clear data” empties them
    const places = new Map(custRows(cur).map(c => [c.id, c.placeId]));      // one company of Google Maps is one customer
    for (const c of custRows(s)) if (c.placeId && places.get(c.id) !== c.placeId) must(taken(s, c)?.kind !== 'place', 'This company is already in AMBS. Open that customer, or ask the office.');
    for (const t of ['partners', 'leads']) {
      const was = new Map((cur[t] || []).map(r => [r.id, r])), there = new Set((s[t] || []).map(r => r.id)), P = new Map([...(cur.partners || []), ...(s.partners || [])].map(r => [r.id, r]));
      const kid = r => t === 'partners' && !!r.parentId, ours = r => t !== 'partners' || isCust(r) || kid(r) && isCust(P.get(r.parentId));
      s[t] = (s[t] || []).map(r => { const o = was.get(r.id); if (o) { if (o.addedAt === r.addedAt) return r; const n = { ...r }; if (o.addedAt) n.addedAt = o.addedAt; else delete n.addedAt; return n; } return { ...r, addedAt: stamp }; });
      // only an administrator can delete a customer; a person of a company that is used on a document is never deleted, only archived
      for (const r of cur[t] || []) if (!there.has(r.id) && !r.example && (kid(r) ? usedId(s, r.id) : !admin && ours(r))) s[t] = [...s[t], r];
      for (const r of s[t]) {
        const o = was.get(r.id), name = kid(r) ? r.name + ' (' + (P.get(r.parentId)?.name || '') + ')' : r.name || r.company, what = t === 'partners' ? kid(r) ? 'contact' : 'customer' : 'lead';
        if (r.example || !ours(r)) continue;
        if (!o) { log(s, me, stamp, 'contact', 'Added ' + what + ' ' + name, [t, r.id]); continue; }
        if (o === r) continue;
        const keys = Object.keys(FIELD).filter(k => !same(o[k], r[k]));
        if (keys.length) log(s, me, stamp, 'contact', 'Changed ' + what + ' ' + name + ': ' + keys.map(k => FIELD[k] + ' ' + show(o[k]) + ' → ' + show(r[k])).join('; '), [t, r.id]);
        if (t === 'leads' && o.stage !== r.stage) log(s, me, stamp, 'stage', name + ': ' + o.stage + ' → ' + r.stage + (r.lost ? ' (' + r.lost.reason + (r.lost.note ? ': ' + r.lost.note : '') + ')' : ''), [t, r.id]);
      }
      for (const r of cur[t] || []) if (!there.has(r.id) && !r.example && ours(r) && !s[t].some(x => x.id === r.id)) log(s, me, stamp, 'contact', 'Deleted ' + (t === 'partners' ? kid(r) ? 'contact ' : 'customer ' : 'lead ') + (r.name || r.company), [t, r.id]);
    }
    const sales = new Map((cur.sales || []).map(r => [r.id, r])), cname = id => (s.partners || []).find(c => c.id === id)?.name || '';
    s.sales = (s.sales || []).map(r => { const o = sales.get(r.id); if (o && same(o, r)) return r;
      if (!r.example) { const k = r.no + ' · ' + cname(r.partnerId);
        if (!o) log(s, me, stamp, 'sale', 'New ' + (r.stage === 'Quotation' ? 'quotation ' : 'request ') + k, ['sales', r.id]);
        else if (o.status !== r.status || o.stage !== r.stage) log(s, me, stamp, 'sale', k + ': ' + (r.status === 'Draft' ? r.stage || 'Quotation' : r.status) + (r.lost ? ' (' + r.lost.reason + (r.lost.note ? ': ' + r.lost.note : '') + ')' : ''), ['sales', r.id]); }
      return { ...r, touchedAt: stamp }; });
    const locs = new Map((cur.locations || []).map(r => [r.id, r]));
    s.locations = (s.locations || []).map(r => { if (r.ownerType !== 'customers') return r; const o = locs.get(r.id);
      if (!o) { if (r.project && !r.example) log(s, me, stamp, 'project', 'New project ' + r.name + ' · ' + cname(r.partnerId), ['locations', r.id]); return { ...r, addedAt: stamp }; }
      const n = (a, b) => (b?.length || 0) - (a?.length || 0), d = n(o.drawings, r.drawings), q = n(o.proposals, r.proposals);
      if (d || q) log(s, me, stamp, 'project', r.name + ': ' + [d && Math.abs(d) + ' drawing(s) ' + (d > 0 ? 'added' : 'removed'), q && Math.abs(q) + ' proposal(s) ' + (q > 0 ? 'added' : 'removed')].filter(Boolean).join(', '), ['locations', r.id]);
      if ((o.contactPartnerId || '') !== (r.contactPartnerId || '')) log(s, me, stamp, 'contact', 'Changed project ' + r.name + ': contact ' + show(cname(o.contactPartnerId)) + ' → ' + show(cname(r.contactPartnerId)), ['locations', r.id]);
      if (o.addedAt === r.addedAt) return r; const k = { ...r }; if (o.addedAt) k.addedAt = o.addedAt; else delete k.addedAt; return k; });
    return s;
  }

  /* ---- demo data: practice contacts for every salesman, all marked demo + example, added and removed by the owner in one click ----
     Phones are in the unused 000 range and emails end in .example, so nobody real can be called or written to. There are no confirmed
     orders in it: the stores, purchasing and drivers see nothing of it. */
  const DEMO_T = ['partners', 'leads', 'locations', 'sales', 'visits', 'crmReqs', 'crmMail', 'crmLog', 'sendLog'];
  /* the people of each demo company (fictional): [name, job]; the first one is on its quotations, the second one runs its projects */
  const DEMO_MEN = [[['Omar Haddad', 'Procurement Manager'], ['Rahul Mehta', 'Site Engineer']], [['Sara Nasser', 'Purchasing Officer'], ['Daniel Brooks', 'Project Manager']],
    [['Aisha Karim', 'QS Engineer'], ['Peter Novak', 'Site Manager']], [['Lina Farouk', 'Office Manager'], ['Hassan Ali', 'Store Keeper']]];
  const DEMO = [
    { c: [
      ['Blue Harbour Contracting', 'High', ['Safety nets', 'Scaffolding'], 'Site Engineer', 2, [['Harbour View Tower A', 'Dubai Marina', 25.0805, 55.1403, 'Delta Consult'], ['Harbour View Podium', 'Dubai Marina', 25.0772, 55.1335, '']]],
      ['Golden Dunes Builders', 'Med', ['Safety nets'], 'Procurement Manager', 5, [['Dunes Villas Phase 1', 'Dubai South', 24.8966, 55.1610, 'Arc Studio']]],
      ['Falcon Crest Construction', 'High', ['Formwork', 'Safety nets'], 'Project Manager', 1, [['Crest Business Centre', 'Business Bay', 25.1857, 55.2727, 'Delta Consult']]],
      ['Palm Gate Interiors', 'Low', ['Scaffolding'], 'Office Manager', 96, [['Palm Gate Showroom', 'Al Quoz', 25.1411, 55.2290, '']]]],
      l: [['Sunrise Steel Works', 'Med', 'Initial', 45000, 'Visit', ['Safety nets']], ['Oasis Towers Development', 'High', 'Ongoing', 120000, 'Referral', ['Safety nets', 'Formwork']], ['Metro Facade Systems', 'Low', 'Initial', 18000, 'Phone call', ['Scaffolding']]] },
    { c: [
      ['Silver Coast Contracting', 'High', ['Safety nets'], 'Site Manager', 1, [['Coast Residence Block C', 'Jumeirah', 25.2048, 55.2431, 'North Line Consult'], ['Coast Mall Extension', 'Jumeirah', 25.2101, 55.2520, '']]],
      ['Desert Pearl Engineering', 'Med', ['Formwork'], 'QS Engineer', 4, [['Pearl Logistics Hub', 'Jebel Ali', 24.9857, 55.0273, 'Arc Studio']]],
      ['Green Oasis Projects', 'Med', ['Scaffolding', 'Safety nets'], 'Project Manager', 3, [['Oasis School Building', 'Al Barsha', 25.1070, 55.1980, 'North Line Consult']]],
      ['Horizon Bay Developers', 'High', ['Safety nets'], 'Director', 130, [['Horizon Bay Tower 2', 'Business Bay', 25.1820, 55.2650, '']]]],
      l: [['Summit Tower Builders', 'High', 'Ongoing', 90000, 'Exhibition', ['Safety nets']], ['Crescent Scaffolding Hire', 'Low', 'Initial', 15000, 'Website', ['Scaffolding']], ['Royal Arch Contracting', 'Med', 'Initial', 38000, 'Visit', ['Safety nets']]] }];
  const demoFile = text => { const b = 'BT /F1 22 Tf 60 760 Td (' + text.replace(/[^\w .-]/g, ' ') + ') Tj ET', parts = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', '<</Length ' + b.length + '>>stream\n' + b + '\nendstream', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
    let pdf = '%PDF-1.4\n'; const at = [];
    parts.forEach((x, i) => { at.push(pdf.length); pdf += (i + 1) + ' 0 obj' + x + 'endobj\n'; });
    const xref = pdf.length; pdf += 'xref\n0 6\n0000000000 65535 f \n' + at.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer<</Size 6/Root 1 0 R>>\nstartxref\n' + xref + '\n%%EOF';
    return 'data:application/pdf;base64,' + btoa(pdf); };
  function demoOn(s, me, stamp, today, full) {     // full: after demo.js, so the quotations use its items and its store
    must(full || !custRows(s).some(c => c.demo), 'The demo data is already here.');
    const people = Object.entries(s.settings?.roles || {}).filter(([, r]) => r === 'Sales').map(([k]) => lc(k));
    must(people.length, 'There is no salesman yet. Give somebody the role Sales first.');
    const tag = { demo: true, example: true }, ago = (n, h = 9) => { const t = Date.parse(stamp) - n * DAY; return new Date(n ? Math.floor(t / DAY) * DAY + h * 3600000 : t).toISOString(); }, on = n => new Date(day(today) + n * DAY).toISOString().slice(0, 10);
    const varied = new Set((s.variants || []).map(v => v.partId)), items = [...(s.parts || []), ...(s.materials || [])].filter(x => x.active !== false && !varied.has(x.id) && (full ? x.demo : !x.example) && !(x.attrs || []).length).slice(0, 6);
    for (const t of DEMO_T) s[t] = [...(s[t] || [])];
    let nc = 0, nl = 0, ns = 0, np = 0; const phone = () => '+971 50 000 ' + String(1000 + ++np).slice(-4);
    people.forEach((by, pi) => {
      const set = DEMO[pi % DEMO.length], mine = [];
      set.c.forEach(([name, priority, interests, position, quiet, projects], i) => {
        const id = newId(), at = ago(quiet + 12), tel = phone(), mail = name.split(' ')[0].toLowerCase() + '.' + name.split(' ')[1].toLowerCase(), c = { ...tag, id, name: name + ' (Demo)', isCompany: true, isCustomer: true, customerCode: 'DEMO-C' + String(++nc).padStart(2, '0'), phone: tel, email: 'info@' + mail + '.example', active: true, address: projects[0][1] + ', Dubai', mapUrl: '',
          priority, interests, owner: by, ownedAt: at, addedAt: at, at,
          log: [{ at: ago(quiet + 8), by, text: 'First call: they are starting a new project and asked what we stock.' }, { at: ago(quiet, 11), by, text: 'Call with the ' + position.toLowerCase() + ': wants our best price and the delivery time.' }],
          ...(quiet < 30 ? { next: on(i === 0 ? 0 : i + 1), nextWhat: ['Call about the quotation', 'Send the new offer', 'Visit the site'][i % 3] } : {}) };
        // its people are records of their own; every second company also has an invoice and a delivery address
        const men = DEMO_MEN[i % DEMO_MEN.length].map(([n, job]) => ({ ...tag, id: newId(), parentId: id, type: 'contact', name: n, job, phone: phone(), email: n.split(' ')[0].toLowerCase() + '@' + mail + '.example', active: true, addedAt: at, at }));
        const adr = i % 2 ? [] : [{ ...tag, id: newId(), parentId: id, type: 'invoice', name: 'Accounts', street: 'PO Box ' + (9000 + nc), city: 'Dubai', state: 'Dubai', country: 'United Arab Emirates', email: 'accounts@' + mail + '.example', active: true, addedAt: at, at },
          { ...tag, id: newId(), parentId: id, type: 'delivery', name: 'Main store', street: projects[0][1] + ' warehouse 4', city: 'Dubai', state: 'Dubai', country: 'United Arab Emirates', active: true, addedAt: at, at }];
        const sites = projects.map(([pname, area, lat, lng, consultant], k) => ({ ...tag, id: newId(), name: pname, address: area + ', Dubai', city: 'Dubai', url: 'https://maps.google.com/?q=' + lat + ',' + lng, lat, lng, notes: k ? '' : 'Gate 2. Ask for the safety officer.', contactPartnerId: men[1].id,
          ...(consultant ? { consultant } : {}), project: true, stock: false, active: true, delivery: true, ownerType: 'customers', partnerId: id, addedAt: at, at,
          ...(k === 0 && i < 2 ? { drawings: [{ id: newId(), name: pname + ' - drawing.pdf', note: 'Level 1 to 6', data: demoFile('Demo drawing - ' + pname), at, by }], proposals: [{ id: newId(), name: pname + ' - proposal.pdf', note: 'First offer', sent: ago(quiet + 2).slice(0, 10), data: demoFile('Demo proposal - ' + pname), at, by }] } : {}) }));
        s.partners.push(c, ...men, ...adr); s.locations.push(...sites); mine.push({ c, sites, men, adr });
        /* quotation ready, sent (one old enough to be red), asked for a lower price, request, declined */
        const kinds = [[['Sent', 9], ['Request', 0]], [['Quotation', 1]], [['Reply', 1]], [['Lost', quiet]]][i] || [];
        for (const [kind, days] of items.length ? kinds : []) {
          const d = Math.max(days, 0), when = ago(d, 12), asked = ago(d + 3), lines = [items[ns % items.length], items[(ns + 1) % items.length]].filter((x, k, a) => a.indexOf(x) === k).map((x, k) => ({ sku: x.id, qty: 20 + 10 * ((ns + k) % 5), price: kind === 'Request' ? 0 : 45 + 15 * ((ns + k) % 4), delivered: 0 }));
          const total = root.AMBS_BOOKS.round2(lines.reduce((n, l) => n + l.qty * l.price, 0) * 1.05), sent = { kind: 'sent', rev: 0, channel: 'email', to: c.email, total, lines: lines.map(({ sku, qty, price }) => ({ sku, qty, price })), at: when, by };
          const talks = [{ kind: 'request', via: 'Email', at: asked, by }, ...(['Sent', 'Reply', 'Lost'].includes(kind) ? [sent] : []), ...(kind === 'Reply' ? [{ kind: 'reply', answer: 'The price is too high', via: 'Phone', target: Math.round(total * 0.9), at: ago(Math.max(0, d - 1), 10), by }] : []), ...(kind === 'Lost' ? [{ kind: 'lost', reason: 'Price too high', at: when, by }] : [])];
          s.sales.push({ ...tag, id: newId(), no: 'SO-DEMO-' + String(++ns).padStart(2, '0'), partnerId: id, contactPartnerId: men[0].id, ...(adr[0] ? { invoicePartnerId: adr[0].id } : {}), siteId: sites[ns % sites.length].id, reference: '', date: asked.slice(0, 10), due: '', notes: 'Demo data', location: (s.locations.find(l => !l.partnerId && !l.parentId && l.stock && l.active !== false && (!full || l.demo)) || {}).id || '', lines,
            status: kind === 'Lost' ? 'Cancelled' : 'Draft', ...(kind === 'Lost' ? { lost: { reason: 'Price too high', at: when, by } } : { stage: kind === 'Reply' ? 'Quotation' : kind }), talks, owner: by, expMonth: on(40).slice(0, 7), at: when, touchedAt: when });
        }
      });
      // the first opportunity is for a demo customer and its person; the others are for companies that are not customers yet
      set.l.forEach(([company, priority, stage, value, source, interests], i) => { const at = ago(6 + i), known = i === 0 ? mine[2] : null;
        s.leads.push({ ...tag, id: newId(), no: 'LD-DEMO-' + String(++nl).padStart(2, '0'), company: known ? known.c.name : company + ' (Demo)', ...(known ? { partnerId: known.c.id, contactPartnerId: known.men[0].id, contact: known.men[0].name } : { contact: ['Site manager', 'Purchasing office', 'Project engineer'][i % 3] }), phone: phone(), email: '', source, stage, value, priority, interests, next: on(i - 1), nextWhat: 'Call back', expMonth: on(30 + 30 * i).slice(0, 7), notes: '',
          log: [{ at: ago(3 + i, 10), by, text: 'Met them on site. They will need ' + interests[0].toLowerCase() + ' soon.', stage }], owner: by, ownedAt: at, addedAt: at, at }); });
      const v = (k, more) => ({ ...tag, id: newId(), by, company: mine[k].c.name, partnerId: mine[k].c.id, contactPartnerId: mine[k].men[1].id, contact: mine[k].men[1].name, siteId: mine[k].sites[0].id, level: mine[k].c.priority, at: ago(2), ...more }), p = k => ({ lat: mine[k].sites[0].lat, lng: mine[k].sites[0].lng, acc: 15 });
      s.visits.push(v(0, { date: on(-1), purpose: 'Show the net samples', value: 60000, status: 'Done', startAt: ago(1, 6), startPoint: p(0), doneAt: ago(1, 7), donePoint: p(0), result: 'They liked the samples and want the price for 500 m2.' }),
        v(1, { date: on(-1), purpose: 'Follow up the offer', value: 25000, status: 'Cancelled', doneAt: ago(1, 8), reason: 'The manager was travelling.' }),
        v(2, { date: today, purpose: 'Measure the slab edges', value: 40000, status: 'Planned' }), v(0, { date: on(2), purpose: 'Close the order', value: 60000, status: 'Planned' }));
      if (pi < 2) s.crmReqs.push({ ...tag, id: newId(), type: 'edit', table: 'customers', id2: mine[1].c.id, name: mine[1].c.name, by, at: ago(0), reason: 'The phone number changed.', status: 'Waiting' });
      s.crmMail.push({ ...tag, id: newId(), by, at: ago(4), subject: 'New safety nets in stock', via: 'Outlook', to: mine.slice(0, 3).map(x => ['customers', x.c.id]) });
    });
    log(s, me, stamp, 'owner', 'Added the demo data');
  }
  function demoOff(s, me, stamp, also) { root.AMBS_DEMO.clear(s, Array.isArray(also) ? also : []); log(s, me, stamp, 'owner', 'Removed the demo data'); }

  /* ---- sales actions ---- who = {email, role: 'owner'|'admin'|'staff'}; returns {state, message} ---- */
  const point = o => { const n = (v, m) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= m ? Math.round(v * 1e6) / 1e6 : null;
    const lat = n(o?.lat, 90), lng = n(o?.lng, 180); return lat === null || lng === null ? null : { lat, lng, acc: Math.round(n(o?.acc, 1e6) || 0) }; };
  const words = v => lc(v).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function act(state, who, op, stamp, today) {
    const s = { ...state }, me = lc(who.email), boss = ['owner', 'admin'].includes(who.role), seller = !boss && isSalesman(state.settings, me);
    must(boss || !isOps(state.settings, me), 'This is not part of your work.');
    for (const t of KEPT) s[t] = [...(s[t] || [])];
    const edit = (table, id, f) => { table = TB(table); const i = (s[table] || []).findIndex(r => r.id === id); must(i >= 0, 'This record no longer exists.');
      s[table] = [...s[table]]; const r = s[table][i] = { ...s[table][i] }; f(r); return r; };
    const find = (table, id) => (s[TB(table)] || []).find(r => r.id === id);
    const isSeller = e => (state.settings?.roles || {})[lc(e)] === 'Sales';
    const custOf = l => find('customers', l?.partnerId);
    const p = seller ? plan(state, me, today) : null;
    const visible = (table, id) => { const r = find(table, id); must(r && (!p || !p.hidden(table, r)), 'This record no longer exists.'); return r; };
    const need = ok => must(ok, 'Only the owner can do this.');
    const reason = v => { const r = txt(v, 400); must(r.length >= 3, 'Write the reason.'); return r; };
    /* a visit is over: the result goes to the contact, with the next activity */
    const visited = (v, at = point(op)) => { v.result = reason(op.result); v.status = 'Done'; v.doneAt = stamp; if (at) v.donePoint = at; if (LEVELS.includes(op.level)) v.level = op.level;
      const line = { at: stamp, by: me, text: 'Visit: ' + v.result };
      const next = isDay(op.next) ? op.next : ''; if (next) must(day(next) >= day(today), 'The next follow-up cannot be in the past.');
      for (const [t, id] of [['leads', v.leadId], ['customers', v.partnerId]]) if (id && find(t, id)) edit(t, id, r => { if (t === 'leads') r.log = [...(r.log || []), line].slice(-500); if (next) { r.next = next; r.nextWhat = txt(op.nextWhat, 120); if (!r.nextWhat) delete r.nextWhat; } });
      log(s, me, stamp, 'visit', 'Visited ' + v.company + ': ' + v.result, ['visits', v.id]); };
    switch (op?.op) {
      case 'times': { need(boss);
        const t = {}, lim = { sleep: [1, 1000, 'Sleeping'], float: [2, 2000, 'Floating'], quote: [1, 365, 'Quotation reminder'], edit: [1, 8760, 'Edit window'] };
        for (const k in lim) { const v = Number(op[k]); must(Number.isInteger(v) && v >= lim[k][0] && v <= lim[k][1], lim[k][2] + ': enter a whole number from ' + lim[k][0] + ' to ' + lim[k][1] + '.'); t[k] = v; }
        must(t.float > t.sleep, 'Floating must come after Sleeping.');
        const h = hours(s); for (const k of ['start', 'end']) { t[k] = op[k] === undefined ? h[k] : op[k]; must(isTime(t[k]), 'Enter the work hours like 08:45.'); } must(t.end > t.start, 'The work day must end after it starts.');
        s.settings = { ...s.settings, crm: t };
        log(s, me, stamp, 'owner', 'Time limits: sleeping ' + t.sleep + ' days, floating ' + t.float + ' days, quotation reminder ' + t.quote + ' days, edit window ' + t.edit + ' hours, work day ' + t.start + ' to ' + t.end);
        return { state: s, message: 'Saved.' }; }
      /* sales targets: {person: AED a month}, from `month` on; the months before keep what they had */
      case 'goals': { need(boss);
        const month = String(op.month || ''), now = today.slice(0, 7), goals = { ...(s.settings.goals || {}) }, said = [];
        must(/^\d{4}-(0[1-9]|1[0-2])$/.test(month), 'Choose the month.'); must(month >= now, 'The target of a month that is over cannot be changed.');
        must(op.goals && typeof op.goals === 'object' && !Array.isArray(op.goals), 'Enter the targets.');
        for (const [k, raw] of Object.entries(op.goals)) { const who = lc(k), v = Number(raw), was = (goals[who] || []).filter(x => x.from <= month).sort((a, b) => a.from.localeCompare(b.from)).pop()?.v || 0;
          must(isSeller(who) || goals[who], 'This person is not a salesman.'); must(Number.isInteger(v) && v >= 0 && v <= 1e9, 'Enter the target as a whole number in AED.');
          if (v === was) continue;
          goals[who] = [...(goals[who] || []).filter(x => x.from < month), { from: month, v }].slice(-60); said.push(who.split('@')[0] + ' ' + v.toLocaleString('en-US') + ' AED'); }
        if (said.length) { s.settings = { ...s.settings, goals }; log(s, me, stamp, 'owner', 'Sales targets from ' + month + ': ' + said.join(', ')); }
        return { state: s, message: 'Targets saved.' }; }
      case 'ask': { must(seller, 'Only a salesman needs to ask.');
        must(['customers', 'leads', 'locations'].includes(op.table), 'Choose a contact.');
        const r = visible(op.table, op.id); must(!(p.part.has(r.id)), 'This contact belongs to another salesman.');
        must(!s.crmReqs.some(x => x.type === 'edit' && x.table === op.table && x.id2 === r.id && x.by === me && x.status === 'Waiting'), 'You already asked. Wait for the answer.');
        s.crmReqs.push({ id: newId(), type: 'edit', table: op.table, id2: r.id, name: r.name || r.company, by: me, at: stamp, reason: reason(op.reason), status: 'Waiting' });
        log(s, me, stamp, 'ask', 'Asked to edit ' + (r.name || r.company) + ': ' + txt(op.reason, 200), [op.table, r.id]);
        break; }
      case 'askProject': { must(seller, 'Only a salesman needs to ask.');
        const company = txt(op.company, 120), project = txt(op.project, 120); must(company && project, 'Write the customer and the project.');
        must(s.crmReqs.filter(x => x.by === me && x.type === 'project' && x.status === 'Waiting').length < 10, 'You have 10 requests waiting. Wait for the answers.');
        // he chooses whom he asks; without a name the salesman of the project is found here and kept from him: he only learns the answer
        const ask = lc(op.to); must(!ask || isSeller(ask) && ask !== me, 'Choose another salesman.');
        const hit = (s.locations || []).filter(l => l.ownerType === 'customers' && l.active !== false && words(l.name) === words(project) && words(custOf(l)?.name) === words(company) && lc(custOf(l)?.owner) !== me);
        const own = ask ? hit.filter(l => lc(custOf(l).owner) === ask) : hit, site = own.length === 1 ? own[0] : null, to = ask || (site ? lc(custOf(site).owner) : '');
        s.crmReqs.push({ id: newId(), type: 'project', company, project, by: me, at: stamp, reason: reason(op.reason), status: 'Waiting', ...(site ? { siteId: site.id } : {}), ...(isSeller(to) ? { to } : {}), ...(ask ? { asked: true } : {}) });
        log(s, me, stamp, 'ask', 'Asked' + (ask ? ' ' + ask.split('@')[0] : '') + ' to quote project ' + project + ' · ' + company);
        break; }
      case 'decide': { const r = s.crmReqs.find(x => x.id === op.id); must(r && r.status === 'Waiting', 'This request is already answered.');
        need(boss || r.type === 'project' && r.to === me);
        const i = s.crmReqs.indexOf(r), yes = op.yes === true, n = { ...r, status: yes ? 'Approved' : 'Denied', answeredBy: me, answeredAt: stamp, ...(txt(op.note, 300) ? { note: txt(op.note, 300) } : {}) };
        if (yes && r.type === 'edit') n.until = new Date(Date.parse(stamp) + times(s).edit * 3600000).toISOString();
        if (yes && r.type === 'project') { const id = r.siteId || op.siteId; const site = id && find('locations', id);
          must(site && site.ownerType === 'customers' && (boss || lc(custOf(site)?.owner) === me), 'Choose which project to share.'); n.siteId = id;
          edit('locations', id, l => { l.sharedWith = [...new Set([...(l.sharedWith || []), r.by])]; }); }
        if (yes && r.type === 'time') { const list = s.shifts.map((x, k) => [x, k]).filter(([x]) => x.by === r.by && x.day === r.day), from = atTime(r.day, r.in), to = atTime(r.day, r.out);
          const first = list[0]?.[0], keep = first ? { ...first, log: list.flatMap(([x]) => x.log || []), was: { in: first.in, out: list[list.length - 1][0].out || '' } } : { id: newId(), by: r.by, day: r.day };
          if (!keep.log?.length) delete keep.log; delete keep.auto; delete keep.late; delete keep.breaks;
          const gone = new Set(list.map(([, k]) => k)); s.shifts = s.shifts.filter((_, k) => !gone.has(k));
          const late = lateBy(s, r.by, r.day, from); s.shifts.push({ ...keep, in: from, out: to, fixed: true, ...(late ? { late } : {}) }); }
        s.crmReqs[i] = n;
        log(s, me, stamp, 'owner', (yes ? 'Approved' : 'Denied') + ': ' + r.by + ' · ' + ({ edit: 'edit ' + r.name, time: 'hours of ' + r.day + ' ' + r.in + ' - ' + r.out, off: 'days off ' + r.from + (r.to === r.from ? '' : ' to ' + r.to) }[r.type] || 'quote ' + r.project + ' · ' + r.company));
        break; }
      case 'share': { const l = visible('locations', op.siteId); must(l.ownerType === 'customers', 'Choose a project.');
        const owner = lc(custOf(l)?.owner), to = lc(op.to); must(boss || owner === me, 'Only the salesman of this customer can share it.');
        must(isSeller(to) && to !== owner, 'Choose the other salesman.');
        edit('locations', l.id, r => { const set = new Set(r.sharedWith || []); if (op.on === false) set.delete(to); else set.add(to); if (set.size) r.sharedWith = [...set]; else delete r.sharedWith; });
        log(s, me, stamp, 'project', (op.on === false ? 'Stopped sharing ' : 'Shared ') + l.name + ' · ' + (custOf(l)?.name || '') + ' with ' + to, ['locations', l.id]);
        break; }
      case 'move': case 'handover': { need(boss);
        const to = lc(op.to); must(!to || isSeller(to), 'Choose a salesman.');
        const from = lc(op.from), ids = op.op === 'move' ? [op.id] : [], table = op.op === 'move' ? op.table : '';
        must(op.op === 'handover' ? from && from !== to : ['customers', 'leads'].includes(table) && find(table, op.id), 'Choose what to move.');
        const give = r => { const n = { ...r }; if (to) { n.owner = to; if ('ownedAt' in r || !r.no || r.company) n.ownedAt = stamp; } else { delete n.owner; delete n.ownedAt; } return n; };
        const old = table === 'customers' ? lc(find('customers', op.id).owner) : '';
        const pick = (t, r) => op.op === 'handover' ? lc(r.owner) === from : t === table ? ids.includes(r.id) : table === 'customers' && r.partnerId === op.id && lc(r.owner) === old;
        let n = 0;
        for (const t of ['customers', 'leads', 'sales']) s[TB(t)] = (s[TB(t)] || []).map(r => { if (t === 'customers' && !isCust(r) || !pick(t, r)) return r; n++; const x = give(r); if (t === 'sales') delete x.ownedAt; return x; });
        s.locations = (s.locations || []).map(l => (l.sharedWith || []).some(e => e === (op.op === 'handover' ? from : '') || lc(custOf(l)?.owner) === e) ?
          (x => { x.sharedWith = x.sharedWith.filter(e => e !== from && e !== lc(custOf(l)?.owner)); if (!x.sharedWith.length) delete x.sharedWith; return x; })({ ...l, sharedWith: [...l.sharedWith] }) : l);
        log(s, me, stamp, 'owner', op.op === 'handover' ? 'Moved everything (' + n + ' records) from ' + from + ' to ' + (to || 'the office') : 'Moved ' + (find(table, op.id).name || find(table, op.id).company) + ' to ' + (to || 'the office'), op.op === 'move' ? [table, op.id] : undefined);
        break; }
      case 'hold': { const t = op.table; must(['customers', 'locations', 'leads'].includes(t), 'Choose a customer or a project.');
        const r = visible(t, op.id); must(!seller || !p.part.has(r.id), 'This contact belongs to another salesman.');
        const st = op.state; must(['Postponed', 'Cancelled', ''].includes(st), 'Choose postponed or cancelled.');
        const why = st ? (boss ? txt(op.reason, 400) : reason(op.reason)) : '', until = st === 'Postponed' ? op.until : '';
        if (until) must(isDay(until) && day(until) > day(today) && day(until) - day(today) <= 366 * DAY, 'Choose a date within the next year.');
        edit(t, r.id, x => { if (st) x.hold = { state: st, reason: why, ...(until ? { until } : {}), at: stamp, by: me }; else delete x.hold; });
        log(s, me, stamp, 'hold', (r.name || r.company) + ': ' + (st ? st + (until ? ' until ' + until : '') + ' · ' + why : 'active again'), [t, r.id]);
        break; }
      case 'in': { const at = point(op);
        must(at || !seller, 'Your location is needed to check in. Switch on Location on the phone, allow it for AMBS and try again.');
        const open = s.shifts.findIndex(x => x.by === me && !x.out);
        if (open >= 0) { const x = s.shifts[open]; must(x.day !== today, 'You are already checked in.'); s.shifts[open] = shut(s, x); }   // yesterday was never ended
        const late = lateBy(s, me, today, stamp), place = txt(op.place, 160);
        s.shifts.push({ id: newId(), by: me, day: today, in: stamp, ...(at ? { inAt: at } : {}), ...(place ? { inPlace: place } : {}), ...(late ? { late } : {}), ...(txt(op.note, 200) ? { note: txt(op.note, 200) } : {}) });
        log(s, me, stamp, 'time', 'Checked in' + (late ? ' ' + span(late) + ' late' + (txt(op.note, 200) ? ': ' + txt(op.note, 200) : '') : '') + (at ? '' : ' (no location)'));
        break; }
      case 'out': { const i = s.shifts.findIndex(x => x.by === me && !x.out); must(i >= 0, 'You are not checked in.');
        const at = point(op), x = s.shifts[i], place = txt(op.place, 160);
        if (x.day !== today) { s.shifts[i] = shut(s, x); log(s, me, stamp, 'time', 'Forgot to end the shift of ' + x.day); break; }
        s.shifts[i] = { ...x, out: stamp, ...(x.breaks ? { breaks: x.breaks.map(b => b.to ? b : { ...b, to: stamp }) } : {}), ...(at ? { outAt: at } : {}), ...(place ? { outPlace: place } : {}), ...(txt(op.note, 400) ? { outNote: txt(op.note, 400) } : {}) };
        log(s, me, stamp, 'time', 'Ended the shift after ' + span(Math.floor(worked(s.shifts[i], stamp) / 60000)) + (at ? '' : ' (no location)'));
        break; }
      case 'break': { const i = s.shifts.findIndex(x => x.by === me && !x.out && x.day === today); must(i >= 0, 'You are not checked in.');
        const x = s.shifts[i], list = x.breaks || [], on = list.length && !list[list.length - 1].to;
        must(!!on !== (op.on === true), on ? 'Your break is already running.' : 'You are not on a break.'); must(op.on !== true || list.length < 20, 'That is too many breaks for one day.');
        s.shifts[i] = { ...x, breaks: op.on === true ? [...list, { from: stamp }] : list.map((b, k) => k === list.length - 1 ? { ...b, to: stamp } : b) };
        break; }
      /* a line in the day log, with photos or papers (the files are in the pictures table, only their ids are here) */
      case 'shiftLog': { const own = s.shifts.map((x, i) => [x, i]).filter(([x]) => x.by === me && x.day === today), pick = own.find(([x]) => !x.out) || own[own.length - 1]; must(pick, 'Check in first.');
        const text = txt(op.text, 600), at = point(op), files = (Array.isArray(op.files) ? op.files : []).slice(0, 10).map(f => {
          const okId = /^[0-9a-f]{64}$/.test(f?.file || ''), okData = typeof f?.data === 'string' && f.data.length < 9000000 && /^data:(image\/(png|jpeg|jpg|webp|gif)|application\/pdf);base64,/.test(f.data);
          must(okId || okData, 'A file could not be read. Attach it again.');
          return { id: newId(), name: txt(f.name, 200) || 'File', size: Math.max(0, Math.round(Number(f.size)) || 0), kind: /\.pdf$/i.test(txt(f.name, 200)) ? 'pdf' : 'image', ...(okId ? { file: f.file } : { data: f.data }) }; });
        must(text || files.length, 'Write something or attach a file.');
        const [x, i] = pick; must((x.log || []).length < 100, 'The day log is full.');
        s.shifts[i] = { ...x, log: [...(x.log || []), { id: newId(), at: stamp, ...(text ? { text } : {}), ...(files.length ? { files } : {}), ...(at ? { point: at } : {}) }] };
        log(s, me, stamp, 'time', 'Day log: ' + [text.slice(0, 200), files.length ? files.length + (files.length === 1 ? ' file' : ' files') : ''].filter(Boolean).join(' · '));
        break; }
      case 'askTime': { must(seller, 'Only a salesman needs to ask.');
        must(isDay(op.day) && op.day <= today && day(op.day) >= day(today) - 31 * DAY, 'Choose a day of the last month.'); must(isTime(op.in) && isTime(op.out) && op.out > op.in, 'Enter when you started and ended.');
        must(op.day < today || atTime(op.day, op.out) <= stamp, 'This time is not over yet.');
        must(!s.crmReqs.some(x => x.type === 'time' && x.by === me && x.day === op.day && x.status === 'Waiting'), 'You already asked for this day. Wait for the answer.');
        s.crmReqs.push({ id: newId(), type: 'time', day: op.day, in: op.in, out: op.out, by: me, at: stamp, reason: reason(op.reason), status: 'Waiting' });
        log(s, me, stamp, 'ask', 'Asked to correct the hours of ' + op.day + ' to ' + op.in + ' - ' + op.out);
        break; }
      case 'askOff': { must(seller, 'Only a salesman needs to ask.');
        const to = op.to || op.from; must(isDay(op.from) && isDay(to) && to >= op.from && day(to) - day(op.from) <= 60 * DAY && day(op.from) >= day(today) - 7 * DAY && day(op.from) <= day(today) + 366 * DAY, 'Choose the first and the last day off.');
        must(!s.crmReqs.some(x => x.type === 'off' && x.by === me && x.status !== 'Denied' && x.from <= to && x.to >= op.from), 'You already asked for these days.');
        s.crmReqs.push({ id: newId(), type: 'off', from: op.from, to, by: me, at: stamp, reason: reason(op.reason), status: 'Waiting' });
        log(s, me, stamp, 'ask', 'Asked for days off: ' + op.from + (to === op.from ? '' : ' to ' + to));
        break; }
      case 'tell': { need(boss); const text = txt(op.text, 500), to = [...new Set((Array.isArray(op.to) ? op.to : []).map(lc))].filter(isSeller); must(text, 'Write the message.'); must(to.length, 'Choose who gets the message.');
        for (const k of to) s.crmMsgs.push({ id: newId(), by: me, to: k, at: stamp, text });
        break; }
      /* a card of the pipeline board is moved; this is not a contact with the customer, so no clock starts again */
      case 'pipe': { const t = op.table; must(['leads', 'sales'].includes(t), 'Choose a card.');
        const r = visible(t, op.id), now = board(t, r); must(now.real, 'This card is closed, so it stays where it is.');
        must(!seller || t !== 'leads' || lc(r.owner) === me, 'Nobody owns this lead now. Log a call to take it first.');
        must(BOARD[op.to] || (s.settings?.stages || []).some(x => x.k === op.to), 'Choose a column.'); must(Number.isFinite(op.n) && Math.abs(op.n) < 1e13, 'This place could not be saved.');
        edit(t, r.id, x => { if (t === 'leads' && ['Initial', 'Ongoing'].includes(op.to)) x.stage = op.to;
          const real = realStage(t, x), same = op.to === now.stage;
          x.pipe = { from: real, ...(op.to !== real ? { st: op.to } : {}), n: op.n, ...(same ? (now.at ? { at: now.at, by: now.by } : {}) : { at: stamp, by: me }) };
          if (t === 'leads' && !same) x.moves = [...(x.moves || []), { st: op.to, at: stamp, by: me }].slice(-60); });
        if (op.to !== now.stage) log(s, me, stamp, 'stage', (t === 'leads' ? r.company : r.no + ' · ' + (find('customers', r.partnerId)?.name || '')) + ': ' + stageName(s, now.stage) + ' → ' + stageName(s, op.to), [t, r.id]);
        break; }
      /* the owner asks the salesman about one card; the salesman answers there */
      case 'pipeAsk': { need(boss); const t = op.table; must(['leads', 'sales'].includes(t), 'Choose a card.');
        const r = visible(t, op.id), to = lc(r.owner || t === 'sales' && find('customers', r.partnerId)?.owner), text = txt(op.text, 500);
        must(isSeller(to), 'This card has no salesman to ask.'); must(text.length >= 3, 'Write the question.');
        must(!s.crmMsgs.some(m => m.ref?.[1] === r.id && m.to === to && !m.answer), 'A question about this card is already waiting for the answer.');
        s.crmMsgs.push({ id: newId(), by: me, to, at: stamp, text, ref: [t, r.id] });
        log(s, me, stamp, 'owner', 'Asked ' + to + ' about ' + (r.company || r.no) + ': ' + txt(text, 250), [t, r.id]);
        break; }
      case 'pipeAnswer': { const i = s.crmMsgs.findIndex(m => m.id === op.id && m.to === me && m.ref); must(i >= 0 && !s.crmMsgs[i].answer, 'This question is already answered.');
        const text = txt(op.text, 500); must(text.length >= 2, 'Write the answer.');
        s.crmMsgs[i] = { ...s.crmMsgs[i], answer: { at: stamp, text } };
        break; }
      case 'visitAdd': { const c = op.partnerId ? visible('customers', op.partnerId) : null, l = op.leadId ? visible('leads', op.leadId) : null;
        const company = txt(c?.name || l?.company || op.company, 120); must(company, 'Choose who you will visit.');
        must(isDay(op.date) && day(op.date) >= day(today) - 7 * DAY, 'Choose the day of the visit.');
        must(LEVELS.includes(op.level), 'Choose the potential: High, Med or Low.');
        const value = op.value === '' || op.value == null ? null : Number(op.value); must(value === null || value >= 0 && value < 1e10, 'Enter the potential value as a number.');
        const man = c && op.contactPartnerId ? find('partners', op.contactPartnerId) : null;
        const v = { id: newId(), by: me, date: op.date, company, ...(c ? { partnerId: c.id } : {}), ...(man && man.parentId === c.id ? { contactPartnerId: man.id } : {}), ...(l ? { leadId: l.id } : {}), ...(op.siteId && visible('locations', op.siteId) ? { siteId: op.siteId } : {}),
          ...(txt(op.contact, 80) ? { contact: txt(op.contact, 80) } : {}), purpose: txt(op.purpose, 300), level: op.level, ...(value ? { value } : {}), status: 'Planned', at: stamp, ...(op.guide ? { guide: true } : {}) };
        if (txt(op.result, 1)) { must(day(op.date) <= day(today), 'A visit that is still to come has no result yet.'); visited(v); }   // logged afterwards: done at once
        s.visits.push(v);
        break; }
      case 'visitStart': case 'visitDone': case 'visitSkip': { const i = s.visits.findIndex(x => x.id === op.id && (x.by === me || boss)); must(i >= 0 && ['Planned', 'There'].includes(s.visits[i].status), 'This visit is already closed.');
        const v = { ...s.visits[i] }, at = point(op);
        if (op.op === 'visitStart') { v.status = 'There'; v.startAt = stamp; if (at) v.startPoint = at; log(s, me, stamp, 'visit', 'Arrived at ' + v.company + (at ? '' : ' (no location)'), ['visits', v.id]); }
        else if (op.op === 'visitDone') visited(v, at);
        else { v.reason = boss ? txt(op.reason, 400) : reason(op.reason); v.status = op.kind === 'Postponed' ? 'Postponed' : 'Cancelled'; v.doneAt = stamp;
          if (v.status === 'Postponed') { must(isDay(op.date) && day(op.date) > day(today), 'Choose the new day.');
            const n = { ...v, id: newId(), date: op.date, status: 'Planned', at: stamp, from: v.id }; for (const k of ['reason', 'doneAt', 'startAt', 'startPoint']) delete n[k]; s.visits.push(n); v.moved = op.date; }
          log(s, me, stamp, 'visit', v.status + ' the visit to ' + v.company + (v.moved ? ' to ' + v.moved : '') + ': ' + v.reason, ['visits', v.id]); }
        s.visits[i] = v; break; }
      /* the guide's practice records go away again: only rows that are marked as practice, and for a salesman only his own */
      case 'practiceClear': {
        const mine = r => !!r.guide && (boss || lc(r.owner || r.by) === me), gone = new Set();
        for (const t of ['partners', 'leads', 'sales', 'visits']) s[t] = (s[t] || []).filter(r => { if (!mine(r)) return true; gone.add(r.id); return false; });
        s.partners = s.partners.filter(r => !(r.parentId && gone.has(r.parentId)));
        s.locations = (s.locations || []).filter(r => { if (!(r.guide && gone.has(r.partnerId))) return true; gone.add(r.id); return false; });
        for (const t of ['orders', 'purchases', 'transfers', 'trips']) s[t] = (s[t] || []).filter(r => !(r.guide && ['Draft', 'Ready', 'Next', 'Cancelled', 'Waiting for approval'].includes(r.status) && gone.has(r.salesId)));
        s.sendLog = (s.sendLog || []).filter(r => !(r.guide && gone.has(r.partnerId)));
        s.crmLog = (s.crmLog || []).filter(r => !gone.has(r.ref?.[1])); s.crmMsgs = (s.crmMsgs || []).filter(r => !gone.has(r.ref?.[1])); s.crmReqs = (s.crmReqs || []).filter(r => !gone.has(r.id2));
        break; }
      case 'mail': { const subject = txt(op.subject, 200); must(subject, 'Write the subject of the email.');
        const to = (Array.isArray(op.to) ? op.to : []).slice(0, 3000).filter(x => Array.isArray(x) && ['customers', 'leads'].includes(x[0]));
        must(to.length, 'Choose who gets the email.');
        for (const [t, id] of to) { const r = visible(t, id); must(!p || !p.part.has(r.id), 'This contact belongs to another salesman.'); }
        s.crmMail.push({ id: newId(), by: me, at: stamp, subject, via: ['Gmail', 'Outlook'].includes(op.via) ? op.via : 'Email app', to: to.map(([t, id]) => [t, id]) });
        log(s, me, stamp, 'mail', 'Email “' + subject + '” to ' + (to.length === 1 ? find(to[0][0], to[0][1]).name || find(to[0][0], to[0][1]).company : to.length + ' contacts'));
        break; }
      case 'demo': { need(boss); if (op.on !== true) { demoOff(s, me, stamp, op.also); break; }
        // full: the whole system too (demo.js); a smaller demo that is already there is replaced
        const sellers = Object.entries(s.settings?.roles || {}).filter(([, r]) => r === 'Sales').map(([k]) => lc(k));
        if (op.full) { must(!(s.partners || []).some(r => r.demo && isVend(r)), 'The demo data is already here.'); if (custRows(s).some(c => c.demo)) demoOff(s, me, stamp); }
        if (op.full) root.AMBS_DEMO.fill(s, sellers, stamp, today);
        if (sellers.length || !op.full) demoOn(s, me, stamp, today, op.full); else log(s, me, stamp, 'owner', 'Added the demo data');
        root.AMBS_BOOKS.sealDemo(s); break; }   // its confirmed invoices and bills carry their amounts like real ones
      case 'export': log(s, me, stamp, 'security', 'Downloaded ' + txt(op.what, 120)); break;
      /* two or more copies of one customer, vendor or item become one: {table, groups:[{keep, drop:[ids]}]} */
      case 'merge': { need(boss); must(['customers', 'suppliers', 'materials', 'parts'].includes(op.table), 'Choose what to merge.');
        const groups = Array.isArray(op.groups) ? op.groups : []; must(groups.length && groups.length <= 200 && groups.every(g => Array.isArray(g?.drop) && g.drop.length && g.drop.length <= 20), 'Choose what to merge.');
        for (const g of groups) for (const id of g.drop) join(s, op.table, String(g.keep), String(id), me, stamp);
        return { state: s, message: 'Merged.' }; }
      /* looked at and really different: these are not shown as copies again */
      case 'notSame': { need(boss); const list = (Array.isArray(op.pairs) ? op.pairs : []).slice(0, 400).filter(p => Array.isArray(p) && p.length === 2 && p.every(x => typeof x === 'string' && x && x.length <= 200));
        must(list.length, 'Choose what is different.'); s.settings = { ...s.settings, notSame: [...new Set([...(s.settings.notSame || []), ...list.map(p => pairKey(...p))])].slice(-4000) };
        return { state: s, message: 'Saved.' }; }
      default: throw new Error('Unknown action.');
    }
    for (const t of KEPT) if (s[t].length > CAP[t]) s[t] = s[t].slice(-CAP[t]);
    return { state: s, message: 'Saved.' };
  }
  /* ---- the customer's own page of a quotation (quote.html) ---- no sign-in: the link itself is the key, the server opens it.
     o.web is written when the quotation is sent: {at, lines: [[name, quantity, unit, price, amount]], sub, vat, total, file, bare}. He sees
     what was sent, never a change that is still being typed. Accepting makes it a sales order; the deliveries and the purchase and
     production drafts are made by the next AMBS page that is open (web.todo, see Web in online.js). */
  const webState = (s, o, today) => !o?.web ? '' : ['Confirmed', 'Partially delivered', 'Delivered'].includes(o.status) ? 'accepted' : o.status === 'Cancelled' ? (o.lost?.web ? 'declined' : 'closed') :
    s.settings?.web === false ? 'closed' : o.stage !== 'Sent' ? 'changing' : o.valid && o.valid < today ? 'expired' : 'open';
  function webShow(s, id, today) {
    const o = (s.sales || []).find(r => r.id === id), state = webState(s, o, today); if (!state) return null;
    const c = (s.partners || []).find(r => r.id === o.partnerId), l = (s.locations || []).find(r => r.id === o.siteId), w = o.web, set = s.settings || {}, show = !['changing', 'closed'].includes(state);
    return { state, no: o.no, company: txt(set.company, 120), phone: txt(set.phone, 60), email: txt(set.email, 120), customer: txt(c?.name, 160), by: txt(o.salesperson, 80),
      ...(show ? { at: w.at, project: txt(l?.name, 160), date: o.date || '', valid: o.valid || '', terms: txt(o.terms, 120), lines: w.lines || [], sub: w.sub, vat: w.vat, total: w.total, bare: !!w.bare, pdf: !!w.file } : {}) };
  }
  const WEB_WHY = ['Price too high', 'Chose another supplier', 'Project cancelled or on hold', 'Other'];
  function webAnswer(state, id, op, stamp, today) {
    const i = (state.sales || []).findIndex(r => r.id === id), old = state.sales?.[i], now = webState(state, old, today);
    must(now, 'This quotation no longer exists.'); must(now === 'open', { accepted: 'This quotation is already accepted.', expired: 'This quotation has expired. Please ask us for a new one.' }[now] || 'This quotation can no longer be answered here. Please contact us.');
    must(op.seen === old.web.at, 'The quotation was changed. Please read the new one.');
    const s = { ...state, sales: [...state.sales], crmLog: [...(state.crmLog || [])] }, c = (s.partners || []).find(r => r.id === old.partnerId), who = txt(c?.name, 80) || 'Customer', o = s.sales[i] = { ...old, touchedAt: stamp };
    delete o.stage;
    if (op.accept === true) {
      o.status = 'Confirmed'; o.web = { ...o.web, todo: true }; if (o.web.bare) o.bareOk = { at: stamp, by: 'Customer, online' };
      o.talks = [...(o.talks || []), { kind: 'accepted', from: 'Quotation Sent', web: true, at: stamp, by: who }];
      const k = (s.leads || []).findIndex(r => (r.id === o.leadId || r.salesId === o.id) && OPEN_LEAD.includes(r.stage));
      if (k >= 0) { const value = root.AMBS_BOOKS.round2(root.AMBS_BOOKS.linesSum(o)), l = { ...s.leads[k], stage: 'Won', salesId: o.id, partnerId: o.partnerId, closedAt: stamp };
        if (value) l.value = value; for (const x of ['next', 'nextWhat', 'acts', 'lost']) delete l[x];
        l.moves = [...(l.moves || []), { st: 'Won', at: stamp, by: 'customer' }].slice(-60); l.log = [...(l.log || []), { at: stamp, by: who, text: 'Won with ' + o.no + ' (accepted online)', stage: 'Won' }].slice(-500);
        s.leads = [...s.leads]; s.leads[k] = l; }
    } else {
      const reason = WEB_WHY.includes(op.reason) ? op.reason : 'Other', note = txt(op.note, 400);
      o.status = 'Cancelled'; o.lost = { reason, ...(note ? { note } : {}), at: stamp, by: who, web: true };
      o.talks = [...(o.talks || []), { kind: 'lost', web: true, reason, ...(note ? { note } : {}), at: stamp, by: who }];
    }
    log(s, 'customer', stamp, 'sale', o.no + ' · ' + who + ': ' + (op.accept === true ? 'accepted online, now a sales order' : 'declined online (' + o.lost.reason + (o.lost.note ? ': ' + o.lost.note : '') + ')'), ['sales', o.id]);
    s.crmLog = s.crmLog.slice(-CAP.crmLog);
    return { state: s, owner: lc(o.owner || c?.owner), text: 'A customer ' + (op.accept === true ? 'accepted' : 'declined') + ' quotation ' + o.no };
  }
  const span = m => m >= 60 ? Math.floor(m / 60) + ' h ' + m % 60 + ' min' : m + ' min';
  /* short texts for the phones after an action: [{to:[emails]} or {boss:true}, text, route}]. They can show on a locked phone, so no customer, price or project is named. */
  function news(op, before, after, who, stamp) {
    const me = lc(who.email), name = k => { const e = (after.employees || []).find(x => lc(x.email) === lc(k)); return e?.name || lc(k).split('@')[0].replace(/^./, c => c.toUpperCase()); };
    const seller = (after.settings?.roles || {})[me] === 'Sales' && who.role === 'staff', hm = new Date(Date.parse(stamp) + UAE).toISOString().slice(11, 16), mine = (after.shifts || []).filter(x => x.by === me), last = mine[mine.length - 1];
    const ask = { ask: 'asks to edit a contact', askProject: 'asks for a project', askTime: 'asks to correct the hours', askOff: 'asks for days off' }[op.op];
    if (seller && op.op === 'in') return [{ boss: true, text: name(me) + ' checked in at ' + hm + (last?.late ? ' · ' + span(last.late) + ' late' : ''), route: 'clock' }];
    if (seller && op.op === 'out') return [{ boss: true, text: name(me) + ' ended the shift at ' + hm, route: 'clock' }];
    if (ask) { const r = (after.crmReqs || [])[(after.crmReqs || []).length - 1]; return [{ boss: true, text: name(me) + ' ' + ask, route: 'control' }, ...(r?.to ? [{ to: [r.to], text: name(me) + ' ' + ask, route: 'requests' }] : [])]; }
    if (op.op === 'decide') { const r = (after.crmReqs || []).find(x => x.id === op.id); return r ? [{ to: [r.by], text: 'Your request was ' + (r.status === 'Approved' ? 'approved' : 'not approved'), route: r.type === 'time' || r.type === 'off' ? 'clock' : 'requests' }] : []; }
    if (op.op === 'tell') return [{ to: op.to.map(lc), text: 'Message: ' + txt(op.text, 200), route: 'clock' }];
    if (op.op === 'pipeAsk') { const m = (after.crmMsgs || [])[(after.crmMsgs || []).length - 1]; return m ? [{ to: [m.to], text: 'You have a question about one of your cards', route: 'pipeline' }] : []; }
    if (op.op === 'pipeAnswer') return [{ boss: true, text: name(me) + ' answered your question', route: 'pipeline' }];
    if (op.op === 'share' && op.on !== false && op.to) return [{ to: [lc(op.to)], text: 'A project was assigned to you', route: 'customers' }];
    if (['move', 'handover'].includes(op.op) && op.to) return [{ to: [lc(op.to)], text: 'You have a new contact', route: 'customers' }];
    return [];
  }
  const isSalesman = (settings, person) => { const r = settings?.roles || {}; return r[lc(person)] === 'Sales'; };

  /* An older workspace (customers, suppliers and processors, each with its people inside, linked by name) becomes one
     partners list linked by id. People become child partners; a project, quotation, opportunity or visit gets the id of
     the person whose name it carried (exact name, case ignored). A name that is not found is added as a new contact and
     listed in the report, so nothing is lost. A person with an employer becomes a child of that company when the name
     matches exactly and the person has no documents of their own. Running it on a new workspace changes nothing. */
  const upgrade = s => {
    const report = [];
    if (!s || !['customers', 'suppliers', 'processors'].some(k => Array.isArray(s[k]))) return report;
    const parts = Array.isArray(s.partners) ? s.partners : [], byId = new Map(parts.map(p => [p.id, p])), kids = new Map();
    const kidsOf = id => kids.get(id) || (kids.set(id, parts.filter(p => p.parentId === id)), kids.get(id));
    const first = v => String(v || '').split(' · ')[0].trim();
    const KEYS = ['name', 'type', 'job', 'email', 'phone', 'mobile', 'street', 'street2', 'city', 'state', 'zip', 'country', 'notes'];
    const child = (cid, x, at) => { const k = { id: newId(), parentId: cid }; for (const f of KEYS) { const v = String(x?.[f] ?? '').trim(); if (v) k[f] = v; }
      k.type = ['contact', 'invoice', 'delivery', 'other'].includes(k.type) ? k.type : 'contact'; k.name ||= k.type === 'contact' ? 'Contact' : k.type[0].toUpperCase() + k.type.slice(1) + ' address';
      k.active = true; k.at = at || new Date().toISOString(); parts.push(k); kidsOf(cid).push(k); return k; };
    const ROLES = { customers: ['isCustomer', 'customerCode'], suppliers: ['isSupplier', 'supplierCode'], processors: ['isProcessor', 'supplierCode'] };
    for (const t of Object.keys(ROLES)) {
      for (const r of s[t] || []) {
        const [flag, codeKey] = ROLES[t], { code, contacts, positions, position, contactPhone, employer, ...rest } = r;
        let p = byId.get(r.id);
        if (!p) { p = { ...rest, isCompany: !employer }; byId.set(p.id, p); parts.push(p); }
        else for (const k in rest) if (p[k] == null || p[k] === '') p[k] = rest[k];
        p[flag] = true; if (code && !p[codeKey]) p[codeKey] = code; if (employer) p._employer = employer;
        let list = Array.isArray(contacts) && contacts.length ? contacts
          : (positions || []).map(x => ({ name: first(x.position), job: String(x.position || '').split(' · ')[1] || '', phone: x.phone || '' }));
        if (!list.length && position) list = [{ name: first(position), job: String(position).split(' · ')[1] || '', phone: contactPhone || '' }];
        for (const x of list) if (x && (first(x.name) || x.street)) { if (!kidsOf(p.id).some(k => lc(k.name) === lc(first(x.name)) && k.type === (x.type || 'contact'))) child(p.id, { ...x, name: first(x.name) }, r.at); }
      }
      delete s[t];
    }
    const find = (cid, name, type) => { const n = lc(first(name)), list = kidsOf(cid); return n ? list.find(k => lc(k.name) === n && (!type || k.type === type)) || list.find(k => lc(k.name) === n) : null; };
    const person = (cid, name, extra, where) => {
      if (!first(name) || !byId.has(cid)) return '';
      let k = find(cid, name);
      if (!k) { k = child(cid, { name: first(name), ...extra }); report.push(where + ': "' + first(name) + '" was not a contact of ' + byId.get(cid).name + ', so it was added as a new contact.'); }
      return k.id;
    };
    for (const [t, list] of Object.entries(s)) {
      if (t === 'partners' || !Array.isArray(list)) continue;
      for (const r of list) {
        if (!r || typeof r !== 'object') continue;
        for (const k of ['customerId', 'supplierId', 'partyId']) if (k in r) { if (r[k] && !r.partnerId) r.partnerId = r[k]; else if (!('partnerId' in r)) r.partnerId = r[k]; delete r[k]; }
        if (t !== 'events' && t !== 'transfers' && t !== 'sendLog') continue;
        delete r.partyType;
      }
    }
    for (const l of s.locations || []) {
      if ('ownerId' in l) { if (l.ownerId) l.partnerId = l.ownerId; delete l.ownerId; }
      if (l.contactName && l.partnerId) l.contactPartnerId = person(l.partnerId, l.contactName, { job: l.contactJob, phone: l.contactPhone }, 'Project ' + l.name);
      for (const k of ['contactName', 'contactJob', 'contactPhone']) delete l[k];
    }
    for (const o of s.sales || []) {
      if (o.contact && o.partnerId) o.contactPartnerId = person(o.partnerId, o.contact, {}, 'Quotation ' + (o.no || ''));
      if (o.invoiceAddress && o.partnerId && byId.has(o.partnerId)) {
        const text = String(o.invoiceAddress).trim(), k = kidsOf(o.partnerId).find(x => x.type === 'invoice' && lc(x.street) === lc(text)) || child(o.partnerId, { type: 'invoice', name: 'Invoice address', street: text });
        o.invoicePartnerId = k.id;
      }
      delete o.contact; delete o.invoiceAddress;
    }
    for (const l of s.leads || []) if (l.contact && l.partnerId) l.contactPartnerId = person(l.partnerId, l.contact, { phone: l.phone, email: l.email }, 'Opportunity ' + (l.name || ''));
    for (const v of s.visits || []) if (v.contact && v.partnerId) v.contactPartnerId = person(v.partnerId, v.contact, {}, 'Visit ' + (v.date || ''));
    /* employer: a person becomes the company's contact only when nothing else points at the person */
    const used = new Set();
    for (const [t, list] of Object.entries(s)) if (t !== 'partners' && Array.isArray(list)) for (const r of list) if (r && typeof r === 'object') for (const k of ['partnerId', 'processorId']) if (r[k]) used.add(r[k]);
    for (const p of parts.filter(x => x._employer)) {
      const co = parts.find(x => !x.parentId && x.isCompany && !x._employer && lc(x.name) === lc(p._employer));
      if (co && !used.has(p.id) && !parts.some(x => x.parentId === p.id)) {
        p.parentId = co.id; p.type = 'contact'; for (const k of ['isCompany', 'isCustomer', 'isSupplier', 'isProcessor', 'customerCode', 'supplierCode', 'owner', 'ownedAt', 'sharedWith']) delete p[k];
      } else report.push(p.name + ': works at "' + p._employer + '", ' + (co ? 'but has documents of their own' : 'but no company has that exact name') + ', so it stays a separate individual customer.');
      delete p._employer;
    }
    s.partners = parts;
    return report;
  };

  /* Dec 2026, chosen by the owner: the older workspace (customers, suppliers, processors) is not converted but started
     again. Kept: settings (roles, sales targets, Document layout, company details), items and BOMs, own stores, drivers,
     staff, time clock, chart of accounts and the security log. Every other business record goes (a backup is taken first). */
  const OLD_SHAPE = s => !!s && ['customers', 'suppliers', 'processors'].some(k => Array.isArray(s[k])) && !Array.isArray(s.partners);
  const START_KEEP = ['materials', 'parts', 'products', 'variants', 'recipes', 'attributes', 'workcenters', 'accounts', 'drivers', 'employees', 'shifts', 'certs'];
  function startAgain(s, tables) {
    const next = {};
    for (const [k, v] of Object.entries(s)) if (!Array.isArray(v)) next[k] = v;
    for (const k of new Set([...tables, ...Object.keys(s).filter(k => Array.isArray(s[k]))])) next[k] = START_KEEP.includes(k) && Array.isArray(s[k]) ? s[k] : [];
    next.locations = (s.locations || []).filter(l => !l.ownerType && !l.ownerId && !l.partnerId);
    next.crmLog = (s.crmLog || []).filter(l => l.kind === 'security');
    /* a kept record that points at a removed company or site forgets it (e.g. the vendor to reorder from, a BOM's subcontractor) */
    const gone = new Set([...['customers', 'suppliers', 'processors'].flatMap(k => (s[k] || []).map(r => r.id)), ...(s.locations || []).filter(l => !next.locations.includes(l)).map(l => l.id)]);
    for (const k of START_KEEP) for (const r of next[k] || []) for (const [f, v] of Object.entries(r)) if (typeof v === 'string' && gone.has(v)) delete r[f];
    for (const k of ['customers', 'suppliers', 'processors']) delete next[k];
    next.partners = [];
    return next;
  }
  root.AMBS_PRIVACY = { upgrade, OLD_SHAPE, startAgain, TB, isCust, isVend, usedId, hours, atTime, workDay, offOn, lateBy, worked, span, news, KEPT, LEVELS, DEFAULTS, times, ages, quoteIdle, BOARD, board, pipeOk, view, staffView, merge, finish, act, mayEdit, granted, contactChanges, isSalesman, isOps, opsView, opsMerge, taken, firm, digits, alike, nameBook, pairKey, lc, ownStage, stageName, webState, webShow, webAnswer };
})(typeof globalThis !== 'undefined' ? globalThis : this);
