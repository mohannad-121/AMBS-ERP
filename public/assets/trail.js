/* AMBS record history: who changed what, and from what to what. ONE file, kept identical in two places (copy it after every edit):
     supabase/functions/ambs-erp/trail.js   the server: it writes the history of every save (the person is the signed-in email)
     public/assets/trail.js                 the browser: the same history in the local copy, until the server's comes back
   state.changes = [{id,at,by,t,r,no,what,f:[[field,from,to],...],n}], oldest first, the last KEEP only.
     t = table, r = record id, no = its number or name, what = Created / Changed / Deleted, f = the fields that changed (as short text),
     n = how many records, when one save changed very many of one table (an import): then one line says so.
   record(prior, next, who, at)  next.changes = prior.changes + what changed between prior and next. What the person sent in
                                 next.changes is never used: nobody can write or remove history.
   forOps(view, changes)         the history Operations may see: no prices, costs or money, and only the sales orders he sees. */
(function (root) {
  const KEEP = 5000, CUT = 90, MANY = 200;
  const TRACK = { sales: 'Sales order', purchases: 'Purchase', orders: 'Production order', plans: 'Production plan', recipes: 'BOM', jobs: 'Dispatch job',
    trips: 'Trip', transfers: 'Transfer', holds: 'Stock hold', ecos: 'Change order', materials: 'Raw material', parts: 'Part', products: 'Product',
    variants: 'Variant', partners: 'Contact', locations: 'Location', drivers: 'Driver', tenders: 'Vendor offers', workcenters: 'Work center',
    counts: 'Stock count', checks: 'Quality check', forecasts: 'Forecast', services: 'Maintenance', marks: 'Piece' };
  /* stamps and noise: they change on every save, or have their own log (the CRM) */
  const SKIP = new Set(['editedAt', 'editedBy', 'updated', 'touchedAt', 'createdAt', 'createdBy', 'addedAt', 'ownedAt', 'at', 'by', 'example', 'guide', 'demo',
    'log', 'acts', 'next', 'nextWhat', 'proposals', 'sharedWith', 'owner', 'masked', 'sums', 'offerToken', 'linkSentAt', 'linkSentBy', 'acceptedAt']);
  const NOISE = /^(gps|live|lat|lng|pos|ping|seen|lastSeen|track|route|speed|heading|battery)/i;
  const MONEY = /price|cost|rate|margin|discount|total|amount|credit|bills|payments|advances|invoices|landed|sums|vat|pay|paid|tool|freight|lc/i;
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ?
    '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v ?? null);
  const cut = t => (t = String(t)).length > CUT ? t.slice(0, CUT - 1) + '…' : t;
  function text(v, codes) {
    if (v == null || v === '') return '—';
    if (typeof v === 'boolean') return v ? 'yes' : 'no';
    if (typeof v === 'number') return String(Number(v.toFixed(6)));
    if (typeof v === 'string') return /^data:/.test(v) ? 'picture' : cut(v);
    if (Array.isArray(v)) {
      if (!v.length) return '—';
      return cut(v.map(o => {
        if (!o || typeof o !== 'object') return String(o);
        const id = o.sku || o.partId || o.variantId;
        return [o.no || (id && (codes.get(id) || id)) || o.name || o.code || o.kind || o.lot || '', o.qty != null ? '× ' + o.qty : o.count != null ? '× ' + o.count : '',
          o.formula ? '= ' + o.formula : '', o.price != null ? '@ ' + o.price : '', o.amount != null ? o.amount : '', o.status || ''].filter(x => x !== '').join(' ');
      }).join('; '));
    }
    return cut(JSON.stringify(v));
  }
  const nameOf = r => String(r.no || r.code || r.name || r.ref || r.id || '');
  function diff(a, b, codes) {
    const f = [];
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (SKIP.has(k) || NOISE.test(k) || canon(a[k]) === canon(b[k])) continue;
      const from = text(a[k], codes), to = text(b[k], codes);
      f.push([k, from, from === to ? 'details changed' : to]);
    }
    return f;
  }
  function record(prior, next, who, at) {
    if (!next) return next;
    const old = Array.isArray(prior?.changes) ? prior.changes : [];
    if (!prior) { next.changes = old; return next; }
    const codes = new Map(['materials', 'parts', 'products', 'variants'].flatMap(t => (next[t] || []).map(r => [r.id, r.code || r.name])));
    const out = [];
    const used = new Set(old.map(c => c.id));
    let i = 0;
    const nextId = () => { while (used.has(at + '~' + i)) i++; used.add(at + '~' + i); return at + '~' + (i++); };   // two saves in the same millisecond never share an id
    for (const t of Object.keys(TRACK)) {
      const was = new Map((prior[t] || []).filter(r => r && r.id).map(r => [r.id, r])), now = (next[t] || []).filter(r => r && r.id), seen = new Set(), rows = [];
      for (const r of now) {
        seen.add(r.id);
        const o = was.get(r.id);
        if (!o) { rows.push({ t, r: r.id, no: nameOf(r), what: 'Created' }); continue; }
        if (canon(o) === canon(r)) continue;
        const f = diff(o, r, codes);
        if (f.length) rows.push({ t, r: r.id, no: nameOf(r), what: 'Changed', f });
      }
      for (const [id, o] of was) if (!seen.has(id)) rows.push({ t, r: id, no: nameOf(o), what: 'Deleted' });
      if (rows.length > MANY) out.push({ t, r: '', no: '', what: 'Changed', n: rows.length });
      else out.push(...rows);
    }
    next.changes = [...old, ...out.map(x => ({ id: nextId(), at, by: String(who || '—').slice(0, 120), ...x }))].slice(-KEEP);
    return next;
  }
  function forOps(view, changes) {
    const sales = new Set((view.sales || []).filter(r => !r.masked).map(r => r.id));
    // the lines of a sales order carry its prices: he gets them with the prices set to 0, so their history is left out too
    return (changes || []).filter(c => c.t !== 'sales' || sales.has(c.r)).map(c => c.f ? { ...c, f: c.f.filter(([k]) => !MONEY.test(k) && !(c.t === 'sales' && k === 'lines')) } : c)
      .filter(c => !c.f || c.f.length);
  }
  /* is the history list well formed? (part of the check of the whole workspace) */
  const sound = list => Array.isArray(list) && list.length <= KEEP && list.every(c => c && typeof c.id === 'string' && typeof c.at === 'string' && typeof c.by === 'string' &&
    typeof c.t === 'string' && ['Created', 'Changed', 'Deleted'].includes(c.what) && (c.f == null || Array.isArray(c.f) && c.f.every(x => Array.isArray(x) && x.length === 3 && x.every(v => typeof v === 'string'))));
  root.AMBS_TRAIL = { TRACK, KEEP, record, forOps, sound, canon };
})(typeof globalThis !== 'undefined' ? globalThis : this);
