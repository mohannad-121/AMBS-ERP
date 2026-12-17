/* AMBS sales (CRM) screens, Dec 2026: contact lists that work like a CRM (filter panel, sort, list / board / chart, pages),
   the record page (related list, timeline, next action), daily visits with check-in, the pipeline, email marketing,
   requests and the owner's sales control page.
   Loaded before app.js and uses its helpers only when a screen is drawn. The rules (who sees what, the one-day edit, sleeping
   and floating, approvals) live in privacy.js and are enforced by the server; here they only decide what to show. */
'use strict';
const crmBoss=()=>typeof CLOUD!=='undefined'&&(CLOUD.demo&&CLOUD.role!=='owner'?!isSalesman()&&!isOps():['owner','admin'].includes(CLOUD.role));
const crmT=()=>PRIV.times(state);
const okBtn=(text,action,style='btn-sm',icon='')=>button(text,action,style,icon).replace('<button ','<button data-ok ');   // stays on the owner's screen
const crmDays=(a,b)=>Math.round((Date.parse(String(a).slice(0,10))-Date.parse(String(b).slice(0,10)))/864e5);
const crmPlus=n=>new Date(Date.parse(todayISO())+n*864e5).toISOString().slice(0,10);
const crmN=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
const crmRow=(t,id)=>(state[t]||[]).find(r=>r.id===id);
const crmName=(t,r)=>t==='leads'?r?.company:r?.name;
const crmOpen=(t,id)=>t==='leads'?`pipeOpen('leads',${escapeArg(id)})`:`masterView('customers',${escapeArg(id)})`;
const crmWho=k=>esc(ownerLabel(k)||'Office');
const crmStore={get(k,d){try{return localStorage.getItem('ambs-crm-'+k)??d;}catch{return d;}},set(k,v){try{localStorage.setItem('ambs-crm-'+k,v);}catch{}}};
function crmDraw(){const y=scrollY;App.render();scrollTo(0,y);}
/* a sales action goes to the server (or the local demo), then the fresh workspace is read */
async function crmAct(body){
  const r=await CLOUD.raw('POST',body,'/crm');
  if(typeof Notify!=='undefined')Notify.seen=null;   // what I just did myself is not news
  await refreshCloudWorkspace(false);
  return r?.message||'Saved.';
}
async function crmDo(body,text){
  try{await crmAct(body);crmDraw();toast(text||'Saved.','ok');return true;}catch(e){toast(e.message,'bad');return false;}
}
/* where the phone is now; {} when the person does not allow it (the action still works and is marked "no location") */
function crmPoint(){return new Promise(ok=>{
  if(!navigator.geolocation)return ok({});
  const got=p=>ok({lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy}), ask=(fine,timeout,fail)=>navigator.geolocation.getCurrentPosition(got,fail,{enableHighAccuracy:fine,timeout,maximumAge:30000});
  ask(true,9000,e=>e.code===1?ok({}):ask(false,8000,()=>ok({})));});}   // indoors the satellites may not answer: then the network position
const crmMapLink=(p,text='Map')=>p?`<a class="co-link" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${esc(text)}</a>`:'';
const crmTime=x=>x?new Date(x).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';

/* ---- email: typing mistakes and domains that take no mail ---- */
const MAIL_KNOWN=['gmail.com','hotmail.com','outlook.com','yahoo.com','icloud.com'], MAIL_FINE=['mail.com','ymail.com','email.com','gmx.com','live.com','hotmail.co.uk','yahoo.co.uk','outlook.ae'];
const crmMailSeen=new Map();   // domain → {ok,reason}
function crmTypo(email){
  const [name,dom]=String(email).toLowerCase().split('@');if(!dom||MAIL_KNOWN.includes(dom)||MAIL_FINE.includes(dom))return '';
  const dist=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t;}}return d[b.length];};
  const hit=MAIL_KNOWN.find(k=>dist(dom,k)<=2);return hit?name+'@'+hit:'';
}
async function crmMailState(email){
  email=String(email||'').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return {ok:false,reason:'format'};
  const typo=crmTypo(email);if(typo)return {ok:false,reason:'typo',typo};
  const dom=email.split('@')[1];
  if(!crmMailSeen.has(dom)){let r;try{r=await CLOUD.raw('POST',{email},'/mail-check');}catch{return {ok:true,unknown:true};}crmMailSeen.set(dom,r);}
  return crmMailSeen.get(dom);
}
const crmMailWhy=(email,r)=>{const d=String(email).split('@')[1];
  return r.reason==='typo'?'This email does not look right. Did you mean '+r.typo+'?':r.reason==='domain'?'This email does not exist: there is no “'+d+'”. Check the spelling.':
    r.reason==='nomail'?'This email does not exist: “'+d+'” receives no email. Check the spelling.':'Enter a valid email address.';};
/* used by the customer and lead forms before they save */
async function crmCheckEmail(email,old){
  if(!email||String(email).toLowerCase()===String(old||'').toLowerCase())return;
  const r=await crmMailState(email);need(r.ok,crmMailWhy(email,r));
}

/* ---- the one-day rule on the forms: locked fields can be read, empty ones can still be filled ---- */
const crmMay=(table,r)=>!isSalesman()||!r||PRIV.mayEdit(state,table,r,meKey(),now());
const crmAsked=(table,id)=>(state.crmReqs||[]).find(x=>x.type==='edit'&&x.table===table&&x.id2===id&&x.by===meKey()&&x.status==='Waiting');
function crmLock(form,table,row,names){
  if(!row||crmMay(table,row))return;
  const pick=names?names.flatMap(n=>[...form.querySelectorAll(`[name="${n}"]`)]):[...form.querySelectorAll('input:not([type=hidden]):not([type=file]),select,textarea')];
  for(const el of pick){if(!el.value)continue;el.readOnly=true;if(el.tagName==='SELECT')el.style.pointerEvents='none';el.classList.add('crm-locked');}
  const bar=document.createElement('div');bar.className='note warn crm-hold';
  bar.innerHTML=crmAsked(table,row.id)?'<span>This contact is locked. You asked for permission: wait for the answer.</span>':
    `<span>This contact is locked: it can be changed for ${esc(crmT().edit)} hours after it was added. You can still fill in what is empty.</span><button type="button" class="btn btn-sm btn-primary">Ask to edit</button>`;
  const b=bar.querySelector('button');if(b)b.onclick=()=>crmAsk(table,row.id);
  form.querySelector('.erp-error').after(bar);
}
function crmAsk(table,id){
  const r=crmRow(table,id);if(!r)return;
  formModal('Ask to edit · '+crmName(table,r),`<div class="form-grid">${area('What do you want to change, and why?','reason','')}</div>`+
    note('Your request goes to the owner. When it is approved you can edit this contact for '+crmT().edit+' hours.'),
    async f=>{await crmAct({op:'ask',table,id,reason:valOf(f,'reason')});return 'Sent. You get a notification with the answer.';},{text:'Send request',page:false});
}

/* ---- what the lists and pages need, worked out once per workspace ---- */
let _crmIx=null;
function crmIndex(){
  if(_crmIx&&_crmIx.s===state)return _crmIx;
  const ix={s:state,sales:new Map(),visits:new Map(),mails:new Map(),sites:new Map()}, put=(m,k,v)=>{if(!k)return;const a=m.get(k);a?a.push(v):m.set(k,[v]);};
  for(const o of seen(state.sales))put(ix.sales,o.customerId,o);
  for(const v of state.visits||[]){put(ix.visits,v.customerId,v);put(ix.visits,v.leadId,v);}
  for(const m of state.crmMail||[])for(const [,id] of m.to)put(ix.mails,id,m);
  for(const l of seen(state.locations))if(l.ownerType==='customers'&&l.active!==false)put(ix.sites,l.ownerId,l);
  return _crmIx=ix;
}
/* quotation zones: green (fresh), amber (half of the time is over), red (no change for the owner's number of days) */
function crmZone(o){
  const d=PRIV.quoteIdle(o,todayISO());if(d===null)return null;const lim=crmT().quote;
  return {days:d,zone:d>=lim?'red':d>=Math.ceil(lim/2)?'amber':'green',left:Math.max(0,lim-d)};
}
const crmZoneTag=z=>z?`<span class="zn zn-${z.zone}">${z.zone==='red'?'No update for '+crmN(z.days,'day'):z.days?crmN(z.days,'day')+' without update':'Updated today'}</span>`:'';
const crmOwnerOf=o=>PRIV.lc(o.owner||get(state,'customers',o.customerId)?.owner);
const crmQuotes=(who='')=>seen(state.sales).map(o=>({o,z:crmZone(o)})).filter(x=>x.z&&(!who||crmOwnerOf(x.o)===who)).sort((a,b)=>b.z.days-a.z.days);
function crmQuotePanel(who=''){
  const all=crmQuotes(who), late=all.filter(x=>x.z.zone!=='green'), n=z=>all.filter(x=>x.z.zone===z).length;
  if(!all.length)return '';
  return panel('Quotation zones',`<div class="zn-bar">${['red','amber','green'].map(z=>`<span class="zn zn-${z}"><b>${n(z)}</b> ${z==='red'?'no update for '+crmN(crmT().quote,'day'):z==='amber'?'getting old':'fresh'}</span>`).join('')}</div>`+
    (late.length?table(['Quotation','Customer',...(isSalesman()?[]:['Salesman']),'Zone',''],late.slice(0,30).map(({o,z})=>[`<b>${esc(o.no)}</b>`,esc(get(state,'customers',o.customerId)?.name||'—'),...(isSalesman()?[]:[crmWho(crmOwnerOf(o))]),crmZoneTag(z),
      `<div class="inv-acts">${small('Open',`App.go('sales');salesView(${escapeArg(o.id)})`)}${small('Turn off',`salesLost(${escapeArg(o.id)})`)}</div>`])):'<div class="ld-empty">All quotations were updated recently.</div>'));
}
/* next activity: late (red), today (orange), later (green) */
function crmNextTag(next,what=''){
  if(!next)return '<span class="nx nx-none">No activity</span>';
  const d=crmDays(next,todayISO());
  return `<span class="nx ${d<0?'nx-late':d?'nx-next':'nx-today'}"${what?` title="${esc(what)}"`:''}>${d<0?crmN(-d,'day')+' late':d===0?'Today':d===1?'Tomorrow':esc(fmtDate(next))}</span>`;
}
const crmLevel=p=>p?`<span class="lv lv-${p.toLowerCase()}">${p.toUpperCase()}</span>`:'';
const crmHold=h=>h?statusChip(h.state==='Cancelled'?'bad':'warn',h.state+(h.until?' until '+fmtDate(h.until):'')):'';
function crmPerson(r){
  const c=companyContacts(r).find(x=>!x.type||x.type==='contact'), p=companyPositions(r)[0], l=(crmIndex().sites.get(r.id)||[]).find(x=>x.contactName);
  return {name:c?.name||l?.contactName||p?.position||'',phone:r.phone||c?.phone||p?.phone||l?.contactPhone||'',email:r.email||c?.email||'',mobile:c?.mobile||r.mobile||''};
}
const crmInterests=()=>[...new Set(['Safety nets','Scaffolding','Formwork',...seen(state.customers).flatMap(r=>r.interests||[]),...seen(state.leads).flatMap(r=>r.interests||[]),...current(state,'products').map(p=>p.category).filter(Boolean)])].slice(0,80);
const crmTags=v=>[...new Set(String(v||'').split(',').map(x=>x.trim().slice(0,60)).filter(Boolean))].slice(0,20);

/* ================= Contact lists (Customers, Leads) ================= */
const ZLS={};
function zl(kind){return ZLS[kind]||(ZLS[kind]={kind,q:'',fq:'',f:{},sort:'next',dir:1,page:1,size:+crmStore.get('size',20)||20,view:crmStore.get('view-'+kind,'list'),
  side:innerWidth>1080&&crmStore.get('side','1')!=='0',sel:new Set(),group:'',open:new Set(['sys','priority','interests','stage']),hide:new Set(JSON.parse(crmStore.get('cols-'+kind,'[]'))),ids:[]});}
