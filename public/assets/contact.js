/* The customer form the way Odoo's contact form works (Dec 2026).
   One page: logo and name on top, smart buttons in the corner, address on the left, website and tags on the right, and the tabs
   Contacts, Projects, Sales & Purchase, Accounting and Notes under it. The contact people and the projects are typed right here and
   everything is saved together with one Save. A smart button saves first, then opens the new quotation, visit or opportunity.
   Loaded before app.js; uses its helpers only when a screen is drawn. */
'use strict';
const EMIRATES=['Dubai','Abu Dhabi','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'], HOME_LAND='United Arab Emirates';
const ADDR_PARTS=['street2','city','state','zip'];
/* the one-line address that prints: parts that the street already mentions are not repeated */
function contactAddress(p){
  const out=[], has=x=>out.join(', ').toLowerCase().includes(x.toLowerCase());
  for(const k of ['street',...ADDR_PARTS,'country']){const v=String(p[k]||'').trim();if(v&&!(k==='country'&&v===HOME_LAND)&&!has(v))out.push(v);}
  return out.join(', ').slice(0,300);
}
/* the address in its boxes; an address written before (or changed somewhere else) goes into the street box */
const addressParts=r=>r.street!=null&&(!r.address||r.address.includes(r.street))?r:{street:r.address||'',country:r.country};
/* contact people of a customer; older customers have only "position / name" and a phone */
/* One person, one record: the work phone and the personal number are written on the contact of the customer. The opportunity, the project,
   the visit, the quotation and the Send window find the person by name and read the numbers from there. Documents and drivers only get
   the work phone, never the personal number. */
const manName=x=>String(x||'').split(' · ')[0].trim();
const waBest=p=>[p?.mobile,p?.phone].find(v=>v&&waNumber(v).length>=8)||'';
const telLink=(v,own)=>v?`<a class="co-link${own?' is-own':''}" href="tel:${esc(v.replace(/[^\d+]/g,''))}" title="${own?'Personal number':'Phone'}" onclick="event.stopPropagation()">${esc(v)}</a>`:'';
const telKeys=v=>{const d=waNumber(v);return d?[v,d,d.replace(/^971/,'0')]:[];};
/* put what is known about a person on the customer: a new person is added, an empty box is filled, and a personal number typed by hand replaces the old one */
function personPut(s,custId,p,typed=false){
  const c=get(s,'customers',custId), name=manName(p.name).slice(0,80);if(!c||c.masked||c.partial||!name)return false;
  const list=contactPeople(c).map(x=>({...x})), x=list.find(y=>contactLow(manName(y.name))===contactLow(name)), old=JSON.stringify(list), his=k=>p[k]&&p[k]!==c[k]&&!list.some(y=>y!==x&&y[k]===p[k])?p[k]:'', work=his('phone'), mail=his('email');
  if(!x){if(list.length>=50)return false;list.push({name,job:p.job||'',email:mail,phone:work,...(p.mobile?{mobile:p.mobile}:{})});}
  else{if(work&&!x.phone)x.phone=work;if(mail&&!x.email)x.email=mail;if(p.job&&!x.job)x.job=String(p.job).slice(0,80);
    if(p.mobile&&!x.mobile)x.mobile=p.mobile;
    else if(typed&&(p.mobile||'')!==(x.mobile||'')){need(crmMay('customers',c),'The personal number of '+name+' is locked. Open the customer and click “Ask to edit”.');if(p.mobile)x.mobile=p.mobile;else delete x.mobile;}}
  if(JSON.stringify(list)!==old){ctStore(c,list);c.at=now();}
  return true;
}
/* a contact was changed on the customer: his opportunities, projects and open quotations follow */
function personSpread(s,c,was){
  const next=contactPeople(c);
  was.forEach((o,i)=>{const key=contactLow(manName(o.name));if(!key)return;const n=next.find(y=>contactLow(manName(y.name))===key)||(was.length===next.length?next[i]:null);if(!n)return;
    const follow=(t,r,keys)=>{if(r.masked||isSalesman()&&t==='leads'&&!mineRow(r))return;for(const [k,a,b] of keys)if(b&&a!==b&&(r[k]||'')!==b&&(!r[k]||r[k]===a&&crmMay(t,r)))r[k]=b;};
    for(const l of s.leads||[])if(l.customerId===c.id&&contactLow(manName(l.contact))===key)follow('leads',l,[['contact',l.contact,n.name],['phone',o.phone||'',n.phone],['email',o.email||'',n.email]]);
    for(const l of s.locations)if(l.ownerType==='customers'&&l.ownerId===c.id&&contactLow(manName(l.contactName))===key)follow('locations',l,[['contactName',l.contactName,contactLow(n.name)===contactLow(o.name)?'':n.name],['contactPhone',o.phone||'',n.phone]]);
    if(contactLow(n.name)!==contactLow(o.name))for(const q of s.sales)if(q.customerId===c.id&&q.status==='Draft'&&!q.masked&&contactLow(q.contact)===contactLow(o.name))q.contact=n.name;});
}
/* the personal number behind an opportunity or a project */
const leadMobile=l=>personOf(get(state,'customers',l?.customerId),l?.contact)?.mobile||l?.mobile||'';
const siteMobile=l=>personOf(get(state,'customers',l?.ownerId),l?.contactName)?.mobile||'';
/* an opportunity knows its customer and its contact: the number moves to the contact */
function leadLink(s,l,make){if(!l.customerId||!l.contact||!l.mobile&&!make)return;const c=get(s,'customers',l.customerId), had=c&&personOf(c,l.contact)?.mobile;
  if(personPut(s,l.customerId,{name:l.contact,phone:l.phone,email:l.email,mobile:l.mobile})&&(!had||had===l.mobile))delete l.mobile;}
/* who has this number already */
const numberOwner=(v,self)=>{const d=waNumber(v).slice(-9);return d.length<8?'':contactRows().find(x=>x.name!==self&&[x.phone,x.mobile].some(y=>y&&waNumber(y).slice(-9)===d))?.name||'';};
const contactPeople=r=>{const list=companyContacts(r);return list.length?list:companyPositions(r).map(p=>({name:p.position||'',job:'',email:'',phone:p.phone||''}));};

