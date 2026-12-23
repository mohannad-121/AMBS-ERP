/* Settings (Dec 2026): one page with every setting of AMBS. Each row says what it is and how it is set now; a click changes it.
   The super admin and the administrators open it with "Settings" at the bottom of the menu or at the top of every page.
   Here too: Users & sign-ins (add a user, change a job, switch a sign-in off) and Locations. */
'use strict';

/* ---------------- the page ---------------- */
const stRow=(icon,title,now,act,n=0)=>`<button type="button" class="st-row" onclick="${act}"><span class="st-ic" aria-hidden="true">${ic(icon)}</span><span class="st-t"><b>${esc(title)}</b><small>${esc(now)}</small></span>${n?`<i class="o-badge">${n}</i>`:''}</button>`;
const stCard=(title,...rows)=>{rows=rows.filter(Boolean);return rows.length?`<section class="card st-card"><div class="card-head"><div class="card-title">${esc(title)}</div></div><div class="st-list">${rows.join('')}</div></section>`:'';};
const stN=(n,one,many=one+'s')=>nfmt(n,0)+' '+(n===1?one:many);
/* Settings like Odoo's (Dec 2026, the owner): a list of apps on the left, one long page on the right with a grey band per
   section and the settings two by two. A setting is a title, one line about it and either boxes to fill (Save / Discard on top)
   or a link "→ Open …". The search on top keeps only the settings that match. */