function zlRows(kind){
  const ix=crmIndex(), A=Ages(), me=meKey(), sm=isSalesman(), t=crmT();
  return seen(state[kind]).filter(r=>kind!=='customers'||r.active!==false).map(r=>{
    const cust=kind==='customers', p=cust?crmPerson(r):{name:r.contact||'',phone:r.phone||'',email:r.email||'',mobile:leadMobile(r)}, sales=cust&&ix.sales.get(r.id)||[], vis=ix.visits.get(r.id)||[], mails=ix.mails.get(r.id)||[];
    const a=cust?A.customer(r):A.lead(r), added=r.addedAt||r.ownedAt||r.at||'';
    let last='';const up=v=>{v=String(v||'');if(v>last)last=v;};
    for(const x of r.log||[])up(x.at);for(const v of vis)if(v.status==='Done')up(v.doneAt);for(const m of mails)up(m.at);
    for(const o of sales){up(o.touchedAt||o.at);for(const x of o.talks||[])up(x.at);}
    const zones=sales.map(crmZone).filter(Boolean);
    return {r,id:r.id,kind,name:crmName(kind,r)||'',person:p.name,phone:p.phone,mobile:p.mobile||'',email:p.email,priority:r.priority||'',interests:r.interests||[],owner:PRIV.lc(r.owner),a,added,last,next:r.hold?.state==='Postponed'&&r.hold.until&&!(r.next>r.hold.until)?r.hold.until:r.next||'',what:r.nextWhat||'',
      hold:r.hold,stage:cust?'':leadOpen(r)?leadStage(r.stage):r.stage,source:r.source||'',value:cust?sales.filter(o=>o.status==='Draft').reduce((n,o)=>n+salesTotal(o),0):r.value||0,
      quotes:zones.length,red:zones.some(z=>z.zone==='red'),orders:sales.filter(o=>['Confirmed','Partially delivered'].includes(o.status)).length,visits:vis.filter(v=>v.status==='Done').length,plan:vis.some(v=>v.status==='Planned'),
      mails:mails.length,noMail:!!r.noMail,projects:cust?(ix.sites.get(r.id)||[]).length:0,partial:!!r.partial,
      locked:sm?!PRIV.mayEdit(state,kind,r,me,now()):!!added&&Date.now()-Date.parse(added)>t.edit*36e5};
  });
}
/* filter groups: [key, title, [[value,label,test]], all = every ticked box must be true (else any of them)] */
function zlGroups(kind,rows){
  const T=todayISO(), uniq=f=>[...new Set(rows.flatMap(f))].filter(Boolean).sort((a,b)=>String(a).localeCompare(String(b)));
  const field=(k,title,f,names=x=>x,blank='')=>[k,title,[...uniq(f).map(v=>[v,names(v),x=>[].concat(f(x)).includes(v)]),...(blank?[['',blank,x=>![].concat(f(x)).filter(Boolean).length]]:[])]];
  const cust=kind==='customers';
  return [
    ['sys','System filters',[['touched','Touched records',x=>!!x.last],['untouched','Untouched records',x=>!x.last],['locked','Locked records',x=>x.locked],['sleep','Sleeping',x=>x.a.state==='Sleeping'],['float','Floating, open to all',x=>x.a.state==='Floating'],
      ['post','Postponed',x=>x.hold?.state==='Postponed'],['canc','Cancelled',x=>x.hold?.state==='Cancelled'],...(cust&&isSalesman()?[['shared','Shared project only',x=>x.partial]]:[])],true],
    ['act','Record action',[['late','Late activity',x=>x.next&&x.next<T],['today','Activity today',x=>x.next===T],['week','Activity in the next 7 days',x=>x.next>T&&crmDays(x.next,T)<=7],['none','No next activity',x=>!x.next]]],
    ['rel','Related records action',[...(cust?[['quote','Open quotation',x=>x.quotes>0],['red','Quotation without update',x=>x.red],['order','Open order',x=>x.orders>0],['noproj','No project yet',x=>!x.projects]]:[]),['visited','Visited',x=>x.visits>0],['notvisited','Never visited',x=>!x.visits],['planned','Visit planned',x=>x.plan]],true],
    ['mail','Email and campaigns',[['has','Has an email',x=>!!x.email],['no','No email',x=>!x.email],['sent','Got an email from us',x=>x.mails>0],['never','Never emailed',x=>!x.mails],['stop','No marketing emails',x=>x.noMail]],true],
    ['priority','Priority',[...PRIV.LEVELS.map(l=>[l,l.toUpperCase(),x=>x.priority===l]),['','Not set',x=>!x.priority]]],
    field('interests','Interested in',x=>x.interests,x=>x,'Not set'),
    ...(cust?[]:[['stage','Lead stage',['Initial','Ongoing','Won','Lost'].map(v=>[v,v,x=>x.stage===v])],field('source','Source',x=>x.source)]),
    ...(isSalesman()?[]:[field('owner','Salesman',x=>x.owner,ownerLabel,'Office')]),
    ['added','Added',[['1','Today',x=>x.added.slice(0,10)===T],['7','Last 7 days',x=>!!x.added&&crmDays(T,x.added)<7],['30','Last 30 days',x=>!!x.added&&crmDays(T,x.added)<30]]]
  ].filter(g=>g[2].length);
}
const ZL_SORT=[['next','Next activity'],['last','Last activity'],['name','Name'],['added','Date added'],['priority','Priority'],['value','Value']];
function zlFind(kind){
  const z=zl(kind), all=zlRows(kind), groups=zlGroups(kind,all), q=z.q.trim().toLowerCase();
  let rows=all.filter(x=>!q||[x.name,x.person,x.phone,x.mobile,x.email,x.r.code,x.r.no,...x.interests,ownerLabel(x.owner),x.r.interest].join(' ').toLowerCase().includes(q));
  // closed leads only show when their stage is ticked
  if(kind==='leads'&&!z.f.stage?.size&&!q)rows=rows.filter(x=>leadOpen(x.r));
  for(const [k,,opts,every] of groups){const on=z.f[k];if(!on?.size)continue;const t=opts.filter(o=>on.has(o[0]));if(t.length)rows=rows.filter(x=>every?t.every(o=>o[2](x)):t.some(o=>o[2](x)));}
  const lv={High:0,Med:1,Low:2}, by={next:x=>x.next||'9999',last:x=>x.last,name:x=>x.name.toLowerCase(),added:x=>x.added,priority:x=>lv[x.priority]??3,value:x=>-x.value}[z.sort];
  const back=['last','added'].includes(z.sort)?-1:1;
  rows.sort((a,b)=>{const x=by(a),y=by(b);return (x<y?-1:x>y?1:a.name.localeCompare(b.name))*back*z.dir;});
  z.ids=rows.map(x=>x.id);
  return {all,groups,rows};
}
const zlCols=kind=>[['next','Next activity',x=>crmNextTag(x.next,x.what)+(x.what?`<div class="sub zl-what">${esc(x.what)}</div>`:'')],
  ['name',kind==='customers'?'Customer':'Company',x=>`<b class="zl-name">${esc(x.name)}</b>${x.hold?crmHold(x.hold):''}${x.a.state!=='Active'?ageChip(x.a):''}${x.partial?'<span class="o-tag">shared project</span>':''}`],
  ['person','Contact name',x=>esc(x.person||'—')],['email','Email',x=>x.email?`<a class="co-link" href="mailto:${esc(x.email)}" onclick="event.stopPropagation();event.preventDefault();crmMail('${kind}',${escapeArg(x.id)})">${esc(x.email)}</a>`:'—'],
  ['phone','Phone',x=>x.phone?`<span class="zl-tel">${esc(x.phone)}<a href="tel:${esc(x.phone.replace(/[^\d+]/g,''))}" class="zl-ic" title="Call" aria-label="Call ${esc(x.name)}" onclick="event.stopPropagation()">${ic('phone')}</a></span>`+(x.mobile?`<div class="sub">${telLink(x.mobile,true)} personal</div>`:''):x.mobile?telLink(x.mobile,true)+'<div class="sub">personal</div>':'—'],
  ['priority','Priority',x=>crmLevel(x.priority)||'—'],['interests','Interested in',x=>x.interests.length?x.interests.map(i=>`<span class="o-tag">${esc(i)}</span>`).join(''):'—'],
  ...(kind==='leads'?[['stage','Stage',x=>esc(x.stage)],['value','Expected value',x=>x.value?esc(nfmt(x.value,0))+' AED':'—']]:[['projects','Projects',x=>esc(x.projects||'—')]]),
  ...(isSalesman()?[]:[['owner','Salesman',x=>x.owner?crmWho(x.owner):'Office']]),['last','Last activity',x=>x.last?esc(fmtDate(x.last.slice(0,10))):'Not touched']];