const Cust={
  opps:id=>seen(state.leads).filter(l=>l.customerId===id),
  sales:id=>seen(state.sales).filter(o=>o.customerId===id),
  files:id=>(crmIndex().sites.get(id)||[]).reduce((n,l)=>n+(l.drawings?.length||0)+(l.proposals?.length||0),0),
  invoiced:id=>Cust.sales(id).flatMap(o=>o.invoices||[]).filter(i=>i.status==='Posted').reduce((n,i)=>n+invTotal(i),0),
  /* what a smart button opens, once the customer is saved */
  async open(what,id){
    const c=get(state,'customers',id);if(!c)return;const A=escapeArg(id);
    const list=(title,rows,head,more)=>{const b=openModal(`<div class="modal-head"><h3>${esc(title+' · '+c.name)}</h3><button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div><div class="modal-body erp-modal-body">${table(head,rows)}</div>
      <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Close</button>${more}</div>`,'lg');
      b.querySelectorAll('tbody tr').forEach(tr=>{const o=tr.querySelector('.o-open');if(o){tr.classList.add('o-row');tr.onclick=()=>o.click();}});};
    const go=act=>`<button type="button" class="o-open" onclick="closeModal();${act}">View</button>`;
    if(what==='opps'){const l=this.opps(id);if(!l.length)return this.newOpp(id);
      return list('Opportunities',l.slice().reverse().map(x=>[`<b>${esc(oppName(x))}</b>`+go(`pipeOpen('leads',${escapeArg(x.id)})`),x.value?esc(nfmt(x.value,0)):'—',esc(leadOpen(x)?pipeName(pipeRow('leads',x).col):x.stage)]),['Opportunity','Expected revenue (AED)','Stage'],button('New opportunity',`closeModal();Cust.newOpp(${A})`,'btn-primary'));}
    if(what==='sales'){const l=this.sales(id).slice().sort(dateSort);if(!l.length)return salesEdit('','',{customerId:id});
      return list('Quotations and orders',l.map(o=>[`<b>${esc(o.no)}</b>`+go(`pipeOpen('sales',${escapeArg(o.id)})`),esc(fmtDate(o.date)),fmt2(round2(salesTotal(o)+salesVat(o))),saleChip(o)]),['Number','Date','Total (AED)','Status'],button('New Quotation',`closeModal();salesEdit('','',{customerId:${A}})`,'btn-primary'));}
    if(what==='visits'){const l=(crmIndex().visits.get(id)||[]);if(!l.length)return crmVisitEdit({customerId:id});
      return list('Visits',l.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(v=>[esc(fmtDate(v.date)),crmWho(v.by),crmVisitChip(v),esc(v.result||v.reason||v.purpose||'')]),['Date','Salesperson','Status','Result'],isSalesman()?button('Log a visit',`closeModal();crmVisitEdit({customerId:${A}})`,'btn-primary'):'');}
    const s=document.getElementById(what==='invoices'?'co-invoices':'co-projects');if(what==='invoices'&&s)return $(`#view .co-smart[data-target="co-invoices"]`)?.click();
    if(what==='invoices')return toast('Nothing invoiced yet.','warn');s?.scrollIntoView({behavior:'smooth'});
  },
  editAt(tab,id){const f=masterEdit('customers',id)||$('#view form.o-form-page'), b=f?.querySelector(`.od-tab[data-p="${tab}"]`);if(b){odTab(b);const box=f.querySelector(`.od-pane[data-p="${tab}"] .ct-add`);b.scrollIntoView({block:'center'});}},
  async newOpp(id){const c=get(state,'customers',id), p=crmPerson(c);
    try{const l=await Opp.create({company:c.name,title:'',phone:p.phone||'',email:c.email||'',value:'',priority:c.priority||''});pipeOpen('leads',l);}catch(e){toast(e.message,'bad');}},
  smart(id){
    const n=id?{opps:this.opps(id).length,sales:this.sales(id).length,inv:this.invoiced(id),vis:(crmIndex().visits.get(id)||[]).length,files:this.files(id)}:{opps:0,sales:0,inv:0,vis:0,files:0};
    return [['opps','chart','Opportunities',n.opps],['sales','invoice','Sales',n.sales],['invoices','invoice','Invoiced',n.inv?nfmt(n.inv,0):0],['visits','pin','Visits',n.vis],['files','pdf','Documents',n.files]];
  }
};

