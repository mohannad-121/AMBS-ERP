/* Factory pages (Dec 2026): Quality, Plan to order and Part lead times. They read and change the same records as the rest of
   AMBS (stock movements, production orders, purchase requests), so there is one stock number and one list of orders. */
'use strict';

/* ---------------- Quality: every check in one list ----------------
   Two kinds: the checks of received goods (a store that receives in 3 steps: a transfer with t.qc, see qcDecide in app.js) and the
   checks made by hand on goods in a store (state.checks: {id,no,sku,location,qty,failed,result,note,orderId,eventId,by,at}).
   What fails moves to the store's "Rejected (QC)" location. A failure stays open until it says what is done about it (fix:
   {what,who,due,note,cause,action,by,at,doneAt,doneBy,doneKey,verified:{by,key,at},reopened:[{by,key,at,why}]}).
   Stage 8: the root cause and the corrective action are written down; somebody other than the person who did it checks the result
   (Verify) or sends it back (Reopen). Checks closed before (no doneKey) need no second look. */
const QC_FIX=['Repair','Return to vendor','Scrap','Use as it is','Make again','Other'];
const Qc={
  tab:'',set(k){this.tab=k;App.render();},
  rows(s=state){
    return [...s.transfers.filter(t=>t.qc).map(t=>({t:'transfers',id:t.id,no:t.no,at:t.qc.at,by:t.qc.by,result:t.qc.result,note:t.qc.note||'',fix:t.qc.fix,from:t.reference||'',
        lines:t.lines.map(l=>({sku:l.sku,qty:l.qty,failed:(t.qc.failed||[]).find(x=>x.sku===l.sku)?.qty||0}))})),
      ...(s.checks||[]).map(c=>({t:'checks',id:c.id,no:c.no,at:c.at,by:c.by,result:c.result,note:c.note||'',fix:c.fix,from:c.orderId?get(s,'orders',c.orderId)?.no||'':'',lines:[{sku:c.sku,qty:c.qty,failed:c.failed||0}]}))]
      .sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  },
  bad:r=>['Failed','Partly failed'].includes(r.result),
  open(s=state){return this.rows(s).filter(r=>this.bad(r)&&!r.fix?.doneAt);},
  toVerify(s=state){return this.rows(s).filter(r=>this.bad(r)&&r.fix?.doneAt&&r.fix.doneKey&&!r.fix.verified);},
  late:r=>!!r.fix?.due&&!r.fix.doneAt&&r.fix.due<todayISO(),
  nextNo(s){return 'QC/'+String((s.checks||[]).reduce((n,c)=>Math.max(n,+String(c.no).slice(3)||0),0)+1).padStart(5,'0');},
  rejected(s=state){const ids=new Set(s.locations.filter(l=>l.qcReject).map(l=>l.id));return stockRows(s).filter(b=>ids.has(b.location)&&b.qty>EPS);},
  page(){
    const all=this.rows(), open=this.open(), wait=qcWaiting(), rej=this.rejected();
    const check=this.toVerify(), list=this.tab==='open'?open:this.tab==='check'?check:this.tab==='pass'?all.filter(r=>!this.bad(r)):this.tab==='bad'?all.filter(r=>this.bad(r)):all;
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Qc.set('${k}')">${esc(l)} <b>${n}</b></button>`;
    const fixCell=r=>{if(!this.bad(r))return '<span class="sub">—</span>';const f=r.fix, a=`${escapeArg(r.t)},${escapeArg(r.id)}`;
      const why=f&&(f.cause||f.action)?`<div class="sub">${esc([f.cause&&'Cause: '+f.cause,f.action&&'Action: '+f.action].filter(Boolean).join(' · '))}</div>`:'';
      if(f?.verified)return statusChip('ok','Verified · '+f.what)+`<div class="sub">${esc('done '+stamp(f.doneAt)+' · '+f.doneBy+' · checked by '+f.verified.by)}</div>`+why;
      if(f?.doneAt&&f.doneKey)return statusChip('warn','Done · '+f.what+' · to verify')+`<div class="sub">${esc(stamp(f.doneAt)+' · '+f.doneBy)}</div>`+why+
        `<div class="inv-acts">${f.doneKey!==meKey()?small('Verify',`Qc.verify(${a})`):'<span class="sub">Somebody else verifies</span>'}${small('Reopen',`Qc.reopen(${a})`)}</div>`;
      if(f?.doneAt)return statusChip('ok','Done · '+f.what)+`<div class="sub">${esc(stamp(f.doneAt)+' · '+f.doneBy)}</div>`+why;
      return (f?`<b>${esc(f.what)}</b><div class="sub">${esc([f.who,f.due&&'by '+fmtDate(f.due)].filter(Boolean).join(' · '))}</div>${why}${f.reopened?.length?statusChip('warn','Reopened · '+f.reopened.at(-1).why):''}${this.late(r)?statusChip('bad','Late'):''}`:'')+
        `<div class="inv-acts">${f?small('Done',`Qc.done(${a})`):small('Decide what to do',`Qc.fix(${a})`)}</div>`;};
    return head('Inventory',TITLES.quality,button('New check','Qc.edit()','btn-primary','plus'))+qcPanel()+
      `<section class="card erp-table"><div class="card-head"><div class="card-title">Quality checks</div></div>
      <div class="mv-tabs">${tab('','All',all.length)}${tab('open','Failed, still open',open.length)}${check.length||this.tab==='check'?tab('check','To verify',check.length):''}${tab('bad','Failed',all.filter(r=>this.bad(r)).length)}${tab('pass','Passed',all.filter(r=>!this.bad(r)).length)}</div>
      ${table(['Date','Check','Items checked','Result','What is wrong','What we do about it'],list.map(r=>[esc(stamp(r.at)),`<b>${esc(r.no)}</b>${r.from?`<div class="sub">${esc(r.from)}</div>`:''}`+(r.t==='transfers'?openBtn(`transferView(${escapeArg(r.id)})`):''),
        r.lines.map(l=>esc(labelOf(state,l.sku)+' × '+qfmt(l.qty,item(state,l.sku)?.unit))+(l.failed>EPS?` <span class="sales-late">${esc(qfmt(l.failed))} failed</span>`:'')).join('<br>'),
        statusChip(this.bad(r)?'bad':r.result==='Passed'?'ok':'warn',r.result)+`<div class="sub">${esc(r.by||'')}</div>`,esc(r.note||'—'),fixCell(r)]),
        this.tab?'Nothing here.':wait.length?'No check is recorded yet. The goods above are waiting for one.':'No quality check yet. Click “New check”.',list.map(r=>[r.no,r.from,r.note,...r.lines.map(l=>labelOf(state,l.sku))].join(' ')))}</section>`+
      (rej.length?`<section class="card erp-table"><div class="card-head"><div class="card-title">Failed goods, kept apart from normal stock (${rej.length})</div></div>${table(['Item','Quantity','Where',''],rej.map(b=>[esc(labelOf(state,b.sku)),esc(qfmt(b.qty,item(state,b.sku)?.unit)),esc(locName(state,b.location)),
        `<div class="inv-acts">${small('Move',`inventoryForm('transfer',{sku:${escapeArg(b.sku)},location:${escapeArg(b.location)}})`)}${small('Scrap',`scrapForm({sku:${escapeArg(b.sku)},location:${escapeArg(b.location)}})`)}</div>`]))}</section>`:'');
  },
  edit(){
    const locs=custody().filter(l=>!l.partnerId&&!l.qcReject), orders=state.orders.filter(o=>['Released','Completed'].includes(o.status)).slice().sort(dateSort).slice(0,60);
    formModal('Quality check',`<div class="form-grid">${searchable('Item','sku',pair(skus()),'')}${select('Where is it?','location',locs.map(l=>[l.id,locName(state,l.id)]),homeLocation(state)?.id||'')}
      ${number('Quantity checked','qty','',0)}${number('Quantity failed','failed',0,0,'any',false)}
      ${input('What is wrong? (when something failed)','note','',{full:true,extra:'maxlength="200" placeholder="e.g. Weld crack at the base plate"'})}
      ${select('Production order (optional)','orderId',orders.map(o=>[o.id,o.no+' · '+labelOf(state,o.sku)]),'',false,'None')}</div>`,async f=>{
      let bad=0;
      await commit(s=>{
        const it=stockItem(s,valOf(f,'sku')), at=loc(s,valOf(f,'location')), n=componentQty(valOf(f,'qty'),it.unit,'Quantity checked'), note=valOf(f,'note').slice(0,200), orderId=valOf(f,'orderId');
        bad=componentQty(valOf(f,'failed')||0,it.unit,'Quantity failed',true);
        need(!at.partnerId&&!at.qcReject,'Choose one of our stores.');
        need(bad<=n+EPS,'The failed quantity is more than was checked.');
        need(n<=availability(s,it.id,at.id)+EPS,'Only '+qfmt(availability(s,it.id,at.id),it.unit)+' of '+label(it)+' at '+locName(s,at.id)+'.');
        need(!(bad>EPS)||note,'Write what is wrong.');
        const no=this.nextNo(s), c={id:key(),no,sku:it.id,location:at.id,qty:n,failed:bad,result:bad>EPS?(bad>=n-EPS?'Failed':'Partly failed'):'Passed',note,...(orderId?{orderId}:{}),by:whoami(),at:now()};
        if(bad>EPS){c.eventId=key();const rej=rejectAt(s,rootStore(s,at.id).id).id;
          event(s,c.eventId,'Transfer Stock',[{sku:it.id,location:at.id,delta:-bad},{sku:it.id,location:rej,delta:bad}],no+' · quality check failed · '+note);get(s,'events',c.eventId).reference=no;}
        s.checks.push(c);
      });
      return bad>EPS?'Check saved. The failed goods moved to Rejected (QC).':'Check saved: passed.';
    },{text:'Save check',page:false});
  },
  target(s,t,id){const r=t==='checks'?(s.checks||[]).find(c=>c.id===id):get(s,'transfers',id)?.qc;need(r&&this.bad(r),'This check changed. Open the page again.');return r;},
  fix(t,id){
    formModal('What do we do about it?',`<div class="form-grid">${select('Decision','what',same(QC_FIX),'Repair')}${suggestedInput('Who does it?','who','',(state.employees||[]).filter(e=>e.active!==false).map(e=>e.name))}
      ${input('Finish by','due','',{type:'date'})}${input('Root cause: why did it happen?','cause','',{full:true,extra:'maxlength="200" placeholder="e.g. Welding wire of the wrong grade"'})}
      ${input('Corrective action: so it does not happen again','action','',{full:true,extra:'maxlength="200" placeholder="e.g. Wire grade checked at receipt"'})}${input('Note (optional)','note','',{full:true,extra:'maxlength="200"'})}</div>`,async f=>{
      const what=valOf(f,'what'), due=valOf(f,'due');need(QC_FIX.includes(what),'Choose what to do.');need(!due||isoDate(due),'Enter a valid date.');
      await commit(s=>{const r=this.target(s,t,id);need(!r.fix,'Somebody already decided this one.');r.fix={what,who:valOf(f,'who').slice(0,120),due,note:valOf(f,'note').slice(0,200),cause:valOf(f,'cause').slice(0,200),action:valOf(f,'action').slice(0,200),by:whoami(),at:now()};});return 'Saved.';
    },{text:'Save',page:false});
  },
  done(t,id){approval('Mark as done','The failed goods are dealt with. If they moved, record it with Move or Scrap at the bottom of this page.',s=>{const r=this.target(s,t,id);need(r.fix&&!r.fix.doneAt,'This one is already done.');Object.assign(r.fix,{doneAt:now(),doneBy:whoami(),doneKey:meKey()});},'Mark as done');},
  // somebody other than the person who did it looks at the result
  verify(t,id){approval('Verify','You checked the result: the problem is solved.',s=>{const r=this.target(s,t,id);need(r.fix?.doneAt&&!r.fix.verified,'This one changed. Open the page again.');
    need(r.fix.doneKey!==meKey(),'Somebody else verifies what you did.');r.fix.verified={by:whoami(),key:meKey(),at:now()};},'Verify');},
  reopen(t,id){formModal('Reopen',`<div class="form-grid">${input('What is still wrong?','why','',{full:true,required:true,extra:'maxlength="200"'})}</div>`,async f=>{
    const why=valOf(f,'why').trim().slice(0,200);need(why,'Write what is still wrong.');
    await commit(s=>{const r=this.target(s,t,id);need(r.fix?.doneAt,'This one is not done.');need(!r.fix.verified||canApprove(),'Only a Manager reopens a verified one.');
      r.fix.reopened=[...(r.fix.reopened||[]),{by:whoami(),key:meKey(),at:now(),why}];for(const k of ['doneAt','doneBy','doneKey','verified'])delete r.fix[k];});return 'Reopened.';
  },{text:'Reopen',page:false});}
};
/* the "Rejected (QC)" location of a store, made the first time it is needed */
function rejectAt(s,storeId){
  const store=get(s,'locations',storeId);
  let l=s.locations.find(x=>x.parentId===store.id&&x.qcReject&&x.active!==false);
  if(!l){l={id:key(),name:'Rejected (QC)',city:store.city||'',address:store.address||'',url:'',notes:'Goods that failed the quality check at '+store.name+'. Return them to the vendor or scrap them.',
    lat:null,lng:null,stock:true,active:true,delivery:false,parentId:store.id,qcReject:true};add(s.locations,l);}
  return l;
}

