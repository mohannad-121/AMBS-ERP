/* Factory floor (Dec 2026): work steps with start / pause and good / scrapped pieces, closing a finished job, the capacity plan
   of the work centers and "what if". All of it reads and changes the production orders, purchases and work centers of AMBS. */
'use strict';

/* pieces that are finished, good or scrapped: they need no more raw material */
const orderMade=o=>(o.received||0)+(o.scrapped||0);
const orderLeft=o=>Math.max(0,o.qty-orderMade(o)-Math.max(0,scrapOf(o)-(o.scrapped||0)));   // good pieces that can still come

/* ---------------- Work steps ----------------
   step.runs: every time somebody worked on the step {who,from,to,good,scrap,why}; no `to` = working now. step.actual = the real
   minutes, written when the step is done. Scrapped pieces are booked with the next Receive pieces, so their raw material leaves
   the stock with the real pieces (order.scrapped, and the same number on the stock movement). */
const stepOut=x=>(x.runs||[]).reduce((n,r)=>({good:n.good+(r.good||0),scrap:n.scrap+(r.scrap||0)}),{good:0,scrap:0});
const stepRun=x=>(x.runs||[]).find(r=>!r.to)||null;
const stepWorked=x=>Math.round((x.runs||[]).reduce((n,r)=>n+Math.max(0,Date.parse(r.to||now())-Date.parse(r.from)),0)/6000)/10;
function scrapOf(o){return (o.steps||[]).reduce((n,x)=>n+stepOut(x).scrap,0);}
/* pieces that reach a step: what the step before it finished well */
function stepIn(o,step){let n=o.qty;for(const x of o.steps||[]){if(x.id===step.id)break;const t=stepOut(x);n=x.done&&x.runs?.length?Math.min(n,t.good):n-t.scrap;}return Math.max(0,n);}
/* good pieces waiting to be received, when every step is done and counted; null = not known */
function goodOf(o){const last=(o.steps||[]).at(-1);return last?.runs?.length&&o.steps.every(x=>x.done)?Math.max(0,stepOut(last).good-(o.received||0)):null;}
function endRuns(o){for(const x of o.steps||[]){const r=stepRun(x);if(r)r.to=now();}}
const orderNext=o=>o.steps?.find(x=>!x.done);
/* Start or continue: the clock of the step runs until Pause or Done */
function orderStart(id,stepId=''){
  const o0=get(state,'orders',id), st0=stepId?o0?.steps?.find(x=>x.id===stepId):orderNext(o0||{});if(!o0)return;
  const begin=o=>{if(!o.startedAt){o.startedAt=now();o.startedBy=whoami();}};
  if(!st0)return approval('Start production','The order goes In Progress.',s=>{const o=get(s,'orders',id);
    need(o?.status==='Released'&&!o.subcontract,'Release this order before starting it.');need(!o.startedAt,'This order already started.');begin(o);},'Start');
  const word=st0.startedAt?'Continue':'Start';
  formModal(word+' · '+st0.name,`<div class="form-grid">${suggestedInput('Who does the work? (optional)','who',(st0.runs||[]).at(-1)?.who||'',(state.employees||[]).filter(e=>e.active!==false).map(e=>e.name))}</div>`,async f=>{
    const who=valOf(f,'who').slice(0,120);
    await commit(s=>{
      const o=get(s,'orders',id), st=o?.steps?.find(x=>x.id===st0.id);
      need(o?.status==='Released'&&!o.subcontract,'Release this order before starting it.');
      need(st&&!st.done,'This step is already done.');need(!stepRun(st),'This step is already running.');
      const sv=svcBlock(s,st.workcenterId);need(!sv,(get(s,'workcenters',st.workcenterId)?.name||'This work center')+' needs its service first: '+(sv&&sv.no+' · '+sv.title)+' (Manufacturing › Maintenance).');
      if(who)for(const p of s.orders)for(const x of p.steps||[])need(stepRun(x)?.who.trim().toLowerCase()!==who.toLowerCase(),
        who+' is still working on '+p.no+' · '+x.name+'. Pause or finish that step first.');
      begin(o);st.startedAt=st.startedAt||now();(st.runs=st.runs||[]).push({who,from:now()});
    });
    return st0.name+(word==='Start'?' started.':' continues.');
  },{text:word,page:false});
}
const pieceFields=(good,scrap)=>number('Good pieces','good',good,0,1,false)+number('Scrapped pieces','scrap',scrap,0,1,false);
function readPieces(f){return {good:whole(valOf(f,'good')||0,'Good pieces',true),scrap:whole(valOf(f,'scrap')||0,'Scrapped pieces',true)};}
function putPieces(o,st,run,p){
  const t=stepOut(st), max=stepIn(o,st);need(t.good+t.scrap+p.good+p.scrap<=max,'Only '+pcs(Math.max(0,max-t.good-t.scrap))+' left on this step.');
  if(p.good)run.good=(run.good||0)+p.good;if(p.scrap)run.scrap=(run.scrap||0)+p.scrap;
}
const PAUSE_WHY=['Break','End of the day','Waiting for material','Machine stopped','Other job','Other'];
function orderPause(id,stepId){
  const st0=get(state,'orders',id)?.steps?.find(x=>x.id===stepId);if(!st0)return;
  formModal('Pause · '+st0.name,`<div class="form-grid">${select('Why?','why',same(PAUSE_WHY),'Break')}${pieceFields(0,0)}
    <div class="field full material-help">Pieces finished since the last start. Leave 0 to count them at the end.</div></div>`,async f=>{
    const p=readPieces(f), why=valOf(f,'why');need(PAUSE_WHY.includes(why),'Choose why the work stops.');
    await commit(s=>{
      const o=get(s,'orders',id), st=o?.steps?.find(x=>x.id===stepId), run=st&&stepRun(st);
      need(o?.status==='Released'&&run,'This step is not running.');putPieces(o,st,run,p);run.to=now();run.why=why;
    });
    return 'Paused.';
  },{text:'Pause',page:false});
}
function orderStep(id,stepId){
  const o0=get(state,'orders',id), st0=o0?.steps?.find(x=>x.id===stepId);if(!st0)return;
  const t=stepOut(st0), left=Math.max(0,stepIn(o0,st0)-t.good-t.scrap), worked=stepWorked(st0), long=(st0.runs||[]).some(r=>Date.parse(r.to||now())-Date.parse(r.from)>12*36e5);
  formModal('Done · '+st0.name,(t.good+t.scrap?note('Counted before: '+t.good+' good, '+t.scrap+' scrapped.'):'')+(long?note('The clock ran more than 12 hours without a pause. Correct the minutes if nobody worked all that time.','warn'):'')+
    `<div class="form-grid">${pieceFields(left,0)}${number('Actual minutes','actual',worked>0?worked:roundMeasured(st0.minutes),0,'any')}
    ${input('What went wrong? (when pieces are scrapped)','note','',{extra:'maxlength="200"'})}
    <div class="field full material-help">Planned ${esc(fmtMinutes(st0.minutes))}${worked>0?', the clock counted '+esc(fmtMinutes(worked)):''}.</div></div>`,async f=>{
    const actual=qty(valOf(f,'actual'),'Actual minutes',true), p=readPieces(f), text=valOf(f,'note').slice(0,200);
    await commit(s=>{
      const o=get(s,'orders',id), st=o?.steps?.find(x=>x.id===stepId);
      need(o?.status==='Released','Release this order before ticking work steps.');
      need(st&&!st.done,'This step is already done.');
      let run=stepRun(st);if(!run){run={who:'',from:now()};(st.runs=st.runs||[]).push(run);}
      putPieces(o,st,run,p);const all=stepOut(st);need(all.good+all.scrap>0,'Enter the good or scrapped pieces.');
      run.to=now();if(text)run.why=text;
      st.done=true;st.doneAt=now();st.doneBy=run.who||whoami();st.actual=roundMeasured(actual);
      if(!st.startedAt)st.startedAt=st.doneAt;
      if(!o.startedAt){o.startedAt=st.doneAt;o.startedBy=whoami();}
    });
    return orderStage(get(state,'orders',id))==='To Close'?'All steps done: the order is To Close. Press Receive pieces.':'Step done.';
  },{text:'Done',page:false});
}
/* the buttons of the step that is worked on now: at the top of the order and beside the step */
function stepButtons(o,x=orderNext(o)){
  if(o.status!=='Released'||o.subcontract||!x)return '';
  const a=`${escapeArg(o.id)},${escapeArg(x.id)}`, go=(t,fn,c='')=>button(t,`${fn}(${a})`,'btn-sm'+c);
  return stepRun(x)?go('Done','orderStep',' btn-primary')+go('Pause','orderPause'):x.startedAt?go('Continue','orderStart',' btn-primary')+go('Done','orderStep'):go('Start','orderStart',' btn-primary');
}
function stepText(o){const x=o.status==='Released'&&!o.subcontract?orderNext(o):null, r=x&&stepRun(x);
  return x?x.name+(r?' · '+[r.who,'working since '+stamp(r.from)].filter(Boolean).join(' · '):x.startedAt?' · paused':' · not started'):'';}
