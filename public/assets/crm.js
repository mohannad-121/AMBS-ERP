/* AMBS sales (CRM) screens, Dec 2026: contact lists that work like a CRM (filter panel, sort, list / board / chart, pages),
   the record page (related list, timeline, next action), daily visits with check-in, the pipeline, email marketing,
   requests and the owner's sales control page.
   Loaded before app.js and uses its helpers only when a screen is drawn. The rules (who sees what, the one-day edit, sleeping
   and floating, approvals) live in privacy.js and are enforced by the server; here they only decide what to show. */
'use strict';
const crmBoss=()=>typeof CLOUD!=='undefined'&&(CLOUD.demo&&CLOUD.role!=='owner'?!isSalesman():['owner','admin'].includes(CLOUD.role));
const crmT=()=>PRIV.times(state);
const okBtn=(text,action,style='btn-sm',icon='')=>button(text,action,style,icon).replace('<button ','<button data-ok ');   // stays on the owner's screen
const crmDays=(a,b)=>Math.round((Date.parse(String(a).slice(0,10))-Date.parse(String(b).slice(0,10)))/864e5);
const crmPlus=n=>new Date(Date.parse(todayISO())+n*864e5).toISOString().slice(0,10);
const crmN=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
const crmRow=(t,id)=>(state[t]||[]).find(r=>r.id===id);
const crmName=(t,r)=>t==='leads'?r?.company:r?.name;
const crmOpen=(t,id)=>t==='leads'?`leadView(${escapeArg(id)})`:`masterView('customers',${escapeArg(id)})`;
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
  navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy}),()=>ok({}),{enableHighAccuracy:true,timeout:9000,maximumAge:30000});});}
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
      `<div class="inv-acts">${small('Open',`App.go('sales');salesView(${escapeArg(o.id)})`)}${isOwner()?'':small('Turn off',`salesLost(${escapeArg(o.id)})`)}</div>`])):'<div class="ld-empty">All quotations were updated recently.</div>'));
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
  const c=companyContacts(r)[0], p=companyPositions(r)[0], l=(crmIndex().sites.get(r.id)||[]).find(x=>x.contactName);
  return {name:c?.name||l?.contactName||p?.position||'',phone:r.phone||c?.phone||p?.phone||l?.contactPhone||'',email:r.email||c?.email||''};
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
    const cust=kind==='customers', p=cust?crmPerson(r):{name:r.contact||'',phone:r.phone||'',email:r.email||''}, sales=cust&&ix.sales.get(r.id)||[], vis=ix.visits.get(r.id)||[], mails=ix.mails.get(r.id)||[];
    const a=cust?A.customer(r):A.lead(r), added=r.addedAt||r.ownedAt||r.at||'';
    let last='';const up=v=>{v=String(v||'');if(v>last)last=v;};
    for(const x of r.log||[])up(x.at);for(const v of vis)if(v.status==='Done')up(v.doneAt);for(const m of mails)up(m.at);
    for(const o of sales){up(o.touchedAt||o.at);for(const x of o.talks||[])up(x.at);}
    const zones=sales.map(crmZone).filter(Boolean);
    return {r,id:r.id,kind,name:crmName(kind,r)||'',person:p.name,phone:p.phone,email:p.email,priority:r.priority||'',interests:r.interests||[],owner:PRIV.lc(r.owner),a,added,last,next:r.hold?.state==='Postponed'&&r.hold.until&&!(r.next>r.hold.until)?r.hold.until:r.next||'',what:r.nextWhat||'',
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
  let rows=all.filter(x=>!q||[x.name,x.person,x.phone,x.email,x.r.code,x.r.no,...x.interests,ownerLabel(x.owner),x.r.interest].join(' ').toLowerCase().includes(q));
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
  ['phone','Phone',x=>x.phone?`<span class="zl-tel">${esc(x.phone)}<a href="tel:${esc(x.phone.replace(/[^\d+]/g,''))}" class="zl-ic" title="Call" aria-label="Call ${esc(x.name)}" onclick="event.stopPropagation()">${ic('phone')}</a></span>`:'—'],
  ['priority','Priority',x=>crmLevel(x.priority)||'—'],['interests','Interested in',x=>x.interests.length?x.interests.map(i=>`<span class="o-tag">${esc(i)}</span>`).join(''):'—'],
  ...(kind==='leads'?[['stage','Stage',x=>esc(x.stage)],['value','Expected value',x=>x.value?esc(nfmt(x.value,0))+' AED':'—']]:[['projects','Projects',x=>esc(x.projects||'—')]]),
  ...(isSalesman()?[]:[['owner','Salesman',x=>x.owner?crmWho(x.owner):'Office']]),['last','Last activity',x=>x.last?esc(fmtDate(x.last.slice(0,10))):'Not touched']];
