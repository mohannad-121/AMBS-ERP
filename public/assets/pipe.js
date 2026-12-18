/* The CRM pipeline, the way Odoo does it (Dec 2026): four columns (New, Qualified, Proposition, Won), one card per opportunity.
   "New" opens a small card in the column: type the customer and the value, click Add. Pull a card to another column: mouse at once,
   phone after holding it a moment. A click opens the opportunity (odoo.js). A quotation written without an opportunity is a card too.
   A card leaves Won the same way (Pipe.unwin): its order becomes a quotation again, unless something is delivered or invoiced.
   The sums count to their new value, and a win shows the Win card. The place of a card is saved by the server action "pipe" (privacy.js), which knows five finer stages: see PIPE_COL. */
'use strict';
const PIPE_BASE=[['New',10,'New'],['Qualified',30,'Qualified'],['Proposition',60,'Proposition'],['Won',100,'Won']];
/* the columns as the owner set them (CRM › Configuration › Stages): [key, chance to win, name]. An own column has a key that starts with c_ */
const pipeCols=()=>{const l=state?.settings?.stages;return Array.isArray(l)&&l.length?l.map(x=>[x.k,x.pct,x.name]):PIPE_BASE;};
const pipeName=k=>pipeCols().find(p=>p[0]===k)?.[2]||k;
const pipeAt=k=>pipeCols().findIndex(p=>p[0]===k);
const PIPE_COL={Initial:'New',Ongoing:'Qualified',Request:'Qualified',Quotation:'Proposition',Sent:'Proposition',Won:'Won'};
/* the column of a stage; '' when an own column was deleted */
const pipeCol=st=>PIPE_COL[st]||(PRIV.ownStage(st)&&pipeAt(st)>=0?st:'');
const pipePct=k=>pipeCols().find(p=>p[0]===k)?.[1]||0;
const pipeStage=(t,col,real)=>PRIV.ownStage(col)?col:t==='leads'?{New:'Initial',Qualified:'Ongoing',Proposition:'Quotation'}[col]:{New:'Initial',Qualified:'Request',Proposition:real==='Sent'?'Sent':'Quotation'}[col];
const pipeAed=v=>nfmt(v||0,0)+' AED', pipeMonth=m=>m?new Date(m+'-15').toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'No month yet';
/* questions about one card: the owner asks, the salesman answers */
const pipeAsks=id=>(state.crmMsgs||[]).filter(m=>{if(!m.ref||id&&m.ref[1]!==id)return false;const r=crmRow(...m.ref);return !!r&&!r.masked;});
const pipeWaiting=()=>pipeAsks().filter(m=>!m.answer&&(crmBoss()||m.to===meKey()));
/* a small steady number per record, so two cards with the same value always keep their order */
const pipeSeed=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return h/4294967296/1000;};
const pipeOpen=(t,id)=>{_odTab='';document.querySelectorAll('.modal-back').forEach(b=>closeModal(b));Mobile.closeMore();
  t==='leads'?App.show(App.route==='leads'?'leads':'pipeline','leadView',id):App.show('sales','salesView',id);App.render();scrollTo(0,0);};

const saleWonAt=o=>[...(o.talks||[])].reverse().find(t=>t.kind==='accepted')?.at||o.date||o.at||'';
/* one record as a card; null when it is not ours to see */
function pipeRow(t,r){
  if(!r||r.masked)return null;
  const b=PRIV.board(t,r), put=Pipe.local.get(r.id), lead=t==='leads', c=get(state,'partners',r.partnerId), l=!lead&&r.siteId?get(state,'locations',r.siteId):null, v=lead?r.value||0:salesTotal(r);
  const won=lead?r.stage==='Won':['Confirmed','Partially delivered','Delivered'].includes(r.status), home=lead?r:c||{}, holds=lead?[r.hold]:[l?.hold,c?.hold], at=put?.st||b.stage||(won?'Won':''), stage=pipeCol(at)?at:b.real||at;
  return {t,id:r.id,r,c,stage,col:pipeCol(stage),real:b.real,n:won?-(Date.parse(lead?r.closedAt:saleWonAt(r))||0):put?.n??b.n??-v-pipeSeed(r.id),value:v,won,off:holds.some(h=>h?.state==='Cancelled'),
    cust:lead?r.company:c?.name||'—',name:lead?oppName(r):l?.name?l.name+' · '+r.no:r.no,tags:(lead?r.interests:c?.interests)||[],month:put?.m??(lead?r.expMonth||'':r.expMonth||String(r.due||'').slice(0,7)),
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
    else if(x.won&&String(saleWonAt(o)).slice(0,7)===M)out.push({...x,month:M});}
  return out;
}
/* how urgent the planned activity is: late (red), today (orange), later (green), none (grey) */
const actState=next=>!next?'none':next<todayISO()?'late':next===todayISO()?'today':'next';
const ACT_WORD={late:'Overdue',today:'Today',next:'Planned',none:'No activity'};
const PIPE_FILTERS=[['','All opportunities'],['late','Late activities'],['today','Activities today'],['none','No activity planned'],['High','★★★ only'],['ask','With a question'],['lost','Lost']];

