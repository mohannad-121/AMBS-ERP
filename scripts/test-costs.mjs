/* Average cost: every stock movement keeps its cost, the ledger and the reports agree, and the past never changes. */
import assert from 'node:assert/strict';
import {openApp,demo,order,purchase,test,finish,TODAY} from './lib/erp.mjs';
import '../supabase/functions/ambs-erp/demo.js';

const COSTS=globalThis.AMBS_COSTS, cents=x=>Math.round(x*100), near=(a,b,text)=>assert(Math.abs(a-b)<0.005,(text||'')+' '+a+' is not '+b);
const pool=(app,sku)=>COSTS.pools(app.state).get(sku), last=app=>app.state.events.at(-1), acc=(app,to='2099-12-31')=>Object.fromEntries(app.calc('accTotals',app.state,'',to).map(a=>[a.code,a.close]));
const report=app=>app.calc('stockValueRows',app.state).reduce((n,r)=>n+(r.value||0),0);
function agree(app){for(const e of app.calc('ledgerEntries',app.state))assert.equal(cents(e.lines.reduce((n,l)=>n+l[1]-l[2],0)),0,e.text);assert.equal(cents(acc(app)['1400']),cents(report(app)),'ledger and stock value report');}
const buy=(id,lines,more={})=>purchase(lines,{id,no:'P-'+id,...more}), receive=(app,id,values)=>app.fill('receiptEdit',[id],{ref:'GRN-'+app.state.events.length,...values});
const sell=(app,id,values)=>app.fill('salesDeliver',[id],{ref:'DN-'+app.state.events.length,location:'store',...values});
const adjust=(app,sku,qty)=>app.fill('inventoryForm',['adjust'],{sku,location:'store',qty,notes:'Test',authorized:true});
const when=(app,at)=>app.change(s=>{s.events.at(-1).at=at+'T08:00:00.000Z';});          // the harness lives on one day; move the last movement
/* an item without any stock yet: the example of docs/phase-3-plan.md */
const fresh=(extra={})=>{const d=demo();d.parts.push({id:'red',code:'P-005',name:'SAFETY NET 3 LAYERS 4.3 X 3.1 M (RED)',unit:'PCS',source:'Purchased',active:true});return openApp({...d,...extra});};
const nets=()=>fresh({purchases:[buy('oct',[{sku:'red',qty:100,price:90}]),buy('nov',[{sku:'red',qty:100,price:110}])],sales:[order([{sku:'red',qty:120,price:200}])]});