function zlPage(kind){
  const cust=kind==='customers', all=zlRows(kind), T=todayISO(), open=cust?all:all.filter(x=>leadOpen(x.r)), due=open.filter(x=>x.next&&x.next<=T).length, value=open.reduce((n,x)=>n+x.value,0);
  const stats=[[open.length,cust?'customers':'open leads'],[due,'activities due'],[value?nfmt(value,0)+' AED':'—',cust?'open quotations':'expected value'],[open.filter(x=>x.a.state==='Sleeping').length,'sleeping']];
  return head('Sales',TITLES[kind],isSalesman()&&cust?okBtn('Ask for a project','crmAskProject()',''):'',crmBoss()?okBtn('Download contacts','crmDownload()','','download'):'',button('New',cust?"masterEdit('customers')":'Pipe.add()','btn-primary','plus'))+
    `<div class="ld-stats">${stats.map(([v,t],i)=>`<div class="${i===1&&v?'bad':''}"><b>${esc(v)}</b><span>${esc(t)}</span></div>`).join('')}</div><div class="zl${zl(kind).side?'':' no-side'}" id="zl" data-kind="${kind}">${zlInner(kind)}</div>`;
}
function zlInner(kind){
  const found=zlFind(kind);
  return zlSide(kind,found)+`<section class="zl-main card">${zlBar(kind)}<div id="zl-body">${zlBody(kind,found)}</div></section>`;
}
function zlSide(kind,{all,groups}){
  const z=zl(kind), fq=z.fq.trim().toLowerCase(), n=Object.values(z.f).reduce((a,s)=>a+s.size,0);
  const box=([k,title,opts])=>{const show=opts.filter(o=>!fq||o[1].toLowerCase().includes(fq)||title.toLowerCase().includes(fq));if(!show.length)return '';
    return `<details class="zl-g" ${z.open.has(k)||z.f[k]?.size||fq?'open':''} ontoggle="zl('${kind}').open[this.open?'add':'delete']('${k}')"><summary>${esc(title)}${z.f[k]?.size?` <b>${z.f[k].size}</b>`:''}</summary>${show.map(([v,l,t])=>`<label class="zl-o"><input type="checkbox" ${z.f[k]?.has(v)?'checked':''} onchange="ZL.tick('${kind}','${k}',${escapeArg(v)},this.checked)"><span>${esc(l)}</span><em>${all.filter(t).length}</em></label>`).join('')}</details>`;};
  return `<aside class="zl-side card" aria-label="Filters"><div class="zl-side-h"><b>Filter ${kind} by</b>${n?`<button type="button" data-ok class="link-btn" onclick="ZL.clear('${kind}')">Clear ${n}</button>`:''}<button type="button" data-ok class="zl-x" aria-label="Close filters" onclick="ZL.set('${kind}','side',false)">×</button></div>
    <input class="inp zl-fq" type="search" placeholder="Search filters" aria-label="Search filters" value="${esc(z.fq)}" oninput="ZL.find('${kind}','fq',this)">
    <h5>System defined filters</h5>${groups.slice(0,4).map(box).join('')}<h5>Filter by fields</h5>${groups.slice(4).map(box).join('')}</aside>`;
}
function zlBar(kind){
  const z=zl(kind), vb=(v,i,l)=>`<button type="button" data-ok class="o-view-btn${z.view===v?' on':''}" title="${l}" aria-label="${l} view" onclick="ZL.set('${kind}','view','${v}')">${ic(i)}</button>`;
  return `<div class="zl-bar"><button type="button" data-ok class="btn btn-sm${z.side?' on':''}" onclick="ZL.set('${kind}','side',${!z.side})">${ic('filter')}Filters</button>
    <input class="inp zl-q" type="search" placeholder="Search ${kind}…" aria-label="Search ${kind}" value="${esc(z.q)}" oninput="ZL.find('${kind}','q',this)">
    <label class="zl-sort"><span>Sort</span><select class="sel" onchange="ZL.set('${kind}','sort',this.value)">${ZL_SORT.map(([v,l])=>`<option value="${v}"${z.sort===v?' selected':''}>${l}</option>`).join('')}</select></label>
    <button type="button" data-ok class="btn btn-sm zl-dir" title="Turn the order round" aria-label="Turn the order round" onclick="ZL.set('${kind}','dir',${-z.dir})">${z.dir>0?'↑':'↓'}</button>
    <span class="zl-gap"></span>${z.view==='list'?`<details class="zl-cols"><summary class="btn btn-sm">Columns</summary><div>${zlCols(kind).filter(c=>c[0]!=='name').map(([k,l])=>`<label class="zl-o"><input type="checkbox" ${z.hide.has(k)?'':'checked'} onchange="ZL.col('${kind}','${k}',this.checked)"><span>${esc(l)}</span></label>`).join('')}</div></details>`:''}
    <div class="o-view-switch" role="group" aria-label="View">${vb('list','list','List')}${vb('board','grid','Board')}${vb('chart','chart','Chart')}</div></div>`;
}
function zlBody(kind,{rows}){
  const z=zl(kind), pages=Math.max(1,Math.ceil(rows.length/z.size));z.page=Math.min(z.page,pages);
  const part=rows.slice((z.page-1)*z.size,z.page*z.size);
  for(const id of z.sel)if(!crmRow(kind,id))z.sel.delete(id);
  const sel=z.sel.size?`<div class="zl-sel"><b>${z.sel.size} selected</b>${okBtn('Send email',`MK.from('${kind}')`,'btn-sm','send')}<select class="sel" aria-label="Set priority" onchange="ZL.prio('${kind}',this.value)"><option value="">Set priority…</option>${PRIV.LEVELS.map(l=>`<option>${l}</option>`).join('')}</select>
    ${crmBoss()&&salesmen().length?`<select class="sel" aria-label="Move to salesman" onchange="ZL.move('${kind}',this.value)"><option value="">Move to…</option>${salesmen().map(k=>`<option value="${esc(k)}">${crmWho(k)}</option>`).join('')}<option value="-">Office (no salesman)</option></select>`:''}<button type="button" data-ok class="link-btn" onclick="zl('${kind}').sel.clear();ZL.body('${kind}')">Clear</button></div>`:'';
  if(!rows.length)return sel+`<div class="ld-empty big">${zlRows(kind).length?'Nothing matches these filters.':kind==='leads'?'No opportunities yet.':'No customers yet. Click New to add the first one.'}</div>`;
  if(z.view==='board')return sel+zlBoard(kind,rows);
  if(z.view==='chart')return sel+zlChart(kind,rows);
  const cols=zlCols(kind).filter(c=>!z.hide.has(c[0]));
  return sel+`<div class="zl-scroll"><table class="zl-table"><thead><tr><th class="zl-ck"><input type="checkbox" aria-label="Select all on this page" ${part.every(x=>z.sel.has(x.id))?'checked':''} onchange="ZL.all('${kind}',this.checked)"></th>${cols.map(c=>`<th>${esc(c[1])}</th>`).join('')}<th></th></tr></thead><tbody>${part.map(x=>
    `<tr tabindex="0" data-id="${esc(x.id)}" class="${x.hold?.state==='Cancelled'?'is-off':''}" onclick="${crmOpen(kind,x.id)}" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()"><td class="zl-ck" onclick="event.stopPropagation()"><input type="checkbox" aria-label="Select ${esc(x.name)}" ${z.sel.has(x.id)?'checked':''} onchange="ZL.one('${kind}',${escapeArg(x.id)},this.checked)"></td>${cols.map(c=>`<td data-l="${esc(c[1])}" class="zc-${c[0]}">${c[2](x)}</td>`).join('')}<td class="zl-end">${x.partial?'':`<button type="button" class="zl-ic" title="Write a note" aria-label="Write a note on ${esc(x.name)}" onclick="event.stopPropagation();crmNote('${kind}',${escapeArg(x.id)})">${ic('edit')}</button>`}</td></tr>`).join('')}</tbody></table></div>
    <div class="zl-foot"><span>Total records <b>${rows.length}</b></span><select class="sel" aria-label="Records per page" onchange="ZL.size('${kind}',+this.value)">${[10,20,50,100].map(n=>`<option value="${n}"${n===z.size?' selected':''}>${n} per page</option>`).join('')}</select>
    <span class="zl-pg"><button type="button" data-ok class="btn btn-sm" aria-label="Previous page" ${z.page<2?'disabled':''} onclick="ZL.go('${kind}',-1)">‹</button>${(z.page-1)*z.size+1} – ${Math.min(rows.length,z.page*z.size)}<button type="button" data-ok class="btn btn-sm" aria-label="Next page" ${z.page>=pages?'disabled':''} onclick="ZL.go('${kind}',1)">›</button></span></div>`;
}
/* board: drag a card to another column (priority, lead stage, or salesman for the owner) */
function zlBoard(kind,rows){
  const z=zl(kind), can=[...(kind==='leads'?[['stage','Stage']]:[]),['priority','Priority'],...(isSalesman()?[]:[['owner','Salesman']])];
  const by=z.group&&can.some(c=>c[0]===z.group)?z.group:crmBoss()&&salesmen().length?'owner':can[0][0];
  const lanes=by==='stage'?[...new Set(['Initial','Ongoing',...rows.map(x=>x.stage)])].map(v=>[v,v]):by==='priority'?[...PRIV.LEVELS.map(l=>[l,l.toUpperCase()]),['','Not set']]:[...salesmen().map(k=>[k,ownerLabel(k)]),['','Office']];
  const drag=by!=='owner'||crmBoss();
  return `<div class="zl-by"><span>Columns</span>${can.map(([k,l])=>`<button type="button" data-ok class="mv-tab${by===k?' on':''}" onclick="ZL.set('${kind}','group','${k}')">${l}</button>`).join('')}${drag?`<span class="sub">Drag a card to another column${by==='owner'?' to give the contact to that salesman':''}.</span>`:''}</div>
  <div class="zl-board">${lanes.map(([v,l])=>{const list=rows.filter(x=>x[by]===v), sum=list.reduce((n,x)=>n+x.value,0);
    return `<section class="zl-lane" data-v="${esc(v)}" ${drag?`ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="ZL.drop(event,'${kind}','${by}',${escapeArg(v)})"`:''}><div class="zl-lane-h"><b>${esc(l)}</b><span>${list.length}${sum?' · '+esc(nfmt(sum,0))+' AED':''}</span></div>
      ${list.slice(0,60).map(x=>`<article class="zl-card" tabindex="0" role="button" data-id="${esc(x.id)}" ${drag&&!x.partial?`draggable="true" ondragstart="ZL.drag(event,${escapeArg(x.id)})"`:''} onclick="${crmOpen(kind,x.id)}" onkeydown="if(event.key==='Enter')this.click()"><b>${esc(x.name)}</b>${x.person||x.phone?`<span>${esc([x.person,x.phone].filter(Boolean).join(' · '))}</span>`:''}<div>${crmNextTag(x.next,x.what)}${crmLevel(x.priority)}${x.interests.slice(0,2).map(i=>`<span class="o-tag">${esc(i)}</span>`).join('')}${x.a.state!=='Active'?`<span class="o-tag">${x.a.state}</span>`:''}</div>${x.value?`<small>${esc(nfmt(x.value,0))} AED</small>`:''}</article>`).join('')||'<div class="ld-empty">Empty</div>'}${list.length>60?`<div class="ld-empty">and ${list.length-60} more: use the filters</div>`:''}</section>`;}).join('')}</div>`;
}
function zlChart(kind,rows){
  const bars=(title,f,names=x=>x||'Not set')=>{const m=new Map();for(const x of rows){const vs=[].concat(f(x));for(const v of vs.length?vs:[''])m.set(v,(m.get(v)||0)+1);}
    return `<div class="zl-ch"><h4>${esc(title)}</h4>${hbars([...m].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([v,n])=>({label:names(v),value:n})),{fmt:v=>nfmt(v,0)})}</div>`;};
  return `<div class="zl-charts">${bars('By priority',x=>x.priority)}${bars('By interest',x=>x.interests)}${kind==='leads'?bars('By stage',x=>x.stage)+bars('By source',x=>x.source):bars('By activity',x=>x.a.state)}${isSalesman()?'':bars('By salesman',x=>x.owner,v=>v?ownerLabel(v):'Office')}</div>`;
}
const ZL={
  body(kind){const b=$('#zl-body');if(b){b.innerHTML=zlBody(kind,zlFind(kind));stripWrites(b);}},
  redraw(kind){const b=$('#zl');if(!b||b.dataset.kind!==kind)return;b.classList.toggle('no-side',!zl(kind).side);b.innerHTML=zlInner(kind);stripWrites(b);},
  set(kind,k,v){const z=zl(kind);z[k]=v;if(k==='view')crmStore.set('view-'+kind,v);if(k==='side')crmStore.set('side',v?'1':'0');if(k==='sort')z.dir=1;z.page=1;this.redraw(kind);},
  tick(kind,g,v,on){const z=zl(kind);(z.f[g]||=new Set())[on?'add':'delete'](v);z.page=1;const s=$('.zl-side')?.scrollTop;this.redraw(kind);if($('.zl-side'))$('.zl-side').scrollTop=s;},
  clear(kind){zl(kind).f={};this.redraw(kind);},
  find(kind,k,el){const z=zl(kind);z[k]=el.value;z.page=1;if(k==='q')return this.body(kind);const at=el.selectionStart;this.redraw(kind);const n=$('.zl-fq');n.focus();n.setSelectionRange(at,at);},
  col(kind,k,on){const z=zl(kind);z.hide[on?'delete':'add'](k);crmStore.set('cols-'+kind,JSON.stringify([...z.hide]));this.body(kind);},
  size(kind,n){const z=zl(kind);z.size=n;z.page=1;crmStore.set('size',n);this.body(kind);},
  go(kind,d){zl(kind).page+=d;this.body(kind);},
  one(kind,id,on){zl(kind).sel[on?'add':'delete'](id);this.body(kind);},
  all(kind,on){const z=zl(kind);for(const id of z.ids.slice((z.page-1)*z.size,z.page*z.size))z.sel[on?'add':'delete'](id);this.body(kind);},
  drag(e,id){e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';},
  async drop(e,kind,by,v){e.preventDefault();e.currentTarget.classList.remove('over');const id=e.dataTransfer.getData('text/plain'), r=crmRow(kind,id);if(!r)return;
    if(by==='owner'){if(PRIV.lc(r.owner)!==v)await crmDo({op:'move',table:kind,id,to:v},crmName(kind,r)+' now belongs to '+(v?ownerLabel(v):'the office')+'.');return;}
    if(by==='stage'&&!['Initial','Ongoing'].includes(v))return toast(v==='Won'?'A lead is won with “Got a request”.':'Open the lead and click “Mark as lost”: the reason is needed.','warn');
    try{await commit(s=>{const x=(s[kind]||[]).find(y=>y.id===id);if(by==='stage'){need(leadOpen(x),'This lead is closed.');x.stage=v;}else if(v)x.priority=v;else delete x.priority;});crmDraw();}catch(err){toast(err.message,'bad');}},
  async prio(kind,v){const ids=new Set(zl(kind).sel);if(!v)return;try{await commit(s=>{for(const x of s[kind])if(ids.has(x.id)&&!x.partial&&!x.masked)x.priority=v;});zl(kind).sel.clear();crmDraw();toast('Priority saved.','ok');}catch(e){toast(e.message,'bad');}},
  move(kind,to){if(!to)return;const ids=[...zl(kind).sel], name=to==='-'?'the office':ownerLabel(to);
    confirmModal({title:'Move '+crmN(ids.length,'contact')+' to '+name+'?',message:'Their leads, requests and quotations move with them.',confirmText:'Move',onConfirm:async()=>{closeModal();
      try{for(const id of ids)await CLOUD.raw('POST',{op:'move',table:kind,id,to:to==='-'?'':to},'/crm');zl(kind).sel.clear();toast('Moved to '+name+'.','ok');}catch(e){toast(e.message,'bad');}
      await refreshCloudWorkspace(false);crmDraw();}});}
};
/* the owner's copy of every contact, as an Excel file; noted in the log */
async function crmDownload(){
  if(!crmBoss())return;
  const line=(t,r)=>{const p=t==='customers'?crmPerson(r):{name:r.contact||'',phone:r.phone||'',email:r.email||'',mobile:leadMobile(r)};return [crmName(t,r)||'',p.name,p.phone,p.mobile||'',p.email,r.priority||'',(r.interests||[]).join(', '),ownerLabel(r.owner)||'Office',(r.addedAt||r.at||'').slice(0,10)];};
  const cols=['Company','Contact','Phone','Personal number','Email','Priority','Interested in','Salesman','Added'];
  XLSX.save('AMBS_Contacts_'+todayISO(),[{name:'Customers',columns:cols,rows:state.customers.map(r=>line('customers',r))},{name:'Leads',columns:cols,rows:(state.leads||[]).map(r=>line('leads',r))},
    {name:'Project contacts',columns:['Customer','Project','Address','Contact','Phone','Personal number','Consultant'],rows:state.locations.filter(l=>l.ownerType==='customers').map(l=>[get(state,'customers',l.ownerId)?.name||'',l.name||'',l.address||'',l.contactName||'',l.contactPhone||'',siteMobile(l),l.consultant||''])}]);
  try{await crmAct({op:'export',what:'the contact list ('+state.customers.length+' customers, '+(state.leads||[]).length+' leads)'});}catch(e){console.warn('export log',e);}
}

/* ================= One contact: notes, next activity, email, postpone or cancel ================= */
function crmNote(table,id){
  const r=crmRow(table,id);if(!r)return;
  formModal('Call, visit or note · '+crmName(table,r),`<div class="form-grid">${area('What happened','text','')}${input('Next activity (optional)','next',crmPlus(7),{type:'date'})}${input('What to do then (optional)','nextWhat','',{extra:'maxlength="120" placeholder="e.g. Call to ask about the tower project"'})}</div>`+
    note('Empty the date when nothing more is planned. You get a reminder on that day.'),async f=>{
    const text=valOf(f,'text').slice(0,600), next=valOf(f,'next'), what=valOf(f,'nextWhat').slice(0,120);need(text,'Write what happened.');need(!next||isoDate(next),'Enter a valid date.');
    await commit(s=>{const x=(s[table]||[]).find(y=>y.id===id);need(x,'This contact no longer exists.');x.log=[...(x.log||[]),{at:now(),by:whoami(),text}].slice(-500);
      if(isSalesman()&&!mineRow(x)){x.owner=meKey();x.ownedAt=now();}   // a floating customer belongs to the salesman who works on it
      if(table==='customers'||leadOpen(x)){if(next){x.next=next;if(what)x.nextWhat=what;else delete x.nextWhat;}else{delete x.next;delete x.nextWhat;}}});
    return 'Saved.';},{text:'Save',page:false});
}
/* priority, interests and marketing can be changed at any time: they are the salesman's own opinion, not the contact */
function crmClass(table,id){
  const r=crmRow(table,id);if(!r)return;
  formModal('Priority and interests · '+crmName(table,r),`<div class="form-grid">${select('Priority','priority',PRIV.LEVELS.map(l=>[l,l.toUpperCase()]),r.priority||'',false,'Not set')}
    ${input('Interested in (separate with commas)','interests',(r.interests||[]).join(', '),{extra:'maxlength="600" list="crm-int" placeholder="e.g. Safety nets, Scaffolding"'})}<datalist id="crm-int">${crmInterests().map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    ${tick('Does not want marketing emails','noMail',r.noMail)}</div>`,async f=>{const p=valOf(f,'priority'), i=crmTags(valOf(f,'interests')), stop=checked(f,'noMail');
    await commit(s=>{const x=(s[table]||[]).find(y=>y.id===id);need(x,'This contact no longer exists.');if(p)x.priority=p;else delete x.priority;if(i.length)x.interests=i;else delete x.interests;if(stop)x.noMail=true;else delete x.noMail;});
    return 'Saved.';},{text:'Save',page:false});
}
function crmHoldAsk(table,id){
  const r=crmRow(table,id);if(!r)return;const name=crmName(table,r);
  formModal('Postpone or cancel · '+name,`<div class="form-grid">${select('What happens','state',[['Postponed','Postponed: we continue later'],['Cancelled','Cancelled: it will not happen']],'Postponed',true)}
    ${input('Continue on (for postponed)','until',crmPlus(30),{type:'date'})}${area('Reason (the owner reads it)','reason','')}</div>`,async f=>{
    const st=valOf(f,'state');await crmAct({op:'hold',table,id,state:st,reason:valOf(f,'reason'),until:st==='Postponed'?valOf(f,'until'):''});if(table==='locations')projectReload(id);return st+'.';},{text:'Save',page:false});
}
async function crmHoldOff(table,id){if(await crmDo({op:'hold',table,id,state:''},'Active again.')&&table==='locations')projectReload(id);}
const crmHoldNote=(table,r)=>r?.hold?`<div class="note warn crm-hold"><span><b>${esc(r.hold.state)}${r.hold.until?' until '+esc(fmtDate(r.hold.until)):''}</b> · ${esc(r.hold.reason)} <small>(${crmWho(r.hold.by)}, ${esc(stamp(r.hold.at))})</small></span>${okBtn('Make active again',`crmHoldOff('${table}',${escapeArg(r.id)})`)}</div>`:'';
/* write to one contact in Gmail, Outlook or the email program; noted on the contact */
const crmMailUrl=(via,{to='',cc='',bcc='',subject='',body=''})=>{const e=encodeURIComponent;
  return via==='Gmail'?`https://mail.google.com/mail/?view=cm&fs=1&to=${e(to)}${cc?'&cc='+e(cc):''}${bcc?'&bcc='+e(bcc):''}&su=${e(subject)}&body=${e(body)}`:
    via==='Outlook'?`https://outlook.office.com/mail/deeplink/compose?to=${e(to)}${cc?'&cc='+e(cc):''}${bcc?'&bcc='+e(bcc):''}&subject=${e(subject)}&body=${e(body)}`:
    `mailto:${e(to)}?${cc?'cc='+e(cc)+'&':''}${bcc?'bcc='+e(bcc)+'&':''}subject=${e(subject)}&body=${e(body)}`;};
