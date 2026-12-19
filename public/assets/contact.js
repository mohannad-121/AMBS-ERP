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
/* One person, one record (Odoo res.partner, Dec 2026): a contact person, an invoice address or a delivery address is a partner of its own
   with parentId = its company. Quotations, projects, opportunities and visits keep the id of the person, so a renamed person still shows
   on every document, and two people with the same name are never mixed up. Documents and drivers only get the work phone, never the
   personal number. */
const manName=x=>String(x||'').split(' · ')[0].trim();
const waBest=p=>[p?.mobile,p?.phone].find(v=>v&&waNumber(v).length>=8)||'';
const telLink=(v,own)=>v?`<a class="co-link${own?' is-own':''}" href="tel:${esc(v.replace(/[^\d+]/g,''))}" title="${own?'Personal number':'Phone'}" onclick="event.stopPropagation()">${esc(v)}</a>`:'';
const telKeys=v=>{const d=waNumber(v);return d?[v,d,d.replace(/^971/,'0')]:[];};
/* the people and addresses of a company; all = with the archived ones */
const contactPeople=(c,s=state,all=false)=>c?.id?(s.partners||[]).filter(p=>p.parentId===c.id&&(all||p.active!==false)):[];
/* one person of a company, by id (c may be left out) */
const personOf=(c,id,s=state)=>{const p=id?get(s,'partners',id):null;return p&&p.parentId&&(!c||p.parentId===c.id)?p:null;};
const personName=id=>get(state,'partners',id)?.name||'';
/* the personal number behind an opportunity or a project */
const leadMobile=l=>personOf(null,l?.contactPartnerId)?.mobile||l?.mobile||'';
const siteMobile=l=>personOf(null,l?.contactPartnerId)?.mobile||'';
/* what a contact window gives back, made safe to keep */
const KID_KEYS=['name','type','job','email','phone','mobile','street','street2','city','state','zip','country','notes'];
const kidClean=x=>{const o={};for(const k of KID_KEYS){const v=String(x?.[k]??'').trim();if(v)o[k]=v.slice(0,k==='notes'?2000:k==='street'?300:120);}o.type=CT_TYPES.some(t=>t[0]===o.type)?o.type:'contact';o.name=o.name||ctType(o)[1];return o;};
/* add a person or an address to a company (inside commit) */
function kidAdd(s,companyId,x){
  const c=get(s,'partners',companyId);need(c&&!c.parentId,'This customer no longer exists.');need(contactPeople(c,s).length<50,'A customer can have 50 contacts at most.');
  const row={...kidClean(x),id:x?.id||key(),parentId:c.id,active:true,at:now()};add(s.partners,row);return get(s,'partners',row.id);
}
/* change a person (inside commit); a personal number that is written may only be changed by who may change the customer */
function kidSet(s,id,x){
  const p=get(s,'partners',id);need(p&&p.parentId,'This contact no longer exists.');const c=get(s,'partners',p.parentId), n=kidClean(x);
  if((p.mobile||'')!==(n.mobile||'')&&p.mobile)need(crmMay('customers',c),'The personal number of '+p.name+' is locked. Open the customer and click “Ask to edit”.');
  for(const k of KID_KEYS)delete p[k];Object.assign(p,n,{at:now()});return p;
}
/* take a person away (inside commit): used on a document = archived, never deleted */
function kidDrop(s,id){const p=get(s,'partners',id);if(!p)return '';if(recordIsUsed(s,'partners',id)){p.active=false;p.at=now();return 'archived';}s.partners=s.partners.filter(r=>r.id!==id);return 'deleted';}
/* an opportunity typed with a personal number: the number goes on its contact person */
function leadLink(s,l){const p=personOf(null,l.contactPartnerId,s);if(p&&l.mobile&&!p.mobile){p.mobile=l.mobile;delete l.mobile;}}
/* the person a quotation is for, and where its invoice goes */
const saleContact=o=>personOf(null,o?.contactPartnerId);
const invoiceTo=(o,c)=>{const p=personOf(null,o?.invoicePartnerId);return p?[ctNamed(p)&&p.name,ctAddress(p)].filter(Boolean).join(', ')||p.name:contactForText(c,'invoice');};
/* the choice of a contact person: the people of the company, and a new one */
const manOptions=(list,v)=>'<option value="">—</option>'+list.filter(p=>(p.type||'contact')==='contact'&&(p.active!==false||p.id===v)).map(p=>`<option value="${esc(p.id)}"${p.id===v?' selected':''}>${esc(p.name)}${p.job?' · '+esc(p.job):''}</option>`).join('')+'<option value="+">+ New contact…</option>';
/* who has this number already */
const numberOwner=(v,self)=>{const d=waNumber(v).slice(-9);return d.length<8?'':contactRows().find(x=>x.id!==self&&[x.phone,x.mobile].some(y=>y&&waNumber(y).slice(-9)===d))?.name||'';};