function stepsPanel(o){
  if(!o.steps?.length)return '';
  const next=o.status==='Released'?orderNext(o):null, total=o.steps.reduce((n,x)=>n+x.minutes,0), cost=o.steps.reduce((n,x)=>n+opCost(state,x.minutes,x),0);
  const uses=k=>aggregate((o.source||[]).filter(l=>l.op===k)).map(m=>labelOf(state,m.sku)+' '+qfmt(m.qty,item(state,m.sku)?.unit)).join(', ');
  const sub=t=>t?`<div class="sub">${esc(t)}</div>`:'';
  const status=x=>{const run=stepRun(x);
    if(x.done)return statusChip('ok','Done')+sub([x.doneBy,stamp(x.doneAt)].filter(Boolean).join(' · '));
    if(run)return statusChip('info','In Progress')+sub([run.who,'since '+stamp(run.from)].filter(Boolean).join(' · '))+`<div class="inv-acts">${stepButtons(o,x)}</div>`;
    if(x.startedAt)return statusChip('warn','Paused')+sub((x.runs||[]).at(-1)?.why)+(x===next?`<div class="inv-acts">${stepButtons(o,x)}</div>`:'');
    return x===next?stepButtons(o,x):statusChip('neutral','To Do');};
  return panel('Work steps',table(['Step','Work center','Planned time','Real time','Pieces','Status'],o.steps.map(x=>{const t=stepOut(x), w=x.done?x.actual??null:stepWorked(x)||null;return [
    esc(x.name)+(uses(x.id)?sub('Uses '+uses(x.id)):''),esc(x.workcenterId||!isOps()?opWhere(state,x):'—'),esc(fmtMinutes(x.minutes)),w==null?'—':esc(fmtMinutes(w)),
    t.good+t.scrap?esc(t.good+' good')+(t.scrap?` <span class="sales-late">${t.scrap} scrapped</span>`+sub([...new Set((x.runs||[]).filter(r=>r.scrap&&r.why&&!PAUSE_WHY.includes(r.why)).map(r=>r.why))].join(', ')):''):'—',status(x)];}))+
    `<div class="card-body sub">Planned ${esc(fmtMinutes(total))}${isOps()?'':` · labour ${esc(nfmt(cost,2))} AED`} · ${o.steps.filter(x=>x.done).length} of ${o.steps.length} steps done</div>`);
}

