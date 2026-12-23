/* Stage 8: stock counted by two people, and the quality follow-up (cause, action, verified by somebody else). Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,test,finish} from './lib/erp.mjs';

const start=()=>openApp(demo());
const as=(app,who)=>app.change(s=>{s.settings.currentUser=who;});
const at=(app,sku)=>app.run(`availability(state,'${sku}','store')`);
const cnt=app=>app.state.counts[0], stage=app=>app.run('Counts.stage(state.counts[0])');
// lines in code order: P-1 post, P-2 clamp, P-3 net, P-4 spare
async function first(app,q){await app.fill('Counts.start',[],{location:'store'});await app.fill('Counts.enter',[cnt(app).id],{q0:q[0],q1:q[1],q2:q[2],q3:q[3]});}

await test('count: what agrees with the record is done; what differs is counted again by somebody else, then posted',async()=>{
  const app=start();await first(app,[100,190,50,20]);
  assert.deepEqual([stage(app),cnt(app).lines.map(l=>l.diff)],['Second count',[false,true,false,false]]);
  await assert.rejects(app.fill('Counts.enter',[cnt(app).id]),/Somebody else counts these lines again/);
  await as(app,'Boss');await app.fill('Counts.enter',[cnt(app).id],{q1:190});
  assert.equal(stage(app),'Ready to post');
  app.run("state.settings.roles={boss:'Store'}");assert.match(app.run('Counts.next(state.counts[0])'),/A Manager posts it/);app.run('state.settings.roles={}');
  await app.fill('Counts.post',[cnt(app).id]);
  assert.deepEqual([at(app,'clamp'),cnt(app).status,app.state.events.at(-1).physicalCount,app.state.events.at(-1).systemCount],[190,'Done',190,200]);
});
await test('count: two counts that do not agree go to a Manager, who decides the quantity',async()=>{
  const app=start();await first(app,[100,190,50,20]);await as(app,'Boss');await app.fill('Counts.enter',[cnt(app).id],{q1:195});
  assert.equal(stage(app),'Manager decides');
  await app.fill('Counts.decide',[cnt(app).id],{q1:192});await app.fill('Counts.post',[cnt(app).id]);
  assert.deepEqual([at(app,'clamp'),cnt(app).lines[1].decided.key],[192,'boss']);
});
await test('count: the server refuses a second count by the same person, a wrong record and a post without its movement',async()=>{
  const app=start();await first(app,[100,190,50,20]);
  await assert.rejects(app.change(s=>{s.counts[0].lines[1].second={qty:190,by:'Tester',key:'tester',at:'t'};s.counts[0].lines[1].final=190;}),/counted again by somebody else/);
  await assert.rejects(app.change(s=>{s.counts.push({id:'c2',no:'CNT/00002',location:'store',status:'Open',by:'T',key:'tester',at:'t',lines:[{sku:'net',first:{qty:40,by:'T',key:'tester',at:'t'},sys:40,diff:false,final:40}]});}),/starts empty/);
  await as(app,'Boss');await app.fill('Counts.enter',[cnt(app).id],{q1:190});
  await assert.rejects(app.change(s=>{Object.assign(s.counts[0],{status:'Done',doneKey:'boss'});}),/must post what was counted/);
  await assert.rejects(app.fill('Counts.start',[],{location:'store'}),/already has these items/);
});
await test('quality: the cause and the action are kept; somebody else verifies; a verified one is reopened only by a Manager',async()=>{
  const app=start();await app.fill('Qc.edit',[],{sku:'post',location:'store',qty:10,failed:2,note:'Bent'});const id=app.state.checks[0].id;
  await app.fill('Qc.fix',['checks',id],{what:'Repair',who:'Workshop',cause:'Dropped by the forklift',action:'Forks padded'});
  await app.fill('Qc.done',['checks',id]);assert.deepEqual([app.run('Qc.toVerify().length'),app.state.checks[0].fix.cause],[1,'Dropped by the forklift']);
  await assert.rejects(app.fill('Qc.verify',['checks',id]),/Somebody else verifies/);
  await assert.rejects(app.change(s=>{s.checks[0].fix.verified={by:'Tester',key:'tester',at:'t'};}),/Somebody other than the person who did it/);
  await as(app,'Boss');await app.fill('Qc.verify',['checks',id]);assert.equal(app.state.checks[0].fix.verified.key,'boss');
  app.run("state.settings.roles={boss:'Store'}");await assert.rejects(app.fill('Qc.reopen',['checks',id],{why:'Still bent'}),/Only a Manager reopens/);app.run('state.settings.roles={}');
  await app.fill('Qc.reopen',['checks',id],{why:'Still bent'});
  const f=app.state.checks[0].fix;assert.deepEqual([f.doneAt,f.verified,f.reopened[0].why,app.run('Qc.open().length')],[undefined,undefined,'Still bent',1]);
  assert.match(app.run("Qc.page()"),/Reopened · Still bent/);
});
finish();