function crmMail(table,id){
  const r=crmRow(table,id), p=table==='customers'?crmPerson(r):{name:r.contact||'',email:r.email||''};
  if(!p.email)return toast('This contact has no email yet. Add it first.','warn');
  formModal('Send email · '+crmName(table,r),`<div class="form-grid">${input('To','to',p.email,{full:true,extra:'readonly'})}${input('Subject','subject','',{full:true,extra:'maxlength="200" placeholder="e.g. Your project: safety nets offer"'})}${area('Message','body','Dear '+(p.name||'Sir / Madam')+',\n\n')}
    ${select('Write it in','via',same(['Gmail','Outlook','Email app']),crmStore.get('via','Gmail'),true)}</div>`+note('The email opens ready in Gmail or Outlook, from the account you are signed in to there. Press Send there.'),async f=>{
    const via=valOf(f,'via')||'Gmail', subject=valOf(f,'subject');need(subject,'Write the subject.');crmStore.set('via',via);
    window.open(crmMailUrl(via,{to:p.email,subject,body:f.elements.body.value}),'_blank','noopener');
    await crmAct({op:'mail',subject,via,to:[[table,id]]});return 'Opened in '+via+'.';},{text:'Open email',page:false});
}
/* what happened with this contact, newest first */
function crmTimeline(table,r){
  const ix=crmIndex(), out=[], push=(at,kind,title,text,by)=>{if(at)out.push({at:String(at),kind,title,text:text||'',by:by||''});};
  push(r.addedAt||r.ownedAt||r.at,'Change','Contact added','',ownerLabel(r.owner));
  for(const x of r.log||[])push(x.at,'Note','Call, visit or note',x.text+(x.stage?' → '+leadStage(x.stage):''),x.by);
  for(const v of ix.visits.get(r.id)||[])push(v.doneAt||v.startAt||v.date,'Visit',v.status==='Planned'?'Visit planned for '+fmtDate(v.date):v.status==='There'?'Arrived for the visit':v.status==='Done'?'Visited':'Visit '+v.status.toLowerCase()+(v.moved?' to '+fmtDate(v.moved):''),v.result||v.reason||v.purpose,ownerLabel(v.by));
  for(const m of ix.mails.get(r.id)||[])push(m.at,'Email','Email “'+m.subject+'”','written in '+m.via,ownerLabel(m.by));
  if(r.hold)push(r.hold.at,'Change',r.hold.state+(r.hold.until?' until '+fmtDate(r.hold.until):''),r.hold.reason,ownerLabel(r.hold.by));
  if(table==='customers'){
    for(const l of seen(state.leads))if(l.customerId===r.id)for(const x of l.log||[])push(x.at,'Note',oppName(l),x.text,x.by);
    for(const o of ix.sales.get(r.id)||[]){if(!(o.talks||[]).some(t=>t.kind==='request'))push(o.at,'Sale',(o.status==='Draft'?'Quotation ':'Order ')+o.no,'',o.by);
      for(const t of o.talks||[])push(t.at,'Sale',{request:'Customer request',sent:'Quotation sent · Rev '+t.rev,reply:'Customer answered',accepted:'Accepted'+(t.po?' · PO '+t.po:''),lost:'Declined: '+(t.reason||'')}[t.kind]||'Quotation',[o.no,t.note].filter(Boolean).join(' · '),t.by);}
    for(const l of ix.sites.get(r.id)||[]){push(l.addedAt,'File','Project '+l.name+' added','','');for(const [k,w] of [['drawings','Drawing'],['proposals','Proposal']])for(const d of l[k]||[])push(d.at,'File',w+' added to '+l.name,d.name,d.by);
      if(l.hold)push(l.hold.at,'Change','Project '+l.name+' '+l.hold.state.toLowerCase(),l.hold.reason,ownerLabel(l.hold.by));}
  }
  const mine=new Set([r.id,...(table==='customers'?ix.sales.get(r.id)||[]:[]).map(o=>o.id)]);
  for(const m of state.crmMsgs||[])if(m.ref&&mine.has(m.ref[1])){push(m.at,'Question','Question to '+ownerLabel(m.to),m.text,ownerLabel(m.by));if(m.answer)push(m.answer.at,'Question','Answer',m.answer.text,ownerLabel(m.to));}
  for(const x of state.crmLog||[])if(x.ref?.[1]===r.id&&['contact','owner','ask'].includes(x.kind)&&!/^Added /.test(x.text))push(x.at,'Change',x.text,'',ownerLabel(x.by));
  return out.sort((a,b)=>b.at.localeCompare(a.at));
}
/* the page of a customer, the way Odoo shows a contact: smart buttons on top, messages, notes and activities beside it */
const CRMR={cur:null,
  after(rec){
    Pipe.after();this.cur=null;if(!rec||!['masterView','companyView'].includes(rec.fn)||rec.args[0]!=='customers')return;
    if(isOps())return $('#view .o-cp-actions')?.querySelectorAll('button').forEach(b=>{if(/^(Delete|Archive|Statement)/.test(b.textContent.trim()))b.remove();});
    const id=rec.args[1], r=crmRow('customers',id), view=$('#view'), wrap=view.querySelector('.o-form-wrap'), sheet=wrap?.querySelector('.o-sheet');if(!r||!sheet)return;
    this.cur={t:'customers',id};const A=escapeArg(id), part=r.partial, boss=crmBoss(), p=crmPerson(r), cp=view.querySelector('.o-cp-actions');
    const row=sheet.querySelector('.co-smart-row');
    if(row&&!part){const add=(icon,n,t,k)=>`<button type="button" data-ok class="co-smart" onclick="Cust.open('${k}',${A})">${ic(icon)}<span><b>${esc(n)}</b><small>${t}</small></span></button>`;
      row.querySelectorAll('.co-smart').forEach(b=>{if(/^(Contacts|Sales orders|Item movements)$/.test(b.querySelector('small')?.textContent||''))b.remove();});
      row.insertAdjacentHTML('afterbegin',add('chart',Cust.opps(id).length,'Opportunities','opps')+add('invoice',Cust.sales(id).length,'Sales','sales')+add('pin',(crmIndex().visits.get(id)||[]).length,'Visits','visits'));}
    wrap.classList.add('od-wrap');const side=document.createElement('aside');side.className='od-chat';side.innerHTML=part?`<div class="od-log">${Chat.list('customers',r)}</div>`:Chat.html('customers',r);wrap.append(side);
    const top=document.createElement('div');top.className='cr-top';
    top.innerHTML=`<div class="cr-over">${crmHoldNote('customers',r)}${part?note('You see this customer because a project was shared with you. The contact belongs to '+ownerLabel(r.owner)+'.'):''}
      ${part?'':`<div class="cr-next"><div><small>Priority</small>${oppStars(r.priority)}</div>
        <div><small>Tags</small>${(r.interests||[]).map(i=>`<span class="od-tag">${esc(i)}</span>`).join(' ')||'<span class="sub">None</span>'}</div><button type="button" class="co-mini" onclick="crmClass('customers',${A})">Change</button></div>`}</div>`;
    const hero=sheet.querySelector(':scope > .co-strip')||sheet.querySelector(':scope > .co-hero,:scope > .o-rec-title');hero?hero.after(top):sheet.prepend(top);
    if(part)sheet.querySelectorAll('.co-acts,[data-studio]').forEach(e=>e.remove());
    // header buttons: the two things done every day stay visible, the rest is under Actions
    if(part)cp.querySelectorAll('button,details').forEach(b=>b.remove());
    else{
      const more=[['Log call',`crmNote('customers',${A})`],p.email?['Send email',`crmMail('customers',${A})`]:'',r.hold?'':['Postpone or cancel',`crmHoldAsk('customers',${A})`],
        isSalesman()&&!crmMay('customers',r)&&!crmAsked('customers',id)?['Ask to edit',`crmAsk('customers',${A})`]:'',boss&&salesmen().length?['Move to another salesman',`crmMove('customers',${A})`]:''].filter(Boolean);
      let gear=cp.querySelector('details.o-gear');if(!gear&&more.length){gear=document.createElement('details');gear.className='o-gear';gear.innerHTML=`<summary class="btn btn-sm" title="More actions">${ic('gear')}Actions</summary><div class="o-gear-menu" role="menu"></div>`;gear.addEventListener('click',e=>{if(e.target.closest('.o-gear-item'))gear.open=false;});cp.prepend(gear);}
      const menu=gear?.querySelector('.o-gear-menu');more.reverse().forEach(([l,a])=>menu.insertAdjacentHTML('afterbegin',okBtn(l,a).replace('class="btn btn-sm"','class="o-gear-item" role="menuitem"')));
      cp.querySelectorAll('button:not(.o-gear-item)').forEach(b=>{const t=b.textContent.trim();if(/^Statement of account/.test(t)&&menu){b.className='o-gear-item';menu.querySelector('.o-gear-sep')?menu.querySelector('.o-gear-sep').before(b):menu.append(b);}else if(t==='Edit')b.classList.remove('btn-primary');});
      cp.insertAdjacentHTML('afterbegin',button('New Quotation',`salesEdit('','',{customerId:${A}})`,'btn-sm btn-primary')+button('Log a visit',`crmVisitEdit({customerId:${A}})`,'btn-sm'));
    }
    if(!boss)view.querySelectorAll('button').forEach(b=>{if(/^Delete$/.test(b.textContent.trim())&&!r.guide){b.previousElementSibling?.matches('.o-gear-sep')&&b.previousElementSibling.remove();b.remove();}});   // contacts are never deleted by the team
    view.querySelectorAll('details.o-gear').forEach(g=>{if(!g.querySelector('.o-gear-item'))g.remove();});
    const ids=zl('customers').ids, at=ids.indexOf(id);
    if(at>=0&&ids.length>1)cp.insertAdjacentHTML('beforeend',`<span class="cr-pn"><button type="button" data-ok class="btn btn-sm" aria-label="Previous" ${at?'':'disabled'} onclick="${crmOpen('customers',ids[at-1]||id)}">‹</button><button type="button" data-ok class="btn btn-sm" aria-label="Next" ${at<ids.length-1?'':'disabled'} onclick="${crmOpen('customers',ids[at+1]||id)}">›</button></span>`);
  }
};
function crmMove(table,id){const r=crmRow(table,id);if(!r)return;
  formModal('Move to another salesman · '+crmName(table,r),`<div class="form-grid">${select('Give it to','to',[...salesmen().map(k=>[k,ownerLabel(k)]),['-','Office (no salesman)']],PRIV.lc(r.owner)||'-',true)}</div>`+(table==='customers'?note('The leads, requests and quotations of this customer move with it.'):''),
    async f=>{const to=valOf(f,'to');need(to,'Choose the salesman.');await crmAct({op:'move',table,id,to:to==='-'?'':to});return 'Moved.';},{text:'Move',page:false});}

/* ---- projects: share with the other salesman, ask to quote a project somebody else has ---- */
function crmShare(siteId){
  const l=get(state,'locations',siteId), c=get(state,'customers',l?.ownerId);if(!l)return;
  const have=l.sharedWith||[], rest=salesmen().filter(k=>k!==PRIV.lc(c?.owner)&&!have.includes(k));
  if(!rest.length&&!have.length)return toast('There is no other salesman to share it with.','warn');
  const chips=have.length?`<div class="crm-chips">${have.map(k=>`<span class="o-tag">${crmWho(k)}</span> <button type="button" data-ok class="link-btn" onclick="crmUnshare(${escapeArg(siteId)},${escapeArg(k)})">Stop sharing</button>`).join('')}</div>`:'';
  if(!rest.length)return infoModal('Assign project · '+l.name,chips+note('This project is shared with every salesman.'));
  formModal('Assign project · '+l.name,chips+`<div class="form-grid">${select('Share it with','to',rest.map(k=>[k,ownerLabel(k)]),rest[0],true)}</div>`+note('Both salesmen then see this project: its drawings, proposals, requests and quotations. The rest of the customer stays private.'),
    async f=>{const to=valOf(f,'to');need(to,'Choose the salesman.');await crmAct({op:'share',siteId,to,on:true});projectReload(siteId);return 'Shared with '+ownerLabel(to)+'.';},{text:'Assign',page:false});
}
async function crmUnshare(siteId,to){if(await crmDo({op:'share',siteId,to,on:false},'No longer shared.')){closeModal();projectReload(siteId);}}
function crmAskProject(){
  formModal('Ask to quote a project',`<div class="form-grid">${input('Customer (company name)','company','',{required:true,extra:'maxlength="120" placeholder="e.g. Skyline Contracting"'})}${input('Project','project','',{required:true,extra:'maxlength="120" placeholder="e.g. Dubai Hills Tower B"'})}${area('Why do you want to quote it?','reason','')}</div>`+
    note('For a project another salesman already works on. That salesman or the owner answers. If they agree, you both see the project.'),async f=>{
    await crmAct({op:'askProject',company:valOf(f,'company'),project:valOf(f,'project'),reason:valOf(f,'reason')});return 'Sent. You get a notification with the answer.';},{text:'Send request',page:false});
}
/* extra buttons and lines on the project popup */
function crmProjectTop(l){return crmHoldNote('locations',l)+((l.sharedWith||[]).length?`<div class="crm-chips"><span class="sub">Shared with</span>${l.sharedWith.map(k=>`<span class="o-tag">${crmWho(k)}</span>`).join('')}</div>`:'');}
function crmProjectActs(l){
  const c=get(state,'customers',l.ownerId), A=escapeArg(l.id);if(!c||c.partial||isOps())return '';
  return (c.owner&&(crmBoss()||isSalesman()&&mineRow(c))&&salesmen().length>1?okBtn('Assign',`crmShare(${A})`):'')+button('Log a visit',`closeModal();crmVisitEdit({customerId:${escapeArg(c.id)},siteId:${A}})`,'btn-sm')+button('New Quotation',`closeModal();salesEdit('','',{customerId:${escapeArg(c.id)},siteId:${A}})`,'btn-sm')+
    (l.hold?'':okBtn('Postpone or cancel',`crmHoldAsk('locations',${A})`));
}
/* ---- requests ---- */
const crmReqText=r=>r.type==='edit'?`edit the contact <b>${esc(r.name)}</b>`:r.type==='time'?`correct the hours of <b>${esc(fmtDate(r.day))}</b> to <b>${esc(r.in)} - ${esc(r.out)}</b>`:r.type==='off'?`have a day off: <b>${esc(fmtDate(r.from)+(r.to===r.from?'':' to '+fmtDate(r.to)))}</b>`:`quote the project <b>${esc(r.project)}</b> of <b>${esc(r.company)}</b>`;
const crmReqsFor=()=>(state.crmReqs||[]).filter(r=>r.status==='Waiting'&&(crmBoss()||r.type==='project'&&r.by!==meKey()));
function crmReqCards(list){
  return list.length?`<div class="rq">${list.map(r=>{const A=escapeArg(r.id), pick=r.type==='project'&&!r.siteId&&crmBoss(), w=x=>String(x||'').toLowerCase(), key5=w(r.project).slice(0,5);
    const hits=pick?state.locations.filter(l=>l.ownerType==='customers'&&l.active!==false).map(l=>({l,c:get(state,'customers',l.ownerId)})).filter(x=>x.c).map(x=>({...x,n:w(x.c.name+' '+x.l.name).includes(key5)?0:1})).sort((x,y)=>x.n-y.n||x.c.name.localeCompare(y.c.name)):[];
    return `<article class="rq-i"><div><b>${crmWho(r.by)}</b> asks to ${crmReqText(r)}<p>“${esc(r.reason)}”</p><small>${esc(stamp(r.at))}</small>${pick?`<label class="rq-pick">Which project is it?<select class="sel" id="rq-${esc(r.id)}"><option value="">Choose…</option>${hits.map(({l,c})=>`<option value="${esc(l.id)}">${esc(c.name+' · '+l.name)}</option>`).join('')}</select></label>`:''}</div>
      <div class="rq-b">${okBtn('Approve',`crmDecide(${A},true)`,'btn-sm btn-primary')}${okBtn('Deny',`crmDecide(${A},false)`)}</div></article>`;}).join('')}</div>`:'<div class="ld-empty big">No requests are waiting.</div>';
}
function crmDecide(id,yes){
  const box=document.getElementById('rq-'+id), siteId=box?.value;if(yes&&box&&!siteId)return toast('Choose which project it is.','warn');
  if(yes)return crmDo({op:'decide',id,yes:true,...(siteId?{siteId}:{})},'Approved.');
  formModal('Deny request',`<div class="form-grid">${area('Tell them why (optional)','note','')}</div>`,async f=>{await crmAct({op:'decide',id,yes:false,note:valOf(f,'note')});return 'Denied.';},{text:'Deny',page:false});
}
const crmReqTable=list=>table(['Request',...(isSalesman()?[]:['Salesman']),'Reason','Answer'],list.slice().reverse().slice(0,100).map(r=>[crmReqText(r).replace(/^./,c=>c.toUpperCase())+`<div class="sub">${esc(stamp(r.at))}</div>`,...(isSalesman()?[]:[crmWho(r.by)]),esc(r.reason),
  statusChip({Approved:'ok',Denied:'bad',Waiting:'warn'}[r.status],r.status)+`<div class="sub">${esc([r.until&&r.status==='Approved'?(r.until>now()?'you can edit until '+stamp(r.until):'the time is over'):'',r.note].filter(Boolean).join(' · '))}</div>`]),'No requests yet.');
