/* The CRM pipeline, the way Odoo does it (Dec 2026): four columns (New, Qualified, Proposition, Won), one card per opportunity.
   "New" opens a small card in the column: type the customer and the value, click Add. Pull a card to another column: mouse at once,
   phone after holding it a moment. A click opens the opportunity (odoo.js). A quotation written without an opportunity is a card too.
   The place of a card is saved by the server action "pipe" (privacy.js), which knows five finer stages: see PIPE_COL. */
'use strict';
const PIPE=[['New',10],['Qualified',30],['Proposition',60],['Won',100]];
const PIPE_COL={Initial:'New',Ongoing:'Qualified',Request:'Qualified',Quotation:'Proposition',Sent:'Proposition',Won:'Won'};
const pipePct=k=>PIPE.find(p=>p[0]===k)?.[1]||0;
const pipeStage=(t,col,real)=>t==='leads'?{New:'Initial',Qualified:'Ongoing',Proposition:'Quotation'}[col]:{New:'Initial',Qualified:'Request',Proposition:real==='Sent'?'Sent':'Quotation'}[col];
const pipeAed=v=>nfmt(v||0,0)+' AED', pipeMonth=m=>m?new Date(m+'-15').toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'No month yet';
/* questions about one card: the owner asks, the salesman answers */
const pipeAsks=id=>(state.crmMsgs||[]).filter(m=>{if(!m.ref||id&&m.ref[1]!==id)return false;const r=crmRow(...m.ref);return !!r&&!r.masked;});
const pipeWaiting=()=>pipeAsks().filter(m=>!m.answer&&(crmBoss()||m.to===meKey()));
/* a small steady number per record, so two cards with the same value always keep their order */
const pipeSeed=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return h/4294967296/1000;};
const pipeOpen=(t,id)=>{_odTab='';document.querySelectorAll('.modal-back').forEach(b=>closeModal(b));Mobile.closeMore();
  t==='leads'?App.show(App.route==='leads'?'leads':'pipeline','leadView',id):App.show('sales','salesView',id);App.render();scrollTo(0,0);};

/* one record as a card; null when it is not ours to see */
function pipeRow(t,r){
  if(!r||r.masked)return null;
  const b=PRIV.board(t,r), put=Pipe.local.get(r.id), lead=t==='leads', c=get(state,'customers',r.customerId), l=!lead&&r.siteId?get(state,'locations',r.siteId):null, v=lead?r.value||0:salesTotal(r);
  const won=lead?r.stage==='Won':['Confirmed','Partially delivered','Delivered'].includes(r.status), home=lead?r:c||{}, holds=lead?[r.hold]:[l?.hold,c?.hold], stage=put?.st||b.stage||(won?'Won':'');
  return {t,id:r.id,r,c,stage,col:PIPE_COL[stage]||'',real:b.real,n:put?.n??b.n??-v-pipeSeed(r.id),value:v,won,off:holds.some(h=>h?.state==='Cancelled'),
    cust:lead?r.company:c?.name||'—',name:lead?oppName(r):l?.name?l.name+' · '+r.no:r.no,tags:(lead?r.interests:c?.interests)||[],month:lead?r.expMonth||'':r.expMonth||String(r.due||'').slice(0,7),
    owner:lead?PRIV.lc(r.owner):crmOwnerOf(r),level:home.priority||'',hold:holds.find(Boolean),next:home.next||'',what:home.nextWhat||'',q:pipeAsks(r.id).filter(m=>crmBoss()||m.to===meKey())};
}
/* an opportunity stands for its quotations: they are not shown a second time */
function crmPipeRows(){
  const M=todayISO().slice(0,7), out=[], done=new Set(), sale=new Map(state.sales.map(o=>[o.id,o]));
  for(const l of seen(state.leads)){const o=l.salesId&&sale.get(l.salesId);
    if(leadOpen(l)){done.add(l.id);const x=pipeRow('leads',l);if(!x.off)out.push(x);}
    else if(l.stage==='Won'&&String(l.closedAt||'').slice(0,7)===M&&!(o&&['Draft','Cancelled'].includes(o.status))){done.add(l.id);out.push({...pipeRow('leads',l),month:M});}}
  const byLead=new Map(seen(state.leads).filter(l=>l.salesId&&done.has(l.id)).map(l=>[l.salesId,l.id]));
  for(const o of seen(state.sales)){if(done.has(o.leadId)||byLead.has(o.id))continue;const x=pipeRow('sales',o);
    if(x.real){if(!x.off)out.push(x);}
    else if(x.won&&String((o.talks||[]).find(t=>t.kind==='accepted')?.at||o.date||o.at||'').slice(0,7)===M)out.push({...x,month:M});}
  return out;
}
/* how urgent the planned activity is: late (red), today (orange), later (green), none (grey) */
const actState=next=>!next?'none':next<todayISO()?'late':next===todayISO()?'today':'next';
const ACT_WORD={late:'Overdue',today:'Today',next:'Planned',none:'No activity'};
const PIPE_FILTERS=[['','All opportunities'],['late','Late activities'],['today','Activities today'],['none','No activity planned'],['High','★★★ only'],['ask','With a question'],['lost','Lost']];

