/* Production orders, subcontracting and landed costs: quantities, places and costs, before the cost change of Phase 3. */
import assert from 'node:assert/strict';
import {openApp,demo,purchase,test,knownBug,finish} from './lib/erp.mjs';

const cents=x=>Math.round(x*100), line=(sku,unit,base)=>({sku,unit,formula:String(base),wastage:0,notes:'',base,gross:base});
/* arm: made here from 1.5 m tube (20/m) + 2 clamps (5), 30 minutes at 60 an hour = 30 + 10 + 30 = 70.  coat: an arm coated by the vendor for 6 */
const start=(extra={})=>{const d=demo();
  d.materials=[{id:'tube',code:'M-1',name:'Tube',unit:'M',ratePc:20,active:true}];d.workcenters=[{id:'weld',name:'Welding',rate:60,active:true}];
  d.parts.push({id:'arm',code:'P-10',name:'Arm',unit:'PCS',source:'Manufactured',active:true},{id:'coat',code:'P-11',name:'Arm coated',unit:'PCS',source:'Manufactured',active:true});
  d.recipes.push({id:'arm',kind:'part',approved:true,lines:[line('tube','M',1.5),line('clamp','PCS',2)],ops:[{id:'op1',name:'Weld',workcenterId:'weld',minutes:30}]},
    {id:'coat',kind:'part',approved:true,lines:[line('arm','PCS',1)],subcontractorId:'vend',subPrice:6});
  d.events[0].lines.push({sku:'tube',location:'store',delta:300},{sku:'arm',location:'store',delta:20});return openApp({...d,...extra});};
const has=(app,sku,at='store')=>app.calc('availability',app.state,sku,at), mo=app=>app.state.orders.at(-1), sub=app=>mo(app).processorSiteId, cost=(app,sku)=>app.calc('unitCost',app.state,sku);
const make=async(app,part,qty,release=true)=>{await app.change(s=>{const id='mo'+(s.orders.length+1), source=app.calc('expandPart',s,part,qty,''), sub=app.calc('subFields',s,part);
    const steps=app.calc('orderSteps',s,part,'',qty);
    s.orders.push({id,no:'MO-'+id,location:'store',partId:part,sku:part,qty,source,materials:app.calc('aggregate',source),partnerId:'',customerSiteId:'',processorId:'',processorSiteId:'',...sub,...(steps.length?{steps}:{}),notes:'',status:'Draft',at:'2026-12-10T08:00:00.000Z'});});
  if(release)await app.fill('orderTransition',[mo(app).id,'Released']);return mo(app).id;};
const receive=(app,id,pieces,close=false)=>app.fill('orderReceive',[id],{pieces,close});
const stockValue=app=>app.calc('stockValueRows',app.state).reduce((n,r)=>n+(r.value||0),0);
const books=app=>{const all=app.calc('ledgerEntries',app.state);for(const e of all)assert.equal(cents(e.lines.reduce((n,l)=>n+l[1]-l[2],0)),0,e.text);return Object.fromEntries(app.calc('accTotals',app.state,'','2099-12-31').map(a=>[a.code,a.close]));};

