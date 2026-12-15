/* The pipeline board (Dec 2026): every expected project as a card that can be taken and put in any open column, at any place.
   Mouse: hold the card and pull. Phone: hold it a moment (or pull the six dots). Keyboard: the Move list on the card.
   The place is saved by the server action "pipe" (privacy.js); it is only a place on the board, the request or quotation itself
   does not change. Won is filled by confirmed orders only. A click opens the card at the side: next action, questions, history. */
'use strict';
const PIPE=[['Initial','New contact',10,'#5b8def'],['Ongoing','Negotiating',30,'#8b5cf6'],['Request','Customer request',40,'#0ea5b7'],['Quotation','Quotation ready',50,'#f08c00'],['Sent','Quotation sent',60,'#d6336c'],['Won','Won this month',100,'#20a060']];
const pipeName=k=>PIPE.find(p=>p[0]===k)?.[1]||k, pipePct=k=>PIPE.find(p=>p[0]===k)?.[2]||0;
const pipeAed=v=>v?nfmt(v,0)+' AED':'—', pipeMonth=m=>m?new Date(m+'-15').toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'No month yet';
/* questions about one card: the owner asks, the salesman answers */
const pipeAsks=id=>(state.crmMsgs||[]).filter(m=>{if(!m.ref||id&&m.ref[1]!==id)return false;const r=crmRow(...m.ref);return !!r&&!r.masked;});
const pipeWaiting=()=>pipeAsks().filter(m=>!m.answer&&(crmBoss()||m.to===meKey()));
/* a small steady number per record, so two cards with the same value always keep their order */
const pipeSeed=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return h/4294967296/1000;};

/* one record as a card; null when it is not ours to see */
function pipeRow(t,r){
  if(!r||r.masked)return null;
  const b=PRIV.board(t,r), put=Pipe.local.get(r.id), lead=t==='leads', c=get(state,'customers',r.customerId), l=!lead&&r.siteId?get(state,'locations',r.siteId):null, v=lead?r.value||0:salesTotal(r);
  const won=!lead&&['Confirmed','Partially delivered','Delivered'].includes(r.status), who=lead?r:c||{}, p=lead?{name:r.contact||'',phone:r.phone||''}:c&&!c.partial?crmPerson(c):{name:'',phone:''}, holds=lead?[r.hold]:[l?.hold,c?.hold];
  return {t,id:r.id,r,c,stage:put?.st||b.stage||(won?'Won':''),real:b.real,moved:b.at,movedBy:b.by,n:put?.n??b.n??-v-pipeSeed(r.id),value:v,won,off:holds.some(h=>h?.state==='Cancelled'),
    cust:lead?'Lead · '+r.no:c?.name||'—',name:lead?r.company:l?.name||r.no,sub:lead?(r.interests||[]).join(', ')||r.interest||'':l?r.no:'',month:lead?r.expMonth||'':r.expMonth||String(r.due||'').slice(0,7),
    owner:lead?PRIV.lc(r.owner):crmOwnerOf(r),level:lead?r.priority||'':c?.priority||'',hold:holds.find(Boolean),next:who.next||'',what:who.nextWhat||'',p,z:lead?null:crmZone(r),
    q:pipeAsks(r.id).filter(m=>crmBoss()||m.to===meKey())};
}
function crmPipeRows(){
  const M=todayISO().slice(0,7), out=[];
  for(const l of seen(state.leads))if(leadOpen(l)){const x=pipeRow('leads',l);if(!x.off)out.push(x);}
  for(const o of seen(state.sales)){const x=pipeRow('sales',o);
    if(x.real){if(!x.off)out.push(x);}
    else if(x.won&&String((o.talks||[]).find(t=>t.kind==='accepted')?.at||o.date||o.at||'').slice(0,7)===M)out.push({...x,month:M});}
  return out;
}