/* ---------------- Close a job ----------------
   A completed order is compared with its plan: material, time, pieces and (not for Operations) cost. Closing locks it: the server
   refuses every later change (books.js); only an administrator can open it again. order.closed={at,by,note} */
function canClose(o){return o.status==='Completed'&&!o.closed;}
const Job={
  /* what is still open before the job may be closed */
  open(s,o){return Qc.open(s).filter(r=>r.t==='checks'&&get(s,'checks',r.id)?.orderId===o.id).map(r=>r.no);},
  table(s,o){
    const r=productionRows(s,[o])[0];if(!r)return '';
    const diff=(p,a,f)=>{const d=roundMeasured(a-p);return Math.abs(d)<=0.005?'as planned':f(Math.abs(d))+(d>0?' more':' less');}, share=o.qty?r.made/o.qty:1, done=(o.steps||[]).filter(x=>x.done);
    const planT=(o.steps||[]).reduce((n,x)=>n+x.minutes*share,0), realT=done.reduce((n,x)=>n+(x.actual??x.minutes),0), money=n=>nfmt(n,2)+' AED', all=done.length===(o.steps||[]).length;
    const rows=[...r.lines.map(l=>{const u=item(s,l.sku)?.unit, q=n=>qfmt(roundMeasured(n),u);return [labelOf(s,l.sku),q(l.planned),q(l.actual),diff(l.planned,l.actual,q)];}),
      ...(o.steps?.length?[['Working time',fmtMinutes(planT),all?fmtMinutes(realT):'not complete',all?diff(planT,realT,fmtMinutes):'']]:[]),
      ...(isOps()?[]:[['Material cost',r.planCost-r.labourPlan-r.sub,r.realCost-r.labourReal-r.sub],...(o.steps?.length?[['Labour cost',r.labourPlan,r.labourReal]]:[]),...(r.sub?[['Subcontractor',r.sub,r.sub]]:[]),['Total cost',r.planCost,r.realCost],
        ...(r.made?[['Cost per good piece',r.planCost/r.made,r.realCost/r.made]]:[])].map(([t,p,a])=>[t,money(p),money(a),diff(p,a,money)]))];
    return note('Ordered '+pcs(o.qty)+' · '+r.made+' good'+(o.scrapped?' · '+o.scrapped+' scrapped':'')+(o.qty>r.made+(o.scrapped||0)?' · '+(o.qty-r.made-(o.scrapped||0))+' not made':''),r.made<o.qty?'warn':'info')+
      textTable(['','Planned for '+pcs(r.made),'Real','Difference'],rows);
  },
  close(id){
    const o=get(state,'orders',id);if(!o||!canClose(o))return;
    const bad=this.open(state,o), miss=(o.steps||[]).filter(x=>!x.done);
    if(bad.length)return toast('Quality check '+bad.join(', ')+' of this job is still open. Finish it on the Quality page first.','warn');
    formModal('Close job · '+o.no,this.table(state,o)+(miss.length?note('These steps were never marked as done. Enter the minutes that were really worked.','warn'):'')+
      `<div class="form-grid">${miss.map((x,i)=>number(x.name+' · minutes','m'+i,stepWorked(x)||roundMeasured(x.minutes),0,'any')).join('')}${input('Note (optional)','note','',{full:true,extra:'maxlength="300"'})}</div>`+note('After closing, nothing on this job can be changed.'),async f=>{
      const mins=miss.map((x,i)=>[x.id,qty(valOf(f,'m'+i),x.name+' minutes',true)]);
      await commit(s=>{const r=get(s,'orders',id);need(r&&canClose(r)&&sameCloudRecord(r,o),'This job changed. Open it again.');need(!this.open(s,r).length,'A quality check of this job is still open.');
        endRuns(r);for(const [k,m] of mins){const x=r.steps.find(x=>x.id===k);Object.assign(x,{done:true,doneAt:now(),doneBy:whoami(),actual:roundMeasured(m),startedAt:x.startedAt||now()});}
        r.closed={at:now(),by:whoami(),note:valOf(f,'note').slice(0,300)};});
      return o.no+' is closed.';
    },{text:'Close job',page:false});
  },
  reopen(id){approval('Open again','The job can be changed again. Who opened it stays on the job.',s=>{const o=get(s,'orders',id);need(isAdmin(),'Only an administrator can open a closed job.');need(o?.closed,'This job is not closed.');
    (o.reopened=o.reopened||[]).push({at:now(),by:whoami(),closedAt:o.closed.at,closedBy:o.closed.by});delete o.closed;},'Open again');}
};
function jobPanel(o){
  if(o.status!=='Completed')return '';
  const c=o.closed, was=(o.reopened||[]).map(r=>'Opened again by '+r.by+' · '+stamp(r.at));
  return panel('Planned and real',(c?note('Closed by '+c.by+' · '+stamp(c.at)+(c.note?' · '+c.note:'')):'')+Job.table(state,o)+(was.length?`<div class="card-body sub">${esc(was.join(' · '))}</div>`:''));
}

