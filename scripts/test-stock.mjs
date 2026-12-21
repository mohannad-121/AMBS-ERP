/* Stock: partial deliveries, sets (kits) sent as their parts, returns, transfers and balances. */
import assert from 'node:assert/strict';
import {openApp,demo,order,purchase,test,finish} from './lib/erp.mjs';

const start=(lines,extra={})=>openApp({...demo(),sales:[order(lines)],...extra});
const so=app=>app.row('sales','so'), has=(app,sku,at='store')=>app.calc('availability',app.state,sku,at);
const deliver=(app,ref,values)=>app.fill('salesDeliver',['so'],{ref,location:'store',...values});
const move=(app,id,type,lines)=>app.change(s=>app.calc('event',s,id,type,lines,'test'));

await test('a partial delivery takes only what left; the rest stays open',async()=>{
  const app=start([{sku:'post',qty:10,price:60},{sku:'net',qty:4,price:150}]);
  await deliver(app,'DN-1',{qty0:6,qty1:0});
  assert.deepEqual([so(app).status,so(app).lines[0].delivered,so(app).lines[1].delivered],['Partially delivered',6,0]);
  assert.deepEqual([has(app,'post'),has(app,'net')],[94,50]);
  await deliver(app,'DN-2',{qty0:4,qty1:4});
  assert.equal(so(app).status,'Delivered');
  assert.deepEqual([has(app,'post'),has(app,'net')],[90,46]);
});
await test('refused: more than ordered, the same delivery number twice, nothing delivered',async()=>{
  const app=start([{sku:'post',qty:10,price:60}]);
  await assert.rejects(deliver(app,'DN-1',{qty0:11}),/exceeds the outstanding/);
  await assert.rejects(deliver(app,'DN-1',{qty0:0}),/Enter a delivered quantity/);
  await deliver(app,'DN-1',{qty0:5});
  await assert.rejects(deliver(app,'dn-1',{qty0:5}),/already has a delivery/);
  assert.equal(has(app,'post'),95);
});
await test('stock never goes below zero, and a refused delivery changes nothing',async()=>{
  const app=start([{sku:'net',qty:60,price:150}]);
  await assert.rejects(deliver(app,'DN-1',{qty0:51}),/Insufficient stock/);
  await assert.rejects(deliver(app,'DN-1',{qty0:1,location:'site-store'}),/Insufficient stock/);
  assert.deepEqual([has(app,'net'),so(app).lines[0].delivered,app.state.events.length],[50,0,1]);
  await deliver(app,'DN-1',{qty0:50});assert.equal(has(app,'net'),0);
});
await test('no backorder closes the rest of the order',async()=>{
  const app=start([{sku:'post',qty:10,price:60}]);await deliver(app,'DN-1',{qty0:6,nobackorder:true});
  const l=so(app).lines[0];assert.deepEqual([so(app).status,l.qty,l.delivered,l.dropped],['Delivered',6,6,4]);
});
await test('a truck takes only the quantities planned on its trip',async()=>{
  const app=start([{sku:'post',qty:10,price:60},{sku:'net',qty:4,price:150}]);
  await app.change(s=>app.calc('postSalesDelivery',s,s.sales[0],'store','TRIP-1',[3,1]));
  assert.deepEqual([so(app).status,has(app,'post'),has(app,'net')],['Partially delivered',97,49]);
});
await test('a set leaves the store as its parts',async()=>{
  const app=start([{sku:'kit',qty:10,price:300}]);await deliver(app,'DN-1',{qty0:4});
  assert.deepEqual([has(app,'post'),has(app,'clamp')],[92,184]);          // 4 x 2 posts, 4 x 4 clamps
  const e=app.state.events.at(-1);assert.deepEqual([e.kitSets.kit,e.lines.every(l=>l.kit==='kit')],[4,true]);
  assert.deepEqual([so(app).lines[0].delivered,so(app).status],[4,'Partially delivered']);
});
await test('sets that are ready made in the store leave first',async()=>{
  const app=start([{sku:'kit',qty:5,price:300}]);await move(app,'made','Stock count',[{sku:'kit',location:'store',delta:2}]);
  await deliver(app,'DN-1',{qty0:5});
  assert.deepEqual([has(app,'kit'),has(app,'post'),has(app,'clamp')],[0,94,188]);
});
await test('a set cannot leave when one of its parts is missing',async()=>{
  const app=start([{sku:'kit',qty:60,price:300}]);await assert.rejects(deliver(app,'DN-1',{qty0:51}),/Insufficient stock/);
  assert.equal(has(app,'clamp'),200);
});
await test('removed, replaced and extra parts of a set, shared over two deliveries',async()=>{
  const app=start([{sku:'kit',qty:10,price:300,changes:[{sku:'post',to:'',qty:10,reason:'Has them'},{sku:'clamp',to:'spare',qty:10,reason:'Longer'}]}]);
  await deliver(app,'DN-1',{qty0:4});     // standard 8 posts and 16 clamps; 4/10 of the changes
  assert.deepEqual([has(app,'post'),has(app,'clamp'),has(app,'spare')],[96,188,16]);
  await deliver(app,'DN-2',{qty0:6});     // together: 20-10 posts, 40-10 clamps, 10 long clamps
  assert.deepEqual([has(app,'post'),has(app,'clamp'),has(app,'spare')],[90,170,10]);
  const b=start([{sku:'kit',qty:2,price:300,changes:[{sku:'spare',to:'',qty:3,reason:'Spare',add:true}]}]);
  await deliver(b,'DN-1',{qty0:2});assert.deepEqual([has(b,'post'),has(b,'spare')],[96,17]);
});
await test('returns: good goes back, damaged is scrapped, repair waits in its own place',async()=>{
  const app=start([{sku:'post',qty:10,price:60}]);await deliver(app,'DN-1',{qty0:10});
  await app.fill('returnEdit',['so'],{q0:2,c0:'Good',reason:'Extra'});assert.equal(has(app,'post'),92);
  await app.fill('returnEdit',['so'],{q0:1,c0:'Damaged',reason:'Bent'});assert.equal(has(app,'post'),92);
  await app.fill('returnEdit',['so'],{q0:1,c0:'Repair',reason:'Paint'});
  assert.deepEqual([has(app,'post'),app.calc('physical',app.state,'post')],[92,93]);
  await assert.rejects(app.fill('returnEdit',['so'],{q0:7,reason:'Too many'}),/more than was delivered/);
});
await test('single parts of a delivered set can come back',async()=>{
  const app=start([{sku:'kit',qty:2,price:300}]);await deliver(app,'DN-1',{qty0:2});
  await app.fill('returnEdit',['so'],{p0_1:3,reason:'Loose clamps'});assert.equal(has(app,'clamp'),195);
});
await test('a purchase is received in parts',async()=>{
  const app=openApp({...demo(),purchases:[purchase([{sku:'net',qty:20,price:90}])]});
  await app.fill('receiptEdit',['po'],{ref:'GRN-1',qty0:15});
  assert.deepEqual([app.row('purchases','po').status,has(app,'net')],['Ordered',65]);
  await assert.rejects(app.fill('receiptEdit',['po'],{ref:'GRN-2',qty0:6}),/exceeds the outstanding/);
  await app.fill('receiptEdit',['po'],{ref:'GRN-2',qty0:5});
  assert.deepEqual([app.row('purchases','po').status,has(app,'net')],['Received',70]);
});
await test('moving between two stores changes the places, not the total',async()=>{
  const app=start([{sku:'post',qty:1,price:60}]);
  await move(app,'t1','Transfer Stock',[{sku:'post',location:'store',delta:-30},{sku:'post',location:'site-store',delta:30}]);
  assert.deepEqual([has(app,'post'),has(app,'post','site-store'),app.calc('physical',app.state,'post')],[70,30,100]);
  await assert.rejects(move(app,'t2','Transfer Stock',[{sku:'post',location:'store',delta:-71},{sku:'post',location:'site-store',delta:71}]),/Insufficient stock/);
});
await test('the balance list = the sum of all movements, per item and place',async()=>{
  const app=start([{sku:'kit',qty:5,price:300}]);await deliver(app,'DN-1',{qty0:5});
  await move(app,'t1','Transfer Stock',[{sku:'net',location:'store',delta:-50},{sku:'net',location:'site-store',delta:50}]);
  assert.deepEqual(app.calc('stockRows',app.state).map(r=>[r.sku,r.location,r.qty]).sort(),
    [['clamp','store',180],['net','site-store',50],['post','store',90],['spare','store',20]]);
});
await test('the server refuses deliveries that do not match the stock movements, and negative stock',async()=>{
  const app=start([{sku:'post',qty:10,price:60}]);
  await assert.rejects(app.change(s=>{s.sales[0].lines[0].delivered=5;}),/do not match the ledger/);
  await assert.rejects(app.change(s=>{s.events.push({id:'x',type:'Stock count',at:'2026-12-01T08:00:00.000Z',by:'x',note:'',lines:[{sku:'post',location:'store',delta:-101}]});}),/negative stock/);
});
finish();
