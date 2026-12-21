/* Factory floor: work clock, good and scrapped pieces, closing a job, the capacity plan and "what if". Today is Monday 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,order,purchase,test,finish} from './lib/erp.mjs';
import '../supabase/functions/ambs-erp/privacy.js';

const line=(sku,unit,base)=>({sku,unit,formula:String(base),wastage:0,notes:'',base,gross:base}), cents=x=>Math.round(x*100);
/* arm: made here from 1.5 m of tube (20/m) + 2 clamps (5): cut 10 min, weld 30 min, at 60 an hour. Material 40, labour 40 = 80. The vendor needs 10 days for tube */
const start=(extra={},change=()=>{})=>{const d=demo();
  d.materials=[{id:'tube',code:'M-1',name:'Tube',unit:'M',ratePc:20,active:true}];
  d.workcenters=[{id:'saw',name:'Saw',rate:60,active:true},{id:'weld',name:'Welding',rate:60,active:true}];
  d.parts.push({id:'arm',code:'P-10',name:'Arm',unit:'PCS',source:'Manufactured',active:true});
  d.partners=d.partners.map(p=>p.id==='vend'?{...p,leadTime:10,supplies:[{sku:'tube',price:20}]}:p);
  d.recipes.push({id:'arm',kind:'part',approved:true,lines:[line('tube','M',1.5),line('clamp','PCS',2)],ops:[{id:'cut',name:'Cut',workcenterId:'saw',minutes:10},{id:'weld',name:'Weld',workcenterId:'weld',minutes:30}]});
  d.events[0].lines.push({sku:'tube',location:'store',delta:300});Object.assign(d,extra);change(d);return openApp(d);};
const mo=app=>app.state.orders.at(-1), has=(app,sku)=>app.calc('availability',app.state,sku,'store');
const make=async(app,qty,release=true)=>{await app.change(s=>{const id='mo'+(s.orders.length+1), source=app.calc('expandPart',s,'arm',qty,'');
    s.orders.push({id,no:'MO-'+id,location:'store',partId:'arm',sku:'arm',qty,source,materials:app.calc('aggregate',source),partnerId:'',customerSiteId:'',processorId:'',processorSiteId:'',steps:app.calc('orderSteps',s,'arm','',qty),notes:'',status:'Draft',at:'2026-12-10T08:00:00.000Z'});});
  if(release)await app.fill('orderTransition',[mo(app).id,'Released']);return mo(app).id;};
const work=async(app,id,step,v={},who='')=>{await app.fill('orderStart',[id,step],{who});await app.fill('orderStep',[id,step],v);};

