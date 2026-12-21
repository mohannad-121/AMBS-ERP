/* AMBS demo data for the whole system. ONE file, kept identical in two places (copy it after every edit):
     supabase/functions/ambs-erp/demo.js   the server: the sales action "demo" adds and removes it for everybody
     public/assets/demo.js                 the browser: the same for the local copy
   fill()   four months of practice work next to the real data: its own store, items, BOMs, vendors, drivers and employees, then
            purchases, production, sales orders, deliveries, invoices, payments and accounting entries that agree with each other
   clear()  takes it out again, with everything people made on top of it while practising
   Every row is marked demo + example, every code starts with DEMO and every company ends in (Demo). It has its own items and its own
   store, so real stock never changes. Invoice and bill numbers start at 90001: real documents keep their own series.
   Phones are in the unused 000 range and emails end in .example, so nobody real can be called or written to. */
(function (root) {
  const DAY = 86400000, TAG = { demo: true, example: true }, BY = 'Demo';
  const newId = () => (root.crypto?.randomUUID ? root.crypto.randomUUID() : 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
  const r2 = root.AMBS_BOOKS.round2, r4 = n => Math.round(n * 10000) / 10000;

  const VENDORS = [['Gulf Tube & Steel', 'Industrial Area 6, Sharjah'], ['Ningbo Net Works', 'Ningbo, China', { import: true, leadTime: 35 }], ['Emirates Fixing Supplies', 'Deira, Dubai'], ['Bright Coat Finishing', 'Al Quoz, Dubai', { details: 'Subcontractor: powder coating' }],
    ['Desert Timber & Boards', 'Ras Al Khor, Dubai'], ['Paint House Trading', 'Al Quoz, Dubai'], ['Quick Haul Transport', 'Jebel Ali, Dubai', { details: 'Transporter' }]];
  /* code, name, category, unit, price per unit, vendor */
  const MATERIALS = [['RM-01', 'Steel tube 48.3 x 3.2 mm', 'Steel', 'M', 14, 0], ['RM-02', 'Steel plate 6 mm', 'Steel', 'KG', 4.2, 0], ['RM-03', 'Flat bar 40 x 5 mm', 'Steel', 'M', 6.5, 0], ['RM-04', 'Welding wire 1.0 mm', 'Consumables', 'KG', 9, 2], ['RM-05', 'Powder paint, safety yellow', 'Coatings', 'KG', 18, 5]];
  /* code, name, category, cost or BOM, sales price, vendor */
  const PARTS = [
    ['P-01', 'Safety net 3.1 x 4 m, red', 'Safety nets', 92, 165, 1], ['P-02', 'Safety net 3.1 x 4 m, blue', 'Safety nets', 92, 165, 1], ['P-03', 'Debris net 2 x 50 m, green', 'Safety nets', 118, 210, 1],
    ['P-04', 'Shackle 10 mm, galvanised', 'Fixings', 2.4, 5, 2], ['P-05', 'Anchor bolt M12 x 100', 'Fixings', 1.8, 4, 2], ['P-06', 'Karabiner 12 mm', 'Fixings', 3.1, 7, 2], ['P-07', 'Scaffold board 3.9 m', 'Scaffolding', 46, 78, 4],
    ['P-08', 'Edge post 1.2 m', 'Edge protection', { lines: [['RM-01', 1.3], ['RM-02', 1.4], ['RM-04', 0.05], ['RM-05', 0.15]], ops: [[0, 'Cut and weld', 9], [1, 'Paint', 4]] }, 74],
    ['P-09', 'Handrail tube 2 m', 'Edge protection', { lines: [['RM-01', 2], ['RM-05', 0.12]], ops: [[0, 'Cut and weld', 3], [1, 'Paint', 3]] }, 58],
    ['P-10', 'Net bracket, slab edge', 'Safety nets', { lines: [['RM-03', 0.9], ['RM-02', 0.8], ['RM-04', 0.03]], ops: [[0, 'Cut and weld', 7]] }, 42],
    ['P-11', 'Net bracket, powder coated', 'Safety nets', { lines: [['P-10', 1]], sub: 3, subPrice: 6 }, 54]];
  const KITS = [['K-01', 'Edge Protection Kit (10 m)', 'Edge protection', 1190, [['P-08', 6], ['P-09', 10], ['P-05', 12]]], ['K-02', 'Safety Net Bay 3 x 4 m', 'Safety nets', 460, [['P-01', 1], ['P-11', 4], ['P-04', 8], ['P-05', 8]]], ['K-03', 'Roof Edge Set', 'Edge protection', 890, [['P-02', 2], ['P-08', 4], ['P-09', 4], ['P-06', 8]]]];
  const DRIVERS = [['Imran K.', 'Dubai K 00041', '3 TON'], ['Joseph M.', 'Dubai F 00052', '5 TON'], ['Bilal A.', 'Sharjah 1 00063', '7 TON'], ['Suresh P.', 'Dubai M 00074', '12 M TRAILER', true], ['Waleed S.', 'Dubai K 00085', '3 TON']];
  const EMPLOYEES = [['Rania H.', 'Accounts', 'Accountant'], ['Tariq N.', 'Store', 'Store keeper'], ['Biju V.', 'Store', 'Store assistant'], ['Kamal R.', 'Production', 'Workshop foreman'], ['Anil S.', 'Production', 'Welder'], ['Farhan Q.', 'Production', 'Painter'], ['Lina D.', 'Purchase', 'Purchase officer'], ['Omar Z.', 'Transport', 'Transport coordinator'], ['Hadi M.', 'Site / installation', 'Site supervisor'], ['Sara J.', 'Management', 'Operations manager']];
  const OFFICE = [['Coral Bay Developments', 'Dubai Creek', 25.2000, 55.3400], ['Blue Dome Projects', 'Dubai Silicon Oasis', 25.1210, 55.3780], ['Stonebridge Interiors', 'Al Quoz', 25.1390, 55.2300], ['Red Sand Contracting', 'Dubai Industrial City', 24.8440, 55.0800]];
  const MORE = [
    [['Pearl Dunes Contracting', 'Dubai Hills', 25.1030, 55.2440], ['Lighthouse Builders', 'Palm Jumeirah', 25.1120, 55.1390], ['Cedar Line Construction', 'Arjan', 25.0600, 55.2420], ['Blue Anchor Marine Works', 'Dubai Maritime City', 25.2680, 55.2670], ['Northgate Facades', 'JVC', 25.0590, 55.2090]],
    [['Amber Field Contracting', 'Dubai Sports City', 25.0390, 55.2200], ['Kite Tower Builders', 'Downtown Dubai', 25.1950, 55.2780], ['White Oryx Engineering', 'Al Furjan', 25.0250, 55.1480], ['Harbour Stone Projects', 'Deira', 25.2710, 55.3200], ['Clear Span Structures', 'Dubai Investment Park', 25.0050, 55.1530]]];
  const LEADS = [
    [['Sky Garden Developers', 'High', 'Ongoing', 150000, 'Referral'], ['Delta Bridge Works', 'Med', 'Initial', 32000, 'Visit'], ['Maple Court Builders', 'Low', 'Lost', 12000, 'Phone call'], ['Rock Point Contracting', 'High', 'Won', 64000, 'Visit'], ['Quartz Hill Interiors', 'Med', 'Ongoing', 41000, 'Website']],
    [['Gold Line Contracting', 'High', 'Ongoing', 98000, 'Exhibition'], ['East Wind Projects', 'Med', 'Initial', 27000, 'Phone call'], ['Copper Gate Builders', 'Low', 'Lost', 9000, 'Website'], ['Sand Bridge Engineering', 'High', 'Won', 72000, 'Referral'], ['Olive Tree Construction', 'Med', 'Ongoing', 36000, 'Visit']]];

  /* the people of a demo customer (fictional). The same names come back at other companies on purpose: two people with one name
     are two records, and each quotation keeps its own one. */
  const MEN = [['Omar Haddad', 'Procurement Manager'], ['Rahul Mehta', 'Site Engineer'], ['Sara Nasser', 'Purchasing Officer'], ['Daniel Brooks', 'Project Manager'], ['Aisha Karim', 'QS Engineer'], ['Peter Novak', 'Store Keeper']];
  /* people = the salesmen (emails); stamp = now (ISO); today = the UAE date */
  function fill(s, people, stamp, today) {
    for (const t of ['partners', 'locations', 'materials', 'parts', 'products', 'recipes', 'workcenters', 'orders', 'purchases', 'jobs', 'events', 'sales', 'drivers', 'trips', 'transfers', 'employees', 'journals', 'leads', 'visits']) s[t] = [...(s[t] || [])];
    let seed = 20261215; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)], whole = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const t0 = Date.parse(today + 'T00:00:00Z'), last = Date.parse(stamp), on = n => new Date(t0 + n * DAY).toISOString().slice(0, 10);
    const at = (n, h = 8, m = 0) => new Date(Math.min(t0 + n * DAY + h * 3600000 + m * 60000, last)).toISOString();
    let np = 0; const phone = () => '+971 50 000 ' + String(2000 + ++np);
    const num = {}, no = (k, w = 3) => 'DEMO-' + k + '-' + String(num[k] = (num[k] || 0) + 1).padStart(w, '0');
    const serial = {}, series = (pre, date) => { const k = pre + '/' + date.slice(0, 4) + '/'; return k + (90000 + (serial[k] = (serial[k] || 0) + 1)); };
    const moves = [], move = (type, when, lines, note, more = {}) => { const e = { ...TAG, id: newId(), type, lines, note, at: when, by: BY, ...more }; moves.push(e); return e; };
    const mapUrl = (lat, lng) => 'https://maps.google.com/?q=' + lat + ',' + lng;
    const place = (name, address, lat, lng, more) => { const l = { ...TAG, id: newId(), name, address, city: 'Dubai', url: mapUrl(lat, lng), lat, lng, notes: '', stock: false, active: true, delivery: false, at: at(-125), ...more }; s.locations.push(l); return l; };

    /* the store, the vendors, the items and their BOMs */
    const store = place('DEMO Main Store', 'Dubai Investment Park 2, Dubai', 24.9857, 55.1740, { stock: true }), yard = place('DEMO Yard', 'Jebel Ali, Dubai', 24.9900, 55.1000, { stock: true });
    const vendors = VENDORS.map(([name, address, more], i) => { const v = { ...TAG, id: newId(), isCompany: true, isSupplier: true, supplierCode: 'DEMO-V' + String(i + 1).padStart(2, '0'), name: name + ' (Demo)', phone: phone(), email: 'sales@' + name.split(' ')[0].toLowerCase() + '-demo.example', address, mapUrl: '', active: true, supplies: [], at: at(-125), ...more }; s.partners.push(v); return v; });
    // a vendor has its own people too
    s.partners.push({ ...TAG, id: newId(), parentId: vendors[0].id, type: 'contact', name: 'Faisal Rahman', job: 'Sales Executive', phone: phone(), email: 'faisal@gulf-demo.example', active: true, at: at(-125) });
    const coat = place('Bright Coat workshop', 'Al Quoz, Dubai', 25.1300, 55.2280, { stock: true, ownerType: 'suppliers', partnerId: vendors[3].id });
    const by = new Map(), info = new Map();   // code → item, id → {cost, vendor, BOM lines or set contents}
    const supply = (v, sku, price) => vendors[v].supplies.push({ sku, price });
    for (const [code, name, category, unit, price, v] of MATERIALS) { const m = { ...TAG, id: newId(), code: 'DEMO-' + code, name, category, unit, dimensions: '', rateKg: unit === 'KG' ? price : 0, ratePc: unit === 'KG' ? 0 : price, bundle: 0, stockLen: 0, active: true, notes: '', reorderMin: 50, reorderMax: 200, at: at(-124) };
      s.materials.push(m); by.set(code, m); info.set(m.id, { cost: price, v }); supply(v, m.id, price); }
    const shops = [['DEMO Cutting & welding', 45], ['DEMO Painting', 35]].map(([name, rate]) => { const w = { ...TAG, id: newId(), name, rate, at: at(-124) }; s.workcenters.push(w); return w; });
    for (const [code, name, category, make, price, v] of PARTS) {
      const bom = typeof make === 'object' ? make : null, p = { ...TAG, id: newId(), code: 'DEMO-' + code, name, category, unit: 'PCS', source: bom ? 'Manufactured' : 'Purchased', dimensions: '', active: true, notes: '', salesPrice: price, ...(bom ? {} : { cost: make, reorderMin: 40, reorderMax: 300 }), at: at(-124) };
      s.parts.push(p); by.set(code, p); info.set(p.id, { cost: bom ? 0 : make, v });
      if (!bom) { supply(v, p.id, make); continue; }
      const lines = bom.lines.map(([c, q]) => ({ sku: by.get(c).id, unit: by.get(c).unit, formula: String(q), wastage: 0, notes: '', base: q, gross: q })), ops = (bom.ops || []).map(([w, n, minutes]) => ({ id: newId(), name: n, workcenterId: shops[w].id, minutes }));
      s.recipes.push({ ...TAG, id: p.id, kind: 'part', approved: true, lines, ...(ops.length ? { ops } : {}), ...(bom.sub ? { subcontractorId: vendors[bom.sub].id, subPrice: bom.subPrice } : {}), at: at(-123) });
      Object.assign(info.get(p.id), { lines, ops, sub: bom.sub });
    }
    for (const [code, name, category, price, lines] of KITS) { const p = { ...TAG, id: newId(), code: 'DEMO-' + code, name, category, unit: 'SET', orderQty: 1, active: true, notes: '', salesPrice: price, at: at(-123) };
      s.products.push(p); by.set(code, p); s.recipes.push({ ...TAG, id: p.id, kind: 'product', approved: true, lines: lines.map(([c, count]) => ({ partId: by.get(c).id, count })), at: at(-123) });
      info.set(p.id, { kit: lines.map(([c, count]) => [by.get(c).id, count]) }); }
    const nameOf = id => [...by.values()].find(x => x.id === id)?.name || '';

    /* people: drivers, employees, customers of the office and of every salesman */
    const drivers = DRIVERS.map(([name, plateNo, vehicleCat, hired], i) => { const d = { ...TAG, id: newId(), code: 'DEMO-D' + (i + 1), name: name + ' (Demo)', phone: phone(), whatsapp: '', docs: {}, notes: '', active: true, hasPapers: true, plateNo, vehicleCat, ...(hired ? { transporterId: vendors[6].id } : {}), at: at(-122) }; s.drivers.push(d); return d; });
    EMPLOYEES.forEach(([name, department, job], i) => s.employees.push({ ...TAG, id: newId(), name: name + ' (Demo)', department, job, phone: phone(), joined: on(-900 + 70 * i), active: true, at: at(-122), by: BY }));
    let nc = 0;
    const customer = ([name, area, lat, lng], owner, i) => { const w = name.toLowerCase().split(' '), c = { ...TAG, id: newId(), name: name + ' (Demo)', isCompany: true, isCustomer: true, customerCode: 'DEMO-N' + String(++nc).padStart(2, '0'), phone: phone(), email: 'info@' + w[0] + '-' + w[1] + '.example', active: true, address: area + ', Dubai', mapUrl: mapUrl(lat, lng), priority: ['High', 'Med', 'High', 'Low'][i % 4], interests: [['Safety nets'], ['Edge protection', 'Safety nets'], ['Scaffolding']][i % 3],
      ...(owner ? { owner, ownedAt: at(-118), addedAt: at(-118), log: [{ at: at(-70 + 3 * i, 9), by: owner, text: 'Visited the site. They need edge protection for two more floors.' }, { at: at(-3 - i, 10), by: owner, text: 'Called about the next delivery. Happy with the last one.' }], next: on(i - 1), nextWhat: ['Call about the new tower', 'Send the new price', 'Visit the site'][i % 3] } : {}), at: at(-118) };
      // two or three people, and every second company an invoice address and a delivery address
      const man = k => { const [n, job] = MEN[(2 * nc + k) % MEN.length]; return { ...TAG, id: newId(), parentId: c.id, type: 'contact', name: n, job, phone: phone(), email: n.split(' ')[0].toLowerCase() + '@' + w[0] + '-' + w[1] + '.example', active: true, addedAt: at(-118), at: at(-118) }; };
      const men = [man(0), man(1), ...(i % 3 ? [] : [man(2)])], adr = nc % 2 ? [{ ...TAG, id: newId(), parentId: c.id, type: 'invoice', name: 'Accounts', street: 'PO Box ' + (4100 + nc), city: 'Dubai', state: 'Dubai', country: 'United Arab Emirates', email: 'accounts@' + w[0] + '-' + w[1] + '.example', active: true, at: at(-118) },
        { ...TAG, id: newId(), parentId: c.id, type: 'delivery', name: 'Site store', street: area + ', gate 3', city: 'Dubai', state: 'Dubai', country: 'United Arab Emirates', active: true, at: at(-118) }] : [];
      s.partners.push(c, ...men, ...adr);
      const sites = [['Tower A', 0], ['Phase 2', 0.012]].map(([n, shift], k) => place(name.split(' ').slice(0, 2).join(' ') + ' ' + n, area + ', Dubai', r4(lat + shift), r4(lng - shift), { ownerType: 'customers', partnerId: c.id, project: true, delivery: true, contactPartnerId: men[k ? 0 : 1].id, ...(k ? {} : { consultant: 'Arc Studio' }), addedAt: at(-117), at: at(-117) }));
      return { c, sites, owner, men, adr }; };
    const buyers = OFFICE.map((x, i) => customer(x, '', i));
    // one company that we sell to and also buy from
    Object.assign(buyers[0].c, { isSupplier: true, supplierCode: 'DEMO-V' + String(VENDORS.length + 1).padStart(2, '0') });
    people.forEach((who, k) => buyers.push(...MORE[k % MORE.length].map((x, i) => customer(k < MORE.length ? x : [x[0] + ' ' + (k + 1), ...x.slice(1)], who, i))));

    /* every sales order and dispatch job takes its goods in one of six periods of 20 days; purchasing and production run before it */
    const need = Array.from({ length: 6 }, () => new Map()), bump = (m, k, q) => m.set(k, r4((m.get(k) || 0) + q));
    const goods = (sku, q) => info.get(sku).kit ? info.get(sku).kit.map(([id, n]) => ({ sku: id, qty: n * q, kit: sku })) : [{ sku, qty: q }];
    const start = w => -118 + 20 * w, catalogue = [...KITS, ...KITS, ...PARTS.map(p => [p[0], p[1], p[2], p[4]])];
    const orderLines = () => { const seen = new Set(), out = []; for (let i = 0, n = whole(1, 3); i < n; i++) { const c = pick(catalogue); if (seen.has(c[0])) continue; seen.add(c[0]); out.push({ sku: by.get(c[0]).id, qty: c[0][0] === 'K' ? whole(3, 16) : 10 * whole(2, 14), price: r2(c[3] * pick([0.94, 0.97, 1, 1, 1.03])), delivered: 0 }); } return out; };
    const total = lines => r2(lines.reduce((n, l) => n + l.qty * l.price, 0)), withVat = v => r2(v + r2(v * 0.05));
    const sale = (b, d, status, w, more = {}) => {
      const lines = orderLines(), po = 'LPO-' + whole(1200, 9800), who = b.owner || BY, won = !['Draft', 'Cancelled'].includes(status);
      const sent = { kind: 'sent', rev: 0, channel: 'email', to: b.c.email, total: withVat(total(lines)), lines: lines.map(({ sku, qty, price }) => ({ sku, qty, price })), at: at(d - 3, 12), by: who };
      const o = { ...TAG, id: newId(), no: no('SO'), partnerId: b.c.id, contactPartnerId: pick(b.men).id, ...(b.adr[0] ? { invoicePartnerId: b.adr[0].id } : {}), siteId: pick(b.sites).id, reference: won ? po : '', ...(won ? { referenceDate: on(d) } : {}), date: on(d), due: on(d + 10), notes: '', location: store.id, lines, status,
        talks: [{ kind: 'request', via: pick(['Email', 'Phone', 'WhatsApp']), at: at(d - 5, 9), by: who }, sent, ...(won ? [{ kind: 'accepted', po, at: at(d, 9), by: who }] : [])], ...(b.owner ? { owner: b.owner } : {}), expMonth: on(d + 12).slice(0, 7), at: at(d, 9), touchedAt: at(d, 9), ...more };
      if (w >= 0) for (const l of lines) for (const g of goods(l.sku, l.qty)) bump(need[w], g.sku, g.qty);
      s.sales.push(o); return o; };
    const jobs = [], runs = [];
    for (let w = 0; w < 6; w++) for (let i = 0, n = 8 + w; i < n; i++) { const b = buyers[(i + 3 * w) % buyers.length], d = start(w) + 4 + Math.floor(i * 13 / n); runs.push({ b, w, d, o: sale(b, d, 'Confirmed', w), part: w === 5 && i % 6 === 2 }); }
    for (let i = 0; i < 4; i++) { const b = buyers[(i + 1) % buyers.length], kit = KITS[i % 3], qty = 3 + i, d = [-52, -31, -2, -1][i], w = [3, 4, 5, 5][i], site = b.sites[0];
      const j = { ...TAG, id: newId(), no: no('DSP'), productId: by.get(kit[0]).id, qty, parts: kit[4].map(([c, n]) => ({ partId: by.get(c).id, sku: by.get(c).id, variantId: '', standard: n * qty, qty: n * qty })), name: 'DEMO dispatch ' + (i + 1), partnerId: b.c.id, destination: site.id, location: store.id, finished: false, trackAtDestination: false, destinationSnapshot: { name: site.name, address: site.address, city: site.city, lat: site.lat, lng: site.lng, url: site.url }, delivered: 0, status: 'Open', at: at(d, 9) };
      for (const p of j.parts) bump(need[w], p.sku, p.qty); s.jobs.push(j); jobs.push([j, d, i < 2]); }

    /* purchasing and production of each period, for exactly what it needs and a little more */
    const makes = PARTS.map(p => by.get(p[0])).filter(p => info.get(p.id).lines).reverse();   // a part made from another made part comes first
    for (let w = 0; w < 6; w++) {
      const d0 = start(w), want = need[w];
      for (const p of makes) { const q = Math.ceil((want.get(p.id) || 0) * 1.1 / 5) * 5; if (!q) continue; const x = info.get(p.id), id = newId();
        for (const l of x.lines) bump(want, l.sku, r4(l.gross * q));
        const source = x.lines.map(l => ({ ...l, partId: p.id, partSku: p.id, qty: r4(l.gross * q) })), materials = source.map(l => ({ sku: l.sku, qty: l.qty }));
        const o = { ...TAG, id, no: no('MO'), location: store.id, partId: p.id, sku: p.id, qty: q, source, materials, notes: 'For stock', partnerId: '', customerSiteId: '', status: 'Completed', at: at(d0, 8), startedAt: at(d0 + 1, 7), completedAt: at(d0 + (x.sub ? 3 : 2), 14),
          ...(x.sub ? { subcontract: true, processorId: vendors[x.sub].id, processorSiteId: coat.id, received: q } : { steps: x.ops.map(op => ({ id: op.id, name: op.name, workcenterId: op.workcenterId, minutes: op.minutes * q, done: true, startedAt: at(d0 + 1, 7), doneAt: at(d0 + 1, 13), doneBy: BY, actual: Math.round(op.minutes * q * (0.9 + rnd() * 0.25)) })) }) };
        s.orders.push(o);
        if (x.sub) { move('Sent to subcontractor', at(d0 + 2, 9), materials.flatMap(l => [{ sku: l.sku, location: store.id, delta: -l.qty }, { sku: l.sku, location: coat.id, delta: l.qty }]), o.no + ' · to ' + vendors[x.sub].name, { id: 'production:' + id + ':send1', orderId: id });
          move('Production completion', at(d0 + 3, 14), [...materials.map(l => ({ sku: l.sku, location: coat.id, delta: -l.qty })), { sku: p.id, location: store.id, delta: q }], o.no + ' · ' + q + ' of ' + q + ' pcs', { id: 'production:' + id + ':1', orderId: id }); }
        else move('Production completion', at(d0 + 1, 14), [...materials.map(l => ({ sku: l.sku, location: store.id, delta: -l.qty })), { sku: p.id, location: store.id, delta: q }], o.no, { id: 'production:' + id, orderId: id });
      }
      const buy = new Map();
      for (const [sku, q] of want) { const x = info.get(sku); if (x.lines) continue; if (!buy.has(x.v)) buy.set(x.v, []); buy.get(x.v).push({ sku, qty: Math.ceil(q * 1.12 / 10) * 10, price: r2(x.cost * (1 + w * 0.004)), received: 0 }); }
      for (const [v, lines] of buy) { const imp = !!vendors[v].import, d = d0 - (imp ? 30 : 6), amount = total(lines), paid = w < 4 || w === 4 && v % 2 === 0, pd = Math.min(-1, d0 + 28);
        for (const l of lines) l.received = l.qty;
        const p = { ...TAG, id: newId(), no: no('PO'), partnerId: vendors[v].id, supplierSiteId: '', location: store.id, notes: '', lines, status: 'Received', at: at(d, 10), approvedBy: BY, approvedAt: at(d, 11) };
        const e = move('Supplier receipt', at(d0, 6), lines.map(l => ({ sku: l.sku, location: store.id, delta: l.qty })), p.no + ' · GRN-' + p.no.slice(-3), { purchaseId: p.id, reference: 'GRN-' + p.no.slice(-3), partnerId: p.partnerId, siteId: '', transport: 'vendor' });
        p.bills = [{ id: newId(), no: series('BILL', on(d0 + 1)), ref: 'SI-' + whole(1000, 9999), status: 'Posted', date: on(d0 + 1), due: on(d0 + 31), vat: imp ? 0 : 5, ...(imp ? { rc: true, rcBase: r2(amount * 1.1) } : {}), lines: lines.map((l, ln) => ({ ln, sku: l.sku, qty: l.qty, price: l.price })), at: at(d0 + 1), by: BY, postedAt: at(d0 + 1), postedBy: BY,
          payments: paid ? [{ id: newId(), date: on(pd), amount: imp ? amount : withVat(amount), method: 'Bank', ref: 'TT-' + whole(10000, 99999), at: at(pd), by: BY }] : [] }];
        if (imp) p.landed = [['Freight', 3400], ['Customs duty', r2(amount * 0.05)], ['Clearing & port', 950]].map(([kind, a]) => ({ id: newId(), kind, amount: a, date: on(d0), vendor: 'Port agent (Demo)', ref: e.reference, split: 'value', at: at(d0), by: BY }));
        s.purchases.push(p); }
    }

    /* deliveries with their trips, then the invoice and its payment */
    const trip = (o, b, d, status, i) => { const dr = drivers[i % drivers.length], site = s.locations.find(l => l.id === o.siteId), km = whole(14, 62), done = status === 'Delivered', signed = done && d < -4;
      const t = { ...TAG, id: newId(), no: no('TR'), date: on(d), driverId: dr.id, vehicleCat: dr.vehicleCat, transporterId: dr.transporterId || '', vehicle: dr.plateNo, km, price: dr.transporterId ? 650 : 120 + 4 * km, fromLocation: store.id, toLocation: site.id, from: store.name, priority: i % 7 === 3 ? 'Urgent' : 'Normal', salesId: o.id, partnerId: b.c.id, customerName: b.c.name, project: site.name, location: site.name + ', ' + site.address, mapUrl: site.url, system: '', description: o.lines.map(l => nameOf(l.sku) + ' × ' + l.qty).join(', ').slice(0, 280), status,
        ...(status === 'Next' ? {} : { departedAt: at(d, 5, 30) }), ...(done ? { deliveredAt: on(d), deliveredTime: at(d, 7, 10) } : {}), paperStatus: signed ? 'Signed & returned' : 'Pending', ...(signed ? { papersAt: at(d + 1), papersBy: BY } : {}), by: BY, at: at(d - 1, 10), updated: at(d, 8) };
      s.trips.push(t); return t; };
    const deliver = (o, b, d, i, share = 1) => { const t = trip(o, b, d, 'Delivered', i), lines = [], kitSets = {}, lineQty = o.lines.map(l => share === 1 ? l.qty : Math.max(1, Math.floor(l.qty * share)));
      o.lines.forEach((l, k) => { for (const g of goods(l.sku, lineQty[k])) lines.push({ sku: g.sku, location: store.id, delta: -g.qty, ...(g.kit ? { kit: g.kit } : {}) }); if (info.get(l.sku).kit) kitSets[l.sku] = lineQty[k]; l.delivered = lineQty[k]; });
      move('Sales delivery', at(d, 7, 10), lines, o.no + ' · ' + t.no, { salesId: o.id, reference: t.no, partnerId: o.partnerId, siteId: o.siteId, ...(Object.keys(kitSets).length ? { kitSets } : {}), lineQty });
      o.status = share === 1 ? 'Delivered' : 'Partially delivered'; o.touchedAt = at(d, 8); };
    const invoice = (o, d, i) => { const inv = { id: newId(), no: series('INV', on(d)), status: 'Posted', date: on(d), due: on(d + 30), vat: 5, lines: o.lines.map((l, ln) => ({ sku: l.sku, ln, qty: l.delivered, price: l.price })), payments: [], at: at(d), by: BY, postedAt: at(d), postedBy: BY }, sum = withVat(total(inv.lines)), pd = Math.min(-1, d + whole(12, 34));
      const pay = amount => inv.payments.push({ id: newId(), date: on(pd), amount: r2(amount), method: pick(['Bank', 'Bank', 'Cheque', 'Cash']), ref: 'RCPT-' + whole(1000, 9999), at: at(pd), by: BY });
      if (d < -36) { if (i % 9 === 4) pay(sum * 0.5); else if (i % 11 !== 7) pay(sum); } else if (d < -12 && i % 3 === 0) pay(sum);
      o.invoices = [inv]; };
    runs.forEach((x, i) => { const d = x.d + whole(2, 4);
      if (x.part) { deliver(x.o, x.b, Math.min(-1, d), i, 0.5); invoice(x.o, Math.min(-1, d), i); }
      else if (x.w === 5 && i % 5 === 0) trip(x.o, x.b, i % 2 ? 0 : 1, i % 2 ? 'On the way' : 'Next', i);   // on the road today, or planned for tomorrow
      else if (d < -1) { deliver(x.o, x.b, d, i); invoice(x.o, d, i); } });                                 // the others wait to be delivered
    for (const [j, d, done] of jobs) if (done) { const dn = 'DN-' + j.no.slice(-3); move('Customer delivery', at(d + 1, 8), j.parts.map(p => ({ sku: p.sku, location: store.id, delta: -p.qty })), j.no + ' · ' + dn, { jobId: j.id, deliveredQty: j.qty, reference: dn, destination: j.destination, partnerId: j.partnerId, siteId: j.destination }); j.delivered = j.qty; j.status = 'Delivered'; }

    /* a return with its credit note, transfers, a scrap and a stock count */
    const back = runs.find(x => x.w === 3 && x.o.status === 'Delivered' && !info.get(x.o.lines[0].sku).kit);
    if (back) { const o = back.o, l = o.lines[0], q = 4, d = -30, rno = no('RET'), id = newId(), e = move('Customer return', at(d, 9), [{ sku: l.sku, location: store.id, delta: q }], o.no + ' · ' + rno + ' · Ordered too many', { returnOf: o.id, reference: rno, partnerId: o.partnerId, siteId: o.siteId });
      o.returns = [{ id, no: rno, date: on(d), reason: 'Ordered too many', location: store.id, lines: [{ ln: 0, sku: l.sku, qty: q, condition: 'Good' }], eventId: e.id, at: at(d, 9), by: BY }];
      o.credits = [{ id: newId(), no: series('RINV', on(d + 1)), date: on(d + 1), returnId: id, vat: 5, lines: [{ ln: 0, sku: l.sku, qty: q, price: l.price }], status: 'Posted', at: at(d + 1), by: BY, postedAt: at(d + 1), postedBy: BY }]; }
    for (const [code, qty, d, done] of [['P-07', 5, -16, true], ['P-05', 10, -12, true], ['P-04', 10, 1, false]]) { const sku = by.get(code).id, t = { ...TAG, id: newId(), no: no('INT'), kind: 'Internal', location: store.id, to: yard.id, partnerId: '', date: on(d), reference: 'Yard stock', notes: '', lines: [{ sku, qty }], status: 'Draft', at: at(d, 9), by: BY };
      if (done) { t.eventId = move('Transfer Stock', at(d, 9), [{ sku, location: store.id, delta: -qty }, { sku, location: yard.id, delta: qty }], t.no + ' · Yard stock', { reference: t.no }).id; t.status = 'Done'; } s.transfers.push(t); }
    move('Scrap', at(-11, 11), [{ sku: by.get('P-05').id, location: store.id, delta: -3 }], 'DEMO-SP-001 · Damaged', { no: 'DEMO-SP-001', reason: 'Damaged', reference: 'Store check' });
    move('Physical Stock Check', at(-10, 12), [{ sku: by.get('P-04').id, location: store.id, delta: 6 }], 'Monthly count');

    /* work in progress today: purchases to approve, on the way and half received; production started and waiting */
    const openPo = (v, code, qty, status, d, got = 0, more = {}) => { const sku = by.get(code).id, p = { ...TAG, id: newId(), no: no('PO'), partnerId: vendors[v].id, supplierSiteId: '', location: store.id, notes: '', lines: [{ sku, qty, price: info.get(sku).cost, received: got }], status, at: at(d, 10), ...more }; s.purchases.push(p);
      if (got) move('Supplier receipt', at(-1, 9), [{ sku, location: store.id, delta: got }], p.no + ' · GRN-' + p.no.slice(-3), { purchaseId: p.id, reference: 'GRN-' + p.no.slice(-3), partnerId: p.partnerId, siteId: '', transport: 'vendor' }); return p; };
    const sea = openPo(1, 'P-01', 400, 'Ordered', -24, 0, { approvedBy: BY, approvedAt: at(-24, 11) });
    sea.shipments = [{ id: newId(), status: 'On the way', container: 'DEMU0000001', bl: 'DEMO-BL-01', booking: '', vessel: 'Demo Star', etd: on(-9), eta: on(11), lines: [{ ln: 0, qty: 400 }] }]; sea.advances = [{ id: newId(), type: 'Advance', date: on(-23), amount: 11040, method: 'Bank', ref: 'TT-ADV-1', at: at(-23), by: BY }];
    openPo(0, 'RM-01', 600, 'Ordered', -4, 250, { approvedBy: BY, approvedAt: at(-4, 11) }); openPo(2, 'P-06', 500, 'To approve', -1, 0, { requestedBy: BY, requestedAt: at(-1, 11) }); openPo(4, 'P-07', 80, 'Draft', -1); openPo(5, 'RM-05', 60, 'Cancelled', -15);
    const openMo = (code, q, status, d, begun) => { const p = by.get(code), x = info.get(p.id), source = x.lines.map(l => ({ ...l, partId: p.id, partSku: p.id, qty: r4(l.gross * q) }));
      s.orders.push({ ...TAG, id: newId(), no: no('MO'), location: store.id, partId: p.id, sku: p.id, qty: q, source, materials: source.map(l => ({ sku: l.sku, qty: l.qty })), notes: 'For stock', partnerId: '', customerSiteId: '', status, at: at(d, 8), ...(begun ? { startedAt: at(d, 9) } : {}), steps: x.ops.map((op, k) => ({ id: op.id, name: op.name, workcenterId: op.workcenterId, minutes: op.minutes * q, done: !!begun && !k, ...(begun && !k ? { startedAt: at(d, 9), doneAt: at(d, 12), doneBy: BY } : {}) })) }); };
    openMo('P-08', 40, 'Released', -1, true); openMo('P-09', 60, 'Released', -1, false); openMo('P-10', 50, 'Draft', 0, false);

    /* the sales pipeline: quotations in every stage, lost ones, leads and visits for every salesman */
    buyers.forEach((b, i) => { const stage = ['Sent', 'Quotation', 'Request', 'Sent'][i % 4], d = -whole(1, 12), o = sale(b, d, 'Draft', -1, { stage, at: at(d, 10), touchedAt: at(d, 10) });
      if (stage !== 'Sent') o.talks = o.talks.slice(0, 1); else o.talks[1].at = at(d, 12); if (stage === 'Request') o.lines.forEach(l => { l.price = 0; }); });
    for (let i = 0; i < 6; i++) { const b = buyers[(2 * i + 1) % buyers.length], d = -15 * (i + 1) + 4, reason = ['Price too high', 'Bought from somebody else', 'The project stopped'][i % 3], o = sale(b, d, 'Cancelled', -1), who = b.owner || BY; o.lost = { reason, at: at(d, 15), by: who }; o.talks.push({ kind: 'lost', reason, at: at(d, 15), by: who }); }
    people.forEach((who, k) => {
      const mine = buyers.filter(b => b.owner === who);
      // the first opportunity is for one of his customers and its person; the others are companies that are not customers yet
      LEADS[k % LEADS.length].forEach(([company, priority, stage, value, source], i) => { const d = -4 - 3 * i, shut = ['Won', 'Lost'].includes(stage), known = i === 0 && mine[0];
        s.leads.push({ ...TAG, id: newId(), no: no('LD'), company: known ? known.c.name : company + ' (Demo)', ...(known ? { partnerId: known.c.id, contactPartnerId: known.men[0].id, contact: known.men[0].name } : { contact: ['Site manager', 'Purchasing office', 'Project engineer'][i % 3] }), phone: phone(), email: '', source, stage, value, priority, interests: [['Safety nets'], ['Edge protection']][i % 2], ...(shut ? {} : { next: on(i), nextWhat: 'Call back' }), expMonth: on(20 + 15 * i).slice(0, 7), notes: '', log: [{ at: at(d, 10), by: who, text: shut ? (stage === 'Won' ? 'They confirmed the first order.' : 'They bought from another supplier.') : 'First meeting on site. They asked for a price list.', stage }], owner: who, ownedAt: at(d - 20), addedAt: at(d - 20), at: at(d) }); });
      for (let i = 0; i < 12; i++) { const b = mine[i % mine.length], site = b.sites[i % 2], d = i < 9 ? -3 * (i + 1) : i - 8, p = { lat: site.lat, lng: site.lng, acc: 15 }, v = { ...TAG, id: newId(), by: who, company: b.c.name, partnerId: b.c.id, contactPartnerId: b.men[1].id, contact: b.men[1].name, siteId: site.id, level: b.c.priority, at: at(d - 2), date: on(d), purpose: ['Show the samples', 'Follow up the quotation', 'Check the delivery', 'Measure the slab edges'][i % 4], value: 5000 * whole(2, 14), status: 'Planned' };
        if (d < 0) Object.assign(v, i === 5 ? { status: 'Cancelled', doneAt: at(d, 8), reason: 'The manager was not on site.' } : { status: 'Done', startAt: at(d, 6), startPoint: p, doneAt: at(d, 7), donePoint: p, result: ['They liked the samples and want a price.', 'They will answer this week.', 'Delivery was complete and on time.', 'Measured 420 m of slab edge.'][i % 4] });
        s.visits.push(v); } });

    /* accounting entries typed by hand: capital, machines, salaries, rent */
    const entry = (d, memo, lines) => s.journals.push({ ...TAG, id: newId(), no: no('JV'), date: on(d), memo: 'Demo · ' + memo, lines: lines.map(([account, debit, credit]) => ({ account, debit, credit, note: '' })), by: BY, at: at(d), updated: at(d) });
    entry(-119, 'Owner’s capital', [['1010', 600000, 0], ['3000', 0, 600000]]); entry(-118, 'Workshop machines', [['1500', 145000, 0], ['1010', 0, 145000]]);
    for (const d of [-91, -61, -31, -1]) { entry(d, 'Salaries', [['6000', 46000, 0], ['1010', 0, 46000]]); entry(d, 'Workshop and store rent', [['6100', 14000, 0], ['1010', 0, 14000]]); entry(d, 'Electricity and water', [['6300', 3100 + 10 * d, 0], ['1010', 0, 3100 + 10 * d]]); }

    s.events.push(...moves.map((e, i) => [e, i]).sort(([a, i], [b, k]) => a.at < b.at ? -1 : a.at > b.at ? 1 : i - k).map(x => x[0]));
  }

  /* Everything marked demo goes, with what was made on top of it for a demo company, order or item. Real work is never touched
     by surprise: when a real order uses something of the demo, nothing is removed until a person agreed to that order by
     name (`also`, its ids; uses() lists them for the question). A real item, company or store that uses it always stops. */
  const LINKS = ['partnerId', 'parentId', 'salesId', 'purchaseId', 'orderId', 'jobId', 'partnerId', 'id2', 'leadId', 'partnerId', 'returnOf', 'transferId', 'partId', 'productId', 'docId'];
  const FOLLOW = ['partners', 'locations', 'variants', 'recipes', 'sales', 'purchases', 'orders', 'jobs', 'plans', 'pplans', 'trips', 'events', 'transfers', 'visits', 'leads', 'crmReqs', 'waAsks'];
  const LOGS = ['crmLog', 'crmMsgs', 'sendLog', 'planSnaps', 'shifts', 'crmMail', 'crmReqs'];
  const CAN = ['sales', 'purchases', 'orders', 'jobs', 'plans', 'pplans', 'trips', 'events', 'transfers', 'visits', 'leads', 'waAsks', 'certs', 'tenders'];
  function scan(s, also) {
    const tables = Object.keys(s).filter(t => Array.isArray(s[t])), gone = new Set(), used = [], stop = text => { throw new Error(text); };
    for (const t of tables) for (const r of s[t]) if (r?.demo) gone.add(r.id);
    if (!gone.size) stop('There is no demo data.');
    const items = new Set(['materials', 'parts', 'products', 'variants'].flatMap(t => (s[t] || []).filter(r => gone.has(r.id) || gone.has(r.partId)).map(r => r.id)));
    const ids = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
    // a real order with a confirmed invoice or bill stays, also when somebody agreed to remove it (books.js)
    const closed = r => { if (!r.example && [...(r.invoices || []), ...(r.credits || []), ...(r.bills || [])].some(root.AMBS_BOOKS.confirmed)) stop((r.no || 'An order') + ' is a real order with a confirmed invoice or bill, so it cannot be removed with the demo data.'); };
    for (let more = true; more;) { more = false;
      for (const t of FOLLOW) for (const r of s[t] || []) if (r && !gone.has(r.id) && LINKS.some(k => r[k] && gone.has(r[k]))) {
        // practice on a demo order may have moved real goods: a person must undo that first, in the right order
        if (t === 'events' && (r.lines || []).some(l => !items.has(l.sku))) stop('Real stock was moved for a demo order (' + (r.note || r.type) + '). Cancel that first, then remove the demo data.');
        if (['purchases', 'orders', 'transfers'].includes(t) && !['Draft', 'Ready', 'Cancelled', 'To approve'].includes(r.status) && !(r.lines || r.materials || []).every(l => items.has(l.sku))) stop((r.no || 'A document') + ' was made for a demo order and already has work in progress. Cancel that first, then remove the demo data.');
        if (!gone.has(r.partnerId)) closed(r);
        gone.add(r.id); more = true; }
      if (more) continue;
      // a BOM has the id of its part, so it goes with the part
      for (const t of tables) if (!LOGS.includes(t)) for (const r of s[t]) if (r && !gone.has(r.id) && (JSON.stringify(r).match(ids) || []).some(id => gone.has(id))) {
        const name = r.no || r.code || r.name || r.company || r.note || r.type || 'A record';
        if (!CAN.includes(t) || also && !also.includes(r.id)) stop(name + ' uses something of the demo data. Change or remove that first.');
        if (t === 'events' && (r.lines || []).some(l => !items.has(l.sku))) stop('Real stock was moved together with demo goods (' + name + '). Cancel that first, then remove the demo data.');
        closed(r);
        used.push({ t, id: r.id, name }); gone.add(r.id); more = true; } }
    return { tables, gone, used };
  }
  const uses = s => scan(s, null).used;
  function clear(s, also = []) {
    const { tables, gone } = scan(s, also);
    for (const t of tables) s[t] = s[t].filter(r => !(r && gone.has(r.id)) && !(t === 'crmLog' && Array.isArray(r?.ref) && gone.has(r.ref[1])));
  }
  root.AMBS_DEMO = { fill, clear, uses };
})(typeof globalThis !== 'undefined' ? globalThis : this);
