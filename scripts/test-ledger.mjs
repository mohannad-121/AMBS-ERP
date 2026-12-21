/* Accounting: every entry and the whole ledger balance (debits = credits), and the ledger agrees with the documents. */
import assert from 'node:assert/strict';
import {openApp,demo,order,purchase,test,finish,TODAY} from './lib/erp.mjs';

const cents=n=>Math.round(n*100);
const entries=app=>app.calc('ledgerEntries',app.state);
const bal=app=>Object.fromEntries(app.calc('accTotals',app.state,'',TODAY).map(a=>[a.code,a.close]));   // debit minus credit
function balanced(app){
  let dr=0,cr=0;const list=entries(app);assert(list.length);
  for(const e of list){const d=e.lines.reduce((n,l)=>n+cents(l[1]),0), c=e.lines.reduce((n,l)=>n+cents(l[2]),0);
    assert.equal(d,c,e.no+' '+e.text+': debit and credit differ');dr+=d;cr+=c;}
  assert.equal(dr,cr);
  assert.equal(cents(app.calc('accTotals',app.state,'',TODAY).reduce((n,a)=>n+a.close,0)),0,'trial balance');
  return list;
}
const so=app=>app.row('sales','so'), po=app=>app.row('purchases','po');
const sale=(lines,more)=>openApp({...demo(),sales:[order(lines)],...more});
async function invoice(app,values={}){await app.fill('invoiceCreate',['so'],{kind:'all',...values});const i=so(app).invoices.at(-1);await app.act('invoicePost','so',i.id);return i.id;}
async function bill(partnerId='vend'){
  const app=openApp({...demo(),purchases:[purchase([{sku:'net',qty:10,price:90}],{partnerId})]});
  await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:10});await app.act('billCreate','po');
  const id=po(app).bills[0].id;await app.fill('billPost',['po',id]);return {app,id};
}