function zlPage(kind){
  const cust=kind==='customers', all=zlRows(kind), T=todayISO(), open=cust?all:all.filter(x=>leadOpen(x.r)), due=open.filter(x=>x.next&&x.next<=T).length, value=open.reduce((n,x)=>n+x.value,0);
  const stats=[[open.length,cust?'customers':'open leads'],[due,'activities due'],[value?nfmt(value,0)+' AED':'—',cust?'open quotations':'expected value'],[open.filter(x=>x.a.state==='Sleeping').length,'sleeping']];
  return head('Sales',TITLES[kind],isSalesman()&&cust?okBtn('Ask for a project','crmAskProject()',''):'',crmBoss()?okBtn('Download contacts','crmDownload()','','download'):'',button(cust?'New':'New lead',cust?"masterEdit('customers')":'leadEdit()','btn-primary',cust?'':'plus'))+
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
  const sel=z.sel.size?`<div class="zl-sel"><b>${z.sel.size} selected</b>${okBtn('Send email',`MK.from('${kind}')`,'btn-sm','send')}${isOwner()?'':`<select class="sel" aria-label="Set priority" onchange="ZL.prio('${kind}',this.value)"><option value="">Set priority…</option>${PRIV.LEVELS.map(l=>`<option>${l}</option>`).join('')}</select>`}
    ${crmBoss()&&salesmen().length?`<select class="sel" aria-label="Move to salesman" onchange="ZL.move('${kind}',this.value)"><option value="">Move to…</option>${salesmen().map(k=>`<option value="${esc(k)}">${crmWho(k)}</option>`).join('')}<option value="-">Office (no salesman)</option></select>`:''}<button type="button" data-ok class="link-btn" onclick="zl('${kind}').sel.clear();ZL.body('${kind}')">Clear</button></div>`:'';
  if(!rows.length)return sel+`<div class="ld-empty big">${zlRows(kind).length?'Nothing matches these filters.':kind==='leads'?'No leads yet. Click “New lead” after a visit or a call with a company that might buy.':'No customers yet. Click New to add the first one.'}</div>`;
  if(z.view==='board')return sel+zlBoard(kind,rows);
  if(z.view==='chart')return sel+zlChart(kind,rows);
  const cols=zlCols(kind).filter(c=>!z.hide.has(c[0]));
  return sel+`<div class="zl-scroll"><table class="zl-table"><thead><tr><th class="zl-ck"><input type="checkbox" aria-label="Select all on this page" ${part.every(x=>z.sel.has(x.id))?'checked':''} onchange="ZL.all('${kind}',this.checked)"></th>${cols.map(c=>`<th>${esc(c[1])}</th>`).join('')}<th></th></tr></thead><tbody>${part.map(x=>
    `<tr tabindex="0" data-id="${esc(x.id)}" class="${x.hold?.state==='Cancelled'?'is-off':''}" onclick="${crmOpen(kind,x.id)}" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()"><td class="zl-ck" onclick="event.stopPropagation()"><input type="checkbox" aria-label="Select ${esc(x.name)}" ${z.sel.has(x.id)?'checked':''} onchange="ZL.one('${kind}',${escapeArg(x.id)},this.checked)"></td>${cols.map(c=>`<td data-l="${esc(c[1])}" class="zc-${c[0]}">${c[2](x)}</td>`).join('')}<td class="zl-end">${isOwner()||x.partial?'':`<button type="button" class="zl-ic" title="Write a note" aria-label="Write a note on ${esc(x.name)}" onclick="event.stopPropagation();crmNote('${kind}',${escapeArg(x.id)})">${ic('edit')}</button>`}</td></tr>`).join('')}</tbody></table></div>
    <div class="zl-foot"><span>Total records <b>${rows.length}</b></span><select class="sel" aria-label="Records per page" onchange="ZL.size('${kind}',+this.value)">${[10,20,50,100].map(n=>`<option value="${n}"${n===z.size?' selected':''}>${n} per page</option>`).join('')}</select>
    <span class="zl-pg"><button type="button" data-ok class="btn btn-sm" aria-label="Previous page" ${z.page<2?'disabled':''} onclick="ZL.go('${kind}',-1)">‹</button>${(z.page-1)*z.size+1} – ${Math.min(rows.length,z.page*z.size)}<button type="button" data-ok class="btn btn-sm" aria-label="Next page" ${z.page>=pages?'disabled':''} onclick="ZL.go('${kind}',1)">›</button></span></div>`;
}
/* board: drag a card to another column (priority, lead stage, or salesman for the owner) */
function zlBoard(kind,rows){
  const z=zl(kind), can=[...(kind==='leads'?[['stage','Stage']]:[]),['priority','Priority'],...(isSalesman()?[]:[['owner','Salesman']])];
  const by=z.group&&can.some(c=>c[0]===z.group)?z.group:crmBoss()&&salesmen().length?'owner':can[0][0];
  const lanes=by==='stage'?[...new Set(['Initial','Ongoing',...rows.map(x=>x.stage)])].map(v=>[v,v]):by==='priority'?[...PRIV.LEVELS.map(l=>[l,l.toUpperCase()]),['','Not set']]:[...salesmen().map(k=>[k,ownerLabel(k)]),['','Office']];
  const drag=by==='owner'?crmBoss():!isOwner();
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
  const line=(t,r)=>{const p=t==='customers'?crmPerson(r):{name:r.contact||'',phone:r.phone||'',email:r.email||''};return [crmName(t,r)||'',p.name,p.phone,p.email,r.priority||'',(r.interests||[]).join(', '),ownerLabel(r.owner)||'Office',(r.addedAt||r.at||'').slice(0,10)];};
  const cols=['Company','Contact','Phone','Email','Priority','Interested in','Salesman','Added'];
  XLSX.save('AMBS_Contacts_'+todayISO(),[{name:'Customers',columns:cols,rows:state.customers.map(r=>line('customers',r))},{name:'Leads',columns:cols,rows:(state.leads||[]).map(r=>line('leads',r))},
    {name:'Project contacts',columns:['Customer','Project','Address','Contact','Phone','Consultant'],rows:state.locations.filter(l=>l.ownerType==='customers').map(l=>[get(state,'customers',l.ownerId)?.name||'',l.name||'',l.address||'',l.contactName||'',l.contactPhone||'',l.consultant||''])}]);
  try{await crmAct({op:'export',what:'the contact list ('+state.customers.length+' customers, '+(state.leads||[]).length+' leads)'});}catch(e){console.warn('export log',e);}
}

/* ================= One contact: notes, next activity, email, postpone or cancel ================= */
function crmNote(table,id){
  if(table==='leads'&&leadOpen(crmRow(table,id)))return leadLog(id);
  const r=crmRow(table,id);if(!r)return;
  formModal('Call, visit or note · '+crmName(table,r),`<div class="form-grid">${area('What happened','text','')}${input('Next activity (optional)','next',crmPlus(7),{type:'date'})}${input('What to do then (optional)','nextWhat','',{extra:'maxlength="120" placeholder="e.g. Call to ask about the tower project"'})}</div>`+
    note('Empty the date when nothing more is planned. You get a reminder on that day.'),async f=>{
    const text=valOf(f,'text').slice(0,600), next=valOf(f,'next'), what=valOf(f,'nextWhat').slice(0,120);need(text,'Write what happened.');need(!next||isoDate(next),'Enter a valid date.');
    await commit(s=>{const x=(s[table]||[]).find(y=>y.id===id);need(x,'This contact no longer exists.');x.log=[...(x.log||[]),{at:now(),by:whoami(),text}].slice(-500);
      if(isSalesman()&&!mineRow(x)){x.owner=meKey();x.ownedAt=now();}   // a floating customer belongs to the salesman who works on it
      if(table==='customers'){if(next){x.next=next;if(what)x.nextWhat=what;else delete x.nextWhat;}else{delete x.next;delete x.nextWhat;}}});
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
const crmMailUrl=(via,{to='',bcc='',subject='',body=''})=>{const e=encodeURIComponent;
  return via==='Gmail'?`https://mail.google.com/mail/?view=cm&fs=1&to=${e(to)}${bcc?'&bcc='+e(bcc):''}&su=${e(subject)}&body=${e(body)}`:
    via==='Outlook'?`https://outlook.office.com/mail/deeplink/compose?to=${e(to)}${bcc?'&bcc='+e(bcc):''}&subject=${e(subject)}&body=${e(body)}`:
    `mailto:${e(to)}?${bcc?'bcc='+e(bcc)+'&':''}subject=${e(subject)}&body=${e(body)}`;};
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
    for(const l of seen(state.leads))if(l.customerId===r.id)for(const x of l.log||[])push(x.at,'Note','Lead '+l.no,x.text,x.by);
    for(const o of ix.sales.get(r.id)||[]){if(!(o.talks||[]).some(t=>t.kind==='request'))push(o.at,'Sale',(o.status==='Draft'?'Quotation ':'Order ')+o.no,'',o.by);
      for(const t of o.talks||[])push(t.at,'Sale',{request:'Customer request',sent:'Quotation sent · Rev '+t.rev,reply:'Customer answered',accepted:'Accepted · PO '+(t.po||''),lost:'Declined: '+(t.reason||'')}[t.kind]||'Quotation',[o.no,t.note].filter(Boolean).join(' · '),t.by);}
    for(const l of ix.sites.get(r.id)||[]){push(l.addedAt,'File','Project '+l.name+' added','','');for(const [k,w] of [['drawings','Drawing'],['proposals','Proposal']])for(const d of l[k]||[])push(d.at,'File',w+' added to '+l.name,d.name,d.by);
      if(l.hold)push(l.hold.at,'Change','Project '+l.name+' '+l.hold.state.toLowerCase(),l.hold.reason,ownerLabel(l.hold.by));}
  }
  for(const x of state.crmLog||[])if(x.ref?.[1]===r.id&&['contact','owner','ask'].includes(x.kind)&&!/^Added /.test(x.text))push(x.at,'Change',x.text,'',ownerLabel(x.by));
  return out.sort((a,b)=>b.at.localeCompare(a.at));
}
function crmTimelineHtml(table,r,kind=''){
  const all=crmTimeline(table,r), kinds=[...new Set(all.map(x=>x.kind))], rows=kind?all.filter(x=>x.kind===kind):all;let day='';
  return `<div class="tl-tabs"><button type="button" data-ok class="mv-tab${kind?'':' on'}" onclick="CRMR.tl('')">All <b>${all.length}</b></button>${kinds.map(k=>`<button type="button" data-ok class="mv-tab${k===kind?' on':''}" onclick="CRMR.tl('${k}')">${k}s <b>${all.filter(x=>x.kind===k).length}</b></button>`).join('')}</div>
    <div class="tl">${rows.slice(0,200).map(x=>{const d=x.at.slice(0,10), h=d===day?'':`<h5>${esc(fmtDate(d))}</h5>`;day=d;return h+`<div class="tl-i tl-${x.kind.toLowerCase()}"><time>${x.at.length>10?esc(crmTime(x.at)):''}</time><i></i><div><b>${esc(x.title)}</b>${x.text?`<p>${esc(x.text)}</p>`:''}${x.by?`<small>${esc(x.by)}</small>`:''}</div></div>`;}).join('')||'<div class="ld-empty">Nothing here yet.</div>'}</div>`;
}
/* the record page of a customer or a lead gets the CRM layout: related list on the left, Overview / Timeline, next action, previous / next */
const CRMR={cur:null,
  after(rec){
    this.cur=null;if(!rec)return;
    if(rec.fn==='salesView')return this.sale(rec.args[0]);
    const t=rec.fn==='leadView'?'leads':['masterView','companyView'].includes(rec.fn)&&rec.args[0]==='customers'?'customers':'';if(!t)return;
    const id=t==='leads'?rec.args[0]:rec.args[1], r=crmRow(t,id), view=$('#view'), wrap=view.querySelector('.o-form-wrap'), sheet=wrap?.querySelector('.o-sheet');if(!r||!sheet)return;
    this.cur={t,id};const A=escapeArg(id), own=isOwner(), part=r.partial, boss=crmBoss(), p=t==='customers'?crmPerson(r):r, cp=view.querySelector('.o-cp-actions');
    // related list
    const tiles=[...sheet.querySelectorAll('.co-smart-row .co-smart')], tl=crmTimeline(t,r), n=k=>tl.filter(x=>x.kind===k).length, aside=document.createElement('aside');aside.className='cr-side card';
    aside.innerHTML='<h5>Related list</h5>';
    const item=(label,count,fn)=>{const b=document.createElement('button');b.type='button';b.dataset.ok='';b.className='cr-i';b.innerHTML=`<span>${esc(label)}</span>${count?`<b>${esc(count)}</b>`:''}`;b.onclick=fn;aside.append(b);};
    item('Notes and calls',n('Note'),()=>this.tab('Note'));item('Visits',n('Visit'),()=>this.tab('Visit'));item('Emails',n('Email'),()=>this.tab('Email'));
    if(t==='customers'){const ps=crmIndex().sites.get(id)||[];item('Projects',ps.length,()=>{this.tab(null);document.getElementById('co-projects')?.scrollIntoView({behavior:'smooth'});});
      item('Drawings and proposals',ps.reduce((a,l)=>a+(l.drawings?.length||0)+(l.proposals?.length||0),0),()=>this.tab('File'));
      const ls=seen(state.leads).filter(l=>l.customerId===id);if(ls.length)item('Leads',ls.length,()=>{App.go('leads');leadView(ls[ls.length-1].id);});}
    if(!part)for(const x of tiles){const num=x.querySelector('b')?.textContent||'';item(x.querySelector('small')?.textContent||'',num==='0'?'':num,()=>{this.tab(null);x.click();});}
    item('Changes',n('Change'),()=>this.tab('Change'));
    if(tiles[0])tiles[0].closest('.co-smart-row').classList.add('cr-hide');
    wrap.classList.add('cr-wrap');wrap.prepend(aside);
    // overview: tabs, postponed note, next action, priority and interests
    const top=document.createElement('div');top.className='cr-top';
    top.innerHTML=`<div class="cr-tabs" role="tablist"><button type="button" data-ok class="mv-tab on" data-t="o" onclick="CRMR.tab(null)">Overview</button><button type="button" data-ok class="mv-tab" data-t="t" onclick="CRMR.tab('')">Timeline</button><span class="sub">Last update ${esc(tl[0]?fmtDate(tl[0].at.slice(0,10)):'—')}</span></div>
      <div class="cr-over">${crmHoldNote(t,r)}${part?note('You see this customer because a project was shared with you. The contact belongs to '+ownerLabel(r.owner)+'.'):''}
      ${part?'':`<div class="cr-next"><div><small>Next action</small>${crmNextTag(r.next,r.nextWhat)} <span>${esc(r.nextWhat||(r.next?'':'Plan the next call or visit.'))}</span></div><div><small>Priority</small>${crmLevel(r.priority)||'<span class="sub">Not set</span>'}</div>
        <div><small>Interested in</small>${(r.interests||[]).map(i=>`<span class="o-tag">${esc(i)}</span>`).join('')||'<span class="sub">Not set</span>'}</div>${own?'':`<button type="button" class="co-mini" onclick="crmClass('${t}',${A})">Change</button>`}</div>`}</div><div id="crm-timeline" hidden></div>`;
    const hero=sheet.querySelector(':scope > .co-hero,:scope > .o-rec-title');hero?hero.after(top):sheet.prepend(top);
    if(part)sheet.querySelectorAll('.co-acts,[data-studio]').forEach(e=>e.remove());
    // header buttons
    const add=(html,first)=>cp.insertAdjacentHTML(first?'afterbegin':'beforeend',html);
    if(part)cp.querySelectorAll('button,details').forEach(b=>b.remove());
    else{
      if(t==='customers'&&!own)add(button('Log call / visit',`crmNote('customers',${A})`,'btn-sm'),true);
      const more=[own?'':['Plan a visit',`crmVisitEdit({${t==='leads'?'leadId':'customerId'}:${A}})`],p.email?['Send email',`crmMail('${t}',${A})`]:'',r.hold?'':['Postpone or cancel',`crmHoldAsk('${t}',${A})`],
        isSalesman()&&!crmMay(t,r)&&!crmAsked(t,id)?['Ask to edit',`crmAsk('${t}',${A})`]:'',boss&&salesmen().length?['Move to another salesman',`crmMove('${t}',${A})`]:''].filter(Boolean);
      // the two things done every day stay visible, the rest is under Actions
      let gear=cp.querySelector('details.o-gear');if(!gear&&more.length){gear=document.createElement('details');gear.className='o-gear';gear.innerHTML=`<summary class="btn btn-sm" title="More actions">${ic('gear')}Actions</summary><div class="o-gear-menu" role="menu"></div>`;gear.addEventListener('click',e=>{if(e.target.closest('.o-gear-item'))gear.open=false;});cp.prepend(gear);}
      const menu=gear?.querySelector('.o-gear-menu');more.reverse().forEach(([l,a])=>menu.insertAdjacentHTML('afterbegin',okBtn(l,a).replace('class="btn btn-sm"','class="o-gear-item" role="menuitem"')));
      cp.querySelectorAll(':scope > button').forEach(b=>{if(/^Statement of account/.test(b.textContent.trim())&&menu){b.className='o-gear-item';menu.querySelector('.o-gear-sep')?menu.querySelector('.o-gear-sep').before(b):menu.append(b);}});
    }
    if(!boss)view.querySelectorAll('button').forEach(b=>{if(/^Delete$/.test(b.textContent.trim())){b.previousElementSibling?.matches('.o-gear-sep')&&b.previousElementSibling.remove();b.remove();}});   // contacts are never deleted by the team
    view.querySelectorAll('details.o-gear').forEach(g=>{if(!g.querySelector('.o-gear-item'))g.remove();});
    const ids=zl(t).ids, at=ids.indexOf(id);
    if(at>=0&&ids.length>1)add(`<span class="cr-pn"><button type="button" data-ok class="btn btn-sm" aria-label="Previous" ${at?'':'disabled'} onclick="${crmOpen(t,ids[at-1]||id)}">‹</button><button type="button" data-ok class="btn btn-sm" aria-label="Next" ${at<ids.length-1?'':'disabled'} onclick="${crmOpen(t,ids[at+1]||id)}">›</button></span>`);
  },
  tab(kind){const s=$('#view .o-sheet'), on=kind!==null;if(!s)return;if(s.classList.contains('o-drilled'))s.querySelector('.o-drill-back')?.click();s.classList.toggle('cr-tl',on);s.querySelectorAll('.cr-tabs .mv-tab').forEach(b=>b.classList.toggle('on',(b.dataset.t==='t')===on));const b=$('#crm-timeline');b.hidden=!on;if(on)this.tl(kind);},
  tl(kind){const {t,id}=this.cur;$('#crm-timeline').innerHTML=crmTimelineHtml(t,crmRow(t,id),kind);},
  /* a quotation nobody touched for a week says so on its own page */
  sale(id){const o=get(state,'sales',id), z=o&&crmZone(o), sheet=$('#view .o-sheet');if(!z||z.zone==='green'||!sheet)return;
    sheet.insertAdjacentHTML('afterbegin',`<div class="note ${z.zone==='red'?'bad':'warn'} crm-hold"><span>${crmZoneTag(z)} ${z.zone==='red'?'Edit it, send it again or note the customer’s answer. If it is over, turn it off.':'It turns red in '+crmN(z.left,'day')+'.'}</span>${isOwner()?'':small('Turn off',`salesLost(${escapeArg(id)})`)}</div>`);}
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
  const c=get(state,'customers',l.ownerId), A=escapeArg(l.id);if(!c||c.partial)return '';
  return (c.owner&&(crmBoss()||isSalesman()&&mineRow(c))&&salesmen().length>1?okBtn('Assign',`crmShare(${A})`):'')+(isOwner()?'':button('Plan a visit',`crmVisitEdit({customerId:${escapeArg(c.id)},siteId:${A}})`,'btn-sm'))+
    (l.hold?'':okBtn('Postpone or cancel',`crmHoldAsk('locations',${A})`));
}
/* ---- requests ---- */
const crmReqText=r=>r.type==='edit'?`edit the contact <b>${esc(r.name)}</b>`:`quote the project <b>${esc(r.project)}</b> of <b>${esc(r.company)}</b>`;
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
async function crmClock(op,btn){
  btn.disabled=true;btn.textContent='Finding your location…';
  const at=await crmPoint();
  if(!await crmDo({op,...at},op==='in'?'Checked in'+(at.lat==null?' without a location.':'.'):'Checked out.'))crmDraw();
}
function crmClockCard(){
  const on=crmShift(), done=(state.shifts||[]).filter(x=>x.by===meKey()&&x.day===todayISO()&&x.out);
  return `<section class="card ck ${on?'on':''}"><div><small>${on?'Checked in':'Work day'}</small><b>${on?'since '+esc(crmTime(on.in)):done.length?'You checked out at '+esc(crmTime(done[done.length-1].out)):'You are not checked in'}</b>
    <span>${on?(on.inAt?crmMapLink(on.inAt,'Your check-in place'):'No location was saved'):'Your location is saved when you check in, check out and visit. It is not followed in between.'}</span></div>
    <button type="button" class="btn ${on?'':'btn-primary'}" onclick="crmClock('${on?'out':'in'}',this)">${on?'Check out':'Check in'}</button></section>`;
}
function crmVisitEdit(pre={}){
  const c=pre.customerId&&get(state,'customers',pre.customerId), l=pre.leadId&&crmRow('leads',pre.leadId), site=pre.siteId&&get(state,'locations',pre.siteId);
  const who=[...seen(state.customers).filter(r=>r.active!==false&&!r.partial).map(r=>['c:'+r.id,r.name]),...seen(state.leads).filter(leadOpen).map(r=>['l:'+r.id,r.company+' (lead)'])];
  formModal('Plan a visit',`<div class="form-grid">${c||l?input('Who','shown',(c?.name||l.company)+(site?' · '+site.name:''),{full:true,extra:'readonly'}):searchable('Customer or lead','who',who)+input('Or a new company','company','',{extra:'maxlength="120" placeholder="when it is not in the list yet"'})}
    ${input('Day','date',pre.date||todayISO(),{type:'date'})}${select('Potential','level',PRIV.LEVELS.map(x=>[x,x.toUpperCase()]),c?.priority||l?.priority||'Med',true)}${input('Potential value (AED, optional)','value',l?.value||'',{type:'number',extra:'min="0" step="1"'})}
    ${input('Why you go (optional)','purpose','',{full:true,extra:'maxlength="300" placeholder="e.g. Measure the 3rd floor for safety nets"'})}</div>`,async f=>{
    const w=valOf(f,'who');await crmAct({op:'visitAdd',date:valOf(f,'date'),level:valOf(f,'level'),value:valOf(f,'value'),purpose:valOf(f,'purpose'),...(c?{customerId:c.id}:l?{leadId:l.id}:w.startsWith('c:')?{customerId:w.slice(2)}:w.startsWith('l:')?{leadId:w.slice(2)}:{company:valOf(f,'company')}),...(site?{siteId:site.id}:{})});
    return 'Visit planned.';},{text:'Save visit',page:false});
}
async function crmArrive(id,btn){btn.disabled=true;btn.textContent='Finding your location…';const at=await crmPoint();if(!await crmDo({op:'visitStart',id,...at},'Arrival saved.'))crmDraw();}
function crmVisitDone(id){
  const v=(state.visits||[]).find(x=>x.id===id);if(!v)return;
  formModal('Visit done · '+v.company,`<div class="form-grid">${area('What was the result?','result','')}${select('Potential now','level',PRIV.LEVELS.map(x=>[x,x.toUpperCase()]),v.level,true)}${input('Next activity (optional)','next','',{type:'date'})}${input('What to do then (optional)','nextWhat','',{extra:'maxlength="120"'})}</div>`,
    async f=>{need(valOf(f,'result'),'Write the result.');const at=v.startPoint?{}:await crmPoint();await crmAct({op:'visitDone',id,result:valOf(f,'result'),level:valOf(f,'level'),next:valOf(f,'next'),nextWhat:valOf(f,'nextWhat'),...at});return 'Visit saved.';},{text:'Save result',page:false});
}
function crmVisitSkip(id){
  const v=(state.visits||[]).find(x=>x.id===id);if(!v)return;
  formModal('Postpone or cancel the visit · '+v.company,`<div class="form-grid">${select('What happens','kind',[['Postponed','Postpone to another day'],['Cancelled','Cancel the visit']],'Postponed',true)}${input('New day (for postpone)','date',crmPlus(1),{type:'date'})}${area('Reason (the owner reads it)','reason','')}</div>`,
    async f=>{await crmAct({op:'visitSkip',id,kind:valOf(f,'kind'),date:valOf(f,'date'),reason:valOf(f,'reason')});return 'Saved.';},{text:'Save',page:false});
}
const crmVisitChip=v=>statusChip({Planned:'info',There:'warn',Done:'ok',Postponed:'warn',Cancelled:'bad'}[v.status],v.status==='There'?'There now':v.status);
function crmVisitCard(v){
  const A=escapeArg(v.id), site=v.siteId&&get(state,'locations',v.siteId), open=['Planned','There'].includes(v.status), go=v.leadId?crmOpen('leads',v.leadId):v.customerId?crmOpen('customers',v.customerId):'';
  return `<article class="vs vs-${v.status.toLowerCase()}"><div class="vs-m"><div>${crmLevel(v.level)} ${go?`<button type="button" class="link-btn" onclick="App.go('${v.leadId?'leads':'customers'}');${go}"><b>${esc(v.company)}</b></button>`:`<b>${esc(v.company)}</b>`} ${crmVisitChip(v)}</div>
    <span>${esc([v.date===todayISO()?'':fmtDate(v.date),site?.name,v.purpose,v.value?nfmt(v.value,0)+' AED':''].filter(Boolean).join(' · ')||'No purpose written')}</span>${v.result||v.reason?`<p>${esc(v.result||v.reason)}</p>`:''}${v.startAt?`<small>Arrived ${esc(crmTime(v.startAt))} ${crmMapLink(v.startPoint)}</small>`:''}</div>
    ${open?`<div class="vs-b">${v.status==='Planned'&&v.date<=todayISO()?button('I am here',`crmArrive(${A},this)`,'btn-sm'):''}${v.date<=todayISO()?button('Visit done',`crmVisitDone(${A})`,'btn-sm btn-primary'):''}${small('Postpone or cancel',`crmVisitSkip(${A})`)}</div>`:''}</article>`;
}
const crmPot=list=>list.filter(v=>!['Cancelled','Postponed'].includes(v.status)).reduce((n,v)=>n+(v.value||0),0);
function crmVisitsPage(){return isSalesman()?crmMyVisits():crmTeamDay();}
function crmMyVisits(){
  const T=todayISO(), all=(state.visits||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)), open=v=>['Planned','There'].includes(v.status);
  const today=all.filter(v=>v.date===T), late=all.filter(v=>v.date<T&&open(v)), next=all.filter(v=>v.date>T&&open(v)), past=all.filter(v=>v.date<T&&!open(v)).reverse(), pot=crmPot(today);
  return head('Overview',TITLES.visits,button('Plan a visit','crmVisitEdit()','btn-primary','plus'))+crmClockCard()+
    `<div class="ld-stats"><div><b>${today.length}</b><span>visits today</span></div><div><b>${today.filter(v=>v.status==='Done').length}</b><span>done</span></div><div><b>${pot?esc(nfmt(pot,0))+' AED':'—'}</b><span>potential today</span></div><div><b>${today.filter(v=>v.level==='High').length}</b><span>high potential</span></div></div>`+
    (late.length?panel('Not closed yet: write the result or the reason',late.map(crmVisitCard).join('')):'')+panel('Today',today.map(crmVisitCard).join('')||'<div class="ld-empty big">No visits planned for today. Click “Plan a visit”.</div>')+
    (next.length?panel('Next visits',next.slice(0,20).map(crmVisitCard).join('')):'')+(past.length?panel('Past visits',crmVisitTable(past.slice(0,60))):'');
}
const crmVisitTable=(rows,who=false)=>table(['Day',...(who?['Salesman']:[]),'Visit to','Potential','Status','Result or reason'],rows.map(v=>[esc(fmtDate(v.date)),...(who?[crmWho(v.by)]:[]),`<b>${esc(v.company)}</b><div class="sub">${esc(v.purpose||'')}</div>`,crmLevel(v.level)+(v.value?` <span class="sub">${esc(nfmt(v.value,0))} AED</span>`:''),
  crmVisitChip(v)+(v.startAt?`<div class="sub">${esc(crmTime(v.startAt))} ${crmMapLink(v.startPoint||v.donePoint)}</div>`:v.donePoint?`<div class="sub">${crmMapLink(v.donePoint)}</div>`:''),esc(v.result||v.reason||'—')+(v.moved?`<div class="sub">moved to ${esc(fmtDate(v.moved))}</div>`:'')]),'No visits on this day.');
