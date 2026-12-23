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

  function check(prior, next, who, ctx = {}) {
    if (!prior || !next) return;
    stage7(prior, next, String(who || ''), ctx);
    stage8(prior, next, String(who || ''), ctx);
  }
  root.AMBS_RULES = { check, twin, over, altBody, canon, refKey };
})(typeof globalThis !== 'undefined' ? globalThis : window);