const Pipe={who:'',flt:'',find:'',view:'board',local:new Map(),q:Promise.resolve(),drag:null,pos:{},adding:'',
  set(k,v){this[k]=v;if(k==='view')crmStore.set('pipe-view2',v);App.render();},
  search(v){this.find=v;this.draw();},
  rows(){const w=this.find.trim().toLowerCase();return crmPipeRows().filter(x=>(!this.who||x.owner===(this.who==='-'?'':this.who))&&
    (!this.flt||(this.flt==='High'?x.level==='High':this.flt==='ask'?x.q.some(m=>!m.answer):!x.won&&actState(x.next)===this.flt))&&
    (!w||[x.name,x.cust,x.r.no,x.tags.join(' '),ownerLabel(x.owner),x.r.contact,x.r.phone,x.r.email].join(' ').toLowerCase().includes(w)));},
  lane(k,all=this.rows()){return all.filter(x=>x.col===k).sort((a,b)=>k==='Won'?b.value-a.value:a.n-b.n);},
  /* redraw the board only: every column stays where it was scrolled to, and the card being written stays open */
  /* the whole screen is drawn again while a card is being written: the card stays as it is */
  hold(){const c=$('#pk .od-qc');this.card=c&&this.adding===c.dataset.v?c:null;},
  draw(){const box=$('#pk');if(!box||this.drag)return;App.sig='';this.keep();const open=box.querySelector('.od-qc'), act=open?.contains(document.activeElement)?document.activeElement:null;
    box.innerHTML=pipeHtml();this.fit();const now=box.querySelector('.od-qc');if(open&&now&&open.dataset.v===now.dataset.v){now.replaceWith(open);act?.focus();}},
  keep(){const b=$('.pk-board');if(b)this.pos={x:b.scrollLeft,y:Object.fromEntries([...b.querySelectorAll('.pk-lane')].map(l=>[l.dataset.v,l.querySelector('.pk-list').scrollTop]))};},
  fit(){const b=$('.pk-board');if(!b)return;b.scrollLeft=this.pos.x||0;for(const l of b.querySelectorAll('.pk-lane'))l.querySelector('.pk-list').scrollTop=this.pos.y?.[l.dataset.v]||0;},
  /* after every screen draw */
  after(){if(App.route==='pipeline'&&!App.record&&!App.editing){this.fit();const c=$('#pk .od-qc');if(this.card&&c&&c!==this.card&&c.dataset.v===this.card.dataset.v)c.replaceWith(this.card);this.card=null;if(crmBoss())crmStore.set('ans-seen',now());}else if(App.route!=='pipeline')this.adding='';},

  /* put a card in a column, at place n (no n = on top). Shown at once, saved behind it. */
  async put(t,id,col,n){
    const x=pipeRow(t,crmRow(t,id));if(!x||!x.real)return;
    if(col==='Won')return this.win(x);
    const st=col===x.col?x.stage:pipeStage(t,col,x.real);
    if(n===undefined){if(col===x.col)return this.draw();const first=this.lane(col,crmPipeRows()).find(y=>y.id!==id);n=first?first.n-1:x.n;}
    const mark={st,n};this.local.set(id,mark);this.draw();this.flash(id);
    const job=this.q.then(()=>crmAct({op:'pipe',table:t,id,to:st,n}));this.q=job.catch(()=>{});
    try{await job;}catch(e){toast(e.message,'bad');}
    if(this.local.get(id)===mark)this.local.delete(id);
    this.draw();this.flash(id,false);
  },
  win(x){this.draw();
    if(isOwner())return toast('The salesman or the office marks it as won.','warn');
    if(x.t==='leads')return Opp.won(x.id);
    if(!x.r.lines.length)return toast('Add the products to the quotation first.','warn');
    salesStatus(x.id,'Confirmed');},
  flash(id,go=true){const e=this.el(id);if(!e)return;e.classList.add('is-new');if(go)e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
    clearTimeout(this.ft);this.ft=setTimeout(()=>document.querySelectorAll('.pk.is-new').forEach(k=>k.classList.remove('is-new')),2200);},
  el:id=>[...document.querySelectorAll('#pk [data-id]')].find(e=>e.dataset.id===id),
  nextAsk(){const m=pipeWaiting()[0];if(m)pipeOpen(...m.ref);},

  /* ---- the small card that writes a new opportunity ---- */
  add(col='New'){
    if(App.route!=='pipeline'||App.record){this.view='board';this.adding=col;App.route='pipeline';App.record=null;location.hash='#/pipeline';App.render();}
    else{this.adding=col;if(this.view!=='board'||this.flt==='lost'){this.view='board';this.flt='';App.render();}else this.draw();}
    const f=$('.od-qc');f?.closest('.pk-lane').scrollIntoView({block:'nearest',inline:'center'});f?.elements.company.focus();},
  stop(){this.adding='';this.draw();},
  async save(f,open){
    if(f.dataset.busy)return;clearFieldErrors(f);if(!valOf(f,'company')){showFieldError(f.elements.company,'Choose the customer.');f.elements.company.focus();return toast('Missing required fields','bad');}f.dataset.busy='1';
    try{const id=await Opp.create({company:valOf(f,'company'),title:valOf(f,'title'),email:valOf(f,'email').toLowerCase(),phone:valOf(f,'phone'),contact:valOf(f,'contact'),value:valOf(f,'value'),priority:f.dataset.level||''},f.dataset.v);
      this.adding='';if(open)pipeOpen('leads',id);else{App.render();this.flash(id);}
    }catch(e){delete f.dataset.busy;if(!markFieldError(f,e.message))toast(e.message,'bad');}
  },
  star(b){const f=b.closest('form'), v=f.dataset.level===b.dataset.l?'':b.dataset.l;f.dataset.level=v;b.closest('.od-stars').outerHTML=oppStars(v,'Pipe.star(this)');},
  /* the customer is chosen: the name, the email and the phone fill themselves; what was typed by hand stays */
  fill(f){const c=oppCustomer(valOf(f,'company'));const who=f.querySelector('[data-cb]')?._person;f.elements.contact.value=who?.name||'';if(!c)return;const p=who?{email:who.email||c.email,phone:who.phone||c.phone}:crmPerson(c);
    for(const [n,v] of [['title',c.name+"'s opportunity"],['email',p.email],['phone',p.phone]]){const e=f.elements[n];if(!e.value||e.value===e.dataset.auto){e.value=v||'';e.dataset.auto=v||'';}}}
};
const pipeDate=v=>`<div class="pk-date">${input('Due date','next',v,{type:'date'})}<div class="pk-quick">${[['Today',0],['+1 day',1],['+3 days',3],['+7 days',7],['+30 days',30]].map(([l,n])=>`<button type="button" data-ok onclick="this.form.elements.next.value=crmPlus(${n})">${l}</button>`).join('')}</div></div>`;