const Pipe={who:'',level:'',view:'board',local:new Map(),q:Promise.resolve(),card:null,drag:null,hq:'',pos:{},
  set(k,v){this[k]=v;if(k==='view')crmStore.set('pipe-view',v);App.render();},
  rows(){return crmPipeRows().filter(x=>(!this.who||x.owner===(this.who==='-'?'':this.who))&&(!this.level||x.level===this.level));},
  lane(k,all=this.rows()){return all.filter(x=>x.stage===k).sort((a,b)=>k==='Won'?b.value-a.value:a.n-b.n);},
  /* redraw the board only, and keep every column where it was scrolled to */
  draw(){const box=$('#pk');if(!box||this.drag)return;App.sig='';this.keep();box.innerHTML=pipeHtml();this.fit();this.panel();},
  keep(){const b=$('.pk-board');if(b)this.pos={x:b.scrollLeft,y:Object.fromEntries([...b.querySelectorAll('.pk-lane')].map(l=>[l.dataset.v,l.querySelector('.pk-list').scrollTop]))};},
  fit(){const b=$('.pk-board');if(!b)return;b.scrollLeft=this.pos.x||0;for(const l of b.querySelectorAll('.pk-lane'))l.querySelector('.pk-list').scrollTop=this.pos.y?.[l.dataset.v]||0;},
  /* after every screen draw */
  after(){if(App.route==='pipeline'&&!App.record&&!App.editing){this.fit();this.panel();if(crmBoss())crmStore.set('ans-seen',now());}else this.close();},

  /* put a card in a column: st, and its place n (no n = on top). Shown at once, saved behind it. */
  async put(t,id,st,n){
    const x=pipeRow(t,crmRow(t,id));if(!x||!x.real)return;
    if(st==='Won')return this.win(x);
    if(n===undefined){if(st===x.stage)return this.draw();const first=this.lane(st).find(y=>y.id!==id);n=first?first.n-1:x.n;}
    const from=x.stage, mark={st,n};this.local.set(id,mark);this.draw();this.flash(id);
    if(st!==from)toast(x.name+' · '+pipeName(from)+' → '+pipeName(st),'ok');
    const job=this.q.then(()=>crmAct({op:'pipe',table:t,id,to:st,n}));this.q=job.catch(()=>{});
    try{await job;}catch(e){toast(e.message,'bad');}
    if(this.local.get(id)===mark)this.local.delete(id);
    this.draw();this.flash(id,false);
  },
  win(x){this.draw();
    if(x.t==='leads')return toast('A lead is won when its order is confirmed. Click “Got a request” on the lead first.','warn');
    if(isOwner())return toast('The salesman or the office confirms the order with the PO number of the customer.','warn');
    if(!x.r.lines.length)return toast('Add the items first: click “Make quotation”.','warn');
    this.close();salesStatus(x.id,'Confirmed');},
  flash(id,go=true){const e=this.el(id);if(!e)return;e.classList.add('is-new');if(go)e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
    clearTimeout(this.ft);this.ft=setTimeout(()=>document.querySelectorAll('.pk.is-new').forEach(k=>k.classList.remove('is-new')),2200);},
  el:id=>[...document.querySelectorAll('#pk [data-id]')].find(e=>e.dataset.id===id),
  add(k){if(['Initial','Ongoing'].includes(k))leadEdit();else salesEdit('');
    const s=document.querySelector('form.o-form-page [name=stage],.modal-back [name=stage]');if(s){s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}));}},

  /* ---- the card at the side ---- */
  cur(){return this.card&&pipeRow(this.card.t,crmRow(this.card.t,this.card.id));},
  open(t,id){this.card={t,id};this.hq='';this.panel(true);},
  close(){this.card=null;document.querySelectorAll('.pk-side,.pk-shade').forEach(e=>e.remove());document.querySelectorAll('.pk.is-open').forEach(e=>e.classList.remove('is-open'));},
  panel(fresh){
    if(!this.card)return;const x=this.cur();if(!x)return this.close();
    let side=$('.pk-side');const y=fresh?0:side?.querySelector('.pk-sb')?.scrollTop||0, typed=fresh?'':side?.querySelector('.pk-ans textarea')?.value;
    if(!side){const shade=document.createElement('div');shade.className='pk-shade';shade.onclick=()=>this.close();
      side=document.createElement('aside');side.className='pk-side';side.setAttribute('role','dialog');side.setAttribute('aria-label','Opportunity');document.body.append(shade,side);}
    side.innerHTML=pipePanel(x);side.querySelector('.pk-sb').scrollTop=y;
    if(typed){const a=side.querySelector('.pk-ans textarea');if(a)a.value=typed;}
    document.querySelectorAll('.pk.is-open').forEach(e=>e.classList.remove('is-open'));this.el(x.id)?.classList.add('is-open');
    if(fresh)side.querySelector('.pk-x').focus({preventScroll:true});},
  leave(fn){this.close();fn();},
  history(v){this.hq=v;const x=this.cur(), box=$('.pk-tl');if(x&&box)box.innerHTML=pipeHistory(x);},
  /* ---- what can be done there ---- */
  log(){
    const x=this.cur(), t=x.t==='leads'?'leads':'customers', rid=x.t==='leads'?x.id:x.c.id, people=[...new Set([x.p.name,...(x.c?companyPositions(x.c).map(p=>p.position):[])].filter(Boolean))];
    formModal('Log activity · '+x.name,`<div class="form-grid">${select('What was it?','how',same(['Call','Visit','WhatsApp','Email','Meeting']),'Call',true)}${input('Who did you speak with? (optional)','person',x.p.name,{extra:'maxlength="80" list="pk-people" autocomplete="off"'})}<datalist id="pk-people">${people.map(p=>`<option value="${esc(p)}">`).join('')}</datalist>
      ${area('What happened','text','')}${input('Next action (optional)','nextWhat',x.what,{extra:'maxlength="120" placeholder="e.g. Send the new price"'})}${pipeDate(x.next>todayISO()?x.next:crmPlus(7))}</div>`,async f=>{
      const how=valOf(f,'how'), person=valOf(f,'person').slice(0,80), text=valOf(f,'text'), next=valOf(f,'next'), what=valOf(f,'nextWhat').slice(0,120);need(text,'Write what happened.');need(!next||isoDate(next),'Enter a valid date.');
      const line=(how+(person?' with '+person:'')+(x.t==='sales'?' ('+x.name+')':'')+': '+text).slice(0,600);
      await commit(s=>{const r=(s[t]||[]).find(y=>y.id===rid);need(r,'This contact no longer exists.');r.log=[...(r.log||[]),{at:now(),by:whoami(),text:line}].slice(-500);
        if(isSalesman()&&!mineRow(r)){r.owner=meKey();r.ownedAt=now();}
        pipeNext(r,next,what);});
      return 'Saved.';},{text:'Save activity',page:false});},
  plan(){
    const x=this.cur(), t=x.t==='leads'?'leads':'customers', rid=x.t==='leads'?x.id:x.c.id;
    formModal('Next action · '+x.name,`<div class="form-grid">${input('What to do','nextWhat',x.what,{full:true,extra:'maxlength="120" placeholder="e.g. Call about the price"'})}${pipeDate(x.next>=todayISO()?x.next:crmPlus(1))}</div>`+note('You get a reminder on that day.'),async f=>{
      const next=valOf(f,'next'), what=valOf(f,'nextWhat').slice(0,120);need(!next||isoDate(next),'Enter a valid date.');
      await commit(s=>{const r=(s[t]||[]).find(y=>y.id===rid);need(r,'This contact no longer exists.');pipeNext(r,next,what);});return 'Saved.';},{text:'Save',page:false});},
  ask(){const {t,id}=this.card, x=this.cur(), who=ownerLabel(x.owner);
    formModal('Ask '+who+' · '+x.name,`<div class="form-grid">${area('Your question','text','')}</div>`+note(who+' gets a notification and answers on this card.'),async f=>{await crmAct({op:'pipeAsk',table:t,id,text:valOf(f,'text')});return 'Sent.';},{text:'Send question',page:false});},
  async answer(id,btn){const box=btn.closest('.pk-ans').querySelector('textarea'), text=box.value.trim();if(!text)return box.focus();btn.disabled=true;
    try{await crmAct({op:'pipeAnswer',id,text});box.value='';App.render();toast('Answer sent.','ok');}catch(e){btn.disabled=false;toast(e.message,'bad');}},
  nextAsk(){const m=pipeWaiting()[0];if(m)this.open(...m.ref);}
};
const pipeNext=(r,next,what)=>{if(next){r.next=next;if(what)r.nextWhat=what;else delete r.nextWhat;}else{delete r.next;delete r.nextWhat;}};
const pipeDate=v=>`<div class="pk-date">${input('On which day? (optional)','next',v,{type:'date'})}<div class="pk-quick">${[['Today',0],['+1 day',1],['+3 days',3],['+7 days',7],['+30 days',30]].map(([l,n])=>`<button type="button" data-ok onclick="this.form.elements.next.value=crmPlus(${n})">${l}</button>`).join('')}</div></div>`;

