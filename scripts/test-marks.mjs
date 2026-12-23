/* Stage 11: the piece register (marks, inspection, cut, join, recall) and the scanner import. Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,test,finish} from './lib/erp.mjs';

const start=()=>openApp(demo());
const reg=(app,mark,len=6000,lot='H1')=>app.fill('Marks.edit',[],{mark,sku:'post',lot,drawing:'B',len,location:'store',ref:'MO-1'});
const pc=(app,mark)=>app.run(`Marks.byMark(state,'${mark}')`);
const pass=async(app,mark)=>app.fill('Marks.pass',[pc(app,mark).id]);

await test('a new piece waits for inspection; a Manager passes it; a held one is quarantined with the reason',async()=>{
  const app=start();await reg(app,'a12');assert.deepEqual([pc(app,'A12').status,pc(app,'A12').log[0].what],['Inspect','Registered']);
  await assert.rejects(reg(app,'A12'),/already registered/);await assert.rejects(reg(app,'A 12'),/Use letters, digits/);
  app.run("state.settings.roles={tester:'Store'}");await assert.rejects(app.fill('Marks.pass',[pc(app,'A12').id]),/A Manager passes a piece/);
  await assert.rejects(app.change(s=>{const m=s.marks[0];m.status='Released';m.log.push({at:'t',by:'Tester',key:'tester',what:'Passed'});}),/A Manager passes a piece/);
  await app.fill('Marks.hold',[pc(app,'A12').id],{why:'Dent at 2 m'});app.run('state.settings.roles={}');
  assert.deepEqual([pc(app,'A12').status,pc(app,'A12').log.at(-1).note],['Hold','Dent at 2 m']);
  await pass(app,'A12');assert.equal(pc(app,'A12').status,'Released');
  assert.equal(app.run("pieceFind(state,'a12').mark.mark"),'A12');
});
await test('a cut keeps every millimetre; a join adds two lengths; recall follows a lot to what was dispatched',async()=>{
  const app=start();await reg(app,'A12');await pass(app,'A12');
  await app.fill('Marks.cut',[pc(app,'A12').id],{part:2500,loss:3});
  assert.deepEqual([pc(app,'A12').status,JSON.parse(JSON.stringify(pc(app,'A12').cut)),pc(app,'A12-1').len,pc(app,'A12-2').len,pc(app,'A12-2').status],['Cut',{part:2500,loss:3,remnant:3497},2500,3497,'Inspect']);
  await assert.rejects(app.fill('Marks.cut',[pc(app,'A12-1').id],{part:100}),/Only a passed piece is cut/);
  await pass(app,'A12-1');await pass(app,'A12-2');
  await app.fill('Marks.join',[pc(app,'A12-1').id],{other:pc(app,'A12-2').id});
  assert.deepEqual([pc(app,'A12-1-J').len,pc(app,'A12-1').status],[5997,'Joined']);
  await pass(app,'A12-1-J');await app.fill('Marks.dispatch',[pc(app,'A12-1-J').id],{why:'DN-7'});
  assert.deepEqual(app.run("Marks.tree(state,Marks.byMark(state,'A12')).down.map(m=>m.mark)"),['A12-1','A12-1-J','A12-2']);
  assert.deepEqual(app.run("Marks.tree(state,Marks.byMark(state,'A12-1-J')).up.map(m=>m.mark)"),['A12-1','A12','A12-2']);
  await app.fill('Marks.back',[pc(app,'A12-1-J').id],{why:'Wrong length'});assert.equal(pc(app,'A12-1-J').status,'Inspect');
});
await test('the server refuses a cut that loses millimetres, a changed length, a deleted piece and a rewritten history',async()=>{
  const app=start();await reg(app,'A12');await pass(app,'A12');const id=pc(app,'A12').id;
  await assert.rejects(app.change(s=>{const m=s.marks[0];Object.assign(m,{status:'Cut',cut:{part:1000,loss:3,remnant:4000}});m.log.push({at:'t',by:'T',key:'tester',what:'Cut'});
    s.marks.push({id:'k1',mark:'A12-1',sku:'post',location:'store',len:1000,status:'Inspect',parents:[id],log:[],by:'T',key:'tester',at:'t'},{id:'k2',mark:'A12-2',sku:'post',location:'store',len:4000,status:'Inspect',parents:[id],log:[],by:'T',key:'tester',at:'t'});}),/keeps every millimetre/);
  await assert.rejects(app.change(s=>{s.marks[0].len=5000;}),/keeps its mark, item and length/);
  await assert.rejects(app.change(s=>{s.marks=[];}),/never deleted/);
  await assert.rejects(app.change(s=>{s.marks[0].log[0].what='Something else';}),/history of a piece does not change/);
});
await test('scanner import: every read is saved once; one wrong line refuses the whole batch',async()=>{
  const app=start();await reg(app,'B1');await reg(app,'B2');await pass(app,'B1');
  const buf='R1\tDrill\tB1\t2026-12-21T09:30:00+04:00\nR2;Saw;b1;2026-12-21T09:40:00+04:00';
  await app.fill('Marks.scan',[],{buf});assert.deepEqual(app.state.scans.map(x=>[x.id,x.station,x.time]),[['r:R1','Drill','2026-12-21T05:30:00.000Z'],['r:R2','Saw','2026-12-21T05:40:00.000Z']]);
  assert.equal(pc(app,'B1').log.at(-1).what,'Scanned at Saw');
  for(const [bad,why] of [['R1\tPaint\tB1\t2026-12-21T10:00:00+04:00','imported before'],['R3\tDrill\tB1\t2026-12-21T10:00:00+04:00','already scanned at Drill'],
    ['R3\tPaint\tZZ\t2026-12-21T10:00:00+04:00','no piece has the mark ZZ'],['R3\tPaint\tB2\t2026-12-21T10:00:00+04:00','B2 is inspect, not passed'],['R3\tPaint\tB1\t2026-12-21 10:00','time zone'],['R3\tPaint\tB1','four columns']])
    await assert.rejects(app.fill('Marks.scan',[],{buf:'R9\tPaint\tB1\t2026-12-21T10:00:00+04:00\n'+bad}),new RegExp(why));
  assert.equal(app.state.scans.length,2);
  await assert.rejects(app.change(s=>{s.scans[0].station='Other';}),/Scanner reads do not change/);
});
finish();