/* ---------------- Work center hours ----------------
   machines = how many can run at the same time, people = workers there (fewer workers than machines: the workers count), hours =
   working hours of a day, days = working days (0 Sunday … 6 Saturday), stops = [{id,from,to,machines,reason}] days it stands
   still (no `machines`: all of them). Without hours the plan counts 1 machine, 8 hours, Monday to Saturday. */
const WDAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], WWEEK=[1,2,3,4,5,6];
const wcSet=w=>w.hours>0;
const wcDays=d=>{const on=[1,2,3,4,5,6,0].filter(x=>(d||WWEEK).includes(x)), run=on.length>2&&on.every((x,i)=>!i||x===(on[i-1]+1)%7);return run?WDAY[on[0]]+'–'+WDAY[on.at(-1)]:on.map(x=>WDAY[x]).join(', ');};
function wcText(w){if(!wcSet(w))return statusChip('warn','Not filled in');const n=w.machines||1;
  return `<span class="nw">${esc(n+(n===1?' machine':' machines')+(w.people?' · '+w.people+(w.people===1?' worker':' workers'):'')+' · '+nfmt(w.hours,1)+' h')}</span><div class="sub">${esc(wcDays(w.days))}</div>`;}
function wcFields(w){return number('Machines or work places','machines',w.machines??'',1,1,false)+number('Workers (optional)','people',w.people??'',1,1,false)+number('Working hours a day','hours',w.hours??'',0,'any',false)+
  `<div class="field full"><label>Working days</label><div class="cp-days">${[1,2,3,4,5,6,0].map(d=>`<label><input name="day${d}" type="checkbox" ${(w.days||WWEEK).includes(d)?'checked':''}> ${WDAY[d]}</label>`).join('')}</div></div>`;}
function wcRead(f){
  const int=(k,t)=>{const v=valOf(f,k);if(v==='')return null;const n=+v;need(Number.isSafeInteger(n)&&n>0&&n<=200,t+' must be a whole number.');return n;};
  const machines=int('machines','Machines'), people=int('people','Workers'), h=valOf(f,'hours'), hours=h===''?null:+h, days=[0,1,2,3,4,5,6].filter(d=>checked(f,'day'+d));
  need(hours==null||hours>0&&hours<=24,'Working hours must be between 0 and 24.');need(hours!=null||!machines&&!people,'Enter the working hours a day.');need(hours==null||days.length,'Choose at least one working day.');
  return hours==null?{}:{machines:machines||1,...(people?{people}:{}),hours,days};
}

