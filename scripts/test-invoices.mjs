/* Customer invoices: regular, down payments, partial payments, cancelling and credit notes. */
import assert from 'node:assert/strict';
import {openApp,demo,order,test,knownBug,finish,TODAY} from './lib/erp.mjs';

const start=(lines,more)=>openApp({...demo(),sales:[order(lines,more)]});
const so=app=>app.row('sales','so'), last=app=>so(app).invoices.at(-1);
const money=(app,i)=>['invSub','invVat','invTotal','invPaid','invDue'].map(f=>app.calc(f,i));
async function invoice(app,values={}){await app.fill('invoiceCreate',['so'],{kind:'all',...values});await app.act('invoicePost','so',last(app).id);return last(app);}
const pay=(app,i,amount,method='Bank')=>app.fill('invoicePay',['so',i.id],{amount,method});
const TWO=[{sku:'post',qty:10,price:60},{sku:'net',qty:4,price:150}];   // 600 + 600

await test('a regular invoice bills the whole order with VAT 5%',async()=>{
  const app=start(TWO), i=await invoice(app);
  assert.deepEqual([i.status,i.no,i.date],['Posted','INV/2026/00001',TODAY]);
  assert.deepEqual(money(app,i),[1200,60,1260,0,1260]);
  assert.equal(app.calc('invState',i),'Not paid');
  assert.equal(app.calc('salesInvoiceStatus',so(app)),'Fully invoiced');
  await assert.rejects(app.fill('invoiceCreate',['so']),/already invoiced/);
});
await test('a draft has no number and the due date follows "30 days"',async()=>{
  const app=start(TWO,{terms:'30 days'});await app.fill('invoiceCreate',['so'],{kind:'all'});
  assert.deepEqual([last(app).status,last(app).no,last(app).due],['Draft','','2027-01-20']);
});
await test('invoice numbers follow each other',async()=>{
  const app=start(TWO);assert.equal((await invoice(app,{kind:'pct',pct:50})).no,'INV/2026/00001');
  assert.equal((await invoice(app)).no,'INV/2026/00002');
});
await test('only part of the order can be invoiced, never more than ordered',async()=>{
  const app=start(TWO);await app.fill('invoiceCreate',['so'],{kind:'all'});
  await assert.rejects(app.fill('invoiceEdit',['so',last(app).id],{q0:11}),/only 10/);
  await app.fill('invoiceEdit',['so',last(app).id],{q0:4,q1:0});
  assert.deepEqual(money(app,last(app)).slice(0,3),[240,12,252]);
  assert.deepEqual(app.calc('toInvoice',so(app)).map(l=>[l.sku,l.qty]),[['post',6],['net',4]]);
});
await test('a confirmed invoice cannot be edited in the app',async()=>{
  const app=start(TWO), i=await invoice(app);
  await assert.rejects(app.fill('invoiceEdit',['so',i.id],{q0:1}),/Only a draft/);
});
await test('down payment 30%, then the final invoice bills the rest',async()=>{
  const app=start(TWO), down=await invoice(app,{kind:'pct',pct:30});
  assert.deepEqual(money(app,down).slice(0,3),[360,18,378]);
  const rest=await invoice(app);
  assert.deepEqual([...rest.deduct],[down.id]);
  assert.deepEqual(money(app,rest).slice(0,3),[840,42,882]);
  const print=app.calc('invPrint',so(app),rest);   // the paper: the full order minus the down payment
  assert.deepEqual(print.map(r=>[r.qty,r.amount]),[[10,600],[4,600],[-1,-360]]);
  assert.equal(app.calc('salesInvoiceStatus',so(app)),'Fully invoiced');
});
await test('a fixed down payment is the amount with VAT',async()=>{
  const app=start(TWO), down=await invoice(app,{kind:'fix',fix:500});
  assert.equal(app.calc('invTotal',down),500);
  assert.equal(app.calc('invTotal',await invoice(app)),760);
});
await test('a down payment cannot be more than 100% or more than what is left',async()=>{
  const app=start(TWO);
  await assert.rejects(app.fill('invoiceCreate',['so'],{kind:'pct',pct:101}),/more than 100%/);
  await assert.rejects(app.fill('invoiceCreate',['so'],{kind:'fix',fix:1300}),/more than what is left/);
});
await test('down payment + final invoice = the order, for 300 random orders',async()=>{
  const app=start(TWO);let seed=7;const rnd=n=>(seed=seed*16807%2147483647)%n;
  for(let n=0;n<300;n++){
    const o={status:'Confirmed',lines:[1,2,3].map(()=>({sku:'post',qty:1+rnd(400),price:(1+rnd(200000))/100})),invoices:[]}, share=(1+rnd(99))/100;
    o.invoices.push({id:'d',status:'Posted',down:{},vat:5,lines:app.calc('toInvoice',o).map(l=>({...l,qty:l.qty*share}))});
    const rest={vat:5,lines:app.calc('toInvoice',o)}, sum=app.calc('invSub',o.invoices[0])+app.calc('invSub',rest);
    assert(Math.abs(sum-app.calc('salesTotal',o))<0.0151,JSON.stringify(o));   // each invoice is rounded to a fil
  }
});
await test('partial payments: partly paid, then in payment, then paid after the bank',async()=>{
  const app=start(TWO), i=await invoice(app);
  await pay(app,i,1000,'Cash');
  assert.deepEqual([app.calc('invState',last(app)),app.calc('invDue',last(app))],['Partially paid',260]);
  await assert.rejects(pay(app,i,260.01),/more than what is due/);
  await pay(app,i,260,'Bank');
  assert.deepEqual([app.calc('invState',last(app)),app.calc('invDue',last(app))],['In Payment',0]);
  await app.fill('invoiceReconcile',['so',i.id]);
  assert.equal(app.calc('invState',last(app)),'Paid');
  await assert.rejects(pay(app,i,1),/Nothing is due/);
});
await test('refused: a payment of 0, a negative payment, a payment on a draft',async()=>{
  const app=start(TWO);await app.fill('invoiceCreate',['so'],{kind:'all'});
  await assert.rejects(pay(app,last(app),10),/Nothing is due/);
  await app.act('invoicePost','so',last(app).id);
  await assert.rejects(pay(app,last(app),0),/Amount|amount/);await assert.rejects(pay(app,last(app),-5),/Amount|amount/);
});
await test('an unpaid invoice can be cancelled: it keeps its number and the order can be invoiced again',async()=>{
  const app=start(TWO), i=await invoice(app);await app.fill('invoiceCancel',['so',i.id]);
  assert.deepEqual([last(app).status,last(app).no],['Cancelled','INV/2026/00001']);
  assert.equal(app.calc('salesInvoiceStatus',so(app)),'To invoice');
  assert.equal((await invoice(app)).no,'INV/2026/00002');
});
await test('an invoice with a payment cannot be cancelled',async()=>{
  const app=start(TWO), i=await invoice(app);await pay(app,i,10);
  await assert.rejects(app.fill('invoiceCancel',['so',i.id]),/cannot be cancelled/);
});
await test('a draft invoice can be deleted',async()=>{
  const app=start(TWO);await app.fill('invoiceCreate',['so'],{kind:'all'});await app.fill('invoiceCancel',['so',last(app).id]);
  assert.equal(so(app).invoices.length,0);
});

