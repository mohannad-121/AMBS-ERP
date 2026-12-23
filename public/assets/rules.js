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

  function check(prior, next, who, ctx = {}) {
    if (!prior || !next) return;
    stage7(prior, next, String(who || ''), ctx);
  }
  root.AMBS_RULES = { check, twin, over, altBody, canon, refKey };
})(typeof globalThis !== 'undefined' ? globalThis : window);
