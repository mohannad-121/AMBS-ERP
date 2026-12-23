/* Stage 12: alerts checked by the server at every save (watch.js) and the two-step sign-in screens (mfa.js). Today is 2026-12-21. */
import assert from 'node:assert/strict';
import {openApp,demo,purchase,test,finish} from './lib/erp.mjs';

const start=(change=()=>{})=>{const d=demo();change(d);return openApp(d);};
const big=app=>app.fill('Alerts.edit',[],{title:'Big purchases',doc:'purchases',when:'value',days:'',amount:'2500',to:'Manager'});
const plain=x=>JSON.parse(JSON.stringify(x));

await test('alert log: opened at a save, the same "since" at the next saves, closed when the document no longer matches',async()=>{
  const app=start(d=>{d.purchases=[purchase([{sku:'post',qty:100,price:30}],{status:'Draft'})];});
  app.asBoss();await big(app);
  const rule=app.state.settings.alerts[0].id, w=plain(app.state.watch), since=w.open[rule].po.since;
  assert.deepEqual([w.open[rule].po.no,w.closed.length],['P00001',0]);
  await app.change(s=>{s.purchases[0].notes='Call first';});
  assert.equal(app.state.watch.open[rule].po.since,since);
  assert.match(app.run('Alerts.page()'),/Open since/);
  await app.change(s=>{s.purchases[0].lines[0].qty=50;});
  const c=plain(app.state.watch.closed);
  assert.deepEqual([Object.keys(app.state.watch.open[rule]).length,c.length,c[0].no,c[0].since,c[0].title],[0,1,'P00001',since,'Big purchases']);
  assert.ok(c[0].until>=since);assert.match(app.run('Alerts.page()'),/Closed alerts/);
});
await test('alert log: a rule switched off closes its alerts; what a browser sends as the log is ignored',async()=>{
  const app=start(d=>{d.purchases=[purchase([{sku:'post',qty:100,price:30}],{status:'Draft'})];});
  app.asBoss();await big(app);const rule=app.state.settings.alerts[0].id;
  await app.change(s=>{s.watch={at:'x',open:{fake:{po:{since:'2020-01-01',no:'X'}}},closed:[{rule:'fake'}]};});
  assert.deepEqual([Object.keys(plain(app.state.watch.open)),app.state.watch.closed.length],[[rule],0]);
  await app.change(s=>{s.settings.alerts[0].on=false;});
  const c=plain(app.state.watch.closed);assert.deepEqual([Object.keys(app.state.watch.open).length,c.length,c[0].off],[0,1,true]);
});
await test('a salesman and Operations never receive the alert log',async()=>{
  const app=start(d=>{d.purchases=[purchase([{sku:'post',qty:100,price:30}],{status:'Draft'})];});
  app.asBoss();await big(app);
  app.run("state.settings.roles={'sam@x':'Sales','ut@x':'Operations'}");
  assert.ok(app.state.watch);
  assert.deepEqual([app.run("'watch' in PRIV.opsView(state,'ut@x')"),app.run("'watch' in PRIV.view(state,'sam@x','2026-12-21')")],[false,false]);
});
await test('two-step sign-in: the level of the session is read from its token; Settings offers it',async()=>{
  const app=start();
  const tok=aal=>"'h.'+btoa(JSON.stringify("+JSON.stringify({aal})+"))+'.s'";
  assert.equal(app.run("CLOUD.session={access_token:"+tok('aal2')+"};Mfa.aal()"),'aal2');
  assert.equal(app.run("CLOUD.session={access_token:"+tok('aal1')+"};Mfa.aal()"),'aal1');
  assert.equal(app.run("CLOUD.session={access_token:'broken'};Mfa.aal()"),'aal1');
  app.asBoss();assert.match(JSON.stringify(app.run('OSet.apps()')),/Two-step sign-in.*Mfa\.open\(\)/);
});
finish();
