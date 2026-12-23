/* Alerts on the server (Utrkash stage 12, Dec 2026). The documents an alert rule looks at and the rule itself, in one file for the
   browser (Overview › Alerts, the bell) and the edge function. At every save the server writes state.watch: when each alert opened
   and closed, and the time of its last check, from the workspace before the save. What a browser sends as watch is ignored.
   watch = {at, open:{ruleId:{docId:{since,no}}}, closed:[{rule,title,doc,no,since,until}]}. Uses books.js for the amounts. */
(function (root) {
  'use strict';
  const B = () => root.AMBS_BOOKS;
  const name = (s, id) => { const p = id && (s.partners || []).find(x => x.id === id); if (!p) return ''; const c = p.parentId && (s.partners || []).find(x => x.id === p.parentId); return c ? c.name + ', ' + p.name : p.name; };
  const round2 = n => B().round2(n);
  const salesTotal = o => { const n = B().linesSum(o); return B().orderRound(o) === round2 ? n : B().roundOld(n); };
  const purSub = p => B().orderRound(p)(B().linesSum(p));
  const due = b => round2(B().amounts(b).total - round2((b.payments || []).reduce((n, x) => n + x.amount, 0)));
  // the rows of each kind of document: {id, pid (the purchase or order to open), no, who, date, value, at}
  const DOCS = {
    sales: s => (s.sales || []).filter(o => ['Confirmed', 'Partially delivered'].includes(o.status)).map(o => ({ id: o.id, pid: o.id, no: o.no, who: name(s, o.partnerId), date: o.due || '', value: salesTotal(o) || 0, at: o.at })),
    quotes: s => (s.sales || []).filter(o => o.status === 'Draft' && o.stage === 'Sent').map(o => ({ id: o.id, pid: o.id, no: o.no, who: name(s, o.partnerId), date: '', value: salesTotal(o) || 0, at: o.sentAt || o.at })),
    purchases: s => (s.purchases || []).filter(p => ['Draft', 'To approve', 'Ordered'].includes(p.status)).map(p => ({ id: p.id, pid: p.id, no: p.no, who: name(s, p.partnerId),
      date: (p.shipments || []).filter(x => x.status === 'On the way').map(x => x.eta).sort()[0] || '', value: purSub(p), at: p.at })),
    containers: s => (s.purchases || []).flatMap(p => (p.shipments || []).filter(x => x.status === 'On the way').map(x => ({ id: p.id + ':' + x.id, pid: p.id, no: x.container || x.bl || p.no, who: name(s, p.partnerId), date: x.eta, value: 0, at: x.at })))
      .sort((a, b) => String(a.date).localeCompare(String(b.date))),
    orders: s => (s.orders || []).filter(o => ['Draft', 'Released'].includes(o.status)).map(o => ({ id: o.id, pid: o.id, no: o.no, who: '', sku: o.sku, date: '', value: 0, at: o.at })),
    bills: s => (s.purchases || []).flatMap(p => (p.bills || []).filter(b => b.status === 'Posted' && due(b) > 0.005).map(b => ({ id: b.id, pid: p.id, no: b.no, who: name(s, p.partnerId), date: b.due || '', value: due(b), at: b.date })))
  };
  const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  function rows(s, doc) { try { return DOCS[doc] ? DOCS[doc](s) : []; } catch { return []; } }
  function hits(s, a, today) {
    if (!a || !a.on || !DOCS[a.doc]) return [];
    return rows(s, a.doc).filter(r => a.when === 'due' ? !!r.date && r.date <= addDays(today, a.days || 0) : a.when === 'nodate' ? !r.date :
      a.when === 'value' ? r.value >= (a.amount || 0) - 0.005 : a.when === 'old' ? !!r.at && String(r.at).slice(0, 10) <= addDays(today, -(a.days || 0)) : false);
  }
  // the alert log, from the log before the save and the documents after it
  function record(prior, next, at, today) {
    if (!next || typeof next !== 'object') return next;
    const was = prior && prior.watch && typeof prior.watch === 'object' ? prior.watch : { open: {}, closed: [] }, open = {}, closed = [];
    const rules = ((next.settings || {}).alerts || []).filter(a => a && a.on), names = new Map(((prior?.settings || {}).alerts || []).map(a => [a.id, a.title]));
    for (const a of rules) {
      const before = (was.open || {})[a.id] || {}, now = {};
      for (const r of hits(next, a, today)) now[r.id] = before[r.id] || { since: at, no: String(r.no || '') };
      open[a.id] = now;
      for (const [doc, x] of Object.entries(before)) if (!now[doc]) closed.push({ rule: a.id, title: a.title, doc, no: x.no, since: x.since, until: at });
    }
    for (const [rule, docs] of Object.entries(was.open || {})) if (!open[rule]) for (const [doc, x] of Object.entries(docs))
      closed.push({ rule, title: names.get(rule) || 'Alert', doc, no: x.no, since: x.since, until: at, off: true });
    next.watch = { at, open, closed: [...(Array.isArray(was.closed) ? was.closed : []), ...closed].slice(-300) };
    return next;
  }
  root.AMBS_WATCH = { DOCS, rows, hits, record, addDays };
})(typeof globalThis !== 'undefined' ? globalThis : window);
