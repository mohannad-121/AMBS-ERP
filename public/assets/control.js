/* Control (Dec 2026): change orders for BOMs, alert rules, the second approval of large purchases, and the record history
   (written by trail.js, shown here). */
'use strict';

/* ---------------- Record history ----------------
   trail.js keeps state.changes; here it is put into words for the History panel and Team activity. */
const FIELD_NAME={partnerId:'company',siteId:'project',location:'store',sku:'item',qty:'quantity',due:'due date',eta:'arrival',lines:'lines',status:'status',
  driverId:'driver',salesId:'sales order',supplierSiteId:'vendor site',approvedBy:'approved by',approvals:'approvals',kgEach:'kg for one',m3Each:'m³ for one'};
const fieldName=k=>FIELD_NAME[k]||String(k).replace(/Id$/,'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();
/* an id becomes the name of what it points at */
const trailValue=v=>{const r=v&&v!=='—'&&(get(state,'partners',v)||get(state,'locations',v)||item(state,v)||get(state,'drivers',v)||get(state,'sales',v)||get(state,'purchases',v));
  return r?(r.no||r.code&&r.name&&r.code+' '+r.name||r.name||v):v;};
function trailText(c){
  const kind=(AMBS_TRAIL.TRACK[c.t]||c.t).toLowerCase();
  if(c.n)return c.what+' '+c.n+' records ('+kind+')';
  if(c.what!=='Changed'||!c.f)return c.what+' '+kind+(c.no?' '+c.no:'');
  return 'Changed '+c.f.map(([k,a,b])=>fieldName(k)+': '+trailValue(a)+' → '+(b==='details changed'?b:trailValue(b))).join('; ');
}
const trailFor=(s,id)=>(s.changes||[]).filter(c=>c.r===id);

/* ---------------- Change orders (engineering change) ----------------
   state.ecos: {id,no,recipeId,ln,kind,amount,sku,drawing,effective,reason,before,old,status,by,byKey,at,decidedBy,decidedKey,decidedAt,why}
   One change to one line of a BOM: a new quantity (count, or formula for a part BOM), another component, or remove the line.
   The first proposal puts the BOM under change control (recipe.controlled): from then on only an administrator edits it directly.
   Another Manager releases or rejects it (never the person who proposed it), on or after the effective date, and only while
   the BOM is still as it was. Production orders already made keep their quantities. */
const ECO_KINDS=[['amount','New quantity'],['swap','Other component'],['remove','Remove this line']];
const ecoRecipe=(s,e)=>get(s,'recipes',e.recipeId);
const bomLabel=(s,r)=>r?label(item(s,recipeOwner(r)||r.id)||{name:r.id})+(r.alt&&r.ref?' · '+r.ref:''):'Removed BOM';
const lineText=(s,r,l)=>!l?'—':r?.kind==='part'?labelOf(s,l.sku)+' = '+l.formula+(+l.wastage?' + '+l.wastage+'%':''):labelOf(s,l.variantId||l.partId)+' × '+l.count;
/* the BOM lines after the change */
function ecoLines(s,e){
  const r=ecoRecipe(s,e);need(r,'This BOM no longer exists.');need(AMBS_TRAIL.canon(r.lines)===e.before,'The BOM changed since this change order was made. Reject it and propose it again.');
  const l=r.lines[e.ln];need(l,'This line is no longer in the BOM.');
  if(e.kind==='remove'){need(r.lines.length>1,'A BOM needs at least one line.');return r.lines.filter((x,i)=>i!==e.ln);}
  const x={...l};
  if(e.kind==='swap'){const it=stockItem(s,e.sku);if(r.kind==='part'){x.sku=it.id;x.unit=it.unit;}else{need(get(s,'parts',it.id),'Choose a part.');x.partId=it.id;delete x.variantId;}}
  if(e.amount!=null&&e.amount!==''){if(r.kind==='part')x.formula=String(e.amount);else x.count=+e.amount;}
  return r.lines.map((y,i)=>i===e.ln?x:y);
}
const Eco={
  tab:'open',set(k){this.tab=k;App.render();},
  page(){
    const all=(state.ecos||[]).slice().sort((a,b)=>String(b.at).localeCompare(String(a.at))), open=all.filter(e=>e.status==='Proposed'), done=all.filter(e=>e.status!=='Proposed');
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Eco.set('${k}')">${esc(l)} <b>${n}</b></button>`, list=this.tab==='done'?done:open, me=meKey();
    return head('Manufacturing',TITLES.ecos,button('Propose a change','Eco.start()','btn-primary','plus'))+
      `<details class="pg-help"${PGH.o?' open':''} ontoggle="PGH.o=this.open"><summary>${ic('help')}How this page works</summary><div class="pg-help-b">Change a BOM line with a reason, the drawing revision and the day it starts: a new quantity, another component, or remove it. Another Manager checks it and clicks <b>Release</b> (the BOM changes) or <b>Reject</b>. Production orders already made keep their quantities. Once a BOM has a change order, only an administrator can edit it directly.</div></details>`+
      `<div class="mv-tabs of-tabs">${tab('open','Waiting',open.length)}${tab('done','Decided',done.length)}</div>`+
      `<section class="card erp-table">${table(['Change','BOM','Line now','After the change','Drawing · from','Reason','By',''],list.map(e=>{
        const r=ecoRecipe(state,e), now=r?.lines[e.ln];
        const after=e.kind==='remove'?'Removed':lineText(state,r,{...(e.old||{}),...(e.kind==='swap'?(r?.kind==='part'?{sku:e.sku}:{partId:e.sku,variantId:''}):{}),...(e.amount!=null&&e.amount!==''?(r?.kind==='part'?{formula:e.amount}:{count:+e.amount}):{})});
        const act=e.status!=='Proposed'?chip(e.status)+`<div class="sub">${esc([e.decidedBy,fmtDate(e.decidedAt),e.why].filter(Boolean).join(' · '))}</div>`:
          e.byKey===me?small('Withdraw',`Eco.decide(${escapeArg(e.id)},'Cancelled')`):canApprove()?`<div class="inv-acts">${button('Release',`Eco.decide(${escapeArg(e.id)},'Released')`,'btn-sm btn-primary','ok')}${small('Reject',`Eco.decide(${escapeArg(e.id)},'Rejected')`)}</div>`:'<span class="sub">Waiting for a Manager</span>';
        return [`<b>${esc(e.no)}</b>`,esc(bomLabel(state,r)),esc(lineText(state,r,e.status==='Released'?e.old:now)),`<b>${esc(after)}</b>`,esc([e.drawing||'—',fmtDate(e.effective)].join(' · ')),esc(e.reason),
          `${esc(e.by)}<div class="sub">${esc(fmtDate(e.at))}</div>`,act];}),
        this.tab==='done'?'No change order was decided yet.':'No change is waiting. Click “Propose a change”.',list.map(e=>[e.no,bomLabel(state,ecoRecipe(state,e)),e.reason,e.drawing].join(' ')))}</section>`;
  },
  /* which BOM */
  start(){
    const list=state.recipes.filter(r=>r.lines?.length&&item(state,recipeOwner(r)||r.id));if(!list.length)return toast('There is no BOM yet.','warn');
    formModal('Propose a change',`<div class="form-grid">${searchable('BOM','bom',list.map(r=>[r.id,bomLabel(state,r)]),'')}</div>`,async f=>{
      const id=valOf(f,'bom');need(get(state,'recipes',id),'Choose the BOM.');setTimeout(()=>this.edit(id),0);return '';},{text:'Next',page:false});
  },
  edit(rid){
    const r=get(state,'recipes',rid);if(!r)return toast('This BOM no longer exists.','warn');
    const part=r.kind==='part', comps=part?skus().filter(x=>!get(state,'products',x.id)&&x.id!==(recipeOwner(r)||r.id)):current(state,'parts');
    formModal('Change order · '+bomLabel(state,r),`<div class="form-grid">${select('Line','ln',r.lines.map((l,i)=>[String(i),(i+1)+'. '+lineText(state,r,l)]),'0')}${select('Change','kind',ECO_KINDS,'amount')}
      ${input(part?'New formula (per part)':'New quantity (per product)','amount','',{extra:'maxlength="120"'+(part?' placeholder="e.g. 2*1.55"':'')})}${searchable('New component','sku',pair(comps),'')}
      ${input('Drawing revision (optional)','drawing','',{extra:'maxlength="40" placeholder="e.g. Rev C"'})}${input('Starts on','effective',todayISO(),{type:'date',required:true})}
      ${input('Reason','reason','',{full:true,required:true,extra:'maxlength="200" placeholder="e.g. Stronger brace after the site test"'})}</div>`+
      note('Nothing changes until another Manager releases it.'),async f=>{
      const ln=+valOf(f,'ln'), kind=valOf(f,'kind'), amount=valOf(f,'amount'), sku=valOf(f,'sku'), effective=valOf(f,'effective'), reason=valOf(f,'reason').slice(0,200);
      need(ECO_KINDS.some(k=>k[0]===kind),'Choose the change.');need(isoDate(effective),'Enter the day it starts.');need(reason,'Write the reason.');
      need(kind!=='amount'||amount,'Type the new '+(part?'formula':'quantity')+'.');need(kind!=='swap'||sku,'Choose the new component.');
      if(kind!=='remove'&&amount){if(part){const v=evalFormula(amount);need(v.ok&&v.value>0,'The formula must give more than 0.');}else need(Number.isFinite(+amount)&&+amount>0,'The quantity must be more than 0.');}
      await commit(s=>{
        const x=get(s,'recipes',rid);need(x&&x.lines[ln],'This BOM changed. Open it again.');
        const e={id:key(),no:nextDocNo(s.ecos.map(y=>y.no),'ECO/'),recipeId:rid,ln,kind,amount:kind==='remove'?'':amount,sku:kind==='swap'?sku:'',drawing:valOf(f,'drawing').slice(0,40),effective,reason,
          before:AMBS_TRAIL.canon(x.lines),old:structuredClone(x.lines[ln]),status:'Proposed',by:whoami(),byKey:meKey(),at:now()};
        if(kind!=='remove')ecoLines(s,e);   // the change can be made
        need(!s.ecos.some(y=>y.status==='Proposed'&&y.recipeId===rid&&y.ln===ln),'This line already has a change waiting.');
        s.ecos.push(e);x.controlled=true;
      });
      return 'Change order made. Another Manager releases it.';
    },{text:'Propose',page:false});
  }
};
/* Release / Reject (another Manager) or Withdraw (the person who proposed it) */
Eco.decide=function(id,status){
  const e=get(state,'ecos',id);if(!e)return;
  const work=s=>{
    const x=get(s,'ecos',id);need(x?.status==='Proposed','This change order was already decided.');
    if(status==='Cancelled')need(x.byKey===meKey(),'Only the person who proposed it can withdraw it.');
    else{need(canApprove(s),'Only a Manager can decide a change order.');need(x.byKey!==meKey(),'Another Manager must decide it, not the person who proposed it.');}
    if(status==='Released'){need(x.effective<=todayISO(),'It starts on '+fmtDate(x.effective)+'. Release it on that day.');const r=ecoRecipe(s,x);r.lines=ecoLines(s,x);if(x.drawing)r.drawing=x.drawing;r.controlled=true;}
    Object.assign(x,{status,decidedBy:whoami(),decidedKey:meKey(),decidedAt:now()});
    return x;
  };
  if(status==='Rejected')return formModal('Reject '+e.no,`<div class="form-grid">${input('Why?','why','',{full:true,required:true,extra:'maxlength="200"'})}</div>`,async f=>{
    const why=valOf(f,'why').slice(0,200);need(why,'Write a short reason.');await commit(s=>{work(s).why=why;});return 'Rejected.';},{text:'Reject',page:false});
  approval(status==='Released'?'Release '+e.no:'Withdraw '+e.no,status==='Released'?'The BOM of '+bomLabel(state,ecoRecipe(state,e))+' changes now. New production orders use it; orders already made keep their quantities.':'The change order is withdrawn.',
    s=>{work(s);},status==='Released'?'Release':'Withdraw');
};

/* ---------------- Alerts ----------------
   settings.alerts: [{id,title,doc,when,days,amount,to,on}] made by an administrator. Each rule looks at open documents; the ones that
   match show in the bell and on the Dashboard of the people it is for (to: '' everybody, a role such as Manager, or one email).
   Nothing is stored: an alert goes away by itself when the document no longer matches. Silent, like every notification. */
const ALERT_WHEN={due:'Due within … days (or late)',nodate:'Has no date',value:'Worth at least … AED',old:'Open for more than … days'};
const ALERT_DOCS={
  sales:{name:'Sales orders to deliver',route:'sales',when:['due','nodate','value','old'],rows:s=>s.sales.filter(o=>['Confirmed','Partially delivered'].includes(o.status)).map(o=>({id:o.id,no:o.no,who:partnerLabel(s,o.partnerId),date:o.due||'',value:salesTotal(o)||0,at:o.at,open:`salesView(${escapeArg(o.id)})`}))},
  quotes:{name:'Quotations sent, no answer',route:'sales',when:['value','old'],rows:s=>s.sales.filter(o=>qStage(o)==='Sent').map(o=>({id:o.id,no:o.no,who:partnerLabel(s,o.partnerId),date:'',value:salesTotal(o)||0,at:o.sentAt||o.at,open:`salesView(${escapeArg(o.id)})`}))},
  purchases:{name:'Open purchases',route:'purchase',when:['due','nodate','value','old'],rows:s=>s.purchases.filter(p=>OPEN_PUR.includes(p.status)).map(p=>({id:p.id,no:p.no,who:partnerLabel(s,p.partnerId),
    date:(p.shipments||[]).filter(x=>x.status==='On the way').map(x=>x.eta).sort()[0]||'',value:purSub(p),at:p.at,open:`purchaseView(${escapeArg(p.id)})`}))},
  containers:{name:'Containers on the way',route:'purchase',when:['due'],rows:s=>upcomingRows(s).map(({p,x})=>({id:p.id+':'+x.id,no:x.container||x.bl||p.no,who:partnerLabel(s,p.partnerId),date:x.eta,value:0,at:x.at,open:`purchaseView(${escapeArg(p.id)})`}))},
  orders:{name:'Production orders',route:'production',when:['old'],rows:s=>s.orders.filter(o=>['Draft','Released'].includes(o.status)).map(o=>({id:o.id,no:o.no,who:labelOf(s,o.sku),date:'',value:0,at:o.at,open:`orderView(${escapeArg(o.id)})`}))},
  bills:{name:'Vendor bills to pay',route:'bills',when:['due','value'],rows:s=>billsOf(s).filter(x=>x.b.status==='Posted'&&invDue(x.b)>0.005).map(x=>({id:x.b.id,no:x.b.no,who:partnerLabel(s,x.p.partnerId),date:x.b.due||'',value:invDue(x.b),at:x.b.date,open:`purchaseView(${escapeArg(x.p.id)})`}))}
};
const ALERT_TO=[['','Everybody (not salesmen)'],['Manager','Managers and administrators'],['Operations','Operations'],['Purchase','Purchase'],['Store','Store'],['Accounts','Accounts']];
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
function alertHits(s,a,today=todayISO()){
  const d=ALERT_DOCS[a.doc];if(!d||!a.on)return [];
  let rows=[];try{rows=d.rows(s);}catch{return [];}
  return rows.filter(r=>a.when==='due'?!!r.date&&r.date<=addDays(today,a.days||0):a.when==='nodate'?!r.date:a.when==='value'?r.value>=(a.amount||0)-0.005:
    a.when==='old'?!!r.at&&String(r.at).slice(0,10)<=addDays(today,-(a.days||0)):false);
}
const alertMine=(s,a)=>!isSalesman(s)&&(!a.to||a.to===myRole(s)||a.to.includes('@')&&a.to===meKey()||isOwner());
const alertWhen=a=>a.when==='due'?'due within '+a.days+' days':a.when==='old'?'open for more than '+a.days+' days':a.when==='value'?'worth at least '+aed(a.amount)+' AED':'without a date';
const Alerts={
  mine(s=state){return (s.settings.alerts||[]).filter(a=>a.on&&alertMine(s,a));},
  /* for attentionItems(): [count, text, route, action] */
  items(){return this.mine().map(a=>[alertHits(state,a).length,'🔔 '+a.title+' ('+alertHits(state,a).length+')','alerts','Open']);},
  page(){
    const rules=state.settings.alerts||[], admin=isAdmin(), mine=this.mine();
    return head('Overview',TITLES.alerts,admin?button('New alert','Alerts.edit()','btn-primary','plus'):'')+
      `<details class="pg-help"${PGH.o?' open':''} ontoggle="PGH.o=this.open"><summary>${ic('help')}How this page works</summary><div class="pg-help-b">An administrator makes a rule: which documents, when (due soon, no date, a large amount, open too long) and for whom. Every matching document shows here and in the bell of those people, silently. It goes away by itself when the document no longer matches.</div></details>`+
      (mine.length?mine.map(a=>{const hits=alertHits(state,a);
        return `<section class="card erp-table"><div class="card-head"><div><div class="card-title">${esc(a.title)} <b>${hits.length}</b></div><div class="sub">${esc(ALERT_DOCS[a.doc]?.name+' · '+alertWhen(a))}</div></div></div>
          ${table(['Document','Company / item','Date','Amount (AED)',''],hits.slice(0,200).map(r=>[`<b>${esc(r.no)}</b>`,esc(r.who||'—'),esc(r.date?fmtDate(r.date):'—'),r.value?esc(aed(r.value)):'—',openBtn(r.open)]),'Nothing matches now.')}</section>`;}).join(''):
        `<section class="card"><div class="card-body sub">${rules.length?'No alert is for you.':'No alert yet.'+(admin?' Click “New alert”.':' An administrator makes them.')}</div></section>`)+
      (admin&&rules.length?panel('Rules',table(['Alert','Documents','When','For','',''],rules.map(a=>[esc(a.title),esc(ALERT_DOCS[a.doc]?.name||a.doc),esc(alertWhen(a)),esc(ALERT_TO.find(t=>t[0]===a.to)?.[1]||a.to),
        a.on?statusChip('ok','On'):statusChip('warn','Paused'),`<div class="inv-acts">${small(a.on?'Pause':'Turn on',`Alerts.toggle(${escapeArg(a.id)})`)}${small('Edit',`Alerts.edit(${escapeArg(a.id)})`)}${dangerSmall('Delete',`Alerts.remove(${escapeArg(a.id)})`)}</div>`]))):'');
  },
  edit(id=''){
    if(!isAdmin())return toast('Only an administrator makes alerts.','warn');
    const a=(state.settings.alerts||[]).find(x=>x.id===id)||{doc:'sales',when:'due',days:3,amount:'',to:''};
    formModal(id?'Edit alert':'New alert',`<div class="form-grid">${input('Name (what to do)','title',a.title||'',{full:true,required:true,extra:'maxlength="80" placeholder="e.g. Deliveries due this week"'})}
      ${select('Documents','doc',Object.entries(ALERT_DOCS).map(([k,d])=>[k,d.name]),a.doc)}${select('When','when',Object.entries(ALERT_WHEN),a.when)}
      ${number('Days','days',a.days??'',0,'1',false)}${number('Amount (AED)','amount',a.amount??'',0,'0.01',false)}${select('For','to',ALERT_TO.concat(a.to&&!ALERT_TO.some(t=>t[0]===a.to)?[[a.to,a.to]]:[]),a.to||'',false)}</div>`+
      note('Due: sales orders by their due date, purchases and containers by the arrival date, bills by their due date.'),async f=>{
      const doc=valOf(f,'doc'), when=valOf(f,'when'), title=valOf(f,'title').slice(0,80), days=valOf(f,'days')===''?0:Math.round(+valOf(f,'days')), amount=valOf(f,'amount')===''?0:round2(+valOf(f,'amount'));
      need(title,'Give the alert a name.');need(ALERT_DOCS[doc],'Choose the documents.');need(ALERT_DOCS[doc].when.includes(when),ALERT_DOCS[doc].name+' cannot be “'+ALERT_WHEN[when]+'”. Choose: '+ALERT_DOCS[doc].when.map(w=>ALERT_WHEN[w]).join(', ')+'.');
      need(Number.isFinite(days)&&days>=0&&days<=365,'Days: 0 to 365.');need(Number.isFinite(amount)&&amount>=0,'The amount must be 0 or more.');need(when!=='value'||amount>0,'Type the amount.');
      const row={id:id||key(),title,doc,when,days,amount,to:valOf(f,'to'),on:a.on!==false};
      await commit(s=>{const list=s.settings.alerts||[];need(id||list.length<50,'50 alerts are enough.');s.settings={...s.settings,alerts:id?list.map(x=>x.id===id?row:x):[...list,row]};});
      return 'Alert saved.';
    },{text:'Save',page:false});
  },
  toggle(id){commit(s=>{s.settings={...s.settings,alerts:(s.settings.alerts||[]).map(x=>x.id===id?{...x,on:!x.on}:x)};}).then(()=>App.render(),e=>toast(e.message,'bad'));},
  remove(id){approval('Delete alert','The rule is removed for everybody.',s=>{s.settings={...s.settings,alerts:(s.settings.alerts||[]).filter(x=>x.id!==id)};},'Delete');}
};

/* ---------------- Second approval of large purchases ----------------
   settings.poLimit2: from this amount (AED before VAT) a purchase needs two different approvers. p.approvals = [{by,key,at}] (key = the
   email of the person). The first approval keeps it in To approve; the second, by another person, makes it Ordered. */
const poLimit2=(s=state)=>Number.isFinite(s?.settings?.poLimit2)&&s.settings.poLimit2>0?s.settings.poLimit2:0;
const needsTwo=(s,p)=>poLimit2(s)>0&&purSub(p)>=poLimit2(s)-0.005;
/* one approval by the person working now; true when the purchase may become Ordered */
function approveOnce(s,p){
  const me=meKey();need(!(p.approvals||[]).some(a=>a.key===me),'You already approved '+p.no+'. A second Manager must approve it too.');
  p.approvals=[...(p.approvals||[]),{by:whoami(),key:me,at:now()}];
  return !needsTwo(s,p)||new Set(p.approvals.map(a=>a.key)).size>=2;
}
