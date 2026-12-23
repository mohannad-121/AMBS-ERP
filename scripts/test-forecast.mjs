/* Stage 10: forecast planning (firm, weighted, full; frozen and approved) and machine maintenance. Today is Monday 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,order,test,finish} from './lib/erp.mjs';

const line=(sku,unit,base)=>({sku,unit,formula:String(base),wastage:0,notes:'',base,gross:base});
/* stock: 100 posts, 200 clamps; a confirmed order takes 40 posts; the kit is 2 posts + 4 clamps */
const start=(change=()=>{})=>{const d=demo();d.sales=[order([{sku:'post',qty:40,price:60}])];
  d.materials=[{id:'tube',code:'M-1',name:'Tube',unit:'M',ratePc:20,active:true}];
  d.workcenters=[{id:'saw',name:'Saw',rate:60,active:true}];
  d.parts.push({id:'arm',code:'P-10',name:'Arm',unit:'PCS',source:'Manufactured',active:true});
  d.recipes.push({id:'arm',kind:'part',approved:true,lines:[line('tube','M',1.5)],ops:[{id:'cut',name:'Cut',workcenterId:'saw',minutes:10}]});
  d.events[0].lines.push({sku:'tube',location:'store',delta:300});change(d);return openApp(d);};
const as=(app,who)=>app.change(s=>{s.settings.currentUser=who;});
const row=(app,mode,sku)=>app.run(`(r=>r&&{free:r.free,total:r.total,short:r.short})(Fc.plan(state,'${mode}').rows.find(r=>r.sku==='${sku}'))`);

await test('forecast: a product needs its parts; weighted counts the probability, full every forecast, firm only confirmed orders',async()=>{
  const app=start();await app.fill('Fc.edit',[],{sku:'kit',qty:50,month:'2027-01',prob:60,note:'Tower project'});
  assert.deepEqual(row(app,'weighted','post'),{free:60,total:60,short:0});assert.deepEqual(row(app,'weighted','clamp'),{free:200,total:120,short:0});
  assert.deepEqual(row(app,'full','post'),{free:60,total:100,short:40});assert.equal(row(app,'firm','post'),undefined);
  assert.match(app.run("Fc.mode='full';Fc.planCard()"),/P-1 · Post.*40 PCS/s);
  await app.fill('Fc.close',[app.state.forecasts[0].id,'Ordered']);assert.equal(app.run('Fc.open().length'),0);
});
await test('forecast: frozen by one person, approved by another Manager; a frozen version never changes',async()=>{
  const app=start();await app.fill('Fc.edit',[],{sku:'post',qty:30,month:'2027-02',prob:50});await app.fill('Fc.freeze',[]);
  const p=app.state.fcPlans[0];assert.deepEqual([p.no,p.status,JSON.parse(JSON.stringify(p.rows))],['FCP/00001','Frozen',[{sku:'post',weighted:15,full:30,free:60}]]);
  await assert.rejects(app.fill('Fc.approve',[p.id]),/Another Manager approves/);
  await assert.rejects(app.change(s=>{s.fcPlans[0].rows[0].weighted=1;}),/does not change/);
  await as(app,'Boss');await app.fill('Fc.approve',[p.id]);assert.deepEqual([app.state.fcPlans[0].status,app.state.fcPlans[0].approved.key],['Approved','boss']);
  await app.fill('Fc.edit',[app.state.forecasts[0].id],{qty:40});await app.fill('Fc.freeze',[]);
  assert.match(app.run("Fc.frozenCard(state.fcPlans.slice().reverse())"),/P-1 \+5</);
});
await test('maintenance: a due service stops the work center until a Manager signs it off; the next one is planned',async()=>{
  const app=start();await app.fill('Svc.edit',[],{wc:'saw',title:'Change the blade',due:'2026-12-20',every:30});
  await app.change(s=>{const source=app.calc('expandPart',s,'arm',2,'');s.orders.push({id:'mo1',no:'MO-1',location:'store',partId:'arm',sku:'arm',qty:2,source,materials:app.calc('aggregate',source),partnerId:'',customerSiteId:'',processorId:'',processorSiteId:'',
    steps:app.calc('orderSteps',s,'arm','',2),notes:'',status:'Draft',at:'2026-12-10T08:00:00.000Z'});});await app.fill('orderTransition',['mo1','Released']);
  await assert.rejects(app.fill('orderStart',['mo1','cut'],{who:'Ali'}),/Saw needs its service first: SV\/00001/);
  await assert.rejects(app.change(s=>{s.orders[0].steps[0].runs=[{who:'Ali',from:'2026-12-21T08:00:00.000Z'}];s.orders[0].startedAt='2026-12-21T08:00:00.000Z';}),/needs its service first/);
  assert.equal(app.run("capacityPlan(state).load.find(l=>l.id==='saw').weeks.reduce((n,w)=>n+w.cap,0)"),0);   // the saw has no hours while the service waits
  await app.fill('Svc.done',[app.state.services[0].id],{note:'Blade changed'});
  app.run("state.settings.roles={tester:'Store'}");await assert.rejects(app.fill('Svc.sign',[app.state.services[0].id]),/A Manager signs off/);app.run('state.settings.roles={}');
  await assert.rejects(app.change(s=>{Object.assign(s.services[0],{status:'Signed',signed:{by:'X',key:'other',at:'t'}});}),/A Manager signs off a service/);
  await app.fill('Svc.sign',[app.state.services[0].id]);
  assert.deepEqual(app.state.services.map(x=>[x.status,x.due]),[['Signed','2026-12-20'],['Open','2027-01-20']]);
  await app.fill('orderStart',['mo1','cut'],{who:'Ali'});assert.equal(app.row('orders','mo1').steps[0].runs.length,1);
});
finish();