/* the owner's view of one day: who checked in where, and every visit with its result or reason */
function crmTeamDay(){
  const T=todayISO(), D=Vis.day||T, people=salesmen(), sh=(state.shifts||[]).filter(x=>x.day===D), vs=(state.visits||[]).filter(v=>v.date===D), hours=x=>x?.out?(Date.parse(x.out)-Date.parse(x.in))/36e5:0;
  const rows=people.map(k=>{const s=sh.filter(x=>x.by===k), f=s[0], z=s[s.length-1], v=vs.filter(x=>x.by===k), h=s.reduce((n,x)=>n+hours(x),0);
    return [`<b>${crmWho(k)}</b>`,f?`${esc(crmTime(f.in))} ${f.inAt?crmMapLink(f.inAt):'<span class="sub">no location</span>'}`:statusChip(D===T?'warn':'neutral','Not checked in'),z?.out?`${esc(crmTime(z.out))} ${z.auto?'<span class="sub">forgot: closed by AMBS</span>':z.outAt?crmMapLink(z.outAt):'<span class="sub">no location</span>'}`:f?statusChip('ok','At work'):'—',h?esc(nfmt(h,1))+' h':'—',esc(v.filter(x=>x.status==='Done').length+' of '+v.length),esc(nfmt(crmPot(v),0))+' AED'];});
  const from=crmPlus(-6), wk=people.map(k=>{const v=(state.visits||[]).filter(x=>x.by===k&&x.date>=from&&x.date<=T), s=(state.shifts||[]).filter(x=>x.by===k&&x.day>=from), c=n=>v.filter(x=>x.status===n).length;
    return [`<b>${crmWho(k)}</b>`,esc(new Set(s.map(x=>x.day)).size),esc(nfmt(s.reduce((n,x)=>n+hours(x),0),1)),esc(c('Done')),esc(c('Postponed')),esc(c('Cancelled')),esc(nfmt(crmPot(v),0))];});
  const pts=[...sh.flatMap(x=>[x.inAt&&[x.inAt,ownerLabel(x.by)+' checked in '+crmTime(x.in)],x.outAt&&[x.outAt,ownerLabel(x.by)+' checked out '+crmTime(x.out)]]),...vs.map(v=>(v.startPoint||v.donePoint)&&[v.startPoint||v.donePoint,ownerLabel(v.by)+' at '+v.company+' '+crmTime(v.startAt||v.doneAt)])].filter(Boolean);
  if(pts.length)setTimeout(()=>crmMap(pts));
  return head('Sales',TITLES.visits)+`<div class="zl-by vs-nav"><button type="button" data-ok class="btn btn-sm" aria-label="Day before" onclick="Vis.by(-1)">‹</button><input type="date" class="inp" aria-label="Day" value="${esc(D)}" onchange="if(this.value)Vis.go(this.value)"><button type="button" data-ok class="btn btn-sm" aria-label="Day after" onclick="Vis.by(1)">›</button>${D===T?'':'<button type="button" data-ok class="btn btn-sm" onclick="Vis.go(\'\')">Today</button>'}</div>`+
    (people.length?panel('Check in and check out',table(['Salesman','In','Out','Hours','Visits done','Potential'],rows))+(pts.length?'<section class="card"><div class="card-head"><div class="card-title">Where they were</div></div><div id="crm-map" class="crm-map"></div></section>':'')+panel('Visits',crmVisitTable(vs,true))+
      panel('Last 7 days',table(['Salesman','Days at work','Hours','Visits done','Postponed','Cancelled','Potential (AED)'],wk)):note('No salesmen yet. Give a person the role Sales in Settings → Users & approvals.'));
}
async function crmMap(pts){
  const box=$('#crm-map');if(!box)return;let L;try{L=await loadLeaflet();}catch{box.innerHTML='<div class="ld-empty">The map could not load.</div>';return;}if(!box.isConnected)return;
  const map=L.map(box).setView([25.2,55.3],9);baseTiles(L,map);const ms=pts.map(([p,t])=>L.circleMarker([p.lat,p.lng],{radius:8,color:'#fff',weight:2,fillColor:'#b02a2a',fillOpacity:1}).addTo(map).bindTooltip(esc(t)));
  map.fitBounds(L.latLngBounds(ms.map(m=>m.getLatLng())).pad(.3),{maxZoom:14});
}

