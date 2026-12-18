/* Opportunities and quotations the way Odoo does them (Dec 2026).
   One page per record: buttons on the left, the stage on the right, the fields are typed on the page itself, and the messages, notes and
   activities are in the column beside it. An opportunity saves every field by itself; a quotation (quote.js) saves with Save, or by itself
   when you click a button or leave the page. Loaded before app.js; uses its helpers only when a screen is drawn. */
'use strict';
/* ================= Small pieces both pages use ================= */
const OPP_STARS=[['Low','Medium'],['Med','High'],['High','Very high']];   // one, two, three stars
const starCount=l=>({Low:1,Med:2,High:3})[l]||0;
const oppStars=(level,act='')=>`<span class="od-stars" role="${act?'group':'img'}" aria-label="Priority: ${starCount(level)} of 3">${OPP_STARS.map(([k,t],i)=>{const on=i<starCount(level)?' on':'';
  return act?`<button type="button" class="od-star${on}" data-l="${k}" title="${t}" aria-label="${t}" onclick="${act}">★</button>`:`<i class="od-star${on}">★</i>`;}).join('')}</span>`;
const oppName=l=>l.title||l.company+'\'s opportunity';
const oppCustomer=name=>{const n=String(name||'').trim().toLowerCase();return n?seen(roleRows(state,'customers')).find(c=>c.active!==false&&!c.partial&&c.name.trim().toLowerCase()===n)||null:null;};
/* the chance to win: the one typed on the page counts while the opportunity stays in that column, else the one of the column */
const oppPct=(l,col)=>l.prob&&l.prob.col===col&&Number.isFinite(l.prob.v)?l.prob.v:pipePct(col);
const oppCustList=()=>`<datalist id="od-cust">${seen(roleRows(state,'customers')).filter(c=>c.active!==false&&!c.partial).map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist>`;
const oppSales=l=>seen(state.sales).filter(o=>o.leadId===l.id||l.salesId===o.id).sort(dateSort);
const saleLead=o=>{const l=o&&(o.leadId&&crmRow('leads',o.leadId)||(state.leads||[]).find(x=>x.salesId===o.id));return l&&!l.masked?l:null;};
const mySalesName=()=>(state.employees||[]).find(e=>e.active!==false&&e.department==='Sales'&&(e.email===meKey()||e.name.toLowerCase()===meKey()))?.name||'';
/* a floating contact belongs to the salesman who works on it */
const takeRow=r=>{if(isSalesman()&&!mineRow(r)){r.owner=meKey();r.ownedAt=now();}};
/* a line of the page: label on the left, the box (or the plain text) on the right */
const odF=(label,html,cls='')=>html?`<div class="od-f ${cls}"><span class="od-l">${esc(label)}</span><div class="od-v">${html}</div></div>`:'';
const odIn=(label,name,value='',o={})=>`<input class="inp" name="${name}" aria-label="${esc(label)}" type="${o.type||'text'}" value="${esc(value??'')}" ${o.extra||''}>`;
const odSel=(label,name,rows,value='',empty)=>`<select class="sel" name="${name}" aria-label="${esc(label)}">${empty!==undefined?`<option value="">${esc(empty)}</option>`:''}${rows.map(([v,t])=>`<option value="${esc(v)}"${v===value?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
const odTabs=tabs=>{const t=tabs.filter(Boolean);return `<div class="od-tabs" role="tablist">${t.map(([k,l],i)=>`<button type="button" data-ok role="tab" class="od-tab${i?'':' on'}" data-p="${k}" aria-selected="${!i}" onclick="odTab(this)">${l}</button>`).join('')}</div>${t.map(([k,,html],i)=>`<div class="od-pane" data-p="${k}"${i?' hidden':''}>${html}</div>`).join('')}`;};
let _odTab='';
function odTab(b){const box=b.closest('.o-sheet,.cf,form'), k=b.dataset.p;_odTab=k;
  box.querySelectorAll('.od-tab').forEach(x=>{x.classList.toggle('on',x.dataset.p===k);x.setAttribute('aria-selected',x.dataset.p===k);});box.querySelectorAll('.od-pane').forEach(x=>{x.hidden=x.dataset.p!==k;});}
/* the stages, on the right of the buttons; with act they can be clicked */
const odSteps=(steps,cur,act)=>`<div class="o-statusbar od-steps">${steps.map(([k,l,t],i)=>{const at=steps.findIndex(s=>s[0]===cur), cls=i===at?'on':i<at?'done':'', in2=esc(l)+(t?` <small>${esc(t)}</small>`:'');
  return act&&i!==at?`<button type="button" class="${cls}" onclick="${act(k)}">${in2}</button>`:`<span class="${cls}">${in2}</span>`;}).join('')}</div>`;
/* 3m, 2h, 5d: how long a card stood in a stage */
const ageText=ms=>ms<0?'':ms<36e5?Math.max(1,Math.round(ms/6e4))+'m':ms<864e5?Math.round(ms/36e5)+'h':Math.round(ms/864e5)+'d';
/* the stages an opportunity went through: l.moves = [{st, at, by}], kept with every move since Dec 2026 */
const leadMove=(l,st)=>{l.moves=[...(l.moves||[]),{st,at:now(),by:meKey()}].slice(-60);};
function stageAges(l){
  const m=(l.moves||[]).map(x=>({c:pipeCol(x.st)||x.st,at:x.at})), out={}, start=l.at;
  if(!m.length){const col=pipeRow('leads',l)?.col;if(col&&col!=='Won')out[col]=Date.now()-Date.parse(l.pipe?.at||start);return out;}
  if(m[0].at>start)m.unshift({c:l.from0||'New',at:start});
  m.forEach((x,i)=>{const to=m[i+1]?.at||(leadOpen(l)?now():l.closedAt||now());if(x.c!=='Won'&&x.c!=='Lost')out[x.c]=(out[x.c]||0)+Math.max(0,Date.parse(to)-Date.parse(x.at));});
  return out;
}
const odGear=items=>{const list=items.filter(Boolean);return list.length?`<details class="o-gear" onclick="if(event.target.closest('.o-gear-item'))this.open=false"><summary class="btn btn-sm" title="More actions">${ic('gear')}Actions</summary><div class="o-gear-menu" role="menu">${list.map(([l,a,x])=>`<button type="button" role="menuitem" class="o-gear-item${x==='danger'?' danger':''}"${x==='ok'?' data-ok':''} onclick="${a}">${esc(l)}</button>`).join('')}</div></details>`:'';};
/* header, sheet and the column beside it, in the place of the page */
function odPage(title,header,body,footer,chat){
  const view=infoModal(title,`<div class="o-form-header"><div class="o-fh-actions">${header[0]}</div>${header[1]}</div>${body}`,footer);
  view.querySelector('.o-sheet>.o-rec-title')?.remove();view.querySelector('.o-sheet').classList.add('od-sheet');
  const wrap=view.querySelector('.o-form-wrap');wrap.classList.add('od-wrap');wrap.insertAdjacentHTML('beforeend',`<aside class="od-chat">${chat}</aside>`);
  const last=_odTab&&view.querySelector(`.od-tab[data-p="${_odTab}"]`);if(last)odTab(last);
  return view;
}

/* ================= Activities: the next planned activity of a contact or opportunity (next, nextWhat), and behind it the rest of an activity plan (acts) ================= */
/* the types and the plans of CRM › Configuration; days = when it is due, text = the summary that is filled in */
const ACT_BASE=['Call','Meeting','Email','To do'].map(name=>({name,days:1,text:''}));
const actTypes=()=>SET.actTypes?.length?SET.actTypes:ACT_BASE;
const actPlans=()=>SET.actPlans||[];
/* the planned activity is over: the next one of the plan takes its place */
function actNext(r){delete r.next;delete r.nextWhat;const x=r.acts?.[0];if(!x)return delete r.acts;r.acts=r.acts.slice(1);r.next=x.d;r.nextWhat=x.w;if(!r.acts.length)delete r.acts;}
const actLine2=x=>{const w=Act.split(x.w);return `<li><b>${esc(w.type)}</b>${w.text?' · '+esc(w.text):''} · ${esc(fmtDate(x.d))}</li>`;};
const Act={
  /* where the activity of this record is kept: the opportunity itself, else the customer */
  home(t,id){const r=crmRow(t,id);if(!r)return null;if(t!=='sales')return {t,r};const l=saleLead(r);if(l&&leadOpen(l))return {t:'leads',r:l};const c=crmRow('customers',r.partnerId);return c&&!c.masked&&!c.partial?{t:'customers',r:c}:null;},
  split(what){what=what||'';const t=[...actTypes(),...ACT_BASE].find(t=>what===t.name||what.startsWith(t.name+': '));return t?{type:t.name,text:what.slice(t.name.length+2)}:{type:what?'To do':actTypes()[0].name,text:what};},
  plan(t,id,fresh){
    const h=this.home(t,id);if(!h)return toast('This contact belongs to another salesman.','warn');
    const has=!!h.r.next, types=actTypes(), one=types[0], w=has||!fresh?this.split(h.r.nextWhat):{type:one.name,text:one.text}, names=[...new Set([...types.map(t=>t.name),w.type])], plans=has?[]:actPlans();
    const form=formModal((has?'Activity · ':'Schedule activity · ')+(h.t==='leads'?oppName(h.r):h.r.name),`<div class="form-grid">${plans.length?select('Activity plan','plan',plans.map(p=>[p.id,p.name]),'',false,'One activity'):''}${select('Activity type','type',same(names),w.type,true)}${input('Summary','what',w.text,{extra:'maxlength="100" placeholder="e.g. Discuss the price"'})}${pipeDate(has&&h.r.next>=todayISO()?h.r.next:has?todayISO():crmPlus(one.days))}</div><ul class="act-steps" hidden></ul>`,async f=>{
      const plan=plans.find(p=>p.id===f.elements.plan?.value);
      if(plan){const from=valOf(f,'next');need(isoDate(from),'Choose the start date.');const list=this.steps(plan,from);await Quo.settle();
        await commit(s=>{const r=(s[h.t]||[]).find(x=>x.id===h.r.id);need(r,'This contact no longer exists.');takeRow(r);r.acts=list;actNext(r);});return crmN(list.length,'activity','activities')+' planned.';}
      const type=valOf(f,'type'), text=valOf(f,'what'), next=valOf(f,'next');need(isoDate(next),'Choose the due date.');
      await Quo.settle();
      await commit(s=>{const r=(s[h.t]||[]).find(x=>x.id===h.r.id);need(r,'This contact no longer exists.');takeRow(r);r.next=next;r.nextWhat=(type+(text?': '+text:'')).slice(0,120);});
      return 'Planned for '+fmtDate(next)+'.';},{text:has?'Save':'Schedule',page:false});
    const e=form.elements, box=name=>e[name].closest('.field'), day=n=>crmPlus(n);let auto={what:w.text,next:e.next.value};
    /* the type fills the summary and the date, but never over something typed by hand */
    e.type.addEventListener('change',()=>{const t=types.find(t=>t.name===e.type.value);if(!t||has)return;if(e.what.value===auto.what)e.what.value=t.text;if(e.next.value===auto.next)e.next.value=day(t.days);auto={what:t.text,next:day(t.days)};});
    if(e.plan){const list=form.querySelector('.act-steps'), show=()=>{const p=plans.find(p=>p.id===e.plan.value);box('type').hidden=box('what').hidden=!!p;list.hidden=!p;list.innerHTML=p?this.steps(p,isoDate(e.next.value)?e.next.value:todayISO()).map(actLine2).join(''):'';};
      e.plan.addEventListener('change',()=>{if(e.next.value===auto.next)e.next.value=auto.next=e.plan.value?todayISO():day(one.days);show();});form.addEventListener('input',show);form.addEventListener('click',()=>setTimeout(show));}
    return form;
  },
  /* the activities of a plan that starts on this day */
  steps:(p,from)=>p.steps.map(x=>({d:new Date(Date.parse(from)+x.days*864e5).toISOString().slice(0,10),w:(x.type+(x.text?': '+x.text:'')).slice(0,120)})).sort((a,b)=>a.d.localeCompare(b.d)),
  done(t,id){
    const h=this.home(t,id);if(!h)return;const w=this.split(h.r.nextWhat);
    formModal('Mark done · '+w.type+(w.text?': '+w.text:''),`<div class="form-grid">${area('What happened (optional)','text','')}${h.r.acts?.length?'':tick('Schedule the next activity','again',true)}</div>`,async f=>{
      const text=valOf(f,'text'), again=!h.r.acts?.length&&checked(f,'again'), o=t==='sales'&&crmRow('sales',id);
      await Quo.settle();
      await commit(s=>{const r=(s[h.t]||[]).find(x=>x.id===h.r.id);need(r,'This contact no longer exists.');takeRow(r);
        r.log=[...(r.log||[]),{at:now(),by:whoami(),text:((o?'('+o.no+') ':'')+w.type+' done'+(w.text?': '+w.text:'')+(text?' — '+text:'')).slice(0,600)}].slice(-500);actNext(r);});
      if(again)setTimeout(()=>this.plan(t,id,true),60);
      return 'Done.';},{text:'Mark done',page:false});
  },
  async cancel(t,id){const h=this.home(t,id);if(!h)return;
    try{await Quo.settle();await commit(s=>{const r=(s[h.t]||[]).find(x=>x.id===h.r.id);if(r)actNext(r);});crmDraw();toast('Activity cancelled.','ok');}catch(e){toast(e.message,'bad');}}
};

/* ================= The column beside the page: send message, log note, activities, and what happened ================= */
const talkText=x=>{const by=x.via?' by '+x.via:'', money=x.total!=null?' · '+(x.total?fmt2(x.total)+' AED':'materials only'):'';
  return (x.kind==='request'?'Customer request'+by+(x.ref?' · their ref. '+x.ref:''):
    x.kind==='sent'?'Quotation sent'+(x.rev?' · Rev '+x.rev:'')+(x.channel?' by '+(x.channel==='whatsapp'?'WhatsApp':'email'):'')+money:
    x.kind==='reply'?'Customer wants a change: '+(QUOTE_ANSWERS.find(a=>a[0]===x.answer)?.[1]||'')+(x.target!=null?' · asks for '+nfmt(x.target,2)+' AED':''):
    x.web?(x.kind==='accepted'?'Accepted online by the customer: Quotation Sent → Sales Order (Status)':'Declined online by the customer: '+x.reason):
    x.kind==='accepted'?'Quotation confirmed: '+(x.from||'Quotation')+' → Sales Order (Status)'+(x.po?' · PO '+x.po:''):x.kind==='lost'?'Cancelled: '+x.reason:x.kind==='reopened'?'Set to Quotation':'')+(x.note?' — '+x.note:'');};
function saleStory(o){
  const out=[], push=(at,by,text,kind='log')=>{if(at)out.push({at:String(at),by:by||'',text,kind});}, near=(a,b,ms)=>Math.abs(Date.parse(a)-Date.parse(b))<ms;
  const sent=(o.talks||[]).filter(t=>t.kind==='sent'), first=t=>t.kind==='request'&&near(t.at,o.at,6e4);
  if(!(o.talks||[]).some(first))push(o.at,o.by||ownerLabel(o.owner),'Quotation created');
  for(const t of o.talks||[]){push(t.at,t.by,first(t)?'Quotation created · asked by '+(t.via||'email').toLowerCase()+(t.ref?' · their ref. '+t.ref:''):talkText(t),t.kind==='sent'?'mail':'log');if(t.text)out[out.length-1].mail={...t,sale:o.id};}
  if(o.web?.seen)push(o.web.seen,crmRow('customers',o.partnerId)?.name||'Customer','Quotation viewed by the customer');
  for(const c of o.changeLog||[])push(c.at,c.by,c.text,c.note?'note':'log');
  for(const m of state.sendLog||[])if(m.ref===o.no&&!sent.some(t=>near(t.at,m.at,15000)))push(m.at,m.by,'Sent by '+(m.channel==='whatsapp'?'WhatsApp':'email')+' to '+m.to,'mail');
  for(const l of crmRow('customers',o.partnerId)?.log||[])if(l.text.startsWith('('+o.no+') '))push(l.at,l.by,l.text.slice(o.no.length+3),'note');
  return out;
}
function oppStory(l){
  const out=crmTimeline('leads',l).map(x=>({at:x.at,by:x.by,kind:x.kind==='Note'?'note':x.kind==='Email'?'mail':'log',text:x.kind==='Note'?x.text:x.title==='Contact added'?'Opportunity created':x.title+(x.text?' · '+x.text:'')}));
  const mv=l.moves||[];mv.forEach((m,i)=>{const a=i?pipeCol(mv[i-1].st)||mv[i-1].st:m.at>l.at?'New':'', b=pipeCol(m.st)||m.st;if(a&&a!==b)out.push({at:m.at,by:m.by==='customer'?l.company:ownerLabel(m.by),kind:'log',text:'Stage changed: '+pipeName(a)+' → '+pipeName(b)+' (Stage)'});});
  for(const o of oppSales(l))for(const x of saleStory(o))out.push({...x,text:o.no+' · '+x.text});
  return out;
}
function custStory(c){
  return crmTimeline('customers',c).map(x=>({at:x.at,by:x.by,kind:x.kind==='Note'?'note':x.kind==='Email'?'mail':'log',text:x.kind==='Note'?x.text:x.title==='Contact added'?'Customer created':x.title+(x.text?' · '+x.text:'')}));
}
const Chat={
  story(t,r){return (t==='customers'?custStory(r):t==='leads'?oppStory(r):saleStory(r).concat((state.crmMsgs||[]).filter(m=>m.ref?.[1]===r.id).flatMap(m=>[{at:m.at,by:ownerLabel(m.by),text:m.text,kind:'note'},...(m.answer?[{at:m.answer.at,by:ownerLabel(m.to),text:m.answer.text,kind:'note'}]:[])]))).sort((a,b)=>b.at.localeCompare(a.at));},
  list(t,r){return this.rows(this.story(t,r));},
  /* a document that was sent: the subject, the text and the PDF */
  mail:m=>`<div class="od-mail"><b>${esc(m.subject||'')}</b><small>${esc((m.channel==='whatsapp'?'WhatsApp':'Email')+' to '+m.to+(m.cc?' · Cc '+m.cc:''))}</small><p>${esc(m.text.replace(/https?:\S+quote\.html#\S+/,'(link of the customer)'))}</p>${m.file?`<button type="button" data-ok class="od-att" title="Open the PDF" onclick="PdfMode.view();recordPDF('sales',${escapeArg(m.sale)})">${ic('pdf')}<span>${esc(m.file)}</span></button>`:''}</div>`,
  rows(list){let day='';const T=todayISO(), word=d=>d===T?'Today':d===crmPlus(-1)?'Yesterday':fmtDate(d);
    return list.slice().sort((a,b)=>b.at.localeCompare(a.at)).slice(0,150).map(x=>{const d=x.at.slice(0,10), h=d===day?'':`<h5><span>${esc(word(d))}</span></h5>`;day=d;
      return h+`<div class="od-msg is-${x.kind}"><span class="pk-av">${esc(initials(x.by||'AMBS'))}</span><div><b>${esc(x.by===x.by?.toLowerCase()&&x.by?x.by.replace(/(^|\s)\S/g,c=>c.toUpperCase()):x.by||'AMBS')}</b> <time>${esc(x.at.length>10?crmTime(x.at):'')}</time>${x.mail?this.mail(x.mail):`<p>${esc(x.text.replace(/^Changed (?:lead|customer) .*?: (?=\S)/,'Changed ').replaceAll('(empty) → ','→ ').replace(/→ (Initial|Ongoing)\b/g,(_,k)=>'→ '+pipeName(PIPE_COL[k])))}</p>`}</div></div>`;}).join('');},
  html(t,r){
    if(!r)return '<p class="od-new">Messages, notes and activities show here after you save.</p>';
    const A=`'${t}',${escapeArg(r.id)}`, h=Act.home(t,r.id), open=t==='customers'?r.active!==false:t==='leads'?leadOpen(r):r.status!=='Cancelled', me=meKey(), who=t==='customers'?'':t==='leads'?PRIV.lc(r.owner):crmOwnerOf(r), asks=pipeAsks(r.id).filter(m=>!m.answer&&(crmBoss()||m.to===me));
    const w=h&&Act.split(h.r.nextWhat), s=h&&actState(h.r.next), d=h?.r.next?crmDays(h.r.next,todayISO()):0;
    return `<div class="od-cb"><button type="button" class="btn btn-sm btn-primary" onclick="Chat.send(${A})">Send message</button><button type="button" class="btn btn-sm" onclick="Chat.note(this)">Log note</button>${h&&open?`<button type="button" class="btn btn-sm" onclick="Act.plan(${A},true)">Activity</button>`:''}
        ${crmBoss()&&salesmen().includes(who)&&!asks.length?okBtn('Ask '+ownerLabel(who),`Chat.ask(${A})`):''}</div>
      <form class="od-note" hidden onsubmit="event.preventDefault();Chat.log(${A},this)"><textarea class="inp" name="text" rows="3" maxlength="500" aria-label="Note" placeholder="Log an internal note…"></textarea><button type="submit" class="btn btn-sm btn-primary">Log</button></form>
      ${asks.map(m=>`<div class="pk-ans"><b>${m.to===me?crmWho(m.by)+' asks:':'Waiting for '+crmWho(m.to)}</b><p>${esc(m.text)}</p>${m.to===me?`<textarea class="inp" rows="2" maxlength="500" aria-label="Your answer" placeholder="Your answer"></textarea><button type="button" class="btn btn-sm btn-primary" onclick="Chat.answer(${escapeArg(m.id)},this)">Send answer</button>`:`<small>${esc(stamp(m.at))}</small>`}</div>`).join('')}
      ${h?.r.next&&open?`<h5><span>Planned activities</span></h5><div class="od-plan"><span class="od-act is-${s}">${CLOCK}</span><div><b class="is-${s}">${s==='late'?crmN(-d,'day')+' overdue':s==='today'?'Today':d===1?'Tomorrow':'In '+d+' days'}:</b> ${esc(w.type)}${w.text?' “'+esc(w.text)+'”':''}
        <div><button type="button" class="link-btn" onclick="Act.done(${A})">✓ Mark done</button><button type="button" class="link-btn" onclick="Act.plan(${A})">Edit</button><button type="button" class="link-btn" onclick="Act.cancel(${A})">Cancel</button></div>${h.r.acts?.length?`<ul class="act-steps">${h.r.acts.map(actLine2).join('')}</ul>`:''}</div></div>`:''}
      <div class="od-log">${this.list(t,r)}</div>`;},
  paint(t,id){const box=$('#view .od-chat .qp-m')||$('#view .od-chat');if(box)box.innerHTML=this.html(t,crmRow(t,id));},
  note(b){const f=b.closest('.od-chat').querySelector('.od-note');f.hidden=!f.hidden;if(!f.hidden)f.elements.text.focus();},
  async log(t,id,f){const text=valOf(f,'text');if(!text)return f.elements.text.focus();const b=$('button',f);if(b.disabled)return;b.disabled=true;
    try{await Quo.settle();await commit(s=>{const r=(s[tableOf(t)]||[]).find(x=>x.id===id);need(r,'This record no longer exists.');
        if(t==='sales')r.changeLog=[...(r.changeLog||[]),{at:now(),by:whoami(),text:text.slice(0,500),note:true}];
        else{takeRow(r);r.log=[...(r.log||[]),{at:now(),by:whoami(),text:text.slice(0,600)}].slice(-500);}});
      f.reset();crmDraw();}catch(e){b.disabled=false;toast(e.message,'bad');}},
  ask(t,id){const r=crmRow(t,id), who=ownerLabel(t==='leads'?r.owner:crmOwnerOf(r));
    formModal('Ask '+who,`<div class="form-grid">${area('Your question','text','')}</div>`+note(who+' gets a notification and answers on this page.'),async f=>{await crmAct({op:'pipeAsk',table:t,id,text:valOf(f,'text')});return 'Sent.';},{text:'Send question',page:false});},
  async answer(id,btn){const box=btn.closest('.pk-ans').querySelector('textarea'), text=box.value.trim();if(!text)return box.focus();btn.disabled=true;
    try{await crmAct({op:'pipeAnswer',id,text});box.value='';crmDraw();toast('Answer sent.','ok');}catch(e){btn.disabled=false;toast(e.message,'bad');}},
  /* a free message to the customer, in WhatsApp or the email program; noted here */
  send(t,id){
    const r=crmRow(t,id), c=t==='sales'?crmRow('customers',r.partnerId):t==='customers'?r:null, who=t==='sales'&&saleContact(r), p=t==='leads'?{name:r.contact||'',phone:r.phone||'',email:r.email||'',mobile:leadMobile(r)}:c&&!c.partial?who?{...who,phone:who.phone||c.phone,email:who.email||c.email}:crmPerson(c):{name:'',phone:'',email:''}, tel=waBest(p)||p.phone;
    const first=tel||!p.email?'whatsapp':'email', way=(v,icon,l,sub)=>`<label class="sd-way"><input type="radio" name="channel" value="${v}"${v===first?' checked':''}><span class="sd-ic">${APP_ART[icon]||ic('send')}</span><span><b>${l}</b><small>${esc(sub)}</small></span></label>`;
    formModal('Send message · '+(t==='leads'?r.company:c?.name||r.no),`<div class="sd-ways" role="radiogroup" aria-label="Send by">${way('whatsapp','whatsapp','WhatsApp',tel?tel+(tel===p.mobile?' · personal number':''):'No phone saved')}${way('email','invoices','Email',p.email||'No email saved')}</div>
      <div class="form-grid">${area('Message','msg','Dear '+(p.name||'Sir / Madam')+',\n\n')}</div>`,async f=>{
      const mail=valOf(f,'channel')==='email', text=f.elements.msg.value.trim();need(text,'Write the message.');
      if(mail){need(p.email,'This contact has no email yet. Add it first.');window.open(crmMailUrl(crmStore.get('via','Gmail'),{to:p.email,subject:t==='leads'?oppName(r):SET.company+' · '+r.no,body:text}),'_blank','noopener');}
      else{need(waNumber(tel).length>=8,'This contact has no phone number yet. Add it first.');window.open('https://wa.me/'+waNumber(tel)+'?text='+encodeURIComponent(text),'_blank','noopener');}
      const line=((mail?'Email':'WhatsApp')+': '+text).slice(0,500);
      await Quo.settle();
      await commit(s=>{const x=(s[tableOf(t)]||[]).find(y=>y.id===id);need(x,'This record no longer exists.');
        if(t==='sales')x.changeLog=[...(x.changeLog||[]),{at:now(),by:whoami(),text:line,note:true}];else{takeRow(x);x.log=[...(x.log||[]),{at:now(),by:whoami(),text:line}].slice(-500);}});
      return 'Opened in '+(mail?'your email':'WhatsApp')+'. Press send there.';},{text:'Open',page:false});
  }
};

/* ================= Opportunity page ================= */
const Opp={q:Promise.resolve(),
  /* a new opportunity, from the small card on the pipeline */
  async create(d,col='New'){
    need(d.company,'Choose the customer.');need(!d.email||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email),'Enter a valid email address.');await crmCheckEmail(d.email);
    const phone=phoneText(d.phone), value=d.value===''?null:qty(d.value,'Expected revenue',true), c=oppCustomer(d.company), id=key();
    const month=col.startsWith('m:')?col.slice(2):'';if(col.startsWith('m:'))col='New';
    const first=Pipe.lane(col,crmPipeRows())[0], st=pipeStage('leads',col), stage=st==='Initial'?'Initial':'Ongoing';
    await commit(s=>{s.leads=s.leads||[];const owner=isSalesman()?meKey():d.owner||PRIV.lc(c?.owner);
      const row={id,no:operationNo('LD'),company:c?.name||d.company.slice(0,120),partnerId:c?.id,title:d.title.slice(0,120),contact:(d.contact||'').slice(0,80),contactPartnerId:c&&personOf(c,d.contactPartnerId)?.id||'',phone,email:d.email,source:'Other',stage,value,priority:d.priority,
        salesperson:owner?ownerLabel(owner):mySalesName(),at:now(),by:whoami(),pipe:{from:stage,...(st!==stage?{st}:{}),n:first?first.n-1:0,at:now(),by:meKey()},...(owner?{owner,ownedAt:now()}:{}),...(month?{expMonth:month}:{})};
      for(const k of ['partnerId','title','contact','contactPartnerId','phone','email','value','priority','salesperson'])if(row[k]===''||row[k]==null)delete row[k];
      leadMove(row,st);s.leads.push(row);});
    return id;
  },
  /* one change, saved at once; changes wait for each other */
  change(id,fn){const job=this.q.then(()=>commit(s=>{const l=(s.leads||[]).find(x=>x.id===id);need(l,'This opportunity no longer exists.');takeRow(l);fn(l,s);}));this.q=job.catch(()=>{});return job;},
  async act(id,fn,text){try{await this.change(id,fn);crmDraw();if(text)toast(text,'ok');return true;}catch(e){toast(e.message,'bad');return false;}},
  /* a box on the page was changed */
  async field(el){
    const f=el.form, id=f.dataset.id, n=el.name;if(!n||el.readOnly)return;
    const put=(l,k,v)=>{if(v===''||v==null)delete l[k];else l[k]=v;};let v=el.value.trim();
    try{
      clearFieldErrors(f);let fn, more=null;
      if(n==='company'){need(v,'Choose the customer.');const c=oppCustomer(v);fn=l=>{l.company=(c?.name||v).slice(0,120);put(l,'partnerId',c?.id);};
        const who=el.closest('[data-cb]')?._person;if(who){more={contact:who.name,contactPartnerId:who.id};if(who.phone)more.phone=who.phone;if(who.email)more.email=who.email;}
        else if(c){const p=crmPerson(c);more={contactPartnerId:''};for(const [k,x] of [['phone',p.phone],['email',p.email],['contact',p.name]])if(!f.elements[k].value&&x)more[k]=x;}}
      else if(n==='contact'){const who=el.closest('[data-cb]')?._person;if(who&&who.name===v){more={contactPartnerId:who.id};if(who.phone)more.phone=who.phone;if(who.email)more.email=who.email;}
        // somebody else now: the phone and the email of the person before do not stay
        else{const l=leadOf(id), c=get(state,'partners',l.partnerId), o=personOf(c,l.contactPartnerId);more={contactPartnerId:''};if(o&&contactLow(o.name)!==contactLow(v))for(const k of ['phone','email'])if(l[k]&&l[k]===o[k])more[k]=c?.[k]||'';}}
      else if(n==='email'){v=v.toLowerCase();need(!v||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v),'Enter a valid email address.');await crmCheckEmail(v,leadOf(id)?.email);}
      else if(n==='phone')v=phoneText(v);
      // the personal number belongs to the person: it is kept on the contact of the customer
      else if(n==='mobile'){v=phoneText(v);fn=(l,s)=>{const p=personOf(null,l.contactPartnerId,s);if(!p)return put(l,'mobile',v);if(p.mobile&&p.mobile!==v)need(crmMay('customers',get(s,'partners',p.parentId)),'The personal number of '+p.name+' is locked. Open the customer and click “Ask to edit”.');if(v)p.mobile=v;else delete p.mobile;p.at=now();delete l.mobile;};}
      else if(n==='value')v=v===''?null:qty(v,'Expected revenue',true);
      else if(n==='prob'){const col=pipeRow('leads',leadOf(id)).col, p=v===''?null:qty(v,'Probability',true);need(p==null||p<=100,'The probability is between 0 and 100%.');fn=l=>put(l,'prob',p==null||p===pipePct(col)?'':{v:p,col});if(p==null)v=String(pipePct(col));}
      else if(n==='expMonth')need(!v||/^\d{4}-\d{2}$/.test(v),'Choose the month.');
      else if(n==='owner')fn=l=>{const k=PRIV.lc(v);if(k){l.owner=k;l.ownedAt=now();l.salesperson=ownerLabel(k);}else{delete l.owner;delete l.ownedAt;delete l.salesperson;}};
      const max={title:120,contact:80,salesperson:80,notes:1000,interest:600}[n];if(max)v=String(v).slice(0,max);
      await this.change(id,(l,s)=>{if(fn)fn(l,s);else put(l,n,v);for(const [k,x] of Object.entries(more||{}))put(l,k,x);leadLink(s,l);});
      const keep=(e,x)=>{e.value=x??'';if(e.tagName==='SELECT')[...e.options].forEach(o=>{o.defaultSelected=o.selected;});else e.defaultValue=e.value;};
      const l=leadOf(id);keep(el,n==='company'?l.company:v);for(const [k,x] of Object.entries(more||{}))if(f.elements[k])keep(f.elements[k],x);if(['company','contact'].includes(n))keep(f.elements.mobile,leadMobile(l));
      this.saved();const cur=$('#view .o-bc-cur');if(cur)cur.textContent=App.recordTitle=oppName(l);
      Chat.paint('leads',id);App.sig='';
    }catch(e){if(f.isConnected)showFieldError(el,e.message);else toast(e.message,'bad');}
  },
  saved(){const b=$('#od-saved');if(!b)return;b.hidden=false;clearTimeout(this.t);this.t=setTimeout(()=>{b.hidden=true;},1600);},
  star(b){const f=b.closest('form'), id=f.dataset.id, v=leadOf(id).priority===b.dataset.l?'':b.dataset.l;
    this.change(id,x=>{if(v)x.priority=v;else delete x.priority;}).then(()=>{if(b.isConnected)b.closest('.od-stars').outerHTML=oppStars(v,'Opp.star(this)');this.saved();App.sig='';},e=>toast(e.message,'bad'));},
  tags(id,list){return this.act(id,l=>{const t=crmTags(list.join(','));if(t.length)l.interests=t;else delete l.interests;});},
  async stage(id,col){
    if(col==='Won')return this.won(id);
    if(leadOf(id).stage==='Won')return Pipe.unwin(pipeRow('leads',leadOf(id)),col);
    if(!leadOpen(leadOf(id))&&!await this.act(id,x=>{x.stage='Ongoing';delete x.lost;delete x.closedAt;delete x.pipe;x.log=[...(x.log||[]),{at:now(),by:whoami(),text:'Opened again',stage:'Ongoing'}];}))return;
    const x=pipeRow('leads',leadOf(id));if(x.col===col)return crmDraw();
    const st=pipeStage('leads',col), from=st==='Initial'?'Initial':'Ongoing', n=(Pipe.lane(col,crmPipeRows())[0]?.n??1)-1;
    return this.act(id,y=>{y.stage=from;leadMove(y,st);y.pipe={from,...(st!==from?{st}:{}),n,at:now(),by:meKey()};});
  },
  async won(id){await Win.first('leads',id,()=>this.act(id,l=>{l.stage='Won';leadMove(l,'Won');l.closedAt=now();delete l.lost;delete l.next;delete l.nextWhat;delete l.acts;l.log=[...(l.log||[]),{at:now(),by:whoami(),text:'Won',stage:'Won'}];}));},
  sales(id){const l=leadOf(id), list=oppSales(l);if(!list.length)return salesEdit('','',{leadId:id});if(list.length===1)return pipeOpen('sales',list[0].id);
    const b=openModal(`<div class="modal-head"><h3>${esc('Quotations · '+oppName(l))}</h3><button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div><div class="modal-body erp-modal-body">${table(['Number','Date','Total (AED)','Status'],list.map(o=>[`<b>${esc(o.no)}</b><button type="button" class="o-open" onclick="pipeOpen('sales',${escapeArg(o.id)})">View</button>`,esc(fmtDate(o.date)),fmt2(round2(salesTotal(o)+salesVat(o))),saleChip(o)]))}</div>`,'lg');
    b.querySelectorAll('tbody tr').forEach(tr=>{tr.classList.add('o-row');tr.onclick=()=>tr.querySelector('.o-open').click();});},
  /* other opportunities of the same customer, email or phone */
  alike(l){const ph=waNumber(l.phone||'').slice(-9), own=waNumber(leadMobile(l)).slice(-9), em=(l.email||'').toLowerCase();return seen(state.leads).filter(x=>x.id!==l.id&&(l.partnerId&&x.partnerId===l.partnerId||x.company.trim().toLowerCase()===l.company.trim().toLowerCase()||em&&(x.email||'').toLowerCase()===em||ph.length===9&&waNumber(x.phone||'').slice(-9)===ph||own.length===9&&waNumber(leadMobile(x)).slice(-9)===own));},
  similar(id){const l=leadOf(id), list=this.alike(l);if(!list.length)return toast('No similar leads.','ok');
    const b=openModal(`<div class="modal-head"><h3>Similar Leads</h3><button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div><div class="modal-body erp-modal-body">${table(['Opportunity','Customer','Expected revenue (AED)','Stage'],list.map(x=>[`<b>${esc(oppName(x))}</b><button type="button" class="o-open" onclick="pipeOpen('leads',${escapeArg(x.id)})">View</button>`,esc(x.company),x.value?esc(nfmt(x.value,0)):'—',esc(leadOpen(x)?pipeName(pipeRow('leads',x).col):x.stage)]))}</div>`,'lg');
    b.querySelectorAll('tbody tr').forEach(tr=>{tr.classList.add('o-row');tr.onclick=()=>tr.querySelector('.o-open').click();});},
  visits(id){const list=crmIndex().visits.get(id)||[];if(!list.length&&isSalesman())return crmVisitEdit({leadId:id});
    openModal(`<div class="modal-head"><h3>${esc('Meetings · '+oppName(leadOf(id)))}</h3><button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div><div class="modal-body erp-modal-body">${table(['Date','Salesperson','Status','Result'],list.slice().reverse().map(v=>[esc(fmtDate(v.date)),crmWho(v.by),esc(v.status),esc(v.result||v.reason||v.purpose||'')]))}</div>
      <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Close</button>${isSalesman()?button('Log a visit',`closeModal();crmVisitEdit({leadId:${escapeArg(id)}})`,'btn-primary'):''}</div>`,'lg');}
};
function leadView(id){
  const l=leadOf(id);if(!l||l.masked){toast('This opportunity no longer exists.','warn');if(App.recordRendering)throw Error('gone');return;}
  if(!App.recordRendering)return pipeOpen('leads',id);
  const A=escapeArg(id), open=leadOpen(l), boss=crmBoss(), col=open?pipeRow('leads',l).col:l.stage==='Won'?'Won':'', sales=oppSales(l), visits=(crmIndex().visits.get(id)||[]).length, people=(state.employees||[]).filter(e=>e.active!==false&&e.department==='Sales');
  const smart=(icon,n,t,act)=>`<button type="button" data-ok class="co-smart" onclick="${act}">${ic(icon)}<span><b>${n}</b><small>${t}</small></span></button>`;
  const head=[open||l.stage==='Won'?button('New Quotation',`salesEdit('','',{leadId:${A}})`,'btn-primary'):'',open?button('Won',`Opp.won(${A})`):'',open?button('Lost',`leadLost(${A})`):'',l.stage==='Lost'?button('Restore',`Opp.stage(${A},'Qualified')`,'btn-primary').replace('<button ','<button data-keep '):''].join('');
  const gear=odGear([isSalesman()?['Log a visit',`crmVisitEdit({leadId:${A}})`]:0,l.hold?0:['Postpone or cancel',`crmHoldAsk('leads',${A})`],isSalesman()&&!crmMay('leads',l)&&!crmAsked('leads',id)?['Ask to edit',`crmAsk('leads',${A})`]:0,boss&&salesmen().length?['Move to another salesman',`crmMove('leads',${A})`,'ok']:0,boss||l.example?['Delete',`leadDelete(${A})`,'danger']:0]);
  const who=isSalesman()?`<span>${crmWho(l.owner)}</span>`:salesmen().length?odSel('Salesperson','owner',salesmen().map(k=>[k,ownerLabel(k)]),PRIV.lc(l.owner),'Office'):odIn('Salesperson','salesperson',l.salesperson,{extra:'maxlength="80" list="od-people"'})+`<datalist id="od-people">${people.map(e=>`<option value="${esc(e.name)}">`).join('')}</datalist>`;
  const tags=l.interests||[], ids=Pipe.rows().filter(r=>r.t==='leads').map(r=>r.id), at=ids.indexOf(id);
  const alike=Opp.alike(l).length, ages=stageAges(l), body=`<div class="co-smart-row">${smart('pin',visits||'No',visits>1?'Meetings':'Meeting',`Opp.visits(${A})`)}${smart('invoice',sales.length,sales.length===1?'Quotation':'Quotations',`Opp.sales(${A})`)}${smart('users',alike,alike===1?'Similar Lead':'Similar Leads',`Opp.similar(${A})`)}</div>
    <form class="od-form od-opp" data-id="${esc(id)}" autocomplete="off" onsubmit="return false"><div class="erp-error" role="alert"></div>${crmHoldNote('leads',l)}
    ${l.stage==='Won'?'<span class="od-ribbon is-won">Won</span>':l.stage==='Lost'?'<span class="od-ribbon is-lost">Lost</span>':''}
    <input class="od-title" name="title" aria-label="Opportunity" maxlength="120" placeholder="${esc(l.company+'\'s opportunity')}" value="${esc(l.title||'')}">
    <div class="od-rev"><label>Expected revenue<span><input class="inp" name="value" aria-label="Expected revenue" type="number" min="0" step="1" placeholder="0" value="${esc(l.value??'')}"> AED</span></label>${col?`<label class="od-prob">Probability<span><input class="inp" name="prob" aria-label="Probability" type="number" min="0" max="100" step="1" value="${esc(oppPct(l,col))}" ${col==='Won'?'disabled':''}> %</span></label>`:''}</div>
    <fieldset class="od-cols"><div>${odF('Customer',coBox('company','Customer',{value:l.company}))}${odF('Contact',odIn('Contact','contact',l.contact,{extra:'maxlength="80" placeholder="e.g. Ahmed, site engineer"'}))}
      ${odF('Email',odIn('Email','email',l.email,{extra:'inputmode="email" maxlength="120" placeholder="e.g. name@company.com"'}))}${odF('Phone',odIn('Phone','phone',l.phone,{extra:'inputmode="tel" maxlength="40" placeholder="e.g. 50 123 4567"'})+(l.phone?`<a class="od-ext" href="tel:${esc(l.phone.replace(/[^\d+]/g,''))}" title="Call" aria-label="Call">${ic('phone')}</a>`:''))}${odF('Personal number',odIn('Personal number','mobile',leadMobile(l),{extra:'inputmode="tel" maxlength="40" placeholder="e.g. 50 123 4567"'})+(leadMobile(l)?`<a class="od-ext" href="https://wa.me/${esc(waNumber(leadMobile(l)))}" target="_blank" rel="noopener noreferrer" title="WhatsApp" aria-label="WhatsApp">${APP_ART.whatsapp||ic('send')}</a>`:''))}</div>
    <div>${odF('Salesperson',who)}${odF('Expected closing',odIn('Expected closing','expMonth',l.expMonth,{type:'month'}))}${odF('Priority',oppStars(l.priority,'Opp.star(this)'))}
      ${odF('Tags',`<span class="od-tagbox">${tags.map((t,i)=>`<span class="od-tag">${esc(t)}<button type="button" aria-label="Remove ${esc(t)}" onclick="Opp.tags(${A},leadOf(${A}).interests.filter((_,i)=>i!==${i}))">×</button></span>`).join('')}<input type="text" list="od-int" aria-label="Add a tag" placeholder="${tags.length?'Add…':'e.g. Safety nets'}" onchange="if(this.value.trim())Opp.tags(${A},[...(leadOf(${A}).interests||[]),this.value.trim()])"><datalist id="od-int">${crmInterests().filter(t=>!tags.includes(t)).map(t=>`<option value="${esc(t)}">`).join('')}</datalist></span>`)}</div></fieldset>
    ${odTabs([['notes','Notes',`<fieldset>${l.interest?odF('Looking for',odIn('Looking for','interest',l.interest,{extra:'maxlength="600"'})):''}<textarea class="inp od-area" name="notes" rows="5" maxlength="1000" aria-label="Notes" placeholder="Add a description…">${esc(l.notes||'')}</textarea></fieldset>`],
      ['extra','Extra information',`<fieldset class="od-cols"><div>${odF('Source',odSel('Source','source',LEAD_SOURCES.map(v=>[v,v]),l.source||'Other'))}${odF('Reference',`<span>${esc(l.no)}</span>`)}</div><div>${odF('Created',`<span>${esc(stamp(l.at)+(l.by?' · '+l.by:''))}</span>`)}${l.lost?odF('Lost because',`<span>${esc(l.lost.reason+(l.lost.note?' — '+l.lost.note:''))}</span>`):''}</div></fieldset>`]])}</form>`;
  const view=odPage(oppName(l),[head,odSteps(pipeCols().map(p=>[p[0],p[2],ages[p[0]]?ageText(ages[p[0]]):'']),col,k=>`Opp.stage(${A},'${k}')`)],body,`<button type="button" class="btn btn-sm" onclick="Pipe.add('New')">New</button>`+gear+(at>=0&&ids.length>1?`<span class="cr-pn"><button type="button" data-ok class="btn btn-sm" aria-label="Previous" ${at?'':'disabled'} onclick="leadView(${escapeArg(ids[at-1]||id)})">‹</button><button type="button" data-ok class="btn btn-sm" aria-label="Next" ${at<ids.length-1?'':'disabled'} onclick="leadView(${escapeArg(ids[at+1]||id)})">›</button></span>`:''),Chat.html('leads',l));
  view.querySelector('.o-bc').insertAdjacentHTML('afterend','<span id="od-saved" class="od-saved" role="status" hidden>✓ Saved</span>');
  const form=view.querySelector('.od-opp'), coNowOf=()=>{const x=leadOf(id);return x&&(get(state,'partners',x.partnerId)||oppCustomer(x.company))||null;};subBox(form.elements.contact,{cust:coNowOf});form.addEventListener('change',e=>Opp.field(e.target));
  form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();e.target.blur();}});
  crmLock(form,'leads',l,['company','contact','phone','email']);if(leadMobile(l)&&!crmMay('customers',get(state,'partners',l.partnerId))){form.elements.mobile.readOnly=true;form.elements.mobile.classList.add('crm-locked');}
  return view;
}
/* a quotation is written for this opportunity: it moves to Proposition, and an empty expected revenue takes the total (was = the total before) */
function leadQuoted(s,lid,o,was=null){
  const L=(s.leads||[]).find(x=>x.id===lid);if(!L||!leadOpen(L))return;
  L.partnerId=L.partnerId||o.partnerId;leadLink(s,L,true);const total=round2(salesTotal(o));if(total&&(!L.value||was!=null&&L.value===was))L.value=total;
  if(was==null&&pipeAt(pipeRow('leads',L).col)<pipeAt('Proposition')){L.stage='Ongoing';leadMove(L,'Quotation');L.pipe={from:'Ongoing',st:'Quotation',n:(Pipe.lane('Proposition',crmPipeRows())[0]?.n??1)-1,at:now(),by:meKey()};}
}
/* the order is confirmed: the opportunity is won */
function leadWon(s,lid,sid){
  const L=(s.leads||[]).find(x=>x.id===lid), o=get(s,'sales',sid);if(!L||!o||!leadOpen(L))return;
  L.stage='Won';leadMove(L,'Won');L.salesId=sid;L.partnerId=o.partnerId;L.closedAt=now();L.value=round2(salesTotal(o))||L.value;if(!L.value)delete L.value;delete L.next;delete L.nextWhat;delete L.acts;delete L.lost;
  L.log=[...(L.log||[]),{at:now(),by:whoami(),text:'Won with '+o.no,stage:'Won'}];
}