/* ---- drawing ---- */
const pipeMove=(x,cls='')=>`<select class="pk-move ${cls}" aria-label="Move ${esc(x.name)} to another column" onchange="Pipe.put('${x.t}',${escapeArg(x.id)},this.value)">${PIPE.filter(p=>p[0]!=='Won'||!isOwner()&&x.t==='sales').map(([k,l])=>`<option value="${k}"${k===x.stage?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const pipeAskTag=x=>x.q.some(m=>!m.answer)?`<span class="nx nx-today">${crmBoss()?'Waiting for the answer':'Question for you'}</span>`:crmBoss()&&x.q.some(m=>crmDays(todayISO(),m.answer.at)<7)?'<span class="nx nx-next">Answered</span>':'';
const pipeClick=x=>`data-id="${esc(x.id)}" data-t="${x.t}" tabindex="0" onclick="Pipe.open('${x.t}',${escapeArg(x.id)})" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()"`;
function pipeCard(x){
  return `<article class="pk${x.won?' is-won':''}" ${x.won?'':'data-drag'} aria-label="${esc(x.cust+', '+x.name)}" ${pipeClick(x)}>
    ${x.won?'':'<i class="pk-grip" aria-hidden="true"></i>'}<small>${esc(x.cust)}</small><b>${esc(x.name)}</b>${x.sub?`<span class="pk-sub">${esc(x.sub)}</span>`:''}
    <strong>${esc(x.value?pipeAed(x.value):'No value yet')}</strong>
    <div class="pk-tags">${x.won?'<span class="nx nx-next">✓ Won</span>':crmNextTag(x.next,x.what)}${crmLevel(x.level)}${pipeAskTag(x)}${x.z&&x.z.zone!=='green'&&!x.won?crmZoneTag(x.z):''}${x.hold?`<span class="o-tag">${esc(x.hold.state)}</span>`:''}</div>
    ${x.what&&!x.won?`<span class="pk-what">${esc(x.what)}</span>`:''}
    <footer><span class="pk-av">${esc(initials(x.owner?ownerLabel(x.owner):'Office'))}</span><em>${crmWho(x.owner)}</em>${x.won?'':`<label class="pk-mv" onclick="event.stopPropagation()">Move<i></i>${pipeMove(x)}</label>`}</footer></article>`;
}
function pipeBoard(all){
  return `<div class="pk-board">${PIPE.map(([k,l,p,col])=>{const list=Pipe.lane(k,all), sum=list.reduce((n,x)=>n+x.value,0), lead=['Initial','Ongoing'].includes(k), add=!isOwner()&&(lead||['Request','Quotation'].includes(k));
    return `<section class="pk-lane${k==='Won'?' is-won':''}" data-v="${k}" style="--c:${col}"><header><b>${k==='Won'?'✓ ':''}${esc(l)}</b><span class="pk-n">${list.length}</span>${add?`<button type="button" class="pk-add" aria-label="Add to ${esc(l)}" title="${lead?'New lead':'New request or quotation'}" onclick="Pipe.add('${k}')">+</button>`:''}</header>
      <div class="pk-sum"><span>${esc(pipeAed(sum))}</span><em title="Chance to win">${p}%</em></div><div class="pk-list">${list.slice(0,300).map(pipeCard).join('')}${list.length?'':`<div class="pk-none">${k==='Won'?'Confirmed orders of this month come here.':'Drop a card here'}</div>`}</div></section>`;}).join('')}</div>`;
}
function pipeList(all){
  const rows=PIPE.flatMap(p=>Pipe.lane(p[0],all));
  return `<div class="pk-scroll"><table class="pk-table"><thead><tr><th>Project</th><th>Stage</th><th class="num">Value</th><th>Next action</th><th>Salesman</th></tr></thead><tbody>${rows.map(x=>`<tr ${pipeClick(x)}>
    <td><b>${esc(x.name)}</b><small>${esc([x.cust,x.sub].filter(Boolean).join(' · '))}</small></td><td onclick="event.stopPropagation()">${x.won?'<span class="nx nx-next">✓ Won</span>':pipeMove(x,'is-box')}</td><td class="num">${esc(pipeAed(x.value))}</td><td>${x.won?'':crmNextTag(x.next)+(x.what?`<small>${esc(x.what)}</small>`:'')}${pipeAskTag(x)}</td><td>${crmWho(x.owner)}</td></tr>`).join('')||'<tr><td colspan="5"><div class="ld-empty">No opportunities yet.</div></td></tr>'}</tbody></table></div>`;
}
function pipeHtml(){
  const all=Pipe.rows(), sum=(r,f=x=>x.value)=>r.reduce((n,x)=>n+f(x),0), w=x=>x.value*pipePct(x.stage)/100, open=all.filter(x=>!x.won), won=all.filter(x=>x.won), wait=pipeWaiting(), months=[...new Set(open.map(x=>x.month))].sort((a,b)=>(a||'9999').localeCompare(b||'9999'));
  const tab=(k,l)=>`<button type="button" data-ok class="mv-tab${Pipe.view===k?' on':''}" aria-pressed="${Pipe.view===k}" onclick="Pipe.set('view','${k}')">${l}</button>`;
  return (wait.length?`<button type="button" data-ok class="pk-ban" onclick="Pipe.nextAsk()"><span>${crmBoss()?`${crmN(wait.length,'question waits','questions wait')} for the answer of the salesman`:`You have ${crmN(wait.length,'question')} to answer`}</span><b>${crmBoss()?'Show':'Answer'} →</b></button>`:'')+
    `<div class="pk-bar"><div class="pk-sw">${tab('board','Board')}${tab('list','List')}</div>
      ${isSalesman()?'':`<select class="sel" aria-label="Salesman" onchange="Pipe.set('who',this.value)"><option value="">All salesmen</option>${salesmen().map(k=>`<option value="${esc(k)}"${Pipe.who===k?' selected':''}>${crmWho(k)}</option>`).join('')}<option value="-"${Pipe.who==='-'?' selected':''}>Office</option></select>`}
      <select class="sel" aria-label="Priority" onchange="Pipe.set('level',this.value)"><option value="">Every priority</option>${PRIV.LEVELS.map(l=>`<option value="${l}"${Pipe.level===l?' selected':''}>${l.toUpperCase()}</option>`).join('')}</select>
      <div class="pk-tot"><span><b>${open.length} open</b> ${esc(pipeAed(sum(open)))}</span><span title="Value × chance"><b>Forecast</b> ${esc(pipeAed(sum(open,w)))}</span><span class="ok"><b>${won.length} won</b> ${esc(pipeAed(sum(won)))}</span></div></div>`+
    (Pipe.view==='list'?pipeList(all):`<p class="pk-hint"><span class="pk-m">Pull a card to any column or place, or use Move. Click a card to open it.</span><span class="pk-t">Hold a card for a moment, then pull it. Tap a card to open it.</span></p>`+pipeBoard(all))+
    panel('Forecast by month','<div class="crm-pad">'+hbars(months.map(m=>{const r=open.filter(x=>x.month===m);return {label:pipeMonth(m),value:sum(r,w),sub:' of '+nfmt(sum(r),0)};}),{fmt:v=>nfmt(v,0)+' AED',empty:'No open opportunities.'})+'</div>'+note('Value × chance. Add the expected month and value on a lead or a quotation to place it here.'))+
    crmQuotePanel(isSalesman()?meKey():Pipe.who==='-'?'':Pipe.who);
}
function crmPipelinePage(){
  Pipe.view=crmStore.get('pipe-view','board');Pipe.keep();
  return head('Sales',TITLES.pipeline,button('New lead','leadEdit()','btn-primary','plus'))+`<div id="pk">${pipeHtml()}</div>`;
}

/* ---- the side panel ---- */
function pipeSteps(x){
  const A=escapeArg(x.id), own=isOwner(), part=x.c?.partial, out=[], go=(l,act,cls='')=>`<button type="button" class="btn btn-sm ${cls}" onclick="Pipe.leave(()=>{${act}})">${esc(l)}</button>`, st=x.real;
  if(!own&&st){
    if(x.t==='leads')out.push(go('Got a request',`leadWin(${A})`,'btn-primary'));
    else{out.push(st==='Request'?go('Make quotation',`salesEdit(${A},'quote')`,'btn-primary'):st==='Quotation'?go('Send quotation',`sendDoc('sales',${A})`,'btn-primary'):go('Confirm the order',`salesStatus(${A},'Confirmed')`,'btn-primary'));
      if(st==='Sent')out.push(go('Customer replied',`salesReply(${A})`));}
  }
  if(crmBoss()&&x.owner&&salesmen().includes(x.owner)&&!x.q.some(m=>!m.answer))out.push(button('Ask '+ownerLabel(x.owner),'Pipe.ask()','btn-sm'+(own?' btn-primary':'')));
  if(!own&&!part){out.push(button('Log activity','Pipe.log()','btn-sm'));if(st)out.push(button('Reschedule','Pipe.plan()','btn-sm'));}
  out.push(go(x.t==='leads'?'Open lead':x.won?'Open order':st==='Request'?'Open request':'Open quotation',x.t==='leads'?`App.go('leads');leadView(${A})`:`App.go('sales');salesView(${A})`));
  if(!own&&st)out.push(go('Close as lost',x.t==='leads'?`leadLost(${A})`:`salesLost(${A})`,'pk-lost'));
  return out.join('');
}
function pipeStory(x){
  const all=x.t==='leads'?crmTimeline('leads',x.r):x.c?crmTimeline('customers',x.c):[];
  if(x.moved)all.push({at:x.moved,kind:'Change',title:'Moved to “'+pipeName(x.stage)+'” on the board',text:'',by:ownerLabel(x.movedBy)});
  return all.sort((a,b)=>b.at.localeCompare(a.at));
}
function pipeHistory(x){
  const q=Pipe.hq.trim().toLowerCase(), rows=pipeStory(x).filter(e=>!q||[e.title,e.text,e.by].join(' ').toLowerCase().includes(q));
  return rows.slice(0,150).map(e=>`<div class="tl-i tl-${e.kind.toLowerCase()}"><i></i><div><b>${esc(e.title)}</b>${e.text?`<p>${esc(e.text)}</p>`:''}<small>${esc([e.at.length>10?stamp(e.at):fmtDate(e.at),e.by].filter(Boolean).join(' · '))}</small></div></div>`).join('')||`<div class="ld-empty">${q?'Nothing found.':'Nothing here yet.'}</div>`;
}
function pipePanel(x){
  const A=escapeArg(x.id), story=pipeStory(x), last=story.find(e=>['Note','Visit','Email'].includes(e.kind)&&!/ planned /.test(e.title)), fact=(l,v)=>v?`<div><small>${l}</small><span>${v}</span></div>`:'', me=meKey();
  const openC=x.t==='leads'?`App.go('leads');leadView(${A})`:x.c&&!x.c.partial?`App.go('customers');masterView('customers',${escapeArg(x.c.id)})`:'';
  return `<header class="pk-sh"><b>Opportunity</b><button type="button" class="pk-x" aria-label="Close" onclick="Pipe.close()">${ic('x')}</button></header><div class="pk-sb">
    <div class="pk-s1">${openC?`<button type="button" class="link-btn" onclick="Pipe.leave(()=>{${openC}})">${esc(x.cust)} ›</button>`:`<span>${esc(x.cust)}</span>`}<h3>${esc(x.name)}</h3>${x.sub?`<p>${esc(x.sub)}</p>`:''}
      <div class="pk-tags">${x.won?'<span class="nx nx-next">✓ Won</span>':x.real?pipeMove(x,'is-box'):'<span class="nx nx-none">Closed</span>'}${crmLevel(x.level)}${x.won?'':crmZoneTag(x.z)}${crmHold(x.hold)}</div></div>
    <div class="pk-facts">${fact('Value',esc(pipeAed(x.value)))}${fact('Salesman',crmWho(x.owner))}${fact('Contact',esc(x.p.name)+(x.p.phone?` <a class="co-link" href="tel:${esc(x.p.phone.replace(/[^\d+]/g,''))}">${esc(x.p.phone)}</a>`:''))}${x.won?'':fact('Expected',esc(pipeMonth(x.month)))}</div>
    ${x.q.filter(m=>!m.answer).map(m=>`<div class="pk-ans"><b>${m.to===me?crmWho(m.by)+' asks:':'Waiting for '+crmWho(m.to)}</b><p>${esc(m.text)}</p>${m.to===me?`<textarea class="inp" rows="3" maxlength="500" aria-label="Your answer" placeholder="Your answer"></textarea><button type="button" class="btn btn-sm btn-primary" onclick="Pipe.answer(${escapeArg(m.id)},this)">Send answer</button>`:`<small>${esc(stamp(m.at))}</small>`}</div>`).join('')}
    ${!x.real?'':`<div class="pk-next"><small>Next action</small><div>${crmNextTag(x.next)}<b>${esc(x.what||(x.next?'':'Nothing is planned yet.'))}</b></div><small>${last?'Last contact '+esc(fmtDate(last.at.slice(0,10))):'No contact noted yet'}</small>${x.real!==x.stage?`<small class="pk-diff">The ${x.t==='leads'?'lead':'document'} itself is at “${esc(pipeName(x.real))}”.</small>`:''}</div>`}
    <div class="pk-acts">${pipeSteps(x)}</div>
    <div class="pk-hh"><b>History</b><span>${story.length}</span><input class="inp" type="search" aria-label="Search the history" placeholder="Search the history" value="${esc(Pipe.hq)}" oninput="Pipe.history(this.value)"></div><div class="tl pk-tl">${pipeHistory(x)}</div></div>`;
}

/* ---- taking and putting a card: one set of listeners for mouse, pen and finger ---- */
(()=>{
  let pend=null, frame=0, quiet=0;const HOLD=260;
  const stop=()=>{clearTimeout(pend?.timer);pend=null;};
  const begin=()=>{
    const {card,x,y}=pend, r=card.getBoundingClientRect(), ghost=card.cloneNode(true);stop();if(!card.isConnected)return;
    ghost.classList.add('pk-ghost');ghost.removeAttribute('data-id');ghost.style.width=r.width+'px';ghost.style.setProperty('--c',getComputedStyle(card).getPropertyValue('--c'));ghost.setAttribute('aria-hidden','true');document.body.append(ghost);
    const line=document.createElement('div');line.className='pk-line';
    Pipe.drag={card,ghost,line,dx:x-r.left,dy:y-r.top,x,y,id:card.dataset.id,t:card.dataset.t,from:card.closest('.pk-lane').dataset.v};
    card.classList.add('is-src');document.body.classList.add('pk-on');navigator.vibrate?.(12);over();frame=requestAnimationFrame(tick);};
  const over=()=>{const d=Pipe.drag;d.ghost.style.transform=`translate(${d.x-d.dx}px,${d.y-d.dy}px) rotate(2deg)`;
    const board=$('.pk-board');if(!board)return end(false);const b=board.getBoundingClientRect(), far=r=>Math.max(r.left-d.x,d.x-r.right,0);
    const lane=d.y<b.top-60||d.y>b.bottom+60?null:[...board.querySelectorAll('.pk-lane')].map(l=>[far(l.getBoundingClientRect()),l]).sort((p,q)=>p[0]-q[0])[0][1];
    if(lane!==d.lane){d.lane?.classList.remove('is-over');lane?.classList.add('is-over');d.lane=lane;}
    if(!lane||lane.dataset.v==='Won'){d.line.remove();d.before=null;return;}
    const list=lane.querySelector('.pk-list'), next=[...list.querySelectorAll('.pk:not(.is-src)')].find(c=>{const r=c.getBoundingClientRect();return d.y<r.top+r.height/2;})||null;
    if(d.before!==next||d.line.parentNode!==list){d.before=next;list.insertBefore(d.line,next);}};
  /* near an edge the column, the board or the page rolls by itself */
  const tick=()=>{const d=Pipe.drag;if(!d)return;frame=requestAnimationFrame(tick);const board=$('.pk-board'), list=d.lane?.querySelector('.pk-list');let moved=0;
    const pull=(p,a,z,w)=>p<a+w?-Math.min(1,(a+w-p)/w):p>z-w?Math.min(1,(p-z+w)/w):0;
    if(list){const r=list.getBoundingClientRect(), v=pull(d.y,r.top,r.bottom,52)*13, y=list.scrollTop;if(v){list.scrollTop+=v;moved+=Math.abs(list.scrollTop-y);}}
    if(board){const r=board.getBoundingClientRect(), v=pull(d.x,Math.max(0,r.left),Math.min(innerWidth,r.right),innerWidth<760?40:56)*(innerWidth<760?7:14), x=board.scrollLeft;if(v){board.scrollLeft+=v;moved+=Math.abs(board.scrollLeft-x);}}
    const v=d.y<70?-9:d.y>innerHeight-36?9:0;if(v){const y=scrollY;scrollBy({top:v,behavior:'instant'});moved+=Math.abs(scrollY-y);}
    if(moved)over();};
  const end=ok=>{const d=Pipe.drag;if(!d)return;cancelAnimationFrame(frame);quiet=Date.now();
    const lane=d.lane?.dataset.v, list=lane&&lane!=='Won'?[...d.lane.querySelectorAll('.pk:not(.is-src)')]:[], at=d.before?list.indexOf(d.before):list.length, old=[...d.card.parentNode?.querySelectorAll('.pk')||[]].indexOf(d.card);
    d.ghost.remove();d.line.remove();d.card.classList.remove('is-src');d.lane?.classList.remove('is-over');document.body.classList.remove('pk-on');Pipe.drag=null;
    if(!ok||!lane||lane===d.from&&at===old)return Pipe.draw();
    if(lane==='Won')return Pipe.put(d.t,d.id,'Won');
    const n=i=>list[i]?pipeRow(list[i].dataset.t,crmRow(list[i].dataset.t,list[i].dataset.id)).n:null, a=n(at-1), b=n(at);
    Pipe.put(d.t,d.id,lane,a!==null&&b!==null?(a+b)/2:b!==null?b-1:a!==null?a+1:pipeRow(d.t,crmRow(d.t,d.id)).n);};
  document.addEventListener('pointerdown',e=>{if(Pipe.drag||e.button||!e.isPrimary)return;const card=e.target.closest?.('#pk .pk[data-drag]');if(!card||e.target.closest('label,select,button,a'))return;
    const fast=e.pointerType==='mouse'||!!e.target.closest('.pk-grip');pend={card,x:e.clientX,y:e.clientY,p:e.pointerId,fast};if(!fast)pend.timer=setTimeout(()=>pend&&begin(),HOLD);});
  document.addEventListener('pointermove',e=>{const d=Pipe.drag;if(d){d.x=e.clientX;d.y=e.clientY;return over();}
    if(!pend||e.pointerId!==pend.p||Math.hypot(e.clientX-pend.x,e.clientY-pend.y)<=(pend.fast?5:9))return;
    if(!pend.fast)return stop();   // a finger that moves at once is scrolling
    begin();if(Pipe.drag){Pipe.drag.x=e.clientX;Pipe.drag.y=e.clientY;over();}});
  document.addEventListener('pointerup',()=>{stop();end(true);});
  document.addEventListener('pointercancel',()=>{stop();end(false);});
  document.addEventListener('touchmove',e=>{if(Pipe.drag)e.preventDefault();},{passive:false});
  document.addEventListener('contextmenu',e=>{if(Pipe.drag||pend&&!pend.fast)e.preventDefault();});
  document.addEventListener('click',e=>{if(Date.now()-quiet<350&&e.target.closest?.('#pk')){e.stopPropagation();e.preventDefault();}},true);
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(Pipe.drag)return end(false);if(Pipe.card&&!_modalStack)Pipe.close();});
})();
