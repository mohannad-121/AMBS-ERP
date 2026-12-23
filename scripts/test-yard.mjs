/* Store yard: stock held for a project, piece barcodes and labels, truck loads. Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,order,test,finish} from './lib/erp.mjs';

const two=()=>[order([{sku:'post',qty:30,price:60}]),order([{sku:'post',qty:80,price:60}],{id:'so2',no:'S00002'})];
const start=(sales=two(),change=()=>{})=>{const d={...demo(),sales};change(d);return openApp(d);};
const has=(app,sku,at='store')=>app.calc('availability',app.state,sku,at);
const deliver=(app,id,ref,values)=>app.fill('salesDeliver',[id],{ref,location:'store',...values});
const move=(app,type,lines)=>app.change(s=>app.calc('event',s,'m'+app.state.events.length,type,lines,'test'));
const hold=(app,values)=>app.fill('Holds.edit',[],{sku:'post',location:'store',qty:30,sale:'',customer:'',site:'',note:'',...values});
const h0=app=>app.state.holds[0], left=app=>app.calc('holdLeft',app.state,h0(app));

await test('stock held for an order cannot go to another order; its own delivery takes it and uses the hold up',async()=>{
  const app=start();await hold(app,{sale:'so'});
  assert.deepEqual([h0(app).no,h0(app).partnerId,left(app),app.calc('heldQty',app.state,'post','store')],['HOLD/00001','cust',30,30]);
  await assert.rejects(deliver(app,'so2','DN-1',{qty0:80}),/only 70 PCS is free.*HOLD\/00001/);assert.equal(has(app,'post'),100);
  await deliver(app,'so2','DN-1',{qty0:70});await deliver(app,'so','DN-2',{qty0:30});
  assert.deepEqual([has(app,'post'),h0(app).used,left(app),app.run('holdState(state,state.holds[0])')],[0,30,0,'Used']);
});
await test('only free stock can be held; a hold for a customer stops transfers, not counts, and the customer\'s delivery uses it',async()=>{
  const app=start();await assert.rejects(hold(app,{sale:'so',qty:101}),/Only 100 PCS of .* is free/);
  await assert.rejects(hold(app,{qty:5}),/Choose the sales order or the customer/);
  await hold(app,{customer:'cust',qty:20});await assert.rejects(hold(app,{customer:'cust',qty:81}),/Only 80 PCS/);
  await assert.rejects(move(app,'Transfer Stock',[{sku:'post',location:'store',delta:-90},{sku:'post',location:'site-store',delta:90}]),/is held for/);
  await move(app,'Physical Stock Check',[{sku:'post',location:'store',delta:-5}]);assert.equal(has(app,'post'),95);
  await deliver(app,'so','DN-1',{qty0:30});assert.deepEqual([h0(app).used,left(app)],[20,0]);
});
await test('release, a cancelled order and production planning',async()=>{
  const app=start();await hold(app,{sale:'so'});assert.equal(app.calc('reserved',app.state,'post','store'),30);
  await app.fill('Holds.release',[h0(app).id]);assert.deepEqual([left(app),h0(app).end.why,app.calc('reserved',app.state,'post','store')],[0,'Released',0]);
  await assert.rejects(app.fill('Holds.release',[h0(app).id]),/already ended/);
  await hold(app,{sale:'so2'});await app.change(s=>{s.sales.find(o=>o.id==='so2').status='Cancelled';});
  assert.deepEqual([app.calc('holdLeft',app.state,app.state.holds[1]),app.run('holdState(state,state.holds[1])')],[0,'Order cancelled']);
  assert.match(app.run('Holds.page()'),/Nothing is held/);assert.match(app.run("Holds.tab='off';Holds.page()"),/HOLD\/00002.*Order cancelled/s);
});
await test('the server refuses a broken hold or weight; a salesman never receives holds, Operations can work with them',async()=>{
  const app=start();await hold(app,{sale:'so'});
  await assert.rejects(app.change(s=>{s.holds[0].qty=-1;}),/Invalid stock hold/);await assert.rejects(app.change(s=>{s.holds[0].used=31;}),/Invalid stock hold/);
  await assert.rejects(app.change(s=>{s.parts[0].kgEach=-2;}),/Invalid weight/);
  app.run("state.settings.roles={'sam@x':'Sales','ut@x':'Operations'}");
  const [seen,kept,ops]=app.run(`(()=>{const v=PRIV.view(state,'sam@x','2026-12-21'), m=PRIV.merge(state,v,'sam@x','2026-12-21','2026-12-21T08:00:00.000Z'), o=structuredClone(PRIV.opsView(state,'ut@x'));o.holds[0].note='x';return [v.holds.length,m.holds.length,PRIV.opsMerge(state,o,'ut@x').holds[0].note];})()`);
  assert.deepEqual([seen,kept,ops],[0,1,'x']);
});
await test('Code 128: the right bars and check character, and only plain letters and digits',async()=>{
  const app=start(), C=app.run('C128');
  assert.equal(C.length,107);assert.equal(new Set(C).size,107);assert.ok(C.slice(0,106).every(p=>p.length===6&&[...p].reduce((n,w)=>n+ +w,0)===11));
  assert.equal(app.calc('code128','A'),'211214'+'111323'+'131123'+'2331112');   // start B, "A" (33), check (104+33) % 103 = 34, stop
  assert.equal(app.calc('code128','HEAT-77').length,(1+7+1)*6+7);
  assert.throws(()=>app.calc('code128','حديد'),/cannot be a barcode/);assert.throws(()=>app.calc('code128',''),/cannot be a barcode/);
});
await test('a scanned number opens its lot, an item code its item; labels for every lot in stock',async()=>{
  const app=start([],d=>{d.parts.find(p=>p.id==='net').tracking='lot';
    d.events.push({id:'lot1',type:'Opening stock',at:'2026-11-01T08:00:00.000Z',by:'T',note:'',lines:[{sku:'net',location:'store',delta:5,lot:'HEAT-77'},{sku:'net',location:'store',delta:3,lot:'HEAT-78'}]});});
  const f=t=>app.calc('pieceFind',app.state,t);
  assert.deepEqual([f(' heat-77 ').lot.sku,f('heat-77').lot.qty,f('P-1').item.id,f('nothing'),f('')],['net',5,'post',null,null]);
  assert.deepEqual(app.run("Pieces.rows(state,'net',2).map(r=>r.lot)"),['HEAT-77','HEAT-77','HEAT-78','HEAT-78']);
  assert.equal(app.run("jspdf.jsPDF.API.save=function(){return this;};Pieces.pdf(Pieces.rows(state,'net',7),'a4').getNumberOfPages()"),2);   // 14 labels, 12 a sheet
  assert.equal(app.run("Pieces.pdf(Pieces.rows(state,'net',1)).getNumberOfPages()"),2);
  assert.match(app.run('lotsPage()'),/Scan or type a lot/);
});
await test('loads: by area, the heaviest first, never over what the truck carries',async()=>{
  const app=start(), r=(no,area,kg,m3=0)=>({id:no,no,area,kg,m3});
  const p=app.calc('loadPlan',[r('a','Dubai',600),r('b','dubai ',500),r('c','Dubai',300),r('d','Sharjah',200),r('e','Dubai',1200)],{kg:1000,m3:0});
  assert.deepEqual([p.trucks.map(t=>t.rows.map(x=>x.no)),p.trucks.map(t=>t.kg),p.over.map(x=>x.no)],[[['a','c'],['b'],['d']],[900,500,200],['e']]);
  const q=app.calc('loadPlan',[r('a','X',100,6),r('b','X',100,6)],{kg:1000,m3:10});assert.equal(q.trucks.length,2);   // the space is full
  assert.throws(()=>app.calc('loadPlan',[r('a','X',0)],{kg:1000,m3:0}),/a: type its weight/);
});
await test('loads from the waiting deliveries: typed weights stay on the item, kits add up their parts',async()=>{
  const app=start([...two(),order([{sku:'kit',qty:10,price:500}],{id:'so3',no:'S00003'})]);
  assert.deepEqual(app.run('Loads.unknown().map(r=>r.id).sort()'),['clamp','post']);
  await app.fill('Loads.weights',[],{kg0:12.5,kg1:1});assert.deepEqual([app.row('parts','post').kgEach,app.row('parts','clamp').kgEach],[12.5,1]);
  const rows=app.run('loadRows().map(r=>[r.no,r.kg])');assert.deepEqual(rows,[['WH/OUT/S00001',375],['WH/OUT/S00002',1000],['WH/OUT/S00003',290]]);   // a set: 2 × 12.5 + 4 × 1
  const ids=app.run('loadRows().map(r=>r.id)'), res=app.run(`Loads.make({veh:'1 TON',kg:'1000',m3:'0'},${JSON.stringify(ids)})`);
  assert.deepEqual(res.trucks.map(t=>t.rows.map(x=>x.no)),[['WH/OUT/S00002'],['WH/OUT/S00001','WH/OUT/S00003']]);
  assert.match(app.run('Loads.page()'),/Truck 2.*Assign driver/s);
});
finish();