await test('the example of the plan: 100 at 90 and 100 at 110; 120 delivered cost 12,000 and 80 are worth 8,000',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});await when(app,'2026-10-10');const oct=()=>acc(app,'2026-10-31')['1400'], was=oct();
  await receive(app,'nov',{qty0:100});await when(app,'2026-11-10');assert.equal(pool(app,'red').v,20000);
  await sell(app,'so',{qty0:120});assert.deepEqual([last(app).lines[0].cost,pool(app,'red').q,pool(app,'red').v],[100,80,8000]);agree(app);
  // another cost today changes nothing: not October, not November, not today
  const all=['2026-10-31','2026-11-30','2026-12-31'].map(d=>acc(app,d)['1400']);await app.change(s=>{s.parts.find(p=>p.id==='red').cost=500;});
  assert.deepEqual(['2026-10-31','2026-11-30','2026-12-31'].map(d=>acc(app,d)['1400']),all);assert.equal(oct(),was);agree(app);
});
await test('received in parts at different prices: the average moves with every receipt',async()=>{
  const app=nets();await receive(app,'oct',{qty0:10});await receive(app,'nov',{qty0:30});assert.equal(pool(app,'red').v/40,105);
  await sell(app,'so',{qty0:15});assert.equal(last(app).lines[0].cost,105);await receive(app,'nov',{qty0:70});near(pool(app,'red').v,25*105+70*110);agree(app);
});
await test('a transfer moves the value along; scrap and a count use the average',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});await receive(app,'nov',{qty0:100});const v=pool(app,'red').v;
  await app.fill('inventoryForm',['transfer'],{sku:'red',location:'store',to:'site-store',qty:30});assert.deepEqual([...last(app).lines].map(l=>l.cost).join(),'100,100');assert.equal(pool(app,'red').v,v);
  await app.fill('scrapForm',[],{sku:'red',qty:5,location:'store',why:'Damaged'});assert.equal(pool(app,'red').v,v-500);
  await adjust(app,'red',2);assert.equal(pool(app,'red').v,v-300);agree(app);
});
await test('a customer return comes back at what the delivery cost, not at today\'s average',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});await sell(app,'so',{qty0:20});await receive(app,'nov',{qty0:100});
  await app.fill('returnEdit',['so'],{q0:20,reason:'Wrong size'});assert.equal(last(app).lines[0].cost,90);assert.equal(pool(app,'red').v,20000);agree(app);
});
await test('damaged and repair returns: the value follows the pieces',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});await sell(app,'so',{qty0:20});
  await app.fill('returnEdit',['so'],{q0:5,c0:'Damaged',reason:'Broken'});near(pool(app,'red').v,80*90);await app.fill('returnEdit',['so'],{q0:5,c0:'Repair',reason:'Torn'});near(pool(app,'red').v,85*90);
  agree(app);
  await app.fill('returnRepair',['so',app.row('sales','so').returns.at(-1).id,0,true]);near(pool(app,'red').v,85*90);agree(app);
});
await test('a set: delivered as parts, returned whole, delivered again',async()=>{
  const app=openApp({...demo(),sales:[order([{sku:'kit',qty:8,price:300}])]}), was=report(app);await sell(app,'so',{qty0:5});assert.equal(cents(report(app)),cents(was-500));
  await app.fill('returnEdit',['so'],{q0:3,reason:'Cancelled job'});assert.equal(last(app).lines[0].cost,100);assert.equal(cents(report(app)),cents(was-200));agree(app);
  await sell(app,'so',{qty0:3});assert.equal(cents(report(app)),cents(was-500));agree(app);
});
await test('landed cost after part was sold: 1,000 on 100 pieces, 60 left: 600 in stock, 400 is cost of what was sold',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});await sell(app,'so',{qty0:40});const oct=()=>acc(app,'2026-12-20')['1400'], was=oct();
  await app.fill('landedAdd',['oct'],{amount:1000,kind:'Freight'});const e=last(app);assert(COSTS.isValue(e));assert.deepEqual(e.lines.map(l=>[l.delta,l.addCost]),[[0,600]]);
  assert.equal(pool(app,'red').v,60*100);assert.equal(oct(),was);const b=acc(app);assert.equal(b['5200'],1000);agree(app);
  await sell(app,'so',{qty0:10});assert.equal(last(app).lines[0].cost,100);
});
await test('landed costs of two purchases of one item: the pieces in stock are counted once',async()=>{
  const early=nets(), late=nets();                                                          // recorded at once, or only at the end: the same value
  for(const [app,first] of [[early,true],[late,false]]){const land=async id=>app.fill('landedAdd',[id],{amount:1000,kind:'Freight'});
    await receive(app,'oct',{qty0:100});if(first)await land('oct');await sell(app,'so',{qty0:50});await receive(app,'nov',{qty0:100});if(first)await land('nov');await sell(app,'so',{qty0:70});if(!first){await land('oct');await land('nov');}agree(app);}
  // 50 left of October, then 80 of 150 pieces stay: (4,500 + 500 + 11,000 + 1,000) x 80 / 150
  near(pool(early,'red').v,17000*80/150);near(pool(late,'red').v,17000*80/150);
});
await test('a landed cost is reversed after more was sold: the average is what it would have been without it',async()=>{
  const app=nets();app.asAccounts();await receive(app,'oct',{qty0:60});await app.fill('landedAdd',['oct'],{amount:1000,kind:'Freight'});await receive(app,'oct',{qty0:40});await sell(app,'so',{qty0:70});near(pool(app,'red').v,30*100);
  await app.fill('landedReverse',['oct',app.row('purchases','oct').landed[0].id],{reason:'Typing mistake'});near(pool(app,'red').v,30*90);agree(app);
});
await test('landed cost before the goods arrive: it goes into the cost of every receipt, once',async()=>{
  const app=nets();await app.fill('landedAdd',['oct'],{amount:1000,kind:'Freight'});assert.equal(last(app).lines[0].addCost,0);
  await receive(app,'oct',{qty0:60});assert.equal(last(app).lines[0].cost,100);await receive(app,'oct',{qty0:40});near(pool(app,'red').v,10000);
  await app.fill('landedAdd',['oct'],{amount:0.01,kind:'Other'});near(pool(app,'red').v,10000.01);agree(app);
});
await test('an item without a cost is listed, and its first known cost counts for the pieces already here',async()=>{
  const app=openApp(demo());await adjust(app,'nocost',10);assert.equal(last(app).lines[0].cost,null);const row=()=>app.calc('stockValueRows',app.state).find(r=>r.sku==='nocost');assert.equal(row().cost,null);agree(app);
  const was=report(app);await app.change(s=>{s.parts.find(p=>p.id==='nocost').cost=7;});assert.equal(row().cost,7);assert.equal(report(app),was+70);agree(app);
  await app.change(s=>{s.parts.find(p=>p.id==='nocost').cost=9;});assert.equal(row().cost,7);                                // only the first one
  const two=openApp({...demo(),purchases:[buy('b',[{sku:'nocost',qty:10,price:12}])]});await adjust(two,'nocost',10);await receive(two,'b',{qty0:10});assert.deepEqual([pool(two,'nocost').q,pool(two,'nocost').v],[20,240]);agree(two);
});
await test('no price on the purchase: the average is used, or the typed cost',async()=>{
  const app=openApp({...demo(),purchases:[buy('b',[{sku:'net',qty:10}])]});await receive(app,'b',{qty0:10});assert.equal(last(app).lines[0].cost,100);agree(app);
});
await test('practice records do not change the average of real goods',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});await app.change(s=>{s.events.push({id:'x1',type:'Record Stock Adjustment',at:TODAY+'T08:00:00.000Z',by:'T',note:'',example:true,lines:[{sku:'red',location:'store',delta:50}]});});
  await app.change(s=>{s.purchases.push({...buy('g',[{sku:'red',qty:100,price:900}]),example:true});});await receive(app,'g',{qty0:100});await app.change(s=>{s.events.at(-1).example=true;});
  await sell(app,'so',{qty0:20});assert.equal(last(app).lines[0].cost,90);
  await app.change(s=>{s.events=s.events.filter(e=>!e.example);s.purchases=s.purchases.filter(p=>!p.example);});assert.equal(pool(app,'red').v,80*90);agree(app);
});
await test('a part gets variants: the stock and its value move to the variant',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});
  await app.change(s=>{s.events.push({id:'c1',type:'Variant conversion',at:TODAY+'T08:00:00.000Z',by:'T',note:'x',lines:[{sku:'red',location:'store',delta:-100}]});s.variants.push({id:'red-l',partId:'red',code:'P-005-L',name:'Net (L)',size:'L',color:'',combo:{},unit:'PCS',image:'',active:true});
    s.events.push({id:'c2',type:'Variant conversion',at:TODAY+'T08:00:00.000Z',by:'T',note:'x',lines:[{sku:'red-l',location:'store',delta:100}]});});
  assert.deepEqual([pool(app,'red').v,pool(app,'red-l').v],[0,9000]);agree(app);
});
await test('goods received, billed in another month: the cost is in the month of the receipt',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});await when(app,'2026-10-10');await app.act('billCreate','oct');const p=()=>app.row('purchases','oct'), id=p().bills[0].id;
  assert.deepEqual([acc(app,'2026-10-31')['5000'],acc(app,'2026-10-31')['2050']],[9000,-9000]);
  await app.fill('billEdit',['oct',id],{date:'2026-11-05',q0:60,p0:92});await app.fill('billPost',['oct',id],{why:'Price went up'});   // above the purchase price: the reason is asked
  assert.deepEqual([acc(app,'2026-10-31')['5000'],acc(app,'2026-10-31')['2050']],[9000,-9000]);
  const nov=acc(app,'2026-11-30');assert.deepEqual([nov['5000'],nov['2050'],nov['2000']],[9000-5400+5520,-3600,-5796]);agree(app);
});
await test('the saved cost cannot be typed by an employee, changed later or removed',async()=>{
  const app=nets();await receive(app,'oct',{qty0:100});
  await app.change(s=>{s.events.push({id:'x1',type:'Record Stock Adjustment',at:TODAY+'T08:00:00.000Z',by:'T',note:'',lines:[{sku:'red',location:'store',delta:1,cost:5000,addCost:9}]});s.events.push({id:'value:fake',type:'Stock value',at:TODAY+'T08:00:00.000Z',by:'T',note:'',lines:[{sku:'red',location:'store',delta:0,cost:null,addCost:999}]});});
  assert.equal(pool(app,'red').v,101*90);
  await app.change(s=>{for(const e of s.events)for(const l of e.lines){l.cost=1;delete l.addCost;}});assert.equal(pool(app,'red').v,101*90);
  await app.change(s=>{for(const e of s.events)for(const l of e.lines)delete l.cost;});assert.equal(pool(app,'red').v,101*90);                                      // an open page of the older website
});
await test('today\'s cost of the server = unitCost of the website, for every item of the demo data',async()=>{
  const app=openApp(demo());app.asBoss();await app.change(s=>{globalThis.AMBS_DEMO.fill(s,[],TODAY+'T08:00:00.000Z',TODAY);globalThis.AMBS_BOOKS.sealDemo(s);});
  const now=COSTS.today(app.state);let made=0;for(const t of ['materials','parts','variants','products'])for(const r of app.state[t]){const a=now(r.id), b=app.calc('unitCost',app.state,r.id);assert(a===b||Math.abs(a-b)<1e-9,r.code+': '+a+' / '+b);if(r.source==='Manufactured')made++;}
  assert(made>3);assert(app.state.events.every(e=>e.lines.every(l=>l.cost!==undefined)));assert.equal(cents(acc(app)['1400']),cents(report(app)));
});
await test('one-time step: no report changes on that day, estimated costs are marked, and it runs once',async()=>{
  const d=demo();delete d.settings.costsSaved;d.purchases=[buy('b',[{sku:'net',qty:10,price:91.15}],{status:'Ordered',landed:[{id:'l1',kind:'Freight',amount:33.33,date:'2026-11-02',split:'value',at:'2026-11-02T08:00:00.000Z',by:'T'}]})];
  d.parts.find(p=>p.id==='post').cost=40.335;d.parts.find(p=>p.id==='clamp').cost=4.995;d.events.push({id:'m2',type:'Record Stock Adjustment',at:'2026-11-07T08:00:00.000Z',by:'T',note:'',lines:[{sku:'post',location:'store',delta:-7},{sku:'nocost',location:'store',delta:3}]});
  const old=openApp(structuredClone(d),{freeze:false}), look=a=>JSON.stringify([a.calc('ledgerEntries',a.state),a.calc('stockValueRows',a.state).map(r=>[r.sku,r.qty,r.cost==null?null:cents(r.cost),cents(r.value||0)])]), app=openApp(d);
  assert.equal(look(app),look(old));assert(app.state.events.slice(0,2).every(e=>e.est===true));assert.equal(COSTS.pending(app.state),0);assert.equal(COSTS.fill(structuredClone(app.state)),0);
  assert(app.calc('stockValueRows',app.state).every(r=>r.est));
  // goods received afterwards take the price and the older landed cost
  await receive(app,'b',{qty0:10});near(last(app).lines[0].cost,91.15+3.333);agree(app);
});
await test('400 random movements: ledger = stock value report, debits = credits, and old months never move',async()=>{
  const app=fresh();app.asBoss();let seed=7;const rnd=n=>(seed=seed*16807%2147483647)%n, skus=['red','net','post','clamp'], months=[];
  await app.change(s=>{for(let i=0;i<400;i++){const sku=skus[rnd(4)], day=String(1+rnd(27)).padStart(2,'0'), at='2026-'+String(10+Math.floor(i/150)).padStart(2,'0')+'-'+day+'T08:00:00.000Z', here=s.events.reduce((n,e)=>n+e.lines.reduce((m,l)=>m+(l.sku===sku?l.delta:0),0),0);
    if(rnd(3)&&here>1)s.events.push({id:'r'+i,type:'Record Stock Adjustment',at,by:'T',note:'',lines:[{sku,location:'store',delta:-(1+rnd(Math.min(here,40)))}]});
    else{const p=buy('p'+i,[{sku,qty:1+rnd(60),price:(1+rnd(30000))/100}],{status:'Received'});p.lines[0].received=p.lines[0].qty;s.purchases.push(p);s.events.push({id:'r'+i,type:'Supplier receipt',at,by:'T',note:'',purchaseId:p.id,reference:'G'+i,partnerId:'vend',siteId:'',lines:[{sku,location:'store',delta:p.lines[0].qty}]});}}});
  agree(app);for(const m of ['2026-10-31','2026-11-30'])months.push(acc(app,m)['1400']);
  await app.change(s=>{for(const p of s.parts)p.cost=(p.cost||0)*3+1;});agree(app);assert.deepEqual(['2026-10-31','2026-11-30'].map(m=>acc(app,m)['1400']),months);
  for(const sku of skus){const p=pool(app,sku);assert(p.q>=0&&p.v>=-0.005,sku);}
});
finish();