/* ---------------- Part lead times ----------------
   Days for one part or raw material (r.times on the item): make = the vendor's or the factory's own days, move = transport to our
   store, check = quality check, spare = safety days. Without its own `make`, the vendor's Lead time (bought) or the BoM's days to
   prepare + lead time (made) is used. All days are calendar days. */
const LT=[['make','Making / vendor'],['move','Transport'],['check','Checking'],['spare','Spare']];
const dayAdd=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
function itemRoute(s,sku){
  const it=item(s,sku), part=get(s,'parts',it?.partId||sku), variant=it?.partId?sku:'';
  if(part?.source!=='Manufactured')return {how:'buy',part,variant,vendor:vendorFor(s,sku)};
  const r=partRecipe(s,part.id,variant), sub=subOf(s,part.id,variant);
  return {how:sub?'sub':'make',part,variant,recipe:r,vendor:sub?get(s,'partners',sub.subcontractorId):null};
}
function itemTimes(s,sku,route=itemRoute(s,sku)){
  const it=item(s,sku), own=(it?.partId?get(s,'parts',it.partId):it)?.times||{}, r=route.recipe;
  const base=own.make??(route.how==='buy'?route.vendor?.leadTime:r&&(r.prepDays!=null||r.leadDays!=null)?(r.prepDays||0)+(r.leadDays||0):null);
  return {make:base??null,own:own.make!=null,move:own.move||0,check:own.check||0,spare:own.spare||0,total:base==null?null:base+(own.move||0)+(own.check||0)+(own.spare||0)};
}
const HOW={buy:'Buy',make:'Make',sub:'Subcontract'};
const Times={
  tab:'miss',set(k){this.tab=k;App.render();},
  rows(s=state){return [...current(s,'parts'),...current(s,'materials')].filter(r=>r.source!=='Stocked').map(r=>{const route=itemRoute(s,r.id);return {r,route,t:itemTimes(s,r.id,route)};})
    .sort((a,b)=>String(a.r.code).localeCompare(String(b.r.code),undefined,{numeric:true}));},
  page(){
    const all=this.rows(), miss=all.filter(x=>x.t.total==null), list=this.tab==='miss'?miss:all, d=n=>n?esc(String(n)):'<span class="sub">·</span>';
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Times.set('${k}')">${esc(l)} <b>${n}</b></button>`;
    return head('Planning',TITLES.leadtimes,button('Fill many at once','Times.many()','btn-primary','edit'))+
      `<section class="card erp-table"><div class="card-head"><div class="card-title">Days each item needs</div></div><div class="mv-tabs">${tab('miss','Time missing',miss.length)}${tab('','All items',all.length)}</div>
      ${table(['Item','How we get it','Making / vendor days','Transport','Checking','Spare','Total days',''],list.map(({r,route,t})=>[cell(r.name,r.code),esc(HOW[route.how]+(route.vendor?' · '+route.vendor.name:'')),
        t.make==null?statusChip('warn','Missing'):esc(String(t.make))+(t.own?'':` <span class="sub">${route.how==='buy'?'from the vendor':'from the BoM'}</span>`),d(t.move),d(t.check),d(t.spare),t.total==null?'—':`<b>${t.total}</b>`,small('Edit',`Times.edit(${escapeArg(kindOf(state,r.id))},${escapeArg(r.id)})`)]),
        this.tab==='miss'?'Every item has its time. Plan to order can work out all dates.':'No parts or raw materials yet.',list.map(({r,route})=>[r.code,r.name,route.vendor?.name].join(' ')))}</section>`;
  },
  fields(t={},ph=''){return LT.map(([k,l])=>input(l+' (days)',k,t[k]??'',{type:'number',extra:`min="0" max="365" step="1" placeholder="${k==='make'?esc(ph):'0'}"`})).join('');},
  read(f){const t={};for(const [k,l] of LT){const v=valOf(f,k);if(v==='')continue;const n=+v;need(Number.isSafeInteger(n)&&n>=0&&n<=365,l+' must be whole days, 0 to 365.');t[k]=n;}return t;},
  put(r,t){const x=Object.fromEntries(Object.entries(t).filter(([k,n])=>n||k==='make'));if(Object.keys(x).length)r.times=x;else delete r.times;r.updated=now();},
  edit(type,id){
    const r=get(state,type,id), route=itemRoute(state,id), x=itemTimes(state,id,route);
    formModal('Lead time · '+label(r),`<div class="form-grid">${this.fields(r.times,x.own||x.make==null?'e.g. 7':x.make+' ('+(route.how==='buy'?'from the vendor':'from the BoM')+')')}</div>`,async f=>{
      const t=this.read(f);await commit(s=>{const q=live(s,type,id);need(sameCloudRecord(q.times||{},r.times||{}),'Somebody changed these days. Open it again.');this.put(q,t);});return 'Lead time saved.';
    },{text:'Save',page:false});
  },
  groups(){const g=new Map([['miss','All items with no time'],['make','Everything we make in house']]);for(const {route} of this.rows())if(route.vendor)g.set(route.how+':'+route.vendor.id,(route.how==='sub'?'Made by ':'Bought from ')+route.vendor.name);return [...g];},
  pick(s,g){return this.rows(s).filter(({route,t})=>g==='miss'?t.total==null:g==='make'?route.how==='make':route.how+':'+route.vendor?.id===g);},
  many(){
    formModal('Fill many lead times',`<div class="form-grid">${select('For','group',this.groups(),'miss')}${this.fields({},'e.g. 7')}</div>`+note('Only the boxes you fill are changed.'),async f=>{
      const t=this.read(f), g=valOf(f,'group');let n=0;need(Object.keys(t).length,'Enter at least one number of days.');
      await commit(s=>{n=0;for(const {r} of this.pick(s,g)){this.put(r,{...(r.times||{}),...t});n++;}need(n,'No item is in this group.');});return n+' item'+(n===1?'':'s')+' updated.';
    },{text:'Save',page:false});
  }
};