const Cust={
  opps:id=>seen(state.leads).filter(l=>l.partnerId===id),
  sales:id=>seen(state.sales).filter(o=>o.partnerId===id),
  files:id=>(crmIndex().sites.get(id)||[]).reduce((n,l)=>n+(l.drawings?.length||0)+(l.proposals?.length||0),0),
  invoiced:id=>Cust.sales(id).flatMap(o=>o.invoices||[]).filter(i=>i.status==='Posted').reduce((n,i)=>n+invTotal(i),0),
  /* what a smart button opens, once the customer is saved */
  async open(what,id){
    const c=get(state,'partners',id);if(!c)return;const A=escapeArg(id);
    const list=(title,rows,head,more)=>{const b=openModal(`<div class="modal-head"><h3>${esc(title+' · '+c.name)}</h3><button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div><div class="modal-body erp-modal-body">${table(head,rows)}</div>
      <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Close</button>${more}</div>`,'lg');
      b.querySelectorAll('tbody tr').forEach(tr=>{const o=tr.querySelector('.o-open');if(o){tr.classList.add('o-row');tr.onclick=()=>o.click();}});};
    const go=act=>`<button type="button" class="o-open" onclick="closeModal();${act}">View</button>`;
    if(what==='opps'){const l=this.opps(id);if(!l.length)return this.newOpp(id);
      return list('Opportunities',l.slice().reverse().map(x=>[`<b>${esc(oppName(x))}</b>`+go(`pipeOpen('leads',${escapeArg(x.id)})`),x.value?esc(nfmt(x.value,0)):'—',esc(leadOpen(x)?pipeName(pipeRow('leads',x).col):x.stage)]),['Opportunity','Expected revenue (AED)','Stage'],button('New opportunity',`closeModal();Cust.newOpp(${A})`,'btn-primary'));}
    if(what==='sales'){const l=this.sales(id).slice().sort(dateSort);if(!l.length)return salesEdit('','',{partnerId:id});
      return list('Quotations and orders',l.map(o=>[`<b>${esc(o.no)}</b>`+go(`pipeOpen('sales',${escapeArg(o.id)})`),esc(fmtDate(o.date)),fmt2(round2(salesTotal(o)+salesVat(o))),saleChip(o)]),['Number','Date','Total (AED)','Status'],button('New Quotation',`closeModal();salesEdit('','',{partnerId:${A}})`,'btn-primary'));}
    if(what==='visits'){const l=(crmIndex().visits.get(id)||[]);if(!l.length)return crmVisitEdit({partnerId:id});
      return list('Visits',l.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(v=>[esc(fmtDate(v.date)),crmWho(v.by),crmVisitChip(v),esc(v.result||v.reason||v.purpose||'')]),['Date','Salesperson','Status','Result'],isSalesman()?button('Log a visit',`closeModal();crmVisitEdit({partnerId:${A}})`,'btn-primary'):'');}
    const s=document.getElementById(what==='invoices'?'co-invoices':'co-projects');if(what==='invoices'&&s)return $(`#view .co-smart[data-target="co-invoices"]`)?.click();
    if(what==='invoices')return toast('Nothing invoiced yet.','warn');s?.scrollIntoView({behavior:'smooth'});
  },
  editAt(tab,id){const f=masterEdit('customers',id)||$('#view form.o-form-page'), b=f?.querySelector(`.od-tab[data-p="${tab}"]`);if(b){odTab(b);const box=f.querySelector(`.od-pane[data-p="${tab}"] .ct-add`);b.scrollIntoView({block:'center'});}},
  async newOpp(id){const c=get(state,'partners',id), p=crmPerson(c);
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
const ctCard=(p,i)=>{const t=ctType(p), a=t[0]==='contact'?'':ctAddress(p);return `<div class="ct-card" role="button" tabindex="0" data-ct="${esc(p.id||i)}" aria-label="Open ${esc(p.name)}"><span class="pk-av${t[0]==='contact'?'':' is-ic'}">${t[0]==='contact'?esc(initials(p.name)):ctIcon(t)}</span><div><b>${esc(p.name)}</b>${ctNamed(p)&&t[0]!=='contact'?`<small>${t[3]}</small>`:''}${p.job?`<small>${esc(p.job)}</small>`:''}${p.email?`<a class="co-link" href="mailto:${esc(p.email)}">${esc(p.email)}</a>`:''}${telLink(p.phone)}${p.mobile?`<span class="ct-own"><small>Personal</small>${Lists.tel(p.mobile)}</span>`:''}${a?`<small>${esc(a)}</small>`:''}</div></div>`;};
const ctClick=(box,open)=>{box.addEventListener('click',e=>{const k=e.target.closest('[data-ct]');if(k&&!e.target.closest('a'))open(k.dataset.ct);});box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-ct]')){e.preventDefault();open(e.target.dataset.ct);}});};
/* the window. p: the contact to open (nothing = a new one); home: the address of the company; save(contact) and remove() give it back */
function contactWindow({draftArgs,p=null,home='',lock=false,co='',save,remove,type='contact',name='',used=false}){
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
    <div class="modal-foot cw-foot"><button type="submit" class="btn btn-primary">Save &amp; Close</button>${p?'':'<button type="button" class="btn btn-primary" data-new>Save &amp; New</button>'}<button type="button" class="btn btn-ghost" onclick="closeModal()">Discard</button>${p&&remove&&!lock?`<button type="button" class="btn btn-ghost cw-del" data-del title="${used?'Used on documents: it is archived, not deleted':'Remove'}">${ic(used?'box':'trash')}${used?'Archive':'Remove'}</button>`:''}</div></form>`,'lg cm');
  const f=b.querySelector('form'), kind=()=>CT_TYPES.find(t=>t[0]===f.elements.type.value);f.noValidate=true;
  const face=()=>{const t=kind(), person=t[0]==='contact';f.querySelector('.cw-pic').innerHTML=ctIcon(t);f.querySelectorAll('[data-job]').forEach(e=>{e.hidden=!person;});f.querySelector('[data-adr]').hidden=person;f.querySelector('[data-home]').hidden=!person;f.querySelector('[data-adr]>label').textContent=t[3];};
  f.querySelectorAll('[name=type]').forEach(r=>r.addEventListener('change',face));face();
  // a locked contact: what is written stays, what is empty can be filled
  if(lock){f.querySelectorAll('[name=type]').forEach(e=>{e.disabled=!e.checked;});f.querySelectorAll('.cw input:not([type=radio])').forEach(e=>{if(e.value){e.readOnly=true;e.classList.add('crm-locked');}});}
  f.addEventListener('change',e=>{if(!['phone','mobile'].includes(e.target.name))return;const n=f.querySelector('.cw-dup'), who=['phone','mobile'].map(k=>numberOwner(phoneText.ok(f.elements[k].value),p?.id||'')).find(Boolean);n.hidden=!who;n.textContent=who?'This number is already saved for '+who+'.':'';});
  const read=()=>{
    const val=k=>String(f.elements[k].value||'').trim(), t=kind(), bad=(k,m)=>{const e=Error(m);e.at=f.elements[k];throw e;}, out={...(p||{}),type:t[0],name:val('name')||(t[0]==='contact'?bad('name','Contacts require a name.'):t[1]),job:t[0]==='contact'?val('job'):'',email:val('email').toLowerCase(),phone:'',notes:val('notes')};
    if(out.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(out.email))bad('email','Enter a valid email address.');
    for(const k of ['phone','mobile'])try{out[k]=phoneText(val(k));}catch(e){bad(k,e.message);}if(t[0]!=='contact'||!out.mobile)delete out.mobile;
    const has=t[0]!=='contact'&&['street',...ADDR_PARTS].some(val);for(const k of ['street',...ADDR_PARTS,'country'])out[k]=has?val(k):'';
    for(const k of ['notes','street',...ADDR_PARTS,'country'])if(!out[k])delete out[k];if(t[0]==='contact')delete out.type;
    return out;
  };
  // Standalone contacts have a saved parent. Inline contacts stay with their customer form.
  let draftId;
  if(draftArgs&&!lock){
    const fn='companyContactEdit', title=(p?'Edit':'New')+' contact - '+co;
    draftId=Drafts.reopening||Drafts.idOf(fn,draftArgs)+(p?'':'#'+key());
    const cur={id:draftId,form:f,fn,args:draftArgs,title,route:'contacts',initial:Drafts.sig(Drafts.snapshot(f))};
    const saved=Drafts.get(draftId);
    if(saved?.snap)Drafts.restore(f,saved.snap);
    const discard=f.querySelector('.cw-foot [onclick]');
    discard.insertAdjacentHTML('beforebegin','<button type="button" class="btn" data-keep>Keep draft</button>');
    f.querySelector('[data-keep]').onclick=()=>{
      if(f.dataset.busy)return;
      Drafts.save(cur);
      if(Drafts.warned)return;
      closeModal(b);App.render();
    };
    discard.onclick=()=>{Drafts.drop(draftId);closeModal(b);App.render();};
  }
  const go=async again=>{if(f.dataset.busy)return;clearFieldErrors(f);f.querySelector('.erp-error').textContent='';f.dataset.busy='1';
    try{await save(read());const t=kind()[0];closeModal(b);if(draftId&&Drafts.get(draftId)){Drafts.drop(draftId);App.render();}if(again)contactWindow({home,save,type:t,draftArgs,co});}
    catch(e){delete f.dataset.busy;if(e.at){showFieldError(e.at,e.message);e.at.focus();}else f.querySelector('.erp-error').textContent=e.message;}};
  f.onsubmit=e=>{e.preventDefault();go(false);};const n=f.querySelector('[data-new]'), d=f.querySelector('[data-del]');if(n)n.onclick=()=>go(true);
  if(d)d.onclick=async()=>{try{await remove();closeModal(b);if(draftId&&Drafts.get(draftId)){Drafts.drop(draftId);App.render();}}catch(e){f.querySelector('.erp-error').textContent=e.message;}};
  if(!p)f.elements.name.focus();
  return b;
}
/* the same window on the customer's page: saved at once */
Cust.contact=(id,pid='')=>{
  const r=get(state,'partners',id), p=pid?personOf(r,pid):null, used=!!p&&recordIsUsed(state,'partners',p.id);
  return contactWindow({draftArgs:['customers',id,pid],p,home:r.address||'',co:r.name,used,lock:!!p&&!crmMay('customers',r),
    save:async x=>{await commit(s=>{if(p){const cur=get(s,'partners',p.id);need(cur&&sameCloudRecord(p,cur),'This contact changed. Close the window and open it again.');kidSet(s,p.id,x);}else kidAdd(s,id,x);});App.render();toast(p?'Contact saved.':kidClean(x).name+' added.','ok');},
    remove:async()=>{let how='';await commit(s=>{how=kidDrop(s,p.id);});App.render();toast(how==='archived'?p.name+' is used on documents, so it was archived.':p.name+' removed.','ok');}});
};
/* the contacts on the customer's page */
function contactsPanel(id){
  const list=contactPeople(get(state,'partners',id)), A=escapeArg(id);
  setTimeout(()=>{const b=document.querySelector('#co-people .ct-cards');if(b&&!b.dataset.on){b.dataset.on='1';ctClick(b,pid=>Cust.contact(id,pid));}});
  return `<section class="card erp-table proj-panel" id="co-people"><div class="card-head"><div class="card-title">Contacts &amp; Addresses</div><button type="button" class="co-mini" onclick="Cust.contact(${A})">Add</button></div>
    ${list.length?`<div class="ct-cards">${list.map(ctCard).join('')}</div>`:'<p class="od-new ct-none">No contacts yet.</p>'}</section>`;
}
/* ---- the form ---- */
/* pop = {name, done(customer), what}: the form opens as a window on top of the page that needs the customer, and gives it back */
function customerEdit(id,pop){
  const old=get(state,'partners',id), row=old||{country:HOME_LAND,name:pop?.name||''}, ad={country:'',...addressParts(row)}, may=!old||crmMay('customers',old), office=!isSalesman();
  const people=old?contactPeople(old):[], sites=id?customerProjects(state,id).filter(l=>!l.masked):[], ph=x=>`placeholder="${esc(x)}" autocomplete="off"`;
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
        <div class="cw-types cf-kind-pick" role="radiogroup" aria-label="Kind">${[['0','Individual'],['1','Company']].map(([v,l])=>`<label><input type="radio" name="isCompany" value="${v}"${(row.isCompany!==false)===(v==='1')?' checked':''}><span>${l}</span></label>`).join('')}</div>
        <input class="cf-name" name="name" value="${esc(row.name||'')}" ${ph('Name (company or person)')} aria-label="Name">
        ${old?'':`<div class="cf-line" data-boss title="Company, when this is a person">${ic('users')}${coBox('parentId','Company',{id:'',what:'company',placeholder:'Company (only when this is a person)'})}</div>`}
        ${line(CF_ICON.mail,'Email',`<input name="email" type="email" value="${esc(row.email||'')}" ${ph('Email')} aria-label="Email">`)}
        ${line(CF_ICON.phone,'Phone',`<span class="cf-cc">+971</span><input name="phone" type="tel" inputmode="tel" value="${esc(uaeLocal(row.phone))}" ${ph('Phone')} aria-label="Phone">`)}
        <label class="cf-line" data-own title="Personal number" ${row.isCompany===false||row.mobile?'':'hidden'}>${ic('phone')}<span class="cf-cc">+971</span><input name="mobile" type="tel" inputmode="tel" value="${esc(uaeLocal(row.mobile))}" ${ph('Personal number')} aria-label="Personal number"><small class="cf-kind">Personal</small></label>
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
      ['people','Contacts &amp; Addresses',`<input type="hidden" name="relatedContacts" value="${esc(JSON.stringify(people))}"><div data-people></div>`],
      ['projects','Projects','<div data-projects></div>'],
      ['sales',isOps()?'More':'Sales &amp; Purchase',`<div class="cf-groups"><div class="cf-group">
        ${isOps()?'':office?(salesmen().length?cfRow('Salesperson','cf-owner',`<select id="cf-owner" name="owner" aria-label="Salesperson"><option value="">Office (no salesman)</option>${salesmen().map(k=>`<option value="${esc(k)}"${PRIV.lc(row.owner)===k?' selected':''}>${esc(ownerLabel(k))}</option>`).join('')}</select>`):''):cfRow('Salesperson','cf-me',`<span id="cf-me" class="ct-txt">${esc(ownerLabel(old?.owner||meKey()))}</span>`)}
        ${cfRow('Payment terms','cf-terms',`<input id="cf-terms" name="paymentTerms" aria-label="Payment terms" value="${esc(row.paymentTerms||'')}" maxlength="80" list="ct-terms" ${ph('fills every new quotation, e.g. 30 days')}><datalist id="ct-terms">${TERMS.map(t=>`<option value="${t}">`).join('')}</datalist>`)}
        ${isOps()?'<input type="hidden" name="priority">':cfRow('Priority','cf-prio',`<select id="cf-prio" name="priority" aria-label="Priority"><option value="">Not set</option>${OPP_STARS.map(([k,t])=>`<option value="${k}"${row.priority===k?' selected':''}>${t}</option>`).join('')}</select>`)}
      </div><div class="cf-group">
        ${cfCode('customers',old).replace('>Code<','>Reference<')}
        ${office&&!isOps()?tick('Also a vendor (we buy from this company too)','isSupplier',!!row.isSupplier):''}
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
    for(const [k,n] of [['trn',30],['short',30],['job',80],['paymentTerms',80],['priority',10]])put(k,valOf(f,k).slice(0,n));
    data.notes=f.elements.notes.value.trim().slice(0,4000);
    put('interests',crmTags(valOf(f,'interests')));
    if(office&&f.elements.creditLimit){const c=valOf(f,'creditLimit');put('creditLimit',c===''?'':qty(c,'Credit limit',true));}
    // Individual or Company; a person of a company becomes one of its contacts
    const boss=f.elements.parentId?.value||'';data.isCompany=valOf(f,'isCompany')!=='0';if(boss)data.isCompany=false;
    // contact people: each one is a record of its own
    const contacts=ctList();need(contacts.length<=50,'A customer can have 50 contacts at most.');
    const ids=new Set(contacts.map(x=>x.id));
    // projects
    const projects=[], names=new Set();
    for(const l of projectLines()){
      const v=k=>String(fieldValue(l,k)||'').trim(), prior=sites.find(x=>x.id===l.dataset.site), files=[...(l.querySelector('[type=file]')?.files||[])], fail=(k,t)=>{const e=Error(t);e.at=l.querySelector(`[name$="_${k}"]`);throw e;};
      const p={name:v('pname').slice(0,90),address:v('paddr').slice(0,300),url:v('purl'),contactPartnerId:v('pperson'),consultant:v('pcons').slice(0,120),notes:v('pnotes').slice(0,4000)};
      if(!prior&&!files.length&&!['name','address','url','contactPartnerId','consultant','notes'].some(k=>p[k]))continue;
      if(p.contactPartnerId&&!ids.has(p.contactPartnerId))p.contactPartnerId='';
      if(!p.name)fail('pname','Type the project name.');
      if(names.has(p.name.toLowerCase()))fail('pname','This customer already has a project with this name.');names.add(p.name.toLowerCase());
      if(!p.address)p.address=data.address;if(!p.address)fail('paddr','Type where the project is.');
      try{p.url=mapText(p.url);}catch(e){fail('purl',e.message);}
      const drawings=[];for(const x of files)drawings.push(await drawingRead(x));
      projects.push({id:prior?.id||(l._id||=key()),prior,p,drawings,assign:v('passign')});
    }
    const gone=sites.filter(s=>!projects.some(x=>x.id===s.id));
    const busy=gone.find(s=>projectBusy(s.id));need(!busy,'“'+busy?.name+'” has orders, deliveries or files, so it cannot be removed.');
    data.x=studioRead(f,'customers',old);
    data.image=await imageValue(f,old?.image);
    await Places.check(f,data,old);
    const pick=f.elements.namedItem('owner'), owner=pick?PRIV.lc(pick.value):isSalesman()&&!old?meKey():PRIV.lc(old?.owner), moved=owner!==PRIV.lc(old?.owner);
    if(owner){data.owner=owner;if(moved||!data.ownedAt)data.ownedAt=now();}else{data.owner=null;delete data.ownedAt;}
    await commit(s=>{
      const existing=get(s,'partners',data.id);
      need(!old||sameCloudRecord(old,existing),'This record changed. Reopen it before saving.');
      need(PRIV.taken(s,data)?.kind!=='place'||old?.placeId===data.placeId,'This company was just added by a colleague. Open that customer instead.');
      if(boss&&!old){   // a person of a company: saved as one of its contacts, like Odoo
        const up=get(s,'partners',boss);need(up&&!up.parentId,'Choose a company, not a person.');
        kidAdd(s,boss,{...data,type:'contact'});data.id=boss;return;}
      codeCheck(s,'customers',data);
      add(s.partners,{...data,isCustomer:true,at:now()});
      const saved=get(s,'partners',data.id);if(!owner){delete saved.owner;delete saved.ownedAt;}
      if(f.elements.isSupplier)partnerRole(s,saved,'suppliers',f.elements.isSupplier.checked);
      for(const x of contacts){const cur=get(s,'partners',x.id);
        if(!cur)kidAdd(s,data.id,x);
        else if(cur.parentId===data.id&&JSON.stringify(kidClean(cur))!==JSON.stringify(kidClean(x))){need(sameCloudRecord(people.find(y=>y.id===x.id)||cur,cur),'The contact “'+cur.name+'” changed. Reopen the customer before saving.');kidSet(s,x.id,x);}}
      const dropped=people.filter(x=>!ids.has(x.id)).map(x=>[x.name,kidDrop(s,x.id)]).filter(x=>x[1]==='archived');
      if(dropped.length)f._kept=dropped.map(x=>x[0]).join(', ');
      for(const {id:pid,prior,p,drawings} of projects){
        const cur=get(s,'locations',pid);need(!prior||cur&&cur.partnerId===data.id,'A project was removed in the meantime. Open the customer again.');
        if(prior&&!drawings.length&&Object.keys(p).every(k=>(prior[k]||'')===p[k]))continue;   // nothing typed in this project
        need(!prior||sameCloudRecord(prior,cur),'The project “'+p.name+'” changed. Reopen the customer before saving.');
        add(s.locations,{city:'',lat:null,lng:null,stock:false,...cur,id:pid,...p,...(drawings.length?{drawings:[...(cur?.drawings||[]),...drawings]}:{}),project:true,active:true,delivery:true,ownerType:'customers',partnerId:data.id,at:now()});
        const at=get(s,'locations',pid);if(!at.contactPartnerId)delete at.contactPartnerId;for(const k of ['contactName','contactJob','contactPhone'])delete at[k];
      }
      for(const g of gone){const l=get(s,'locations',g.id);if(l)l.active=false;}
      // the office moved the customer to another salesman: his leads and sales go with him
      if(old&&moved)for(const t of ['sales','leads'])for(const r of s[t]||[])if(r.partnerId===data.id){if(owner){r.owner=owner;if(t==='leads')r.ownedAt=now();}else{delete r.owner;delete r.ownedAt;}}
    });
    // projects given to another salesman: both see the project, the customer stays with its salesman
    for(const {id:pid,assign} of projects)if(assign&&assign!==owner)try{await crmAct({op:'share',siteId:pid,to:assign,on:true});}catch(e){toast(e.message,'bad');}
    const next=f._next;f._next='';if(f._kept)setTimeout(()=>toast(f._kept+' is used on documents, so it was archived, not deleted.','warn'),400);f._kept='';
    if(pop){const c=get(state,'partners',data.id);setTimeout(()=>pop.done?.(c));return old?'Saved.':c.name+' added.';}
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
  const ctOpen=(pid,type)=>{const p=ctList().find(x=>x.id===pid)||null, e=form.elements, home=contactAddress(Object.fromEntries([['street',e.address.value],...[...ADDR_PARTS,'country'].map(k=>[k,e[k].value])])), had=!!p&&people.some(x=>x.id===pid);
    return new Promise(done=>contactWindow({p,home,co:old?.name||'',type,used:had&&recordIsUsed(state,'partners',pid),lock:!may&&had,save:x=>{const l=ctList(), n={...x,id:p?.id||key()};if(p)l[l.findIndex(y=>y.id===p.id)]=n;else l.push(n);ctPut(l);done(n);},remove:()=>{ctPut(ctList().filter(y=>y.id!==pid));done(null);}}));};
  ctClick(cbox,ctOpen);cbox.addEventListener('click',e=>{if(e.target.closest('.ct-add'))ctOpen('');});ctDraw();
  const projectLines=repeat(form,'[data-projects]',(x,n)=>`<div class="form-grid ct-proj">${cell('Project name',n+'_pname',x.name,'maxlength="90" '+ph('e.g. Dubai Hills Tower B'))}${cell('Location',n+'_paddr',x.address,'maxlength="300" '+ph('empty = the address of the customer'))}
    <div class="field"><label>Contact person<select class="sel" name="${n}_pperson" data-pick-person aria-label="Contact person">${manOptions(ctList(),x.contactPartnerId)}</select></label></div>
    ${cell('Google Maps link',n+'_purl',x.url,ph('https://maps.app.goo.gl/…'))}${cell('Consultant',n+'_pcons',x.consultant,'maxlength="120" '+ph('company or engineer'))}
    ${cell('Notes',n+'_pnotes',x.notes,'maxlength="4000" '+ph('optional'))}${give.filter(k=>!(x.sharedWith||[]).includes(k)).length?`<div class="field"><label>Assign to<select class="sel" name="${n}_passign" aria-label="Assign to"><option value="">Nobody, only me</option>${give.filter(k=>!(x.sharedWith||[]).includes(k)).map(k=>`<option value="${esc(k)}">${esc(ownerLabel(k))}</option>`).join('')}</select></label></div>`:''}<div class="field"><label>Drawings<input class="inp" type="file" name="${n}_pfiles" multiple accept="${DRAW_ACCEPT}" aria-label="Drawings"></label>${x.drawings?.length?`<div class="sub">${x.drawings.length} on this project already</div>`:''}</div></div>`,sites,'+ Add Project');
  const pbox=form.querySelector('[data-projects]');
  pbox._lines().forEach((l,i)=>{l.dataset.site=sites[i].id;if(projectBusy(sites[i].id))l.querySelector('.erp-remove').hidden=true;});
  for(const b of [pbox])b.querySelectorAll(':scope > .btn,:scope > .po-add').forEach(x=>{x.className='btn btn-sm ct-add';x.addEventListener('click',()=>b._lines().pop()?.querySelector('input')?.focus());});
  const bin=l=>{const x=l.querySelector('.erp-remove');x.innerHTML=ic('trash');x.className='od-x erp-remove';x.title='Remove this project';x.setAttribute('aria-label','Remove this project');};
  pbox._lines().forEach(bin);new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>n.matches?.('.erp-line')&&bin(n)))).observe(pbox.firstElementChild,{childList:true});

  /* projects show as cards; one opens in a window in the middle of the screen, where a new project is typed or an
     existing one (of another customer) is chosen and copied here with Confirm. The lines stay in the form, hidden. */
  const plist=pbox.firstElementChild, pcards=document.createElement('div');plist.hidden=true;pcards.className='ct-cards';pbox.prepend(pcards);
  pbox.querySelectorAll(':scope > .ct-add').forEach(x=>{x.style.display='none';});
  const padd=document.createElement('button');padd.type='button';padd.className='btn btn-sm ct-add pj-add';padd.textContent='+ Add Project';pbox.append(padd);
  const pv=(l,k)=>String(fieldValue(l,k)||'').trim();
  const pdraw=()=>{pcards.innerHTML=pbox._lines().map((l,i)=>{const man=ctList().find(x=>x.id===pv(l,'pperson')), files=l.querySelector('[type=file]')?.files?.length||0;
    return `<div class="ct-card" role="button" tabindex="0" data-pj="${i}" aria-label="Open ${esc(pv(l,'pname')||'project')}"><span class="pk-av is-ic">${ic('pin')}</span><div><b>${esc(pv(l,'pname')||'New project')}</b><small>${esc(pv(l,'paddr')||'Address of the customer')}</small>${man?`<small>${esc(man.name)}</small>`:''}${pv(l,'pcons')?`<small>Consultant: ${esc(pv(l,'pcons'))}</small>`:''}${files?`<small>${files} new drawing${files>1?'s':''}</small>`:''}</div></div>`;}).join('');};
  const others=()=>{const mine=new Set(pbox._lines().map(l=>pv(l,'pname').toLowerCase()));
    return (state.locations||[]).filter(l=>l.ownerType==='customers'&&l.active!==false&&!l.masked&&l.partnerId!==old?.id&&l.name&&!mine.has(l.name.toLowerCase()))
      .map(l=>({l,c:get(state,'partners',l.partnerId)})).filter(x=>x.c&&!x.c.masked).sort((a,b)=>a.l.name.localeCompare(b.l.name));};
  const pOpen=(line,fresh)=>{
    const keep=[...line.querySelectorAll('input:not([type=file]),select,textarea')].map(e=>[e,e.value]);let done=false, chosen=null;
    const back=openModal(`<div class="modal-head"><h3>${fresh?'Create Project':'Project'}</h3><button type="button" class="x" aria-label="Close" data-pj-x>${ic('x')}</button></div>
      <div class="modal-body erp-modal-body"><div class="erp-error" role="alert"></div>
      ${fresh?`<div class="cw-types" role="radiogroup" aria-label="New or existing"><label><input type="radio" name="pjmode" value="new" checked><span>${ic('plus')}Create a new project</span></label><label><input type="radio" name="pjmode" value="old"><span>${ic('pin')}Choose an existing project</span></label></div>`:''}
      <div data-pj-new></div>
      ${fresh?`<div data-pj-old hidden><input class="inp" data-pj-q type="search" placeholder="Type to find a project, its customer or its address…" aria-label="Find a project" autocomplete="off"><div class="pj-list" data-pj-list role="listbox" aria-label="Projects"></div><p class="sub">The project is added to this customer with its name, address, map link and consultant. The other customer keeps his own.</p></div>`:''}</div>
      <div class="modal-foot"><button type="button" class="btn btn-primary" data-pj-ok>${fresh?'Create project':'Save &amp; Close'}</button><button type="button" class="btn btn-ghost" data-pj-x>Discard</button>${!fresh&&!line.querySelector('.erp-remove')?.hidden?'<button type="button" class="btn btn-ghost" data-pj-rm>Remove</button>':''}</div>`,'lg');
    back.classList.add('pj-win');const body=back.querySelector('[data-pj-new]'), err=back.querySelector('.erp-error'), spot=document.createComment('pj');line.before(spot);body.append(line);line.querySelector('input')?.focus();
    const finish=ok=>{if(done)return;done=true;
      if(ok){if(line.isConnected)spot.replaceWith(line);}
      else if(fresh)line.remove();
      else{keep.forEach(([e,v])=>{e.value=v;});const f=line.querySelector('[type=file]');if(f)f.value='';spot.replaceWith(line);}
      spot.remove();
      if(back.isConnected)closeModal(back);pdraw();count();pbox.dispatchEvent(new Event('change',{bubbles:true}));};
    new MutationObserver((m,o)=>{if(!back.isConnected){o.disconnect();finish(false);}}).observe(document.body,{childList:true});
    back.querySelectorAll('[data-pj-x]').forEach(b=>b.onclick=()=>finish(false));
    const rm=back.querySelector('[data-pj-rm]');if(rm)rm.onclick=()=>line.querySelector('.erp-remove')?.click();
    line.querySelector('.erp-remove')?.addEventListener('click',()=>{done=true;spot.remove();closeModal(back);pdraw();count();});
    back.addEventListener('change',e=>{const s=e.target;if(s.matches?.('[data-pick-person]')&&s.value==='+'){s.value='';ctOpen('').then(x=>{s.innerHTML=manOptions(ctList(),x?.id||'');});}
      if(s.name==='pjmode'){const old=s.value==='old';back.querySelector('[data-pj-ok]').textContent=old?'Confirm':'Create project';body.hidden=old;back.querySelector('[data-pj-old]').hidden=!old;if(old)back.querySelector('[data-pj-q]').focus();else line.querySelector('input')?.focus();}});
    const list=back.querySelector('[data-pj-list]'), q=back.querySelector('[data-pj-q]');
    const show=()=>{const w=String(q.value||'').toLowerCase().trim(), rows=others().filter(x=>!w||[x.l.name,x.c.name,x.l.address].join(' ').toLowerCase().includes(w)).slice(0,40);
      list.innerHTML=rows.length?rows.map(x=>`<button type="button" role="option" class="pj-opt${chosen===x.l.id?' on':''}" data-id="${esc(x.l.id)}" aria-selected="${chosen===x.l.id}"><b>${esc(x.l.name)}</b><small>${esc([x.c.name,x.l.address].filter(Boolean).join(' · '))}</small></button>`).join(''):'<p class="sub">No project found.</p>';};
    if(list){show();q.addEventListener('input',show);list.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;chosen=b.dataset.id;show();});}
    back.querySelector('[data-pj-ok]').onclick=()=>{err.textContent='';
      if(back.querySelector('[name=pjmode]:checked')?.value==='old'){const l=(state.locations||[]).find(x=>x.id===chosen);if(!l){err.textContent='Choose a project in the list.';return;}
        const put=(k,v)=>{const e=line.querySelector(`[name$="_${k}"]`);if(e)e.value=v||'';};put('pname',l.name);put('paddr',l.address);put('purl',l.url);put('pcons',l.consultant);finish(true);return;}
      if(!pv(line,'pname')){err.textContent='Type the project name.';line.querySelector('[name$="_pname"]').focus();return;}
      const twin=pbox._lines().find(x=>x!==line&&pv(x,'pname').toLowerCase()===pv(line,'pname').toLowerCase());if(twin){err.textContent='This customer already has a project with this name.';return;}
      finish(true);};
  };
  padd.onclick=()=>{const l=pbox._add();bin(l);pOpen(l,true);};
  pcards.addEventListener('click',e=>{const c=e.target.closest('[data-pj]');if(c)pOpen(pbox._lines()[+c.dataset.pj],false);});
  pcards.addEventListener('keydown',e=>{const c=e.target.closest('[data-pj]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pOpen(pbox._lines()[+c.dataset.pj],false);}});
  pdraw();

  // the number on each tab, the names for the projects, and the contact's phone beside his name
  const typed=(l,k)=>String(fieldValue(l,k)||'').trim();
  const count=()=>{const set=(k,n)=>{const t=form.querySelector(`.od-tab[data-p="${k}"]`);t.innerHTML=t.textContent.replace(/ \d+$/,'').replace('&','&amp;')+(n?` <b>${n}</b>`:'');};
    const c=ctList();set('people',c.length);set('projects',pbox._lines().filter(l=>typed(l,'pname')).length);
    // the contact person of each project is one of the people above, or a new one made right here
    form.querySelectorAll('[data-pick-person]').forEach(sel=>{const v=sel.value;sel.innerHTML=manOptions(c,v);});};
  form.addEventListener('input',count);const kind=()=>{const e=form.elements, one=e.isCompany.value==='0';form.querySelector('[data-own]').hidden=!one&&!e.mobile.value;const b=form.querySelector('[data-boss]');if(b)b.hidden=!one;};form.addEventListener('change',e=>{if(e.target.name==='isCompany')kind();});kind();
  form.addEventListener('change',e=>{if(e.target===cfield)ctDraw();count();const n=e.target.name||'', l=e.target.closest('.erp-line');
    if(n.endsWith('_pperson')&&e.target.value==='+'){const sel=e.target;sel.value='';ctOpen('').then(x=>{count();if(x)sel.value=x.id;});}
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
