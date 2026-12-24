/* Container tracking by the shipping lines (Dec 2026): what the server reads from ShipsGo, and how the page writes it on the containers. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openApp,demo,purchase,test,finish} from './lib/erp.mjs';

const box=(id,no,more={})=>({id,container:no,bl:'',booking:'',vessel:'',etd:'2026-12-10',eta:'2027-01-12',lines:[{ln:0,qty:10}],status:'On the way',at:'2026-12-10T08:00:00.000Z',by:'T',...more});
const start=()=>openApp({...demo(),purchases:[purchase([{sku:'post',qty:20,price:30}],{shipments:[box('c1','MSCU1234567'),box('c2','TCLU7654321',{lines:[{ln:0,qty:5}]}),box('c3','OOCU4935001',{status:'Arrived',lines:[{ln:0,qty:5}]})]})]});
const ship=(app,id)=>JSON.parse(JSON.stringify(app.state.purchases.flatMap(p=>p.shipments||[]).find(x=>x.id===id)));
const answer=t=>`CLOUD.raw=async(m,b,path)=>{if(path!=='/track')throw Error('wrong path');return ${JSON.stringify(t)};};0`;

await test('the server keeps the few words AMBS needs from a ShipsGo shipment',()=>{
  const src=readFileSync(new URL('../supabase/functions/ambs-erp/index.js',import.meta.url),'utf8');
  const tracked=new Function(src.match(/function tracked\(sh\) \{[\s\S]*?\r?\n\}/)[0]+';return tracked;')();
  const at=(event,status,ts,where,vessel)=>({event,status,timestamp:ts,location:{name:where},vessel:vessel?{name:vessel}:null,voyage:vessel?'V1':null});
  const t=tracked({id:1002,status:'SAILING',carrier:{name:'MSC'},tokens:{map:'00000000-0000-0000-0000-000000000000'},
    route:{port_of_loading:{location:{name:'NINGBO'},date_of_loading:'2026-12-11T12:00:00+08:00'},port_of_discharge:{location:{name:'JEBEL ALI'},date_of_discharge:'2027-01-18T06:00:00+04:00'}},
    containers:[{movements:[at('GTIN','ACT','2026-12-09T10:00:00+08:00','NINGBO'),at('DEPA','ACT','2026-12-11T12:00:00+08:00','NINGBO','MSC ANNA'),at('ARRV','EST','2027-01-18T06:00:00+04:00','JEBEL ALI','MSC ANNA')]}]});
  assert.deepEqual(t,{id:1002,status:'SAILING',eta:'2027-01-18',etd:'2026-12-11',pol:'NINGBO',pod:'JEBEL ALI',line:'MSC',vessel:'MSC ANNA',voyage:'V1',
    last:{event:'DEPA',where:'NINGBO',at:'2026-12-11'},map:'https://map.shipsgo.com/ocean/shipments/1002?token=00000000-0000-0000-0000-000000000000'});
  assert.deepEqual(tracked({id:7,status:'INPROGRESS',route:null,containers:[]}),{id:7,status:'INPROGRESS',eta:'',etd:'',pol:'',pod:'',line:'',vessel:'',voyage:'',last:null,map:''});
});

await test('a new date from the line goes into the arrival date history; the rest is filled in',async()=>{
  const app=start();
  app.run(answer({tracks:{c1:{id:11,status:'SAILING',eta:'2027-01-18',etd:'2026-12-11',pol:'NINGBO',pod:'JEBEL ALI',line:'MSC',vessel:'MSC ANNA',voyage:'V1',last:{event:'DEPA',where:'NINGBO',at:'2026-12-11'},map:'https://map.shipsgo.com/ocean/shipments/11?token=abcdefgh'},
    c2:{id:12,status:'BOOKED',eta:'2027-01-12',etd:'',last:null,map:'javascript:alert(1)'},c3:{id:13,eta:'2027-02-01'}},failed:[],credits:false}));
  await app.act('ShipTrack.run');
  const a=ship(app,'c1'), b=ship(app,'c2');
  assert.deepEqual([a.eta,a.etd,a.vessel,a.voyage,a.pol,a.pod,a.line,a.track.id,a.track.status],['2027-01-18','2026-12-11','MSC ANNA','V1','NINGBO','JEBEL ALI','MSC',11,'SAILING']);
  assert.deepEqual(a.moves.map(m=>[m.from,m.to,m.why]),[['2027-01-12','2027-01-18','Shipping line (MSC)']]);
  assert.equal(b.moves,undefined,'the same date is no change');assert.equal(b.track.map,'','only ShipsGo map links are kept');
  assert.equal(ship(app,'c3').eta,'2027-01-12','a received container is not touched');
  assert.match(app.messages.join(' '),/1 arrival date changed/);
  assert.match(app.run('trackCell(state.purchases[0].shipments[0])'),/Sailing · Left the port NINGBO/);
});

await test('an earlier arrival than the old ETD clears the ETD instead of failing; a bad answer changes nothing',async()=>{
  const app=start();
  app.run(answer({tracks:{c1:{id:1,eta:'2026-12-08'},c2:'nonsense'}}));await app.act('ShipTrack.run');
  assert.deepEqual([ship(app,'c1').eta,ship(app,'c1').etd],['2026-12-08','']);assert.equal(ship(app,'c2').track,undefined);
});

await test('no key on the server: tracking says so once and stops asking; salesmen never ask',async()=>{
  const app=start();let asked=0;
  app.run(`CLOUD.raw=async()=>{__asked=(globalThis.__asked||0)+1;throw Object.assign(Error('Tracking is not switched on yet: the ShipsGo key is missing on the server.'),{status:501});};0`);
  await app.act('ShipTrack.run');assert.match(app.run('ShipTrack.off'),/ShipsGo key/);assert.match(app.run('ShipTrack.head()'),/Tracking is off/);
  app.run('ShipTrack.at=0');await app.act('ShipTrack.auto');asked=app.run('__asked');assert.equal(asked,1,'auto does not ask again once it is off');
  const s=start();s.run("state.settings.roles={tester:'Sales'};CLOUD.role='staff';__asked=0;"+answer({tracks:{}}).replace('{if','{__asked++;if'));
  await s.act('ShipTrack.run');assert.equal(s.run('__asked'),0);assert.equal(s.run('ShipTrack.head()'),'');
});

finish();
