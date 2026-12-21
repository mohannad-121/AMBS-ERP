/* Reverse payment: customer invoices and vendor bills, through the app's own forms, with the books behind them. */
import assert from 'node:assert/strict';
import {openApp,demo,order,purchase,test,finish,TODAY} from './lib/erp.mjs';

const cents=x=>Math.round(x*100), inv=app=>app.row('sales','so').invoices.at(-1), bill=app=>app.row('purchases','po').bills.at(-1);
const bal=(app,to='')=>Object.fromEntries(app.calc('accTotals',app.state,'',to||'2099-12-31').map(a=>[a.code,a.close]));
const books=app=>{const all=app.calc('ledgerEntries',app.state);for(const e of all){assert.equal(cents(e.lines.reduce((n,l)=>n+l[1]-l[2],0)),0,e.text);assert(e.lines.every(l=>l[1]>=0&&l[2]>=0),e.text);}return all;};
const owed=(app,type,id)=>app.calc('statementRows',app.state,type,id).reduce((n,r)=>n+(type==='customers'?r.debit-r.credit:r.credit-r.debit),0);
const vat=app=>JSON.stringify(app.calc('vatRows',app.state,'2026-01-01','2026-12-31'));
const sale=async()=>{const app=openApp({...demo(),sales:[order([{sku:'post',qty:10,price:60}])]});app.asAccounts();await app.fill('invoiceCreate',['so'],{kind:'all'});await app.act('invoicePost','so',inv(app).id);return app;};   // 630
const pay=(app,amount,method,date=TODAY)=>app.fill('invoicePay',['so',inv(app).id],{amount,method,date,ref:'R-1'});
const undo=(app,n=0,more={})=>app.fill('invoicePayReverse',['invoice','so',inv(app).id,inv(app).payments[n].id],more);
const buy=async(more={},vendor='vend')=>{const app=openApp({...demo(),purchases:[purchase([{sku:'net',qty:10,price:90}],{partnerId:vendor,...more})]});app.asAccounts();
  await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:10});await app.act('billCreate','po');await app.fill('billPost',['po',bill(app).id]);return app;};                                                                          // 945
const undoBill=(app,n=0,more={})=>app.fill('invoicePayReverse',['bill','po',bill(app).id,bill(app).payments[n].id],more);