await test('a step is started, paused and continued; good and scrapped pieces are counted',async()=>{
  const app=start(), id=await make(app,10);
  await app.fill('orderStart',[id],{who:'Ali'});assert.equal(mo(app).steps[0].runs[0].who,'Ali');assert.equal(app.calc('orderStage',mo(app)),'In Progress');
  await assert.rejects(app.fill('orderStart',[id,'cut'],{who:'Sam'}),/already running/);
  await assert.rejects(app.fill('orderPause',[id,'cut'],{good:11}),/Only 10 pieces left/);
  await app.fill('orderPause',[id,'cut'],{good:4,scrap:1,why:'Waiting for material'});await assert.rejects(app.fill('orderPause',[id,'cut']),/not running/);
  await app.fill('orderStart',[id,'cut'],{});await app.fill('orderStep',[id,'cut'],{actual:90});                                                        // the 5 that are left are filled in
  const st=mo(app).steps[0];assert.deepEqual({...app.calc('stepOut',st)},{good:9,scrap:1});assert.deepEqual([st.done,st.actual,st.doneBy],[true,90,'Ali']);
  await assert.rejects(work(app,id,'weld',{good:10}),/Only 9 pieces left/);                                                                             // one piece less reaches the welder
});
await test('one worker cannot be on two steps at the same time',async()=>{
  const app=start(), a=await make(app,2), b=await make(app,3);await app.fill('orderStart',[a],{who:'Ali'});
  await assert.rejects(app.fill('orderStart',[b],{who:'ali'}),/still working on MO-mo1 · Cut/);await app.fill('orderPause',[a,'cut']);await app.fill('orderStart',[b],{who:'Ali'});
});
await test('a scrapped piece uses its raw material, and its cost goes to the good pieces',async()=>{
  const app=start(), id=await make(app,10);await work(app,id,'cut');await work(app,id,'weld',{good:9,scrap:1,note:'Crack'});
  const before=app.calc('stockValueRows',app.state).reduce((n,r)=>n+(r.value||0),0);
  await app.fill('orderReceive',[id]);                                                                                                                 // the form already says 9 good, 1 scrapped
  assert.deepEqual([mo(app).status,mo(app).received,mo(app).scrapped,has(app,'arm'),has(app,'tube'),has(app,'clamp')],['Completed',9,1,9,285,180]);
  const e=app.state.events.at(-1);assert.equal(cents(e.lines.find(l=>l.sku==='arm').cost),Math.round(80000/9));                                          // 10 x 80 over 9 pieces
  const after=app.calc('stockValueRows',app.state).reduce((n,r)=>n+(r.value||0),0);assert.equal(cents(after-before),40000);                              // material moved into the arms, only the labour is new
  for(const x of app.calc('ledgerEntries',app.state))assert.equal(cents(x.lines.reduce((n,l)=>n+l[1]-l[2],0)),0,x.text);
});
await test('scrap in a part delivery: what is reserved and still to come follows',async()=>{
  const app=start(), id=await make(app,10);await app.fill('orderReceive',[id],{pieces:4,scrap:1});
  assert.deepEqual([mo(app).status,app.calc('orderLeft',mo(app)),app.calc('reserved',app.state,'tube','store'),has(app,'tube')],['Released',5,7.5,292.5]);
  await assert.rejects(app.fill('orderReceive',[id],{pieces:5,scrap:1}),/Only 5 pieces/);
  await assert.rejects(app.fill('orderTransition',[id,'Cancelled']),/already received/);
  await app.fill('orderReceive',[id],{pieces:0,scrap:5});assert.deepEqual([mo(app).status,mo(app).received,mo(app).scrapped,has(app,'tube'),has(app,'arm')],['Completed',4,6,285,4]);
});
await test('all pieces scrapped: the material is gone, nothing comes into stock, the books balance',async()=>{
  const app=start(), id=await make(app,2);await app.fill('orderReceive',[id],{pieces:0,scrap:2});
  assert.deepEqual([mo(app).status,mo(app).received,has(app,'arm'),has(app,'tube')],['Completed',0,0,297]);
  for(const x of app.calc('ledgerEntries',app.state))assert.equal(cents(x.lines.reduce((n,l)=>n+l[1]-l[2],0)),0,x.text);
  assert.match(app.calc('Job.table',app.state,mo(app)),/0 good · 2 scrapped/);
});
await test('close a job: planned and real, missing minutes asked, then locked by the server',async()=>{
  const app=start(), id=await make(app,10);await work(app,id,'cut',{actual:120});await app.fill('orderReceive',[id],{pieces:10});
  await assert.rejects(app.change(s=>{s.orders[0].closed={at:'2026-12-21T08:00:00.000Z',by:'x',note:''};}),/invalid job close/);                         // welding has no real time yet
  await app.fill('Job.close',[id],{m0:240,note:'ok'});const o=mo(app);assert.deepEqual([o.steps[1].done,o.steps[1].actual,o.closed.note,app.calc('ordStatus',o)],[true,240,'ok','Closed']);
  const r=app.calc('productionRows',app.state)[0];assert.deepEqual([cents(r.planCost),cents(r.realCost)],[80000,76000]);                                 // 400 minutes planned, 360 real
  await assert.rejects(app.change(s=>{s.orders[0].steps[0].actual=1;}),/is closed and cannot be changed/);
  await assert.rejects(app.change(s=>{s.orders[0].closed.note='other';}),/Only an administrator/);
  await assert.rejects(app.change(s=>{delete s.orders[0].closed;}),/Only an administrator/);
  await app.change(s=>{s.orders[0].partnerId='cust';});                                                                                                 // a merged customer still follows
  app.asBoss();await app.fill('Job.reopen',[id]);assert.equal(mo(app).closed,undefined);assert.equal(mo(app).reopened.length,1);
});
await test('a job with an open quality problem cannot be closed; an open clock stops when the order is completed',async()=>{
  const app=start(), id=await make(app,5);await app.fill('orderStart',[id]);await app.fill('orderReceive',[id],{pieces:5});assert.ok(mo(app).steps[0].runs[0].to);
  await app.fill('Qc.edit',[],{sku:'arm',location:'store',qty:5,failed:1,note:'Bent',orderId:id});await assert.rejects(app.fill('Job.close',[id]),/still open/);
  const c=app.state.checks[0].id;await app.fill('Qc.fix',['checks',c]);await app.fill('Qc.done',['checks',c]);await app.fill('Job.close',[id]);assert.ok(mo(app).closed);
});
await test('Operations does not see cost in the comparison',async()=>{
  const app=start(), id=await make(app,2);await app.fill('orderReceive',[id],{pieces:2});assert.match(app.calc('Job.table',app.state,mo(app)),/Total cost/);
  app.run("CLOUD.role='staff';state.settings.roles={tester:'Operations'};1");assert.equal(app.run('isOps()'),true);assert.doesNotMatch(app.calc('Job.table',app.state,mo(app)),/cost|AED/i);assert.doesNotMatch(app.calc('stepsPanel',mo(app)),/AED/);
});