/* whose cards: one salesperson, the office (-) or a whole team (t:id) */
const pipeWho=k=>{const w=Pipe.who;return !w||(w.startsWith('t:')?teamHas(w.slice(2),k):k===(w==='-'?'':w));};
const Pipe={who:'',flt:'',find:'',view:'board',local:new Map(),q:Promise.resolve(),drag:null,pos:{},adding:'',
  set(k,v){this[k]=v;if(k==='view')crmStore.set('pipe-view2',v);App.render();},
  search(v){this.find=v;this.draw();},
  rows(){const w=this.find.trim().toLowerCase();return crmPipeRows().filter(x=>pipeWho(x.owner)&&
    (!this.flt||(this.flt==='High'?x.level==='High':this.flt==='ask'?x.q.some(m=>!m.answer):!x.won&&actState(x.next)===this.flt))&&
    (!w||[x.name,x.cust,x.r.no,x.tags.join(' '),ownerLabel(x.owner),x.r.contact,x.r.phone,x.r.email].join(' ').toLowerCase().includes(w)));},
  /* the last deal that was won is on top of Won */
  /* the forecast board hangs the cards by the month they should close; a column is then m:2027-01, m: for no month yet, m:late for the months that passed */
  months(){return App.route==='crmrep'||this.view==='forecast';},
  here(){return App.route==='pipeline'||App.route==='crmrep'&&Rep.tab==='forecast';},
  lane(k,all=this.rows()){if(k.startsWith('m:'))return all.filter(x=>!x.won&&monthCol(x.month)===k).sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name));return all.filter(x=>x.col===k).sort((a,b)=>a.n-b.n);},
  /* redraw the board only: every column stays where it was scrolled to, and the card being written stays open */
  /* the whole screen is drawn again while a card is being written: the card stays as it is */
  hold(){const c=$('#pk .od-qc');this.card=c&&this.adding===c.dataset.v?c:null;},
  draw(){const box=$('#pk');if(!box||this.drag)return;App.sig='';this.keep();const open=box.querySelector('.od-qc'), act=open?.contains(document.activeElement)?document.activeElement:null;
    box.innerHTML=pipeHtml();this.fit();const now=box.querySelector('.od-qc');if(open&&now&&open.dataset.v===now.dataset.v){now.replaceWith(open);act?.focus();}this.count();},
  /* the sums run from the number that was on the screen to the new one, and the coloured bar follows */
  shown:null,
  count(){const was=this.shown, lanes=[...document.querySelectorAll('.pk-board .pk-lane')], now={}, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;cancelAnimationFrame(this.cf);const run=[];
    for(const l of lanes){const b=l.querySelector('.pk-sum b'), k=l.dataset.v, sum=+b.dataset.sum, bars=[...l.querySelectorAll('.od-bar i')], part=bars.map(i=>i.style.flexGrow);now[k]={sum,at:sum,part};const o=was?.[k];if(!o||calm)continue;
      if(o.part.join()!==part.join()&&o.part.length===part.length){bars.forEach((i,n)=>{i.style.transition='none';i.style.flexGrow=o.part[n];});bars[0]?.offsetWidth;bars.forEach((i,n)=>{i.style.transition='';i.style.flexGrow=part[n];});}
      if(o.at!==sum)run.push([b,o.at,sum,now[k]]);}
    this.shown=lanes.length?now:null;if(!run.length)return;
    const t0=performance.now(), step=t=>{const p=Math.min(1,Math.max(0,(t-t0)/900)), e=1-(1-p)**3;for(const [b,from,to,z] of run){z.at=p<1?from+(to-from)*e:to;b.textContent=nfmt(Math.round(z.at),0);}if(p<1)this.cf=requestAnimationFrame(step);};
    for(const [b,from] of run)b.textContent=nfmt(Math.round(from),0);this.cf=requestAnimationFrame(step);},
  keep(){const b=$('.pk-board');if(b)this.pos={x:b.scrollLeft,y:Object.fromEntries([...b.querySelectorAll('.pk-lane')].map(l=>[l.dataset.v,l.querySelector('.pk-list').scrollTop]))};},
  fit(){const b=$('.pk-board');if(!b)return;b.scrollLeft=this.pos.x||0;for(const l of b.querySelectorAll('.pk-lane'))l.querySelector('.pk-list').scrollTop=this.pos.y?.[l.dataset.v]||0;},
  /* after every screen draw */
  after(){if(this.here()&&!App.record&&!App.editing){this.fit();const c=$('#pk .od-qc');if(this.card&&c&&c!==this.card&&c.dataset.v===this.card.dataset.v)c.replaceWith(this.card);this.card=null;if(crmBoss())crmStore.set('ans-seen',now());this.count();}else{this.shown=null;if(!this.here())this.adding='';}},

  /* put a card in a column, at place n (no n = on top). Shown at once, saved behind it. */
  async put(t,id,col,n){
    const x=pipeRow(t,crmRow(t,id));if(!x)return;if(col.startsWith('m:'))return this.month(x,col.slice(2));
    if(x.won)return col==='Won'?this.draw():this.unwin(x,col,n);
    if(!x.real)return;if(col==='Won')return this.win(x);
    const st=col===x.col?x.stage:pipeStage(t,col,x.real);
    if(n===undefined){if(col===x.col)return this.draw();const first=this.lane(col,crmPipeRows()).find(y=>y.id!==id);n=first?first.n-1:x.n;}
    const mark={st,n};this.local.set(id,mark);this.draw();this.flash(id);
    const job=this.q.then(()=>crmAct({op:'pipe',table:t,id,to:st,n}));this.q=job.catch(()=>{});
    try{await job;}catch(e){toast(e.message,'bad');}
    if(this.local.get(id)===mark)this.local.delete(id);
    this.draw();this.flash(id,false);
  },
  /* another month of the expected closing */
  async month(x,m){
    if(m==='late'||m===x.month)return this.draw();
    if(!m&&x.t==='sales'&&x.r.due){this.draw();return toast('This quotation has a promised delivery date, so it stays in '+pipeMonth(x.r.due.slice(0,7))+' or a month you choose.','warn');}
    const mark={...this.local.get(x.id),m};this.local.set(x.id,mark);this.draw();this.flash(x.id);
    const job=this.q.then(()=>commit(s=>{const r=(s[x.t]||[]).find(r=>r.id===x.id);need(r,'This record no longer exists.');if(m)r.expMonth=m;else delete r.expMonth;}));this.q=job.catch(()=>{});
    try{await job;}catch(e){toast(e.message,'bad');}
    if(this.local.get(x.id)===mark)this.local.delete(x.id);this.draw();this.flash(x.id,false);},
  /* the face on a card: give the card to another salesperson */
  assign(b,t,id){
    const was=$('.pk-men');this.unmenu?.();if(was?._for===b)return;const x=pipeRow(t,crmRow(t,id)), m=document.createElement('div');if(!x)return;m.className='pk-men';m._for=b;
    m.innerHTML='<h6>Salesperson</h6>'+[...salesmen().map(PRIV.lc),''].map(k=>`<button type="button" data-ok data-k="${esc(k)}" class="${k===x.owner?'on':''}">${crmFace(k)}${crmWho(k)}</button>`).join('');
    document.body.append(m);const r=b.getBoundingClientRect(), up=r.bottom+m.offsetHeight+10>innerHeight;m.style.left=Math.max(8,Math.min(r.right-m.offsetWidth,innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,up?r.top-m.offsetHeight-5:r.bottom+5)+'px';
    const away=e=>{if(e.type==='keydown'?e.key==='Escape':e.type==='scroll'||!m.contains(e.target)&&!b.contains(e.target))this.unmenu();};
    this.unmenu=()=>{m.remove();this.unmenu=null;for(const [e,c] of [['pointerdown',true],['keydown',true],['scroll',true]])document.removeEventListener(e,away,c);};for(const e of ['pointerdown','keydown','scroll'])document.addEventListener(e,away,true);
    m.onclick=async e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k===undefined)return;this.unmenu();if(k===x.owner)return;
      try{await commit(s=>{const r=(s[tableOf(t)]||[]).find(r=>r.id===id);need(r,'This record no longer exists.');if(k){r.owner=k;if(t==='leads')r.ownedAt=now();r.salesperson=ownerLabel(k);}else{delete r.owner;delete r.ownedAt;delete r.salesperson;}});
        this.draw();toast(x.name+' is now with '+(ownerLabel(k)||'the office')+'.','ok');}catch(e){toast(e.message,'bad');}};
    m.querySelector('button').focus({preventScroll:true});},
  async win(x){
    if(x.t==='sales'&&!x.r.lines.length){this.draw();return toast('Add the products to the quotation first.','warn');}
    // the card is in Won at once; when it cannot be saved it goes back
    const mark={st:'Won',n:-Date.now()}, ask=x.t==='sales'&&saleBare(x.r).length;if(!ask)this.local.set(x.id,mark);this.draw();
    try{await(x.t==='leads'?Opp.won(x.id):salesStatus(x.id,'Confirmed'));}finally{if(this.local.get(x.id)===mark)this.local.delete(x.id);this.draw();}},
  /* out of Won again. An order that was confirmed becomes a quotation: not after a delivery or an invoice */
  async unwin(x,col,n){
    const o=x.t==='sales'?x.r:get(state,'sales',x.r.salesId), sold=o&&SALES_OPEN.includes(o.status)&&o.status!=='Draft'||o?.status==='Delivered';this.draw();
    const stop=o=>{need(o.status==='Confirmed'&&o.lines.every(l=>!(l.delivered>0)),o.no+' is already delivered (or a part of it), so this deal stays in Won.');need(!(o.invoices||[]).some(i=>i.status==='Posted'),o.no+' has a confirmed invoice, so this deal stays in Won.');
      need(!state.trips.some(t=>t.salesId===o.id&&t.status==='On the way'),'A truck is on the way with '+o.no+', so this deal stays in Won.');};
    if(sold)try{stop(o);}catch(e){return toast(e.message,'warn');}
    const st=pipeStage(x.t,col,'Quotation'), first=this.lane(col,crmPipeRows()).find(y=>y.id!==x.id), at=n??(first?first.n-1:0);
    const work=async()=>{const mark={st,n:at};this.local.set(x.id,mark);this.draw();
      try{await commit(s=>{
        if(sold){const r=get(s,'sales',o.id);need(r,'This order no longer exists.');stop(r);
          r.status='Draft';r.stage='Quotation';delete r.bareOk;r.talks=[...(r.talks||[]),{kind:'reopened',at:now(),by:whoami()}];
          if(r.invoices){r.invoices=r.invoices.filter(i=>i.status!=='Draft');if(!r.invoices.length)delete r.invoices;}
          for(const t of s.trips)if(t.salesId===o.id&&t.status==='Next')t.status='Cancelled';
          for(const t of s.transfers)if(t.salesId===o.id&&['Draft','Ready'].includes(t.status))t.status='Cancelled';
          // what the confirmation made and nobody started yet
          s.orders=s.orders.filter(p=>!(p.salesId===o.id&&p.status==='Draft'&&!p.received));s.purchases=s.purchases.filter(p=>!(p.salesId===o.id&&!p.salesIds?.length&&p.status==='Draft'&&p.lines.every(l=>!l.received)));
          if(x.t==='sales')r.pipe={from:'Quotation',...(st!=='Quotation'?{st}:{}),n:at,at:now(),by:meKey()};}
        if(x.t==='leads'){const l=s.leads.find(l=>l.id===x.id);need(l&&l.stage==='Won','This opportunity is no longer in Won.');const from=st==='Initial'?'Initial':'Ongoing';
          l.stage=from;delete l.closedAt;delete l.lost;leadMove(l,st);l.pipe={from,...(st!==from?{st}:{}),n:at,at:now(),by:meKey()};l.log=[...(l.log||[]),{at:now(),by:whoami(),text:'Opened again: from Won to '+pipeName(col),stage:from}].slice(-500);}
      });}catch(e){this.local.delete(x.id);this.draw();throw e;}
      this.local.delete(x.id);App.render();this.flash(x.id);};
    if(!sold)return work().catch(e=>{this.draw();toast(e.message,'bad');});
    formModal('Move back to '+pipeName(col),note(o.no+' is a confirmed sales order. It becomes a quotation again, and its planned trips are cancelled.'),async()=>{await work();return o.no+' is a quotation again.';},{text:'Move back',page:false});},
  flash(id,go=true){const e=this.el(id);if(!e)return;e.classList.add('is-new');if(go)e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
    clearTimeout(this.ft);this.ft=setTimeout(()=>document.querySelectorAll('.pk.is-new').forEach(k=>k.classList.remove('is-new')),2200);},
  el:id=>[...document.querySelectorAll('#pk [data-id]')].find(e=>e.dataset.id===id),
  nextAsk(){const m=pipeWaiting()[0];if(m)pipeOpen(...m.ref);},

  /* ---- the small card that writes a new opportunity ---- */
  add(col=this.here()&&this.months()?'m:'+thisMonth():'New'){
    if(col.startsWith('m:')){this.adding=col;this.flt==='lost'?this.set('flt',''):this.draw();const f=$('.od-qc');f?.closest('.pk-lane').scrollIntoView({block:'nearest',inline:'center'});return f?.elements.company.focus();}
    if(App.route!=='pipeline'||App.record){this.view='board';this.adding=col;App.route='pipeline';App.record=null;location.hash='#/pipeline';App.render();}
    else{this.adding=col;if(this.view!=='board'||this.flt==='lost'){this.view='board';this.flt='';App.render();}else this.draw();}
    const f=$('.od-qc');f?.closest('.pk-lane').scrollIntoView({block:'nearest',inline:'center'});f?.elements.company.focus();},
  stop(){this.adding='';this.draw();},
  async save(f,open){
    if(f.dataset.busy)return;clearFieldErrors(f);if(!valOf(f,'company')){showFieldError(f.elements.company,'Choose the customer.');f.elements.company.focus();return toast('Missing required fields','bad');}f.dataset.busy='1';
    try{const id=await Opp.create({company:valOf(f,'company'),title:valOf(f,'title'),email:valOf(f,'email').toLowerCase(),phone:valOf(f,'phone'),contact:valOf(f,'contact'),contactPartnerId:(()=>{const w=f.querySelector('[data-cb]')?._person;return w&&w.name===valOf(f,'contact')?w.id:'';})(),value:valOf(f,'value'),priority:f.dataset.level||'',owner:salesmen().map(PRIV.lc).includes(this.who)?this.who:''},f.dataset.v);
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
  return `<button type="button" class="od-act is-${s}" title="${esc(tip)}" aria-label="${esc(tip)}" onclick="event.stopPropagation();Act.plan('${t}',${escapeArg(id)})">${CLOCK}</button>`;};
function pipeCard(x,stage=false){
  return `<article class="pk${x.won?' is-won':''}" data-drag data-val="${x.value}" aria-label="${esc(x.name+', '+x.cust)}" ${pipeClick(x)}>
    <i class="pk-grip" aria-hidden="true"></i><b>${esc(x.name)}</b>${x.value?`<strong>${esc(pipeAed(x.value))}</strong>`:''}<span class="pk-sub">${faceTile(x.cust,(x.t==='leads'?get(state,'partners',x.r.partnerId):x.c)?.image)}<span>${esc(x.cust)}</span></span>
    ${stage||x.tags.length||x.hold||x.q.length?`<div class="pk-tags">${stage?`<span class="od-st is-${x.col.toLowerCase()}">${esc(pipeName(x.col))}</span>`:''}${x.tags.slice(0,3).map(tagPill).join('')}${x.hold?`<span class="o-tag">${esc(x.hold.state)}</span>`:''}${pipeAskTag(x)}</div>`:''}
    <footer>${oppStars(x.level)}${x.won?'':actButton(x.t,x.id,x.next,x.what)}${isSalesman()||!teamOf(x.owner)?'':`<span class="pk-tm">${esc(teamOf(x.owner).name)}</span>`}${crmBoss()&&!x.won&&salesmen().length?`<button type="button" class="pk-who" title="${crmWho(x.owner)} · give it to somebody else" aria-label="Salesperson: ${crmWho(x.owner)}. Change" onclick="event.stopPropagation();Pipe.assign(this,'${x.t}',${escapeArg(x.id)})">${crmFace(x.owner)}</button>`:crmFace(x.owner)}</footer></article>`;
}
const pipeQuick=col=>`<form class="od-qc" data-v="${col}" autocomplete="off" onsubmit="event.preventDefault();Pipe.save(this)" onkeydown="if(event.key==='Escape')Pipe.stop()">
  <label>Customer${coBox('company','Customer',{extra:'onchange="Pipe.fill(this.form)"',placeholder:'e.g. Skyline Contracting'})}</label><input type="hidden" name="contact">
  <label>Opportunity's name<input class="inp" name="title" maxlength="120" placeholder="e.g. Safety nets for Tower B"></label>
  <label>Email<input class="inp" name="email" type="text" inputmode="email" maxlength="120" placeholder="e.g. name@company.com"></label>
  <label>Phone<input class="inp" name="phone" inputmode="tel" maxlength="40" placeholder="e.g. 50 123 4567"></label>
  <div class="od-qv"><label>Expected revenue (AED)<input class="inp" name="value" type="number" min="0" step="1" placeholder="0"></label>${oppStars('','Pipe.star(this)')}</div>
  <div class="od-qb"><button type="submit" class="btn btn-sm btn-primary">Add</button><button type="button" class="btn btn-sm" onclick="Pipe.save(this.form,true)">Edit</button><button type="button" class="od-x" aria-label="Discard" title="Discard" onclick="Pipe.stop()">${ic('trash')}</button></div></form>`;
function pipeBoard(all){
  return `<div class="pk-board">${pipeCols().map(([k,p,nm])=>{const list=Pipe.lane(k,all), sum=list.reduce((n,x)=>n+x.value,0), part=s=>list.filter(x=>actState(x.next)===s).length;
    const bar=k==='Won'?`<i class="is-won" style="flex-grow:${list.length?1:0}"></i>`:['next','today','late','none'].map(s=>`<i class="is-${s}" style="flex-grow:${part(s)}" title="${part(s)} ${ACT_WORD[s]}"></i>`).join('');
    return `<section class="pk-lane${k==='Won'?' is-won':''}" data-v="${k}"><header><b>${esc(nm)}</b><span class="pk-n">${list.length}</span>${k==='Won'?'':`<button type="button" class="pk-add" aria-label="New opportunity in ${esc(nm)}" title="New opportunity" onclick="Pipe.add('${k}')">+</button>`}</header>
      <div class="pk-sum"><span class="od-bar">${bar}</span><b data-sum="${Math.round(sum)}" title="${p}% chance to win">${esc(nfmt(sum,0))}</b></div><div class="pk-list">${Pipe.adding===k?pipeQuick(k):''}${list.slice(0,300).map(x=>pipeCard(x)).join('')}</div></section>`;}).join('')}</div>`;
}
function pipeList(all){
  const rows=pipeCols().flatMap(p=>Pipe.lane(p[0],all));
  return `<div class="pk-scroll"><table class="pk-table"><thead><tr><th>Opportunity</th><th>Customer</th><th>Salesperson</th><th>Activity</th><th class="num">Expected revenue</th><th>Stage</th></tr></thead><tbody>${rows.map(x=>`<tr ${pipeClick(x)}>
    <td><b>${esc(x.name)}</b></td><td>${esc(x.cust)}</td><td>${crmWho(x.owner)}</td><td>${x.won?'':crmNextTag(x.next)+(x.what?`<small>${esc(x.what)}</small>`:'')}${pipeAskTag(x)}</td><td class="num">${esc(pipeAed(x.value))}</td><td><span class="od-st is-${x.col.toLowerCase()}">${esc(pipeName(x.col))}</span></td></tr>`).join('')||'<tr><td colspan="6"><div class="ld-empty">Nothing here.</div></td></tr>'}</tbody></table></div>`;
}
function pipeLost(){
  const w=Pipe.find.trim().toLowerCase(), rows=seen(state.leads).filter(l=>l.stage==='Lost'&&pipeWho(PRIV.lc(l.owner))&&(!w||(oppName(l)+' '+l.company).toLowerCase().includes(w))).sort((a,b)=>String(b.closedAt||'').localeCompare(String(a.closedAt||'')));
  return `<div class="pk-scroll"><table class="pk-table"><thead><tr><th>Opportunity</th><th>Customer</th><th>Lost because</th><th class="num">Expected revenue</th><th>Salesperson</th></tr></thead><tbody>${rows.map(l=>`<tr tabindex="0" onclick="pipeOpen('leads',${escapeArg(l.id)})" onkeydown="if(event.key==='Enter')this.click()">
    <td><b>${esc(oppName(l))}</b></td><td>${esc(l.company)}</td><td>${esc(l.lost?.reason||'')}${l.lost?.note?`<small>${esc(l.lost.note)}</small>`:''}</td><td class="num">${esc(pipeAed(l.value))}</td><td>${crmWho(l.owner)}</td></tr>`).join('')||'<tr><td colspan="5"><div class="ld-empty">No lost opportunities.</div></td></tr>'}</tbody></table></div>`;
}
/* the months of the forecast: none, the ones that passed (only when something is there), this month and the next ones */
const monthCol=m=>!m?'m:':m<thisMonth()?'m:late':'m:'+m;
function monthBoard(all){
  const open=all.filter(x=>!x.won), now=thisMonth(), far=open.map(x=>x.month).sort().pop()||now, cols=[...(open.some(x=>!x.month)||Pipe.adding==='m:'?['m:']:[]),...(open.some(x=>monthCol(x.month)==='m:late')?['m:late']:[])];
  for(let m=now,i=0;i<4||m<=far&&i<24;i++,m=Goal.step(m,1))cols.push('m:'+m);
  return `<div class="pk-board is-months">${cols.map(k=>{const list=Pipe.lane(k,open), sum=list.reduce((n,x)=>n+x.value,0), likely=list.reduce((n,x)=>n+pipeLikely(x),0), m=k.slice(2), nm=!m?'None':m==='late'?'Earlier months':pipeMonth(m), part=s=>list.filter(x=>actState(x.next)===s).length;
    return `<section class="pk-lane" data-v="${k}"><header><b>${esc(nm)}</b><span class="pk-n">${list.length||''}</span>${m==='late'?'':`<button type="button" class="pk-add" aria-label="New opportunity in ${esc(nm)}" title="New opportunity" onclick="Pipe.add('${k}')">+</button>`}</header>
      <div class="pk-sum"><span class="od-bar">${['next','today','late','none'].map(s=>`<i class="is-${s}" style="flex-grow:${part(s)}" title="${part(s)} ${ACT_WORD[s]}"></i>`).join('')}</span><b data-sum="${Math.round(sum)}" title="Expected revenue">${esc(nfmt(sum,0))}</b></div>${sum?`<div class="pk-lk">Likely ${esc(pipeAed(likely))}</div>`:''}<div class="pk-list">${Pipe.adding===k?pipeQuick(k):''}${list.slice(0,300).map(x=>pipeCard(x,true)).join('')}</div></section>`;}).join('')}</div>`;
}
/* the expected revenue times the chance to win */
const pipeLikely=x=>x.value*(x.t==='leads'?oppPct(x.r,x.col):pipePct(x.col))/100;
function pipeForecast(all){
  const sum=(r,f=x=>x.value)=>r.reduce((n,x)=>n+f(x),0), open=all.filter(x=>!x.won), won=all.filter(x=>x.won);
  return `<div class="pk-tot"><span><b>${open.length} open</b> ${esc(pipeAed(sum(open)))}</span><span title="Expected revenue × chance"><b>Forecast</b> ${esc(pipeAed(sum(open,pipeLikely)))}</span><span class="ok"><b>${won.length} won this month</b> ${esc(pipeAed(sum(won)))}</span></div>`+
    monthBoard(all)+(App.route==='crmrep'?'':crmQuotePanel(isSalesman()?meKey():/^(-$|t:)/.test(Pipe.who)?'':Pipe.who));
}
function pipeHtml(){
  const all=Pipe.rows(), wait=pipeWaiting();
  return (wait.length?`<button type="button" data-ok class="pk-ban" onclick="Pipe.nextAsk()"><span>${crmBoss()?`${crmN(wait.length,'question waits','questions wait')} for the answer of the salesman`:`You have ${crmN(wait.length,'question')} to answer`}</span><b>${crmBoss()?'Show':'Answer'} →</b></button>`:'')+
    (Pipe.flt==='lost'&&App.route!=='crmrep'?pipeLost():Pipe.months()?pipeForecast(all):Pipe.view==='list'?pipeList(all):pipeBoard(all));
}
const PIPE_VIEWS=[['board','Kanban','M4 4h5v16H4zM10.5 4h5v10h-5zM17 4h3v13h-3z'],['list','List','M4 6h16M4 12h16M4 18h16'],['forecast','Forecast','M5 20V11M12 20V4M19 20v-6']];
/* All Teams: a whole team or one salesperson, each with what is open now, the way Odoo has it beside New */
function pipeTeams(){
  if(isSalesman())return '';const open=crmPipeRows().filter(x=>!x.won), w=Pipe.who, team=w.startsWith('t:')&&crmTeams().find(t=>t.id===w.slice(2)), known=new Set(crmTeams().flatMap(t=>t.people)), alone=salesmen().map(PRIV.lc).filter(k=>!known.has(k));
  const row=(v,l,rows,cls='')=>`<button type="button" data-ok class="${cls}${w===v?' on':''}" aria-pressed="${w===v}" onclick="this.closest('details').open=false;Pipe.set('who',${escapeArg(v)})"><span>${l}</span><small><b>${rows.length}</b>${esc(nfmt(rows.reduce((n,x)=>n+x.value,0),0))} AED</small></button>`, man=k=>row(k,crmFace(k)+crmWho(k),open.filter(x=>x.owner===k),'is-man');
  return `<details class="cb-m pk-teams"><summary${w?' class="on"':''}>${!w?'All Teams':team?esc(team.name):(w==='-'?crmFace(''):crmFace(w))+(w==='-'?'Office':crmWho(w))}<i aria-hidden="true"></i></summary><div class="cb-d">${row('','All Teams',open,'is-tm')}${crmTeams().map(t=>row('t:'+t.id,esc(t.name),open.filter(x=>t.people.includes(x.owner)),'is-tm')+t.people.map(man).join('')).join('')}${alone.map(man).join('')}${row('-',crmFace('')+'Office',open.filter(x=>!x.owner),'is-man')}${isOwner()?`<hr><button type="button" data-ok onclick="Cfg.open('teams')"><span>Manage Teams</span></button>`:''}</div></details>`;
}
function crmPipelinePage(fc=false){
  if(!fc)Pipe.view=crmStore.get('pipe-view2','board');Pipe.keep();Pipe.hold();
  const opt=(v,l,on)=>`<option value="${esc(v)}"${on?' selected':''}>${l}</option>`;
  return head('CRM',fc?'Forecast':TITLES.pipeline,button('New','Pipe.add()','btn-primary','plus'))+`<div class="pk-bar">${pipeTeams()}
    <label class="od-find">${ic('search')}<input class="inp" type="search" aria-label="Search the pipeline" placeholder="Search…" value="${esc(Pipe.find)}" oninput="Pipe.search(this.value)"></label>
    <select class="sel" aria-label="Filter" onchange="Pipe.set('flt',this.value)">${PIPE_FILTERS.filter(f=>!fc||f[0]!=='lost').map(([v,l])=>opt(v,l,v===Pipe.flt)).join('')}</select>
    ${fc?'':`<div class="od-views" role="group" aria-label="View">${PIPE_VIEWS.map(([k,l,d])=>`<button type="button" data-ok class="${Pipe.view===k?'on':''}" aria-pressed="${Pipe.view===k}" aria-label="${l}" title="${l}" onclick="Pipe.set('view','${k}')"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></button>`).join('')}</div>`}</div>
    <div id="pk">${pipeHtml()}</div>`;
}

/* ---- a deal is won ---- our own little party: a crane lowers the good news. It goes away by itself or with a click; no sound.
   It shows at the moment of the drop or the click (early), while the deal is still being saved; when it cannot be saved it goes away again. */
const Win={
  words(x){
    const M=todayISO().slice(0,7), all=crmPipeRows().filter(y=>y.won&&y.owner===x.owner&&y.id!==x.id), n=all.length+1, days=x.r.at?crmDays(todayISO(),x.r.at):null;
    if(n>1&&x.value&&all.every(y=>y.value<x.value))return 'The biggest deal of the month!';
    if(days===0)return 'Won on the same day. That was fast!';if(days>0&&days<=10)return 'Won in '+crmN(days,'day')+'. That was fast!';
    return n>1?'Deal number '+n+' this month. Keep going!':'The first deal of the month. Great start!';},
  /* shown first, then saved */
  async first(t,id,save){
    const on=this.show(t,id,true);let ok=false;
    try{const r=await save();ok=r!==false;return r;}finally{if(on&&!ok)this.off(true);}},
  show(t,id,early){
    const own=t==='sales'&&saleLead(crmRow(t,id));if(own&&(early||own.stage==='Won')){t='leads';id=own.id;}const r=crmRow(t,id), x=r&&pipeRow(t,r);if(!x||!early&&!x.won)return false;this.off(true);const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, b=document.createElement('div');b.className='wp';b.setAttribute('role','status');
    b.innerHTML=`${calm?'':Array.from({length:34},(_,i)=>{const a=i/34*6.283+(i%3)*.2, d=170+(i*67)%210;return `<i style="--f:${['#f2b632','#1f9d58','#c8322f','#2a6fd0','#8a3ab9'][i%5]};--x:${Math.round(Math.cos(a)*d*1.5)}px;--y:${Math.round(Math.sin(a)*d+90)}px;--r:${(i*97)%720}deg"></i>`;}).join('')}<div class="wp-swing"><span class="wp-rope"></span>
      <svg class="wp-hook" viewBox="0 0 54 64" aria-hidden="true"><rect x="15" y="2" width="24" height="24" rx="6" fill="#f2b632"/><circle cx="27" cy="14" r="5" fill="#fff"/><path d="M27 26v11M27 37a9 9 0 1 0 9 9" fill="none" stroke="#6b7280" stroke-width="5" stroke-linecap="round"/></svg>
      <div class="wp-card"><svg class="wp-star" viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="35" fill="#1f9d58"/><circle cx="37" cy="37" r="29" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 5"/><path d="M22 38l10.500 10.500L53 27" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <h2>Deal won!</h2><b>${esc(x.cust)}</b>${x.value?`<strong>${esc(pipeAed(x.value))}</strong>`:''}<p>${esc(this.words(x))}</p></div></div>`;
    document.body.append(b);// a click anywhere takes it away and still does its own work
    this.key=e=>{if(e.type!=='keydown'||e.key==='Escape')this.off();};for(const k of ['keydown','pointerdown'])document.addEventListener(k,this.key,true);
    const s=b.querySelector('strong');if(s&&!calm){const t0=performance.now()+200, step=now=>{const p=Math.min(1,Math.max(0,(now-t0)/500));s.textContent=pipeAed(Math.round(x.value*(1-(1-p)**3)));if(p<1&&b.isConnected)requestAnimationFrame(step);};s.textContent=pipeAed(0);requestAnimationFrame(step);}
    this.box=b;this.timer=setTimeout(()=>this.off(),3600);return true;},
  off(now){const b=this.box;if(!b)return;this.box=null;clearTimeout(this.timer);for(const k of ['keydown','pointerdown'])document.removeEventListener(k,this.key,true);if(now)return b.remove();b.classList.add('is-off');setTimeout(()=>b.remove(),460);}
};

/* ---- taking and putting a card: one set of listeners for mouse, pen and finger ---- */
(()=>{
  let pend=null, frame=0, quiet=0;const HOLD=260;
  const stop=()=>{clearTimeout(pend?.timer);pend=null;};
  const begin=()=>{
    const {card,x,y}=pend, r=card.getBoundingClientRect(), ghost=card.cloneNode(true);stop();if(!card.isConnected)return;
    ghost.classList.add('pk-ghost');ghost.removeAttribute('data-id');ghost.style.width=r.width+'px';ghost.style.setProperty('--c',getComputedStyle(card).getPropertyValue('--c'));ghost.setAttribute('aria-hidden','true');document.body.append(ghost);
    const line=document.createElement('div');line.className='pk-line';line.style.setProperty('--h',r.height+'px');
    Pipe.drag={card,ghost,line,dx:x-r.left,dy:y-r.top,x,y,id:card.dataset.id,t:card.dataset.t,from:card.closest('.pk-lane').dataset.v,home:r};
    card.classList.add('is-src');card.after(line);Pipe.drag.before=card.nextElementSibling===line?line.nextElementSibling:null;document.body.classList.add('pk-on');navigator.vibrate?.(12);over();frame=requestAnimationFrame(tick);};
  /* the cards around make room softly */
  const soft=(d,list,before)=>{const all=[...new Set([d.line.parentNode,list])].filter(Boolean).flatMap(l=>[...l.querySelectorAll('.pk:not(.is-src)')]), was=all.map(c=>c.offsetTop);list.insertBefore(d.line,before);
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;all.forEach((c,i)=>{const y=was[i]-c.offsetTop;if(y&&Math.abs(y)<600)c.animate([{transform:`translateY(${y}px)`},{transform:'none'}],{duration:170,easing:'ease-out'});});};
  /* the gap whose middle is nearest to the middle of the card in the hand */
  const spot=(cards,top,mid,h)=>{let y=top+(cards[0]?.parentNode.querySelector('.pk,.pk-line')?.offsetTop||0), best=null, far=1/0;
    for(const c of [...cards,null]){const gap=Math.abs(mid-y-h/2);if(gap<far){far=gap;best=c;}if(c)y+=c.offsetHeight+8;}return best;};
  const over=()=>{const d=Pipe.drag;if(d.done)return;d.ghost.style.transform=`translate(${d.x-d.dx}px,${d.y-d.dy}px) rotate(2deg)`;
    const board=$('.pk-board');if(!board)return end(false);const b=board.getBoundingClientRect(), far=r=>Math.max(r.left-d.x,d.x-r.right,0);
    const lane=d.y<b.top-60||d.y>b.bottom+60?null:[...board.querySelectorAll('.pk-lane:not([data-v="m:late"])')].map(l=>[far(l.getBoundingClientRect()),l]).sort((p,q)=>p[0]-q[0])[0][1];
    if(lane!==d.lane){d.lane?.classList.remove('is-over');lane?.classList.add('is-over');d.lane=lane;}
    if(!lane){d.line.remove();d.before=null;return;}
    // places are measured without the running animation; a won card always lands on top of Won
    const list=lane.querySelector('.pk-list'), cards=[...list.querySelectorAll('.pk:not(.is-src)')], top=lane.getBoundingClientRect().top-list.scrollTop, mid=d.y-d.dy+d.ghost.offsetHeight/2;
    const next=lane.dataset.v.startsWith('m:')?cards.find(c=>+c.dataset.val<+d.card.dataset.val)||null:lane.dataset.v==='Won'?(d.from==='Won'?d.card.nextElementSibling===d.line?d.line.nextElementSibling:d.card.nextElementSibling:cards[0]||null):spot(cards,top,mid,d.ghost.offsetHeight);
    if(d.before!==next||d.line.parentNode!==list){d.before=next;soft(d,list,next);}};
  /* near an edge the column, the board or the page rolls by itself */
  const tick=()=>{const d=Pipe.drag;if(!d||d.done)return;frame=requestAnimationFrame(tick);const board=$('.pk-board'), list=d.lane?.querySelector('.pk-list');let moved=0;
    const pull=(p,a,z,w)=>p<a+w?-Math.min(1,(a+w-p)/w):p>z-w?Math.min(1,(p-z+w)/w):0;
    if(list){const r=list.getBoundingClientRect(), v=pull(d.y,r.top,r.bottom,52)*13, y=list.scrollTop;if(v){list.scrollTop+=v;moved+=Math.abs(list.scrollTop-y);}}
    if(board){const r=board.getBoundingClientRect(), v=pull(d.x,Math.max(0,r.left),Math.min(innerWidth,r.right),innerWidth<760?40:56)*(innerWidth<760?7:14), x=board.scrollLeft;if(v){board.scrollLeft+=v;moved+=Math.abs(board.scrollLeft-x);}}
    const v=d.y<70?-9:d.y>innerHeight-36?9:0;if(v){const y=scrollY;scrollBy({top:v,behavior:'instant'});moved+=Math.abs(scrollY-y);}
    if(moved)over();};
  /* let go: the card glides to its place, then it is saved */
  const end=ok=>{const d=Pipe.drag;if(!d||d.done)return;d.done=true;cancelAnimationFrame(frame);quiet=Date.now();const put=ok&&d.line.isConnected?d.line.getBoundingClientRect():d.home;d.lane?.classList.remove('is-over');document.body.classList.remove('pk-on');
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return drop(d,ok);const ms=ok&&d.lane?.dataset.v==='Won'&&d.from!=='Won'?80:210;d.ghost.classList.add('is-home');d.ghost.style.transitionDuration=ms+'ms';d.ghost.style.transform=`translate(${put.left}px,${put.top}px)`;setTimeout(()=>drop(d,ok),ms);};
  const drop=(d,ok)=>{
    if(Pipe.drag!==d)return;const lane=d.lane?.dataset.v, list=lane&&lane!=='Won'?[...d.lane.querySelectorAll('.pk:not(.is-src)')]:[], at=d.before?list.indexOf(d.before):list.length, old=[...d.card.parentNode?.querySelectorAll('.pk')||[]].indexOf(d.card);
    d.ghost.remove();d.line.remove();d.card.classList.remove('is-src');Pipe.drag=null;
    if(!ok||!lane||lane===d.from&&(at===old||lane==='Won'))return Pipe.draw();
    if(lane==='Won'||lane.startsWith('m:'))return Pipe.put(d.t,d.id,lane);
    const n=i=>list[i]?pipeRow(list[i].dataset.t,crmRow(list[i].dataset.t,list[i].dataset.id)).n:null, a=n(at-1), b=n(at);
    Pipe.put(d.t,d.id,lane,a!==null&&b!==null?(a+b)/2:b!==null?b-1:a!==null?a+1:pipeRow(d.t,crmRow(d.t,d.id)).n);};
  document.addEventListener('pointerdown',e=>{if(Pipe.drag||e.button||!e.isPrimary)return;const card=e.target.closest?.('#pk .pk[data-drag]');if(!card||e.target.closest('label,select,button,a'))return;
    const fast=e.pointerType==='mouse'||!!e.target.closest('.pk-grip');pend={card,x:e.clientX,y:e.clientY,p:e.pointerId,fast};if(!fast)pend.timer=setTimeout(()=>pend&&begin(),HOLD);});
  document.addEventListener('pointermove',e=>{const d=Pipe.drag;if(d){if(!d.done){d.x=e.clientX;d.y=e.clientY;over();}return;}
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
