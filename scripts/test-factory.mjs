/* Factory pages: Plan to order (dates back from the delivery), part lead times and quality checks. Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,order,purchase,test,finish} from './lib/erp.mjs';

/* arm: made here from 2 m of tube (3 days); coat: an arm painted by a subcontractor (5 days). The tube vendor needs 10 days. */
const start=(sales,extra={},change=()=>{})=>{
  const d={...demo(),sales,materials:[{id:'tube',code:'M-1',name:'Tube',unit:'M',ratePc:10,active:true}],...extra};
  d.parts=[...d.parts,{id:'arm',code:'P-10',name:'Arm',unit:'PCS',source:'Manufactured',active:true},{id:'coat',code:'P-11',name:'Painted arm',unit:'PCS',source:'Manufactured',active:true}];
  d.partners=d.partners.map(p=>p.id==='vend'?{...p,leadTime:10,supplies:[{sku:'tube',price:10},{sku:'post',price:30},{sku:'spare',price:8}]}:p);
  d.recipes=[...d.recipes,{id:'arm',kind:'part',approved:true,leadDays:3,lines:[{sku:'tube',formula:'2',unit:'M',wastage:0}]},
    {id:'coat',kind:'part',approved:true,leadDays:5,subcontractorId:'abroad',subPrice:4,lines:[{sku:'arm',formula:'1',unit:'PCS',wastage:0}]}];
  change(d);return openApp(d);
};
const plan=(app,opt={dispatch:1,spare:2})=>app.calc('planToOrder',app.state,opt);
const brief=p=>p.rows.map(r=>[r.type,r.sku,r.qty,r.start,r.date,r.status]);
const so=(lines,due='2027-01-31',more={})=>order(lines,{due,...more});

await test('dates go back through every level: delivery, subcontractor, workshop, vendor',async()=>{
  assert.deepEqual(brief(plan(start([so([{sku:'coat',qty:10,price:1}])]))),[
    ['new','tube',20,'2027-01-10','2027-01-20','later'],['new','arm',10,'2027-01-20','2027-01-23','later'],['new','coat',10,'2027-01-23','2027-01-28','later']]);
});
await test('stock is used first, by the earliest delivery; a set is planned as its parts',async()=>{
  const app=start([so([{sku:'kit',qty:40,price:1}],'2027-02-10'),so([{sku:'post',qty:50,price:1}],'2027-01-10',{id:'so2',no:'S00002'})]);
  // 100 posts: 50 go to S00002 first, then 50 of the 80 for the sets; 160 of the 200 clamps
  const p=plan(app);assert.deepEqual(brief(p),[['new','post',30,'2027-01-28','2027-02-07','later']]);assert.deepEqual(p.rows[0].src,['so']);
});
await test('an open purchase is counted, and shown when it arrives after it is needed',async()=>{
  const po=purchase([{sku:'post',qty:100,price:30}],{at:'2026-12-20T08:00:00.000Z'});
  assert.deepEqual(brief(plan(start([so([{sku:'post',qty:150,price:1}])],{purchases:[po]}))),[]);
  assert.deepEqual(brief(plan(start([so([{sku:'post',qty:150,price:1}],'2026-12-28')],{purchases:[po]}))),[['late','post',50,'2026-12-30','2026-12-25','late']]);
});
await test('a draft purchase shows the last day to confirm it',async()=>{
  const p=plan(start([so([{sku:'post',qty:110,price:1}],'2027-01-05')],{purchases:[purchase([{sku:'post',qty:10,price:30}],{status:'Draft'})]}));
  assert.deepEqual(brief(p),[['draft','post',10,'2026-12-23','2027-01-02','week']]);
});
await test('no lead time: the line is there without a start date; the days of the item are added up',async()=>{
  const app=start([so([{sku:'net',qty:60,price:1}])]);assert.deepEqual(brief(plan(app)),[['new','net',10,null,'2027-01-28','time']]);
  await app.fill('Times.edit',['parts','net'],{make:20,move:3,check:1,spare:0});
  assert.deepEqual({...app.row('parts','net').times},{make:20,move:3,check:1});assert.deepEqual(brief(plan(app)),[['new','net',10,'2027-01-04','2027-01-28','later']]);
  await assert.rejects(app.fill('Times.edit',['parts','net'],{make:1.5}),/whole days/);
});
await test('fill many: only the items of that vendor, only the boxes that are filled',async()=>{
  const app=start([]);await app.fill('Times.many',[],{group:'buy:vend',move:2});
  assert.deepEqual(['tube','post','net'].map(id=>app.calc('itemTimes',app.state,id).total),[12,12,null]);
});
await test('making the drafts: the plan is then covered and the same thing is not planned twice',async()=>{
  const app=start([so([{sku:'coat',qty:10,price:1}],'2027-01-05')]);
  assert.deepEqual(plan(app).rows.map(r=>r.status),['over','week','week']);await app.fill('POrder.make',['']);
  assert.deepEqual(app.state.orders.map(o=>[o.sku,o.qty,o.status,o.salesId]).sort(),[['arm',10,'Draft','so'],['coat',10,'Draft','so']]);
  assert.deepEqual(app.state.purchases.map(p=>[p.status,p.partnerId,p.lines.length,p.lines[0].sku,p.lines[0].qty]),[['Draft','vend',1,'tube',20]]);
  const p=plan(app);assert.deepEqual(p.rows.map(r=>[r.type,r.sku,r.qty]).sort(),[['draft','arm',10],['draft','coat',10],['draft','tube',20]]);
  await app.act('POrder.make','');assert.equal(app.state.purchases.length+app.state.orders.length,3);
});
await test('a draft made for the first delivery stays with it, although a later delivery needs the same material',async()=>{
  const app=start([so([{sku:'coat',qty:10,price:1}],'2027-01-05'),so([{sku:'coat',qty:10,price:1}],'2027-02-20',{id:'so2',no:'S00002'})]);
  const later=()=>plan(app).rows.filter(r=>r.type==='new'&&r.src[0]==='so2').map(r=>[r.sku,r.qty,r.start]), was=later();assert.equal(was.length,3);
  await app.fill('POrder.make',['']);assert.deepEqual(later(),was);
  assert.deepEqual(plan(app).rows.filter(r=>r.src[0]==='so').map(r=>[r.type,r.sku,r.start]),[['draft','tube','2026-12-15'],['draft','arm','2026-12-25'],['draft','coat','2026-12-28']]);
});
await test('whole bundles: the rest of a bundle serves the next delivery',async()=>{
  const app=start([so([{sku:'arm',qty:10,price:1}],'2027-02-05'),so([{sku:'arm',qty:5,price:1}],'2027-02-20',{id:'so2',no:'S00002'})],{},d=>{d.materials[0].bundle=25;});
  assert.deepEqual(plan(app).rows.filter(r=>r.sku==='tube').map(r=>r.qty),[25,25]); // 20 m, then 10 m less the 5 m left over
});
await test('an order without a delivery date is planned for today and says so',async()=>{
  const p=plan(start([so([{sku:'post',qty:110,price:1}],'')]));assert.equal(p.rows[0].date,'2026-12-21');assert.match(p.issues[0],/no delivery date/);
});

