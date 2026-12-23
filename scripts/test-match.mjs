/* Stage 7: a vendor bill against its purchase (price, invoice number), and the sign-off of alternative BOMs. Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,purchase,test,finish} from './lib/erp.mjs';

const start=(change=()=>{})=>{const d=demo();
  d.purchases=[purchase([{sku:'post',qty:10,price:30}]),purchase([{sku:'clamp',qty:20,price:5}],{id:'po2',no:'P00002'})];
  d.materials=[{id:'tube',code:'M-1',name:'Tube',unit:'M',ratePc:10,active:true}];
  d.parts=[...d.parts,{id:'arm',code:'P-10',name:'Arm',unit:'PCS',source:'Manufactured',active:true}];
  d.recipes=[...d.recipes,{id:'arm',kind:'part',approved:true,lines:[{sku:'tube',formula:'2',unit:'M',wastage:0}]}];
  change(d);return openApp(d);};
const as=(app,who)=>app.change(s=>{s.settings.currentUser=who;});
async function bill(app,po,values){await app.fill('receiptEdit',[po],{ref:'GRN-'+po,qty0:po==='po'?10:20});await app.act('billCreate',po);
  const id=app.row('purchases',po).bills.at(-1).id;await app.fill('billEdit',[po,id],values);return id;}
const alt={id:'armB',kind:'part',alt:true,partId:'arm',ref:'Welded',approved:false,editKey:'tester',editBy:'Tester',lines:[{sku:'tube',formula:'2.2',unit:'M',wastage:0}]};

await test('bill check: a higher price than the purchase is confirmed only by a Manager, with the reason',async()=>{
  const app=start();const id=await bill(app,'po',{ref:'INV-7',q0:10,p0:33});
  assert.match(app.run(`billCheckPanel(state.purchases[0],state.purchases[0].bills[0])`),/1 line is priced above the purchase.*>10% above/s);
  app.run("state.settings.roles={tester:'Store'}");
  await assert.rejects(app.fill('billPost',['po',id]),/above the purchase\. A Manager confirms this bill/);
  app.run("state.settings.roles={}");
  await assert.rejects(app.fill('billPost',['po',id],{why:' '}),/Write why the price is higher/);
  await app.fill('billPost',['po',id],{why:'Steel went up'});
  const b=app.row('purchases','po').bills[0];assert.deepEqual([b.status,b.over.key,b.over.why],['Posted','tester','Steel went up']);
});
await test('bill check: the server refuses a higher price without the Manager; a tolerance lets small differences through',async()=>{
  const app=start(d=>{d.settings.billTol=15;});const id=await bill(app,'po',{ref:'INV-8',q0:10,p0:33});
  await app.fill('billPost',['po',id]);assert.equal(app.row('purchases','po').bills[0].over,undefined);
  const id2=await bill(app,'po2',{ref:'INV-9',q0:20,p0:6});
  await assert.rejects(app.change(s=>{const b=s.purchases[1].bills[0];b.status='Posted';b.no='BILL/2026/00099';}),/a Manager confirms it with the reason/);
  await assert.rejects(app.change(s=>{const b=s.purchases[1].bills[0];Object.assign(b,{status:'Posted',no:'BILL/2026/00099',over:{by:'X',key:'someone',at:'t',why:'x'}});}),/a Manager confirms it/);
  assert.ok(id2);
});
await test('bill check: the same vendor invoice number cannot be confirmed twice',async()=>{
  const app=start();const a=await bill(app,'po',{ref:'INV-7',q0:10,p0:30});await app.fill('billPost',['po',a]);
  const b=await bill(app,'po2',{ref:' inv-7 ',q0:20,p0:5});
  assert.match(app.run(`billCheckPanel(state.purchases[1],state.purchases[1].bills[0])`),/Invoice inv-7 is also on BILL\/2026\/00001 · P00001/);
  await assert.rejects(app.fill('billPost',['po2',b]),/already on BILL\/2026\/00001 \(P00001\)/);
  await assert.rejects(app.change(s=>{const x=s.purchases[1].bills[0];x.status='Posted';x.no='BILL/2026/00002';}),/already on BILL\/2026\/00001/);
  await app.fill('billEdit',['po2',b],{ref:'INV-8',q0:20,p0:5});await app.fill('billPost',['po2',b]);assert.equal(app.row('purchases','po2').bills[0].status,'Posted');
});
await test('alternative BOM: made by one person, signed off by another Manager; a change asks again',async()=>{
  const app=start();
  await assert.rejects(app.change(s=>{s.recipes.push({...alt,approved:true});}),/waits for the sign-off of a second Manager/);
  await app.change(s=>{s.recipes.push(alt);});
  await assert.rejects(app.fill('altSign',['armB']),/not the person who made it/);
  await as(app,'Boss');app.run("state.settings.roles={boss:'Store'}");await assert.rejects(app.fill('altSign',['armB']),/Only a Manager/);app.run("state.settings.roles={}");
  await app.fill('altSign',['armB']);assert.deepEqual([app.row('recipes','armB').approved,app.row('recipes','armB').signed.key],[true,'boss']);
  await assert.rejects(app.change(s=>{s.recipes.find(r=>r.id==='armB').lines[0].formula='3';}),/waits for the sign-off/);
  assert.equal(app.run("altSave(state.recipes.find(r=>r.id==='armB'),{...state.recipes.find(r=>r.id==='armB')}).approved"),true);
  assert.deepEqual(app.run("(r=>[r.approved,r.editKey,r.signed])(altSave(state.recipes.find(r=>r.id==='armB'),{...state.recipes.find(r=>r.id==='armB'),lines:[{sku:'tube',formula:'3',unit:'M',wastage:0}]}))"),[false,'boss',null]);
  await app.fill('masterDuplicate',['parts','arm']);const copy=app.state.recipes.find(r=>r.alt&&r.id!=='armB');
  assert.deepEqual([copy.approved,copy.editKey,copy.signed],[false,'boss',undefined]);
});
finish();