/* ---------------- Capacity plan ----------------
   Puts every open work step on its work center, day by day: the job that is needed first goes first, a job waits for its raw
   material and for the parts made before it, and a day holds no more minutes than its machines have. Jobs that Plan to order says
   are still to be made count too. Nothing is stored. `delay` {id,ship,days} and `stops` [{wc,from,to,machines}] are the "what if". */
const daysBetween=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
function capacityPlan(s,{dispatch=1,spare=2,delay=null,stops=[]}={}){
  const today=todayISO(), p=planToOrder(s,{dispatch,spare,delay}), jobs=new Map(), used=new Map(), HORIZON=400, later=(a,b)=>a.d!==b.d?(a.d>b.d?a:b):a.t>=b.t?a:b, wday=d=>new Date(d+'T12:00:00Z').getUTCDay();
  const wc=new Map(s.workcenters.map(w=>{const all=[...(w.stops||[]),...stops.filter(x=>!x.wc||x.wc===w.id),...svcStops(s,w.id)], places=Math.min(w.machines||1,w.people||999), len=(w.hours||8)*60, days=w.days||WWEEK;
    return [w.id,{w,len,open(day){if(!days.includes(wday(day)))return 0;let n=w.machines||1;for(const x of all)if(x.from<=day&&day<=x.to)n-=x.machines||n;return Math.max(0,Math.min(n,places));}}];}));
  const free={len:480,open:d=>WWEEK.includes(wday(d))?1e6:0};   // a step without a work center: nobody else waits for it
  // put `minutes` on a work center from {d,t} on; one job uses one machine at a time
  const place=(id,minutes,from)=>{const c=wc.get(id)||free;let {d,t}=from, rem=minutes, start='';
    for(let i=0;i<HORIZON;i++,d=dayAdd(d,1),t=0){const k=id+'|'+d, u=used.get(k)||0, room=Math.min(c.open(d)*c.len-u,c.len-t,rem);if(!(room>EPS))continue;
      start=start||d;used.set(k,u+room);rem-=room;t+=room;if(rem<=EPS)return {start,d,t};}
    return null;};
  for(const o of s.orders)if(['Draft','Released'].includes(o.status)){const left=(o.steps||[]).filter(x=>!x.done);
    jobs.set(o.id,{key:o.id,id:o.id,no:o.no,sku:o.sku,qty:orderLeft(o),need:p.need.get(o.id)||'',src:p.from.get(o.id)||(o.salesId?[o.salesId]:[]),run:left.some(x=>!!stepRun(x)),sub:!!o.subcontract,times:itemTimes(s,o.sku),begun:String(o.startedAt||'').slice(0,10),
      hasSteps:!!o.steps?.length,steps:left.map(x=>({name:x.name,wc:x.workcenterId||'',minutes:Math.max(0,x.minutes-stepWorked(x))}))});}
  for(const r of p.rows)if(r.type==='new'&&r.route!=='buy'){let steps=[];const {part,variant}=itemRoute(s,r.sku);if(r.route==='make')try{steps=orderSteps(s,part.id,variant,r.qty);}catch{}   // Plan to order already names the problem
    jobs.set(r.key,{key:r.key,id:'',no:'',sku:r.sku,qty:r.qty,need:r.date,src:r.src,run:false,sub:r.route==='sub',times:itemTimes(s,r.sku),begun:'',hasSteps:!!steps.length,steps:steps.map(x=>({name:x.name,wc:x.workcenterId||'',minutes:x.minutes}))});}
  // when everything a job or a delivery needs is there
  const ready=key=>{const l=p.links.get(key);let at={d:today,t:0}, why='', unknown=false, stuck=false;
    if(l){if(l.arr>today){at={d:l.arr,t:0};why=l.why;}unknown=l.unknown;
      for(const k of l.deps){const j=jobs.get(k);if(!j)continue;if(j.unknown)unknown=true;if(!j.end){stuck=true;continue;}const n=later(at,j.end);if(n!==at){at=n;why=labelOf(s,j.sku);}}}
    return {at,why,unknown,stuck};};
  const wait=new Set(jobs.keys());
  while(wait.size){
    const can=[...wait].filter(k=>[...(p.links.get(k)?.deps||[])].every(x=>!wait.has(x))), list=(can.length?can:[...wait]).map(k=>jobs.get(k));
    const j=list.sort((a,b)=>b.run-a.run||(a.need||'9999').localeCompare(b.need||'9999')||!!b.id-!!a.id||String(a.no).localeCompare(String(b.no)))[0], r=ready(j.key);wait.delete(j.key);
    let at=r.at, days=0, ok=!r.stuck;Object.assign(j,{wait:r.why,unknown:r.unknown,start:at.d,plan:[],stuck:r.stuck?r.why||'A part':''});
    if(ok&&j.steps.length){let first='';
      for(const x of j.steps){if(!(x.minutes>EPS))continue;const q=place(x.wc,x.minutes,at);if(!q){ok=false;j.stuck=wc.get(x.wc)?.w.name||x.name;break;}first=first||q.start;j.plan.push({...x,start:q.start,finish:q.d});at=q;}
      if(first)j.start=first;}
    else if(ok&&!j.hasSteps){   // no work steps: the days of Part lead times, from the day it started or can start
      const base=j.sub?j.times.total:j.times.make;if(base==null)j.unknown=true;days=base||0;
      if(j.begun){const end=dayAdd(j.begun,days);j.start=j.begun;at=end>today?{d:end,t:0}:{d:today,t:0};days=0;}}
    if(!j.sub)days+=(j.times.move||0)+(j.times.check||0);
    j.end=ok?(days?{d:dayAdd(at.d,days),t:0}:at):null;j.finish=j.end?.d||'';j.late=j.need&&j.finish>j.need?daysBetween(j.need,j.finish):0;
  }
  const deliveries=p.deliveries.map(x=>{const r=ready(x.key), ship=r.stuck?'':dayAdd(r.at.d,dispatch);return {...x,wait:r.why,unknown:r.unknown,ship,late:ship&&x.date&&ship>x.date?daysBetween(x.date,ship):0,stuck:r.stuck};});
  const monday=dayAdd(today,-((wday(today)+6)%7)), weeks=[0,1,2,3,4,5].map(i=>dayAdd(monday,i*7));
  const load=[...wc.values()].filter(c=>c.w.active!==false).map(({w,len,open})=>({id:w.id,weeks:weeks.map(m=>{let cap=0,u=0;for(let i=0;i<7;i++){const d=dayAdd(m,i);if(d<today)continue;cap+=open(d)*len;u+=used.get(w.id+'|'+d)||0;}return {cap,used:Math.round(u)};})}));
  return {jobs:[...jobs.values()].sort((a,b)=>(a.start||'9999').localeCompare(b.start||'9999')||(a.need||'9999').localeCompare(b.need||'9999')),deliveries,weeks,load,unset:s.workcenters.filter(w=>w.active!==false&&!wcSet(w)).length};
}
const Cap={
  tab:'',what:{kind:'late',doc:'',days:7,wc:'',from:'',to:'',machines:''},
  set(k){this.tab=k;App.render();},
  plan(extra={}){return capacityPlan(state,{...POrder.opt(),...extra});},
  status:x=>x.stuck?['bad','Cannot be planned']:x.late?['bad','Late '+x.late+(x.late===1?' day':' days')]:x.unknown?['neutral','Time missing']:x.need===''||x.date===''?['neutral','No date']:['ok','In time'],
  page(){
    const c=this.plan(), isLate=j=>j.late||j.stuck, day=d=>d?`<span class="nw">${esc(fmtDate(d))}</span>`:'—';
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Cap.set('${k}')">${esc(l)}${n==null?'':` <b>${n}</b>`}</button>`;
    const tabs=`<div class="mv-tabs">${tab('','Jobs',c.jobs.length)}${tab('late','Late',c.jobs.filter(isLate).length)}${tab('if','What if?')}</div>`;
    const top=head('Planning',TITLES.capacity,button('Machine stopped or holiday','Cap.stop()','','cal'))+(c.unset?`<div class="note warn fp-note"><span>${c.unset} work center${c.unset===1?' has':'s have'} no working hours yet. Until then the plan counts 1 machine, 8 hours a day, Monday to Saturday.</span>${link('workcenters')}</div>`:'');
    if(this.tab==='if')return top+`<section class="card erp-table"><div class="card-head"><div class="card-title">What if?</div></div>${tabs}${this.ifForm()}</section>`+this.ifResult(c);
    const pill=w=>{if(!w.cap)return '<span class="sub">Closed</span>';const n=Math.round(w.used/w.cap*100);return `<span class="cp-load" title="${esc(fmtMinutes(w.used)+' of '+fmtMinutes(w.cap))}"><i style="width:${Math.min(100,n)}%"${n>=90?' class="full"':''}></i><b>${n}%</b></span>`;};
    const stops=state.workcenters.flatMap(w=>(w.stops||[]).filter(x=>x.to>=todayISO()).map(x=>({w,x}))).sort((a,b)=>a.x.from.localeCompare(b.x.from));
    const jobs=this.tab==='late'?c.jobs.filter(isLate):c.jobs;
    return top+(c.load.length?`<section class="card erp-table"><div class="card-head"><div class="card-title">How full each work center is</div></div>${table(['Work center','Working hours',...c.weeks.map((w,i)=>i?'From '+fmtDate(w).replace(/ \d{2,4}$/,''):'This week')],c.load.map(l=>{const w=get(state,'workcenters',l.id);return [`<b>${esc(w.name)}</b>`+openBtn(`workcenterEdit(${escapeArg(w.id)})`),wcText(w),...l.weeks.map(pill)];}))}
      ${stops.length?`<div class="card-body cp-stops">${stops.map(({w,x})=>`<span class="cp-stop"><b>${esc(w.name)}</b> ${x.machines?esc(x.machines+(x.machines===1?' machine':' machines')):''} stopped ${esc(x.from===x.to?fmtDate(x.from):fmtDate(x.from)+' – '+fmtDate(x.to))}${x.reason?' · '+esc(x.reason):''} ${small('Remove',`Cap.unstop(${escapeArg(w.id)},${escapeArg(x.id)})`)}</span>`).join('')}</div>`:''}</section>`:'')+
      `<section class="card erp-table"><div class="card-head"><div class="card-title">When each job can be done</div></div>${tabs}
      <details class="pg-help"${PGH.o?' open':''} ontoggle="PGH.o=this.open"><summary>${ic('help')}How this page works</summary><div class="pg-help-b">AMBS puts every open work step on its work center, day by day. The job that is needed first goes first. A job waits for its raw material and for the parts made before it, and a day never holds more work than its machines can do. Jobs that Plan to order says are still to be made are counted too.</div></details>
      ${table(['Job','Item','Quantity','Work steps','Waits for','Start','Finish','Needed by','Status','For order'],jobs.map(j=>[(j.no?`<b>${esc(j.no)}</b>`:'<span class="sub">Not made yet</span>')+openBtn(j.id?`orderView(${escapeArg(j.id)})`:"App.go('opplan')"),esc(labelOf(state,j.sku)),esc(qfmt(j.qty,item(state,j.sku)?.unit)),
        j.plan.length?j.plan.map(x=>`<div class="nw">${esc(x.name)} <span class="sub">${esc(fmtMinutes(x.minutes)+' · '+fmtDate(x.finish))}</span></div>`).join(''):`<span class="sub">${j.sub?'Subcontractor':j.hasSteps?j.steps.length?'—':'All done':'No work steps'}</span>`,
        esc(j.wait||(j.unknown?'Lead time missing':'—')),day(j.start),day(j.finish),day(j.need),statusChip(...this.status(j))+(j.stuck?`<div class="sub">${esc(j.stuck)} has no open day</div>`:''),esc(j.src.map(id=>get(state,'sales',id)?.no).filter(Boolean).join(', ')||'—')]),
        this.tab?'No job is late.':'No production order is open and nothing has to be made.',jobs.map(j=>[j.no,labelOf(state,j.sku),...j.src.map(id=>get(state,'sales',id)?.no)].join(' ')))}</section>`;
  },
  stop(){
    if(!current(state,'workcenters').length)return toast('Add a work center first.','warn');
    formModal('Machine stopped or holiday',`<div class="form-grid">${select('Work center','wc',[['*','All work centers (holiday)'],...pair(current(state,'workcenters'),w=>w.name)],'*')}${input('Reason (optional)','reason','',{extra:'maxlength="120" placeholder="e.g. Repair, Eid holiday"'})}
      ${input('From','from',todayISO(),{type:'date',required:true})}${input('To','to',todayISO(),{type:'date',required:true})}${number('Machines that stop (empty = all)','machines','',1,1,false)}</div>`,async f=>{
      const id=valOf(f,'wc'), from=valOf(f,'from'), to=valOf(f,'to'), m=valOf(f,'machines')===''?0:whole(valOf(f,'machines'),'Machines');
      need(isoDate(from)&&isoDate(to)&&to>=from,'The last day cannot be before the first day.');
      await commit(s=>{for(const w of id==='*'?current(s,'workcenters'):[live(s,'workcenters',id)])
        (w.stops=w.stops||[]).push({id:key(),from,to,...(m&&m<(w.machines||1)?{machines:m}:{}),reason:valOf(f,'reason').slice(0,120)});});
      return 'Saved. The plan is worked out again.';
    },{text:'Save',page:false});
  },
  unstop(wid,id){approval('Remove','The work center counts as working on these days again.',s=>{const w=get(s,'workcenters',wid);need(w?.stops?.some(x=>x.id===id),'It is already removed.');w.stops=w.stops.filter(x=>x.id!==id);if(!w.stops.length)delete w.stops;},'Remove');},
  /* purchases that are ordered: all of it, or one container that is on its way */
  coming(){return state.purchases.filter(p=>p.status==='Ordered').flatMap(p=>{const v=get(state,'partners',p.partnerId)?.name||'', c=shipOpen(p);
    return [[p.id+'|',p.no+' · '+v+(c.length?' · everything':'')],...c.map(x=>[p.id+'|'+x.id,p.no+' · '+(x.container||x.bl||x.booking||'container')+(x.eta?' · arrives '+fmtDate(x.eta):'')])];});},
  change(k,v){this.what={...this.what,[k]:v};App.render();},
  ifForm(){
    const w=this.what, coming=this.coming(), ch=k=>`onchange="Cap.change('${k}',this.value)"`, sel=(l,k,rows,v)=>`<label class="fp-day">${esc(l)} <select class="sel" ${ch(k)}>${rows.map(([id,t])=>`<option value="${esc(id)}"${id===v?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
    const inp=(l,k,type,x='')=>`<label class="fp-day">${esc(l)} <input class="inp${type==='date'?' cp-date':''}" type="${type}" ${x} value="${esc(String(w[k]))}" ${ch(k)}></label>`;
    return `<div class="card-body fp-days cp-if">${sel('What happens?','kind',[['late','A purchase or container is late'],['stop','A machine stops']],w.kind)}`+
      (w.kind==='late'?(coming.length?sel('Which one?','doc',[['','Choose…'],...coming],w.doc)+inp('Days late','days','number','min="1" max="365" step="1"'):'<span class="sub">No purchase is on its way.</span>'):
        sel('Work center','wc',[['','Choose…'],['*','All work centers'],...pair(current(state,'workcenters'),x=>x.name)],w.wc)+inp('From','from','date')+inp('To','to','date')+inp('Machines (empty = all)','machines','number','min="1" step="1"'))+'</div>';
  },
  ifInput(){
    const w=this.what;
    if(w.kind==='late'){const [id,ship]=w.doc.split('|'), days=Math.round(+w.days), p=get(state,'purchases',id);return p?.status==='Ordered'&&days>0&&days<=365?{delay:{id,ship:ship||'',days}}:null;}
    if(!w.wc||!isoDate(w.from)||!isoDate(w.to)||w.to<w.from)return null;const m=Math.round(+w.machines);
    return {stops:[{wc:w.wc==='*'?'':w.wc,from:w.from,to:w.to,...(m>0?{machines:m}:{})}]};
  },
  /* the deliveries and jobs that move between the plan of today and the plan with the change */
  compare(c,n){
    const was=new Map(c.deliveries.map(d=>[d.key,d])), jobs=new Map(c.jobs.map(j=>[j.key,j]));
    return {moved:n.deliveries.map(d=>({d,b:was.get(d.key)})).filter(({d,b})=>b&&(d.ship!==b.ship||d.stuck!==b.stuck)),jobs:n.jobs.filter(j=>jobs.has(j.key)&&(j.finish||'9999')>(jobs.get(j.key).finish||'9999')).length};
  },
  ifResult(c){
    const x=this.ifInput();if(!x)return `<section class="card"><div class="empty">Choose what happens. AMBS works out which deliveries move. Nothing is saved.</div></section>`;
    const {moved,jobs}=this.compare(c,this.plan(x)), broken=moved.filter(({d,b})=>(d.late||d.stuck)&&!(b.late||b.stuck)).length, day=d=>d?`<span class="nw">${esc(fmtDate(d))}</span>`:'—';
    return `<section class="card erp-table"><div class="card-head"><div class="card-title">${moved.length?moved.length+(moved.length===1?' delivery moves':' deliveries move')+(broken?', '+broken+' of them '+(broken===1?'becomes':'become')+' late':', none becomes late'):'No delivery moves'}</div><span class="sub">${jobs} production job${jobs===1?' finishes':'s finish'} later. Nothing is saved.</span></div>
      ${table(['Order','Customer','Promised','Can leave now','Can leave then','Moves by','Then'],moved.map(({d,b})=>{const o=get(state,'sales',d.sale), n=d.ship&&b.ship?daysBetween(b.ship,d.ship):null;return [`<b>${esc(o?.no||'')}</b>`,esc(get(state,'partners',o?.partnerId)?.name||'—'),day(d.date),day(b.ship),day(d.ship),n==null?'—':esc(n+(Math.abs(n)===1?' day':' days')),statusChip(...this.status(d))];}),
        'Stock and other orders cover it: every delivery can still leave on the same day.')}</section>`;
  }
};
