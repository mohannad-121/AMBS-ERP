/* AMBS salesman privacy. ONE file, kept identical in two places (copy it after every edit):
     supabase/functions/ambs-erp/privacy.js   the server: what a salesman receives and what he may save
     public/assets/privacy.js                 the browser: the same rules for the screens, and for the local demo
   A salesman (business role "Sales") works on his own customers, leads and sales. Everybody else's are sent to him
   masked: the row stays (numbers, stock reservations and links keep working) but the name, contacts, prices and
   conversation are removed. The owner, administrators and the other roles receive everything.
   Ageing: no sign of life for 90 days = Sleeping (still private), 180 days = Floating (every salesman sees it and
   may take it). The salesman is warned from day 166. A customer with a running order never floats. */
(function (root) {
  const DAY = 86400000, SLEEP = 90, WARN = 166, FLOAT = 180;
  const ITEMS = ['materials', 'parts', 'products', 'variants', 'attributes', 'recipes'];
  const OPEN_LEAD = ['Initial', 'Ongoing', 'New', 'Contacted', 'Interested'];   // the last three: leads saved before Dec 2026
  const lc = v => String(v || '').trim().toLowerCase();
  const day = v => { const t = Date.parse(String(v || '').slice(0, 10)); return Number.isFinite(t) ? t : 0; };

  /* last sign of life per customer and per lead (ms): owned since, sales dates and conversation, lead calls */
  function touches(s) {
    const c = new Map(), l = new Map(), busy = new Set();
    const up = (m, k, v) => { const t = day(v); if (k && t > (m.get(k) || 0)) m.set(k, t); };
    for (const x of s.customers || []) up(c, x.id, x.ownedAt);
    for (const o of s.sales || []) {
      up(c, o.customerId, o.date); up(c, o.customerId, o.at);
      for (const t of o.talks || []) up(c, o.customerId, t.at);
      if (['Confirmed', 'Partially delivered'].includes(o.status)) busy.add(o.customerId);
    }
    for (const x of s.leads || []) {
      up(l, x.id, x.ownedAt); up(l, x.id, x.at);
      for (const g of x.log || []) { up(l, x.id, g.at); up(c, x.customerId, g.at); }
    }
    return { c, l, busy };
  }
  /* {state:'Active'|'Sleeping'|'Floating', days, left (days until floating), warn} ; rows nobody owns do not age */
  function ageOf(row, last, today, busy) {
    if (!row || !row.owner || busy || !last) return { state: 'Active', days: 0, left: FLOAT, warn: false };
    const days = Math.max(0, Math.floor((day(today) - last) / DAY));
    const state = days >= FLOAT ? 'Floating' : days >= SLEEP ? 'Sleeping' : 'Active';
    return { state, days, left: Math.max(0, FLOAT - days), warn: state === 'Sleeping' && days >= WARN };
  }
  function ages(s, today) {
    const t = touches(s);
    return {
      customer: c => ageOf(c, t.c.get(c.id), today, t.busy.has(c.id)),
      lead: l => OPEN_LEAD.includes(l.stage) ? ageOf(l, t.l.get(l.id), today, false) : ageOf(null),
    };
  }
  /* what salesman `me` may see of the workspace */
  function plan(s, me, today) {
    me = lc(me);
    const a = ages(s, today), cust = new Map((s.customers || []).map(c => [c.id, c]));
    const hidCust = new Set(), hidSales = new Set(), hidLeads = new Set(), hidNos = new Set();
    for (const c of s.customers || []) if (lc(c.owner) !== me && a.customer(c).state !== 'Floating') hidCust.add(c.id);
    for (const o of s.sales || []) {
      const mine = o.owner ? lc(o.owner) === me : lc(cust.get(o.customerId)?.owner) === me;
      if (!mine) { hidSales.add(o.id); if (o.no) hidNos.add(o.no); }
    }
    for (const l of s.leads || []) if (lc(l.owner) !== me && a.lead(l).state !== 'Floating') hidLeads.add(l.id);
    const hidden = (table, r) => !r || typeof r.id !== 'string' ? false :
      table === 'customers' ? hidCust.has(r.id) : table === 'sales' ? hidSales.has(r.id) : table === 'leads' ? hidLeads.has(r.id) :
      table === 'locations' ? r.ownerType === 'customers' && hidCust.has(r.ownerId) :
      table === 'sendLog' ? [...hidNos].some(no => String(r.ref || '').includes(no)) :
      LINKED.includes(table) ? hidCust.has(r.customerId) || hidSales.has(r.salesId) : false;
    return { hidden, a };
  }
  const LINKED = ['trips', 'transfers', 'jobs', 'plans', 'orders'];
  const OFFICE = ['pplans', 'planSnaps'];   // purchase planning names every customer: not sent to salesmen
  const GUARDED = ['customers', 'locations', 'sales', 'leads', 'sendLog', ...LINKED];
  const TEXT_KEYS = ['notes', 'note', 'address', 'address2', 'phone', 'email', 'contact', 'reference', 'mapUrl', 'url',
    'remarks', 'customerName', 'project', 'description', 'system', 'toLocation', 'receiver', 'receiverPhone', 'lat', 'lng'];
  function mask(table, r) {
    if (table === 'customers') return { id: r.id, code: r.code, name: 'Private customer', phone: '', email: '', address: '', mapUrl: '', active: false, masked: true, at: r.at };
    if (table === 'leads') return { id: r.id, no: r.no, company: 'Private lead', source: 'Other', stage: r.stage, masked: true, at: r.at };
    if (table === 'sales') {
      const o = { masked: true };
      for (const k of ['id', 'no', 'customerId', 'siteId', 'status', 'stage', 'date', 'at', 'due', 'location', 'example', 'guide']) if (r[k] !== undefined) o[k] = r[k];
      o.reference = ''; o.notes = '';
      o.lines = (r.lines || []).map(l => ({ sku: l.sku, qty: l.qty, price: 0, delivered: l.delivered || 0,
        ...(l.dropped ? { dropped: l.dropped } : {}), ...(l.options ? { options: l.options } : {}), ...(l.multi ? { multi: l.multi } : {}) }));
      return o;
    }
    if (table === 'locations') {
      const o = { ...r, name: 'Private site', address: '', city: '', url: '', notes: '', lat: null, lng: null, masked: true };
      for (const k of ['phone', 'contact', 'contactName', 'contactPhone', 'consultant', 'receiver', 'receiverPhone', 'drawings', 'proposals', 'x']) delete o[k];
      return o;
    }
    if (table === 'sendLog') return { ...r, to: '' };
    const o = { ...r };
    delete o.x; delete o.signedCopy;
    if (table === 'jobs' && typeof o.name === 'string') o.name = 'Private';
    if (o.destinationSnapshot) o.destinationSnapshot = { name: 'Private site', address: '', city: '', url: '', lat: null, lng: null };
    for (const k of TEXT_KEYS) if (k in o) { if (typeof o[k] === 'string') o[k] = ''; else delete o[k]; }
    return o;
  }
  /* the workspace as salesman `me` receives it */
  function view(s, me, today) {
    const p = plan(s, me, today), out = { ...s };
    for (const table of OFFICE) if (Array.isArray(s[table])) out[table] = [];
    for (const table of GUARDED) if (Array.isArray(s[table])) out[table] = s[table].map(r => p.hidden(table, r) ? mask(table, r) : r);
    return out;
  }
  /* what is stored when salesman `me` saves `cand` over `cur`: hidden rows come back from `cur` untouched, items
     (products, parts, raw materials) stay as they are, and nobody's customer, lead or sale changes hands */
  function merge(cur, cand, me, today, stamp) {
    me = lc(me);
    const p = plan(cur, me, today), out = { ...cand };
    for (const table of ITEMS) if (cur[table] !== undefined) out[table] = cur[table];
    for (const table of OFFICE) if (cur[table] !== undefined) out[table] = cur[table]; else delete out[table];
    out.settings = cur.settings;
    for (const table of GUARDED) {
      if (!Array.isArray(cur[table]) && !Array.isArray(cand[table])) continue;
      const before = cur[table] || [], after = cand[table] || [], next = new Map(after.filter(r => r && typeof r.id === 'string').map(r => [r.id, r]));
      const was = new Set(before.map(r => r?.id)), rows = [];
      const own = ['customers', 'leads', 'sales'].includes(table);
      for (const r of before) {
        if (p.hidden(table, r) || typeof r?.id !== 'string') { rows.push(r); continue; }
        const n = next.get(r.id);
        if (!n) { if (own && lc(r.owner) !== me && table !== 'sales') rows.push(r); continue; }   // only his own rows can be deleted
        if (own) {
          const row = { ...n }; delete row.masked;
          const floating = table !== 'sales' && lc(r.owner) !== me;      // visible and not his = floating
          if (floating && lc(n.owner) === me) { row.owner = me; row.ownedAt = stamp; }
          else { if (r.owner) row.owner = r.owner; else delete row.owner; if (r.ownedAt) row.ownedAt = r.ownedAt; else delete row.ownedAt; }
          rows.push(row);
        } else rows.push(n);
      }
      for (const n of after) {
        if (!n || was.has(n.id) || n.masked) continue;
        rows.push(own ? { ...n, owner: me, ...(table === 'sales' ? {} : { ownedAt: n.ownedAt || stamp }) } : n);
      }
      out[table] = rows;
    }
    // a request or quotation for a floating customer makes the salesman its owner again
    const mineNew = new Set((out.sales || []).filter(o => lc(o.owner) === me && !(cur.sales || []).some(x => x.id === o.id)).map(o => o.customerId));
    out.customers = (out.customers || []).map(c => {
      if (!mineNew.has(c.id) || lc(c.owner) === me) return c;
      const old = (cur.customers || []).find(x => x.id === c.id);
      if (old && p.hidden('customers', old)) throw new Error('This customer belongs to another salesman.');
      return { ...c, owner: me, ownedAt: stamp };
    });
    return out;
  }
  const isSalesman = (settings, person) => { const r = settings?.roles || {}; return r[lc(person)] === 'Sales'; };
  root.AMBS_PRIVACY = { SLEEP, WARN, FLOAT, ages, view, merge, isSalesman, lc };
})(typeof globalThis !== 'undefined' ? globalThis : this);