await test('the cost of a made part: material + bought parts + labour; a subcontracted one adds the charge',()=>{
  const app=start();assert.equal(cost(app,'arm'),70);assert.equal(cost(app,'coat'),76);
});
await test('production order: release takes nothing, receiving uses the material and makes the parts',async()=>{
  const app=start(), id=await make(app,'arm',10);assert.deepEqual([has(app,'tube'),has(app,'arm')],[300,20]);assert.deepEqual(mo(app).materials.map(m=>[m.sku,m.qty]),[['tube',15],['clamp',20]]);
  await receive(app,id,10);assert.deepEqual([has(app,'tube'),has(app,'clamp'),has(app,'arm'),mo(app).status],[285,180,30,'Completed']);
});
await test('received in parts: the material follows the pieces and adds up exactly',async()=>{
  const app=start(), id=await make(app,'arm',7);for(const n of [2,2,3])await receive(app,id,n);
  assert.deepEqual([has(app,'tube'),has(app,'clamp'),has(app,'arm'),mo(app).status],[289.5,186,27,'Completed']);await assert.rejects(receive(app,id,1),/Release this order/);
});
await test('closed short: only the material of the received pieces is used',async()=>{
  const app=start(), id=await make(app,'arm',10);await assert.rejects(receive(app,id,11),/Only 10/);await receive(app,id,4,true);
  assert.deepEqual([mo(app).status,mo(app).received,has(app,'tube'),has(app,'arm')],['Completed',4,294,24]);
});
await test('refused: receiving a draft, material that is not there; a cancelled order changes no stock',async()=>{
  const app=start(), d=await make(app,'arm',5,false);await assert.rejects(receive(app,d,1),/Release this order/);
  const id=await make(app,'arm',201);await assert.rejects(receive(app,id,201),/Insufficient stock/);assert.equal(has(app,'tube'),300);
  await app.fill('orderTransition',[id,'Cancelled']);assert.deepEqual([mo(app).status,has(app,'tube'),has(app,'arm')],['Cancelled',300,20]);
});
await test('production analysis: planned and real cost, with the real minutes',async()=>{
  const app=start(), id=await make(app,'arm',10);await app.fill('orderStep',[id,mo(app).steps[0].id],{actual:360});await receive(app,id,10);
  const r=app.calc('productionRows',app.state)[0];assert.deepEqual([r.made,cents(r.planCost),cents(r.realCost)],[10,70000,76000]);                       // planned 300 minutes, real 360
});
await test('stock value: making 10 arms adds their labour, nothing else; report and ledger agree',async()=>{
  const app=start(), was=stockValue(app), id=await make(app,'arm',10);await receive(app,id,10);assert.equal(cents(stockValue(app)-was),30000);
  assert.equal(cents(books(app)['1400']),cents(stockValue(app)));
});
await test('subcontracting: send, receive, and the material is always somewhere',async()=>{
  const app=start(), id=await make(app,'coat',10);await assert.rejects(receive(app,id,1),/Send the materials/);
  await app.fill('orderSend',[id]);assert.deepEqual([has(app,'arm'),has(app,'arm',sub(app))],[10,10]);
  await receive(app,id,4);assert.deepEqual([has(app,'arm',sub(app)),has(app,'coat'),mo(app).status],[6,4,'Released']);
  await app.fill('orderBack',[id,'scrap'],{q0:1,why:'Damaged'});await app.fill('orderBack',[id,'return'],{q0:2});assert.deepEqual([has(app,'arm',sub(app)),has(app,'arm')],[3,12]);
  await assert.rejects(app.fill('orderTransition',[id,'Cancelled']),/already received/);
  await app.fill('orderSend',[id]);await receive(app,id,6);assert.deepEqual([has(app,'arm',sub(app)),has(app,'arm'),has(app,'coat'),mo(app).status],[0,9,10,'Completed']);   // 20 - 10 used - 1 scrapped
});
await test('subcontracting: the charge becomes one service purchase, billed like any other, without stock',async()=>{
  const app=start(), id=await make(app,'coat',10);await app.fill('orderSend',[id]);const moves=()=>app.state.events.length;await receive(app,id,4);await receive(app,id,6);
  const p=app.state.purchases.filter(x=>x.serviceFor===id);assert.equal(p.length,1);assert.deepEqual([p[0].lines[0].qty,p[0].lines[0].price,p[0].lines[0].service],[10,6,true]);const n=moves();
  await app.act('billCreate',p[0].id);await app.fill('billPost',[p[0].id,app.row('purchases',p[0].id).bills[0].id]);assert.equal(moves(),n);
  const b=books(app);assert.deepEqual([b['5100'],b['2000']],[60,-63]);assert.equal(cents(b['1400']),cents(stockValue(app)));
});
await test('stock value: coating 10 arms adds 10 x 6',async()=>{
  const app=start(), was=stockValue(app), id=await make(app,'coat',10);await app.fill('orderSend',[id]);assert.equal(cents(stockValue(app)),cents(was));   // only another place
  await receive(app,id,10);assert.equal(cents(stockValue(app)-was),6000);
});

/* ---- landed costs ---- */
const bought=async(lines=[{sku:'net',qty:10,price:90},{sku:'post',qty:30,price:30}])=>{const app=start({purchases:[purchase(lines)]});await app.fill('receiptEdit',['po'],{ref:'GRN-1',...Object.fromEntries(lines.map((l,i)=>['qty'+i,l.qty]))});return app;};
const po=app=>app.row('purchases','po'), land=(app,amount,split='value')=>app.fill('landedAdd',['po'],{amount,split,kind:'Freight'});
await test('landed cost: shared by value or by quantity',async()=>{
  const app=await bought();await land(app,180);assert.deepEqual(app.calc('landedShares',po(app)),[90,90]);assert.deepEqual([0,1].map(i=>app.calc('landedUnit',po(app),i)),[99,33]);
  await land(app,40,'qty');assert.deepEqual(app.calc('landedShares',po(app)),[100,120]);
  await app.fill('landedRemove',['po',po(app).landed[0].id]);assert.deepEqual(app.calc('landedShares',po(app)),[10,30]);
});
await test('landed cost is in the books as an expense; "Use as item cost" changes the item cost',async()=>{
  const app=await bought();await land(app,180);let b=books(app);assert.deepEqual([b['5200'],b['2100']],[180,-180]);assert.equal(cost(app,'net'),100);
  await app.fill('landedApply',['po']);assert.deepEqual([cost(app,'net'),cost(app,'post')],[99,33]);b=books(app);assert.equal(cents(b['1400']),cents(stockValue(app)));
});
await knownBug('the shares of a landed cost add up to the amount (100 over 3 equal lines)',async()=>{
  const app=await bought([{sku:'net',qty:1,price:50},{sku:'post',qty:1,price:50},{sku:'spare',qty:1,price:50}]);await land(app,100);
  assert.equal(cents(app.calc('landedShares',po(app)).reduce((n,x)=>n+x,0)),10000);
});
await knownBug('Phase 3: "Use as item cost" does not change the value of goods that were in stock before this purchase',async()=>{
  const app=await bought(), oct=()=>app.calc('accTotals',app.state,'','2026-10-31').find(a=>a.code==='1400').close, was=oct();await land(app,180);await app.fill('landedApply',['po']);assert.equal(oct(),was);
});
await knownBug('Phase 3: a new price of a raw material does not change the value of arms that are already made',async()=>{
  const app=start(), value=()=>app.calc('stockValueRows',app.state).find(r=>r.sku==='arm').value, was=value();await app.change(s=>{s.materials[0].ratePc=30;});assert.equal(value(),was);
});
await knownBug('Phase 3: the real cost of a finished production order stays when a price changes later',async()=>{
  const app=start(), id=await make(app,'arm',10);await receive(app,id,10);const real=()=>app.calc('productionRows',app.state)[0].realCost, was=real();await app.change(s=>{s.materials[0].ratePc=30;});assert.equal(real(),was);
});
finish();