/* ---- capacity ---- */
const so=(qty,due,more={})=>order([{sku:'arm',qty,price:100}],{due,...more}), cap=(app,o={})=>app.calc('capacityPlan',app.state,{dispatch:1,spare:2,...o});
const jobs=c=>c.jobs.map(j=>[j.no,j.qty,j.start,j.finish,j.need,j.late]);
await test('work is spread over the days; the job that is needed first goes first',async()=>{
  const app=start({sales:[so(40,'2027-01-20'),so(20,'2026-12-28',{id:'so2',no:'S00002'})]});await make(app,40);await make(app,20);
  // S00002 (25 Dec) gets the first order that is made. Saw 480 a day: 400 minutes; weld 480 a day
  const c=cap(app);assert.equal(c.unset,2);
  assert.deepEqual(jobs(c),[['MO-mo1',40,'2026-12-21','2026-12-24','2026-12-25',0],['MO-mo2',20,'2026-12-21','2026-12-25','2027-01-17',0]]);
  assert.deepEqual(c.load.map(l=>[l.id,l.weeks[0].used,l.weeks[0].cap]),[['saw',600,2880],['weld',1800,2880]]);
  assert.deepEqual(c.deliveries.map(d=>[d.sale,d.ship,d.late]),[['so2','2026-12-25',0],['so','2026-12-26',0]]);
});
await test('machines, workers, hours, working days and stops change the days',async()=>{
  const app=start({sales:[so(40,'2026-12-28')]});await make(app,40);const end=async(f,o)=>{if(f)await app.fill('workcenterEdit',['weld'],f);return cap(app,o).jobs[0].finish;};
  assert.equal(await end(),'2026-12-24');                                                                     // cut 400 min on Monday, weld 1200: Mon 80, Tue, Wed, Thu 160
  assert.equal(await end({machines:2,hours:12}),'2026-12-23');                                                // one job is on one machine at a time: Mon 320, Tue 720, Wed 160
  assert.equal(await end({machines:1,hours:4}),'2026-12-26');
  assert.equal(await end({machines:1,hours:4,day6:false}),'2026-12-28');                                      // Saturday off, Sunday is off already
  assert.equal(await end({machines:'',hours:'',people:''}),'2026-12-24');assert.equal(app.row('workcenters','weld').hours,undefined);
  await app.fill('Cap.stop',[],{wc:'*',from:'2026-12-22',to:'2026-12-23',reason:'Holiday'});assert.equal(await end(),'2026-12-26');
  assert.equal(app.calc('Cap.page').includes('Holiday'),true);await app.fill('Cap.unstop',['weld',app.row('workcenters','weld').stops[0].id]);assert.equal(await end(),'2026-12-24');
  await assert.rejects(app.fill('workcenterEdit',['weld'],{machines:2}),/working hours/);await assert.rejects(app.fill('workcenterEdit',['weld'],{hours:25}),/between 0 and 24/);
  await assert.rejects(app.change(s=>{s.workcenters[0].hours=30;}),/Invalid work center/);
});
await test('two workers on one machine do not double it; two jobs share two machines',async()=>{
  const app=start({sales:[so(64,'2027-01-20')],workcenters:[{id:'saw',name:'Saw',rate:60,active:true,machines:5,hours:8,days:[1,2,3,4,5,6]},{id:'weld',name:'Welding',rate:60,active:true,machines:2,hours:8,days:[1,2,3,4,5,6]}]});
  await make(app,32);await make(app,32);assert.deepEqual(cap(app).jobs.map(j=>j.finish),['2026-12-23','2026-12-23']);     // 960 minutes each, next to each other: Mon 160, Tue 480, Wed 320
  await app.change(s=>{s.workcenters[1].people=1;});assert.deepEqual(cap(app).jobs.map(j=>j.finish),['2026-12-23','2026-12-25']);
});
await test('a job waits for raw material that must be bought; planned jobs count too; late jobs show',()=>{
  const app=start({sales:[so(210,'2027-01-10')]}), c=cap(app);                                                                       // 315 m of tube needed, 300 here: 15 must be bought, 10 days
  assert.deepEqual([c.jobs.length,c.jobs[0].no,c.jobs[0].wait,c.jobs[0].start],[1,'',c.jobs[0].wait,'2026-12-31']);assert.match(c.jobs[0].wait,/Tube.*to be ordered/);
  assert.equal(c.jobs[0].finish,'2027-01-20');assert.equal(c.jobs[0].late,13);assert.equal(c.deliveries[0].late,11);   // cut 2100 min from 31 Dec to 5 Jan, then 6300 min of welding
});
await test('no open day: the job cannot be planned instead of a wrong date',()=>{
  const app=start({sales:[so(4,'2027-01-10')],workcenters:[{id:'saw',name:'Saw',rate:60,active:true},{id:'weld',name:'Welding',rate:60,active:true,stops:[{id:'x',from:'2026-01-01',to:'2030-01-01',reason:''}]}]}), c=cap(app);
  assert.deepEqual([c.jobs[0].finish,c.jobs[0].stuck,c.deliveries[0].stuck],['','Welding',true]);
});
await test('what if: a late container and a stopped machine move the right deliveries; nothing is saved',async()=>{
  const po=purchase([{sku:'tube',qty:100,price:20}],{at:'2026-12-20T08:00:00.000Z',shipments:[{id:'c1',container:'MSCU 1',bl:'',booking:'',vessel:'',etd:'',eta:'2026-12-23',status:'On the way',lines:[{ln:0,qty:100}],at:'2026-12-20T08:00:00.000Z',by:'T'}]});
  const app=start({sales:[so(4,'2026-12-24',{id:'near',no:'S00009'}),so(210,'2027-01-20')],purchases:[po]}), kept=JSON.stringify(app.state);
  const a=cap(app), b=cap(app,{delay:{id:'po',ship:'c1',days:10}}), x=app.calc('Cap.compare',a,b);
  assert.deepEqual(x.moved.map(m=>[m.d.sale,m.b.ship,m.d.ship]),[['so','2027-01-13','2027-01-23']]);                                  // the small order has its tube here already
  assert.deepEqual([x.moved[0].b.late,x.moved[0].d.late],[0,3]);
  const y=app.calc('Cap.compare',a,cap(app,{stops:[{wc:'weld',from:'2026-12-21',to:'2026-12-22'}]}));assert.deepEqual(y.moved.map(m=>m.d.sale),['near']);
  assert.equal(JSON.stringify(app.state),kept);
  app.run("Cap.tab='if';Cap.what={kind:'late',doc:'po|c1',days:10};1");assert.match(app.calc('Cap.page'),/1 delivery moves, 1 of them becomes late/);
});
await test('Operations can fill in the hours: the hidden hourly rate stays',()=>{
  const P=globalThis.AMBS_PRIV||globalThis.AMBS_PRIVACY, s={...JSON.parse(JSON.stringify(start().state))};s.settings.roles={ops:'Operations'};
  const got=JSON.parse(JSON.stringify(P.opsView(s,'ops')));assert.equal(got.workcenters[0].rate||0,0);Object.assign(got.workcenters[0],{rate:0,hours:9,machines:2,days:[1,2,3]});
  const w=P.opsMerge(s,got,'ops').workcenters[0];assert.deepEqual([w.rate,w.hours,w.machines],[60,9,2]);
});
finish();