/* ---- related contacts, as in Odoo: a person, or an invoice, delivery or other address of the company ---- */
const CT_TYPES=[['contact','Contact','person',''],['invoice','Invoice','invoice','Invoice Address'],['delivery','Delivery','truck','Delivery Address'],['other','Other','pin','Address']];
const ctType=p=>CT_TYPES.find(t=>t[0]===p?.type)||CT_TYPES[0], ctIcon=t=>t[2]==='person'?CF_ICON.person:ic(t[2]);
/* an address without a name is kept under the name of its type, the way Odoo shows it: "Company, Invoice" */
const ctNamed=p=>!!p?.name&&!(p.type&&p.type!=='contact'&&p.name===ctType(p)[1]);
const ctAddress=p=>contactAddress({country:p.country,street:p.street,...Object.fromEntries(ADDR_PARTS.map(k=>[k,p[k]]))});
/* the first invoice or delivery contact of a customer, and the text that prints for it */
const contactFor=(c,type)=>c?contactPeople(c).find(p=>p.type===type)||null:null;
const contactForText=(c,type)=>{const p=contactFor(c,type), a=p&&ctAddress(p);return a&&ADDR_PARTS.concat('street').some(k=>p[k])?[ctNamed(p)&&p.name,a].filter(Boolean).join(', '):'';};
const ctPeople=list=>list.filter(p=>ctType(p)[0]==='contact').map(c=>({position:[c.name,c.job].filter(Boolean).join(' · '),phone:c.phone||''}));
/* write the contacts on a customer. Adding to the end leaves the older fields as they are, so it also works on a locked customer */
function ctStore(c,next){
  const was=contactPeople(c), print=p=>JSON.stringify([p?.name,p?.job||'',p?.phone||'',p?.type||'contact']), more=next.length>=was.length&&was.every((p,i)=>print(p)===print(next[i])), pos=more&&c.positions?.length?[...c.positions,...ctPeople(next.slice(was.length))]:ctPeople(next);
  if(next.length)c.contacts=next;else delete c.contacts;
  c.positions=pos;if(!more||!c.position)c.position=pos[0]?.position||'';if(!more||!c.contactPhone)c.contactPhone=pos[0]?.phone||'';
}
const ctCard=(p,i)=>{const t=ctType(p), a=t[0]==='contact'?'':ctAddress(p);return `<div class="ct-card" role="button" tabindex="0" data-ct="${i}" aria-label="Open ${esc(p.name)}"><span class="pk-av${t[0]==='contact'?'':' is-ic'}">${t[0]==='contact'?esc(initials(p.name)):ctIcon(t)}</span><div><b>${esc(p.name)}</b>${ctNamed(p)&&t[0]!=='contact'?`<small>${t[3]}</small>`:''}${p.job?`<small>${esc(p.job)}</small>`:''}${p.email?`<a class="co-link" href="mailto:${esc(p.email)}">${esc(p.email)}</a>`:''}${telLink(p.phone)}${p.mobile?`<span class="ct-own"><small>Personal</small>${Lists.tel(p.mobile)}</span>`:''}${a?`<small>${esc(a)}</small>`:''}</div></div>`;};
const ctClick=(box,open)=>{box.addEventListener('click',e=>{const k=e.target.closest('[data-ct]');if(k&&!e.target.closest('a'))open(+k.dataset.ct);});box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-ct]')){e.preventDefault();open(+e.target.dataset.ct);}});};
/* the window. p: the contact to open (nothing = a new one); home: the address of the company; save(contact) and remove() give it back */
function contactWindow({p=null,home='',lock=false,co='',save,remove,type='contact',name=''}){
  const x=p||{type,name,country:HOME_LAND}, ph=t=>`placeholder="${esc(t)}" autocomplete="off"`, v=k=>esc(x[k]||''), box=(label,n,o='')=>`<input name="${n}" aria-label="${label}" value="${v(n)}" maxlength="120" ${ph(label)} ${o}>`;
  const b=openModal(`<form autocomplete="off"><div class="modal-head"><h3>${p?'Open: Related Contacts':'Create Related Contacts'}</h3><button type="button" data-ok class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div>
    <div class="modal-body erp-modal-body"><div class="erp-error" role="alert"></div><fieldset class="cf ct cw">
      <div class="cw-types" role="radiogroup" aria-label="Type">${CT_TYPES.map(t=>`<label><input type="radio" name="type" value="${t[0]}"${ctType(x)[0]===t[0]?' checked':''}><span>${ctIcon(t)}${t[1]}</span></label>`).join('')}</div>
      <div class="cf-top"><div class="cw-pic" aria-hidden="true"></div><div class="cf-main">
        <input class="cf-name" name="name" maxlength="80" value="${ctNamed(x)?v('name'):''}" ${ph('Name')} aria-label="Name">
        <label class="cf-line" data-job title="Job position">${ic('users')}<input name="job" maxlength="80" value="${v('job')}" ${ph('Job position')} aria-label="Job position"></label>
        <label class="cf-line" title="Email">${CF_ICON.mail}<input name="email" type="text" inputmode="email" maxlength="120" value="${v('email')}" ${ph('Email')} aria-label="Email"></label>
        <label class="cf-line" title="Phone">${CF_ICON.phone}<span class="cf-cc">+971</span><input name="phone" type="tel" inputmode="tel" value="${esc(uaeLocal(x.phone))}" ${ph('Work phone')} aria-label="Phone"><small class="cf-kind">Work</small></label>
        <label class="cf-line" data-job title="Personal number">${ic('phone')}<span class="cf-cc">+971</span><input name="mobile" type="tel" inputmode="tel" value="${esc(uaeLocal(x.mobile))}" ${ph('Personal number')} aria-label="Personal number"><small class="cf-kind">Personal</small></label><p class="sub cw-dup" role="status" hidden></p></div></div>
      <div class="cf-groups"><div class="cf-group"><div class="cf-row ct-addr" data-adr><label for="cw-street"></label><div class="cf-val"><input id="cw-street" name="street" maxlength="300" value="${v('street')}" ${ph('Street')} aria-label="Street">${box('Street 2','street2')}
          <div class="ct-3">${box('City','city')}${box('Emirate','state','list="cw-em"')}${box('ZIP','zip')}${box('Country','country')}</div><datalist id="cw-em">${EMIRATES.map(e=>`<option value="${e}">`).join('')}</datalist></div></div>
        <div class="cf-row" data-home><label>Company Address</label><div class="cf-val"><span class="ct-txt">${esc(home||'—')}</span></div></div></div>
        <div class="cf-group"><textarea class="inp od-area" name="notes" rows="3" maxlength="2000" aria-label="Notes" ${ph('Internal notes…')}>${v('notes')}</textarea></div></div></fieldset></div>
    <div class="modal-foot cw-foot"><button type="submit" class="btn btn-primary">Save &amp; Close</button>${p?'':'<button type="button" class="btn btn-primary" data-new>Save &amp; New</button>'}<button type="button" class="btn btn-ghost" onclick="closeModal()">Discard</button>${p&&remove&&!lock?`<button type="button" class="btn btn-ghost cw-del" data-del>${ic('trash')}Remove</button>`:''}</div></form>`,'lg cm');
  const f=b.querySelector('form'), kind=()=>CT_TYPES.find(t=>t[0]===f.elements.type.value);f.noValidate=true;
  const face=()=>{const t=kind(), person=t[0]==='contact';f.querySelector('.cw-pic').innerHTML=ctIcon(t);f.querySelectorAll('[data-job]').forEach(e=>{e.hidden=!person;});f.querySelector('[data-adr]').hidden=person;f.querySelector('[data-home]').hidden=!person;f.querySelector('[data-adr]>label').textContent=t[3];};
  f.querySelectorAll('[name=type]').forEach(r=>r.addEventListener('change',face));face();
  // a locked contact: what is written stays, what is empty can be filled
  if(lock){f.querySelectorAll('[name=type]').forEach(e=>{e.disabled=!e.checked;});f.querySelectorAll('.cw input:not([type=radio])').forEach(e=>{if(e.value){e.readOnly=true;e.classList.add('crm-locked');}});}
  f.addEventListener('change',e=>{if(!['phone','mobile'].includes(e.target.name))return;const n=f.querySelector('.cw-dup'), who=['phone','mobile'].map(k=>numberOwner(phoneText.ok(f.elements[k].value),p&&co?co+', '+p.name:'')).find(Boolean);n.hidden=!who;n.textContent=who?'This number is already saved for '+who+'.':'';});
  const read=()=>{
    const val=k=>String(f.elements[k].value||'').trim(), t=kind(), bad=(k,m)=>{const e=Error(m);e.at=f.elements[k];throw e;}, out={...(p||{}),type:t[0],name:val('name')||(t[0]==='contact'?bad('name','Contacts require a name.'):t[1]),job:t[0]==='contact'?val('job'):'',email:val('email').toLowerCase(),phone:'',notes:val('notes')};
    if(out.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(out.email))bad('email','Enter a valid email address.');
    for(const k of ['phone','mobile'])try{out[k]=phoneText(val(k));}catch(e){bad(k,e.message);}if(t[0]!=='contact'||!out.mobile)delete out.mobile;
    const has=t[0]!=='contact'&&['street',...ADDR_PARTS].some(val);for(const k of ['street',...ADDR_PARTS,'country'])out[k]=has?val(k):'';
    for(const k of ['notes','street',...ADDR_PARTS,'country'])if(!out[k])delete out[k];if(t[0]==='contact')delete out.type;
    return out;
  };
  const go=async again=>{if(f.dataset.busy)return;clearFieldErrors(f);f.querySelector('.erp-error').textContent='';f.dataset.busy='1';
    try{await save(read());const t=kind()[0];closeModal(b);if(again)contactWindow({home,save,type:t});}
    catch(e){delete f.dataset.busy;if(e.at){showFieldError(e.at,e.message);e.at.focus();}else f.querySelector('.erp-error').textContent=e.message;}};
  f.onsubmit=e=>{e.preventDefault();go(false);};const n=f.querySelector('[data-new]'), d=f.querySelector('[data-del]');if(n)n.onclick=()=>go(true);
  if(d)d.onclick=async()=>{try{await remove();closeModal(b);}catch(e){f.querySelector('.erp-error').textContent=e.message;}};
  if(!p)f.elements.name.focus();
  return b;
}
/* the same window on the customer's page: saved at once */
Cust.contact=(id,i=-1)=>{
  const r=get(state,'customers',id), list=contactPeople(r), p=list[i]||null;
  return contactWindow({p,home:r.address||'',co:r.name,lock:!!p&&!crmMay('customers',r),save:async x=>{await Cust.put(id,l=>p?l.map((y,n)=>n===i?x:y):[...l,x],p?r:null);toast(p?'Contact saved.':x.name+' added.','ok');},remove:()=>Cust.put(id,l=>l.filter((y,n)=>n!==i),r)});
};
Cust.put=async(id,change,was)=>{await commit(s=>{const c=get(s,'customers',id);need(c&&(!was||sameCloudRecord(was,c)),'This customer changed. Close the window and open it again.');const next=change(contactPeople(c));need(next.length<=50,'A customer can have 50 contacts at most.');
  const old=contactPeople(c);ctStore(c,next);personSpread(s,c,old);c.at=now();});App.render();};