function crmRequestsPage(){
  crmStore.set('req-seen',now());const me=meKey(), forMe=crmReqsFor();
  return head('Sales',TITLES.requests,button('Ask for a project','crmAskProject()','btn-primary'))+(forMe.length?panel('Waiting for your answer',crmReqCards(forMe)):'')+
    panel('Your requests',crmReqTable((state.crmReqs||[]).filter(r=>r.by===me)))+note('To change a locked contact, open it and click “Ask to edit”.');
}

/* ================= Daily visits and check-in ================= */
const crmShift=(who=meKey())=>(state.shifts||[]).find(x=>x.by===who&&!x.out&&x.day===todayISO());
const Vis={day:'',go(d){this.day=d;App.render();},by(n){this.go(new Date(Date.parse(this.day||todayISO())+n*864e5).toISOString().slice(0,10));}};
/* The result of a visit is one tap; the note is optional. A result also fills what comes after it: [name, days until the next activity, what to do, potential] */
const VISIT_RESULTS=[['Wants a quotation'],['Interested'],['Follow up later',7,'Call back'],['Nobody there',1,'Visit again'],['Not interested',0,'','Low']];
const visitResult=hint=>`<div class="full vr" data-done><div class="field full"><label>Result</label><div><div class="cw-types vr-list" role="radiogroup" aria-label="Result">${VISIT_RESULTS.map(([t])=>`<label><input type="radio" name="outcome" value="${t}"><span>${t}</span></label>`).join('')}</div>
  <label class="vr-quote" hidden><input type="checkbox" name="quote"> Make the quotation now</label>${hint?`<small class="sub">${hint}</small>`:''}</div></div>${field('Note (optional)','<textarea class="inp" name="result" aria-label="Note" rows="2" maxlength="350" placeholder="e.g. 20 nets for the 3rd floor"></textarea>',true)}</div>`;
const visitRead=f=>[f.querySelector('[name=outcome]:checked')?.value,valOf(f,'result')].filter(Boolean).join(': ');
function visitWire(form){
  const e=form.elements, level=e.level.value;let on='', auto=null;
  form.querySelectorAll('[name=outcome]').forEach(r=>r.addEventListener('click',()=>{
    if(on===r.value){r.checked=false;on='';}else on=r.value;   // a second tap takes it off again
    const x=VISIT_RESULTS.find(v=>v[0]===on)||[];if(auto){if(e.next.value===auto.next)e.next.value='';if(e.nextWhat.value===auto.what)e.nextWhat.value='';if(auto.level&&e.level.value===auto.level)e.level.value=level;}
    auto={next:x[1]?crmPlus(x[1]):'',what:x[2]||'',level:x[3]||''};if(auto.next&&!e.next.value){e.next.value=auto.next;if(!e.nextWhat.value)e.nextWhat.value=auto.what;}if(auto.level)e.level.value=auto.level;
    form.querySelector('.vr-quote').hidden=on!=='Wants a quotation';e.quote.checked=on==='Wants a quotation';}));
}
/* One form for the whole visit: a result = the visit is done; no result yet, or a later day = a visit that still has to be made. */
function crmVisitEdit(pre={}){
  const c=pre.customerId&&get(state,'customers',pre.customerId), l=pre.leadId&&crmRow('leads',pre.leadId), fixed=!!(c||l);
  const sitesOf=id=>(crmIndex().sites.get(id)||[]).filter(x=>x.active!==false&&!x.masked);
  const form=formModal('Log a visit'+(fixed?' · '+(c?.name||oppName(l)):''),`<div class="form-grid">${fixed?'':field('Customer','<div>'+coBox('customer','Customer',{id:'',placeholder:'Type a name, old or new'})+'</div>')}${field('Contact',`<input class="inp" name="contact" aria-label="Contact" maxlength="80" placeholder="Who you met" value="${esc(l?.contact||'')}">`)}
    ${field('Project','<select class="sel" name="site" aria-label="Project"></select>')}${input('Day','date',pre.date||todayISO(),{type:'date'})}
    ${visitResult('Not there yet? Leave it empty and add the result after the visit.')}
    <div class="full" data-later hidden>${input('Why you go (optional)','purpose','',{full:true,extra:'maxlength="300" placeholder="e.g. Measure the 3rd floor for safety nets"'})}</div>
    ${select('Potential','level',PRIV.LEVELS.map(x=>[x,x.toUpperCase()]),c?.priority||l?.priority||'Med',true)}${input('Potential value (AED, optional)','value',l?.value||'',{type:'number',extra:'min="0" step="1"'})}
    <div class="field" data-done>${input('Next activity (optional)','next','',{type:'date'})}</div><div class="field" data-done>${input('What to do then (optional)','nextWhat','',{extra:'maxlength="120"'})}</div></div>`,async f=>{
    const date=valOf(f,'date'), later=date>todayISO(), result=later?'':visitRead(f), at=(e,m)=>{const x=Error(m);x.at=e;throw x;};
    if(!fixed&&!lead&&!Combo.text(box).value.trim())at(Combo.text(box),'Choose the customer, or type a new name.');
    need(isoDate(date),'Choose the day.');if(!result&&date<todayISO())at(f.elements.result,'This day is over: choose the result.');
    // a name that is not in the list yet is added now: the customer, his contact and his project
    const man=valOf(f,'contact'), place=f.elements.site.value?'':valOf(f,'siteSearch');let who=c||null;
    if(!fixed&&!lead)who=await coNow(box);else if(place)who=await make();else who=who||cust();
    if(man&&who)await contactMake(who.id,{name:man});
    const site=place?(await siteMake(who.id,place)).id:valOf(f,'site');
    const to=c?{customerId:c.id}:lead?{leadId:lead.id}:{customerId:who.id}, point=result&&date===todayISO()?await crmPoint():{};
    await crmAct({op:'visitAdd',date,level:valOf(f,'level'),value:valOf(f,'value'),contact:man,purpose:later?valOf(f,'purpose'):'',...(result?{result,next:valOf(f,'next'),nextWhat:valOf(f,'nextWhat'),...point}:{}),...to,...(site?{siteId:site}:{}),...(typeof Guide!=='undefined'&&Guide.tagging()?{guide:true}:{})});
    if(result&&checked(f,'quote'))setTimeout(()=>salesEdit('','',{...to,...(site&&who?{siteId:site}:{})}),0);
    return later?'Visit planned for '+fmtDate(date)+'.':result?'Visit saved.':'Visit saved for today. Add the result after it, in Daily Visits.';},{text:'Save visit',page:false});
  /* the customer of this visit; make() adds a typed new one first */
  let lead=l||null;const box=form.querySelector('[data-pick=customer]'), ofLead=()=>lead&&(get(state,'customers',lead.customerId)||oppCustomer(lead.company));
  const cust=()=>c||(lead?ofLead():box?coOf(box):null)||null, make=async()=>cust()||(lead?coMake(lead.company):box?coNow(box):null);
  const sel=form.elements.site, man=subBox(form.elements.contact,{cust,make}), place=subBox(sel,{cust,make});place._late=true;
  const day=()=>{const later=valOf(form,'date')>todayISO();form.querySelectorAll('[data-done]').forEach(e=>{e.hidden=later;});form.querySelector('[data-later]').hidden=!later;};
  let last='';const sites=()=>{const id=cust()?.id||'', list=id?sitesOf(id):[], was=id===last?sel.value:pre.siteId||'';last=id;sel.innerHTML='<option value="">No project</option>'+list.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');sel.value=list.some(x=>x.id===was)?was:list.length===1?list[0].id:'';};
  if(box){
    // the open opportunities are under the customers in the same list
    box._more=w=>!w?[]:seen(state.leads).filter(x=>leadOpen(x)&&contactHas(x.company+' '+(x.title||''),w)).slice(0,3).map(x=>({html:`<span>${Combo.mark(oppName(x),w)}</span><small>Opportunity</small>`,go:()=>{const h=box.querySelector('input[type=hidden]');h.value=x.customerId||'';Combo.text(box).value=oppName(x);lead=x;man._clear();form.elements.contact.value=x.contact||'';if(x.value)form.elements.value.value=x.value;sites();Combo.arrow(box);}}));
    box.addEventListener('change',e=>{if(e.target.name!=='customer')return;const id=e.target.value, moved=id!==last;lead=null;if(moved&&(id||last)){man._clear();if(box._person)form.elements.contact.value=box._person.name;if(last)place._clear();}else if(box._person)form.elements.contact.value=box._person.name;
      const p=get(state,'customers',id)?.priority;if(p)form.elements.level.value=p;sites();});
    box.addEventListener('input',()=>{lead=null;});
  }
  form.addEventListener('change',e=>{if(e.target.name==='date')day();});day();sites();
  visitWire(form);if(!fixed)setTimeout(()=>Combo.text(box).focus(),60);
  return form;
}
async function crmArrive(id,btn){btn.disabled=true;btn.textContent='Finding your location…';const at=await crmPoint();if(!await crmDo({op:'visitStart',id,...at},'Arrival saved.'))crmDraw();}
function crmVisitDone(id){
  const v=(state.visits||[]).find(x=>x.id===id);if(!v)return;
  const form=formModal('Visit done · '+v.company,`<div class="form-grid">${visitResult('')}${select('Potential now','level',PRIV.LEVELS.map(x=>[x,x.toUpperCase()]),v.level,true)}${input('Next activity (optional)','next','',{type:'date'})}${input('What to do then (optional)','nextWhat','',{extra:'maxlength="120"'})}</div>`,
    async f=>{const result=visitRead(f);need(result.length>2,'Choose the result.');const at=v.startPoint?{}:await crmPoint();await crmAct({op:'visitDone',id,result,level:valOf(f,'level'),next:valOf(f,'next'),nextWhat:valOf(f,'nextWhat'),...at});if(checked(f,'quote'))setTimeout(()=>salesEdit('','',v.leadId?{leadId:v.leadId}:v.customerId?{customerId:v.customerId,...(v.siteId?{siteId:v.siteId}:{})}:null),0);return 'Visit saved.';},{text:'Save result',page:false});
  visitWire(form);
}
function crmVisitSkip(id){
  const v=(state.visits||[]).find(x=>x.id===id);if(!v)return;
  formModal('Postpone or cancel the visit · '+v.company,`<div class="form-grid">${select('What happens','kind',[['Postponed','Postpone to another day'],['Cancelled','Cancel the visit']],'Postponed',true)}${input('New day (for postpone)','date',crmPlus(1),{type:'date'})}${area('Reason (the owner reads it)','reason','')}</div>`,
    async f=>{await crmAct({op:'visitSkip',id,kind:valOf(f,'kind'),date:valOf(f,'date'),reason:valOf(f,'reason')});return 'Saved.';},{text:'Save',page:false});
}
const crmVisitChip=v=>statusChip({Planned:'info',There:'warn',Done:'ok',Postponed:'warn',Cancelled:'bad'}[v.status],v.status==='There'?'There now':v.status);
/* the number of the person of a visit, one tap away */
const visitTel=v=>{if(!v.contact)return '';const l=v.leadId&&crmRow('leads',v.leadId), c=get(state,'customers',v.customerId||l?.customerId), p=personOf(c,v.contact), n=waBest(p)||(l&&contactLow(l.contact)===contactLow(v.contact)?leadMobile(l)||l.phone:'');return n?`<div>${Lists.tel(n)}</div>`:'';};
function crmVisitCard(v){
  const A=escapeArg(v.id), site=v.siteId&&get(state,'locations',v.siteId), open=['Planned','There'].includes(v.status), go=v.leadId?crmOpen('leads',v.leadId):v.customerId?crmOpen('customers',v.customerId):'';
  return `<article class="vs vs-${v.status.toLowerCase()}"><div class="vs-m"><div>${crmLevel(v.level)} ${go?`<button type="button" class="link-btn" onclick="${v.leadId?'':"App.go('customers');"}${go}"><b>${esc(v.company)}</b></button>`:`<b>${esc(v.company)}</b>`} ${crmVisitChip(v)}</div>
    <span>${esc([v.date===todayISO()?'':fmtDate(v.date),v.contact,site?.name,v.purpose,v.value?nfmt(v.value,0)+' AED':''].filter(Boolean).join(' · ')||'No purpose written')}</span>${v.result||v.reason?`<p>${esc(v.result||v.reason)}</p>`:''}${open?visitTel(v):''}${v.startAt?`<small>Arrived ${esc(crmTime(v.startAt))} ${crmMapLink(v.startPoint)}</small>`:''}</div>
    ${open?`<div class="vs-b">${v.status==='Planned'&&v.date<=todayISO()?button('I am here',`crmArrive(${A},this)`,'btn-sm'):''}${v.date<=todayISO()?button('Visit done',`crmVisitDone(${A})`,'btn-sm btn-primary'):''}${small('Postpone or cancel',`crmVisitSkip(${A})`)}</div>`:''}</article>`;
}
const crmPot=list=>list.filter(v=>!['Cancelled','Postponed'].includes(v.status)).reduce((n,v)=>n+(v.value||0),0);
function crmVisitsPage(){return isSalesman()?crmMyVisits():crmTeamDay();}
function crmMyVisits(){
  const T=todayISO(), all=(state.visits||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)), open=v=>['Planned','There'].includes(v.status);
  const today=all.filter(v=>v.date===T), late=all.filter(v=>v.date<T&&open(v)), next=all.filter(v=>v.date>T&&open(v)), past=all.filter(v=>v.date<T&&!open(v)).reverse(), pot=crmPot(today);
  return head('Overview',TITLES.visits,button('Log a visit','crmVisitEdit()','btn-primary','plus'))+crmClockCard()+
    `<div class="ld-stats"><div><b>${today.length}</b><span>visits today</span></div><div><b>${today.filter(v=>v.status==='Done').length}</b><span>done</span></div><div><b>${pot?esc(nfmt(pot,0))+' AED':'—'}</b><span>potential today</span></div><div><b>${today.filter(v=>v.level==='High').length}</b><span>high potential</span></div></div>`+
    ckTwo((late.length?panel('Not closed yet: write the result or the reason',late.map(crmVisitCard).join('')):'')+panel('Today',today.map(crmVisitCard).join('')||'<div class="ld-empty big">No visits today yet. Click “Log a visit”.</div>'),
    next.length?panel('Next visits',next.slice(0,20).map(crmVisitCard).join('')):'')+(past.length?panel('Past visits',crmVisitTable(past.slice(0,60))):'');
}
const crmVisitTable=(rows,who=false)=>table(['Day',...(who?['Salesman']:[]),'Visit to','Potential','Status','Result or reason'],rows.map(v=>[esc(fmtDate(v.date)),...(who?[crmWho(v.by)]:[]),`<b>${esc(v.company)}</b><div class="sub">${esc([v.contact,v.purpose].filter(Boolean).join(' · '))}</div>`,crmLevel(v.level)+(v.value?` <span class="sub">${esc(nfmt(v.value,0))} AED</span>`:''),
  crmVisitChip(v)+(v.startAt?`<div class="sub">${esc(crmTime(v.startAt))} ${crmMapLink(v.startPoint||v.donePoint)}</div>`:v.donePoint?`<div class="sub">${crmMapLink(v.donePoint)}</div>`:''),esc(v.result||v.reason||'—')+(v.moved?`<div class="sub">moved to ${esc(fmtDate(v.moved))}</div>`:'')]),'No visits on this day.');