for(const [method,where] of [['Cash','1000'],['Bank','1150'],['Cheque','1150']])await test('invoice, '+method+' not reconciled: due again, the books and the statement go back',async()=>{
  const app=await sale(), before=bal(app), tax=vat(app);await pay(app,630,method,'2026-12-15');
  assert.equal(bal(app)[where],(before[where]||0)+630);const kept=JSON.stringify(inv(app).payments[0]);
  await undo(app,0,{date:'2026-12-18',reason:method==='Cheque'?'Bounced cheque':'Typing mistake',note:'63 not 630'});
  const [p,r]=inv(app).payments;assert.equal(JSON.stringify(p),kept);assert.deepEqual([r.reverses,r.amount,r.date,r.by,r.note],[p.id,-630,'2026-12-18','Tester','63 not 630']);
  assert.deepEqual(bal(app),before);assert.equal(app.calc('invDue',inv(app)),630);assert.equal(app.calc('invState',inv(app)),'Not paid');assert.equal(app.calc('invPending',inv(app)),false);
  assert.equal(owed(app,'customers','cust'),630);assert.equal(vat(app),tax);assert(books(app).some(e=>/Payment reversed/.test(e.text)&&e.date==='2026-12-18'));
  assert.equal(bal(app,'2026-12-16')[where],(before[where]||0)+630);                                        // the days in between stay as they were
});
await test('invoice, cheque already reconciled: the money goes out of the bank',async()=>{
  const app=await sale(), before=bal(app);await pay(app,630,'Cheque','2026-12-15');await app.fill('invoiceReconcile',['so',inv(app).id]);
  assert.deepEqual([bal(app)['1010'],bal(app)['1150'],app.calc('invState',inv(app))],[630,0,'Paid']);
  await assert.rejects(undo(app,0,{date:'2026-12-16'}),/reconciled/);await undo(app);
  assert.deepEqual(bal(app),before);assert.equal(owed(app,'customers','cust'),630);books(app);
});
await test('one of two payments is reversed; reconcile then takes only the other one',async()=>{
  const app=await sale();await pay(app,200,'Cheque');await pay(app,430,'Bank');await undo(app,0);
  assert.deepEqual([app.calc('invDue',inv(app)),app.calc('invState',inv(app))],[200,'Partially paid']);
  await app.fill('invoiceReconcile',['so',inv(app).id]);assert.deepEqual([inv(app).payments[0].pending,inv(app).payments[1].pending],[true,undefined]);
  await pay(app,200,'Cash');assert.equal(app.calc('invState',inv(app)),'Paid');
  assert.deepEqual([bal(app)['1000'],bal(app)['1010'],bal(app)['1150'],bal(app)['1200']],[200,430,0,0]);books(app);
});
await test('only once, never a reversal, never in the future or before the payment',async()=>{
  const app=await sale();await pay(app,630,'Bank','2026-12-15');
  await assert.rejects(undo(app,0,{date:'2026-12-14'}),/cannot be before/);await assert.rejects(undo(app,0,{date:'2027-01-05'}),/future/);await undo(app);
  await assert.rejects(undo(app,0),/no form/);await assert.rejects(undo(app,1),/no form/);assert.equal(inv(app).payments.length,2);
});
await test('without the Accounts role there is no button and no form',async()=>{
  const app=await sale();await pay(app,630,'Bank');app.run("state.settings.roles={tester:'Store'}");
  await assert.rejects(undo(app),/Only the owner, an administrator or the Accounts role/);
  assert.equal(app.calc('payReverseBtn','invoice','so',inv(app).id,inv(app),inv(app).payments[0],0),'');
  app.asBoss();assert(app.calc('payReverseBtn','invoice','so',inv(app).id,inv(app),inv(app).payments[0],0).includes('Reverse payment'));
});
await test('all payments reversed: the invoice can be cancelled and the cash history stays',async()=>{
  const app=await sale();await pay(app,630,'Bank','2026-12-15');await assert.rejects(app.fill('invoiceCancel',['so',inv(app).id]),/Reverse the payment first/);
  await undo(app,0,{date:'2026-12-18'});await app.fill('invoiceCancel',['so',inv(app).id]);
  assert.equal(inv(app).status,'Cancelled');const b=bal(app);assert.deepEqual([b['1150'],b['1200'],b['4000'],b['2200']].map(x=>x||0),[0,0,0,0]);
  assert.equal(bal(app,'2026-12-16')['1150'],630);assert.equal(owed(app,'customers','cust'),0);books(app);
  assert.equal(app.calc('salesInvoiceStatus',app.row('sales','so')),'To invoice');
});
for(const [method,where] of [['Bank','1010'],['Cash','1000'],['Cheque','1010']])await test('vendor bill, '+method+': due again, the books and the vendor balance go back',async()=>{
  const app=await buy(), before=bal(app), tax=vat(app);await app.fill('billPay',['po',bill(app).id],{amount:945,method,date:'2026-12-15'});assert.equal(bal(app)[where],-945);
  await undoBill(app,0,{date:'2026-12-18'});assert.deepEqual(bal(app),before);assert.equal(app.calc('invDue',bill(app)),945);assert.equal(owed(app,'vendors','vend'),945);assert.equal(vat(app),tax);books(app);
});
await test('vendor bill paid from an advance: the amount goes back to the advance and can be used again',async()=>{
  const app=await buy({advances:[{id:'a',type:'Advance',date:'2026-12-01',amount:300,method:'Bank',ref:'',at:'2026-12-01T08:00:00.000Z',by:'T'}]}), before=bal(app), was=owed(app,'vendors','vend');
  await app.fill('billPay',['po',bill(app).id],{amount:300,method:'Advance'});assert.equal(app.calc('advLeft',app.row('purchases','po')),0);
  await undoBill(app);assert.equal(app.calc('advLeft',app.row('purchases','po')),300);assert.deepEqual(bal(app),before);assert.equal(owed(app,'vendors','vend'),was);
  assert.equal(bal(app)['1250'],300);await app.fill('billPay',['po',bill(app).id],{amount:300,method:'Advance'});assert.equal(app.calc('invDue',bill(app)),645);books(app);
});
await test('vendor bill paid by letter of credit: the amount is on the LC again',async()=>{
  const app=await buy({lcDoc:{no:'LC-1',status:'Open',amount:1000}});await app.fill('billPay',['po',bill(app).id],{amount:945,method:'Letter of credit'});await undoBill(app);
  assert.equal(app.calc('lcDrawn',app.row('purchases','po')),0);await app.fill('billPay',['po',bill(app).id],{amount:945,method:'Letter of credit'});assert.equal(app.calc('invState',bill(app)),'Paid');books(app);
});
await test('import bill (reverse charge): reversing leaves the VAT return alone; then the bill can be cancelled',async()=>{
  const app=await buy({},'abroad'), tax=vat(app);await app.fill('billPay',['po',bill(app).id],{amount:900,method:'Bank'});await assert.rejects(app.fill('billCancel',['po',bill(app).id]),/Reverse the payment first/);
  await undoBill(app);assert.equal(vat(app),tax);await app.fill('billCancel',['po',bill(app).id]);assert.equal(bill(app).status,'Cancelled');assert.equal(owed(app,'vendors','abroad'),0);assert.equal(bal(app)['1010'],0);books(app);
});
await test('an old payment without an id can be reversed too',async()=>{
  const app=await sale();app.asBoss();const s=JSON.parse(JSON.stringify(app.state));delete s.settings.roles;s.sales[0].invoices[0].payments=[{date:'2026-12-05',amount:630,method:'Bank',ref:'',at:'2026-12-05T08:00:00.000Z',by:'T'}];
  const old=openApp(s);old.asBoss();await old.fill('invoicePayReverse',['invoice','so',inv(old).id,'#0']);assert.equal(bal(old)['1010'],0);assert.equal(old.calc('invDue',inv(old)),630);books(old);
});
await test('150 random payments, reconciliations and reversals: debits = credits, and cash + due = invoiced',async()=>{
  const app=await sale();app.asBoss();let seed=5;const rnd=n=>(seed=seed*16807%2147483647)%n;
  for(let n=0;n<150;n++){const i=inv(app), due=app.calc('invDue',i), live=i.payments.map((p,k)=>k).filter(k=>i.payments[k].reverses==null&&!i.payments.some(r=>r.reverses===i.payments[k].id));
    if(due>1&&rnd(3))await pay(app,(1+rnd(cents(due)))/100,['Cash','Bank','Cheque'][rnd(3)]);else if(live.length&&rnd(2))await undo(app,live[rnd(live.length)]);else if(app.calc('invPending',i))await app.fill('invoiceReconcile',['so',i.id]);
    const b=bal(app);assert.equal(cents(b['1200']),cents(app.calc('invDue',inv(app))));assert.equal(cents(b['1000']+b['1010']+b['1150']+b['1200']),63000);assert.equal(cents(owed(app,'customers','cust')),cents(b['1200']));}
  books(app);assert(inv(app).payments.filter(p=>p.reverses).length>10);
});
finish();
