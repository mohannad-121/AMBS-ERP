/* Control rules that compare a save with the workspace before it (Utrkash stages 7-12). The same file runs in the browser (inside
   commit(), so a refusal shows at once) and in the edge function (where it counts: `who` is the signed-in email there).
   check(prior, next, who, ctx) throws an Error with the message to show; ctx = {manager, boss}: manager is a Manager, Operations
   or administrator (canApprove() in the app). Nothing here changes a record. */
(function (root) {
  'use strict';
  const need = (ok, message) => { if (!ok) throw new Error(message); };
  const byId = list => new Map((list || []).filter(r => r && r.id).map(r => [r.id, r]));
  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  const signedBy = (x, who) => !!x && typeof x === 'object' && x.key === who && typeof x.at === 'string';

  /* ---- stage 7: vendor bills against their purchase ---- */
  const refKey = r => String(r || '').trim().toUpperCase().replace(/\s+/g, '');
  // the other confirmed bill of the same vendor with the same invoice number (with drafts: also its drafts)
  function twin(s, p, b, drafts = false) {
    const k = refKey(b.ref); if (!k) return null;
    for (const q of s.purchases || []) if (q.partnerId === p.partnerId)
      for (const x of q.bills || []) if (x.id !== b.id && (x.status === 'Posted' || drafts && x.status === 'Draft') && refKey(x.ref) === k) return { p: q, b: x };
    return null;
  }
  // bill lines priced above the purchase price by more than the tolerance (% in settings.billTol)
  function over(s, p, b) {
    const tol = Number.isFinite(s.settings?.billTol) ? s.settings.billTol : 0;
    return (b.lines || []).filter(l => { const po = (p.lines || [])[l.ln]; return po && Number.isFinite(+po.price) && +l.price > +po.price * (1 + tol / 100) + 0.005; });
  }
  // an alternative BOM: what a sign-off approves
  const altBody = r => canon({ lines: r.lines, ops: r.ops || null, makes: r.makes || 1, byproducts: r.byproducts || null, subcontractorId: r.subcontractorId || null, subPrice: r.subPrice ?? null });

  function stage7(prior, next, who, ctx) {
    const was = byId(prior.purchases);
    for (const p of next.purchases || []) {
      if (!was.has(p.id) && ctx.boss) continue;           // a restored backup
      const wb = byId(was.get(p.id)?.bills);
      for (const b of p.bills || []) {
        const w = wb.get(b.id);
        if (b.status !== 'Posted' || w?.status === 'Posted') continue;
        const t = twin(next, p, b);
        need(!t, 'Vendor invoice ' + b.ref + ' of this vendor is already on ' + (t?.b.no || 'another bill') + ' (' + (t?.p.no || '') + ').');
        if (over(next, p, b).length) need(signedBy(b.over, who) && String(b.over.why || '').trim() && ctx.manager,
          'The bill price is above the purchase price: a Manager confirms it with the reason.');
      }
    }
    const wr = byId(prior.recipes);
    for (const r of next.recipes || []) {
      if (r.alt !== true) continue;
      const w = wr.get(r.id);
      if (!w && ctx.boss) continue;                       // a restored backup or an import by an administrator
      if (!w || altBody(w) !== altBody(r)) need(!r.approved && r.editKey === who, 'A new or changed alternative BOM waits for the sign-off of a second Manager.');
      else if (r.approved && !w.approved)
        need(signedBy(r.signed, who) && r.signed.key !== r.editKey && ctx.manager, 'An alternative BOM is signed off by a second Manager, not by the person who made it.');
    }
  }

  /* ---- stage 8: quality follow-up and stock counted by two people ---- */
  const fixes = s => [...(s.checks || []).map(c => [c.id, c.fix]), ...(s.transfers || []).filter(t => t.qc).map(t => ['t:' + t.id, t.qc.fix])];
  const avail = (s, sku, loc) => (s.events || []).reduce((n, e) => n + (e.lines || []).reduce((m, l) => m + (l.sku === sku && l.location === loc ? +l.delta || 0 : 0), 0), 0);
  const same = (a, b) => canon(a ?? null) === canon(b ?? null), near = (a, b) => Math.abs(a - b) < 1e-6;
  function stage8(prior, next, who, ctx) {
    const was = new Map(fixes(prior));
    for (const [id, f] of fixes(next)) {
      const w = was.get(id);
      if (!f || !w && ctx.boss) continue;
      if (f.doneAt && f.doneKey && f.doneKey !== w?.doneKey) need(f.doneKey === who, 'A quality decision is marked done by the person signed in.');
      if (f.verified && !same(f.verified, w?.verified))
        need(signedBy(f.verified, who) && f.verified.key !== f.doneKey && !!w?.doneAt, 'Somebody other than the person who did it verifies a quality decision.');
      if (w?.verified && !f.verified) need(ctx.manager, 'Only a Manager reopens a verified quality decision.');
    }
    const wc = byId(prior.counts), events = byId(next.events);
    for (const c of next.counts || []) {
      const w = wc.get(c.id);
      if (!w && ctx.boss) continue;                       // a restored backup
      if (!w) need(c.status === 'Open' && c.key === who && (c.lines || []).every(l => !l.first && !l.second && l.final == null), 'A new count starts empty, by the person signed in.');
      else {
        need(w.status === 'Open' || same(w, c), 'Count ' + c.no + ' is closed.');
        need(same(w.lines.map(l => l.sku), c.lines.map(l => l.sku)) && w.location === c.location, 'The items of a count do not change.');
      }
      (c.lines || []).forEach((l, i) => {
        const o = w?.lines?.[i] || {}, f1 = !same(o.first, l.first), f2 = !same(o.second, l.second), f3 = !same(o.decided, l.decided);
        if (f1) {
          need(!o.first && signedBy(l.first, who), 'A count is entered by the person signed in, once.');
          need(near(l.sys, avail(next, l.sku, c.location)) && !!l.diff === !near(l.sys, l.first.qty) && (l.diff ? l.final == null : l.final === l.first.qty), 'Invalid count line.');
        }
        if (f2) {
          need(!o.second && o.first && o.diff && signedBy(l.second, who) && l.second.key !== l.first.key, 'Lines that differ are counted again by somebody else.');
          need(near(l.second.qty, l.first.qty) ? l.final === l.second.qty : l.final == null, 'Invalid count line.');
        }
        if (f3) need(!o.decided && o.second && o.final == null && Number.isFinite(l.final) && signedBy(l.decided, who) && ctx.manager, 'A Manager decides a count.');
        if (!f1 && !f2 && !f3) need(same(o.final, l.final) && same(o.sys, l.sys) && !!o.diff === !!l.diff, 'Invalid count line.');
      });
      if (w?.status === 'Open' && c.status === 'Done') {
        need(ctx.manager && c.doneKey === who, 'A Manager posts a count.');
        for (const l of c.lines) {
          need(l.final != null, 'Count ' + c.no + ' is not ready.');
          const e = events.get(l.eventId);
          need(near(l.final, l.sys) ? !l.eventId : e && e.physicalCount === l.final && near((e.lines || []).reduce((n, x) => n + x.delta, 0), l.final - l.sys), 'Count ' + c.no + ' must post what was counted.');
        }
      }
      if (w?.status === 'Open' && c.status === 'Cancelled') need(ctx.manager || c.key === who, 'Only the person who started it or a Manager cancels a count.');
    }
  }

  /* ---- stage 9: approval checklists (settings.flows) ----
     A template {id,name,cls,on,rev,steps:[{id,t,mgr}]} protects one action. The run lives on the document: doc.runs[cls] =
     {tid,rev,name,steps,ticks:{stepId:{by,key,at}},restarts:[{by,key,at,why}],usedAt}. The action is allowed when the run of the
     active template was complete before the save; the save then marks the run used (stamp), so the next receipt or delivery needs a
     new one. Documents created already past the step (e.g. a purchase made as Ordered) are not held. */
  const FLOW = { purchase: 'confirm this purchase', receipt: 'receive goods on this purchase', delivery: 'deliver this order',
    bill: 'confirm this bill', production: 'finish this production order' };
  const flowTpl = (s, cls) => (s.settings?.flows || []).find(f => f && f.cls === cls && f.on);
  const runDone = r => !!r && !r.usedAt && (r.steps || []).length > 0 && r.steps.every(st => r.ticks && r.ticks[st.id]);
  const sum = (lines, k) => (lines || []).reduce((n, l) => n + (+l[k] || 0), 0);
  // every document that can carry a checklist: [key, doc, the classes it carries]
  function docs(s) {
    const out = [];
    for (const p of s.purchases || []) { out.push(['p:' + p.id, p, ['purchase', 'receipt']]); for (const b of p.bills || []) out.push(['b:' + p.id + ':' + b.id, b, ['bill']]); }
    for (const o of s.sales || []) out.push(['s:' + o.id, o, ['delivery']]);
    for (const o of s.orders || []) out.push(['o:' + o.id, o, ['production']]);
    return out;
  }
  // the protected actions in this save: [key, cls]
  function moves(prior, next) {
    const was = new Map(docs(prior).map(([k, d]) => [k, d])), out = [];
    for (const [k, d] of docs(next)) {
      const w = was.get(k); if (!w) continue;
      if (k[0] === 'p') {
        if (w.status === 'Draft' && ['To approve', 'Ordered', 'Received'].includes(d.status)) out.push([k, 'purchase']);
        if (sum(d.lines, 'received') > sum(w.lines, 'received') + 1e-9) out.push([k, 'receipt']);
      }
      if (k[0] === 'b' && w.status === 'Draft' && d.status === 'Posted') out.push([k, 'bill']);
      if (k[0] === 's' && sum(d.lines, 'delivered') > sum(w.lines, 'delivered') + 1e-9) out.push([k, 'delivery']);
      if (k[0] === 'o' && w.status !== 'Completed' && d.status === 'Completed') out.push([k, 'production']);
    }
    return out;
  }
  // marks the run used by a protected action (browser and server, before check)
  function stamp(prior, next, at) {
    if (!prior || !next) return;
    const now = new Map(docs(next).map(([k, d]) => [k, d]));
    for (const [k, cls] of moves(prior, next)) { const r = now.get(k)?.runs?.[cls]; if (flowTpl(next, cls) && runDone(r)) r.usedAt = at; }
  }
  function stage9(prior, next, who, ctx) {
    const was = new Map(docs(prior).map(([k, d]) => [k, d]));
    for (const [k, cls] of moves(prior, next)) {
      const tpl = flowTpl(next, cls); if (!tpl) continue;
      const before = was.get(k).runs?.[cls];
      need(runDone(before) && docs(next).find(([x]) => x === k)[1].runs?.[cls]?.usedAt, 'Finish the checklist "' + tpl.name + '" before you ' + FLOW[cls] + '.');
    }
    for (const [k, d, list] of docs(next)) for (const cls of list) {
      const r = d.runs?.[cls]; if (!r) continue;
      const wd = was.get(k), w = wd?.runs?.[cls];
      if (!wd && ctx.boss) continue;                      // a restored backup
      const restarted = (r.restarts || []).length > (w?.restarts || []).length;
      if (restarted) {
        const x = r.restarts[r.restarts.length - 1];
        need(signedBy(x, who) && (w?.usedAt || ctx.manager && String(x.why || '').trim()), 'Only a Manager starts an unfinished checklist again, with the reason.');
        need(same(r.restarts.slice(0, -1), w?.restarts || []), 'Invalid checklist.');
      } else if (w) need(same(r.restarts, w.restarts), 'Invalid checklist.');
      const fresh = !w || restarted, tpl = flowTpl(next, cls);
      if (fresh) need(tpl && r.tid === tpl.id && same(r.steps, tpl.steps) && !r.usedAt, 'Start the checklist from its template.');
      else need(same(r.steps, w.steps) && r.tid === w.tid, 'The steps of a started checklist do not change.');
      const had = fresh ? {} : w.ticks || {};
      for (const [id, t] of Object.entries(had)) need(same(r.ticks?.[id], t), 'A ticked step stays ticked.');
      for (const [id, t] of Object.entries(r.ticks || {})) {
        if (had[id]) continue;
        const st = (r.steps || []).find(x => x.id === id);
        need(st && signedBy(t, who) && (!st.mgr || ctx.manager) && !(w?.usedAt && !restarted), st?.mgr ? 'A Manager ticks "' + st.t + '".' : 'A step is ticked by the person signed in.');
      }
    }
  }

  /* ---- stage 10: frozen forecasts approved by another Manager; a due service stops its work center ---- */
  function stage10(prior, next, who, ctx) {
    const wp = byId(prior.fcPlans);
    for (const p of next.fcPlans || []) {
      const w = wp.get(p.id);
      if (!w) { if (!ctx.boss) need(p.status === 'Frozen' && p.key === who && !p.approved, 'A forecast is frozen by the person signed in.'); continue; }
      need(same(w.rows, p.rows) && w.key === p.key && w.at === p.at, 'A frozen forecast does not change.');
      if (w.status !== p.status) {
        if (p.status === 'Approved') need(w.status === 'Frozen' && signedBy(p.approved, who) && p.approved.key !== p.key && ctx.manager, 'Another Manager approves a frozen forecast.');
        else need(w.status === 'Approved' && p.status === 'Replaced' && (next.fcPlans || []).some(x => x.status === 'Approved' && wp.get(x.id)?.status === 'Frozen'), 'Invalid forecast version.');
      } else need(same(w.approved, p.approved), 'Invalid forecast version.');
    }
    const ws = byId(prior.services);
    for (const x of next.services || []) {
      const w = ws.get(x.id);
      if (!w) { if (!ctx.boss) need(x.status === 'Open', 'A new service starts open.'); continue; }
      if (w.status === x.status) { need(same(w.done, x.done) && same(w.signed, x.signed), 'Invalid service.'); continue; }
      if (x.status === 'Done') need(w.status === 'Open' && signedBy(x.done, who), 'A service is marked done by the person signed in.');
      else need(x.status === 'Signed' && w.status === 'Done' && signedBy(x.signed, who) && ctx.manager, 'A Manager signs off a service.');
    }
    const blocked = (wc, day) => wc && (next.services || []).find(x => x.workcenterId === wc && x.status !== 'Signed' && x.due <= day);
    const wo = byId(prior.orders);
    for (const o of next.orders || []) for (const st of o.steps || []) {
      const ws2 = (wo.get(o.id)?.steps || []).find(x => x.id === st.id), runs = st.runs || [], was = ws2?.runs || [];
      if (runs.length <= was.length) continue;
      const r = runs[runs.length - 1], sv = !r.to && blocked(st.workcenterId, String(r.from || '').slice(0, 10));
      need(!sv, 'The work center needs its service first: ' + (sv && sv.no) + '.');
    }
  }

  /* ---- stage 11: the piece register and the reads of an offline scanner ---- */
  const MARK_MOVES = { Inspect: ['Released', 'Hold', 'Scrapped'], Hold: ['Released', 'Scrapped'], Released: ['Cut', 'Joined', 'Dispatched', 'Hold', 'Scrapped'], Dispatched: ['Inspect'] };
  function stage11(prior, next, who, ctx) {
    const wm = byId(prior.marks), nm = byId(next.marks), codes = new Set();
    const kidsOf = id => (next.marks || []).filter(k => (k.parents || []).includes(id) && !wm.has(k.id));
    for (const m of next.marks || []) {
      need(!codes.has(m.mark), 'Mark ' + m.mark + ' is used twice.'); codes.add(m.mark);
      const w = wm.get(m.id), added = (m.log || []).slice((w?.log || []).length);
      if (w) need(same((m.log || []).slice(0, (w.log || []).length), w.log || []), 'The history of a piece does not change.');
      if (!w && ctx.boss) continue;                       // a restored backup
      for (const l of added) need(signedBy(l, who), 'The history of a piece is written by the person signed in.');
      if (!w) {
        need(m.status === 'Inspect' && m.key === who, 'A new piece starts in Inspect.');
        need((m.parents || []).every(id => { const p = nm.get(id); return p && wm.get(id)?.status === 'Released' && ['Cut', 'Joined'].includes(p.status) && p.sku === m.sku; }),
          'A piece is made only from passed pieces of the same item.');
        continue;
      }
      need(w.mark === m.mark && w.sku === m.sku && w.len === m.len && same(w.parents, m.parents), 'A registered piece keeps its mark, item and length.');
      if (w.status === m.status) { need(same(w.cut, m.cut), 'Invalid piece.'); continue; }
      need((MARK_MOVES[w.status] || []).includes(m.status) && added.length, 'Piece ' + m.mark + ' cannot go from ' + w.status + ' to ' + m.status + '.');
      if (m.status === 'Released') need(ctx.manager, 'A Manager passes a piece.');
      const kids = kidsOf(m.id);
      if (m.status === 'Cut') need(m.cut && kids.length >= 1 && kids.length <= 2 && kids.every(k => k.parents.length === 1) &&
        near(kids.reduce((n, k) => n + k.len, 0) + (+m.cut.loss || 0), m.len), 'A cut keeps every millimetre: part + loss + off-cut = the piece.');
      if (m.status === 'Joined') need(kids.length === 1 && kids[0].parents.length === 2 &&
        near(kids[0].len, kids[0].parents.reduce((n, id) => n + (nm.get(id)?.len || 0), 0)), 'A joined piece is as long as the two pieces.');
    }
    for (const w of prior.marks || []) need(nm.has(w.id) || ctx.boss, 'A piece is never deleted: scrap it.');
    const ws = byId(prior.scans), ns = byId(next.scans);
    for (const w of prior.scans || []) need(same(ns.get(w.id), w) || ctx.boss && !ns.has(w.id), 'Scanner reads do not change.');
    for (const x of next.scans || []) if (!ws.has(x.id)) {
      const m = nm.get(x.mark);
      need(x.id === 'r:' + x.read && m && (wm.get(m.id)?.status === 'Released' || ctx.boss && !wm.has(m.id)), 'A read is only of a passed piece.');
    }
  }

  function check(prior, next, who, ctx = {}) {
    if (!prior || !next) return;
    stage7(prior, next, String(who || ''), ctx);
    stage8(prior, next, String(who || ''), ctx);
    stage9(prior, next, String(who || ''), ctx);
    stage10(prior, next, String(who || ''), ctx);
    stage11(prior, next, String(who || ''), ctx);
  }
  root.AMBS_RULES = { check, stamp, twin, over, altBody, canon, refKey, flowTpl, runDone, FLOW };
})(typeof globalThis !== 'undefined' ? globalThis : window);
