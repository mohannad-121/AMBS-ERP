/* The real server function (supabase/functions/ambs-erp/index.js) runs here in Node against a small database in memory: no network, no Supabase.
   What may a save do to confirmed invoices, credit notes, vendor bills and their payments? */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openApp,order,purchase,demo,test,finish,TODAY,LEGACY} from './lib/erp.mjs';

const people={'owner@x.ae':'owner','admin@x.ae':'admin','staff@x.ae':'staff','ops@x.ae':'staff','sales@x.ae':'staff','acc@x.ae':'staff'};
const db={revision:1,snapshot:null,backups:[],fail:''}, copy=x=>x===undefined?x:structuredClone(x);
const calls={
  read:a=>people[a.p_email]?{revision:db.revision,snapshot:copy(db.snapshot),role:people[a.p_email]}:null,
  write(a){if(a.p_expected!==db.revision)return null;db.snapshot=copy(a.p_snapshot);return ++db.revision;},
  backup_now(){db.backups.push({id:db.backups.length+1,snapshot:copy(db.snapshot)});return true;},
  backup_restore(a){const b=db.backups.find(x=>x.id===a.p_id);if(!b)return null;db.snapshot=copy(b.snapshot);return ++db.revision;},
  member:a=>people[a.p_email]||null, pictures_missing:()=>[]
};
globalThis.fetch=async(url,init={})=>{
  const path=new URL(url).pathname, op=path.match(/ambs_erp_(\w+)$/)?.[1];
  if(path.endsWith('/auth/v1/user')){const email=init.headers.Authorization.slice(7);return Response.json({id:'u-'+email,email,email_confirmed_at:'2026-01-01'});}
  if(path.endsWith('/auth/v1/settings'))return Response.json({mailer_autoconfirm:false});
  if(op===db.fail)return Response.json({},{status:500});
  return Response.json(op&&calls[op]?calls[op](JSON.parse(init.body)):null);
};
let serve;globalThis.Deno={env:{get:k=>({SUPABASE_URL:'http://db.local',SUPABASE_SERVICE_ROLE_KEY:'k',SUPABASE_ANON_KEY:'k'})[k]},serve:f=>{serve=f;}};
const quiet=console.error;console.error=()=>{};
await import('../supabase/functions/ambs-erp/index.js');
const BOOKS=globalThis.AMBS_BOOKS;
const ask=async(who,method,body,path='')=>{const r=await serve(new Request('http://fn.local/ambs-erp'+path,{method,headers:{Authorization:'Bearer '+who,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}));
  return {status:r.status,...await r.json()};};
/* one person opens AMBS, changes something and saves it, like the website does */
async function save(who,change){
  const got=await ask(who,'GET');assert.equal(got.status,200,got.message);change(got.snapshot.state);
  return ask(who,'PUT',{revision:got.revision,snapshot:got.snapshot});
}
const allowed=async(who,change)=>{const r=await save(who,change);assert.equal(r.status,200,r.message);return db.snapshot.state;};
const refused=async(who,change,words)=>{const before=JSON.stringify(db.snapshot), r=await save(who,change);
  assert.equal(r.status,422,'This save was accepted.');assert.match(r.message,words);assert.equal(JSON.stringify(db.snapshot),before);};

/* a workspace with every kind of confirmed document */
const line=(sku,qty,price,ln=0)=>({sku,ln,qty,price}), at='2026-12-02T08:00:00.000Z', pay=(id,amount,more={})=>({id,date:'2026-12-03',amount,method:'Bank',ref:'TT',at,by:'T',...more});
const inv=(n,status,payments=[],more={})=>({id:'i'+n,no:status==='Draft'?'':'INV/2026/0000'+n,status,date:'2026-12-02',due:'',vat:5,lines:[line('post',2,100)],payments,at,by:'T',...(status==='Draft'?{}:{postedAt:at,postedBy:'T'}),...more});
const bill=(n,status,payments=[],more={})=>({...inv(n,status,payments),id:'b'+n,no:status==='Draft'?'':'BILL/2026/0000'+n,ref:'V'+n,lines:[line('post',2,40)],...more});
const base=()=>{
  const s=openApp(demo()).state, plain=JSON.parse(JSON.stringify(s));
  plain.settings.roles={'ops@x.ae':'Operations','sales@x.ae':'Sales','acc@x.ae':'Accounts'};
  plain.sales=[order([{sku:'post',qty:20,price:100,delivered:12}],{invoices:[inv(1,'Posted'),inv(2,'Posted',[pay('p1',50,{pending:true})]),inv(3,'Draft'),inv(4,'Cancelled',[],{cancelledAt:at,cancelledBy:'T'})],
      credits:[{id:'c1',no:'RINV/2026/00001',date:'2026-12-04',vat:5,lines:[line('post',1,100)],status:'Posted',at,by:'T',returnId:'r1'},{id:'c2',no:'RINV/2026/00002',date:'2026-12-04',vat:5,lines:[line('post',1,100)],status:'Draft',at,by:'T',returnId:'r2'}]}),
    order([{sku:'post',qty:1,price:100}],{id:'so2',no:'S00002'}),
    order([{sku:'post',qty:5,price:100}],{id:'soX',no:'S00003',example:true,invoices:[inv(5,'Posted',[pay('p5',10)])]})];
  plain.purchases=[purchase([{sku:'post',qty:20,price:40,received:10}],{bills:[bill(1,'Posted'),bill(2,'Posted',[pay('p2',30)]),bill(3,'Draft')]}),
    purchase([{sku:'post',qty:5,price:40,received:5}],{id:'po2',no:'P00002',partnerId:'abroad',bills:[bill(4,'Posted',[],{vat:0,rc:true,rcBase:88})]})];
  const moves=[['salesId','so',-12],['purchaseId','po',10],['purchaseId','po2',5]];                          // the stock moves behind the deliveries and receipts
  for(const [key,id,delta] of moves)plain.events.push({id:'m-'+id,type:delta>0?'Purchase receipt':'Delivery',at,by:'T',note:'',reference:'R1',partnerId:{so:'cust',po:'vend',po2:'abroad'}[id],siteId:'',[key]:id,lines:[{sku:'post',location:'store',delta}]});
  return plain;
};
const reset=(change=()=>{})=>{const state=base();BOOKS.freeze(state);change(state);db.snapshot={state,legacy:Object.fromEntries(LEGACY.map(k=>[k,[]]))};db.revision++;db.backups=[];db.fail='';};
const I=(s,id)=>s.sales.flatMap(o=>o.invoices||[]).find(x=>x.id===id), B=(s,id)=>s.purchases.flatMap(o=>o.bills||[]).find(x=>x.id===id), C=(s,id)=>s.sales[0].credits.find(x=>x.id===id);
const post=(d,no)=>Object.assign(d,{status:'Posted',no,postedAt:at,postedBy:'T'});

/* ---- refused, for everybody: the owner too ---- */
for(const who of ['staff@x.ae','owner@x.ae'])await test('refused for '+who.split('@')[0]+': changing a confirmed invoice, bill or credit note',async()=>{
  reset();
  for(const [pick,ids,word] of [[I,['i1','i2','i4'],/invoice/],[B,['b1','b2'],/vendor bill/],[C,['c1'],/credit note/]])for(const id of ids){
    await refused(who,s=>{pick(s,id).no='INV/2026/09999';},word);
    await refused(who,s=>{pick(s,id).date='2026-11-30';},word);
    await refused(who,s=>{pick(s,id).vat=0;},word);
    await refused(who,s=>{pick(s,id).lines[0].price=1;},word);
    await refused(who,s=>{pick(s,id).lines[0].qty=3;},word);
    await refused(who,s=>{pick(s,id).lines.push(line('post',1,5));},word);
    await refused(who,s=>{pick(s,id).sums.vat+=0.01;pick(s,id).sums.total+=0.01;},word);
    await refused(who,s=>{pick(s,id).status='Draft';},word);
  }
  await refused(who,s=>{I(s,'i4').status='Posted';},/status/);
  await refused(who,s=>{C(s,'c1').status='Cancelled';},/status/);
});
await test('refused: deleting a confirmed document, its order or its purchase, or moving it to another company',async()=>{
  reset();const who='owner@x.ae';
  await refused(who,s=>{s.sales[0].invoices=s.sales[0].invoices.filter(i=>i.id!=='i1');},/cannot be deleted/);
  await refused(who,s=>{s.sales[0].credits=[];},/cannot be deleted/);
  await refused(who,s=>{delete s.purchases[0].bills;},/cannot be deleted/);
  await refused(who,s=>{s.sales=s.sales.filter(o=>o.id!=='so');},/S00001 .*cannot be deleted/);
  await refused(who,s=>{s.purchases=s.purchases.filter(o=>o.id!=='po');},/P00001 .*cannot be deleted/);
  await refused(who,s=>{s.sales=[];s.purchases=[];},/cannot be deleted/);               // not a full "Clear data": the stock stays
  await refused(who,s=>{s.sales[0].partnerId='vend';},/company/);
  await refused(who,s=>{s.sales[0].example=true;},/example/);
});
await test('refused: cancelling with payments; changing, deleting or un-reconciling a payment',async()=>{
  reset();const who='owner@x.ae', stop=d=>Object.assign(d,{status:'Cancelled',cancelledAt:at,cancelledBy:'T'});
  await refused(who,s=>{stop(I(s,'i2'));},/has a payment/);
  await refused(who,s=>{stop(I(s,'i2')).payments=[];},/has a payment/);
  await refused(who,s=>{stop(B(s,'b2'));},/has a payment/);
  for(const pick of [s=>I(s,'i2'),s=>B(s,'b2')]){
    await refused(who,s=>{pick(s).payments=[];},/cannot be deleted/);
    await refused(who,s=>{pick(s).payments[0].amount=5;},/cannot be changed/);
    await refused(who,s=>{pick(s).payments[0].date='2026-12-09';},/cannot be changed/);
    await refused(who,s=>{pick(s).payments[0]={...pay('new',50)};},/cannot be changed/);
  }
  await refused(who,s=>{const p=I(s,'i2').payments[0];delete p.pending;p.reconciledAt=at;p.amount=60;},/cannot be changed/);
  await refused(who,s=>{I(s,'i2').payments.push(pay('p9',500));},/more than its total/);
  await refused(who,s=>{I(s,'i4').payments.push(pay('p9',5));},/confirmed document/);
});
await test('refused: wrong amounts at confirmation, and documents that were never a draft',async()=>{
  reset();
  await refused('staff@x.ae',s=>{post(I(s,'i3'),'INV/2026/00006').sums={sub:200,vat:9.99,total:209.99};},/not right/);
  await refused('staff@x.ae',s=>{post(I(s,'i3'),'INV/2026/00006').sums={sub:200,vat:10,total:210};I(s,'i3').lines[0].price=90;},/not right/);
  await refused('staff@x.ae',s=>{s.sales[1].invoices=[inv(7,'Posted')];},/never a draft/);
  await refused('staff@x.ae',s=>{post(I(s,'i3'),'INV/2026/00006').payments=[pay('p9',5)];},/Confirm the invoice/);
});

/* ---- reversing a payment ---- */
const back=(p,who,more={})=>({id:'rev-'+p.id,reverses:p.id,date:'2026-12-10',amount:-p.amount,method:p.method,ref:p.ref,reason:'Bounced cheque',at,by:'T',user:who,...more});
const reverse=(pick,who,more)=>s=>{const d=pick(s);d.payments.push(back(d.payments[0],who,more));};
const i2=s=>I(s,'i2'), b2=s=>B(s,'b2');
await test('reverse a payment: owner, administrator and Accounts only, checked on the server',async()=>{
  for(const who of ['staff@x.ae','ops@x.ae','sales@x.ae']){reset(s=>{s.sales[0].owner='sales@x.ae';});const old=JSON.stringify([i2(db.snapshot.state),b2(db.snapshot.state)]), got=await ask(who,'GET'), st=got.snapshot.state;
    for(const pick of [i2,b2]){const d=pick(st);if(d)d.payments=[...(d.payments||[]),back(pick(db.snapshot.state).payments[0],who)];}
    await ask(who,'PUT',{revision:got.revision,snapshot:got.snapshot});assert.equal(JSON.stringify([i2(db.snapshot.state),b2(db.snapshot.state)]),old,who);}
  reset();await refused('staff@x.ae',reverse(i2,'staff@x.ae'),/Only the owner, an administrator or the Accounts role/);await refused('staff@x.ae',reverse(b2,'staff@x.ae'),/Only the owner/);
  for(const who of ['owner@x.ae','admin@x.ae','acc@x.ae']){reset();const first=copy(i2(db.snapshot.state).payments[0]);await allowed(who,reverse(i2,who));
    const s=await allowed(who,reverse(b2,who));assert.deepEqual(i2(s).payments[0],first);assert.deepEqual([i2(s).payments[1].amount,b2(s).payments[1].amount,i2(s).payments[1].user],[-50,-30,who]);}
});
await test('refused: a second reversal, a wrong one, changing one, reconciling a reversed payment',async()=>{
  const who='acc@x.ae';reset();
  for(const [more,words] of [[{amount:-49},/not right/],[{amount:50},/not right/],[{method:'Cash'},/not right/],[{reverses:'nothing'},/not on invoice/],[{reason:'x'},/reason/],[{reason:undefined},/reason/],[{date:'2026-12-01'},/date/],[{date:'2030-01-01'},/date/],[{user:'owner@x.ae'},/who did it/],[{by:''},/who did it/]])
    await refused(who,reverse(i2,who,more),words);
  await refused(who,s=>{reverse(i2,who)(s);i2(s).payments.push(back(i2(s).payments[0],who,{id:'again'}));},/not right/);
  await refused(who,s=>{reverse(i2,who)(s);i2(s).payments.shift();},/cannot be/);
  await allowed(who,reverse(i2,who));
  await refused(who,s=>{i2(s).payments.push(back(i2(s).payments[0],who,{id:'again'}));},/already reversed/);
  await refused(who,s=>{const r=i2(s).payments[1];i2(s).payments.push(back({...r},who,{reverses:r.id}));},/not on invoice/);
  await refused('owner@x.ae',s=>{i2(s).payments.pop();},/cannot be deleted/);
  await refused('owner@x.ae',s=>{i2(s).payments[1].reason='Other';},/cannot be changed/);
  await refused(who,s=>{const p=i2(s).payments[0];delete p.pending;p.reconciledAt=at;},/cannot be reconciled/);
});
await test('all payments reversed: pay again, or cancel; a posted credit note still blocks the cancelling',async()=>{
  const who='acc@x.ae', stop=d=>Object.assign(d,{status:'Cancelled',cancelledAt:at,cancelledBy:'T'});
  reset();await allowed(who,reverse(i2,who));await allowed(who,reverse(b2,who));
  let s=await allowed('staff@x.ae',x=>{stop(i2(x));stop(b2(x));});assert.deepEqual([i2(s).status,b2(s).status,i2(s).payments.length],['Cancelled','Cancelled',2]);
  await refused('owner@x.ae',x=>{i2(x).payments.push(pay('late',5));},/confirmed document/);
  await refused('staff@x.ae',x=>{stop(I(x,'i1'));},/credit note/);                                          // c1 refunds a piece that only i1 bills now
  const file=copy(s);await allowed('admin@x.ae',x=>{for(const k of ['sales','purchases','events'])x[k]=[];}); // a backup with a cancelled, reversed invoice comes back
  s=await allowed('admin@x.ae',x=>{for(const k of ['sales','purchases','events'])x[k]=file[k];});assert.deepEqual(i2(s),i2(file));
  reset();await allowed(who,reverse(i2,who));s=await allowed('staff@x.ae',x=>{i2(x).payments.push(pay('right',210));});assert.equal(i2(s).payments.length,3);
});

/* ---- allowed ---- */
await test('allowed: confirm a draft; the server checks or fills in the saved amounts',async()=>{
  reset();let s=await allowed('staff@x.ae',x=>{BOOKS.seal(x,x.sales[0],post(I(x,'i3'),'INV/2026/00006'));});
  assert.deepEqual(I(s,'i3').sums,{sub:200,vat:10,total:210});
  s=await allowed('staff@x.ae',x=>{post(B(x,'b3'),'BILL/2026/00006');post(C(x,'c2'),C(x,'c2').no);});    // a page of the older website
  assert.deepEqual([B(s,'b3').sums,C(s,'c2').sums],[{sub:80,vat:4,total:84},{sub:100,vat:5,total:105}]);
  s=await allowed('staff@x.ae',x=>{delete B(x,'b3').sums;x.sales[1].terms='x';});                        // and its next save
  assert.equal(B(s,'b3').sums.total,84);
});
await test('allowed: edit or delete a draft, add a payment, reconcile it, cancel without payments, new credit note',async()=>{
  reset();const who='staff@x.ae';
  let s=await allowed(who,x=>{I(x,'i3').lines[0].price=70;B(x,'b3').vat=0;});assert.equal(I(s,'i3').lines[0].price,70);
  s=await allowed(who,x=>{I(x,'i1').payments.push(pay('n1',210,{pending:true}));B(x,'b1').payments.push(pay('n2',84));});assert.equal(I(s,'i1').payments.length,1);
  s=await allowed(who,x=>{for(const p of [I(x,'i1').payments[0],I(x,'i2').payments[0]]){delete p.pending;p.reconciledAt=at;p.reconciledBy='T';}});assert(!I(s,'i2').payments[0].pending);
  s=await allowed(who,x=>{x.sales[0].invoices=x.sales[0].invoices.filter(i=>i.id!=='i3');x.purchases[0].bills=x.purchases[0].bills.filter(b=>b.id!=='b3');});assert(!I(s,'i3'));
  s=await allowed(who,x=>{x.sales[0].credits.push({...C(x,'c2'),id:'c3',no:'RINV/2026/00003',returnId:'r3'});});assert(C(s,'c3'));
  reset();s=await allowed(who,x=>{for(const d of [I(x,'i1'),B(x,'b1')])Object.assign(d,{status:'Cancelled',cancelledAt:at,cancelledBy:'T'});});
  assert.deepEqual([I(s,'i1').status,B(s,'b1').status],['Cancelled','Cancelled']);
  await allowed(who,x=>{x.sales=x.sales.filter(o=>o.id!=='so2');x.sales[0].reference='PO-2';});            // an order without confirmed documents, other fields
});
await test('allowed: Clear data and backup import for administrators only',async()=>{
  const clear=s=>{for(const k of ['sales','purchases','events'])s[k]=[];};
  reset();await refused('staff@x.ae',clear,/cannot be deleted/);
  let s=await allowed('admin@x.ae',clear);assert.equal(s.sales.length,0);
  const file=base(), bring=x=>{x.sales=structuredClone(file.sales);x.purchases=structuredClone(file.purchases);x.events=structuredClone(file.events);};
  await refused('staff@x.ae',bring,/never a draft/);
  s=await allowed('admin@x.ae',bring);assert.deepEqual([I(s,'i1').sums.total,B(s,'b4').sums.rcVat],[210,4.4]);
});
await test('allowed: practice records (worked example, Guide) are removed whole by anybody',async()=>{
  reset();const s=await allowed('staff@x.ae',x=>{x.sales=x.sales.filter(o=>!o.example);});assert.equal(s.sales.length,2);
  reset();await refused('staff@x.ae',x=>{I(x,'i5').lines[0].price=1;},/cannot be changed/);
});
await test('Operations saves without seeing the bills: they stay complete',async()=>{
  reset();const before=JSON.stringify(db.snapshot.state.purchases.map(p=>p.bills)), got=await ask('ops@x.ae','GET');
  assert(!JSON.stringify(got.snapshot.state.purchases).includes('"sums"'));
  const s=await allowed('ops@x.ae',x=>{x.purchases[0].notes='Call the vendor';});
  assert.equal(JSON.stringify(s.purchases.map(p=>p.bills)),before);
});
await test('Sales: a salesman who cancels his order keeps its confirmed and cancelled invoices',async()=>{
  reset(s=>{s.sales[0].salesperson='sales@x.ae';s.sales[0].owner='sales@x.ae';s.sales=[s.sales[0]];s.partners.forEach(p=>{p.owner='sales@x.ae';p.salesperson='sales@x.ae';});});
  const s=await allowed('sales@x.ae',x=>{x.sales[0].reference='PO-9';});
  assert.deepEqual(['i1','i2','i4'].map(id=>!!I(s,id)),[true,true,true]);
  reset(s=>{Object.assign(s.sales[1],{owner:'sales@x.ae',invoices:[inv(6,'Cancelled',[],{lines:[line('post',1,100)],cancelledAt:at,cancelledBy:'T',sums:{sub:100,vat:5,total:105}})]});s.partners.forEach(p=>{p.owner='sales@x.ae';});});
  assert.equal(I(await allowed('sales@x.ae',x=>{x.sales.find(o=>o.id==='so2').status='Cancelled';}),'i6')?.status,'Cancelled');
});
await test('demo data: added with saved amounts, removed again',async()=>{
  reset();const real=JSON.stringify(db.snapshot.state.sales[0].invoices);
  let r=await ask('owner@x.ae','POST',{op:'demo',on:true,full:true},'/crm');assert.equal(r.status,200,r.message);
  assert(db.snapshot.state.sales.some(o=>o.demo&&o.invoices?.length));assert.equal(BOOKS.pending(db.snapshot.state),0);
  await allowed('owner@x.ae',x=>{x.sales[0].reference='PO-3';});
  r=await ask('owner@x.ae','POST',{op:'demo',on:false},'/crm');assert.equal(r.status,200,r.message);
  assert(!db.snapshot.state.sales.some(o=>o.demo));assert.equal(JSON.stringify(db.snapshot.state.sales.find(o=>o.id==='so').invoices),real);
});

await test('refused: removing a real order with a confirmed invoice together with the demo data',async()=>{
  reset();let r=await ask('owner@x.ae','POST',{op:'demo',on:true,full:true},'/crm');assert.equal(r.status,200,r.message);
  const real=o=>{const sku=db.snapshot.state.parts.find(p=>p.demo).id;return order([{sku,qty:1,price:10}],{id:'real',no:'S00077',invoices:o});};
  await allowed('owner@x.ae',x=>{x.sales.push(real([{...inv(77,'Posted'),no:'INV/2026/00077',lines:[{sku:real([]).lines[0].sku,ln:0,qty:1,price:10}]}]));});
  r=await ask('owner@x.ae','POST',{op:'demo',on:false,also:['real']},'/crm');assert.equal(r.status,422);assert.match(r.message,/S00077 is a real order/);assert(db.snapshot.state.sales.some(o=>o.id==='real'));
});

/* ---- the one-time step ---- */
const strip=s=>{BOOKS.each(s,d=>{delete d.sums;});delete s.settings.amountsSaved;}, shown=s=>{const app=openApp(s), out={};for(const o of [...s.sales,...s.purchases])for(const d of [...o.invoices||[],...o.credits||[],...o.bills||[]])out[d.id]=[app.calc('invSub',d),app.calc('invVat',d),app.calc('invTotal',d)];return out;};
await test('one-time step: takes a backup, saves the amounts shown today, runs once',async()=>{
  reset(strip);const old=copy(db.snapshot), before=shown(old.state);
  await ask('staff@x.ae','GET');assert.equal(BOOKS.pending(db.snapshot.state),9);                          // staff never start it
  const r=db.revision, got=await ask('owner@x.ae','GET');
  assert.equal(got.revision,r+1);assert.equal(BOOKS.pending(db.snapshot.state),0);assert.deepEqual(shown(db.snapshot.state),before);
  assert.deepEqual(db.backups.map(b=>b.snapshot),[old]);
  const only=copy(db.snapshot);strip(only.state);assert.deepEqual(only,old);                                 // nothing else changed
  await ask('owner@x.ae','GET');assert.equal(db.revision,r+1);assert.equal(db.backups.length,1);
  // undo: go back to the backup; the next opening by an administrator does the step again
  const back=await ask('owner@x.ae','POST',{op:'restore',id:1},'/backups');assert.equal(back.status,200,back.message);assert.deepEqual(db.snapshot,old);
  await ask('admin@x.ae','GET');assert.equal(BOOKS.pending(db.snapshot.state),0);
});
await test('one-time step: when the backup fails nothing is changed and AMBS still opens',async()=>{
  reset(strip);db.fail='backup_now';const old=copy(db.snapshot), got=await ask('owner@x.ae','GET');
  assert.equal(got.status,200);assert.deepEqual(db.snapshot,old);
  await allowed('staff@x.ae',x=>{I(x,'i1').payments.push(pay('n1',10));});
});
/* ---- rounding: 171.50 at 5% = 8.575 ---- */
const halves=[171.5,1.7,34.3,4.1,8.3,1023.1,2.5,100], oldRule=x=>Math.round(x*100)/100;                      // the formula the app had, written out here
await test('rounding: old confirmed totals stay the same, drafts and new documents use the correct rule',async()=>{
  reset(s=>{strip(s);
    s.sales=halves.flatMap((price,k)=>['Posted','Cancelled','Draft'].map((st,j)=>order([{sku:'post',qty:1,price}],{id:'h'+k+j,no:'H'+k+j,status:'Confirmed',
      invoices:[{...inv(k*3+j+1,st),id:'x'+k+j,no:st==='Draft'?'':'INV/2026/'+String(k*3+j+1).padStart(5,'0'),lines:[line('post',1,price)]}]})));
    s.sales.push(order([{sku:'post',qty:1,price:171.5}],{id:'q',no:'Q1',status:'Draft'}));s.events=s.events.filter(e=>!e.salesId);
    s.purchases[1].bills[0].rcBase=171.5;});
  assert.deepEqual(['x00','x02'].map(id=>BOOKS.amounts(I(db.snapshot.state,id)).vat),[8.57,8.58]);               // before the step has run: the old invoice, a draft
  const before=copy(db.snapshot.state);await ask('owner@x.ae','GET');const app=openApp(db.snapshot.state);let differ=0;
  for(const o of before.sales.filter(o=>o.id!=='q')){const d=o.invoices[0], price=d.lines[0].price, vat=oldRule(price*5/100), now=app.row('sales',o.id);
    assert.equal(app.calc('salesVat',now),vat,o.no);assert.equal(app.calc('round2',app.calc('salesTotal',now)+app.calc('salesVat',now)),oldRule(price+vat));
    if(d.status!=='Draft'){assert.deepEqual([app.calc('invSub',now.invoices[0]),app.calc('invVat',now.invoices[0]),app.calc('invTotal',now.invoices[0])],[oldRule(price),vat,oldRule(price+vat)]);if(vat===8.57)differ++;}
    else if(price===171.5)assert.equal(app.calc('invVat',now.invoices[0]),8.58);}
  assert.equal(differ,2);assert.equal(B(app.state,'b4').sums.rcVat,8.57);assert.equal(app.calc('salesVat',app.row('sales','q')),8.58);
  // the list for the accountant: the confirmed invoice and the import bill, not the cancelled one; it changes nothing
  const kept=JSON.stringify(app.state), list=app.calc('vatDiffRows');assert(list.some(r=>r[1]==='INV/2026/00001'&&r[5]===8.57&&r[6]===8.58&&r[7]===0.01));assert(list.some(r=>r[1]==='BILL/2026/00004'));
  assert(!list.some(r=>r[1]==='INV/2026/00002'));assert.equal(JSON.stringify(app.state),kept);
  // confirming the draft now saves the correct VAT; the wrong one is refused, and an older page that would print 8.57 must reload
  await refused('staff@x.ae',s=>{post(I(s,'x02'),'INV/2026/00090');},/Reload the page/);
  await refused('staff@x.ae',s=>{post(I(s,'x02'),'INV/2026/00090').sums={sub:171.5,vat:8.57,total:180.07};},/not right/);
  assert.deepEqual(I(await allowed('staff@x.ae',s=>{BOOKS.seal(s,s.sales.find(o=>o.id==='h02'),post(I(s,'x02'),'INV/2026/00090'));}),'x02').sums,{sub:171.5,vat:8.58,total:180.08});
  // the mark of an old order cannot be put on another order, and goes when its prices change
  const s=await allowed('staff@x.ae',x=>{delete x.sales.find(o=>o.id==='h00').oldRound;x.sales.find(o=>o.id==='q').oldRound=true;});
  assert.equal(s.sales.find(o=>o.id==='h00').oldRound,true);assert(!s.sales.find(o=>o.id==='q').oldRound);
});
await test('a new, empty workspace opens and takes its first save',async()=>{
  reset();const first=db.snapshot;db.snapshot=null;assert.equal(BOOKS.freeze(null),0);assert.equal(BOOKS.pending(null),0);
  const got=await ask('owner@x.ae','GET');assert.equal(got.status,200,got.message);
  const r=await ask('owner@x.ae','PUT',{revision:got.revision,snapshot:first});assert.equal(r.status,200,r.message);
});
/* ---- vendor advances, landed costs, journal entries: saved is saved, a mistake is reversed ---- */
const adv=(id,type,amount,more={})=>({id,type,date:'2026-12-01',amount,method:'Bank',ref:'TT',at,by:'T',...more});
const extras=s=>{const p=s.purchases[0];p.advances=[adv('a1','Advance',300),adv('a2','Refund',50)];p.landed=[{id:'l1',kind:'Freight',amount:100,date:'2026-12-02',vendor:'',ref:'',split:'value',at,by:'T'}];
  s.journals=[{id:'j1',no:'JV/2026/00001',date:'2026-11-30',memo:'Rent',lines:[{account:'6100',debit:500,credit:0,note:''},{account:'1010',debit:0,credit:500,note:''}],by:'T',at,updated:at}];};
const undo=(who,reverses,more)=>({id:'r-'+reverses,reverses,date:'2026-12-10',reason:'Typing mistake',at,by:'T',user:who,...more});
const UNDO={a1:(s,w,m)=>s.purchases[0].advances.push(undo(w,'a1',{type:'Refund',amount:300,method:'Bank',ref:'',...m})),a2:(s,w,m)=>s.purchases[0].advances.push(undo(w,'a2',{type:'Advance',amount:50,method:'Bank',ref:'',...m})),
  l1:(s,w,m)=>s.purchases[0].landed.push(undo(w,'l1',{kind:'Freight',amount:-100,split:'value',vendor:'',ref:'',...m})),
  j1:(s,w,m)=>s.journals.push(undo(w,'j1',{no:'JV/2026/00002',memo:'Reversal of JV/2026/00001',lines:[{account:'6100',debit:0,credit:500},{account:'1010',debit:500,credit:0}],...m}))};
await test('refused for everybody: changing or deleting an advance, a landed cost or a journal entry, or its purchase',async()=>{
  reset(extras);
  for(const who of ['staff@x.ae','acc@x.ae','owner@x.ae']){
    await refused(who,s=>{s.purchases[0].advances[0].amount=1;},/vendor advance .*cannot be changed/);await refused(who,s=>{s.purchases[0].advances.pop();},/vendor advance .*cannot be deleted/);await refused(who,s=>{delete s.purchases[0].advances;},/cannot be deleted/);
    await refused(who,s=>{s.purchases[0].landed[0].amount=1;},/landed cost .*cannot be changed/);await refused(who,s=>{delete s.purchases[0].landed;},/landed cost .*cannot be deleted/);
    await refused(who,s=>{for(const l of s.journals[0].lines){if(l.debit)l.debit=1;else l.credit=1;}},/journal entry JV\/2026\/00001 cannot be changed/);await refused(who,s=>{s.journals[0].memo='x';},/cannot be changed/);await refused(who,s=>{s.journals=[];},/cannot be deleted/);
  }
  reset(s=>{s.purchases.push(purchase([{sku:'post',qty:1,price:40}],{id:'po9',no:'P00009',status:'Draft',advances:[adv('a9','Advance',10)]}));});
  await refused('owner@x.ae',s=>{s.purchases=s.purchases.filter(p=>p.id!=='po9');},/P00009 has a vendor advance/);
});
await test('reversed once, by the owner, administrators and Accounts only, with the right amount, reason and person',async()=>{
  for(const id of ['a2','l1','j1']){
    reset(extras);
    for(const who of ['staff@x.ae'])await refused(who,s=>UNDO[id](s,who),/Only the owner/);
    for(const [more,words] of [[{user:'admin@x.ae'},/who did it/],[{date:'2026-11-01'},/date must be/],[{date:'2099-01-01'},/date must be/],[{reason:'Because'},/not right/],[{amount:7,lines:[]},/not right|Invalid/],[{reverses:'nothing'},/does not exist/]])await refused('acc@x.ae',s=>UNDO[id](s,'acc@x.ae',more),words);
    await allowed('acc@x.ae',s=>UNDO[id](s,'acc@x.ae'));await refused('owner@x.ae',s=>UNDO[id](s,'owner@x.ae',{id:'again'}),/already reversed/);
    await refused('owner@x.ae',s=>UNDO[id](s,'owner@x.ae',{id:'again',reverses:'r-'+id}),/does not exist/);
  }
  reset(extras);await refused('owner@x.ae',s=>UNDO.a1(s,'owner@x.ae'),/More advance is used or refunded/);                         // 50 was refunded already
  await allowed('owner@x.ae',s=>UNDO.a2(s,'owner@x.ae'));await allowed('admin@x.ae',s=>UNDO.a1(s,'admin@x.ae'));
});
await test('the books after the reversals: advance, landed cost and journal entry are back at 0, debits = credits',async()=>{
  reset(extras);const app=()=>openApp(db.snapshot.state), b=()=>{const x=app();for(const e of x.calc('ledgerEntries',x.state))assert(Math.abs(e.lines.reduce((n,l)=>n+l[1]-l[2],0))<0.005,e.text);return Object.fromEntries(x.calc('accTotals',x.state,'','2099-12-31').map(a=>[a.code,a.close]));};
  await allowed('owner@x.ae',s=>{s.settings.company='AMBS Test 2';});                                                                    // the landed cost gets into the stock value
  const was=b();assert.deepEqual([was['1250'],was['5200'],was['6100'],was['2100']],[250,100,500,-100]);
  for(const id of ['a2','a1','l1','j1'])await allowed('acc@x.ae',s=>UNDO[id](s,'acc@x.ae'));
  const now=b();assert.deepEqual([now['1250'],now['5200'],now['6100'],now['2100']],[0,0,0,0]);assert.equal(now['1010']-was['1010'],750);assert(now['1400']<was['1400']);
});
await test('practice records with advances and journal entries are removed whole',async()=>{
  reset(s=>{extras(s);s.journals[0].example=true;s.purchases.push(purchase([{sku:'post',qty:1,price:40}],{id:'poX',no:'P00010',status:'Draft',example:true,advances:[adv('aX','Advance',10)]}));});
  const s=await allowed('staff@x.ae',x=>{x.journals=[];x.purchases=x.purchases.filter(p=>p.id!=='poX');});assert.equal(s.journals.length,0);
});

/* ---- the cost of stock movements ---- */
const COSTS=globalThis.AMBS_COSTS, move=(id,delta,more={})=>({id,type:'Record Stock Adjustment',at,by:'T',note:'Count',lines:[{sku:'post',location:'store',delta}],...more});
const ev=(s,id)=>s.events.find(e=>e.id===id), avg=()=>{const p=COSTS.pools(db.snapshot.state).get('post');return p.v/p.q;};
await test('Operations: no item costs are sent, and the server gives his movements their cost',async()=>{
  reset(s=>{extras(s);s.workcenters=[{id:'w',name:'Weld',rate:60,active:true}];});await allowed('owner@x.ae',s=>{s.settings.company='X';});assert(db.snapshot.state.events.some(COSTS.isValue));
  const got=await ask('ops@x.ae','GET'), seen=got.snapshot.state;assert.equal(got.status,200,got.message);
  for(const t of ['parts','materials','variants','workcenters'])assert.equal(seen[t].filter(r=>r.cost!=null||r.rate||r.ratePc||r.rateKg).length,0,t);
  assert(!/"(cost|addCost|workCost|subCost)":/.test(JSON.stringify(seen.events)));assert(!seen.events.some(COSTS.isValue));assert.equal(seen.purchases[0].lines[0].price,40);                    // the purchase price stays
  const was=copy(db.snapshot.state), a=avg(), s=await allowed('ops@x.ae',x=>{x.events.push(move('ops1',-3));x.parts.find(p=>p.id==='post').name='Post 2';x.parts.find(p=>p.id==='net').cost=1;});
  assert(Math.abs(ev(s,'ops1').lines[0].cost-a)<1e-6);assert.equal(s.parts.find(p=>p.id==='post').cost,40);assert.equal(s.parts.find(p=>p.id==='net').cost,100);assert.equal(s.parts.find(p=>p.id==='post').name,'Post 2');assert.equal(s.workcenters[0].rate,60);
  assert.deepEqual(s.events.slice(0,was.events.length),was.events);
  await allowed('ops@x.ae',x=>{x.events.push(move('ops2',2));});assert.equal(COSTS.pending(db.snapshot.state),0);
});
await test('a salesman receives no costs at all',async()=>{
  reset();const got=await ask('sales@x.ae','GET');assert.equal(got.status,200,got.message);assert(!/"(cost|addCost|workCost|subCost)":/.test(JSON.stringify(got.snapshot.state.events)));
});
await test('an open page of the older website: its movements get a cost, the saved costs stay, and it can save again',async()=>{
  reset();const old=await ask('staff@x.ae','GET'), page=copy(old.snapshot);for(const e of page.state.events)for(const l of e.lines)delete l.cost;delete page.state.settings.costsSaved;
  page.state.events.push(move('old1',-1));const r=await ask('staff@x.ae','PUT',{revision:old.revision,snapshot:page});assert.equal(r.status,200,r.message);
  assert.equal(ev(db.snapshot.state,'old1').lines[0].cost,40);assert(db.snapshot.state.settings.costsSaved);assert.equal(COSTS.pending(db.snapshot.state),0);
  page.state.purchases[0].landed=[{id:'lx',kind:'Freight',amount:10,date:'2026-12-02',vendor:'',ref:'',split:'value',at,by:'T'}];const r2=await ask('staff@x.ae','PUT',{revision:r.revision,snapshot:page});assert.equal(r2.status,200,r2.message);assert(ev(db.snapshot.state,'value:lx'));
  page.state.events.push(move('old2',-1));const r3=await ask('staff@x.ae','PUT',{revision:r2.revision,snapshot:page});assert.equal(r3.status,200,r3.message);assert(ev(db.snapshot.state,'value:lx'));     // it does not know this entry
});
await test('a movement still cannot be changed or removed, and a typed cost is ignored',async()=>{
  reset();for(const who of ['staff@x.ae','owner@x.ae']){await refused(who,s=>{s.events[0].lines[0].delta=1000;},/cannot be changed or removed/);await refused(who,s=>{s.events.splice(1,1);},/cannot be changed or removed|do not match/);}
  const s=await allowed('staff@x.ae',x=>{x.events[0].lines[0].cost=1;x.events.push(move('t1',5,{lines:[{sku:'post',location:'store',delta:5,cost:9999}]}));});assert.equal(s.events[0].lines[0].cost,40);assert.equal(ev(s,'t1').lines[0].cost,40);
});
await test('one-time step for stock costs: a backup first, no total changes, and nobody else can start it',async()=>{
  reset(s=>{delete s.settings.costsSaved;for(const e of s.events){delete e.est;for(const l of e.lines)delete l.cost;}s.parts.find(p=>p.id==='post').cost=40.337;});
  const look=s=>{const a=openApp(copy(s),{freeze:false});return JSON.stringify([a.calc('ledgerEntries',a.state),a.calc('accTotals',a.state,'','2026-11-30')]);}, was=look(db.snapshot.state);
  await ask('staff@x.ae','GET');assert(!db.snapshot.state.settings.costsSaved);const mid=await allowed('staff@x.ae',s=>{s.events.push(move('m1',1));});assert.equal(ev(mid,'m1').lines[0].cost,undefined);const before=look(db.snapshot.state);
  await ask('owner@x.ae','GET');assert(db.snapshot.state.settings.costsSaved);assert.equal(db.backups.length,1);assert.equal(look(db.snapshot.state),before);assert.notEqual(was,before);
  await ask('owner@x.ae','GET');assert.equal(db.backups.length,1);
});
await test('a file that exists twice is the same in both places',()=>{
  for(const f of ['books.js','costs.js','privacy.js','demo.js'])assert.equal(readFileSync(new URL('../public/assets/'+f,import.meta.url),'utf8'),readFileSync(new URL('../supabase/functions/ambs-erp/'+f,import.meta.url),'utf8'),f);
});
console.error=quiet;
finish();