/* the contacts on the customer's page */
function contactsPanel(id){
  const list=contactPeople(get(state,'customers',id)), A=escapeArg(id);
  setTimeout(()=>{const b=document.querySelector('#co-people .ct-cards');if(b&&!b.dataset.on){b.dataset.on='1';ctClick(b,i=>Cust.contact(id,i));}});
  return `<section class="card erp-table proj-panel" id="co-people"><div class="card-head"><div class="card-title">Contacts</div><button type="button" class="co-mini" onclick="Cust.contact(${A})">Add</button></div>
    ${list.length?`<div class="ct-cards">${list.map(ctCard).join('')}</div>`:'<p class="od-new ct-none">No contacts yet.</p>'}</section>`;
}
/* ---- the form ---- */
/* pop = {name, done(customer), what}: the form opens as a window on top of the page that needs the customer, and gives it back */
function customerEdit(id,pop){
  const old=get(state,'customers',id), row=old||{country:HOME_LAND,name:pop?.name||''}, ad={country:'',...addressParts(row)}, may=!old||crmMay('customers',old), office=!isSalesman();
  const people=contactPeople(row), sites=id?customerProjects(state,id).filter(l=>!l.masked):[], ph=x=>`placeholder="${esc(x)}" autocomplete="off"`;
  const give=(isSalesman()?!old||mineRow(old):crmBoss())?salesmen().filter(k=>k!==meKey()):[];
  const box=(label,name,value,o='')=>`<input name="${name}" aria-label="${esc(label)}" value="${esc(value??'')}" maxlength="120" ${o}>`;
  const line=(icon,title,inner)=>`<label class="cf-line" title="${esc(title)}">${icon}${inner}</label>`;
  const cell=(label,name,value,o='')=>`<div class="field"><label>${esc(label)}<input class="inp" name="${name}" aria-label="${esc(label)}" value="${esc(value??'')}" ${o}></label></div>`;
  const pic=validImage(row.image), tabs=(k,t)=>[k,t];
  const form=formModal(pop?(old?'Open: ':'Create ')+(pop.what==='company'?'Company':'Customer'):(old?'Edit ':'New ')+'Customer',`<div class="cf ct">
    <div class="co-smart-row ct-smart">${(isOps()?[]:Cust.smart(id)).map(([k,i,t,n])=>`<button type="button" class="co-smart" data-go="${k}">${ic(i)}<span><b>${esc(n)}</b><small>${esc(t)}</small></span></button>`).join('')}</div>
    <div class="cf-top">
      <div class="cf-avatar" data-image-picker>
        <label class="image-preview cf-pic" for="cf-photo" title="${pic?'Change':'Add'} logo">${pic?thumb(row.image,'Logo','thumb-preview'):`<span class="cf-pic-empty">${CF_ICON.logo}<b>Add Logo</b></span>`}</label>
        <input id="cf-photo" class="cf-file" name="photo" type="file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="Logo">
        ${pic?'<label class="cf-remove"><input type="checkbox" name="removeImage"> Remove logo</label>':''}
      </div>
      <div class="cf-main">
        <input class="cf-name" name="name" value="${esc(row.name||'')}" ${ph('Name (company or person)')} aria-label="Name">
        <div class="cf-line" title="Company, when this is a person">${ic('users')}${coBox('employer','Company',{value:row.employer||'',what:'company',placeholder:'Company (only when this is a person)'})}</div>
        ${line(CF_ICON.mail,'Email',`<input name="email" type="email" value="${esc(row.email||'')}" ${ph('Email')} aria-label="Email">`)}
        ${line(CF_ICON.phone,'Phone',`<span class="cf-cc">+971</span><input name="phone" type="tel" inputmode="tel" value="${esc(uaeLocal(row.phone))}" ${ph('Phone')} aria-label="Phone">`)}
        <label class="cf-line" data-own title="Personal number" ${row.employer||row.mobile?'':'hidden'}>${ic('phone')}<span class="cf-cc">+971</span><input name="mobile" type="tel" inputmode="tel" value="${esc(uaeLocal(row.mobile))}" ${ph('Personal number')} aria-label="Personal number"><small class="cf-kind">Personal</small></label>
      </div>
    </div>
    <div class="cf-groups">
      <div class="cf-group">
        <div class="cf-row ct-addr"><label for="cf-cadr">Address</label><div class="cf-val">
          <input id="cf-cadr" name="address" value="${esc(ad.street||'')}" maxlength="300" ${ph('Street')} aria-label="Street">
          ${box('Street 2','street2',ad.street2,ph('Street 2'))}
          <div class="ct-3">${box('City','city',ad.city,ph('City'))}${box('Emirate','state',ad.state,'list="ct-em" '+ph('Emirate'))}${box('ZIP','zip',ad.zip,ph('ZIP'))}${box('Country','country',ad.country,ph('Country'))}</div>
          <datalist id="ct-em">${EMIRATES.map(x=>`<option value="${x}">`).join('')}</datalist>
          <input type="hidden" name="placeId" value="${esc(row.placeId||'')}"><input type="hidden" name="mapUrl" value="${esc(row.mapUrl||'')}"></div></div>
        ${cfRow('TRN (tax number)','cf-trn',`<input id="cf-trn" name="trn" aria-label="TRN" value="${esc(row.trn||'')}" maxlength="30" ${ph('printed on the tax invoice')}>`)}
        ${studioSlot('customers',row,'left')}
      </div>
      <div class="cf-group">
        ${cfRow('Job position','cf-job',`<input id="cf-job" name="job" aria-label="Job position" value="${esc(row.job||'')}" maxlength="80" ${ph('e.g. Sales Director')}>`)}
        ${cfRow('Website','cf-web',`<input id="cf-web" name="website" aria-label="Website" value="${esc(row.website||'')}" ${ph('e.g. https://www.emaar.com')}>`)}
        ${cfRow('Tags','cf-tag',`<span class="od-tagbox"><span data-chips></span><input id="cf-tag" type="text" list="ct-int" aria-label="Add a tag" ${ph('e.g. Safety nets')}></span><input type="hidden" name="interests" value="${esc((row.interests||[]).join(', '))}"><datalist id="ct-int">${crmInterests().map(t=>`<option value="${esc(t)}">`).join('')}</datalist>`)}
        ${studioSlot('customers',row,'right')}
      </div>
    </div>
    ${odTabs([
      ['people','Contacts',`<input type="hidden" name="relatedContacts" value="${esc(JSON.stringify(people))}"><div data-people></div>`],
      ['projects','Projects','<div data-projects></div>'],
      ['sales',isOps()?'More':'Sales &amp; Purchase',`<div class="cf-groups"><div class="cf-group">
        ${isOps()?'':office?(salesmen().length?cfRow('Salesperson','cf-owner',`<select id="cf-owner" name="owner" aria-label="Salesperson"><option value="">Office (no salesman)</option>${salesmen().map(k=>`<option value="${esc(k)}"${PRIV.lc(row.owner)===k?' selected':''}>${esc(ownerLabel(k))}</option>`).join('')}</select>`):''):cfRow('Salesperson','cf-me',`<span id="cf-me" class="ct-txt">${esc(ownerLabel(old?.owner||meKey()))}</span>`)}
        ${cfRow('Payment terms','cf-terms',`<input id="cf-terms" name="paymentTerms" aria-label="Payment terms" value="${esc(row.paymentTerms||'')}" maxlength="80" list="ct-terms" ${ph('fills every new quotation, e.g. 30 days')}><datalist id="ct-terms">${TERMS.map(t=>`<option value="${t}">`).join('')}</datalist>`)}
        ${isOps()?'<input type="hidden" name="priority">':cfRow('Priority','cf-prio',`<select id="cf-prio" name="priority" aria-label="Priority"><option value="">Not set</option>${OPP_STARS.map(([k,t])=>`<option value="${k}"${row.priority===k?' selected':''}>${t}</option>`).join('')}</select>`)}
      </div><div class="cf-group">
        ${cfCode('customers',old).replace('>Code<','>Reference<')}
        ${cfRow('Short name','cf-short',`<input id="cf-short" name="short" aria-label="Short name" value="${esc(row.short||'')}" maxlength="30" ${ph('e.g. Emaar — used in lists and messages')}>`)}
      </div></div>`],
      ...(isOps()?[]:[['money','Accounting',`<div class="cf-groups"><div class="cf-group">${cfRow('Credit limit (AED)','cf-credit',`<input id="cf-credit" name="creditLimit" aria-label="Credit limit" type="number" min="0" step="1" value="${esc(row.creditLimit??'')}" ${office?ph('no limit'):'placeholder="set by the office" disabled'}>`)}</div>
        <div class="cf-group">${cfRow('Invoiced','cf-inv',`<span id="cf-inv" class="ct-txt">${old?esc(nfmt(Cust.invoiced(id),2)):'0.00'} AED</span>`)}</div></div>`]]),
      ['notes','Notes',`<textarea class="inp od-area" name="notes" rows="4" maxlength="4000" aria-label="Notes" placeholder="Internal notes…">${esc(row.notes||'')}</textarea>`]])}
    ${studioSlot('customers',row,'more')}
  </div>`,async f=>{
    const data={...old,id:id||(f._id||=key()),name:valOf(f,'name'),code:valOf(f,'code'),phone:readPhone(f,'phone'),active:old?.active!==false,mapUrl:valOf(f,'mapUrl'),placeId:valOf(f,'placeId')};
    const put=(k,v)=>{if(v===''||v==null||Array.isArray(v)&&!v.length)delete data[k];else data[k]=v;};
    put('placeId',data.placeId);put('mobile',readPhone(f,'mobile'));
    data.email=valOf(f,'email');need(!data.email||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email),'Enter a valid email address.');
    need(data.name.trim(),'Enter a name.');
    await crmCheckEmail(data.email,old?.email);
    // the address: in its boxes, and as the one line that prints
    const parts={street:valOf(f,'address').slice(0,300)};for(const k of [...ADDR_PARTS,'country'])parts[k]=valOf(f,k).slice(0,120);
    const boxes=['street',...ADDR_PARTS].some(k=>parts[k]);
    for(const k of Object.keys(parts))put(k,boxes?parts[k]:'');if(boxes&&!parts.street)data.street='';
    data.address=!may&&old.address?old.address:boxes?contactAddress(parts):'';
    data.website=websiteText(valOf(f,'website'));
    for(const [k,n] of [['trn',30],['short',30],['employer',120],['job',80],['paymentTerms',80],['priority',10]])put(k,valOf(f,k).slice(0,n));
    data.notes=f.elements.notes.value.trim().slice(0,4000);
    put('interests',crmTags(valOf(f,'interests')));
    if(office&&f.elements.creditLimit){const c=valOf(f,'creditLimit');put('creditLimit',c===''?'':qty(c,'Credit limit',true));}
    // contact people
    const contacts=ctList();need(contacts.length<=50,'A customer can have 50 contacts at most.');
    if(JSON.stringify(contacts)!==JSON.stringify(people))ctStore(data,contacts);
    // projects
    const projects=[], names=new Set();
    for(const l of projectLines()){
      const v=k=>String(fieldValue(l,k)||'').trim(), prior=sites.find(x=>x.id===l.dataset.site), files=[...(l.querySelector('[type=file]')?.files||[])], fail=(k,t)=>{const e=Error(t);e.at=l.querySelector(`[name$="_${k}"]`);throw e;};
      const pmob=v('pmobile'), p={name:v('pname').slice(0,90),address:v('paddr').slice(0,300),url:v('purl'),contactName:manName(v('pperson')).slice(0,80),contactJob:v('pjob').slice(0,80),contactPhone:'',consultant:v('pcons').slice(0,120),notes:v('pnotes').slice(0,4000)};
      if(!prior&&!files.length&&!['name','address','url','contactName','contactJob','consultant','notes'].some(k=>p[k])&&!v('pphone')&&!pmob)continue;
      if(prior&&p.contactName===siteName(prior)&&p.contactJob===siteJob(prior)){p.contactName=prior.contactName||'';p.contactJob=prior.contactJob||'';}   // an older "Ahmed · Store Keeper" stays as it was
      if(!p.name)fail('pname','Type the project name.');
      if(names.has(p.name.toLowerCase()))fail('pname','This customer already has a project with this name.');names.add(p.name.toLowerCase());
      if(!p.address)p.address=data.address;if(!p.address)fail('paddr','Type where the project is.');
      try{p.url=mapText(p.url);}catch(e){fail('purl',e.message);}
      try{p.contactPhone=phoneText(v('pphone'));}catch(e){fail('pphone',e.message);}
      let mobile='';try{mobile=phoneText(pmob);}catch(e){fail('pmobile',e.message);}if(mobile&&!p.contactName)fail('pperson','Type who has this number.');
      const drawings=[];for(const x of files)drawings.push(await drawingRead(x));
      projects.push({id:prior?.id||(l._id||=key()),prior,p,drawings,mobile,typed:uaeLocal(mobile)!==(l.dataset.own||''),assign:v('passign')});
    }
    const gone=sites.filter(s=>!projects.some(x=>x.id===s.id));
    const busy=gone.find(s=>projectBusy(s.id));need(!busy,'“'+busy?.name+'” has orders, deliveries or files, so it cannot be removed.');
    data.x=studioRead(f,'customers',old);
    data.image=await imageValue(f,old?.image);
    await Places.check(f,data,old);
    const pick=f.elements.namedItem('owner'), owner=pick?PRIV.lc(pick.value):isSalesman()&&!old?meKey():PRIV.lc(old?.owner), moved=owner!==PRIV.lc(old?.owner);
    if(owner){data.owner=owner;if(moved||!data.ownedAt)data.ownedAt=now();}else{data.owner=null;delete data.ownedAt;}
    await commit(s=>{
      const existing=get(s,'customers',data.id);
      need(!old||sameCloudRecord(old,existing),'This record changed. Reopen it before saving.');
      codeCheck(s,'customers',data);
      need(PRIV.taken(s,data)?.kind!=='place'||old?.placeId===data.placeId,'This company was just added by a colleague. Open that customer instead.');
      add(s.customers,{...data,at:now()});
      const saved=get(s,'customers',data.id);if(!owner){delete saved.owner;delete saved.ownedAt;}
      if(old)personSpread(s,saved,people);
      for(const {id:pid,prior,p,drawings,mobile,typed} of projects){
        if(p.contactName&&(typed||p.contactName!==prior?.contactName||p.contactJob!==(prior?.contactJob||'')||p.contactPhone!==(prior?.contactPhone||'')))personPut(s,data.id,{name:p.contactName,job:siteJob(p),phone:p.contactPhone,mobile},typed);
        const cur=get(s,'locations',pid);need(!prior||cur&&cur.ownerId===data.id,'A project was removed in the meantime. Open the customer again.');
        if(prior&&!drawings.length&&Object.keys(p).every(k=>(prior[k]||'')===p[k]))continue;   // nothing typed in this project
        need(!prior||sameCloudRecord(prior,cur),'The project “'+p.name+'” changed. Reopen the customer before saving.');
        add(s.locations,{city:'',lat:null,lng:null,stock:false,...cur,id:pid,...p,...(drawings.length?{drawings:[...(cur?.drawings||[]),...drawings]}:{}),project:true,active:true,delivery:true,ownerType:'customers',ownerId:data.id,at:now()});
        if(!p.contactJob)delete get(s,'locations',pid).contactJob;
      }
      for(const g of gone){const l=get(s,'locations',g.id);if(l)l.active=false;}
      // the office moved the customer to another salesman: his leads and sales go with him
      if(old&&moved)for(const t of ['sales','leads'])for(const r of s[t]||[])if(r.customerId===data.id){if(owner){r.owner=owner;if(t==='leads')r.ownedAt=now();}else{delete r.owner;delete r.ownedAt;}}
    });
    // projects given to another salesman: both see the project, the customer stays with its salesman
    for(const {id:pid,assign} of projects)if(assign&&assign!==owner)try{await crmAct({op:'share',siteId:pid,to:assign,on:true});}catch(e){toast(e.message,'bad');}
    const next=f._next;f._next='';
    if(pop){const c=get(state,'customers',data.id);setTimeout(()=>pop.done?.(c));return old?'Saved.':c.name+' added.';}
    setTimeout(()=>{if(App.editing)return;if(!(App.record&&App.record.args?.[1]===data.id)){if(App.route!=='customers')App.go('customers');masterView('customers',data.id);}if(next)Cust.open(next,data.id);},0);
    return old?'Saved.':'Customer added.';
  },{text:pop?'Save':old?'Save changes':'Save customer',studio:'customers',row,...(pop?{page:false,quiet:true,size:'xl cm',cancel:'Discard'}:{})});
  if(pop){form.querySelector('.ct-smart')?.remove();const n=document.querySelectorAll('#cf-photo').length, p=form.querySelector('#cf-photo');if(n>1&&p){form.querySelector('[for=cf-photo]').htmlFor=p.id='cf-photo'+n;}}

  // Contacts and Projects: filled lines first, then the button under them adds one more
  const lockedLine=(l,on,names)=>{if(!on)return;for(const n of names){const e=l.querySelector(`[name$="_${n}"]`);if(e?.value){e.readOnly=true;e.classList.add('crm-locked');}}};
  // Contacts: the cards, and the window that adds or opens one. The list waits in a hidden field until the customer is saved
  const cbox=form.querySelector('[data-people]'), cfield=form.elements.relatedContacts;
  const ctList=()=>{try{return JSON.parse(cfield.value)||[];}catch{return [];}}, ctPut=l=>{cfield.value=JSON.stringify(l);cfield.dispatchEvent(new Event('input',{bubbles:true}));cfield.dispatchEvent(new Event('change',{bubbles:true}));};
  const ctDraw=()=>{cbox.innerHTML=`<div class="ct-cards">${ctList().map(ctCard).join('')}</div><button type="button" class="btn btn-sm ct-add">+ Add Related Contacts</button>`;};
  const ctOpen=i=>{const p=ctList()[i]||null, e=form.elements, home=contactAddress(Object.fromEntries([['street',e.address.value],...[...ADDR_PARTS,'country'].map(k=>[k,e[k].value])]));
    contactWindow({p,home,co:old?.name||'',lock:!may&&i<people.length&&!!p,save:x=>{const l=ctList();if(p)l[i]=x;else l.push(x);ctPut(l);},remove:()=>ctPut(ctList().filter((y,n)=>n!==i))});};
  ctClick(cbox,ctOpen);cbox.addEventListener('click',e=>{if(e.target.closest('.ct-add'))ctOpen(-1);});ctDraw();
  const projectLines=repeat(form,'[data-projects]',(x,n)=>`<div class="form-grid ct-proj">${cell('Project name',n+'_pname',x.name,'maxlength="90" '+ph('e.g. Dubai Hills Tower B'))}${cell('Location',n+'_paddr',x.address,'maxlength="300" '+ph('empty = the address of the customer'))}
    ${cell('Contact person',n+'_pperson',siteName(x),'maxlength="80" list="ct-people" '+ph('e.g. Ahmed Hassan'))}${cell('Job position',n+'_pjob',siteJob(x),'maxlength="80" '+ph('e.g. Store Keeper'))}${cell('Phone',n+'_pphone',uaeLocal(x.contactPhone),'type="tel" inputmode="tel" '+ph('50 123 4567'))}
    ${cell('Personal number',n+'_pmobile',uaeLocal(siteMobile(x)),'type="tel" inputmode="tel" '+ph('50 123 4567'))}
    ${cell('Google Maps link',n+'_purl',x.url,ph('https://maps.app.goo.gl/…'))}${cell('Consultant',n+'_pcons',x.consultant,'maxlength="120" '+ph('company or engineer'))}
    ${cell('Notes',n+'_pnotes',x.notes,'maxlength="4000" '+ph('optional'))}${give.filter(k=>!(x.sharedWith||[]).includes(k)).length?`<div class="field"><label>Assign to<select class="sel" name="${n}_passign" aria-label="Assign to"><option value="">Nobody, only me</option>${give.filter(k=>!(x.sharedWith||[]).includes(k)).map(k=>`<option value="${esc(k)}">${esc(ownerLabel(k))}</option>`).join('')}</select></label></div>`:''}<div class="field"><label>Drawings<input class="inp" type="file" name="${n}_pfiles" multiple accept="${DRAW_ACCEPT}" aria-label="Drawings"></label>${x.drawings?.length?`<div class="sub">${x.drawings.length} on this project already</div>`:''}</div></div>`,sites,'+ Add Project');
  const pbox=form.querySelector('[data-projects]');
  pbox._lines().forEach((l,i)=>{l.dataset.site=sites[i].id;l.dataset.own=uaeLocal(siteMobile(sites[i]));if(!may)lockedLine(l,true,['pmobile']);if(projectBusy(sites[i].id))l.querySelector('.erp-remove').hidden=true;lockedLine(l,!crmMay('locations',sites[i]),['pperson','pphone']);});
  for(const b of [pbox])b.querySelectorAll(':scope > .btn,:scope > .po-add').forEach(x=>{x.className='btn btn-sm ct-add';x.addEventListener('click',()=>b._lines().pop()?.querySelector('input')?.focus());});
  const bin=l=>{const x=l.querySelector('.erp-remove');x.innerHTML=ic('trash');x.className='od-x erp-remove';x.title='Remove this project';x.setAttribute('aria-label','Remove this project');};
  pbox._lines().forEach(bin);new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>n.matches?.('.erp-line')&&bin(n)))).observe(pbox.firstElementChild,{childList:true});
  const dl=document.createElement('datalist');dl.id='ct-people';form.append(dl);

  // the number on each tab, the names for the projects, and the contact's phone beside his name
  const typed=(l,k)=>String(fieldValue(l,k)||'').trim();
  const count=()=>{const set=(k,n)=>{const t=form.querySelector(`.od-tab[data-p="${k}"]`);t.innerHTML=t.textContent.replace(/ \d+$/,'').replace('&','&amp;')+(n?` <b>${n}</b>`:'');};
    const c=ctList();set('people',c.length);set('projects',pbox._lines().filter(l=>typed(l,'pname')).length);
    dl.innerHTML=c.filter(ctNamed).map(p=>`<option value="${esc(manName(p.name))}">${esc(p.job||'')}</option>`).join('');};
  form.addEventListener('input',count);form.addEventListener('input',()=>{const e=form.elements;form.querySelector('[data-own]').hidden=!e.employer.value.trim()&&!e.mobile.value;});
  form.addEventListener('change',e=>{if(e.target===cfield)ctDraw();count();const n=e.target.name||'', l=e.target.closest('.erp-line');
    if(n.endsWith('_pperson')){const c=ctList().find(x=>e.target.value&&contactLow(manName(x.name))===contactLow(manName(e.target.value))), m=l.querySelector('[name$="_pmobile"]');if(c&&!typed(l,'pphone'))l.querySelector('[name$="_pphone"]').value=uaeLocal(c.phone);if(c?.job&&!typed(l,'pjob'))l.querySelector('[name$="_pjob"]').value=c.job;
      if(c||m.value===l.dataset.own){m.value=uaeLocal(c?.mobile);l.dataset.own=m.value;m.readOnly=false;}}
    if(n==='address'&&!form.elements.state.value){const hit=EMIRATES.find(x=>e.target.value.toLowerCase().includes(x.toLowerCase()));if(hit)form.elements.state.value=hit;}
    if(n==='interests')chips();});

  // tags
  const tagBox=form.elements.interests, tagIn=form.querySelector('#cf-tag'), tags=()=>crmTags(tagBox.value), setTags=t=>{tagBox.value=t.join(', ');tagBox.dispatchEvent(new Event('change',{bubbles:true}));};
  const chips=()=>{const b=form.querySelector('[data-chips]');b.innerHTML=tags().map((t,i)=>`<span class="od-tag">${esc(t)}<button type="button" data-i="${i}" aria-label="Remove ${esc(t)}">×</button></span>`).join('');};
  form.querySelector('[data-chips]').onclick=e=>{const b=e.target.closest('button');if(b)setTags(tags().filter((_,i)=>i!==+b.dataset.i));};
  const addTag=()=>{if(tagIn.value.trim()){setTags(crmTags([...tags(),tagIn.value].join(',')));tagIn.value='';}};
  tagIn.onchange=addTag;tagIn.onkeydown=e=>{if(e.key==='Enter'||e.key===','){e.preventDefault();addTag();}};

  // Enter goes on, it does not save half a customer
  form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')&&!e.defaultPrevented)e.preventDefault();});
  // a smart button saves the customer first
  form.querySelector('[type=submit]').addEventListener('click',e=>{if(e.isTrusted||e.detail)form._next='';});
  form.querySelectorAll('[data-go]').forEach(b=>{b.onclick=()=>{const k=b.dataset.go;
    if(k==='files')return odTab(form.querySelector('.od-tab[data-p=projects]'));
    if(old&&!Drafts.dirty()){App.leaveForm();return Cust.open(k,id);}
    if(k==='invoices')return toast('Nothing invoiced yet.','warn');
    form._next=k;form.requestSubmit();};});

  // messages on the right
  const wrap=document.createElement('div');wrap.className='o-form-wrap od-wrap';const sheet=form.querySelector('.o-sheet-edit');
  if(sheet&&isOps())sheet.classList.add('od-sheet');
  else if(sheet){sheet.classList.add('od-sheet');sheet.before(wrap);wrap.append(sheet);const side=document.createElement('aside');side.className='od-chat';side.innerHTML=old?`<div class="od-log">${Chat.list('customers',old)}</div>`:'<p class="od-new">Messages, notes and activities show here after you save.</p>';wrap.append(side);}
  chips();count();
  Places.wire(form,old,pop);
  const free=['priority','notes','interests','owner'];
  crmLock(form,'customers',old,[...form.querySelectorAll('.cf input[name]:not([type=hidden]):not([type=file]):not([type=checkbox]),.cf select[name]')].map(e=>e.name).filter(n=>!free.includes(n)&&!/_p[a-z]+$/.test(n)));
  setTimeout(()=>{if(!old)form.querySelector('.cf-name')?.focus();},0);
  return form;
}
