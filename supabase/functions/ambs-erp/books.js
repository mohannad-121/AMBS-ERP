/* AMBS confirmed documents: customer invoices, credit notes and vendor bills. ONE file, kept identical in two places (copy it
   after every edit):
     supabase/functions/ambs-erp/books.js   the server: the rules that count
     public/assets/books.js                 the browser: the same amounts on every screen, and the same rules in the local copy
   When a document is confirmed its amounts are saved on it, in d.sums = {sub, vat, total} (a reverse-charge bill also has rcBase and
   rcVat). From then on every screen, PDF, report and the ledger show the saved amounts; they are never worked out again.
     amounts()  {sub, vat, total} of a document: the saved ones, or worked out while it is a draft
     freeze()   the one-time step: saves on every confirmed document exactly the amounts it shows today, and marks the confirmed
                orders whose VAT is 1 fil different under the new rounding (oldRound), so their total stays the same too
     guard()    what a save may do to confirmed documents; throws when it is not allowed
   The cost of stock movements is in costs.js; guard(), freeze() and pending() here take care of both. */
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
  function sealDemo(s) { each(s, (d, o, abroad) => { if (o.demo && confirmed(d) && !d.sums) d.sums = sumsOf(d, abroad); }); root.AMBS_COSTS.post(null, s); }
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
  /* Payments. A mistake or a bounced cheque is corrected by a reversal: one more row {reverses, amount: minus the payment, date, reason,
     note, at, by, user}. The payment itself is never changed. reverses holds the id of the payment (older ones without an id: its place). */
  const REASONS = ['Typing mistake', 'Bounced cheque', 'Other'];
  const payKey = (p, i) => p.id || '#' + i;
  const reversedBy = d => new Map((d.payments || []).filter(p => p?.reverses != null).map(p => [p.reverses, p]));
  const openPays = d => { const gone = reversedBy(d); return (d.payments || []).filter((p, i) => p.reverses == null && !gone.has(payKey(p, i))); };
  const waiting = d => openPays(d).filter(p => p.pending);             // not seen in the bank yet
  const paidFor = (d, r) => (d.payments || []).find((p, i) => payKey(p, i) === r.reverses);
  function paysSound(d) {
    const list = d.payments ?? [], seen = new Set();
    return Array.isArray(list) && list.every((p, i) => {
      if (!p || !Number.isFinite(p.amount) || typeof p.date !== 'string') return false;
      if (p.reverses == null) return p.amount > 0;
      const o = list.find((x, j) => j < i && payKey(x, j) === p.reverses), once = !seen.has(p.reverses); seen.add(p.reverses);
      return once && !!o && o.reverses == null && p.amount === -o.amount && p.method === o.method && p.date >= o.date && REASONS.includes(p.reason) &&
        (p.note == null || typeof p.note === 'string' && p.note.length <= 200) && !p.pending && !p.reconciledAt;
    }) && (!list.length || d.status === 'Posted' || d.status === 'Cancelled' && !openPays(d).length);
  }
  /* an invoice cannot be cancelled while a posted credit note of the order refunds pieces that only this invoice billed */
  function creditNeeds(o, id) {
    const at = l => l.ln ?? (o.lines || []).findIndex(x => x.sku === l.sku), n = new Map(), add = (l, q) => n.set(at(l), (n.get(at(l)) || 0) + q);
    for (const c of o.credits || []) if (confirmed(c) && c.status !== 'Cancelled') c.lines.forEach(l => add(l, l.qty));
    for (const i of o.invoices || []) if (i.status === 'Posted' && i.id !== id) i.lines.forEach(l => add(l, -l.qty));
    const mine = new Set(((o.invoices || []).find(i => i.id === id)?.lines || []).map(at));
    return [...n].some(([k, q]) => q > 1e-6 && mine.has(k));
  }
  const OPEN = ['payments', 'status', 'cancelledAt', 'cancelledBy'];         // everything else on a confirmed document is closed
  function payments(d, e, name, { money = false, who } = {}) {
    const was = d.payments || [], now = e.payments || [];
    must(now.length >= was.length, 'A recorded payment on ' + name + ' cannot be deleted.');
    was.forEach((p, i) => { const n = now[i];
      must(!p.pending || n?.pending || !reversedBy(e).has(payKey(p, i)), 'This payment on ' + name + ' is reversed, so it cannot be reconciled.');
      const reconciled = p.pending && !n?.pending && !!n?.reconciledAt && same(without(p, ['pending']), without(n, ['pending', 'reconciledAt', 'reconciledBy']));
      must(reconciled || same(p, n), 'A recorded payment on ' + name + ' cannot be changed or deleted.'); });
    if (now.length === was.length) return;
    must(e.status === 'Posted', 'A payment can only be added to a confirmed document.');
    const today = new Date(Date.now() + 14 * 3600e3).toISOString().slice(0, 10);          // the latest date anywhere in the world
    now.slice(was.length).forEach(p => {
      if (p?.reverses == null) return must(Number.isFinite(p?.amount) && p.amount > 0, 'Enter the amount paid.');
      must(money, 'Only the owner, an administrator or the Accounts role can reverse a payment.');
      const o = paidFor(d, p);
      must(o && o.reverses == null, 'The payment to reverse is not on ' + name + '.');
      must(!reversedBy(d).has(p.reverses), 'This payment on ' + name + ' is already reversed.');
      must(p.date >= o.date && p.date >= String(o.reconciledAt || '').slice(0, 10) && p.date <= today, 'The reversal date must be between the payment (or the day it was reconciled) and today.');
      must(REASONS.includes(p.reason), 'Choose the reason of the reversal.');
      must(p.by && (who == null || p.user === who), 'The reversal does not say who did it. Reload the page and try again.');
    });
    must(paysSound(e), 'The payments on ' + name + ' are not right. Reload the page and try again.');
    must(now.reduce((n, p) => n + p.amount, 0) <= amounts(e).total + 0.02, 'The payments on ' + name + ' are more than its total.');
  }
  /* Money outside invoices and bills: vendor advances and refunds, landed costs, manual journal entries. Saved is saved: a mistake is
     corrected by a reversal, one more row {reverses: id, date, reason, note, at, by, user}. An advance is taken back by a refund row and
     a refund by an advance row; a landed cost by minus the amount; a journal entry by the same lines with debit and credit exchanged. */
  const undone = (list, id) => (list || []).find(x => x?.reverses === id), swapped = lines => (lines || []).map(l => ({ account: l.account, debit: l.credit, credit: l.debit }));
  const MONEY = { advances: 'vendor advance', landed: 'landed cost', journals: 'journal entry' };
  const mirrors = { advances: (o, r) => r.amount === o.amount && r.type === (o.type === 'Refund' ? 'Advance' : 'Refund') && r.method === o.method,
    landed: (o, r) => r.amount === -o.amount && r.split === o.split && r.kind === o.kind && same(r.per, o.per), journals: (o, r) => same(swapped(o.lines), (r.lines || []).map(l => ({ account: l.account, debit: l.debit, credit: l.credit }))) };
  /* are the reversals in a list right? (part of the check of the whole workspace) */
  const reversalsSound = (kind, list) => { const seen = new Set(); return (list || []).every(r => { if (r.reverses == null) return true; const o = list.find(x => x.id === r.reverses), once = !seen.has(r.reverses); seen.add(r.reverses);
    return once && !!o && o !== r && o.reverses == null && mirrors[kind](o, r) && REASONS.includes(r.reason) && (r.note == null || typeof r.note === 'string' && r.note.length <= 200); }); };
  function fixed(kind, was, now, where, { boss, money, who }) {
    const word = MONEY[kind], today = new Date(Date.now() + 14 * 3600e3).toISOString().slice(0, 10), had = new Set((was || []).map(x => x.id)), sent = new Map((now || []).map(x => [x?.id, x]));
    for (const o of was || []) { const n = sent.get(o.id); if (!n && o.example) continue;                                        // practice records are removed whole
      must(n, 'The ' + word + ' ' + (o.no || where) + ' cannot be deleted. Reverse it.'); must(same(o, n), 'The ' + word + ' ' + (o.no || where) + ' cannot be changed. Reverse it and make a new one.'); }
    for (const r of now || []) { if (had.has(r?.id) || r?.reverses == null) continue;
      must(money, 'Only the owner, an administrator or the Accounts role can reverse a ' + word + '.');
      const o = (was || []).find(x => x.id === r.reverses); if (!o && boss) continue;                                        // a backup brings both
      must(o && o.reverses == null, 'The ' + word + ' to reverse does not exist.'); must(!undone(was, o.id), 'This ' + word + ' is already reversed.');
      must(r.date >= o.date && r.date <= today, 'The reversal date must be between the ' + word + ' and today.');
      must(r.by && (who == null || r.user === who), 'The reversal does not say who did it. Reload the page and try again.'); }
    must(reversalsSound(kind, now), 'The reversal of this ' + word + ' is not right. Reload the page and try again.');
  }
  function others(prior, next, who) {
    const now = new Map((next.purchases || []).map(p => [p.id, p])), old = new Map((prior.purchases || []).map(p => [p.id, p]));
    for (const p of old.values()) if (!now.has(p.id) && !p.example) must(!p.advances?.length && !p.landed?.length, p.no + ' has a ' + (p.advances?.length ? 'vendor advance' : 'landed cost') + ' and cannot be deleted.');
    for (const p of now.values()) for (const k of ['advances', 'landed']) { const o = old.get(p.id)?.[k]; if (o?.length || p[k]?.length) fixed(k, o, p[k], 'on ' + p.no, who); }
    fixed('journals', prior.journals, next.journals, '', who);
    // a closed job stays as it was; only an administrator opens it again. Names of companies and extra fields may still change
    const jobs = new Map((next.orders || []).map(o => [o.id, o])), free = ['x', 'closed', 'reopened', 'partnerId', 'customerSiteId', 'processorId', 'processorSiteId', 'salesId'];
    for (const o of prior.orders || []) { if (!o.closed) continue; const n = jobs.get(o.id);
      if (!n) { must(o.example === true, 'Job ' + o.no + ' is closed and cannot be deleted.'); continue; }
      must(n === o || same(n.closed, o.closed) || who.boss && !n.closed, 'Job ' + o.no + ' is closed. Only an administrator can open it again.');
      must(n === o || same(without(o, free), without(n, free)), 'Job ' + o.no + ' is closed and cannot be changed.'); }
  }
  /* prior: what is stored now, next: what somebody wants to save (boss: owner or administrator). Amounts that are missing on a
     document confirmed in this save are added, so an open page of the older website keeps working. */
  function guard(prior, next, { boss = false, money = boss, who } = {}) {
    if (!next) return;
    if (!prior) { freeze(next); return; }
    if (prior.settings?.amountsSaved && next.settings) next.settings.amountsSaved = prior.settings.amountsSaved;
    // "Clear data" (owner and administrators): everything goes at once
    if (boss && ['sales', 'purchases', 'events'].every(t => !(next[t] || []).length)) return;
    others(prior, next, { boss, money, who });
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
          if (cancel) { must(!openPays(d).length && !openPays(e).length, 'The ' + name + ' has a payment, so it cannot be cancelled. Reverse the payment first.');
            must(list !== 'invoices' || !creditNeeds(n, e.id), 'The ' + name + ' has a posted credit note, so it cannot be cancelled.'); }
          payments(d, e, name, { money, who }); }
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
        // a page of the older website shows and prints the older rounding: when that is 1 fil different it must be reloaded first
        must(e.sums || !d || same(right, sumsOf(e, table === 'purchases' && abroad(n), roundOld)), 'AMBS was updated and the VAT of the ' + name + ' is now rounded correctly (1 fil different). Reload the page, then confirm it again.');
        if (!e.sums) e.sums = before;
        must(same(e.sums, right) || same(e.sums, before), 'The saved amounts of the ' + name + ' are not right. Reload the page and confirm it again.');
        if (!d) must(paysSound(e) && (e.payments || []).reduce((n, p) => n + p.amount, 0) <= amounts(e).total + 0.02, 'The payments on ' + name + ' are not right.');
      }
    }
  }
  const COSTS = () => root.AMBS_COSTS;
  const all = { pending: s => pending(s) + COSTS().pending(s), freeze: s => { const n = freeze(s); return s ? n + COSTS().fill(s) : n; },
    guard: (prior, next, who) => { guard(prior, next, who); if (prior) COSTS().post(prior, next, who); else if (next) COSTS().fill(next); } };
  root.AMBS_BOOKS = { RATE, TABLES, round2, roundOld, orderRound, linesSum, sealDemo, differences, confirmed, work, amounts, reverse, sumsOf, seal, each, sound, ...all,
    REASONS, payKey, reversedBy, openPays, waiting, paidFor, paysSound, creditNeeds, undone, swapped, reversalsSound };
})(typeof globalThis !== 'undefined' ? globalThis : this);