/* ---- drawing ---- */
const CLOCK='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 2"/></svg>';
const pipeAskTag=x=>x.q.some(m=>!m.answer)?`<span class="nx nx-today">${crmBoss()?'Waiting for the answer':'Question for you'}</span>`:crmBoss()&&x.q.some(m=>crmDays(todayISO(),m.answer.at)<7)?'<span class="nx nx-next">Answered</span>':'';
const pipeClick=x=>`data-id="${esc(x.id)}" data-t="${x.t}" tabindex="0" onclick="pipeOpen('${x.t}',${escapeArg(x.id)})" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()"`;
const actButton=(t,id,next,what)=>{const s=actState(next), tip=s==='none'?'Plan an activity':ACT_WORD[s]+': '+(what||'activity')+' · '+fmtDate(next);
  return isOwner()?`<span class="od-act is-${s}" title="${esc(tip)}">${CLOCK}</span>`:`<button type="button" class="od-act is-${s}" title="${esc(tip)}" aria-label="${esc(tip)}" onclick="event.stopPropagation();Act.plan('${t}',${escapeArg(id)})">${CLOCK}</button>`;};
function pipeCard(x){
  return `<article class="pk${x.won?' is-won':''}" ${x.won?'':'data-drag'} aria-label="${esc(x.name+', '+x.cust)}" ${pipeClick(x)}>
    ${x.won?'':'<i class="pk-grip" aria-hidden="true"></i>'}<b>${esc(x.name)}</b>${x.value?`<strong>${esc(pipeAed(x.value))}</strong>`:''}<span class="pk-sub">${esc(x.cust)}</span>
    ${x.tags.length||x.hold||x.q.length?`<div class="pk-tags">${x.tags.slice(0,3).map(t=>`<span class="od-tag">${esc(t)}</span>`).join('')}${x.hold?`<span class="o-tag">${esc(x.hold.state)}</span>`:''}${pipeAskTag(x)}</div>`:''}
    <footer>${oppStars(x.level)}${x.won?'':actButton(x.t,x.id,x.next,x.what)}<span class="pk-av" title="${crmWho(x.owner)}">${esc(initials(x.owner?ownerLabel(x.owner):'Office'))}</span></footer></article>`;
}
const pipeQuick=col=>`<form class="od-qc" data-v="${col}" autocomplete="off" onsubmit="event.preventDefault();Pipe.save(this)" onkeydown="if(event.key==='Escape')Pipe.stop()">
  <label>Customer${coBox('company','Customer',{extra:'onchange="Pipe.fill(this.form)"',placeholder:'e.g. Skyline Contracting'})}</label><input type="hidden" name="contact">
  <label>Opportunity's name<input class="inp" name="title" maxlength="120" placeholder="e.g. Safety nets for Tower B"></label>
  <label>Email<input class="inp" name="email" type="text" inputmode="email" maxlength="120" placeholder="e.g. name@company.com"></label>
  <label>Phone<input class="inp" name="phone" inputmode="tel" maxlength="40" placeholder="e.g. 50 123 4567"></label>
  <div class="od-qv"><label>Expected revenue (AED)<input class="inp" name="value" type="number" min="0" step="1" placeholder="0"></label>${oppStars('','Pipe.star(this)')}</div>
  <div class="od-qb"><button type="submit" class="btn btn-sm btn-primary">Add</button><button type="button" class="btn btn-sm" onclick="Pipe.save(this.form,true)">Edit</button><button type="button" class="od-x" aria-label="Discard" title="Discard" onclick="Pipe.stop()">${ic('trash')}</button></div></form>`;