/* ---------------- Plan to order ----------------
   Works back from the delivery date of every confirmed order: ready in our store = delivery − dispatch days − spare days. Finished
   sets and parts in stock are used first (earliest delivery first), then what is already being bought or made, and only the rest is
   planned: buy, make or subcontract, down through the bills of materials. Start by = needed by − the item's lead time.
   Nothing is stored: the plan is worked out again from the real records each time.
   For the capacity plan (floor.js) it also tells what each job and delivery waits for: links = key → {arr: the day its bought goods
   arrive, why, unknown, deps: jobs}. `delay` {id,ship,days}: a purchase, or one container of it, comes that many days later. */
function planToOrder(s,{dispatch=1,spare=2,delay=null}={}){
  const today=todayISO(), pool=dplanStock(s), supply=new Map(), rows=new Map(), issues=new Set(), orders=s.orders.filter(o=>['Draft','Released'].includes(o.status));
  const links=new Map(), linkOf=k=>{if(!links.has(k))links.set(k,{arr:'',why:'',unknown:false,deps:new Set()});return links.get(k);}, needOf=new Map(), fromOf=new Map(), deliveries=[];
  const buyWait=(by,date,why)=>{for(const k of by){const l=linkOf(k);if(!date)l.unknown=true;else if(date>l.arr){l.arr=date;l.why=why;}}}, jobWait=(by,job)=>{for(const k of by)if(k!==job)linkOf(k).deps.add(job);};
  const slip=(p,ship,date)=>delay?.id===p.id&&(!delay.ship||delay.ship===ship)?dayAdd(date>today?date:today,delay.days):date;
  const put=(sku,x)=>{if(x.qty>EPS){if(!supply.has(sku))supply.set(sku,[]);supply.get(sku).push(x);}};
  for(const o of orders){const t=itemTimes(s,o.sku).total, draft=o.status==='Draft';
    put(o.sku,{kind:'orders',doc:o,qty:orderLeft(o),draft,date:draft||t==null?'':dayAdd(String(o.startedAt||o.at||now()).slice(0,10),t)});}
  for(const p of s.purchases)if(OPEN_PUR.includes(p.status)&&!p.orderId)p.lines.forEach((l,ln)=>{   // a dropship goes to the subcontractor (toSend counts it)
    for(const c of shipOpen(p))for(const x of c.lines)if(x.ln===ln)put(l.sku,{kind:'purchases',doc:p,qty:x.qty,draft:false,date:slip(p,c.id,c.eta||'')});
    const t=get(s,'partners',p.partnerId)?.leadTime, ordered=p.status==='Ordered';
    put(l.sku,{kind:'purchases',doc:p,qty:notShipped(p,ln),draft:!ordered,date:slip(p,'',ordered&&t!=null?dayAdd(String(p.at||now()).slice(0,10),t):'')});});
  for(const l of supply.values())l.sort((a,b)=>a.draft-b.draft||(a.date||'9999').localeCompare(b.date||'9999'));
  const row=(k,x,q,src)=>{const r=rows.get(k)||{key:k,...x,qty:0,src:new Set()};r.qty=roundMeasured(r.qty+q);src.forEach(id=>r.src.add(id));rows.set(k,r);};
  const stock=(sku,q)=>{const h=Math.min(Math.max(0,pool.get(sku)||0),q);if(h>EPS)pool.set(sku,roundMeasured(pool.get(sku)-h));return roundMeasured(q-h);};   // what is still missing
  // everything that is needed: item → [{qty, date, src}]. First by the deliveries, then by what is made for them
  const needs=new Map(), want=(sku,q,date,src,by)=>{if(q>EPS){if(!needs.has(sku))needs.set(sku,[]);needs.get(sku).push({q,date,src:[...src],by});}};
  const jobs=s.sales.filter(dplanOpen).flatMap(dplanRows).sort((a,b)=>(a.d.date||'').localeCompare(b.d.date||'')||String(a.o.date).localeCompare(String(b.o.date)));
  for(const {o,d} of jobs){
    if(!d.date)issues.add(o.no+' has no delivery date: planned as needed today.');
    const date=d.date?dayAdd(d.date,-dispatch-spare):today, src=[o.id], by='out|'+o.id+'|'+(d.id||'rest');deliveries.push({key:by,sale:o.id,date:d.date||''});
    for(const x of d.lines){const l=o.lines[x.ln];if(!l)continue;
      if(!isKit(s,l.sku)){want(l.sku,x.qty,date,src,by);continue;}
      const left=stock(l.sku,x.qty);if(!(left>EPS))continue;
      let parts=[];try{parts=productParts(s,l.sku,left,l.options||{});}catch(e){issues.add(o.no+': '+e.message);}
      for(const p of aggregate(parts.filter(p=>{const ok=p.variantId||!s.variants.some(v=>v.partId===p.partId&&v.active!==false);if(!ok)issues.add(o.no+': '+labelOf(s,p.partId)+' is not planned, because its variant is chosen when packing.');return ok;}).map(p=>({sku:p.variantId||p.partId,qty:p.qty}))))want(p.sku,p.qty,date,src,by);}}
  // level by level, the finished parts first: when an item's turn comes, everything that uses it is known, and the earliest need gets the stock
  const made=new Map();for(const o of orders){if(!made.has(o.sku))made.set(o.sku,[]);made.get(o.sku).push(o);}
  const deep=new Map(), depth=(sku,n=0)=>{if(deep.has(sku))return deep.get(sku);if(n>12)return 0;
    const below=[...(itemRoute(s,sku).recipe?.lines||[]),...(made.get(sku)||[]).flatMap(o=>o.materials||[])].map(l=>l.sku), v=below.length?1+Math.max(...below.map(x=>depth(x,n+1))):0;deep.set(sku,v);return v;};
  const done=new Set();
  for(let sku;(sku=[...new Set([...needs.keys(),...made.keys()])].filter(x=>!done.has(x)).sort((a,b)=>depth(b)-depth(a))[0])!==undefined;){
    done.add(sku);
    const route=itemRoute(s,sku), t=itemTimes(s,sku,route).total, back=d=>t==null?d:dayAdd(d,-t), fresh=[], used=new Map();
    for(const w of (needs.get(sku)||[]).sort((a,b)=>a.date.localeCompare(b.date))){
      let q=stock(sku,w.q);const {date,src}=w, by=[w.by], start=t==null?null:back(date);
      for(const x of supply.get(sku)||[]){
        const n=Math.min(x.qty,q);if(!(n>EPS))continue;x.qty=roundMeasured(x.qty-n);q=roundMeasured(q-n);
        if(x.kind==='orders')jobWait(by,x.doc.id);else buyWait(by,x.draft?(t==null?'':dayAdd(today,t)):x.date&&x.date<today?today:x.date,labelOf(s,sku)+' · '+x.doc.no);
        if(x.kind==='orders'){const u=used.get(x.doc.id)||{date,src:new Set()};src.forEach(i=>u.src.add(i));used.set(x.doc.id,u);}   // the first need is the earliest
        const at={sku,date,kind:x.kind,id:x.doc.id,no:x.doc.no,route:route.how,vendor:x.kind==='purchases'?get(s,'partners',x.doc.partnerId):route.vendor}, k=x.doc.id+'|'+sku+'|'+date;
        if(x.draft)row(k,{...at,type:'draft',start},n,src);
        else if(x.date&&(x.date>date||x.date<today))row(k,{...at,type:'late',start:x.date},n,src);}
      if(!(q>EPS))continue;
      const f=fresh.find(f=>f.date===date);if(f){f.q=roundMeasured(f.q+q);src.forEach(i=>f.src.add(i));f.by.add(w.by);}else fresh.push({q,date,start,src:new Set(src),by:new Set(by)});}
    let over=0, last='';const wait=(by,k)=>route.how==='buy'?buyWait(by,t==null?'':dayAdd(today,t),labelOf(s,sku)+' (to be ordered)'):jobWait(by,k), mat=get(s,'materials',sku);
    for(const f of fresh){
      const h=Math.min(over,f.q), q=roundMeasured(f.q-h);over=roundMeasured(over-h);if(h>EPS)wait(f.by,last);if(!(q>EPS))continue;
      const n=mat?suggestBuy(q,+mat.bundle||0):measured(item(s,sku)?.unit)?q:Math.ceil(q-EPS);over=roundMeasured(over+n-q);   // a whole bundle: the rest serves the next delivery
      last='new|'+sku+'|'+f.date;wait(f.by,last);
      row(last,{type:'new',sku,date:f.date,start:f.start,route:route.how,vendor:route.vendor},n,f.src);
      if(route.how==='buy')continue;
      try{for(const l of aggregate(expandPart(s,route.part.id,n,route.variant)))want(l.sku,l.qty,back(f.date),f.src,last);}catch(e){issues.add(e.message);}}
    // what the open production orders of this item still use
    for(const o of made.get(sku)||[]){const u=used.get(o.id), date=u?back(u.date):today, src=u?.src||(o.salesId?[o.salesId]:[]);if(u)needOf.set(o.id,u.date);fromOf.set(o.id,[...src]);
      for(const l of o.subcontract?toSend(s,o):(o.materials||[]).map(m=>({sku:m.sku,qty:roundMeasured(m.qty*(o.qty?Math.max(0,1-orderMade(o)/o.qty):1))})))want(l.sku,l.qty,date,src,o.id);}
  }
  const status=x=>x.type==='late'?'late':x.start==null?'time':x.start<today?'over':x.start<=dayAdd(today,7)?'week':'later';
  const list=[...rows.values()].map(r=>({...r,src:[...r.src],status:status(r)})).sort((a,b)=>(a.start||a.date).localeCompare(b.start||b.date)||String(labelOf(s,a.sku)).localeCompare(labelOf(s,b.sku)));
  return {rows:list,issues:[...issues],jobs:jobs.length,links,need:needOf,from:fromOf,deliveries};
}
const PLAN_STATUS={over:['bad','Overdue'],late:['bad','Arrives late'],week:['warn','This week'],later:['ok','Later'],time:['neutral','Time missing']};
const POrder={
  tab:'',set(k){this.tab=k;App.render();},
  opt(){let o={};try{o=JSON.parse(localStorage.getItem('ambs-plan-days')||'{}')||{};}catch{}const n=(v,d)=>Number.isSafeInteger(v)&&v>=0&&v<=120?v:d;return {dispatch:n(o.dispatch,1),spare:n(o.spare,2)};},
  day(k,v){const n=Math.round(+v);if(!(n>=0&&n<=120))return toast('Enter 0 to 120 days.','warn');try{localStorage.setItem('ambs-plan-days',JSON.stringify({...this.opt(),[k]:n}));}catch{}App.render();},
  can:r=>r.type==='new'&&(r.route!=='buy'||!!r.vendor),
  pick(s,k){return planToOrder(s,this.opt()).rows.filter(r=>this.can(r)&&(k?r.key===k:['over','week'].includes(r.status)));},
  page(){
    const o=this.opt(), p=planToOrder(state,o), n=f=>p.rows.filter(f).length, F={'':()=>true,now:r=>['over','late','week'].includes(r.status),buy:r=>r.route==='buy',make:r=>r.route!=='buy',time:r=>r.status==='time'};
    const list=p.rows.filter(F[this.tab]||F['']), ready=n(r=>this.can(r)&&['over','week'].includes(r.status));
    const tab=(k,l)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="POrder.set('${k}')">${esc(l)} <b>${n(F[k])}</b></button>`;
    const days=(k,l)=>`<label class="fp-day">${esc(l)} <input class="inp" type="number" min="0" max="120" step="1" value="${o[k]}" onchange="POrder.day('${k}',this.value)"></label>`;
    const does=r=>r.type==='late'?`<b>${esc(r.no)}</b> arrives late`:r.type==='draft'?`Confirm draft <b>${esc(r.no)}</b>`:`<b>${esc(HOW[r.route])}</b>`;
    const act=r=>r.type==='new'?(this.can(r)?small('Make draft',`POrder.make(${escapeArg(r.key)})`):'<span class="sub">No vendor yet</span>'):'';
    const late=n(F.time), day=d=>`<span class="nw">${esc(fmtDate(d))}</span>`;
    return head('Planning',TITLES.opplan,ready?button('Make drafts for this week ('+ready+')',"POrder.make('')",'btn-primary','plus'):'')+
      p.issues.map(x=>note(x,'warn')).join('')+
      (late?`<div class="note warn fp-note"><span>${late} line${late===1?' has':'s have'} no start date, because a lead time is missing.</span>${link('leadtimes')}</div>`:'')+
      `<section class="card erp-table"><div class="card-head"><div class="card-title">What to order and make for ${p.jobs} deliver${p.jobs===1?'y':'ies'}</div><div class="fp-days">${days('dispatch','Days for dispatch')}${days('spare','Spare days')}</div></div>
      <div class="mv-tabs">${tab('','All')}${tab('now','Now and this week')}${tab('buy','Buy')}${tab('make','Make / subcontract')}${tab('time','Time missing')}</div>
      <details class="pg-help"${PGH.o?' open':''} ontoggle="PGH.o=this.open"><summary>${ic('help')}How this page works</summary><div class="pg-help-b">AMBS starts from the delivery date of each confirmed order, takes off the dispatch and spare days, and goes back through every bill of materials. Stock and open orders are used first. What is left shows here with the last day to start. <b>Make draft</b> makes a draft purchase request or production order: nothing is ordered until someone confirms it.</div></details>
      ${table(['When','What to do','Item','Quantity','Start by','Needed by','Vendor','For order',''],list.map(r=>[statusChip(...PLAN_STATUS[r.status])+(r.type==='new'?'':openBtn(`${r.kind==='orders'?'orderView':'purchaseView'}(${escapeArg(r.id)})`)),does(r),esc(labelOf(state,r.sku)),esc(qfmt(r.qty,item(state,r.sku)?.unit)),
        r.type==='late'?`<span class="sales-late nw">expected ${esc(fmtDate(r.start))}</span>`:r.start?day(r.start):'—',day(r.date),esc(r.vendor?.name||(r.route==='make'?'In house':'—')),esc(r.src.map(id=>get(state,'sales',id)?.no).filter(Boolean).join(', ')||'—'),act(r)]),
        this.tab?'Nothing here.':p.jobs?'Nothing to order: stock and open orders cover every delivery in time.':'No confirmed order is waiting for a delivery.',list.map(r=>[labelOf(state,r.sku),r.vendor?.name,r.no,...r.src.map(id=>get(state,'sales',id)?.no)].join(' ')))}</section>`;
  },
  /* drafts for one line, or for every line that must start this week; the lines of one vendor go on one purchase request */
  drafts(s,k){
    const home=homeLocation(s);need(home,'Add a stock location in Settings › Locations first.');
    const rows=this.pick(s,k), buy=new Map();need(rows.length,'This line changed. Look at the plan again.');let made=0;
    for(const r of rows){
      if(r.route==='buy'){const b=buy.get(r.vendor.id)||{lines:[],date:r.date};b.lines.push({sku:r.sku,qty:r.qty});if(r.date<b.date)b.date=r.date;buy.set(r.vendor.id,b);continue;}
      const one=r.src.length===1?get(s,'sales',r.src[0]):null, {part,variant}=itemRoute(s,r.sku), source=expandPart(s,part.id,r.qty,variant), steps=orderSteps(s,part.id,variant,r.qty);made++;
      add(s.orders,{id:key(),no:operationNo('MO'),location:home.id,partId:part.id,sku:r.sku,qty:r.qty,...(steps.length?{steps}:{}),source,materials:aggregate(source),...bomExtras(s,part.id,variant,r.qty),...subFields(s,part.id,variant),
        ...(one?{salesId:one.id,partnerId:one.partnerId,customerSiteId:one.siteId||''}:{}),notes:'Plan to order · needed by '+fmtDate(r.date),status:'Draft',at:now()});}
    for(const [partnerId,b] of buy){made++;draftPurchase(s,{partnerId,location:home.id,lines:b.lines,notes:'Plan to order · needed by '+fmtDate(b.date)});}
    return made;
  },
  make(k){
    const rows=this.pick(state,k);if(!rows.length)return toast('This line changed. Look at the plan again.','warn');
    let n=0;formModal(k?'Make draft':'Make drafts',note((k?labelOf(state,rows[0].sku)+' × '+qfmt(rows[0].qty,item(state,rows[0].sku)?.unit)+'. ':rows.length+' lines. Lines for the same vendor go on one purchase request. ')+'Nothing is ordered until someone confirms the draft.'),
      async()=>{await commit(s=>{n=this.drafts(s,k);});return n+' draft'+(n===1?'':'s')+' made.';},{text:k?'Make draft':'Make drafts',page:false});
  }
};
/* the factory part of the Dashboard (Operations and the office) */
function factoryCards(card,empty){
  let p, late=0;try{p=planToOrder(state,POrder.opt());late=Cap.plan().jobs.filter(j=>j.late||j.stuck).length;}catch(e){console.warn('plan',e);return [];}
  const n=f=>p.rows.filter(f).length, line=(num,text,go,bad)=>num?`<button type="button" data-ok class="db-todo${bad?' bad':''}" onclick="${go}"><b class="db-todo-n">${num}</b><span class="db-todo-t">${esc(text)}</span><span class="db-todo-a">Open →</span></button>`:'';
  const to=t=>`POrder.tab='${t}';App.go('opplan')`, made=st=>state.orders.filter(o=>o.status===st).length;
  const plan=line(n(r=>r.status==='over'),'Should have started already',to('now'),true)+line(n(r=>r.status==='late'),'Ordered, but arrives too late',to('now'),true)+line(n(r=>r.status==='week'),'To start this week',to('now'))+
    line(n(r=>r.status==='later'),'To start later',to(''))+line(n(r=>r.status==='time'),'Without a start date: lead time missing',"App.go('leadtimes')");
  const qual=line(late,'Jobs that cannot be finished in time',"Cap.tab='late';App.go('capacity')",true)+line(qcWaiting().length,'Received goods to check',"App.go('quality')")+line(Qc.open().length,'Failed checks still open',"Qc.tab='open';App.go('quality')",true)+
    line(made('Released'),'Production orders being made',"App.go('production')")+line(made('Draft'),'Draft production orders',"App.go('production')");
  return [card('What to order and make',plan?`<div class="db-todo-list">${plan}</div>`:empty('Every delivery is covered.'),{link:'Plan to order',go:to('')}),card('Factory and quality',qual?`<div class="db-todo-list">${qual}</div>`:empty('Nothing is open.'),{link:'Quality',go:"App.go('quality')"})];
}