/* ---- quality ---- */
const check=(app,values)=>{return app.fill('Qc.edit',[],{location:'store',...values});};
const has=(app,sku,at)=>app.calc('availability',app.state,sku,at), rejected=app=>app.state.locations.find(l=>l.qcReject);
await test('a passed check moves nothing; a failed quantity leaves normal stock',async()=>{
  const app=start([]);await check(app,{sku:'post',qty:20});assert.equal(app.state.events.length,1);assert.equal(app.state.checks[0].result,'Passed');
  await check(app,{sku:'post',qty:20,failed:5,note:'Weld crack'});const c=app.state.checks[1];
  assert.deepEqual([c.no,c.result,has(app,'post','store'),has(app,'post',rejected(app).id)],['QC/00002','Partly failed',95,5]);
  assert.equal(app.calc('dplanStock',app.state)&&app.run("dplanStock(state).get('post')"),95); // failed goods are not planned for a delivery
});
await test('refused: more failed than checked, more than in stock, no reason',async()=>{
  const app=start([]);await assert.rejects(check(app,{sku:'post',qty:5,failed:6,note:'x'}),/more than was checked/);
  await assert.rejects(check(app,{sku:'post',qty:500}),/Only 100/);await assert.rejects(check(app,{sku:'post',qty:5,failed:1}),/Write what is wrong/);assert.equal(app.state.checks.length,0);
});
await test('a failure stays open until it is decided and done',async()=>{
  const app=start([]), open=()=>app.run('Qc.open().length');await check(app,{sku:'post',qty:5,failed:5,note:'Bent'});assert.equal(open(),1);
  const id=app.state.checks[0].id;
  await assert.rejects(app.fill('Qc.done',['checks',id]),/already done/);await app.fill('Qc.fix',['checks',id],{what:'Repair',who:'Workshop',due:'2026-12-24'});assert.equal(open(),1);
  await app.fill('Qc.done',['checks',id]);assert.equal(open(),0);
});
await test('a salesman never receives the quality checks and cannot remove them',async()=>{
  const app=start([]);await check(app,{sku:'post',qty:5});app.run("void(state.settings.roles={'sam@x':'Sales'})||1");
  assert.equal(app.run("PRIV.view(state,'sam@x','2026-12-21').checks.length"),0);
  assert.equal(app.run("PRIV.merge(state,PRIV.view(state,'sam@x','2026-12-21'),'sam@x','2026-12-21','2026-12-21T08:00:00.000Z').checks.length"),1);
});
await test('Operations can save checks and lead times through the server; hidden prices stay',async()=>{
  const app=start([]);app.run("void(state.settings.roles={'ut@x':'Operations'})||1");
  const r=app.run(`(()=>{const mine=structuredClone(PRIV.opsView(state,'ut@x'));mine.parts.find(p=>p.id==='net').times={make:9};
    mine.checks.push({id:'c1',no:'QC/00001',sku:'net',location:'store',qty:1,failed:0,result:'Passed',note:'',by:'ut',at:'2026-12-21T08:00:00.000Z'});
    const out=PRIV.opsMerge(state,mine,'ut@x'), net=out.parts.find(p=>p.id==='net');return [out.checks.length,net.times.make,net.cost];})()`);
  assert.deepEqual(r,[1,9,100]);
});
await test('the pages draw, with and without work',async()=>{
  for(const app of [start([]),start([so([{sku:'coat',qty:10,price:1},{sku:'net',qty:60,price:1}])])]){
    for(const page of ['Qc','POrder','Times'])assert.match(app.run(page+'.page()'),/erp-table/);
    assert.equal(app.run('factoryCards((t,b)=>t+b,t=>t).length'),2);}
});
finish();
