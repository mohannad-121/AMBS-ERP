/* AMBS confirmed documents: customer invoices, credit notes and vendor bills. ONE file, kept identical in two places (copy it
   after every edit):
     supabase/functions/ambs-erp/books.js   the server: the rules that count
     public/assets/books.js                 the browser: the same amounts on every screen, and the same rules in the local copy
   When a document is confirmed its amounts are saved on it, in d.sums = {sub, vat, total} (a reverse-charge bill also has rcBase and
   rcVat). From then on every screen, PDF, report and the ledger show the saved amounts; they are never worked out again.
     amounts()  {sub, vat, total} of a document: the saved ones, or worked out while it is a draft
     freeze()   the one-time step: saves on every confirmed document exactly the amounts it shows today, and marks the confirmed
                orders whose VAT is 1 fil different under the new rounding (oldRound), so their total stays the same too
     guard()    what a save may do to confirmed documents; throws when it is not allowed */
(function (root) {
  const RATE = 5, TABLES = [['sales', 'invoices', 'invoice'], ['sales', 'credits', 'credit note'], ['purchases', 'bills', 'vendor bill']];
  const must = (ok, message) => { if (!ok) throw new Error(message); };
  /* the one rounding rule for money: half a fil always goes up (171.50 at 5% = 8.575 = 8.58). toFixed(4) takes away the tiny error a
     computer makes with decimals: it keeps 857.5 as 857.49999999999989 */
  function round2(x) { x = +x || 0; const n = Math.round(Number((Math.abs(x) * 100).toFixed(4))) / 100; return x < 0 && n ? -n : n; }
  /* the rule until Dec 2026, which sometimes lost that half fil. Only for what was confirmed before the amounts were saved. */
  const roundOld = x => Math.round((+x || 0) * 100) / 100;
  /* everything that is not a draft was confirmed once (a cancelled invoice too) */
  const confirmed = d => !!d && d.status !== 'Draft';
  function work(d, round = round2) {
    const sub = round((d.lines || []).reduce((n, l) => n + l.qty * l.price, 0)), vat = round(sub * (d.vat || 0) / 100);
    return { sub, vat, total: round(sub + vat) };
  }
  const ruleOf = d => confirmed(d) ? roundOld : round2;            // confirmed and not saved yet: what it always showed
  const amounts = d => d.sums || work(d, ruleOf(d));
  /* reverse-charge VAT of a vendor bill: {base, vat}, or null. imported: the vendor is marked as import (older bills have no rc) */
  function reverse(d, imported, round = ruleOf(d)) {
    if (d.sums) return d.sums.rcVat == null ? null : { base: d.sums.rcBase, vat: d.sums.rcVat };
    if (!(d.rc != null ? d.rc === true : !d.vat && imported)) return null;
    const base = d.rcBase != null ? d.rcBase : work(d, round).sub;
    return { base, vat: round(base * RATE / 100) };
  }
  function sumsOf(d, imported, round = round2) {
    const rc = reverse({ ...d, sums: undefined }, imported, round);
    return { ...work(d, round), ...(rc ? { rcBase: rc.base, rcVat: rc.vat } : {}) };
  }
  const imports = s => { const m = new Map((s.partners || []).map(p => [p.id, p.import === true])); return o => !!m.get(o.partnerId); };
  /* saves the amounts on a document that is being confirmed */
  function seal(s, o, d) { d.sums = sumsOf(d, (s.purchases || []).some(p => p.id === o.id) && imports(s)(o)); return d; }
  function each(s, visit) {
    const abroad = imports(s);
    for (const [table, list, word] of TABLES) for (const o of s[table] || []) for (const d of o[list] || []) visit(d, o, table === 'purchases' && abroad(o), word);
  }
  /* sales orders and purchases: they keep no saved amounts, only the mark oldRound */
  const linesSum = o => (o.lines || []).reduce((n, l) => n + l.qty * (+l.price || 0), 0);
  const orderRound = o => o.oldRound && o.status !== 'Draft' ? roundOld : round2;
  const pending = s => { let n = s?.settings && !s.settings.amountsSaved ? 1 : 0; if (s) each(s, d => { if (confirmed(d) && !d.sums) n++; }); return n; };
  function freeze(s) {
    if (!s) return 0;                                             // a new, empty workspace
    let n = 0; each(s, (d, o, abroad) => { if (confirmed(d) && !d.sums) { d.sums = sumsOf(d, abroad, roundOld); n++; } });
    if (s.settings && !s.settings.amountsSaved) { n++; s.settings.amountsSaved = new Date().toISOString();
      for (const o of [...s.sales || [], ...s.purchases || []]) { const x = linesSum(o);
        if (o.status !== 'Draft' && (roundOld(x) !== round2(x) || roundOld(roundOld(x) * RATE / 100) !== round2(round2(x) * RATE / 100) || roundOld(x * RATE / 100) !== round2(x * RATE / 100))) o.oldRound = true; } }
    return n;
  }
  /* new practice records that are made already confirmed (demo data) */
  function sealDemo(s) { each(s, (d, o, abroad) => { if (o.demo && confirmed(d) && !d.sums) d.sums = sumsOf(d, abroad); }); }
  /* for the accountant: confirmed documents whose saved VAT is not what the correct rounding gives */
  function differences(s) {
    const out = [];
    each(s, (d, o, abroad, word) => { if (!confirmed(d) || d.status === 'Cancelled') return;
      const rc = reverse(d, abroad), right = sumsOf({ ...d, status: 'Draft' }, abroad), saved = rc ? rc.vat : amounts(d).vat, vat = rc ? right.rcVat ?? 0 : right.vat;
      if (Math.abs(saved - vat) >= 0.005) out.push({ word, date: d.date, no: d.no, partnerId: o.partnerId, sub: rc ? rc.base : amounts(d).sub, saved, vat, diff: round2(vat - saved) }); });
    return out.sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.no).localeCompare(String(b.no)));
  }
  /* are the saved amounts of a document sound? (part of the check of the whole workspace) */
  function sound(d) {
    if (d.sums == null) return true;
    const x = d.sums, w = work(d), ok = v => Number.isFinite(v) && v >= 0;
    return confirmed(d) && typeof x === 'object' && ok(x.sub) && ok(x.vat) && ok(x.total) && Math.abs(x.sub + x.vat - x.total) < 0.005 &&
      Math.abs(x.sub - w.sub) < 0.02 && Math.abs(x.vat - w.vat) < 0.02 && (x.rcVat == null ? x.rcBase == null : ok(x.rcVat) && ok(x.rcBase));
  }

  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
    return JSON.stringify(v ?? null);
  }
  const same = (a, b) => a === b || canon(a) === canon(b);
  const without = (o, keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
  const OPEN = ['payments', 'status', 'cancelledAt', 'cancelledBy'];         // everything else on a confirmed document is closed
  function payments(d, e, name) {
    const was = d.payments || [], now = e.payments || [];
    must(now.length >= was.length, 'A recorded payment on ' + name + ' cannot be deleted.');
    was.forEach((p, i) => { const n = now[i];
      const reconciled = p.pending && !n?.pending && !!n?.reconciledAt && same(without(p, ['pending']), without(n, ['pending', 'reconciledAt', 'reconciledBy']));
      must(reconciled || same(p, n), 'A recorded payment on ' + name + ' cannot be changed or deleted.'); });
    if (now.length === was.length) return;
    must(e.status === 'Posted', 'A payment can only be added to a confirmed document.');
    must(now.slice(was.length).every(p => Number.isFinite(p?.amount) && p.amount > 0), 'Enter the amount paid.');
    must(now.reduce((n, p) => n + p.amount, 0) <= amounts(e).total + 0.02, 'The payments on ' + name + ' are more than its total.');
  }
  /* prior: what is stored now, next: what somebody wants to save (boss: owner or administrator). Amounts that are missing on a
     document confirmed in this save are added, so an open page of the older website keeps working. */
  function guard(prior, next, { boss = false } = {}) {
    if (!next) return;
    if (!prior) { freeze(next); return; }
    if (prior.settings?.amountsSaved && next.settings) next.settings.amountsSaved = prior.settings.amountsSaved;
    // "Clear data" (owner and administrators): everything goes at once
    if (boss && ['sales', 'purchases', 'events'].every(t => !(next[t] || []).length)) return;
    const abroad = imports(next);
    for (const table of ['sales', 'purchases']) {
      const lists = TABLES.filter(t => t[0] === table), old = new Map((prior[table] || []).map(o => [o.id, o])), now = new Map((next[table] || []).map(o => [o.id, o]));
      for (const o of old.values()) {
        const n = now.get(o.id), locked = lists.find(([, list]) => (o[list] || []).some(confirmed));
        if (n === o) continue;
        // practice records (worked example, Guide, demo data) are removed as a whole
        if (!n) { must(!locked || o.example === true, o.no + ' has a confirmed ' + locked?.[2] + ' and cannot be deleted.'); continue; }
        // the mark belongs to the order as it was: with other prices, or as a draft again, the new rounding counts
        if (o.oldRound && n.status !== 'Draft' && linesSum(o) === linesSum(n)) n.oldRound = true; else delete n.oldRound;
        must(o.example === true || !n.example, o.no + ' is a real record and cannot be marked as an example.');
        if (locked) must(n.partnerId === o.partnerId && n.no === o.no, o.no + ' has a confirmed ' + locked[2] + ': its number and company cannot be changed.');
        for (const [, list, word] of lists) for (const d of o[list] || []) { if (!confirmed(d)) continue;
          const e = (n[list] || []).find(x => x?.id === d.id), name = word + ' ' + (d.no || '');
          must(e, 'The confirmed ' + name + ' cannot be deleted.');
          if (d.sums && !e.sums) e.sums = structuredClone(d.sums);     // an open page of the older website does not know them
          must(same(without(d, OPEN), without(e, OPEN)), 'The confirmed ' + name + ' cannot be changed. Cancel it or make a credit note.');
          const cancel = d.status === 'Posted' && e.status === 'Cancelled' && list !== 'credits';
          must(cancel || d.status === e.status && d.cancelledAt === e.cancelledAt && d.cancelledBy === e.cancelledBy, 'The status of the confirmed ' + name + ' cannot be changed.');
          if (cancel) must(!(d.payments || []).length && !(e.payments || []).length, 'The ' + name + ' has a payment, so it cannot be cancelled.');
          payments(d, e, name); }
      }
      for (const n of now.values()) for (const [, list, word] of lists) for (const e of n[list] || []) {
        const d = (old.get(n.id)?.[list] || []).find(x => x.id === e?.id);
        if (!confirmed(e) || confirmed(d)) continue;
        const name = word + ' ' + (e.no || ''), right = sumsOf(e, table === 'purchases' && abroad(n));
        if (d) {
          must(e.status === 'Posted' && !(e.payments || []).length, 'Confirm the ' + name + ' first.');
          must(right.total > 0 || list === 'credits', 'The ' + name + ' needs a line with a price.');
        } else must(boss, 'The ' + name + ' was never a draft. Only an administrator can bring in confirmed documents.');   // backup import, worked example
        const before = d ? right : sumsOf(e, table === 'purchases' && abroad(n), roundOld);                     // a document from a backup keeps its amounts
        if (!e.sums) e.sums = before;
        must(same(e.sums, right) || same(e.sums, before), 'The saved amounts of the ' + name + ' are not right. Reload the page and confirm it again.');
        if (!d) payments({}, e, name);
      }
    }
  }
  root.AMBS_BOOKS = { RATE, TABLES, round2, roundOld, orderRound, linesSum, sealDemo, differences, confirmed, work, amounts, reverse, sumsOf, seal, each, pending, freeze, sound, guard };
})(typeof globalThis !== 'undefined' ? globalThis : this);
