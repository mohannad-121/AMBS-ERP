/* Control: record history, change orders for BOMs, alert rules, two approvals for large purchases. Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,order,purchase,test,finish} from './lib/erp.mjs';

const start=(change=()=>{})=>{const d=demo();change(d);return openApp(d);};
const as=(app,who)=>app.change(s=>{s.settings.currentUser=who;});   // another person works now (the browser copy: no sign-in)
const last=app=>app.state.changes.at(-1);
const eco=(app,values)=>app.fill('Eco.edit',['kit'],{ln:'1',kind:'amount',amount:'6',sku:'',drawing:'Rev B',effective:'2026-12-21',reason:'Stronger set',...values});

await test('history: who changed which field from what to what; created and deleted records; nobody can rewrite it',async()=>{
  const app=start(d=>{d.purchases=[purchase([{sku:'post',qty:10,price:30}])];});
  await app.change(s=>{s.purchases[0].notes='Call first';s.purchases[0].lines[0].qty=12;});
  assert.deepEqual([last(app).what,last(app).t,last(app).no,last(app).by,last(app).f],['Changed','purchases','P00001','tester',[['lines','P-1 × 10 @ 30','P-1 × 12 @ 30'],['notes','—','Call first']]]);
  assert.equal(app.run('trailText(state.changes.at(-1))'),'Changed lines: P-1 × 10 @ 30 → P-1 × 12 @ 30; notes: — → Call first');
  assert.match(app.run("(App.record={fn:'purchaseView',args:['po']},recordHistory(App.record))"),/notes: — → Call first/);
  await app.change(s=>{s.parts.push({id:'p9',code:'P-9',name:'New',unit:'PCS',source:'Purchased',active:true});});assert.deepEqual([last(app).what,last(app).no],['Created','P-9']);
  await app.change(s=>{s.changes=[];s.parts=s.parts.filter(p=>p.id!=='p9');});
  assert.equal(app.state.changes.length,3);assert.deepEqual([last(app).what,last(app).no],['Deleted','P-9']);
  await app.change(s=>{for(let i=0;i<250;i++)s.parts.push({id:'m'+i,code:'M-'+i,name:'Many '+i,unit:'PCS',source:'Purchased',active:true});});assert.equal(last(app).n,250);
  assert.match(app.run("activity().map(r=>r.what+' '+r.ref).join('|')"),/Changed purchase P00001 · lines/);
});
await test('history: Operations never sees sales prices or quotations in it; a salesman never receives it',async()=>{
  const app=start(d=>{d.sales=[order([{sku:'post',qty:10,price:60}]),order([{sku:'post',qty:1,price:9}],{id:'q',no:'Q1',status:'Draft'})];});
  await app.change(s=>{s.sales[0].lines[0].price=65;s.sales[0].reference='PO-2';s.sales[1].reference='secret';});
  app.run("state.settings.roles={'sam@x':'Sales','ut@x':'Operations'}");
  const ops=app.run("PRIV.opsView(state,'ut@x').changes"), sam=app.run("PRIV.view(state,'sam@x','2026-12-21').changes");
  assert.deepEqual([ops.length,ops[0].f,sam.length],[1,[['reference','PO-1','PO-2']],0]);
});
await test('change order: another Manager releases it; the BOM changes and is then under change control',async()=>{
  const app=start();await eco(app);
  const e=app.state.ecos[0];assert.deepEqual([e.no,e.status,e.byKey,app.row('recipes','kit').controlled],['ECO/00001','Proposed','tester',true]);
  await assert.rejects(app.fill('Eco.decide',[e.id,'Released']),/Another Manager must decide/);
  await assert.rejects(eco(app,{ln:'1'}),/already has a change waiting/);
  await as(app,'Boss');await app.fill('Eco.decide',[e.id,'Released']);
  assert.deepEqual([app.row('recipes','kit').lines[1].count,app.row('recipes','kit').drawing,app.state.ecos[0].status,app.state.ecos[0].decidedKey],[6,'Rev B','Released','boss']);
  assert.match(app.run("Eco.tab='done';Eco.page()"),/ECO\/00001.*Released/s);
});
await test('change order: a new component, a later start, a BOM changed meanwhile, a rejection with its reason',async()=>{
  const app=start();await eco(app,{ln:'0',kind:'swap',sku:'spare',amount:''});await as(app,'Boss');
  await app.fill('Eco.decide',[app.state.ecos[0].id,'Released']);assert.deepEqual({...app.row('recipes','kit').lines[0]},{partId:'spare',count:2});
  await eco(app,{effective:'2027-01-05'});await as(app,'Tester');await assert.rejects(app.fill('Eco.decide',[app.state.ecos[1].id,'Released']),/starts on/);
  await as(app,'Boss');await eco(app,{ln:'0',amount:'3'});await app.change(s=>{s.recipes[0].lines[1].count=5;});
  await as(app,'Tester');await assert.rejects(app.fill('Eco.decide',[app.state.ecos[2].id,'Released']),/BOM changed since/);
  await app.fill('Eco.decide',[app.state.ecos[2].id,'Rejected'],{why:'Old drawing'});assert.deepEqual([app.state.ecos[2].status,app.state.ecos[2].why],['Rejected','Old drawing']);
  await assert.rejects(app.change(s=>{const x=s.ecos[1];Object.assign(x,{status:'Released',decidedKey:x.byKey,decidedBy:'me'});}),/Invalid change order/);
});
await test('alerts: a rule shows the documents that match, in the bell; a wrong rule is refused',async()=>{
  const app=start(d=>{d.sales=[order([{sku:'post',qty:10,price:60}],{due:'2026-12-23'}),order([{sku:'post',qty:1,price:60}],{id:'so2',no:'S00002',due:'2027-02-01'})];
    d.purchases=[purchase([{sku:'post',qty:100,price:30}])];});
  app.asBoss();await app.fill('Alerts.edit',[],{title:'Deliveries this week',doc:'sales',when:'due',days:'3',amount:'',to:''});
  await app.fill('Alerts.edit',[],{title:'Big purchases',doc:'purchases',when:'value',days:'',amount:'2500',to:'Manager'});
  assert.deepEqual(app.run('Alerts.items().map(x=>x.slice(0,2))'),[[1,'🔔 Deliveries this week (1)'],[1,'🔔 Big purchases (1)']]);
  assert.ok(app.run("attentionItems().some(x=>x[2]==='alerts')"));assert.match(app.run('Alerts.page()'),/S00001.*P00001/s);
  await assert.rejects(app.fill('Alerts.edit',[],{title:'x',doc:'containers',when:'value',days:'',amount:'5',to:''}),/cannot be/);
});
await test('two approvals: from the second limit two different Managers approve; below it one is enough',async()=>{
  const app=start(d=>{d.settings.poLimit=1000;d.settings.poLimit2=5000;d.purchases=[purchase([{sku:'post',qty:200,price:30}],{status:'Draft'}),purchase([{sku:'post',qty:50,price:30}],{id:'po2',no:'P00002',status:'Draft'})];});
  await app.fill('purchaseStatus',['po','Ordered']);assert.deepEqual([app.row('purchases','po').status,app.row('purchases','po').approvals.length],['To approve',1]);
  await assert.rejects(app.fill('purchaseApprove',['po']),/already approved/);
  await as(app,'Boss');await app.fill('purchaseApprove',['po']);
  assert.deepEqual([app.row('purchases','po').status,[...app.row('purchases','po').approvals].map(a=>a.key)],['Ordered',['tester','boss']]);
  await app.fill('purchaseStatus',['po2','Ordered']);assert.equal(app.row('purchases','po2').status,'Ordered');
  await assert.rejects(app.change(s=>{s.purchases[0].approvals.push({by:'x',key:'boss',at:'t'});}),/Invalid approvals/);
});
await test('history: two saves in the same millisecond never share an id',async()=>{
  const T=globalThis.AMBS_TRAIL, at='2026-12-21T10:00:00.000Z', a={parts:[]}, b={parts:[{id:'x',code:'X'}]};
  const one=T.record(a,structuredClone(b),'me',at), two=T.record(one,{parts:[{id:'x',code:'Y'}]},'me',at);
  assert.deepEqual(two.changes.map(c=>c.id),[at+'~0',at+'~1']);
});
finish();