/* deliver 10 posts, invoice them (edit: change the draft first), 3 come back */
async function returned(price,edit){
  const app=start([{sku:'post',qty:10,price}]);await app.fill('salesDeliver',['so'],{ref:'DN-1',location:'store',qty0:10});
  await app.fill('invoiceCreate',['so'],{kind:'all'});if(edit)await app.fill('invoiceEdit',['so',last(app).id],edit);
  await app.act('invoicePost','so',last(app).id);
  await app.fill('returnEdit',['so'],{q0:3,reason:'Wrong size'});
  await app.fill('creditCreate',['so',so(app).returns[0].id]);
  return app;
}
await test('a credit note refunds what came back, with VAT, first as a draft',async()=>{
  const app=await returned(60), c=()=>so(app).credits[0];
  assert.deepEqual([c().no,c().status,...money(app,c()).slice(0,3)],['RINV/2026/00001','Draft',180,9,189]);
  await app.fill('creditPost',['so',c().id]);
  assert.equal(c().status,'Posted');
  await assert.rejects(app.fill('creditPost',['so',c().id]),/already posted/);
  await assert.rejects(app.fill('creditCreate',['so',so(app).returns[0].id]),/already has a credit note/);
});
await test('a credit note never refunds more pieces than were invoiced',async()=>{
  const app=await returned(60,{q0:2});assert.equal(so(app).credits[0].lines[0].qty,2);
});
await knownBug('a credit note refunds the price on the invoice (invoiced at 50, order says 60: 3 x 50 = 150)',async()=>{
  const app=await returned(60,{p0:50});assert.equal(app.calc('invSub',so(app).credits[0]),150);
});
finish();
