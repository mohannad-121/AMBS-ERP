/* Utrkash stage 10 (Dec 2026): forecast planning and machine maintenance.
   Forecast (Planning › Forecast): expected orders that are not confirmed yet, each with a month and a probability (state.forecasts:
   {id,no,sku,qty,month,prob,partnerId,project,note,status:'Open'|'Ordered'|'Lost',by,at}). Firm demand = confirmed orders (already in
   the free stock of Replenishment), weighted = firm + quantity × probability, full = firm + every forecast. A product with a BOM
   needs its parts. A planner freezes the numbers (state.fcPlans); another Manager approves the frozen version.
   Maintenance (Manufacturing › Maintenance): service jobs of a work center (state.services: {id,no,workcenterId,title,every,due,
   status:'Open'|'Done'|'Signed',done,signed}). From its due date a service stops the work center (capacity plan and work steps)
   until a Manager signs it off; with "every … days" the next one is made then. The rules the server checks are in rules.js. */
'use strict';
const FC_MODES=[['firm','Firm: confirmed orders only'],['weighted','Weighted: × probability'],['full','Full: every forecast']];
const monthAdd=(m,n)=>{const d=new Date(m+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7);};
const Fc={
  tab:'',mode:'weighted',set(k){this.tab=k;App.render();},setMode(m){this.mode=m;App.render();},
  nextNo:(s,list,pre)=>pre+String(list.reduce((n,c)=>Math.max(n,+String(c.no).split('/').pop()||0),0)+1).padStart(5,'0'),
  open:(s=state)=>(s.forecasts||[]).filter(f=>f.status==='Open'),
  // what one forecast needs of each stock item: a product with a BOM needs its parts
  needs(s,f,mode){
    const q=mode==='full'?f.qty:mode==='weighted'?f.qty*f.prob/100:0;if(!q)return [];
    const r=get(s,'recipes',f.sku);
    return get(s,'products',f.sku)&&r?.kind==='product'&&r.lines?.length?r.lines.map(l=>({sku:l.variantId||l.partId,qty:q*l.count})):[{sku:f.sku,qty:q}];
  },
  // per stock item: free stock after the confirmed orders, the forecast per month (6 months) and what is short
  plan(s=state,mode=this.mode){
    const first=todayISO().slice(0,7), months=[0,1,2,3,4,5].map(i=>monthAdd(first,i)), rows=new Map();
    for(const f of this.open(s))for(const n of this.needs(s,f,mode)){
      const m=f.month<first?first:f.month;let r=rows.get(n.sku);
      if(!r)rows.set(n.sku,r={sku:n.sku,by:new Map(),later:0});
      if(months.includes(m))r.by.set(m,(r.by.get(m)||0)+n.qty);else r.later+=n.qty;
    }
    for(const r of rows.values()){r.free=freeStock(s,r.sku,'');r.total=[...r.by.values()].reduce((a,b)=>a+b,0)+r.later;r.after=r.free-r.total;r.short=Math.max(0,-r.after);}
    // with "firm", the items that confirmed orders already make short
    if(mode==='firm')for(const it of skus())if(!rows.has(it.id)){const free=freeStock(s,it.id,'');if(free<-EPS)rows.set(it.id,{sku:it.id,by:new Map(),later:0,free,total:0,after:free,short:-free});}
    return {months,rows:[...rows.values()].sort((a,b)=>b.short-a.short||String(item(s,a.sku)?.code).localeCompare(String(item(s,b.sku)?.code),undefined,{numeric:true}))};
  },
  page(){
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Fc.set('${k}')">${esc(l)}${n==null?'':' <b>'+n+'</b>'}</button>`;
    const plans=(state.fcPlans||[]).slice().sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    return head('Planning',TITLES.forecast,button('New forecast','Fc.edit()','btn-primary','plus'))+
      `<div class="mv-tabs">${tab('','Need',null)}${tab('list','Forecasts',this.open().length)}${tab('frozen','Frozen versions',plans.length)}</div>`+
      (this.tab==='list'?this.listCard():this.tab==='frozen'?this.frozenCard(plans):this.planCard());
  },
  planCard(){
    const {months,rows}=this.plan(), mf=m=>new Date(m+'-01T00:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'});
    return `<section class="card erp-table"><div class="card-head"><div class="card-title">What the forecasts need</div>
      <div class="inv-acts">${FC_MODES.map(([k,l])=>`<button type="button" class="btn btn-sm${this.mode===k?' btn-primary':''}" onclick="Fc.setMode('${k}')">${esc(l.split(':')[0])}</button>`).join('')}${small('Freeze these numbers','Fc.freeze()')}</div></div>`+
      note(FC_MODES.find(x=>x[0]===this.mode)[1]+'. Free stock = on hand + being made or bought − confirmed orders. Short items can be bought or made from Replenishment or Plan to order.')+
      table(['Item','Free stock',...months.map(mf),'Later','After forecast','Short'],rows.map(r=>{const u=item(state,r.sku)?.unit, q=n=>n>EPS?esc(qfmt(n,u)):'<span class="sub">—</span>';
        return [esc(labelOf(state,r.sku)),esc(qfmt(r.free,u)),...months.map(m=>q(r.by.get(m)||0)),q(r.later),esc(qfmt(r.after,u)),r.short>EPS?statusChip('bad',qfmt(r.short,u)):statusChip('ok','Enough')];}),
        this.mode==='firm'?'Confirmed orders are covered.':'No open forecast. Click “New forecast”.')+'</section>';
  },
  listCard(){
    const list=this.open().slice().sort((a,b)=>a.month.localeCompare(b.month));
    return `<section class="card erp-table">${table(['Forecast','Item','Customer / project','Month','Quantity','Probability',''],list.map(f=>{const a=escapeArg(f.id);
      return [`<b>${esc(f.no)}</b>${f.note?`<div class="sub">${esc(f.note)}</div>`:''}`,esc(labelOf(state,f.sku)),esc([get(state,'partners',f.partnerId)?.name,f.project].filter(Boolean).join(' · ')||'—'),esc(f.month),
        esc(qfmt(f.qty,item(state,f.sku)?.unit)),esc(f.prob+'%'),`<div class="inv-acts">${small('Edit',`Fc.edit(${a})`)}${small('Ordered',`Fc.close(${a},'Ordered')`)}${small('Lost',`Fc.close(${a},'Lost')`)}</div>`];}),
      'No open forecast.',list.map(f=>[f.no,labelOf(state,f.sku),get(state,'partners',f.partnerId)?.name,f.project].join(' ')))}</section>`;
  },
  frozenCard(plans){
    const approved=plans.find(p=>p.status==='Approved');
    const delta=p=>{if(!approved||approved===p)return '';const was=new Map(approved.rows.map(r=>[r.sku,r.weighted])), d=p.rows.map(r=>[r.sku,r.weighted-(was.get(r.sku)||0)]).filter(([,n])=>Math.abs(n)>EPS);
      for(const [sku,n] of was)if(!p.rows.some(r=>r.sku===sku))d.push([sku,-n]);
      return d.length?d.slice(0,6).map(([sku,n])=>esc(item(state,sku)?.code+' '+(n>0?'+':'')+qfmt(n))).join('<br>'):'<span class="sub">No change</span>';};
    return `<section class="card erp-table">${table(['Version','Frozen','Items','Weighted against the approved one','Status',''],plans.map(p=>[`<b>${esc(p.no)}</b>`,esc(stamp(p.at)+' · '+p.by),esc(String(p.rows.length)),delta(p),
      statusChip(p.status==='Approved'?'ok':'warn',p.status+(p.approved?' · '+p.approved.by:'')),p.status==='Frozen'&&canApprove()&&p.key!==meKey()?small('Approve',`Fc.approve(${escapeArg(p.id)})`):p.status==='Frozen'?'<span class="sub">Another Manager approves</span>':'']),
      'Nothing frozen yet. On the Need tab click “Freeze these numbers”.')}</section>`;
  },
  edit(id){
    const f=(state.forecasts||[]).find(x=>x.id===id), customers=(state.partners||[]).filter(p=>p.isCustomer&&p.isCompany&&p.active!==false);
    formModal(f?'Edit '+f.no:'New forecast',`<div class="form-grid">${searchable('Item or product','sku',pair(skus()),f?.sku||'')}${number('Quantity','qty',f?.qty??'',0,'any')}
      ${input('Month','month',f?.month||todayISO().slice(0,7),{type:'month',required:true})}${number('Probability (%)','prob',f?.prob??50,0,1)}
      ${select('Customer (optional)','partnerId',customers.map(p=>[p.id,p.name]),f?.partnerId||'',false,'None')}${input('Project (optional)','project',f?.project||'',{extra:'maxlength="120"'})}
      ${input('Note (optional)','note',f?.note||'',{full:true,extra:'maxlength="200"'})}</div>`,async v=>{
      const it=stockItem(state,valOf(v,'sku')), qty=componentQty(valOf(v,'qty'),it.unit,'Quantity'), month=valOf(v,'month'), prob=whole(valOf(v,'prob'),'Probability',true);
      need(/^\d{4}-\d{2}$/.test(month),'Choose the month.');need(prob<=100,'The probability is between 0 and 100%.');
      await commit(s=>{const row={sku:it.id,qty,month,prob,partnerId:valOf(v,'partnerId')||'',project:valOf(v,'project').slice(0,120),note:valOf(v,'note').slice(0,200)};
        if(f){const x=s.forecasts.find(y=>y.id===id);need(x?.status==='Open','This forecast is closed.');Object.assign(x,row);}
        else s.forecasts.push({id:key(),no:this.nextNo(s,s.forecasts,'FC/'),...row,status:'Open',by:whoami(),at:now()});});
      return 'Forecast saved.';
    },{text:'Save',page:false});
  },
  close(id,status){approval(status==='Ordered'?'The customer ordered':'Lost','The forecast no longer counts.',s=>{const x=s.forecasts.find(y=>y.id===id);need(x?.status==='Open','This forecast is closed.');Object.assign(x,{status,closedAt:now(),closedBy:whoami()});},status);},
  freeze(){
    approval('Freeze these numbers','A copy of the weighted and full forecast per item is kept. Another Manager approves it.',s=>{
      const w=this.plan(s,'weighted').rows, full=new Map(this.plan(s,'full').rows.map(r=>[r.sku,r.total]));
      need(w.length||full.size,'There is no open forecast to freeze.');
      const skuSet=new Set([...w.map(r=>r.sku),...full.keys()]), wt=new Map(w.map(r=>[r.sku,r.total]));
      s.fcPlans.push({id:key(),no:this.nextNo(s,s.fcPlans,'FCP/'),at:now(),by:whoami(),key:meKey(),status:'Frozen',
        rows:[...skuSet].map(sku=>({sku,weighted:roundMeasured(wt.get(sku)||0),full:roundMeasured(full.get(sku)||0),free:roundMeasured(freeStock(s,sku,''))}))});
    },'Freeze');
  },
  approve(id){approval('Approve this version','It becomes the forecast the team plans with.',s=>{const p=s.fcPlans.find(x=>x.id===id);need(p?.status==='Frozen','This version changed.');need(canApprove(),'A Manager approves.');
    need(p.key!==meKey(),'Another Manager approves what you froze.');p.status='Approved';p.approved={by:whoami(),key:meKey(),at:now()};
    for(const x of s.fcPlans)if(x.id!==id&&x.status==='Approved')x.status='Replaced';},'Approve');}
};