/* the owner's view of one day: who checked in where, and every visit with its result or reason */
function crmTeamDay(){
  const T=todayISO(), D=Vis.day||T, people=salesmen(), sh=(state.shifts||[]).filter(x=>x.day===D), vs=(state.visits||[]).filter(v=>v.date===D), hours=x=>x?.out?(Date.parse(x.out)-Date.parse(x.in))/36e5:0;
  const from=crmPlus(-6), wk=people.map(k=>{const v=(state.visits||[]).filter(x=>x.by===k&&x.date>=from&&x.date<=T), s=(state.shifts||[]).filter(x=>x.by===k&&x.day>=from), c=n=>v.filter(x=>x.status===n).length;
    return [`<b>${crmWho(k)}</b>`,esc(new Set(s.map(x=>x.day)).size),esc(nfmt(s.reduce((n,x)=>n+hours(x),0),1)),esc(c('Done')),esc(c('Postponed')),esc(c('Cancelled')),esc(nfmt(crmPot(v),0))];});
  const pts=[...sh.flatMap(x=>[x.inAt&&[x.inAt,ownerLabel(x.by)+' checked in '+crmTime(x.in)],x.outAt&&[x.outAt,ownerLabel(x.by)+' checked out '+crmTime(x.out)]]),...vs.map(v=>(v.startPoint||v.donePoint)&&[v.startPoint||v.donePoint,ownerLabel(v.by)+' at '+v.company+' '+crmTime(v.startAt||v.doneAt)])].filter(Boolean);
  if(pts.length)setTimeout(()=>crmMap(pts));
  return head('Sales',TITLES.visits)+`<div class="zl-by vs-nav"><button type="button" data-ok class="btn btn-sm" aria-label="Day before" onclick="Vis.by(-1)">‹</button><input type="date" class="inp" aria-label="Day" value="${esc(D)}" onchange="if(this.value)Vis.go(this.value)"><button type="button" data-ok class="btn btn-sm" aria-label="Day after" onclick="Vis.by(1)">›</button>${D===T?'':'<button type="button" data-ok class="btn btn-sm" onclick="Vis.go(\'\')">Today</button>'}</div>`+
    (people.length?panel('Visits',crmVisitTable(vs,true))+
      panel('Last 7 days',table(['Salesman','Days at work','Hours','Visits done','Postponed','Cancelled','Potential (AED)'],wk))+(pts.length?'<section class="card"><div class="card-head"><div class="card-title">Where they were</div></div><div id="crm-map" class="crm-map"></div></section>':''):note('No salesmen yet. Give a person the role Sales in Settings → Users & sign-ins.'));
}
async function crmMap(pts){
  const box=$('#crm-map');if(!box)return;let L;try{L=await loadLeaflet();}catch{box.innerHTML='<div class="ld-empty">The map could not load.</div>';return;}if(!box.isConnected)return;
  const map=L.map(box).setView([25.2,55.3],9);baseTiles(L,map);const ms=pts.map(([p,t])=>L.circleMarker([p.lat,p.lng],{radius:8,color:'#fff',weight:2,fillColor:'#b02a2a',fillOpacity:1}).addTo(map).bindTooltip(esc(t)));
  map.fitBounds(L.latLngBounds(ms.map(m=>m.getLatLng())).pad(.3),{maxZoom:14});
}