const OSet={
  /* app → its sections → its settings. A setting: [title, words for the search, text, link, open, fields html, tick] */
  apps(){
    const boss=isAdmin(), places=state.locations.filter(l=>l.active!==false), t=crmT(), h=ckHours(), wait=boss?crmReqsFor().length:0, demo=Tree.full(), dups=Dup.count();
    const S=(title,words,text,link,open,extra={})=>({title,words,text,link,open,...extra});
    const inp=(label,name,v,o='')=>`<label class="os-f"><span>${esc(label)}</span><input class="inp" name="${name}" value="${esc(v||'')}" aria-label="${esc(label)}" data-was="${esc(v||'')}" ${o}></label>`;
    const company=S('Company','company name phone email address trn tax logo profile','The name, phone, email, address and tax number printed on every document.','Logo and operator name','profileEdit()',
      {fields:inp('Company name','company',SET.company,'maxlength="120"')+inp('Phone','phone',SET.phone,'maxlength="40"')+inp('Email','email',SET.email,'maxlength="120" inputmode="email"')+inp('Address','address',SET.address,'maxlength="300"')+inp('Tax registration (TRN)','trn',SET.trn,'maxlength="30"')});
    const general=['General Settings','gear',[
      ...(boss?[['Users',[S('Users & sign-ins','users people sign in password role job access add user','Add a person, give a job, switch a sign-in off. '+stN(stPeople().length,'person','people')+' now.','Manage Users',"App.go('users')"),
        S('Employees','employees staff team people','The people of AMBS, with their department. '+stN((state.employees||[]).filter(e=>e.active!==false).length,'employee')+'.','Manage Employees',"App.go('employees')")]]]:[]),
      ['Security',[S('Two-step sign-in','two step sign in security code authenticator phone 2fa mfa otp lost phone','After the password, a 6-digit code from an app on your phone.'+(isOwner()?' You can also remove the code of a person who lost the phone.':''),'Set up','Mfa.open()')]],
      ['Companies',[company,S('Document layout','document layout pdf paper quotation invoice look logo colours footer','How quotations, orders and invoices look on paper.','Configure Document Layout','docLookEdit()'),
        S('Locations','locations stores warehouse places projects sites',stN(places.length,'place')+': your stores, the customers’ projects and the vendors’ sites.','Manage Locations',"App.go('places')")]],
      ...(boss?[['Studio',[S('Add, rename or hide fields','studio fields screens customize form','Change the screens yourself: customers, quotations, items, deliveries and more.','Open Studio','studioPick()'),
        S('Product options','attributes options colour color size variants',stN(state.attributes.length,'attribute')+', for example colour and size.','Manage Attributes',"App.go('attributes')")]]]:[])]];
    if(!boss)return [general];
    return [general,
      ['CRM','users',[['Sales team',[...(isOwner()?[S('CRM configuration','crm configuration teams activity types plans stages tags lost reasons','Sales teams, activity types and plans, stages, tags and lost reasons.','Open CRM Configuration',"App.go('crmset')")]:[]),
          S('Requests of the salesmen','requests permissions ask edit day off hours',wait?stN(wait,'request')+' waiting for your answer.':'Nothing is waiting.','Answer requests',"stControl('requests')",{n:wait}),
          S('Give contacts to another salesman','move give contacts customers salesman handover','Move everything of one salesman, or drag single customers.','Move contacts',"stControl('contacts')")]],
        ['Rules',[S('Time limits and work hours','time limits sleeping floating work hours start end late','Sleeping after '+t.sleep+' days, floating after '+t.float+' days · work '+h.start+' to '+h.end+'.','Change the limits',"stControl('times')"),
          S('Who changed what','log history changes audit who','Everything important, with the person and the time.','Open the log',"stControl('log')")]]]],
      ['Purchase','cart',[['Approval',[S('Purchase approval','purchase approval limit approve manager amount','A purchase from this amount (AED, before VAT) waits until a Manager approves it.','','',
          {tick:'poOn',on:poLimit()>0,fields:`<label class="os-f"><span>From (AED)</span><input class="inp" type="number" min="0" step="0.01" name="poLimit" value="${poLimit()>0?poLimit():''}" data-was="${poLimit()>0?poLimit():''}" aria-label="Approval amount"></label>`}),
          S('Second approval','second two approvals approvers large purchase limit manager','From this amount (AED, before VAT) two different Managers must approve. Empty = one approval is enough.','','',
          {fields:`<label class="os-f"><span>From (AED)</span><input class="inp" type="number" min="0" step="0.01" name="poLimit2" value="${poLimit2()||''}" data-was="${poLimit2()||''}" aria-label="Second approval amount"></label>`})]],
        ['Vendor bills',[S('Bill price check','bill price check tolerance purchase price vendor invoice match three way','A bill line priced above the purchase price by more than this (%) is confirmed only by a Manager, with the reason. 0 = any higher price.','','',
          {fields:`<label class="os-f"><span>Tolerance (%)</span><input class="inp" type="number" min="0" max="100" step="0.1" name="billTol" value="${billTol()}" data-was="${billTol()}" aria-label="Bill price tolerance"></label>`})]]]],
      ['Data','sheet',[['Import and export',[S('Import from Excel','import excel csv upload sheet customers contacts vendors items','Bring in customers, contacts, vendors or items from a sheet.','Import',"App.go('import')"),
          ...(canExport()?[S('Export and backup','export backup odoo excel download zip','All data for Odoo or Excel, and the automatic backup of every night.','Export',"App.go('export')")]:[]),
          S('Duplicates','duplicates copies merge double',dups?stN(dups,'possible copy','possible copies')+' to look at.':'No copies: every customer, vendor and item is there once.','Find duplicates',"App.go('dups')",{n:dups})]],
        ['Practice',[S('Demo data','demo practice sample test data',demo?'The demo data is in: names end in (Demo).':'Practice customers, quotations and orders, gone again with one click.',demo?'Remove the demo data':'Add demo data',`Tree.demo(${!demo})`,{tick:'demo',on:demo,act:true}),
          ...(CLOUD.demo&&!Sample.loaded()?[S('Old sample week','sample week local','Only in this local copy.','Load it','Sample.load()')]:[]),
          S('Clear data','clear delete everything reset','Delete everything except parts and raw materials.','Clear data','Sample.clear()',{danger:true})]]]]];
  },
  set(x,i){const tick=x.tick?`<input type="checkbox" class="os-tick" ${x.on?'checked':''} aria-label="${esc(x.title)}" ${x.act?`onclick="event.preventDefault();${x.open}"`:`name="${x.tick}" data-was="${x.on?1:0}"`}>`:'';
    return `<div class="os-set${x.danger?' is-danger':''}" data-q="${esc((x.title+' '+x.words+' '+x.text).toLowerCase())}"><div class="os-l">${tick}</div><div class="os-r"><b>${esc(x.title)}</b>${x.n?` <i class="o-badge">${x.n}</i>`:''}<p>${esc(x.text)}</p>${x.fields?`<div class="os-fs">${x.fields}</div>`:''}${x.link&&!x.act?`<button type="button" class="os-link" data-ok onclick="${x.open}">→ ${esc(x.link)}</button>`:''}</div></div>`;},
  page(){
    const apps=this.apps(), open=state.reviews.filter(r=>!r.resolved).length;
    return `<div class="os"><div class="os-cp"><button type="button" class="btn btn-sm btn-primary" data-ok onclick="OSet.save()">Save</button><button type="button" class="btn btn-sm" data-ok onclick="OSet.discard()">Discard</button><h1>Settings</h1>
        <label class="os-q">${ic('search')}<input type="search" placeholder="Search…" aria-label="Search the settings" oninput="OSet.find(this.value)"></label></div>
      <div class="os-body"><nav class="os-apps" aria-label="Apps">${apps.map(([a,i],k)=>`<button type="button" data-ok class="${k?'':'on'}" data-a="${k}" onclick="OSet.go(${k})">${appArt({'General Settings':'settings',CRM:'pipeline',Purchase:'purchase',Data:'export'}[a]||'settings',i)}<span>${esc(a)}</span></button>`).join('')}</nav>
      <form class="os-main" onsubmit="return false" autocomplete="off">${apps.map(([a,,secs],k)=>`<section class="os-app" data-a="${k}"><h2>${esc(a)}</h2>${secs.map(([t,list])=>`<div class="os-sec"><h3>${esc(t)}</h3><div class="os-grid">${list.map((x,i)=>this.set(x,i)).join('')}</div></div>`).join('')}</section>`).join('')}
        <p class="os-none" hidden>No setting matches your search.</p>${open?reviewsSection():''}</form></div></div>`;
  },
  go(k){const s=document.querySelector(`.os-app[data-a="${k}"]`);if(!s)return;s.scrollIntoView({behavior:'smooth',block:'start'});document.querySelectorAll('.os-apps button').forEach(b=>b.classList.toggle('on',b.dataset.a===String(k)));},
  find(q){q=q.trim().toLowerCase();const words=q.split(/\s+/).filter(Boolean);let any=false;
    document.querySelectorAll('.os-set').forEach(x=>{x.hidden=!words.every(w=>x.dataset.q.includes(w));if(!x.hidden)any=true;});
    document.querySelectorAll('.os-sec').forEach(s=>{s.hidden=!s.querySelector('.os-set:not([hidden])');});document.querySelectorAll('.os-app').forEach(s=>{s.hidden=!s.querySelector('.os-sec:not([hidden])');});
    document.querySelector('.os-none').hidden=any;},
  changed(f){return [...f.querySelectorAll('[data-was]')].some(e=>(e.type==='checkbox'?(e.checked?'1':'0'):e.value.trim())!==e.dataset.was);},
  async save(){const f=document.querySelector('.os-main');if(!f)return;
    if(!this.changed(f))return toast('Nothing changed.','ok');
    try{const e=f.elements, next={};
      if(e.company){for(const n of ['company','phone','email','address','trn'])next[n]=e[n].value.trim();need(next.company,'The company name is needed.');need(!next.email||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(next.email),'Enter a valid email address.');}
      if(e.poLimit){const on=e.poOn.checked, v=e.poLimit.value.trim(), n=on?(v===''?PO_LIMIT_DEFAULT:round2(+v)):0;need(Number.isFinite(n)&&n>=0,'The approval amount must be 0 or more.');next.poLimit=n;}
      if(e.billTol){const v=e.billTol.value.trim(), n=v===''?0:Math.round(+v*10)/10;need(Number.isFinite(n)&&n>=0&&n<=100,'The bill price tolerance is between 0 and 100%.');next.billTol=n;}
    if(e.poLimit2){const v=e.poLimit2.value.trim(), n=v===''?0:round2(+v), first=next.poLimit??poLimit();need(Number.isFinite(n)&&n>=0,'The second approval amount must be 0 or more.');need(!n||!first||n>=first,'The second approval amount must be at or above the first.');next.poLimit2=n;}
      await commit(s=>{s.settings={...s.settings,...next};});toast('Saved.','ok');App.render();}
    catch(err){toast(err.message,'bad');}},
  discard(){App.render();toast('Changes discarded.','ok');}
};
function settingsPage(){setTimeout(()=>{const f=document.querySelector('.os-main');if(!f)return;const on=f.elements.poOn, box=f.elements.poLimit;if(on&&box){const sync=()=>{box.disabled=!on.checked;};on.addEventListener('change',sync);sync();}});
  return OSet.page();}