/* ---------------- Maintenance ---------------- */
// a service that is not signed off stops its work center from the due date (the capacity plan reads it as a stop)
const svcStops=(s,wc)=>(s.services||[]).filter(x=>x.workcenterId===wc&&x.status!=='Signed').map(x=>({id:x.id,from:x.due,to:'9999-12-31',reason:'Service '+x.no}));
// the service that stops this work center on that day (due and not signed off)
const svcBlock=(s,wc,day=todayISO())=>wc&&(s.services||[]).find(x=>x.workcenterId===wc&&x.status!=='Signed'&&x.due<=day);
const Svc={
  tab:'',set(k){this.tab=k;App.render();},
  page(){
    const all=(state.services||[]).slice().sort((a,b)=>a.due.localeCompare(b.due)), open=all.filter(x=>x.status!=='Signed'), list=this.tab==='done'?all.filter(x=>x.status==='Signed').reverse():open;
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Svc.set('${k}')">${esc(l)} <b>${n}</b></button>`;
    return head('Manufacturing',TITLES.services,button('New service','Svc.edit()','btn-primary','plus'))+
      note('From its due date a service stops its work center: the capacity plan does not use it and its work steps cannot start, until a Manager signs the service off.')+
      `<section class="card erp-table"><div class="mv-tabs">${tab('','Open',open.length)}${tab('done','Signed off',all.length-open.length)}</div>
      ${table(['Service','Work center','Due','Repeats','Status',''],list.map(x=>{const a=escapeArg(x.id), late=x.status!=='Signed'&&x.due<=todayISO();
        return [`<b>${esc(x.no)}</b> ${esc(x.title)}`,esc(get(state,'workcenters',x.workcenterId)?.name||'—'),late?statusChip('bad',fmtDate(x.due)+' · stops the work center'):esc(fmtDate(x.due)),esc(x.every?'every '+x.every+' days':'once'),
          statusChip(x.status==='Signed'?'ok':x.status==='Done'?'warn':'info',x.status==='Done'?'Done · '+x.done.by+' · to sign off':x.status==='Signed'?'Signed off · '+x.signed.by:'Open'),
          `<div class="inv-acts">${x.status==='Open'?small('Done',`Svc.done(${a})`)+small('Edit',`Svc.edit(${a})`):x.status==='Done'?(canApprove()?button('Sign off',`Svc.sign(${a})`,'btn-sm btn-primary','check'):'<span class="sub">A Manager signs off</span>'):''}</div>`];}),
        this.tab?'Nothing signed off yet.':'No service planned. Click “New service”.')}</section>`;
  },
  edit(id){
    const x=(state.services||[]).find(y=>y.id===id), wcs=current(state,'workcenters');if(!wcs.length)return toast('Add a work center first.','warn');
    formModal(x?'Edit '+x.no:'New service',`<div class="form-grid">${select('Work center','wc',pair(wcs,w=>w.name),x?.workcenterId||wcs[0].id)}${input('What is done','title',x?.title||'',{required:true,extra:'maxlength="120" placeholder="e.g. Change the saw blade, oil the press"'})}
      ${input('Due','due',x?.due||todayISO(),{type:'date',required:true})}${number('Repeat every … days (0 = once)','every',x?.every??0,0,1,false)}</div>`,async f=>{
      const due=valOf(f,'due'), every=whole(valOf(f,'every')||0,'Days',true), title=valOf(f,'title').trim().slice(0,120);need(isoDate(due),'Enter the due date.');need(title,'Write what is done.');need(every<=3650,'Up to 3650 days.');
      await commit(s=>{live(s,'workcenters',valOf(f,'wc'));const row={workcenterId:valOf(f,'wc'),title,due,every};
        if(x){const y=s.services.find(z=>z.id===id);need(y?.status==='Open','This service is done.');Object.assign(y,row);}
        else s.services.push({id:key(),no:Fc.nextNo(s,s.services,'SV/'),...row,status:'Open',by:whoami(),key:meKey(),at:now()});});
      return 'Service saved.';
    },{text:'Save',page:false});
  },
  done(id){formModal('Service done',`<div class="form-grid">${input('Note (optional)','note','',{full:true,extra:'maxlength="200" placeholder="e.g. Blade changed, 2 hours"'})}</div>`,async f=>{
    await commit(s=>{const x=s.services.find(y=>y.id===id);need(x?.status==='Open','This service is already done.');x.status='Done';x.done={by:whoami(),key:meKey(),at:now(),note:valOf(f,'note').slice(0,200)};});
    return 'Done. A Manager signs it off.';},{text:'Done',page:false});},
  sign(id){approval('Sign off','The work center works again.'+((state.services||[]).find(y=>y.id===id)?.every?' The next service is planned.':''),s=>{
    const x=s.services.find(y=>y.id===id);need(x?.status==='Done','This service is not done yet.');need(canApprove(),'A Manager signs off.');
    x.status='Signed';x.signed={by:whoami(),key:meKey(),at:now()};
    if(x.every){const d=new Date(todayISO()+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+x.every);
      s.services.push({id:key(),no:Fc.nextNo(s,s.services,'SV/'),workcenterId:x.workcenterId,title:x.title,due:d.toISOString().slice(0,10),every:x.every,status:'Open',by:whoami(),key:meKey(),at:now(),after:x.id});}
  },'Sign off');}
};