function pipeBoard(all){
  return `<div class="pk-board">${PIPE.map(([k,p])=>{const list=Pipe.lane(k,all), sum=list.reduce((n,x)=>n+x.value,0), part=s=>list.filter(x=>actState(x.next)===s).length;
    const bar=k==='Won'?`<i class="is-won" style="flex:1"></i>`:['next','today','late','none'].map(s=>part(s)?`<i class="is-${s}" style="flex:${part(s)}" title="${part(s)} ${ACT_WORD[s]}"></i>`:'').join('');
    return `<section class="pk-lane${k==='Won'?' is-won':''}" data-v="${k}"><header><b>${k}</b><span class="pk-n">${list.length}</span>${isOwner()||k==='Won'?'':`<button type="button" class="pk-add" aria-label="New opportunity in ${k}" title="New opportunity" onclick="Pipe.add('${k}')">+</button>`}</header>
      <div class="pk-sum"><span class="od-bar">${bar}</span><b title="${p}% chance to win">${esc(nfmt(sum,0))}</b></div><div class="pk-list">${Pipe.adding===k?pipeQuick(k):''}${list.slice(0,300).map(pipeCard).join('')}</div></section>`;}).join('')}</div>`;
}
function pipeList(all){
  const rows=PIPE.flatMap(p=>Pipe.lane(p[0],all));
  return `<div class="pk-scroll"><table class="pk-table"><thead><tr><th>Opportunity</th><th>Customer</th><th>Salesperson</th><th>Activity</th><th class="num">Expected revenue</th><th>Stage</th></tr></thead><tbody>${rows.map(x=>`<tr ${pipeClick(x)}>
    <td><b>${esc(x.name)}</b></td><td>${esc(x.cust)}</td><td>${crmWho(x.owner)}</td><td>${x.won?'':crmNextTag(x.next)+(x.what?`<small>${esc(x.what)}</small>`:'')}${pipeAskTag(x)}</td><td class="num">${esc(pipeAed(x.value))}</td><td><span class="od-st is-${x.col.toLowerCase()}">${esc(x.col)}</span></td></tr>`).join('')||'<tr><td colspan="6"><div class="ld-empty">Nothing here.</div></td></tr>'}</tbody></table></div>`;
}
function pipeLost(){
  const w=Pipe.find.trim().toLowerCase(), rows=seen(state.leads).filter(l=>l.stage==='Lost'&&(!Pipe.who||PRIV.lc(l.owner)===(Pipe.who==='-'?'':Pipe.who))&&(!w||(oppName(l)+' '+l.company).toLowerCase().includes(w))).sort((a,b)=>String(b.closedAt||'').localeCompare(String(a.closedAt||'')));
  return `<div class="pk-scroll"><table class="pk-table"><thead><tr><th>Opportunity</th><th>Customer</th><th>Lost because</th><th class="num">Expected revenue</th><th>Salesperson</th></tr></thead><tbody>${rows.map(l=>`<tr tabindex="0" onclick="pipeOpen('leads',${escapeArg(l.id)})" onkeydown="if(event.key==='Enter')this.click()">
    <td><b>${esc(oppName(l))}</b></td><td>${esc(l.company)}</td><td>${esc(l.lost?.reason||'')}${l.lost?.note?`<small>${esc(l.lost.note)}</small>`:''}</td><td class="num">${esc(pipeAed(l.value))}</td><td>${crmWho(l.owner)}</td></tr>`).join('')||'<tr><td colspan="5"><div class="ld-empty">No lost opportunities.</div></td></tr>'}</tbody></table></div>`;
}
function pipeForecast(all){
  const sum=(r,f=x=>x.value)=>r.reduce((n,x)=>n+f(x),0), w=x=>x.value*(x.t==='leads'?oppPct(x.r,x.col):pipePct(x.col))/100, open=all.filter(x=>!x.won), won=all.filter(x=>x.won), months=[...new Set(open.map(x=>x.month))].sort((a,b)=>(a||'9999').localeCompare(b||'9999'));
  return `<div class="pk-tot"><span><b>${open.length} open</b> ${esc(pipeAed(sum(open)))}</span><span title="Expected revenue × chance"><b>Forecast</b> ${esc(pipeAed(sum(open,w)))}</span><span class="ok"><b>${won.length} won this month</b> ${esc(pipeAed(sum(won)))}</span></div>`+
    panel('Forecast by month','<div class="crm-pad">'+hbars(months.map(m=>{const r=open.filter(x=>x.month===m);return {label:pipeMonth(m),value:sum(r,w),sub:' of '+nfmt(sum(r),0)};}),{fmt:v=>nfmt(v,0)+' AED',empty:'No open opportunities.'})+'</div>')+
    crmQuotePanel(isSalesman()?meKey():Pipe.who==='-'?'':Pipe.who);
}
function pipeHtml(){
  const all=Pipe.rows(), wait=pipeWaiting();
  return (wait.length?`<button type="button" data-ok class="pk-ban" onclick="Pipe.nextAsk()"><span>${crmBoss()?`${crmN(wait.length,'question waits','questions wait')} for the answer of the salesman`:`You have ${crmN(wait.length,'question')} to answer`}</span><b>${crmBoss()?'Show':'Answer'} →</b></button>`:'')+
    (Pipe.flt==='lost'?pipeLost():Pipe.view==='list'?pipeList(all):Pipe.view==='forecast'?pipeForecast(all):pipeBoard(all));
}
const PIPE_VIEWS=[['board','Kanban','M4 4h5v16H4zM10.5 4h5v10h-5zM17 4h3v13h-3z'],['list','List','M4 6h16M4 12h16M4 18h16'],['forecast','Forecast','M5 20V11M12 20V4M19 20v-6']];
function crmPipelinePage(){
  Pipe.view=crmStore.get('pipe-view2','board');Pipe.keep();Pipe.hold();
  const opt=(v,l,on)=>`<option value="${esc(v)}"${on?' selected':''}>${l}</option>`;
  return head('CRM',TITLES.pipeline,button('New',"Pipe.add('New')",'btn-primary','plus'))+`<div class="pk-bar">
    <label class="od-find">${ic('search')}<input class="inp" type="search" aria-label="Search the pipeline" placeholder="Search…" value="${esc(Pipe.find)}" oninput="Pipe.search(this.value)"></label>
    <select class="sel" aria-label="Filter" onchange="Pipe.set('flt',this.value)">${PIPE_FILTERS.map(([v,l])=>opt(v,l,v===Pipe.flt)).join('')}</select>
    ${isSalesman()?'':`<select class="sel" aria-label="Salesperson" onchange="Pipe.set('who',this.value)">${opt('','All salespeople',!Pipe.who)}${salesmen().map(k=>opt(k,crmWho(k),Pipe.who===k)).join('')}${opt('-','Office',Pipe.who==='-')}</select>`}
    <div class="od-views" role="group" aria-label="View">${PIPE_VIEWS.map(([k,l,d])=>`<button type="button" data-ok class="${Pipe.view===k?'on':''}" aria-pressed="${Pipe.view===k}" aria-label="${l}" title="${l}" onclick="Pipe.set('view','${k}')"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></button>`).join('')}</div></div>
    <div id="pk">${pipeHtml()}</div>`;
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
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&Pipe.drag)end(false);});
})();