/* ================= Pipeline: expected projects ================= */
const PIPE=[['Initial','New contact',10],['Ongoing','Negotiating',30],['Request','Customer request',40],['Quotation','Quotation ready',50],['Sent','Quotation sent',60],['Won','Won this month',100]];
const Pipe={who:'',level:'',set(k,v){this[k]=v;App.render();},
  async drop(e,st){e.preventDefault();e.currentTarget.classList.remove('over');const id=e.dataTransfer.getData('text/plain'), l=crmRow('leads',id);if(!l||leadStage(l.stage)===st)return;
    if(!['Initial','Ongoing'].includes(st))return toast('Open the lead and click “Got a request”.','warn');try{await commit(s=>{s.leads.find(x=>x.id===id).stage=st;});crmDraw();}catch(err){toast(err.message,'bad');}}};
function crmPipeRows(){
  const M=todayISO().slice(0,7), out=[];
  for(const l of seen(state.leads))if(leadOpen(l)&&l.hold?.state!=='Cancelled')out.push({t:'leads',id:l.id,stage:leadStage(l.stage),name:l.company,sub:(l.interests||[]).join(', ')||l.interest||'',value:l.value||0,month:l.expMonth||'',owner:PRIV.lc(l.owner),level:l.priority||'',hold:l.hold,open:`App.go('leads');leadView(${escapeArg(l.id)})`});
  for(const o of seen(state.sales)){const c=get(state,'customers',o.customerId), l=o.siteId&&get(state,'locations',o.siteId), won=['Confirmed','Partially delivered','Delivered'].includes(o.status), open=`App.go('sales');salesView(${escapeArg(o.id)})`;
    const row={t:'sales',id:o.id,name:c?.name||'—',sub:[o.no,l?.name].filter(Boolean).join(' · '),value:salesTotal(o),owner:crmOwnerOf(o),level:c?.priority||'',hold:l?.hold,open};
    if(o.status==='Draft'&&l?.hold?.state!=='Cancelled'&&c?.hold?.state!=='Cancelled')out.push({...row,stage:qStage(o),month:o.expMonth||String(o.due||'').slice(0,7),z:crmZone(o)});
    else if(won&&String((o.talks||[]).find(t=>t.kind==='accepted')?.at||o.date||o.at||'').slice(0,7)===M)out.push({...row,stage:'Won',month:M});}
  return out;
}
function crmPipelinePage(){
  const M=todayISO().slice(0,7), all=crmPipeRows().filter(x=>(!Pipe.who||x.owner===(Pipe.who==='-'?'':Pipe.who))&&(!Pipe.level||x.level===Pipe.level)), pct=Object.fromEntries(PIPE.map(p=>[p[0],p[2]])), sum=(r,f=x=>x.value)=>r.reduce((n,x)=>n+f(x),0), w=x=>x.value*pct[x.stage]/100;
  const open=all.filter(x=>x.stage!=='Won'), won=all.filter(x=>x.stage==='Won'), aed0=v=>v?nfmt(v,0)+' AED':'—', mName=m=>m?new Date(m+'-15').toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'No month yet';
  const months=[...new Set(open.map(x=>x.month))].sort((a,b)=>(a||'9999').localeCompare(b||'9999')), drag=!isOwner();
  return head('Sales',TITLES.pipeline,button('New lead','leadEdit()','btn-primary','plus'))+
    `<div class="ld-stats"><div><b>${esc(aed0(sum(open)))}</b><span>open · ${crmN(open.length,'opportunity','opportunities')}</span></div><div><b>${esc(aed0(sum(open,w)))}</b><span>forecast (value × chance)</span></div><div><b>${esc(aed0(sum(open.filter(x=>x.month&&x.month<=M),w)))}</b><span>forecast this month</span></div><div><b>${esc(aed0(sum(won)))}</b><span>won this month</span></div></div>
    <div class="zl-by">${isSalesman()?'':`<select class="sel" aria-label="Salesman" onchange="Pipe.set('who',this.value)"><option value="">All salesmen</option>${salesmen().map(k=>`<option value="${esc(k)}"${Pipe.who===k?' selected':''}>${crmWho(k)}</option>`).join('')}<option value="-"${Pipe.who==='-'?' selected':''}>Office</option></select>`}
      <select class="sel" aria-label="Priority" onchange="Pipe.set('level',this.value)"><option value="">Every priority</option>${PRIV.LEVELS.map(l=>`<option value="${l}"${Pipe.level===l?' selected':''}>${l.toUpperCase()}</option>`).join('')}</select><span class="sub">Every expected project, from the first contact to the order. The chance grows with each step.</span></div>
    <div class="zl-board pp">${PIPE.map(([k,l,p])=>{const list=all.filter(x=>x.stage===k).sort((a,b)=>b.value-a.value);
      return `<section class="zl-lane" ${drag?`ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="Pipe.drop(event,'${k}')"`:''}><div class="zl-lane-h"><b>${esc(l)}</b><span>${p}%</span></div><div class="pp-sum">${esc(aed0(sum(list)))} · ${list.length}</div>${list.slice(0,50).map(x=>`<article class="zl-card" tabindex="0" role="button" ${drag&&x.t==='leads'?`draggable="true" ondragstart="ZL.drag(event,${escapeArg(x.id)})"`:''} onclick="${x.open}" onkeydown="if(event.key==='Enter')this.click()"><b>${esc(x.name)}</b>${x.sub?`<span>${esc(x.sub)}</span>`:''}<div>${crmLevel(x.level)}${x.z?`<i class="zn-dot zn-${x.z.zone}" title="${esc(crmN(x.z.days,'day')+' without update')}"></i>`:''}${x.hold?`<span class="o-tag">${esc(x.hold.state)}</span>`:''}${!isSalesman()&&x.owner?`<span class="o-tag">${crmWho(x.owner)}</span>`:''}</div><small>${esc(x.value?aed0(x.value):'No value yet')}${x.month&&k!=='Won'?' · '+esc(mName(x.month)):''}</small></article>`).join('')||'<div class="ld-empty">Empty</div>'}</section>`;}).join('')}</div>`+
    panel('Forecast by month','<div class="crm-pad">'+hbars(months.map(m=>{const r=open.filter(x=>x.month===m);return {label:mName(m),value:sum(r,w),sub:' of '+nfmt(sum(r),0)};}),{fmt:v=>nfmt(v,0)+' AED',empty:'No open opportunities.'})+'</div>'+note('Add the expected month and value on a lead or a quotation to place it here.'))+crmQuotePanel(isSalesman()?meKey():Pipe.who==='-'?'':Pipe.who);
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
  async load(){if(CLOUD.demo||this.people||this.err||this.busy)return;this.busy=true;try{[this.people,this.vault]=(await Promise.all(['/people','/vault'].map(p=>CLOUD.raw('POST',{},p)))).map(r=>r.data);}catch(e){this.err=e.message;}this.busy=false;if(App.route==='control'&&this.tab==='contacts'&&!_modalStack)App.render();},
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
  else if(Ctl.tab==='contacts'){body=crmLeaver();setTimeout(()=>Ctl.load());}
  else if(Ctl.tab==='log'){const all=(state.crmLog||[]).slice().reverse(), rows=all.filter(x=>(!Ctl.kind||x.kind===Ctl.kind)&&(!Ctl.who||x.by===Ctl.who));
    body=`<div class="zl-by"><select class="sel" aria-label="Person" onchange="Ctl.set('who',this.value)"><option value="">Everyone</option>${[...new Set(all.map(x=>x.by))].map(k=>`<option value="${esc(k)}"${Ctl.who===k?' selected':''}>${crmWho(k)}</option>`).join('')}</select><select class="sel" aria-label="Kind" onchange="Ctl.set('kind',this.value)"><option value="">Everything important</option>${Object.entries(CTL_KIND).map(([k,l])=>`<option value="${k}"${Ctl.kind===k?' selected':''}>${esc(l)}</option>`).join('')}</select></div>`+
      table(['When','Who','What happened'],rows.slice(0,400).map(x=>[esc(stamp(x.at)),`<b>${crmWho(x.by)}</b>`,esc(x.text)]),'Nothing important yet.');}
  else body=`<form onsubmit="event.preventDefault();crmTimes(this)"><div class="form-grid">${input('Sleeping after (days without contact)','sleep',t.sleep,{type:'number',extra:'min="1"'})}${input('Floating after (days without contact)','float',t.float,{type:'number',extra:'min="2"'})}${input('Quotation warning after (days without update)','quote',t.quote,{type:'number',extra:'min="1"'})}${input('A salesman can edit a new contact for (hours)','edit',t.edit,{type:'number',extra:'min="1"'})}</div>
      <button class="btn btn-primary" data-ok type="submit">Save</button></form>`+note('Sleeping: the salesman gets warnings. Floating: every salesman sees the customer, they all get a notification, and the first one who works on it owns it.');
  return head('Super admin',TITLES.control)+`<section class="card"><div class="mv-tabs">${tab('requests','Requests',wait.length)}${tab('contacts','Contact list')}${tab('log','What changed')}${tab('times','Time limits')}</div><div class="ctl">${body}</div></section>`+(Ctl.tab==='contacts'?salesTeamPanel():'');
}
async function crmTimes(f){const v=k=>Number(f.elements[k].value);await crmDo({op:'times',sleep:v('sleep'),float:v('float'),quote:v('quote'),edit:v('edit')},'Saved.');}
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
   Company → salesman → customers / leads → contact → projects, quotations, people, files, visits. A click on a card opens it,
   the round button opens or closes its branch. Only open branches are drawn, so a long list stays quick. */
