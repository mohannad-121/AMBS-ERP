/* Stage 9: approval checklists that must be finished before an action. Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,order,purchase,test,finish} from './lib/erp.mjs';

const start=(change=()=>{})=>{const d=demo();d.purchases=[purchase([{sku:'post',qty:10,price:30}],{status:'Draft'})];d.sales=[order([{sku:'post',qty:10,price:60}])];change(d);return openApp(d);};
const as=(app,who)=>app.change(s=>{s.settings.currentUser=who;});
async function make(app,name,cls,steps){app.asBoss();await app.fill('Flow.edit',[],{name,cls,steps});app.asBoss(false);return app.state.settings.flows.find(f=>f.name===name);}
const run=(app,cls,t='purchases',id='po')=>app.row(t,id).runs?.[cls];

await test('purchase: refused until every step is ticked; a Manager step needs a Manager; then the checklist is used',async()=>{
  const app=start(), f=await make(app,'Purchase check','purchase','Vendor and price checked\nManager: Cost approved');
  assert.deepEqual(JSON.parse(JSON.stringify(f.steps.map(s=>[s.t,s.mgr]))),[['Vendor and price checked',false],['Cost approved',true]]);
  await assert.rejects(app.fill('purchaseStatus',['po','Ordered']),/Finish the checklist "Purchase check" before you confirm this purchase/);
  app.run("state.settings.roles={tester:'Store'}");
  await app.act('Flow.tick','purchases','po','purchase',f.steps[0].id);
  await assert.rejects(app.act('Flow.tick','purchases','po','purchase',f.steps[1].id),/A Manager ticks this step/);
  await assert.rejects(app.change(s=>{s.purchases[0].runs.purchase.ticks[f.steps[1].id]={by:'Tester',key:'tester',at:'t'};}),/A Manager ticks "Cost approved"/);
  app.run('state.settings.roles={}');
  await app.act('Flow.tick','purchases','po','purchase',f.steps[1].id);
  assert.match(app.run("flowPanels('purchases',state.purchases[0])"),/Finished: you can confirm this purchase/);
  await app.fill('purchaseStatus',['po','Ordered']);
  assert.deepEqual([app.row('purchases','po').status,!!run(app,'purchase').usedAt],['Ordered',true]);
});
await test('receipt: every receipt needs its own finished checklist',async()=>{
  const app=start(d=>{d.purchases[0].status='Ordered';}), f=await make(app,'Container check','receipt','Seal number matches');
  await assert.rejects(app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:5}),/Finish the checklist "Container check" before you receive goods/);
  await app.act('Flow.tick','purchases','po','receipt',f.steps[0].id);await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:5});
  await assert.rejects(app.fill('receiptEdit',['po'],{ref:'GRN-2',qty0:5}),/Finish the checklist/);
  await assert.rejects(app.act('Flow.tick','purchases','po','receipt',f.steps[0].id),/was used\. Start the next one/);
  await app.act('Flow.again','purchases','po','receipt');await app.act('Flow.tick','purchases','po','receipt',f.steps[0].id);
  await app.fill('receiptEdit',['po'],{ref:'GRN-2',qty0:5});assert.equal(app.row('purchases','po').lines[0].received,10);
  assert.equal(run(app,'receipt').restarts.length,1);
});
await test('delivery and bill: the same; rework is started again only by a Manager, with the reason',async()=>{
  const app=start(), d=await make(app,'Loading check','delivery','Load photographed\nStraps tight');
  await assert.rejects(app.fill('salesDeliver',['so'],{ref:'DN-1',location:'store',qty0:4}),/before you deliver this order/);
  await app.act('Flow.tick','sales','so','delivery',d.steps[0].id);
  app.run("state.settings.roles={tester:'Store'}");await assert.rejects(app.fill('Flow.again',['sales','so','delivery'],{why:'Wrong truck'}),/Only a Manager starts/);app.run('state.settings.roles={}');
  await app.fill('Flow.again',['sales','so','delivery'],{why:'Wrong truck'});assert.deepEqual([Object.keys(run(app,'delivery','sales','so').ticks).length,run(app,'delivery','sales','so').restarts[0].why],[0,'Wrong truck']);
  for(const st of d.steps)await app.act('Flow.tick','sales','so','delivery',st.id);
  await app.fill('salesDeliver',['so'],{ref:'DN-1',location:'store',qty0:4});assert.equal(app.row('sales','so').lines[0].delivered,4);
  const b=await make(app,'Bill check','bill','Invoice matches the delivery note');
  await app.change(s=>{s.purchases[0].status='Ordered';});await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:10});await app.act('billCreate','po');const bid=app.row('purchases','po').bills[0].id;
  await assert.rejects(app.fill('billPost',['po',bid]),/before you confirm this bill/);
  await app.act('Flow.tick','bill','po',bid,'bill',b.steps[0].id);await app.fill('billPost',['po',bid]);assert.equal(app.row('purchases','po').bills[0].status,'Posted');
});
await test('the server refuses forged ticks, changed steps and a checklist not taken from its template; switched off, nothing is held',async()=>{
  const app=start(), f=await make(app,'Purchase check','purchase','Vendor checked');
  await assert.rejects(app.change(s=>{s.purchases[0].runs={purchase:{tid:f.id,name:'x',steps:[{id:'z',t:'Nothing',mgr:false}],ticks:{z:{by:'T',key:'tester',at:'t'}}}};}),/Start the checklist from its template/);
  await app.act('Flow.tick','purchases','po','purchase',f.steps[0].id);
  await assert.rejects(app.change(s=>{s.purchases[0].runs.purchase.steps.push({id:'y',t:'More',mgr:false});}),/do not change/);
  await assert.rejects(app.change(s=>{s.purchases[0].runs.purchase.ticks={};}),/stays ticked/);
  app.asBoss();await app.act('Flow.toggle',f.id);app.asBoss(false);
  const app2=start();await make(app2,'Off','purchase','x');app2.asBoss();await app2.act('Flow.toggle',app2.state.settings.flows[0].id);app2.asBoss(false);
  await app2.fill('purchaseStatus',['po','Ordered']);assert.equal(app2.row('purchases','po').status,'Ordered');
  assert.match(app.run('Flow.page()'),/Purchase check.*Off/s);
});
finish();
