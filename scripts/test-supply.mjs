/* Buying: vendor offers, arrival dates of containers, freight by weight. Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,purchase,test,finish} from './lib/erp.mjs';

const start=(purchases=[],change=()=>{})=>{const d={...demo(),purchases};d.materials=[{id:'steel',code:'M-1',name:'Steel',unit:'KG',rateKg:3,active:true}];change(d);return openApp(d);};
const first={sku:'post',qty:100,due:'2027-02-01',vendor:'vend',price:10,cur:'USD',rate:3.6725,freight:500,tool:0,max:'',reject:5,ready:'2027-01-20'};
const list=app=>app.calc('offerList',app.state,app.state.tenders[0]);
const box=(id,no,lines,more={})=>({id,container:no,bl:'',booking:'',vessel:'',etd:'2026-12-10',eta:'2027-01-12',lines,status:'On the way',at:'2026-12-10T08:00:00.000Z',by:'T',...more});
const two=()=>[purchase([{sku:'post',qty:10,price:30},{sku:'net',qty:5,price:100}],{shipments:[box('c1','MSCU 123456-7',[{ln:0,qty:10}])]}),
  purchase([{sku:'clamp',qty:100,price:5}],{id:'po2',no:'P00002',partnerId:'abroad',shipments:[box('c2','mscu1234567',[{ln:0,qty:50}]),box('c3','TCLU7654321',[{ln:0,qty:50}])]})];
const ship=(app,id)=>app.state.purchases.flatMap(p=>p.shipments||[]).find(x=>x.id===id);

await test('offers: currency, rejects, freight and tooling give one total in AED',async()=>{
  const app=start();await app.fill('Offers.edit',[],first);const [x]=list(app);
  // 100 / 0.95 = 105.3 → 106 pieces at 36.73 (10 USD) + 500
  assert.deepEqual([x.buy,x.price,x.total,x.short,x.late],[106,36.73,4393.38,false,false]);assert.equal(app.state.tenders[0].no,'OFF/00001');
});
await test('the best offer is enough and in time, then the cheapest',async()=>{
  const app=start([],d=>{for(const id of ['v3','v4'])d.partners.push({id,name:id,isCompany:true,isSupplier:true,supplierCode:id,active:true});});
  await app.fill('Offers.edit',[],first);const t=app.state.tenders[0].id, more=v=>app.fill('Offers.edit',[t],{cur:'AED',freight:'',reject:'',...v});
  await more({vendor:'abroad',price:20,ready:'2027-03-01'});await more({vendor:'v3',price:1,max:50});await more({vendor:'v4',price:42,ready:'2027-01-30'});
  assert.deepEqual(list(app).map(x=>[x.o.partnerId,x.total,x.short,x.late]),[['v4',4200,false,false],['vend',4393.38,false,false],['abroad',2000,false,true],['v3',100,true,false]]);
  await assert.rejects(more({vendor:'v4',price:1}),/already has an offer/);await assert.rejects(more({vendor:'v4',price:0.001}),/less than 0.01/);
});
await test('choosing makes one draft purchase; cancelled or deleted, the offers are open again',async()=>{
  const app=start();await app.fill('Offers.edit',[],first);const t=app.state.tenders[0], o=t.offers[0].id;
  await app.fill('Offers.choose',[t.id,o]);const p=app.state.purchases[0];
  assert.deepEqual([p.status,p.partnerId,p.lines[0].sku,p.lines[0].qty,p.lines[0].price],['Draft','vend','post',106,36.73]);assert.match(p.notes,/OFF\/00001.*Freight 500\.00 AED/);
  await assert.rejects(app.fill('Offers.choose',[t.id,o]),/already decided/);await assert.rejects(app.fill('Offers.edit',[t.id,o],{price:1}),/already decided/);assert.equal(app.state.purchases.length,1);
  await app.fill('deleteOperation',['purchases',p.id]);assert.equal(app.state.purchases.length,0);assert.equal(app.state.tenders[0].won,undefined);
  await app.fill('Offers.choose',[t.id,o]);await app.fill('purchaseStatus',[app.state.purchases[0].id,'Cancelled']);assert.equal(app.run('Offers.open().length'),1);
  await app.fill('Offers.remove',[t.id]);assert.equal(app.state.tenders.length,0);
});
await test('the server refuses a broken offer; the page draws',async()=>{
  const app=start();await app.fill('Offers.edit',[],first);await assert.rejects(app.change(s=>{s.tenders[0].offers[0].price=-1;}),/Invalid vendor offer/);await assert.rejects(app.change(s=>{s.tenders[0].won='nobody';}),/Invalid vendor offer/);
  assert.match(app.run('Offers.page()'),/Best offer/);await app.fill('Offers.choose',[app.state.tenders[0].id,app.state.tenders[0].offers[0].id]);assert.match(app.run("Offers.tab='done';Offers.page()"),/PR-2026-/);
});
await test('a salesman never receives the offers and cannot remove them; Operations can work with them',async()=>{
  const app=start();await app.fill('Offers.edit',[],first);app.run("state.settings.roles={'sam@x':'Sales','ut@x':'Operations'}");
  const [seen,kept,ops]=app.run(`(()=>{const v=PRIV.view(state,'sam@x','2026-12-21'), m=PRIV.merge(state,v,'sam@x','2026-12-21','2026-12-21T08:00:00.000Z'), o=structuredClone(PRIV.opsView(state,'ut@x'));o.tenders[0].note='x';return [v.tenders.length,m.tenders.length,PRIV.opsMerge(state,o,'ut@x').tenders[0].note];})()`);
  assert.deepEqual([seen,kept,ops],[0,1,'x']);
});
await test('container: line, voyage and ports are kept; a changed ETA stays on record',async()=>{
  const app=start(two());await app.fill('shipmentEdit',['po','c1'],{line:'MSC',voyage:'12E',pol:'Ningbo',pod:'Jebel Ali',eta:'2027-01-15'});
  const x=ship(app,'c1');assert.deepEqual([x.line,x.voyage,x.pol,x.pod,x.eta,x.moves.length,x.moves[0].from],['MSC','12E','Ningbo','Jebel Ali','2027-01-15',1,'2027-01-12']);
  await app.fill('shipmentEdit',['po','c1'],{vessel:'Anna'});assert.equal(ship(app,'c1').moves.length,1);
  for(const draw of ['upcomingPanel()',"shipmentsPanel(get(state,'purchases','po'))"])assert.match(app.run(draw),/Ningbo → Jebel Ali/);
});
await test('a new date goes to every purchase in the same container, never before it leaves',async()=>{
  const app=start(two());await app.fill('etaEdit',['po','c1'],{eta:'2027-01-20',why:'Port'});
  assert.deepEqual(['c1','c2','c3'].map(id=>ship(app,id).eta),['2027-01-20','2027-01-20','2027-01-12']);assert.equal(ship(app,'c2').moves[0].why,'Port');
  await assert.rejects(app.fill('etaEdit',['po','c1'],{eta:'2026-12-01'}),/before it leaves/);assert.equal(ship(app,'c1').eta,'2027-01-20');
});
await test('many dates: from Excel or typed; one wrong line changes nothing',async()=>{
  const app=start(two()), many=rows=>app.fill('etaMany',[],{rows});
  await assert.rejects(many('TCLU7654321, 20/01/2027\nNOPE1, 20/01/2027'),/Line 2: NOPE1 is not on the way/);await assert.rejects(many('TCLU7654321, 31/02/2027'),/not a date/);
  await assert.rejects(many('TCLU7654321, 20/01/2027\ntclu 7654321, 21/01/2027'),/twice/);assert.equal(ship(app,'c3').eta,'2027-01-12');
  assert.match(await many('Container\tDate\tNote\nTCLU7654321\t20/01/2027\tStorm\nMSCU1234567\t2027-01-22\t'),/3 arrival dates/);
  assert.deepEqual(['c1','c2','c3'].map(id=>ship(app,id).eta),['2027-01-22','2027-01-22','2027-01-20']);await assert.rejects(many('TCLU7654321;20/01/2027'),/already have/);
});
await test('landed cost by weight: the totals typed decide, are remembered, and are reversed exactly',async()=>{
  const app=start(two()), po=()=>app.row('purchases','po');await app.fill('landedAdd',['po'],{amount:100,split:'kg',w0:300,w1:100});
  assert.deepEqual(app.calc('landedShares',po()),[75,25]);assert.deepEqual({...po().landed[0].per},{post:30,net:20});
  assert.equal(app.calc('perOf',app.state,'post','kg'),30);await app.fill('landedAdd',['po'],{amount:10,split:'kg'});assert.deepEqual(app.calc('landedShares',po()),[82.5,27.5]);
  await assert.rejects(app.fill('landedAdd',['po'],{amount:10,split:'m3'}),/volume of at least one/);await app.fill('landedAdd',['po'],{amount:9,split:'m3',w0:2,w1:0});assert.deepEqual(app.calc('landedShares',po()),[91.5,27.5]);
  app.asAccounts();for(const x of po().landed.slice())await app.fill('landedReverse',['po',x.id],{reason:'Typing mistake'});assert.deepEqual(app.calc('landedShares',po()),[0,0]);
  await assert.rejects(app.change(s=>{s.purchases[0].landed.push({id:'z',kind:'Freight',amount:5,date:'2026-12-20',vendor:'',ref:'',split:'kg'});}),/Invalid landed cost/);
});
await test('steel in KG needs no typed weight; freight by weight goes into the average cost',async()=>{
  const app=start([purchase([{sku:'steel',qty:400,price:3},{sku:'net',qty:10,price:100}])]);await app.fill('receiptEdit',['po'],{ref:'DN-1',qty0:400,qty1:10});
  await app.fill('landedAdd',['po'],{amount:500,split:'kg',w1:100});assert.deepEqual(app.calc('landedShares',app.row('purchases','po')),[400,100]);
  assert.equal(app.run("AMBS_COSTS.average(AMBS_COSTS.pools(state).get('steel'))"),4);
});
await test('one freight bill over two purchases: to the last fil, once, and nothing half done',async()=>{
  const app=start(two()), at=id=>['po','po2'].indexOf(id), order=app.run("state.purchases.slice().sort(dateSort).map(p=>p.id)"), a=order.indexOf('po'), b=order.indexOf('po2');
  const v={amount:100,vendor:'Port agent',ref:'F-1',split:'kg',['p'+a]:true,['p'+b]:true,['w'+a+'_0']:10,['w'+a+'_1']:0,['w'+b+'_0']:20};
  await assert.rejects(app.fill('freightBill',[],{...v,split:'m3',['w'+b+'_0']:0}),/volume of at least one/);assert.equal(app.state.purchases.flatMap(p=>p.landed||[]).length,0);
  await app.fill('freightBill',[],v);assert.deepEqual(['po','po2'].map(id=>app.row('purchases',id).landed[0].amount),[33.33,66.67]);assert.deepEqual(app.calc('landedShares',app.row('purchases','po')),[33.33,0]);
  await assert.rejects(app.fill('freightBill',[],v),/already on/);await app.fill('freightBill',[],{...v,ref:'F-2',split:'value',amount:130});
  assert.deepEqual(['po','po2'].map(id=>app.row('purchases',id).landed[1].amount),[80,50]);await assert.rejects(app.fill('freightBill',[],{amount:5}),/Tick the purchases/);
});
finish();
