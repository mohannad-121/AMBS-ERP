/* AMBS stock costs: average cost. ONE file, kept identical in two places (copy it after every edit):
     supabase/functions/ambs-erp/costs.js   the server: works out the cost of every new movement, whoever saves it
     public/assets/costs.js                 the browser: the same sums on every screen and in the local copy
   Every line of a stock movement keeps its unit cost (AED) from the moment it is saved, so changing a price later never changes
   the past. One average per item for the whole company: value / quantity.
     line.cost      unit cost; null = not known, counts as 0 and is listed as "no cost"
     line.addCost   value added without pieces: landed costs, and the first known cost of pieces that had none
     event.est      the one-time step: today's cost was filled in, because the old costs were never kept
     event.workCost, workMins, subCost   production: labour and the subcontractor's charge that are in the cost of the pieces
   A movement of type VALUE moves no pieces, only value ('value:' + the id of the landed cost, or 'value:first:' + the item).
     post()   gives the new movements of a save their cost      fill()   the one-time step for older movements
     pools()  quantity, value and average per item              today()  the cost an item has today by its own price or BOM */
(function (root) {
  const VALUE = 'Stock value', EPS = 1e-9, r8 = n => Number(n.toFixed(8)), isValue = e => e?.type === VALUE, by = (s, t, id) => (s[t] || []).find(r => r.id === id);

  /* ---- today's cost: typed on the item, or worked out from the part BOM (the same sums as unitCost in app.js) ---- */
  function sum(text) {
    const t = String(text ?? '').match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+*/-]|[^\s]/g) || [];let p = 0;
    const take = c => t[p] === c && ++p, bad = () => { throw new Error('Formula'); };
    const factor = () => { if (take('(')) { const v = add(); if (!take(')')) bad(); return v; } if (take('+')) return factor(); if (take('-')) return -factor(); const n = Number(t[p++]); return Number.isFinite(n) ? n : bad(); };
    const term = () => { let a = factor(); while (t[p] === '*' || t[p] === '/') { const op = t[p++], b = factor(); if (op === '/' && !b) bad(); a = op === '*' ? a * b : a / b; } return a; };
    const add = () => { let a = term(); while (t[p] === '+' || t[p] === '-') { const op = t[p++], b = term(); a = op === '+' ? a + b : a - b; } return a; };
    const v = add(); return p === t.length && Number.isFinite(v) && v >= 0 ? v : bad();
  }
  const rateOf = (s, o) => o?.workcenterId ? +by(s, 'workcenters', o.workcenterId)?.rate || 0 : +o?.rate || 0;
  function today(s) {
    const memo = new Map(), ix = {}, get = (t, id) => (ix[t] ||= new Map((s[t] || []).map(r => [r.id, r]))).get(id), stop = () => { throw new Error('No cost'); };
    const typed = (partId, variantId) => { const c = (variantId ? get('variants', variantId)?.cost : null) ?? get('parts', partId)?.cost; return Number.isFinite(c) ? c : null; };
    const fits = (apply, combo) => { const g = new Map(); for (const v of apply || []) { const a = (s.attributes || []).find(x => x.values.some(y => y.id === v)); if (a) g.set(a.id, [...(g.get(a.id) || []), v]); }
      return [...g].every(([a, vs]) => vs.includes(combo?.[a])); };
    function made(partId, variantId, n, depth) {
      const part = get('parts', partId), bom = variantId && get('recipes', variantId) || get('recipes', partId);
      if (!part) return 0;
      if (part.source !== 'Manufactured' || !(bom?.kind === 'part' && bom.approved)) { const c = typed(partId, variantId); return c == null ? null : c * n; }
      const variant = variantId ? get('variants', variantId) : null, combo = variant?.combo || {}, makes = Number.isFinite(bom.makes) && bom.makes > 0 ? bom.makes : 1;
      if (part.active === false || variant?.active === false || !variantId && (s.variants || []).some(v => v.partId === partId) || !bom.lines.length) stop();
      let total = 0;
      for (const l of bom.lines) { if (!fits(l.apply, combo)) continue;
        const m = get('materials', l.sku), v = m ? null : get('variants', l.sku), it = m || v || get('parts', l.sku), q = sum(l.formula) * (1 + (+l.wastage || 0) / 100) * n / makes;
        if (!it || it.active === false || v && get('parts', v.partId)?.active === false || !m && !v && (s.variants || []).some(x => x.partId === l.sku) || l.unit !== it.unit || !(q >= 0)) stop();
        if (m) total += (m.unit === 'KG' ? +m.rateKg || 0 : +m.ratePc || 0) * q;
        else { const c = depth < 8 ? made(v ? v.partId : l.sku, v ? l.sku : '', q, depth + 1) : null; if (c) total += c; } }
      if (bom.subcontractorId) total += (+bom.subPrice || 0) * n;
      for (const o of bom.ops || []) if (fits(o.apply, combo)) total += (+o.minutes || 0) / makes * n / 60 * rateOf(s, o);
      return total;
    }
    return sku => {
      if (memo.has(sku)) return memo.get(sku);
      let c = null; const m = get('materials', sku), v = get('variants', sku), partId = v ? v.partId : get('parts', sku) ? sku : '';
      if (m) c = (m.unit === 'KG' ? +m.rateKg || 0 : +m.ratePc || 0) || null;
      else if (partId) {
        try { if (get('parts', partId)?.source === 'Manufactured') c = made(partId, v ? sku : '', 1, 0) || null; } catch { c = null; }
        if (c == null) c = typed(partId, v ? sku : '');
      }
      memo.set(sku, c); return c;
    };
  }

  /* ---- quantity, value and average ---- */
  const costed = e => (e?.lines || []).every(l => l.cost !== undefined);
  const empty = () => ({ q: 0, v: 0, known: false, last: null, est: false });
  function into(pools, l, est, cost = l.cost) {
    let p = pools.get(l.sku); if (!p) pools.set(l.sku, p = empty());
    p.q += l.delta; p.v += l.delta * (cost || 0) + (l.addCost || 0);
    if (cost != null) { p.known = true; p.last = cost; } else if (l.addCost > 0) p.known = true;
    if (Math.abs(p.q) <= EPS) p.est = false; else if (est && l.delta > 0) p.est = true;
    return p;
  }
  const average = p => !p?.known ? null : p.q > EPS ? Math.max(0, p.v / p.q) : p.last;
  /* what a line is worth; a line from before the one-time step counts at today's cost */
  const worth = (l, now) => l.delta * ((l.cost === undefined ? now(l.sku) : l.cost) || 0) + (l.addCost || 0);
  function pools(s) { const now = today(s), out = new Map(); for (const e of s.events || []) for (const l of e.lines) into(out, l, !!e.est, l.cost === undefined ? now(l.sku) : l.cost); return out; }

  /* ---- landed costs: the share of every purchase line (by value, by quantity, or by x.per = the weight or volume of one unit of each item),
     to the fil; the fils that are left over go to the largest lines ---- */
  function shares(p, x) {
    const all = p.lines.map(l => x.split === 'qty' ? +l.qty || 0 : (+l.qty || 0) * (x.per ? +x.per[l.sku] || 0 : +l.price || 0)), t = all.reduce((a, b) => a + b, 0), w = t > 0 ? all : p.lines.map(() => 1), total = t > 0 ? t : w.length;
    const cents = Math.round(Math.abs(x.amount) * 100), raw = w.map(n => cents * n / total), out = raw.map(n => Math.floor(n + 1e-6));
    let left = cents - out.reduce((a, b) => a + b, 0);
    for (const i of raw.map((n, i) => i).sort((a, b) => raw[b] - out[b] - (raw[a] - out[a]) || a - b)) { if (left <= 0) break; out[i]++; left--; }
    return out.map(n => (x.amount < 0 ? -n : n) / 100);
  }
  /* landed cost per piece of an item on a purchase, for the landed costs in `list` */
  function landedPer(p, sku, list) {
    let q = 0, v = 0; p.lines.forEach(l => { if (l.sku === sku) q += +l.qty || 0; });
    for (const x of list) { const part = shares(p, x); p.lines.forEach((l, i) => { if (l.sku === sku) v += part[i]; }); }
    return q > 0 ? v / q : 0;
  }
  /* price per piece on the purchase; two lines of one item with different prices count together */
  function priceOf(p, sku) { let q = 0, v = 0; for (const l of p?.lines || []) if (l.sku === sku) { q += +l.qty || 0; v += (+l.qty || 0) * (+l.price || 0); } return q > 0 ? v / q : 0; }

  /* ---- the cost of new movements ---- */
  const marks = r => ({ ...(r?.example ? { example: true } : {}), ...(r?.demo ? { demo: true } : {}), ...(r?.guide ? { guide: true } : {}) });
  const orderOf = e => e.orderId || (String(e.id).startsWith('production:') ? String(e.id).split(':')[1] : '');
  function run(s, fresh, fillOnly = false) {
    const now = today(s), all = new Map(), real = new Map(), seen = [], valued = new Set();
    const apply = e => { for (const l of e.lines) { into(all, l, !!e.est); if (!e.example) into(real, l, !!e.est); } seen.push(e); if (isValue(e)) valued.add(e.id); };
    // practice records never change the average of real goods
    const avg = (e, sku) => { const p = e.example ? all.get(sku) : real.get(sku), c = average(p); return c ?? average(all.get(sku)) ?? now(sku); };
    function delivered(e, sku) {      // what the pieces that come back cost when they left; a set counts all its parts
      let q = 0, v = 0, ok = true;
      for (const x of seen) if (x.salesId === e.returnOf) { const kits = x.kitSets?.[sku] || 0; q += kits;
        for (const l of x.lines) { const own = l.sku === sku, part = kits > 0 && l.kit === sku; if (!own && !part) continue; if (l.cost == null) ok = false; else v -= l.delta * l.cost; if (own && !part) q -= l.delta; } }
      return ok && q > EPS ? v / q : null;
    }
    function made(e, l, out) {        // materials at their average + labour + the subcontractor's charge, less what by-products are worth
      const o = by(s, 'orders', orderOf(e)); if (!o || o.sku !== l.sku) return null;
      const n = e.lines.reduce((a, x) => a + (x.sku === l.sku && x.delta > 0 ? x.delta : 0), 0); if (!(n > 0)) return null;
      let v = 0; for (const x of e.lines) v += x.delta < 0 ? -x.delta * (out.get(x.sku) || 0) : x.sku !== l.sku ? -x.delta * (avg(e, x.sku) || 0) : 0;
      let mins = 0, work = 0; for (const x of o.steps || []) { const m = (x.done && x.actual != null ? +x.actual : +x.minutes) || 0; mins += m; work += m / 60 * rateOf(s, x); }
      const share = o.qty > 0 ? (n + (e.scrapped || 0)) / o.qty : 1, bill = o.subcontract ? (s.purchases || []).find(p => p.serviceFor === o.id && p.status !== 'Cancelled') : null, sub = bill ? priceOf(bill, o.sku) * n : 0;
      if (work > 0) { e.workCost = r8(work * share); e.workMins = r8(mins * share); } if (sub > 0) e.subCost = r8(sub);
      v = Math.max(0, v + work * share + sub); return v > 0 ? v / n : null;
    }
    const inCost = (e, l, out) => {
      if (out.has(l.sku)) return out.get(l.sku);                                     // a transfer moves the value along
      let c = null;
      if (e.purchaseId) { const p = by(s, 'purchases', e.purchaseId), price = priceOf(p, l.sku); if (price > 0) return price + landedPer(p, l.sku, (p.landed || []).filter(x => valued.has('value:' + x.id))); }
      if (e.type === 'Production completion') c = made(e, l, out);
      else if (e.returnOf) c = delivered(e, l.sku);
      else if (e.type === 'Variant conversion') { const from = by(s, 'variants', l.sku)?.partId; for (let i = seen.length; from && c == null && i--;) if (seen[i].type === e.type) c = seen[i].lines.find(x => x.sku === from && x.delta < 0)?.cost ?? null; }
      return c ?? avg(e, l.sku);
    };
    function price(e) {
      for (const k of ['workCost', 'workMins', 'subCost']) delete e[k];
      const out = new Map(); for (const l of e.lines) if (l.delta < 0 && !out.has(l.sku)) out.set(l.sku, avg(e, l.sku));
      const first = new Set();
      for (const l of e.lines) {
        const c = l.delta < 0 ? out.get(l.sku) : inCost(e, l, out), p = all.get(l.sku);
        l.cost = c == null ? null : r8(c); delete l.addCost;
        if (c > 0 && p && !p.known && p.q > EPS && !first.has(l.sku)) { l.addCost = r8(c * p.q); first.add(l.sku); }   // the first cost we know also counts for the pieces already here
      }
    }
    for (const e of s.events) { if (fresh.has(e) && !(isValue(e) && costed(e))) price(e); apply(e); }
    // how many pieces of a purchase are still here: what leaves is a mix of everything that was in stock, so every delivery takes its part
    function here(p, sku) { let q = 0, left = 0;
      for (const e of s.events) { if (e.example && !p.example) continue; let d = 0; for (const l of e.lines) if (l.sku === sku) d += l.delta; if (!d) continue;
        if (d < 0) left *= q > EPS ? Math.max(0, 1 + d / q) : 0; else if (e.purchaseId === p.id) left += d; q += d; }
      return left; }
    // landed costs that are not in the stock value yet: only for the pieces that are received and still here; the rest is cost of what was sold
    const add = e => { s.events.push(e); apply(e); };
    for (const p of s.purchases || []) for (const x of p.landed || []) { if (valued.has('value:' + x.id)) continue;
      const skus = [...new Set(p.lines.filter(l => !l.service).map(l => l.sku))]; if (!skus.length) continue;
      add({ ...marks(p), id: 'value:' + x.id, type: VALUE, at: x.at || new Date().toISOString(), by: x.by || '', note: p.no + ' · ' + (x.reverses != null ? 'Landed cost reversed' : 'Landed cost') + ' · ' + x.kind, valueOf: x.id,
        lines: skus.map(sku => { const pool = all.get(sku), v = fillOnly ? 0 : landedPer(p, sku, [x]) * here(p, sku); return { sku, location: p.location, delta: 0, cost: null, addCost: r8(Math.max(v, -(pool?.v || 0))) }; }) }); }
    // a cost was typed for goods that had none
    if (!fillOnly) for (const [sku, p] of [...all]) if (!p.known && p.q > EPS) { const c = now(sku), r = ['materials', 'parts', 'variants'].map(t => by(s, t, sku)).find(Boolean); if (!(c > 0) || !r) continue;
      const at = s.events.flatMap(e => e.lines).findLast(l => l.sku === sku && l.delta > 0).location;
      add({ ...marks(r), id: 'value:first:' + sku, type: VALUE, at: new Date().toISOString(), by: '', note: (r.code || '') + ' · First cost', valueOf: sku, lines: [{ sku, location: at, delta: 0, cost: null, addCost: r8(c * p.q) }] }); }
  }
  /* prior: what is stored now (the browser has only the new state: null); next: what is being saved. The cost of an old movement
     never changes: whatever a page sends, the stored one stays. The owner and administrators may bring in movements that already
     have a cost (a backup). Nothing happens before the one-time step. */
  function post(prior, next, { boss = false } = {}) {
    if (!next?.settings || !Array.isArray(next.events)) return;
    if (prior?.settings?.costsSaved) next.settings.costsSaved = prior.settings.costsSaved;
    if (!next.settings.costsSaved || !next.events.length) return;
    let fresh;
    if (prior) {
      const had = new Map((prior.events || []).map(e => [e.id, e])), sent = new Map(next.events.map(e => [e.id, e])), source = new Set((next.purchases || []).flatMap(p => (p.landed || []).map(x => x.id)));
      const old = []; for (const e of prior.events || []) { const n = sent.get(e.id);
        if (!n) { if (isValue(e) && (!e.example || source.has(e.valueOf) || ['materials', 'parts', 'variants'].some(t => by(next, t, e.valueOf)))) old.push(e); continue; }    // an open page does not know it
        old.push(!isValue(e) && n.lines?.length === e.lines.length && !costed(e) ? n : keep(e, n)); }
      const add = next.events.filter(e => !had.has(e.id) && (boss || !isValue(e)));
      if (!boss) for (const e of add) { e.est = undefined; delete e.est; for (const l of e.lines || []) { delete l.cost; delete l.addCost; } }
      next.events = [...old, ...add]; fresh = new Set(add.filter(e => !boss || !costed(e)));
    } else fresh = new Set(next.events.filter(e => !costed(e)));
    run(next, fresh);
  }
  /* the stored costs go back on a movement; anything else that was changed stays visible, so the server refuses it */
  const OWN = ['est', 'workCost', 'workMins', 'subCost'];
  function keep(e, n) {
    const same = Array.isArray(n.lines) && n.lines.length === e.lines.length, o = { ...n };
    for (const k of OWN) if (e[k] === undefined) delete o[k]; else o[k] = e[k];
    if (same) o.lines = n.lines.map((l, i) => { const x = { ...l }; for (const k of ['cost', 'addCost']) if (e.lines[i][k] === undefined) delete x[k]; else x[k] = e.lines[i][k]; return x; });
    return o;
  }

  /* ---- the one-time step ---- old movements get today's cost, exactly the one the reports use today, so no total changes */
  const pending = s => !s?.settings ? 0 : (s.settings.costsSaved ? 0 : 1) + (s.events || []).filter(e => !costed(e)).length;
  function fill(s) {
    if (!pending(s)) return 0;
    const old = s.events.filter(e => !costed(e));
    if (s.settings.costsSaved) { run(s, new Set(old)); return old.length; }          // movements saved by an older version after the step
    const now = today(s), total = () => s.events.reduce((n, e) => n + e.lines.reduce((m, l) => m + worth(l, now), 0), 0), before = total();
    for (const e of old) { for (const l of e.lines) if (l.cost === undefined) l.cost = now(l.sku); e.est = true; }
    if (Math.abs(total() - before) > 1e-6) throw new Error('The stock value would change.');
    s.settings.costsSaved = new Date().toISOString();
    run(s, new Set(), true);                                                          // older landed costs: marked as counted, without value
    return old.length + 1;
  }
  /* a backup of the same workspace may have movements without their cost: the ones that are here already are the same */
  function adopt(s, data) { const had = new Map((s.events || []).map(e => [e.id, e])); data.events = (data.events || []).map(e => had.has(e.id) ? keep(had.get(e.id), e) : e); }

  /* ---- the unknown costs may be typed later; for the accountant: today's cost against the average rebuilt from the purchases ---- */
  function rebuild(s) { const x = structuredClone(s); x.settings.costsSaved = 'x'; x.events = x.events.filter(e => !isValue(e)); for (const e of x.events) { delete e.est; for (const l of e.lines) { delete l.cost; delete l.addCost; } } run(x, new Set(x.events)); return x; }
  const num = (v, min) => v === undefined || Number.isFinite(v) && v >= min;
  const sound = e => ['workCost', 'workMins', 'subCost'].every(k => num(e[k], 0)) && e.lines.every(l => (l.cost === null || num(l.cost, 0)) && num(l.addCost, -Infinity)) &&
    (!isValue(e) || String(e.id).startsWith('value:') && e.lines.every(l => l.delta === 0));
  root.AMBS_COSTS = { VALUE, isValue, today, pools, average, worth, shares, priceOf, post, fill, pending, adopt, rebuild, sound, orderOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);