await test('invoice: customers owe the total; sales and VAT are separate; drafts and cancelled ones do not count',async()=>{
  const app=sale([{sku:'post',qty:10,price:60}]);await app.fill('invoiceCreate',['so'],{kind:'all'});
  assert.equal(bal(app)['1200'],0);
  await app.act('invoicePost','so',so(app).invoices[0].id);balanced(app);
  let b=bal(app);assert.deepEqual([b['1200'],b['4000'],b['2200']],[630,-600,-30]);
  await app.fill('invoiceCancel',['so',so(app).invoices[0].id]);balanced(app);b=bal(app);assert.deepEqual([b['1200'],b['4000'],b['2200']],[0,0,0]);
});
await test('payments: cash at once; bank waits in transit until it is reconciled',async()=>{
  const app=sale([{sku:'post',qty:10,price:60}]), id=await invoice(app);
  await app.fill('invoicePay',['so',id],{amount:130,method:'Cash'});await app.fill('invoicePay',['so',id],{amount:500,method:'Bank'});
  balanced(app);let b=bal(app);assert.deepEqual([b['1000'],b['1010'],b['1150'],b['1200']],[130,0,500,0]);
  await app.fill('invoiceReconcile',['so',id]);
  balanced(app);b=bal(app);assert.deepEqual([b['1000'],b['1010'],b['1150'],b['1200']],[130,500,0,0]);
});
await test('credit note: only a posted one lowers sales, VAT and what the customer owes',async()=>{
  const app=sale([{sku:'post',qty:10,price:60}]);await app.fill('salesDeliver',['so'],{ref:'DN-1',location:'store',qty0:10});await invoice(app);
  await app.fill('returnEdit',['so'],{q0:3,reason:'Wrong size'});await app.fill('creditCreate',['so',so(app).returns[0].id]);
  assert.equal(bal(app)['4100'],0);
  await app.fill('creditPost',['so',so(app).credits[0].id]);
  balanced(app);const b=bal(app);assert.deepEqual([b['4100'],b['2200'],b['1200']],[180,-21,441]);
});
await test('vendor bill, paid in two parts',async()=>{
  const {app,id}=await bill();balanced(app);
  let b=bal(app);assert.deepEqual([b['5000'],b['1300'],b['2000'],b['2050']],[900,45,-945,0]);
  await app.fill('billPay',['po',id],{amount:400,method:'Bank'});await app.fill('billPay',['po',id],{amount:545,method:'Cash'});
  balanced(app);b=bal(app);assert.deepEqual([b['2000'],b['1010'],b['1000']],[0,-400,-545]);
});
await test('import vendor: reverse-charge VAT is due and recovered, and nets to 0',async()=>{
  const {app}=await bill('abroad');balanced(app);const b=bal(app);
  assert.deepEqual([b['2000'],b['1300'],b['2200']],[-900,45,-45]);
});
await test('advance to a vendor, then used on the bill',async()=>{
  const app=openApp({...demo(),purchases:[purchase([{sku:'net',qty:10,price:90}])]});
  await app.fill('advancePay',['po',false],{amount:'50%',method:'Bank'});            // 50% of 945
  balanced(app);assert.equal(bal(app)['1250'],472.5);
  await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:10});await app.act('billCreate','po');const id=po(app).bills[0].id;await app.fill('billPost',['po',id]);
  await app.fill('billPay',['po',id],{amount:472.5,method:'Advance'});
  balanced(app);const b=bal(app);assert.deepEqual([b['1250'],b['2000'],b['1010']],[0,-472.5,-472.5]);
});
await test('the Reverse forms: an advance and a manual entry, once each, and the books are back at 0',async()=>{
  const app=openApp({...demo(),purchases:[purchase([{sku:'net',qty:10,price:90}])]});app.asAccounts();
  await app.fill('advancePay',['po',false],{amount:'30%'});const adv=()=>po(app).advances, first=adv()[0].id;assert.equal(bal(app)['1250'],283.5);
  await app.fill('advanceReverse',['po',first],{reason:'Typing mistake',note:'20% was agreed'});
  assert.deepEqual([adv().length,adv()[1].type,adv()[1].amount,adv()[1].reverses,adv()[1].note],[2,'Refund',283.5,first,'20% was agreed']);
  assert.equal(app.calc('advLeft',po(app)),0);balanced(app);assert.deepEqual([bal(app)['1250']||0,bal(app)['1010']||0],[0,0]);
  await assert.rejects(app.fill('advanceReverse',['po',first],{reason:'Typing mistake'}),/opened no form/);
  await app.change(s=>{s.journals.push({id:'jv',no:'JV/2026/00001',date:'2026-11-30',memo:'Rent',lines:[{account:'6100',debit:1000,credit:0},{account:'1010',debit:0,credit:1000}]});});
  await assert.rejects(app.fill('journalReverse',['jv'],{reason:'Typing mistake',date:'2026-11-29'}),/cannot be before/);
  await app.fill('journalReverse',['jv'],{reason:'Typing mistake'});assert.equal(app.state.journals[1].no,'JV/2026/00002');balanced(app);
  assert.deepEqual([bal(app)['6100']||0,bal(app)['1010']||0,app.calc('accTotals',app.state,'','2026-12-01').find(a=>a.code==='6100').close],[0,0,1000]);   // November keeps it, December takes it back
});
await test('manual entries: the server refuses one that does not balance',async()=>{
  const app=openApp(demo()), jv=credit=>({id:'jv',no:'JV/2026/00001',date:TODAY,memo:'Rent',lines:[{account:'6100',debit:1000,credit:0},{account:'1010',debit:0,credit}]});
  await assert.rejects(app.change(s=>{s.journals.push(jv(999));}),/Invalid journal entry/);
  await app.change(s=>{s.journals.push(jv(1000));});balanced(app);
  assert.deepEqual([bal(app)['6100'],bal(app)['1010']],[1000,-1000]);
});
await test('Inventory in the ledger = the stock value report',async()=>{
  const app=sale([{sku:'kit',qty:5,price:300}],{purchases:[purchase([{sku:'net',qty:10,price:90}])]});
  const report=()=>app.calc('stockValueRows',app.state).reduce((n,r)=>n+(r.value||0),0);
  assert.deepEqual([bal(app)['1400'],report()],[10160,10160]);     // 100x40 + 200x5 + 50x100 + 20x8
  await app.fill('salesDeliver',['so'],{ref:'DN-1',location:'store',qty0:5});await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:10});
  balanced(app);assert.deepEqual([bal(app)['1400'],report()],[10560,10560]);   // - 5 sets x 100 + 10 x 90, the price on the purchase
});
await test('the VAT return agrees with the ledger',async()=>{
  const app=sale([{sku:'post',qty:10,price:60.35}],{purchases:[purchase([{sku:'net',qty:7,price:91.15}])]});await invoice(app);
  await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:7});await app.act('billCreate','po');await app.fill('billPost',['po',po(app).bills[0].id]);
  const vat=(...boxes)=>app.calc('vatRows',app.state,'2026-01-01','2026-12-31').filter(r=>boxes.includes(r.box)).reduce((n,r)=>n+r.vat,0), b=bal(app);
  assert(vat(1)>0&&vat(9)>0);
  assert.equal(cents(vat(1,4,6)),-cents(b['2200']));assert.equal(cents(vat(9,10)),cents(b['1300']));
});
await test('debits = credits for 200 random sales with awkward prices',async()=>{
  const app=openApp(demo());app.asBoss();let seed=11;const rnd=n=>(seed=seed*16807%2147483647)%n;
  await app.change(s=>{for(let n=0;n<200;n++){const lines=[{sku:'post',qty:1+rnd(99),price:(1+rnd(99999))/100},{sku:'net',qty:1+rnd(99),price:(1+rnd(99999))/100}];
    s.sales.push(Object.assign(order(lines),{id:'r'+n,no:'R'+n,invoices:[{id:'i'+n,no:'INV/2026/'+String(n+1).padStart(5,'0'),status:'Posted',date:TODAY,vat:5,payments:[],lines:lines.map((l,ln)=>({...l,ln}))}]}));}});
  assert.equal(balanced(app).filter(e=>/^Invoice/.test(e.text)).length,200);
});
await test('changing a cost today does not change the stock value of October',async()=>{
  const app=openApp(demo()), oct=()=>app.calc('accTotals',app.state,'','2026-10-31').find(a=>a.code==='1400').close, was=oct();
  await app.change(s=>{s.parts.find(p=>p.id==='post').cost=80;});assert.equal(oct(),was);
});
await test('goods received on 5 October but not billed are booked in October, not today',async()=>{
  const app=openApp({...demo(),purchases:[purchase([{sku:'net',qty:10,price:90}])]});await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:10});
  await app.change(s=>{s.events.at(-1).at='2026-10-05T08:00:00.000Z';});
  assert.equal(entries(app).find(e=>/not billed/.test(e.text)).date,'2026-10-05');
});
await test('a set that is delivered and comes back in good condition leaves the stock value as it was',async()=>{
  const app=sale([{sku:'kit',qty:5,price:300}]), was=bal(app)['1400'];
  await app.fill('salesDeliver',['so'],{ref:'DN-1',location:'store',qty0:5});await app.fill('returnEdit',['so'],{q0:5,reason:'Cancelled job'});
  assert.equal(bal(app)['1400'],was);
});
finish();