/* ================= Marketing: one email to many contacts ================= */
const MK={f:{kind:'',level:'',interest:'',owner:''},pick:null,off:new Set(),subject:'',body:'Dear Sir / Madam,\n\n\n\nBest regards,\nAM Building Solutions\n\nTo stop receiving these emails, reply STOP.',bad:new Map(),checked:false,
  set(k,v){this.f[k]=v;this.pick=null;App.render();},
  from(kind){this.pick=new Set(zl(kind).sel);this.off.clear();zl(kind).sel.clear();App.go('marketing');},
  all(){const out=[], had=new Set();
    for(const kind of ['customers','leads'])for(const x of zlRows(kind)){
      if(x.partial||kind==='leads'&&(x.stage==='Won'||x.stage==='Lost')||this.pick&&!this.pick.has(x.id))continue;
      if(!this.pick&&(this.f.kind&&this.f.kind!==kind||this.f.level&&x.priority!==this.f.level||this.f.interest&&!x.interests.includes(this.f.interest)||this.f.owner&&x.owner!==this.f.owner))continue;
      const email=x.email.trim().toLowerCase();out.push({...x,email,skip:!email?'No email':x.noMail?'Does not want marketing':x.hold?.state==='Cancelled'?'Cancelled':had.has(email)?'Same email as another contact':this.bad.get(email)||''});if(email)had.add(email);}
    return out;},
  list(){return this.all().filter(x=>!x.skip&&!this.off.has(x.id));},
  tick(id,on){this.off[on?'delete':'add'](id);const b=$('#mk-send');if(b)b.innerHTML=this.sendHtml();},
  async check(btn){btn.disabled=true;const rows=this.all().filter(x=>x.email);let i=0,n=0;this.bad.clear();
    await Promise.all([...Array(4)].map(async()=>{while(i<rows.length){const x=rows[i++], r=await crmMailState(x.email);if(!r.ok)this.bad.set(x.email,r.reason==='typo'?'Wrong? '+r.typo:'Does not exist');btn.textContent='Checked '+(++n)+' of '+rows.length;}}));
    this.checked=true;App.render();toast(this.bad.size?crmN(this.bad.size,'email')+' cannot receive mail. Correct them on the contact.':'All emails look right.',this.bad.size?'warn':'ok');},
  sendHtml(){const l=this.list(), size=40, n=Math.ceil(l.length/size);if(!l.length)return '<div class="ld-empty">Nobody is selected.</div>';
    return `<p class="sub">${crmN(l.length,'contact')} in ${crmN(n,'email')}, ${size} contacts each at most. The addresses go in BCC, so nobody sees the others.</p>`+[...Array(n).keys()].map(i=>`<div class="mk-b"><b>${i*size+1} – ${Math.min(l.length,(i+1)*size)}</b>${['Gmail','Outlook','Email app'].map(v=>okBtn(v,`MK.open(${i},'${v}',this)`)).join('')}${okBtn('Copy addresses',`MK.copy(${i})`)}</div>`).join('');},
  part(i){return this.list().slice(i*40,i*40+40);},
  async copy(i){try{await navigator.clipboard.writeText(this.part(i).map(x=>x.email).join('; '));toast('Addresses copied. Paste them in the BCC line.','ok');}catch{toast('The browser did not allow copying.','warn');}},
  async open(i,via,btn){const r=this.part(i);if(!this.subject.trim()){$('#mk-subject')?.focus();return toast('Write the subject first.','warn');}
    const bcc=r.map(x=>x.email), url=crmMailUrl(via,{bcc:bcc.join(','),subject:this.subject,body:this.body});
    if(url.length>7500)return toast('The message is too long for this way of sending. Shorten it, or copy the addresses.','warn');
    navigator.clipboard?.writeText(bcc.join('; ')).catch(()=>{});
    if(via==='Email app')location.href=url;else window.open(url,'_blank','noopener');
    btn.classList.add('on');btn.textContent=via+' ✓';
    toast('Opened in '+via+'. If the BCC line is empty there, paste: the addresses are copied.','ok');
    try{await CLOUD.raw('POST',{op:'mail',subject:this.subject.trim(),via,to:r.map(x=>[x.kind,x.id])},'/crm');}catch(e){toast(e.message,'bad');}}
};
function crmMarketingPage(){
  const rows=MK.all(), f=MK.f, good=rows.filter(x=>!x.skip), opt=(list,sel,first)=>`<option value="">${esc(first)}</option>`+list.map(([v,l])=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(l)}</option>`).join('');
  const ints=[...new Set([...seen(state.customers),...seen(state.leads)].flatMap(r=>r.interests||[]))].sort(), sent=(state.crmMail||[]).slice().reverse();
  return head('Sales',TITLES.marketing,okBtn('Check all emails','MK.check(this)',''))+
    `<div class="mkt"><section class="card"><div class="card-head"><div class="card-title">1 · Who gets it</div><span class="pill-legend">${good.length} of ${rows.length}</span></div>
      <div class="zl-by">${MK.pick?`<span class="o-tag">${crmN(MK.pick.size,'contact')} you selected</span><button type="button" data-ok class="link-btn" onclick="MK.pick=null;App.render()">Choose by filter instead</button>`:`<select class="sel" aria-label="Contacts" onchange="MK.set('kind',this.value)">${opt([['customers','Customers'],['leads','Leads']],f.kind,'Customers and leads')}</select>
        <select class="sel" aria-label="Priority" onchange="MK.set('level',this.value)">${opt(PRIV.LEVELS.map(l=>[l,l.toUpperCase()]),f.level,'Every priority')}</select><select class="sel" aria-label="Interest" onchange="MK.set('interest',this.value)">${opt(ints.map(x=>[x,x]),f.interest,'Every interest')}</select>
        ${isSalesman()?'':`<select class="sel" aria-label="Salesman" onchange="MK.set('owner',this.value)">${opt(salesmen().map(k=>[k,ownerLabel(k)]),f.owner,'All salesmen')}</select>`}`}</div>
      <div class="mk-list">${rows.slice().sort((a,b)=>!!a.skip-!!b.skip).slice(0,400).map(x=>`<label class="zl-o${x.skip?' off':''}"><input type="checkbox" ${x.skip?'disabled':MK.off.has(x.id)?'':'checked'} onchange="MK.tick(${escapeArg(x.id)},this.checked)"><span><b>${esc(x.name)}</b> ${esc(x.email)}</span>${x.skip?`<em class="bad">${esc(x.skip)}</em>`:MK.checked?'<em>ok</em>':''}</label>`).join('')||'<div class="ld-empty">No contacts match.</div>'}</div></section>
    <section class="card"><div class="card-head"><div class="card-title">2 · Your message</div></div><div class="mk-f"><label>Subject<input class="inp" id="mk-subject" maxlength="200" value="${esc(MK.subject)}" oninput="MK.subject=this.value" placeholder="e.g. New safety nets in stock"></label><label>Message<textarea class="inp" rows="11" oninput="MK.body=this.value">${esc(MK.body)}</textarea></label></div>
      <div class="card-head"><div class="card-title">3 · Send</div></div><div id="mk-send" class="mk-f">${MK.sendHtml()}</div></section></div>`+
    note('AMBS prepares the email and opens it in your own Gmail or Outlook; you press Send there. “Check all emails” finds typing mistakes and addresses whose company receives no mail. Whether one person’s mailbox still exists is only known when an email comes back.')+
    panel('Sent before',table(['When','By','Subject','Contacts','With'],sent.map(m=>[esc(stamp(m.at)),crmWho(m.by),`<b>${esc(m.subject)}</b>`,esc(m.to.length===1?crmName(m.to[0][0],crmRow(...m.to[0]))||'1':m.to.length),esc(m.via)]),'No emails yet.'));
}

/* ================= Sales control: the owner's page ================= */
const Ctl={tab:'requests',kind:'',who:'',people:null,vault:null,err:'',set(k,v){this[k]=v;App.render();},
  async load(){if(CLOUD.demo||this.people||this.err||this.busy)return;this.busy=true;try{[this.people,this.vault]=(await Promise.all(['/people','/vault'].map(p=>CLOUD.raw('POST',{},p)))).map(r=>r.data);}catch(e){this.err=e.message;}this.busy=false;if((App.route==='control'&&this.tab==='contacts'||App.route==='users')&&!_modalStack)App.render();},
  renew(){if(!this.people)return;this.people=null;this.load();},   // somebody switched a sign-in on or off
  async access(email,on){try{await CLOUD.raw('POST',{email,on},'/access');this.people=null;await this.load();toast(on?'Sign-in is on again.':'Sign-in is switched off.','ok');}catch(e){toast(e.message,'bad');}},
  saveVault(){const live={customers:new Set(state.customers.map(r=>r.id)),leads:new Set((state.leads||[]).map(r=>r.id)),locations:new Set(state.locations.map(r=>r.id))};
    XLSX.save('AMBS_Contact_vault_'+todayISO(),[{name:'Protected copy',columns:['Kind','Name','Contact','Phone','Email','Salesman','Last change','Still in AMBS'],rows:(this.vault||[]).map(x=>{const d=x.data||{};return [{customers:'Customer',leads:'Lead',locations:'Project'}[x.kind]||x.kind,d.name||d.company||'',d.contact||d.contactName||'',d.phone||d.contactPhone||'',d.email||'',ownerLabel(d.owner)||'',String(x.at).slice(0,16).replace('T',' '),live[x.kind]?.has(x.id)?'yes':'no'];})}]);
    crmAct({op:'export',what:'the protected copy of the contact list'}).catch(()=>{});}};
const CTL_KIND={contact:'Contacts',owner:'Owner decisions',ask:'Requests',hold:'Postponed, cancelled',sale:'Quotations, orders',stage:'Lead stages',project:'Projects',visit:'Visits',time:'Check in and out',mail:'Emails',security:'Downloads'};
function crmControlPage(){
  if(!crmBoss())return note('Only the owner and the administrator can open this page.');
  const wait=crmReqsFor(), tab=(k,l,n)=>`<button type="button" data-ok class="mv-tab${Ctl.tab===k?' on':''}" onclick="Ctl.set('tab','${k}')">${l}${n?` <b>${n}</b>`:''}</button>`, t=crmT();
  let body='';
  if(Ctl.tab==='requests')body=crmReqCards(wait)+'<h4 class="erp-sub-head">Answered</h4>'+crmReqTable((state.crmReqs||[]).filter(r=>r.status!=='Waiting'));
  else if(Ctl.tab==='goals')body=Goal.tab();
  else if(Ctl.tab==='contacts'){body=crmLeaver();setTimeout(()=>Ctl.load());}
  else if(Ctl.tab==='log'){const all=(state.crmLog||[]).slice().reverse(), rows=all.filter(x=>(!Ctl.kind||x.kind===Ctl.kind)&&(!Ctl.who||x.by===Ctl.who));
    body=`<div class="zl-by"><select class="sel" aria-label="Person" onchange="Ctl.set('who',this.value)"><option value="">Everyone</option>${[...new Set(all.map(x=>x.by))].map(k=>`<option value="${esc(k)}"${Ctl.who===k?' selected':''}>${crmWho(k)}</option>`).join('')}</select><select class="sel" aria-label="Kind" onchange="Ctl.set('kind',this.value)"><option value="">Everything important</option>${Object.entries(CTL_KIND).map(([k,l])=>`<option value="${k}"${Ctl.kind===k?' selected':''}>${esc(l)}</option>`).join('')}</select></div>`+
      table(['When','Who','What happened'],rows.slice(0,400).map(x=>[esc(stamp(x.at)),`<b>${crmWho(x.by)}</b>`,esc(x.text)]),'Nothing important yet.');}
  else body=`<form onsubmit="event.preventDefault();crmTimes(this)"><div class="form-grid">${input('Sleeping after (days without contact)','sleep',t.sleep,{type:'number',extra:'min="1"'})}${input('Floating after (days without contact)','float',t.float,{type:'number',extra:'min="2"'})}${input('Quotation warning after (days without update)','quote',t.quote,{type:'number',extra:'min="1"'})}${input('A salesman can edit a new contact for (hours)','edit',t.edit,{type:'number',extra:'min="1"'})}${input('Work starts at (a later check-in is late)','start',ckHours().start,{type:'time'})}${input('Work ends at','end',ckHours().end,{type:'time'})}</div>
      <button class="btn btn-primary" data-ok type="submit">Save</button></form>`+note('Sleeping: the salesman gets warnings. Floating: every salesman sees the customer, they all get a notification, and the first one who works on it owns it.');
  return head('Super admin',TITLES.control)+`<section class="card"><div class="mv-tabs">${tab('requests','Requests',wait.length)}${tab('goals','Targets')}${tab('contacts','Contact list')}${tab('log','What changed')}${tab('times','Time limits')}</div><div class="ctl">${body}</div></section>`+(Ctl.tab==='contacts'?salesTeamPanel():'');
}
async function crmTimes(f){const v=k=>Number(f.elements[k].value);await crmDo({op:'times',sleep:v('sleep'),float:v('float'),quote:v('quote'),edit:v('edit'),start:f.elements.start.value,end:f.elements.end.value},'Saved.');}
function crmLeaver(){
  const people=Ctl.people?.members||[], last=new Map();for(const x of Ctl.people?.signins||[])if(!last.has(x.email))last.set(x.email,x);
  const vault=Ctl.vault||[], device=a=>/iPhone|iPad/.test(a)?'iPhone':/Android/.test(a)?'Android':/Windows/.test(a)?'Windows':/Mac/.test(a)?'Mac':'';
  return `<div class="ctl-c"><div><b>${state.customers.length+(state.leads||[]).length}</b> contacts are in AMBS. Only the owner and the administrator can delete or download them.${vault.length?` The protected copy holds ${vault.length}, also deleted ones.`:''}</div>${okBtn('Download contacts','crmDownload()','btn-sm btn-primary','download')}${vault.length?okBtn('Download protected copy','Ctl.saveVault()'):''}</div>
    <h4 class="erp-sub-head">Give contacts to another salesman</h4><div class="zl-by"><span>Drag them on the board:</span>${['customers','leads'].map(k=>okBtn(TITLES[k],`zl('${k}').view='board';zl('${k}').group='owner';App.go('${k}')`)).join('')}<span>or</span>${okBtn('Move everything of one salesman','crmHandover()')}</div>
    <h4 class="erp-sub-head">When somebody leaves</h4><p class="sub">1. Move everything to the other salesman. 2. Switch off the sign-in. The contacts, drawings and quotations stay.</p>`+
    (CLOUD.demo?note('Sign-ins are managed on the website.'):Ctl.err?note(Ctl.err,'warn'):people.length?table(['Person','Role','Last sign-in','Sign-in'],people.map(p=>{const s=last.get(p.email);return [`<b>${esc(p.name||p.email)}</b><div class="sub">${esc(p.email)}</div>`,esc({owner:'Owner',admin:'Administrator',staff:roleOf(state,p.email)||'Staff'}[p.role]||p.role),s?esc(stamp(s.at))+`<div class="sub">${esc([device(s.agent),s.ip].filter(Boolean).join(' · '))}</div>`:'—',
      p.role==='staff'?(p.enabled?okBtn('Switch off',`Ctl.access(${escapeArg(p.email)},false)`):statusChip('bad','Off')+' '+okBtn('Switch on',`Ctl.access(${escapeArg(p.email)},true)`)):statusChip('ok','On')];})):'<div class="ld-empty">Reading…</div>');
}
function crmHandover(){
  const list=[...new Set([...salesmen(),...state.customers.map(c=>PRIV.lc(c.owner))])].filter(Boolean).map(k=>[k,ownerLabel(k)]);
  formModal('Move everything',`<div class="form-grid">${select('From','from',list,'',true,'Choose…')}${select('To','to',[...salesmen().map(k=>[k,ownerLabel(k)]),['-','Office (no salesman)']],'-',true)}</div>`+note('All customers, leads, requests and quotations get the new salesman.'),async f=>{
    const to=valOf(f,'to'), from=valOf(f,'from');need(from,'Choose from whom.');need(to,'Choose to whom.');await crmAct({op:'handover',from,to:to==='-'?'':to});return 'Everything was moved.';},{text:'Move everything',page:false});
}

/* ================= Contact tree (owner and administrators) =================
   Read from top to bottom: the company, the salesmen, the contacts of the chosen salesman, and under the contact that is open
   its projects, quotations, files, people and visits. One click goes one step down; nothing scrolls sideways. */
const TREE_COLORS=[['#e5484d','#ff8f6b'],['#3b82f6','#5cc8ff'],['#8b5cf6','#d08bff'],['#10a37f','#6fe0b0'],['#f08c00','#ffc857']];
const TREE_IC={
  building:'<path d="M4 21V6l8-3v18M12 9l8 3v9M7 9h2M7 13h2M7 17h2M15.500 14h1.500M15.500 17.500h1.500M2 21h20"/>',
  lead:'<path d="M4 5h16l-6 8v6l-4 2v-8z"/>',pin:'<path d="M12 21s7-6.300 7-11.500a7 7 0 10-14 0C5 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',file:'<path d="M4 7a2 2 0 012-2h4l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2z"/>',
  person:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20a7.500 7.500 0 0115 0"/>',visit:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',down:'<path d="M6 9l6 6 6-6"/>'};
const treeIc=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TREE_IC[k]||TREE_IC.doc}</svg>`;
const Tree={who:null,open:'',q:'',more:{},
  start(){const p=treePeople();if(this.who===null||this.who&&!p.includes(this.who==='-'?'':this.who))this.who=p.length?p[0]||'-':'';},
  set(k){this.who=k;this.open='';this.draw();},
  find(v){this.q=v;this.open='';this.draw();},
  /* open or close one contact; its branch appears under it */
  show(id){this.open=this.open===id?'':id;this.draw();const e=[...document.querySelectorAll('.ct-c')].find(x=>x.dataset.k===id);e?.focus({preventScroll:true});
    if(this.open){const d=document.querySelector('.ct-d');if(d&&d.getBoundingClientRect().bottom>innerHeight)e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}},
  draw(){const box=document.querySelector('.ct');if(box)box.innerHTML=treeHtml();},
  go(kind,id,id2){
    if(kind==='customers'){App.go('customers');masterView('customers',id);}else if(kind==='leads')pipeOpen('leads',id);
    else if(kind==='project')projectView(id);else if(kind==='sales'){App.go('sales');salesView(id);}
    else if(kind==='visits'){Vis.day=id;App.go('visits');}else if(kind==='file')fileOpen('locations',id,...id2.split('|'));},
  /* the demo data of the whole system (demo.js): also the button in Settings */
  full:()=>state.suppliers.some(r=>r.demo),
  demo(on){
    let used=[];if(!on)try{used=AMBS_DEMO.uses(state);}catch(e){return toast(e.message,'bad');}
    const docs=used.filter(u=>u.t!=='events'), names=docs.slice(0,12).map(u=>esc(u.name)).join(', ')+(docs.length>12?' and '+(docs.length-12)+' more':'');
    confirmModal(on?{title:'Add demo data for everyone?',message:'Four months of practice work are added next to your real data: customers, leads, quotations, orders, purchases, production, deliveries, invoices, payments and visits. The names end in (Demo) and the codes start with DEMO. <b>Everyone signed in will see it, and the totals and reports count it</b> until you remove it. Your own stock and records do not change.',confirmText:'Add demo data',onConfirm:()=>this.fill(true)}
      :{title:'Remove the demo data?',message:'All demo records go, with everything made on top of them for practice. '+(docs.length?'<br><br>These use demo items, so they are deleted too: <b>'+names+'</b>.<br><br>All other records stay.':'Your real records stay.'),confirmText:'Remove demo data',onConfirm:()=>this.fill(false,used.map(u=>u.id))});
  },
  async fill(on,also=[]){this.open='';this.who=null;await crmDo({op:'demo',on,full:true,also},on?'The demo data is added.':'The demo data is removed.');},
};
const treePeople=()=>[...new Set([...salesmen(),...state.customers.map(c=>PRIV.lc(c.owner)),...(state.leads||[]).map(c=>PRIV.lc(c.owner))])].filter(Boolean).concat([...state.customers,...(state.leads||[])].some(r=>!r.owner)?['']:[]);
const treeText=r=>[r.name,r.company,r.code,r.no,r.phone,r.email,r.contact,...companyPositions(r).flatMap(p=>[p.position,p.phone]),...companyContacts(r).map(p=>p.mobile),r.mobile,...(r.interests||[]),...(crmIndex().sites.get(r.id)||[]).flatMap(l=>[l.name,l.address,l.contactName,l.contactPhone]),...(crmIndex().sales.get(r.id)||[]).map(o=>o.no)].filter(Boolean).join(' ').toLowerCase();
function treeContacts(t,who){const q=Tree.q.trim().toLowerCase(), name=r=>String(crmName(t,r));
  return (t==='customers'?state.customers.filter(r=>r.active!==false):(state.leads||[]).filter(leadOpen)).filter(r=>PRIV.lc(r.owner)===who&&(!q||treeText(r).includes(q))).sort((a,b)=>name(a).localeCompare(name(b)));}
/* one line inside an open branch */
const treeLine=({icon,title,sub,tag,act,tel})=>{const inner=`<i>${treeIc(icon)}</i><span><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>${tag||''}`;
  return tel?`<a class="ct-r" href="tel:${esc(tel.replace(/[^\d+]/g,''))}">${inner}</a>`:`<button type="button" data-ok class="ct-r" onclick="${act}">${inner}</button>`;};
const treeSale=o=>{const z=crmZone(o);return treeLine({icon:'doc',title:o.no,sub:qLabel(o)+(salesTotal(o)?' · '+nfmt(salesTotal(o),0)+' AED':''),tag:z&&z.zone!=='green'?`<em class="zn-dot zn-${z.zone}" title="${esc(crmN(z.days,'day')+' without update')}"></em>`:'',act:`Tree.go('sales',${escapeArg(o.id)})`});};
const treeBox=(icon,title,sub,lines,act='',tags='')=>`<section class="ct-p">${act?`<button type="button" data-ok class="ct-ph" onclick="${act}">`:'<div class="ct-ph">'}<i>${treeIc(icon)}</i><span><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>${act?'</button>':'</div>'}${tags?`<div class="ct-tags">${tags}</div>`:''}${lines}</section>`;
/* what is behind one contact */
function treeBranch(t,r){
  const cust=t==='customers', ix=crmIndex(), sites=cust?ix.sites.get(r.id)||[]:[], sales=cust?ix.sales.get(r.id)||[]:[], ids=new Set(sites.map(l=>l.id)), loose=sales.filter(o=>!ids.has(o.siteId)), p=cust?crmPerson(r):{name:r.contact||'',phone:r.phone||'',email:r.email||''};
  const people=cust?contactPeople(r).filter(x=>ctType(x)[0]==='contact').flatMap(x=>[[x.phone,''],[x.mobile,' · personal']].filter(y=>y[0]).map(y=>({n:([x.name,x.job].filter(Boolean).join(' · ')||'Contact')+y[1],p:y[0]}))):[[r.phone,''],[leadMobile(r),' · personal']].filter(y=>y[0]).map(y=>({n:(r.contact||'Contact person')+y[1],p:y[0]})), visits=(ix.visits.get(r.id)||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
  if(cust&&r.phone&&!people.some(x=>x.p===r.phone))people.unshift({n:p.name||'Main number',p:r.phone});
  const boxes=sites.map(l=>{const files=[['proposals','Proposal'],['drawings','Drawing']].flatMap(([k,w])=>(l[k]||[]).map(d=>treeLine({icon:'file',title:d.name,sub:w,act:`Tree.go('file',${escapeArg(l.id)},${escapeArg(k+'|'+d.id)})`})));
    return treeBox('pin',l.name,l.address||'Project',sales.filter(o=>o.siteId===l.id).map(treeSale).join('')+files.join('')+(l.contactPhone?treeLine({icon:'person',title:l.contactName||'Contact person',sub:l.contactPhone,tel:l.contactPhone}):''),`Tree.go('project',${escapeArg(l.id)})`,
      (l.sharedWith||[]).map(k=>`<span class="o-tag">shared with ${crmWho(k)}</span>`).join('')+(l.hold?statusChip('warn',l.hold.state):''));});
  if(loose.length)boxes.push(treeBox('doc',sites.length?'Other quotations and orders':'Quotations and orders','',loose.map(treeSale).join('')));
  if(people.length)boxes.push(treeBox('person','People','Click to call',people.map(x=>treeLine({icon:'person',title:x.n,sub:x.p,tel:x.p})).join('')));
  if(visits.length)boxes.push(treeBox('visit','Last visits','',visits.map(v=>treeLine({icon:'visit',title:fmtDate(v.date)+' · '+v.status,sub:v.result||v.reason||v.purpose||'',act:`Tree.go('visits',${escapeArg(v.date)})`})).join('')));
  return `<div class="ct-d"><div class="ct-dh"><div><h4>${esc(crmName(t,r))}</h4><div class="ct-tags">${cust?'':statusChip('info',PIPE_COL[leadStage(r.stage)]||leadStage(r.stage))}${crmNextTag(r.next,r.nextWhat)}${r.nextWhat?`<small>${esc(r.nextWhat)}</small>`:''}</div></div>${okBtn(cust?'Open customer':'Open opportunity',`Tree.go('${t}',${escapeArg(r.id)})`,'btn-sm btn-primary')}</div>
    ${boxes.length?`<div class="ct-boxes">${boxes.join('')}</div>`:'<div class="ld-empty">No project, quotation or visit yet.</div>'}</div>`;
}
function treeContact(t,r){
  const cust=t==='customers', ix=crmIndex(), n=ix.sites.get(r.id)?.length||0, m=ix.sales.get(r.id)?.length||0, a=cust?Ages().customer(r):Ages().lead(r), on=Tree.open===r.id;
  const sub=cust?[n?crmN(n,'project'):'',m?crmN(m,'quotation'):''].filter(Boolean).join(' · ')||'No project yet':[leadStage(r.stage),r.value?nfmt(r.value,0)+' AED':''].filter(Boolean).join(' · ');
  return `<button type="button" data-ok class="ct-c${on?' is-open':''}" data-k="${esc(r.id)}" aria-expanded="${on}" onclick="Tree.show(${escapeArg(r.id)})"><span class="ct-f">${esc(initials(crmName(t,r)))}</span><span class="ct-t"><b>${esc(crmName(t,r))}</b><small>${esc(sub)}</small>
    <span class="ct-tags">${crmLevel(r.priority)}${a.state==='Active'?'':statusChip(a.state==='Floating'?'neutral':'warn',a.state)}${r.hold?statusChip('warn',r.hold.state):''}</span></span><i class="ct-v">${treeIc('down')}</i></button>${on?treeBranch(t,r):''}`;
}
function treeHtml(){
  Tree.start();const order=treePeople(), name=k=>k?ownerLabel(k):'Office', cols=k=>{const c=TREE_COLORS[order.indexOf(k)%TREE_COLORS.length];return `--t1:${c[0]};--t2:${c[1]}`;}, q=Tree.q.trim();
  const team=order.map(k=>({k,c:treeContacts('customers',k),l:treeContacts('leads',k),aed:crmPipeRows().filter(x=>!x.won&&x.owner===k).reduce((n,x)=>n+x.value,0)})), total=team.reduce((n,x)=>n+x.c.length+x.l.length,0), key=k=>k||'-';
  const shown=q?team.filter(x=>x.c.length+x.l.length):Tree.who?team.filter(x=>key(x.k)===Tree.who):team;
  const group=(x,t)=>{const l=t==='customers'?x.c:x.l, id=t+x.k, max=Tree.more[id]||24;if(!l.length)return '';
    return `<h4 class="ct-h">${treeIc(t==='customers'?'building':'lead')}${t==='customers'?'Customers':'Opportunities'}<b>${l.length}</b></h4><div class="ct-grid">${l.slice(0,max).map(r=>treeContact(t,r)).join('')}</div>${l.length>max?okBtn('Show '+(l.length-max)+' more',`Tree.more[${escapeArg(id)}]=${max+60};Tree.draw()`):''}`;};
  return `<div class="ct-top"><button type="button" data-ok class="ct-root${!q&&!Tree.who?' is-on':''}" aria-pressed="${!q&&!Tree.who}" onclick="Tree.set('')"><span>AM</span><b>${esc(SET.company||'AM Building Solutions')}</b><small>${crmN(total,q?'match':'contact',q?'matches':'contacts')} · show everyone</small></button>
      <div class="ct-team">${team.map(x=>`<button type="button" data-ok class="ct-man${shown.includes(x)&&(q||Tree.who)?' is-on':''}" style="${cols(x.k)}" aria-pressed="${shown.includes(x)}" onclick="Tree.set(${escapeArg(key(x.k))})"><span class="ct-f">${esc(initials(name(x.k)))}</span><span class="ct-t"><b>${esc(name(x.k))}</b><small>${crmN(x.c.length,'customer')} · ${crmN(x.l.length,'opportunity','opportunities')}</small>${x.aed?`<small class="ct-aed">${esc(nfmt(x.aed,0))} AED open</small>`:''}</span></button>`).join('')}</div></div>
    ${shown.map(x=>`<section class="ct-branch" style="${cols(x.k)}">${shown.length>1||q?`<h3>${esc(name(x.k))}</h3>`:''}${group(x,'customers')+group(x,'leads')||'<div class="ld-empty">No contacts yet.</div>'}</section>`).join('')||`<div class="ld-empty big">${q?'Nothing matches “'+esc(Tree.q)+'”.':'No contacts yet.'}</div>`}`;
}
function crmTreePage(){
  if(!crmBoss())return note('Only the owner and the administrator can open this page.');
  const has=Tree.full();
  return head('Sales',TITLES.tree,crmBoss()?okBtn(has?'Remove demo data':'Add demo data',`Tree.demo(${!has})`,''):'')+
    `<div class="ct-bar"><input class="inp" type="search" aria-label="Search the tree" placeholder="Search a contact, project or phone" value="${esc(Tree.q)}" oninput="Tree.find(this.value)"><span class="sub">Choose a salesman, then click a contact to see what is behind it.</span></div><div class="ct">${treeHtml()}</div>`;
}

/* ================= Home and notifications ================= */
function crmHomeTop(){const t=(state.visits||[]).filter(v=>v.date===todayISO()&&['Planned','There'].includes(v.status));
  return crmClockCard()+(t.length?panel('Visits today',t.map(crmVisitCard).join('')):'');}
/* the owner's overview: today's sales work */
function crmOwnerPanel(){
  const people=salesmen();if(!people.length)return '';const T=todayISO(), wait=crmReqsFor().length, red=crmQuotes().filter(x=>x.z.zone==='red').length, last=(state.crmLog||[]).slice(-5).reverse();
  const line=(go,html,act)=>`<button type="button" data-ok class="ow-line" onclick="${go}"><span>${html}</span><em>${act}</em></button>`;
  return `<section class="card"><div class="card-head"><div class="card-title">Sales today</div><button type="button" data-ok class="link-btn" onclick="App.go('clock')">Time Clock →</button></div><div class="ow-list">${wait?line("Ctl.tab='requests';App.go('control')",`<b>${crmN(wait,'request')}</b> waiting for your answer`,'Answer →'):''}${red?line("App.go('pipeline')",`${crmN(red,'quotation')} without update for ${crmN(crmT().quote,'day')}`,'Open →'):''}
    ${people.map(k=>{const s=(state.shifts||[]).filter(x=>x.by===k&&x.day===T), v=(state.visits||[]).filter(x=>x.by===k&&x.date===T);return line("App.go('clock')",`<b>${crmWho(k)}</b> ${ckMissing(k)?ckLate(ckMissing(k))+' ':ckLate(s[0]?.late)+' '}${s.length?(s.some(x=>!x.out)?'at work since '+crmTime(s[0].in):'checked out at '+crmTime(s[s.length-1].out)):'not checked in'} · ${v.filter(x=>x.status==='Done').length} of ${crmN(v.length,'visit')} done`,'Open →');}).join('')}
    ${last.map(x=>line("Ctl.tab='log';App.go('control')",`${crmWho(x.by)}: ${esc(x.text)}`,esc(agoText(x.at)))).join('')}</div></section>`;
}
/* [count, text, route, action, key] like attentionItems() */
function crmAttention(){
  const T=todayISO(), me=meKey(), out=[], add=(n,t,r,a,k)=>{if(n)out.push([n,t,r,a,k]);}, d=new Date(), lim=crmT();
  if(isSalesman()){
    const due=[...seen(state.customers).filter(r=>mineRow(r)&&r.next&&r.next<=T),...leadsDue().filter(mineRow)].length, red=crmQuotes(me).filter(x=>x.z.zone==='red').length, warn=ageRows(me).filter(x=>x.a.warn).length;
    const fl=[...seen(state.customers).filter(r=>r.owner&&!r.partial&&Ages().customer(r).state==='Floating'),...seen(state.leads).filter(r=>r.owner&&leadOpen(r)&&Ages().lead(r).state==='Floating')].length, req=crmReqsFor().length;
    const ans=(state.crmReqs||[]).filter(r=>r.by===me&&r.status!=='Waiting'&&r.answeredAt>crmStore.get('req-seen','')).length, vis=(state.visits||[]).filter(v=>v.date<=T&&['Planned','There'].includes(v.status)).length;
    const late=ckMissing(me), msg=(state.crmMsgs||[]).filter(m=>m.to===me&&!m.ref&&m.at>crmStore.get('msg-seen',''));
    add(late?1:0,`🕘 You are ${PRIV.span(late)} late: check in now`,'clock','Check in','in');
    add(msg.length,`💬 ${msg.length===1?'Message: '+esc(msg[0].text.slice(0,90)):crmN(msg.length,'new message')}`,'clock','Open','msg');
    const asked=pipeWaiting().length;add(asked,`❓ ${crmN(asked,'question')} about your cards`,'pipeline','Answer','asked');
    add(red,`⚠️ ${crmN(red,'quotation')} had no update for ${crmN(lim.quote,'day')}: edit ${red===1?'it':'them'} or turn ${red===1?'it':'them'} off`,'pipeline','Open','red');
    add(warn,`😴 ${crmN(warn,'customer is','customers are')} sleeping: call or visit, or everybody will see ${warn===1?'it':'them'}`,'customers','Open','sleep');
    add(fl,`🎈 ${crmN(fl,'customer is','customers are')} on the floating list, open to every salesman`,'customers','Open','float');
    add(ans,`✅ ${crmN(ans,'request was','requests were')} answered`,'requests','Open','ans');
    add(req,`🤝 ${crmN(req,'request')} to quote your project`,'requests','Answer','req');
    add(vis,`📍 ${crmN(vis,'visit')} to do or to close`,'visits','Open','vis');add(due,`📞 ${crmN(due,'follow-up is','follow-ups are')} due`,'customers','Open','due');
  }else if(crmBoss()&&salesmen().length){
    const gone=salesmen().filter(k=>ckMissing(k)>0);add(gone.length,`🕘 ${gone.map(ownerLabel).join(', ')} did not check in by ${ckHours().start}`,'clock','Open','late');
    const said=pipeAsks().filter(m=>m.answer&&m.answer.at>crmStore.get('ans-seen','')).length;add(said,`💬 ${crmN(said,'answer')} from the salesmen`,'pipeline','Read','said');
    const req=crmReqsFor().length, red=crmQuotes().filter(x=>x.z.zone==='red'&&salesmen().includes(crmOwnerOf(x.o))).length, fl=ageRows('').filter(x=>x.a.state==='Floating').length;
    add(req,`🙋 ${crmN(req,'request from a salesman waits','requests from the salesmen wait')} for an answer`,'control','Answer','req');add(red,`⚠️ ${crmN(red,'quotation')} without update for ${crmN(lim.quote,'day')}`,'pipeline','Open','red');add(fl,`🎈 ${crmN(fl,'customer is','customers are')} floating`,'customers','Open','float');
  }
  return out;
}
/* the phone app calls this when it comes back to the front */
const CrmWatch={soon(){Sync.soon(0);}};