const TREE_COLORS=[['#e5484d','#ff8f6b'],['#3b82f6','#5cc8ff'],['#8b5cf6','#d08bff'],['#10a37f','#6fe0b0'],['#f08c00','#ffc857']];
const TREE_IC={
  building:'<path d="M4 21V6l8-3v18M12 9l8 3v9M7 9h2M7 13h2M7 17h2M15.500 14h1.500M15.500 17.500h1.500M2 21h20"/>',
  lead:'<path d="M4 5h16l-6 8v6l-4 2v-8z"/>',pin:'<path d="M12 21s7-6.300 7-11.500a7 7 0 10-14 0C5 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',file:'<path d="M4 7a2 2 0 012-2h4l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2z"/>',
  person:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20a7.500 7.500 0 0115 0"/>',visit:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  group:'<circle cx="9" cy="9" r="3.500"/><path d="M2.500 19a6.500 6.500 0 0113 0M16 6a3.500 3.500 0 010 6.500M18 14.500a6 6 0 013.500 4.500"/>'};
const treeIc=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TREE_IC[k]||TREE_IC.doc}</svg>`;
const Tree={open:null,q:'',who:'',more:{},
  start(){if(!this.open)this.open=new Set(['root',...treePeople().flatMap(k=>['s:'+k,'c:'+k,'l:'+k])]);},
  toggle(k){this.open.has(k)?this.open.delete(k):this.open.add(k);this.draw(k);},
  all(){const keys=treeKeys(), full=keys.every(k=>this.open.has(k));this.open=full?new Set(['root',...treePeople().map(k=>'s:'+k)]):new Set(keys);App.render();},
  set(k){this.who=k;App.render();},find(v){this.q=v;this.draw();},
  draw(k){const box=document.querySelector('.tr-wrap');if(!box)return;const x=box.scrollLeft, y=box.scrollTop;box.innerHTML=treeHtml();box.scrollTo({left:x,top:y,behavior:'instant'});
    const b=k&&[...box.querySelectorAll('[data-k]')].find(e=>e.dataset.k===k);b?.querySelector('.tr-tg')?.focus({preventScroll:true});
    clearTimeout(this.t);if(b?.nextElementSibling)this.t=setTimeout(()=>{const over=b.nextElementSibling.getBoundingClientRect().right-box.getBoundingClientRect().right+30;if(over>0)box.scrollTo({left:box.scrollLeft+over,behavior:'smooth'});},300);},
  go(kind,id,id2){
    if(kind==='customers'){App.go('customers');masterView('customers',id);}else if(kind==='leads'){App.go('leads');leadView(id);}
    else if(kind==='project')projectView(id);else if(kind==='sales'){App.go('sales');salesView(id);}
    else if(kind==='visits'){Vis.day=id;App.go('visits');}else if(kind==='file')fileOpen('locations',id,...id2.split('|'));},
  async demo(on){if(!on&&!confirm('Remove the demo contacts, projects, quotations and visits?'))return;this.open=null;await crmDo({op:'demo',on},on?'The demo data is added for every salesman.':'The demo data is removed.');}
};
const treePeople=()=>[...new Set([...salesmen(),...state.customers.map(c=>PRIV.lc(c.owner)),...(state.leads||[]).map(c=>PRIV.lc(c.owner))])].filter(Boolean).concat([...state.customers,...(state.leads||[])].some(r=>!r.owner)?['']:[]);
const treeText=r=>[r.name,r.company,r.code,r.no,r.phone,r.email,r.contact,...companyPositions(r).flatMap(p=>[p.position,p.phone]),...(r.interests||[]),...(crmIndex().sites.get(r.id)||[]).flatMap(l=>[l.name,l.address,l.contactName,l.contactPhone]),...(crmIndex().sales.get(r.id)||[]).map(o=>o.no)].filter(Boolean).join(' ').toLowerCase();
function treeContacts(kind,who){const q=Tree.q.trim().toLowerCase();
  return (kind==='c'?state.customers.filter(r=>r.active!==false):(state.leads||[]).filter(l=>leadOpen(l))).filter(r=>PRIV.lc(r.owner)===who&&(!q||treeText(r).includes(q))).sort((a,b)=>String(crmName(kind==='c'?'customers':'leads',a)).localeCompare(String(crmName(kind==='c'?'customers':'leads',b))));}
const treeKeys=()=>['root',...treePeople().flatMap(k=>['s:'+k,'c:'+k,'l:'+k]),...state.customers.map(c=>'r:'+c.id),...(state.leads||[]).map(c=>'r:'+c.id),...state.locations.filter(l=>l.ownerType==='customers').map(l=>'p:'+l.id)];
/* one card: {k key, cls, icon or face, title, sub, tags, n children, act} */
function treeNode(x,kids){
  const open=kids&&(Tree.open.has(x.k)||!!Tree.q&&/^(root|[scl]:)/.test(x.k)), more=!!kids;
  const inner=`<span class="tr-f">${x.face?esc(x.face):treeIc(x.icon)}</span><span class="tr-t"><b>${esc(x.title)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}${x.tags?`<span class="tr-g">${x.tags}</span>`:''}</span>`;
  const act=x.act||(more?`Tree.toggle(${escapeArg(x.k)})`:'');
  return `<li class="${open?'is-open':''}"${x.color?` style="--t1:${x.color[0]};--t2:${x.color[1]}"`:''}><div class="tr-n ${x.cls||''}" data-k="${esc(x.k)}">${x.tel?`<a class="tr-b" href="tel:${esc(x.tel.replace(/[^\d+]/g,''))}">${inner}</a>`:`<button type="button" data-ok class="tr-b" onclick="${act}">${inner}</button>`}${more?`<button type="button" data-ok class="tr-tg" aria-expanded="${open}" aria-label="${open?'Close':'Open'} ${esc(x.title)}" onclick="Tree.toggle(${escapeArg(x.k)})"><span>${x.n}</span></button>`:''}</div>${open?`<ul>${kids()}</ul>`:''}</li>`;
}
const treeNone=t=>`<li><div class="tr-n tr-no">${esc(t)}</div></li>`;
function treeSale(o){const z=crmZone(o);return treeNode({k:'o:'+o.id,cls:'tr-s',icon:'doc',title:o.no,sub:qLabel(o)+(salesTotal(o)?' · '+nfmt(salesTotal(o),0)+' AED':''),tags:z&&z.zone!=='green'?crmZoneTag(z):'',act:`Tree.go('sales',${escapeArg(o.id)})`});}
function treeProject(l,sales){
  const mine=sales.filter(o=>o.siteId===l.id), files=[['proposals','Proposal'],['drawings','Drawing']].flatMap(([k,w])=>(l[k]||[]).map(d=>({k,w,d}))), n=mine.length+files.length+(l.contactPhone?1:0);
  return treeNode({k:'p:'+l.id,cls:'tr-s',icon:'pin',title:l.name,sub:l.address||'Project',tags:(l.sharedWith||[]).map(k=>`<span class="o-tag">shared with ${crmWho(k)}</span>`).join('')+(l.hold?statusChip('warn',l.hold.state):''),n,act:`Tree.go('project',${escapeArg(l.id)})`},
    n?()=>mine.map(treeSale).join('')+files.map(f=>treeNode({k:'f:'+f.d.id,cls:'tr-s',icon:'file',title:f.d.name,sub:f.w,act:`Tree.go('file',${escapeArg(l.id)},${escapeArg(f.k+'|'+f.d.id)})`})).join('')+
      (l.contactPhone?treeNode({k:'t:'+l.id,cls:'tr-s',icon:'person',title:l.contactName||'Contact person',sub:l.contactPhone,tel:l.contactPhone}):''):null);
}
function treeContact(kind,r){
  const cust=kind==='c', t=cust?'customers':'leads', ix=crmIndex(), sites=cust?ix.sites.get(r.id)||[]:[], sales=(cust?ix.sales.get(r.id)||[]:[]), ids=new Set(sites.map(l=>l.id)), loose=sales.filter(o=>!ids.has(o.siteId));
  const people=cust?companyPositions(r).filter(p=>p.phone).map(p=>({n:p.position||'Contact',p:p.phone})):r.phone?[{n:r.contact||'Contact person',p:r.phone}]:[];
  const visits=(ix.visits.get(r.id)||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3), a=cust?Ages().customer(r):Ages().lead(r), n=sites.length+loose.length+people.length+visits.length;
  const sub=cust?[sites.length?crmN(sites.length,'project'):'',sales.length?crmN(sales.length,'quotation or order','quotations and orders'):''].filter(Boolean).join(' · ')||r.phone||'No project yet':[leadStage(r.stage),r.value?nfmt(r.value,0)+' AED':''].filter(Boolean).join(' · ');
  return treeNode({k:'r:'+r.id,cls:'tr-c',face:initials(crmName(t,r)),title:crmName(t,r),sub,tags:crmLevel(r.priority)+(a.state==='Active'?'':statusChip(a.state==='Floating'?'neutral':'warn',a.state))+(r.hold?statusChip('warn',r.hold.state):''),n,act:`Tree.go('${t}',${escapeArg(r.id)})`},
    n?()=>sites.map(l=>treeProject(l,sales)).join('')+loose.map(treeSale).join('')+people.map((p,i)=>treeNode({k:'t:'+r.id+i,cls:'tr-s',icon:'person',title:p.n,sub:p.p,tel:p.p})).join('')+
      visits.map(v=>treeNode({k:'v:'+v.id,cls:'tr-s',icon:'visit',title:'Visit '+fmtDate(v.date),sub:v.result||v.reason||v.purpose||v.status,tags:crmVisitChip(v),act:`Tree.go('visits',${escapeArg(v.date)})`})).join(''):null);
}
function treeHtml(){
  Tree.start();const people=treePeople().filter(k=>!Tree.who||k===(Tree.who==='-'?'':Tree.who));
  const group=(kind,k)=>{const l=treeContacts(kind,k), max=Tree.more[kind+k]||40, key=kind+':'+k;
    return treeNode({k:key,cls:'tr-d',icon:kind==='c'?'building':'lead',title:kind==='c'?'Customers':'Leads',n:l.length},l.length?()=>l.slice(0,max).map(r=>treeContact(kind,r)).join('')+(l.length>max?`<li><div class="tr-n tr-s"><button type="button" data-ok class="tr-b" onclick="Tree.more[${escapeArg(kind+k)}]=${max+100};Tree.draw()"><span class="tr-t"><b>Show ${l.length-max} more</b></span></button></div></li>`:''):null);};
  const shown=people.map(k=>({k,n:treeContacts('c',k).length+treeContacts('l',k).length})).filter(x=>!Tree.q||x.n), order=treePeople();
  const branch=({k,n})=>{const open=crmQuotes(k).reduce((t,x)=>t+salesTotal(x.o),0);
    return treeNode({k:'s:'+k,cls:'tr-m',color:TREE_COLORS[order.indexOf(k)%TREE_COLORS.length],face:initials(k?ownerLabel(k):'Office'),title:k?ownerLabel(k):'Office',sub:crmN(n,'contact')+(open&&k?' · '+nfmt(open,0)+' AED quoted':''),n:2},()=>group('c',k)+group('l',k));};
  return `<ul class="tr">${treeNode({k:'root',cls:'tr-r',face:'AM',title:SET.company||'AM Building Solutions',sub:'Contact list',n:shown.length},()=>shown.map(branch).join('')||treeNone(Tree.q?'Nothing matches “'+Tree.q+'”':'No contacts yet'))}</ul>`;
}
function crmTreePage(){
  if(!crmBoss())return note('Only the owner and the administrator can open this page.');
  Tree.start();const has=state.customers.some(c=>c.demo)||(state.leads||[]).some(c=>c.demo), people=treePeople(), full=treeKeys().every(k=>Tree.open.has(k));
  const tab=(k,l)=>`<button type="button" data-ok class="mv-tab${Tree.who===k?' on':''}" onclick="Tree.set(${escapeArg(k)})">${esc(l)}</button>`;
  return head('Sales',TITLES.tree,salesmen().length?okBtn(has?'Remove demo data':'Add demo data',`Tree.demo(${!has})`,''):'')+
    `<section class="card tr-card"><div class="tr-bar"><input class="inp" type="search" aria-label="Search the tree" placeholder="Search a contact, project, phone…" value="${esc(Tree.q)}" oninput="Tree.find(this.value)"><div class="mv-tabs">${tab('','Everyone')}${people.map(k=>tab(k||'-',k?ownerLabel(k):'Office')).join('')}</div>${okBtn(full?'Close all':'Open all','Tree.all()')}</div><div class="tr-wrap">${treeHtml()}</div></section>`;
}

/* ================= Home and notifications ================= */
function crmHomeTop(){const t=(state.visits||[]).filter(v=>v.date===todayISO()&&['Planned','There'].includes(v.status));
  return crmClockCard()+(t.length?panel('Visits today',t.map(crmVisitCard).join('')):'');}
/* the owner's overview: today's sales work */
function crmOwnerPanel(){
  const people=salesmen();if(!people.length)return '';const T=todayISO(), wait=crmReqsFor().length, red=crmQuotes().filter(x=>x.z.zone==='red').length, last=(state.crmLog||[]).slice(-5).reverse();
  const line=(go,html,act)=>`<button type="button" data-ok class="ow-line" onclick="${go}"><span>${html}</span><em>${act}</em></button>`;
  return `<section class="card"><div class="card-head"><div class="card-title">Sales today</div><button type="button" data-ok class="link-btn" onclick="App.go('visits')">Daily visits →</button></div><div class="ow-list">${wait?line("Ctl.tab='requests';App.go('control')",`<b>${crmN(wait,'request')}</b> waiting for your answer`,'Answer →'):''}${red?line("App.go('pipeline')",`${crmN(red,'quotation')} without update for ${crmN(crmT().quote,'day')}`,'Open →'):''}
    ${people.map(k=>{const s=(state.shifts||[]).filter(x=>x.by===k&&x.day===T), v=(state.visits||[]).filter(x=>x.by===k&&x.date===T);return line("App.go('visits')",`<b>${crmWho(k)}</b> ${s.length?(s.some(x=>!x.out)?'at work since '+crmTime(s[0].in):'checked out at '+crmTime(s[s.length-1].out)):'not checked in'} · ${v.filter(x=>x.status==='Done').length} of ${crmN(v.length,'visit')} done`,'Open →');}).join('')}
    ${last.map(x=>line("Ctl.tab='log';App.go('control')",`${crmWho(x.by)}: ${esc(x.text)}`,esc(agoText(x.at)))).join('')}</div></section>`;
}
/* [count, text, route, action, key] like attentionItems() */
function crmAttention(){
  const T=todayISO(), me=meKey(), out=[], add=(n,t,r,a,k)=>{if(n)out.push([n,t,r,a,k]);}, d=new Date(), lim=crmT();
  if(isSalesman()){
    const due=[...seen(state.customers).filter(r=>mineRow(r)&&r.next&&r.next<=T),...leadsDue().filter(mineRow)].length, red=crmQuotes(me).filter(x=>x.z.zone==='red').length, warn=ageRows(me).filter(x=>x.a.warn).length;
    const fl=[...seen(state.customers).filter(r=>r.owner&&!r.partial&&Ages().customer(r).state==='Floating'),...seen(state.leads).filter(r=>r.owner&&leadOpen(r)&&Ages().lead(r).state==='Floating')].length, req=crmReqsFor().length;
    const ans=(state.crmReqs||[]).filter(r=>r.by===me&&r.status!=='Waiting'&&r.answeredAt>crmStore.get('req-seen','')).length, vis=(state.visits||[]).filter(v=>v.date<=T&&['Planned','There'].includes(v.status)).length;
    add(d.getHours()>=9&&d.getHours()<17&&d.getDay()!==0&&!(state.shifts||[]).some(x=>x.by===me&&x.day===T)?1:0,'🕘 You have not checked in today','visits','Check in','in');
    add(red,`⚠️ ${crmN(red,'quotation')} had no update for ${crmN(lim.quote,'day')}: edit ${red===1?'it':'them'} or turn ${red===1?'it':'them'} off`,'pipeline','Open','red');
    add(warn,`😴 ${crmN(warn,'customer is','customers are')} sleeping: call or visit, or everybody will see ${warn===1?'it':'them'}`,'customers','Open','sleep');
    add(fl,`🎈 ${crmN(fl,'customer is','customers are')} on the floating list, open to every salesman`,'customers','Open','float');
    add(ans,`✅ ${crmN(ans,'request was','requests were')} answered`,'requests','Open','ans');
    add(req,`🤝 ${crmN(req,'request')} to quote your project`,'requests','Answer','req');
    add(vis,`📍 ${crmN(vis,'visit')} to do or to close`,'visits','Open','vis');add(due,`📞 ${crmN(due,'follow-up is','follow-ups are')} due`,'customers','Open','due');
  }else if(crmBoss()&&salesmen().length){
    const req=crmReqsFor().length, red=crmQuotes().filter(x=>x.z.zone==='red'&&salesmen().includes(crmOwnerOf(x.o))).length, fl=ageRows('').filter(x=>x.a.state==='Floating').length;
    add(req,`🙋 ${crmN(req,'request from a salesman waits','requests from the salesmen wait')} for an answer`,'control','Answer','req');add(red,`⚠️ ${crmN(red,'quotation')} without update for ${crmN(lim.quote,'day')}`,'pipeline','Open','red');add(fl,`🎈 ${crmN(fl,'customer is','customers are')} floating`,'customers','Open','float');
  }
  return out;
}
/* an open tab of a salesman or the owner looks for changes every 2 minutes (a small question; the workspace is only read when it changed) */
const CrmWatch={timer:null,start(){if(this.timer||CLOUD.demo||!(isSalesman()||isOwner()))return;this.timer=setInterval(()=>this.look(),120000);},
  async look(){if(document.visibilityState!=='visible'||_modalStack||App.editing)return;
    try{const r=await CLOUD.raw('GET',null,'?rev='+(CLOUD.rev||0));if(r?.unchanged||_modalStack||App.editing)return;await refreshCloudWorkspace(false);if(!document.activeElement?.matches?.('input,select,textarea'))crmDraw();}catch(e){console.warn('sales watch',e.message);}}};