function stControl(tab){Ctl.tab=tab;App.go('control');}
function poLimitEdit(){
  formModal('Purchase approval',`<div class="form-grid">${input('From this amount a Manager must approve (AED, before VAT)','limit',String(poLimit()),{type:'number',extra:'min="0" step="0.01"'})}</div>`+note('0 = nobody has to approve.'),async f=>{
    const v=valOf(f,'limit'), n=v===''?PO_LIMIT_DEFAULT:round2(+v);need(Number.isFinite(n)&&n>=0,'The amount must be 0 or more.');
    await commit(s=>{s.settings={...s.settings,poLimit:n};});return 'Saved.';},{page:false,size:'sm'});
}
/* Studio works on a screen, so first: which one? */
function studioPick(){
  infoModal('Which screen do you want to change?',`<div class="st-pick">${Object.entries(STUDIO_SCOPES).map(([k,l])=>`<button type="button" class="btn" onclick="closeModal();studioOpenForm('${k}');setTimeout(()=>Studio.open('${k}','form'),150)">${esc(l)}</button>`).join('')}</div>`);
}

/* ---------------- Locations ---------------- */
function placesPage(){
  return head('Settings',TITLES.places,button('Add Custody Location','locationEdit()','btn-primary','plus'))+
    panel('Locations',table(['Location','Company','Address','City','Status'],state.locations.map(l=>[
      esc(l.name)+openBtn(`locationView(${escapeArg(l.id)})`),esc(l.partnerId?get(state,l.ownerType,l.partnerId)?.name:'AMBS'),
      `<div class="addr-cell"><span>${esc(l.address||'—')}</span>${mapBtn(mapsLink(l))}</div>`,esc(l.city),chip(l.active===false?'Archived':'Active')
    ])));
}

