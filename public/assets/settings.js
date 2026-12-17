/* Settings (Dec 2026): one page with every setting of AMBS. Each row says what it is and how it is set now; a click changes it.
   The super admin and the administrators open it with "Settings" at the bottom of the menu or at the top of every page.
   Here too: Users & sign-ins (add a user, change a job, switch a sign-in off) and Locations. */
'use strict';

/* ---------------- the page ---------------- */
const stRow=(icon,title,now,act,n=0)=>`<button type="button" class="st-row" onclick="${act}"><span class="st-ic" aria-hidden="true">${ic(icon)}</span><span class="st-t"><b>${esc(title)}</b><small>${esc(now)}</small></span>${n?`<i class="o-badge">${n}</i>`:''}</button>`;
const stCard=(title,...rows)=>{rows=rows.filter(Boolean);return rows.length?`<section class="card st-card"><div class="card-head"><div class="card-title">${esc(title)}</div></div><div class="st-list">${rows.join('')}</div></section>`:'';};
const stN=(n,one,many=one+'s')=>nfmt(n,0)+' '+(n===1?one:many);
function settingsPage(){
  const boss=isAdmin(), places=state.locations.filter(l=>l.active!==false), open=state.reviews.filter(r=>!r.resolved).length;
  const t=crmT(), h=ckHours(), wait=boss?crmReqsFor().length:0, demo=Tree.full(), people=stPeople().length;
  const company=stCard('Company',
    stRow('home','Company profile',[SET.company,SET.phone,SET.email].filter(Boolean).join(' · '),'profileEdit()'),
    stRow('pdf','Document layout','How quotations, orders and invoices look on paper','docLookEdit()'),
    stRow('pin','Locations',stN(places.length,'place')+': your stores, customers’ projects, vendors’ sites',"App.go('places')"));
  if(!boss)return head('System',TITLES.settings)+company+(open?reviewsSection():'');
  return head('',TITLES.settings)+ckTwo(
    stCard('People',
      stRow('users','Users & sign-ins',stN(people,'person','people')+' · add a user, change a job, switch a sign-in off',"App.go('users')"),
      stRow('users','Employees',stN((state.employees||[]).filter(e=>e.active!==false).length,'employee'),"App.go('employees')"),
      stRow('check','Purchase approval',poLimit()>0?'From '+nfmt(poLimit(),2)+' AED a Manager must approve':'Switched off: nobody has to approve','poLimitEdit()'))+
    company+
    stCard('Change the screens',
      stRow('edit','Add, rename or hide fields','Studio: customers, quotations, items, deliveries and more','studioPick()'),
      stRow('list','Product options',stN(state.attributes.length,'attribute')+', for example colour and size',"App.go('attributes')")),
    (isOwner()?stCard('CRM',
      stRow('gear','CRM configuration','Teams, activity types and plans, stages, tags, lost reasons',"App.go('crmset')")):'')+
    stCard('Sales',
      stRow('ok','Requests of the salesmen',wait?stN(wait,'request')+' waiting for your answer':'Nothing is waiting',"stControl('requests')",wait),
      stRow('clock','Time limits and work hours','Sleeping after '+t.sleep+' days, floating after '+t.float+' · work '+h.start+' to '+h.end,"stControl('times')"),
      stRow('swap','Give contacts to another salesman','Move everything, or drag single customers',"stControl('contacts')"),
      stRow('history','Who changed what','Everything important, with the person and the time',"stControl('log')"))+
    stCard('Data',
      stRow('sheet','Import from Excel','Bring in customers, contacts, vendors or items from a sheet',"App.go('import')"),
      stRow('ok','Duplicates',Dup.count()?stN(Dup.count(),'possible copy','possible copies')+' to look at':'No copies. Every customer, vendor and item is there once',"App.go('dups')",Dup.count()),
      stRow('download','Export and backup','All data for Odoo or Excel, and the automatic backup of every night',"App.go('export')"),
      stRow('box',demo?'Remove the demo data':'Add demo data',demo?'The demo data is in. Names end in (Demo)':'Practice customers, quotations and orders; gone again with one click',`Tree.demo(${!demo})`),
      CLOUD.demo&&!Sample.loaded()?stRow('download','Load the old sample week','Only in this local copy','Sample.load()'):'',
      stRow('trash','Clear data','Delete everything except parts and raw materials','Sample.clear()')))+
    (open?reviewsSection():'');
}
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
      esc(l.name)+openBtn(`locationView(${escapeArg(l.id)})`),esc(l.ownerId?get(state,l.ownerType,l.ownerId)?.name:'AMBS'),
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