/* ---------------- Users & sign-ins ----------------
   Two things make a user: the sign-in (table ambs_erp.members on the server, read with /people, written with /member) and
   the job (settings.roles, which decides what he sees). This page shows and saves both as one. */
const stJobText=v=>({...BIZ_ROLE_TEXT,Manager:'Sees and does everything except Settings; approves purchases',Sales:'Salesman: only their own customers and quotations'})[v];
function stPeople(){
  const rows=new Map(), roles=SET.roles||{}, name=k=>{const e=(state.employees||[]).find(e=>PRIV.lc(e.email)===k||PRIV.lc(e.name)===k);return e?.name||'';};
  for(const m of Ctl.people?.members||[])rows.set(m.email,{email:m.email,name:name(m.email)||m.name||'',level:m.role,on:m.enabled,signin:true});
  for(const k of Object.keys(roles))if(!rows.has(k))rows.set(k,{email:k,name:name(k),level:'staff',on:true,signin:CLOUD.demo||!Ctl.people});   // a job without a sign-in (or still reading)
  const rank={owner:0,admin:1,staff:2};
  return [...rows.values()].map(r=>({...r,job:roleOf(state,r.email)})).sort((a,b)=>rank[a.level]-rank[b.level]||(a.name||a.email).localeCompare(b.name||b.email));
}
const stJob=p=>p.level==='owner'?'Super admin':p.level==='admin'?'Administrator':p.job==='Sales'?'Salesman':p.job||'No job yet';
function usersPage(){
  setTimeout(()=>Ctl.load());
  const last=new Map();for(const x of Ctl.people?.signins||[])if(!last.has(x.email))last.set(x.email,x);
  const list=stPeople(), busy=!CLOUD.demo&&!Ctl.people&&!Ctl.err;
  return head('Settings',TITLES.users,button('Add user','userEdit()','btn-primary','plus'))+(Ctl.err&&!CLOUD.demo?note(Ctl.err,'warn'):'')+
    `<section class="card erp-table">${busy?'<div class="ld-empty">Reading…</div>':table(['Person','Job','Last sign-in','Sign-in'],list.map(p=>{const s=last.get(p.email);return [
      `<b>${esc(p.name||p.email)}</b>${p.name?`<div class="sub">${esc(p.email)}</div>`:''}`+openBtn(`userEdit(${escapeArg(p.email)})`),esc(stJob(p)),s?esc(stamp(s.at)):'—',
      !p.signin?statusChip('warn','Not added yet'):statusChip(p.on?'ok':'bad',p.on?'On':'Off')];}),'Nobody yet.')}</section>`;
}
function userEdit(email=''){
  const old=email?stPeople().find(p=>p.email===email):null, me=email&&PRIV.lc(CLOUD.email)===email, boss=CLOUD.demo||isOwner(), who=old?.name||email;
  const fixed=old&&(old.level==='owner'||me||old.level==='admin'&&!boss);   // the server refuses these too
  const jobs=[['Sales','Salesman'],...BIZ_ROLES.filter(r=>r!=='Sales').map(r=>[r,r]),...(boss||old?.level==='admin'?[['admin','Administrator']]:[])], job0=old?(old.level==='admin'?'admin':old.job):'Sales';
  const say=v=>v==='admin'?'Everything, with Settings and users. Only the super admin can change an administrator.':stJobText(v)||'Choose the job.';
  const form=formModal(old?who:'Add user',`<div class="form-grid">${input('Name','name',old?.name||'',{extra:'maxlength="120" autocomplete="off" placeholder="First and last name"'})}
    ${old?`<div class="field"><label>${CLOUD.demo?'Name at sign-in':'Email'}</label><div class="st-fix">${esc(email)}</div></div>`:input(CLOUD.demo?'Email, or the operator name in this local copy':'Email','email','',{type:CLOUD.demo?'text':'email',extra:'maxlength="200" autocomplete="off"'})}
    ${fixed?`<div class="field"><label>Job</label><div class="st-fix">${esc(stJob(old))}</div></div>`:select('Job','job',jobs,job0,true,'Choose…')}</div>
    ${fixed?'':`<p class="sub st-say" role="status">${esc(say(job0))}</p>${old&&old.signin&&!CLOUD.demo?`<label class="ex-demo"><input type="checkbox" name="on" ${old.on?'checked':''}> Can sign in</label>`:''}`}`,async f=>{
    const name=valOf(f,'name').slice(0,120), to=old?email:PRIV.lc(valOf(f,'email')), job=fixed?job0:valOf(f,'job'), level=job==='admin'?'admin':'staff', on=f.elements.on?f.elements.on.checked:old?.signin?old.on:true;
    need(name,'Enter the name.');need(old||to&&(CLOUD.demo||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)),'Enter a valid email address.');need(job||fixed,'Choose the job.');
    need(old||!stPeople().some(p=>p.email===to),'This person is already in the list.');
    const signin=!CLOUD.demo&&!fixed&&(!old||!old.signin||old.level!==level||old.on!==on||old.name!==name);
    if(signin)try{await CLOUD.raw('POST',{email:to,name,role:level,on},'/member');}
      catch(e){if(e.status!==501||!old?.signin||old.level!==level)throw e;if(old.on!==on)await CLOUD.raw('POST',{email:to,on},'/access');}   // before the database update: the switch and the job still work
    await commit(s=>{
      if(!fixed){
        const roles={...(s.settings.roles||{})};
        if(!Object.keys(roles).length)for(const k of CLOUD.demo?[meKey()]:(Ctl.people?.members||[]).map(m=>m.email))roles[k]='Manager';   // with no jobs at all everybody worked as a Manager: keep it so
        roles[to]=level==='admin'?'Manager':job;s.settings={...s.settings,roles};
      }
      s.employees=s.employees||[];const e=s.employees.find(x=>PRIV.lc(x.email)===to);
      if(e)e.name=name;
      else if(to.includes('@'))s.employees.push({id:key(),name,department:{Sales:'Sales',Purchase:'Purchase',Store:'Store',Driver:'Transport',Accounts:'Accounts'}[job]||'Management',job:'',phone:'',email:to,active:true,at:now(),by:whoami()});
    });
    Ctl.people=null;Ctl.err='';
    if(!old&&!CLOUD.demo)setTimeout(()=>userWelcome(name,to),350);
    return old?'Saved.':'User added.';
  },{text:old?'Save':'Add user',page:false,size:'md'});
  form.elements.job?.addEventListener('change',e=>{form.querySelector('.st-say').textContent=say(e.target.value);});
}
/* what the new person must do once; the owner sends it to him */
const userHow=(name,email)=>`Hello ${name}, you can use AMBS now.\n1. Open ${location.origin}\n2. Click "Create account".\n3. Type this email: ${email} and choose your own password (12 letters or more).\n4. Type the code that comes to your email.`;
function userWelcome(name,email){
  infoModal(name+' is added',`<p>One thing is left: ${esc(name)} makes the password. Send this message:</p><pre class="st-msg">${esc(userHow(name,email))}</pre>`,
    button('Copy the message',`stCopy(${escapeArg(userHow(name,email))})`,'btn-primary','list'));
}
async function stCopy(t){try{await navigator.clipboard.writeText(t);toast('Copied. Paste it in WhatsApp or an email.','ok');}catch{toast('Select the message and copy it.','warn');}}
