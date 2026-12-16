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
      <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Close</button>${isOwner()?'':more}</div>`,'lg');
      b.querySelectorAll('tbody tr').forEach(tr=>{const o=tr.querySelector('.o-open');if(o){tr.classList.add('o-row');tr.onclick=()=>o.click();}});};
    const go=act=>`<button type="button" class="o-open" onclick="closeModal();${act}">View</button>`;
    if(what==='opps'){const l=this.opps(id);if(!l.length)return isOwner()?toast('No opportunities yet.','warn'):this.newOpp(id);
      return list('Opportunities',l.slice().reverse().map(x=>[`<b>${esc(oppName(x))}</b>`+go(`pipeOpen('leads',${escapeArg(x.id)})`),x.value?esc(nfmt(x.value,0)):'—',esc(leadOpen(x)?pipeRow('leads',x).col:x.stage)]),['Opportunity','Expected revenue (AED)','Stage'],button('New opportunity',`closeModal();Cust.newOpp(${A})`,'btn-primary'));}
    if(what==='sales'){const l=this.sales(id).slice().sort(dateSort);if(!l.length)return isOwner()?toast('No quotations yet.','warn'):salesEdit('','',{customerId:id});
      return list('Quotations and orders',l.map(o=>[`<b>${esc(o.no)}</b>`+go(`pipeOpen('sales',${escapeArg(o.id)})`),esc(fmtDate(o.date)),fmt2(round2(salesTotal(o)+salesVat(o))),saleChip(o)]),['Number','Date','Total (AED)','Status'],button('New Quotation',`closeModal();salesEdit('','',{customerId:${A}})`,'btn-primary'));}
    if(what==='visits'){const l=(crmIndex().visits.get(id)||[]);if(!l.length)return isOwner()?toast('No visits yet.','warn'):crmVisitEdit({customerId:id});
      return list('Visits',l.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(v=>[esc(fmtDate(v.date)),crmWho(v.by),crmVisitChip(v),esc(v.result||v.reason||v.purpose||'')]),['Date','Salesperson','Status','Result'],button('Log a visit',`closeModal();crmVisitEdit({customerId:${A}})`,'btn-primary'));}
    const s=document.getElementById(what==='invoices'?'co-invoices':'co-projects');if(what==='invoices'&&s)return $(`#view .co-smart[data-target="co-invoices"]`)?.click();
    if(what==='invoices')return toast('Nothing invoiced yet.','warn');s?.scrollIntoView({behavior:'smooth'});
  },
  editAt(tab,id){const f=masterEdit('customers',id)||$('#view form.o-form-page'), b=f?.querySelector(`.od-tab[data-p="${tab}"]`);if(b){odTab(b);const box=f.querySelector(`.od-pane[data-p="${tab}"] .ct-add`);if(tab==='people'&&!contactPeople(get(state,'customers',id)).length)box?.click();b.scrollIntoView({block:'center'});}},
  async newOpp(id){const c=get(state,'customers',id), p=crmPerson(c);
    try{const l=await Opp.create({company:c.name,title:'',phone:p.phone||'',email:c.email||'',value:'',priority:c.priority||''});pipeOpen('leads',l);}catch(e){toast(e.message,'bad');}},
  smart(id){
    const n=id?{opps:this.opps(id).length,sales:this.sales(id).length,inv:this.invoiced(id),vis:(crmIndex().visits.get(id)||[]).length,files:this.files(id)}:{opps:0,sales:0,inv:0,vis:0,files:0};
    return [['opps','chart','Opportunities',n.opps],['sales','invoice','Sales',n.sales],['invoices','invoice','Invoiced',n.inv?nfmt(n.inv,0):0],['visits','pin','Visits',n.vis],['files','pdf','Documents',n.files]];
  }
};

/* the contact people on the customer's page, with the job, the phone and the email of each */
function contactsPanel(id){
  const r=get(state,'customers',id), list=contactPeople(r), look=isOwner(), A=escapeArg(id), open=`Cust.editAt('people',${A})`;
  return `<section class="card erp-table proj-panel" id="co-people"><div class="card-head"><div class="card-title">Contacts</div>${look?'':`<button type="button" class="co-mini" onclick="${open}">${list.length?'Edit':'Add'}</button>`}</div>
    ${list.length?`<div class="ct-cards">${list.map(c=>`<div class="ct-card"><span class="pk-av">${esc(initials(c.name))}</span><div><b>${esc(c.name)}</b>${c.job?`<small>${esc(c.job)}</small>`:''}${c.phone?`<a class="co-link" href="tel:${esc(c.phone.replace(/[^\d+]/g,''))}">${esc(c.phone)}</a>`:''}${c.email?`<a class="co-link" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:''}</div></div>`).join('')}</div>`:'<p class="od-new ct-none">No contact people yet.</p>'}</section>`;
}
/* ---- the form ---- */
/* pop = {name, done(customer), what}: the form opens as a window on top of the page that needs the customer, and gives it back */
function customerEdit(id,pop){
  const old=get(state,'customers',id), row=old||{country:HOME_LAND,name:pop?.name||''}, ad={country:'',...addressParts(row)}, may=!old||crmMay('customers',old), office=!isSalesman();
  const people=contactPeople(row), sites=id?customerProjects(state,id).filter(l=>!l.masked):[], ph=x=>`placeholder="${esc(x)}" autocomplete="off"`;
  const box=(label,name,value,o='')=>`<input name="${name}" aria-label="${esc(label)}" value="${esc(value??'')}" maxlength="120" ${o}>`;
  const line=(icon,title,inner)=>`<label class="cf-line" title="${esc(title)}">${icon}${inner}</label>`;
  const cell=(label,name,value,o='')=>`<div class="field"><label>${esc(label)}<input class="inp" name="${name}" aria-label="${esc(label)}" value="${esc(value??'')}" ${o}></label></div>`;
  const pic=validImage(row.image), tabs=(k,t)=>[k,t];
  const form=formModal(pop?(old?'Open: ':'Create ')+(pop.what==='company'?'Company':'Customer'):(old?'Edit ':'New ')+'Customer',`<div class="cf ct">
    <div class="co-smart-row ct-smart">${Cust.smart(id).map(([k,i,t,n])=>`<button type="button" class="co-smart" data-go="${k}">${ic(i)}<span><b>${esc(n)}</b><small>${esc(t)}</small></span></button>`).join('')}</div>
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
      ['people','Contacts','<div data-people data-tbl></div>'],
      ['projects','Projects','<div data-projects></div>'],
      ['sales','Sales &amp; Purchase',`<div class="cf-groups"><div class="cf-group">
        ${office?(salesmen().length?cfRow('Salesperson','cf-owner',`<select id="cf-owner" name="owner" aria-label="Salesperson"><option value="">Office (no salesman)</option>${salesmen().map(k=>`<option value="${esc(k)}"${PRIV.lc(row.owner)===k?' selected':''}>${esc(ownerLabel(k))}</option>`).join('')}</select>`):''):cfRow('Salesperson','cf-me',`<span id="cf-me" class="ct-txt">${esc(ownerLabel(old?.owner||meKey()))}</span>`)}
        ${cfRow('Payment terms','cf-terms',`<input id="cf-terms" name="paymentTerms" aria-label="Payment terms" value="${esc(row.paymentTerms||'')}" maxlength="80" list="ct-terms" ${ph('fills every new quotation, e.g. 30 days')}><datalist id="ct-terms">${TERMS.map(t=>`<option value="${t}">`).join('')}</datalist>`)}
        ${cfRow('Priority','cf-prio',`<select id="cf-prio" name="priority" aria-label="Priority"><option value="">Not set</option>${OPP_STARS.map(([k,t])=>`<option value="${k}"${row.priority===k?' selected':''}>${t}</option>`).join('')}</select>`)}
      </div><div class="cf-group">
        ${cfCode('customers',old).replace('>Code<','>Reference<')}
        ${cfRow('Short name','cf-short',`<input id="cf-short" name="short" aria-label="Short name" value="${esc(row.short||'')}" maxlength="30" ${ph('e.g. Emaar — used in lists and messages')}>`)}
      </div></div>`],
      ['money','Accounting',`<div class="cf-groups"><div class="cf-group">${cfRow('Credit limit (AED)','cf-credit',`<input id="cf-credit" name="creditLimit" aria-label="Credit limit" type="number" min="0" step="1" value="${esc(row.creditLimit??'')}" ${office?ph('no limit'):'placeholder="set by the office" disabled'}>`)}</div>
        <div class="cf-group">${cfRow('Invoiced','cf-inv',`<span id="cf-inv" class="ct-txt">${old?esc(nfmt(Cust.invoiced(id),2)):'0.00'} AED</span>`)}</div></div>`],
      ['notes','Notes',`<textarea class="inp od-area" name="notes" rows="4" maxlength="4000" aria-label="Notes" placeholder="Internal notes…">${esc(row.notes||'')}</textarea>`]])}
    ${studioSlot('customers',row,'more')}
  </div>`,async f=>{
    const data={...old,id:id||(f._id||=key()),name:valOf(f,'name'),code:valOf(f,'code'),phone:readPhone(f,'phone'),active:old?.active!==false,mapUrl:valOf(f,'mapUrl'),placeId:valOf(f,'placeId')};
    const put=(k,v)=>{if(v===''||v==null||Array.isArray(v)&&!v.length)delete data[k];else data[k]=v;};
    put('placeId',data.placeId);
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
    if(office){const c=valOf(f,'creditLimit');put('creditLimit',c===''?'':qty(c,'Credit limit',true));}
    // contact people
    const contacts=[];
    for(const l of peopleLines()){
      const v=k=>String(fieldValue(l,k)||'').trim(), p={name:v('cname').slice(0,80),job:v('cjob').slice(0,80),email:v('cemail').slice(0,120),phone:''}, fail=(k,t)=>{const e=Error(t);e.at=l.querySelector(`[name$="_${k}"]`);throw e;};
      if(!p.name&&!p.job&&!p.email&&!v('cphone'))continue;
      if(!p.name)fail('cname','Type the name of this contact.');
      if(p.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email))fail('cemail','Enter a valid email address.');
      try{p.phone=phoneText(v('cphone'));}catch(e){fail('cphone',e.message);}
      contacts.push(p);
    }
    const was=JSON.stringify(people), changed=JSON.stringify(contacts.map(c=>({name:c.name,job:c.job,email:c.email,phone:c.phone})))!==JSON.stringify(people.map(c=>({name:c.name||'',job:c.job||'',email:c.email||'',phone:c.phone||''})));
    if(changed||!was){put('contacts',contacts);data.positions=contacts.map(c=>({position:[c.name,c.job].filter(Boolean).join(' · '),phone:c.phone}));data.position=data.positions[0]?.position||'';data.contactPhone=data.positions[0]?.phone||'';}
    // projects
    const projects=[], names=new Set();
    for(const l of projectLines()){
      const v=k=>String(fieldValue(l,k)||'').trim(), prior=sites.find(x=>x.id===l.dataset.site), files=[...(l.querySelector('[type=file]')?.files||[])], fail=(k,t)=>{const e=Error(t);e.at=l.querySelector(`[name$="_${k}"]`);throw e;};
      const p={name:v('pname').slice(0,90),address:v('paddr').slice(0,300),url:v('purl'),contactName:v('pperson').slice(0,120),contactPhone:'',consultant:v('pcons').slice(0,120),notes:v('pnotes').slice(0,4000)};
      if(!prior&&!files.length&&!['name','address','url','contactName','consultant','notes'].some(k=>p[k])&&!v('pphone'))continue;
      if(!p.name)fail('pname','Type the project name.');
      if(names.has(p.name.toLowerCase()))fail('pname','This customer already has a project with this name.');names.add(p.name.toLowerCase());
      if(!p.address)p.address=data.address;if(!p.address)fail('paddr','Type where the project is.');
      try{p.url=mapText(p.url);}catch(e){fail('purl',e.message);}
      try{p.contactPhone=phoneText(v('pphone'));}catch(e){fail('pphone',e.message);}
      const drawings=[];for(const x of files)drawings.push(await drawingRead(x));
      projects.push({id:prior?.id||(l._id||=key()),prior,p,drawings});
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
      for(const {id:pid,prior,p,drawings} of projects){
        const cur=get(s,'locations',pid);need(!prior||cur&&cur.ownerId===data.id,'A project was removed in the meantime. Open the customer again.');
        if(prior&&!drawings.length&&Object.keys(p).every(k=>(prior[k]||'')===p[k]))continue;   // nothing typed in this project
        need(!prior||sameCloudRecord(prior,cur),'The project “'+p.name+'” changed. Reopen the customer before saving.');
        add(s.locations,{city:'',lat:null,lng:null,stock:false,...cur,id:pid,...p,...(drawings.length?{drawings:[...(cur?.drawings||[]),...drawings]}:{}),project:true,active:true,delivery:true,ownerType:'customers',ownerId:data.id,at:now()});
      }
      for(const g of gone){const l=get(s,'locations',g.id);if(l)l.active=false;}
      // the office moved the customer to another salesman: his leads and sales go with him
      if(old&&moved)for(const t of ['sales','leads'])for(const r of s[t]||[])if(r.customerId===data.id){if(owner){r.owner=owner;if(t==='leads')r.ownedAt=now();}else{delete r.owner;delete r.ownedAt;}}
    });
    const next=f._next;f._next='';
    if(pop){const c=get(state,'customers',data.id);setTimeout(()=>pop.done?.(c));return old?'Saved.':c.name+' added.';}
    setTimeout(()=>{if(App.editing)return;if(!(App.record&&App.record.args?.[1]===data.id)){if(App.route!=='customers')App.go('customers');masterView('customers',data.id);}if(next)Cust.open(next,data.id);},0);
    return old?'Saved.':'Customer added.';
  },{text:pop?'Save':old?'Save changes':'Save customer',studio:'customers',row,...(pop?{page:false,quiet:true,size:'xl cm',cancel:'Discard'}:{})});
  if(pop){form.querySelector('.ct-smart')?.remove();const n=document.querySelectorAll('#cf-photo').length, p=form.querySelector('#cf-photo');if(n>1&&p){form.querySelector('[for=cf-photo]').htmlFor=p.id='cf-photo'+n;}}

  // Contacts and Projects: filled lines first, then the button under them adds one more
  const lockedLine=(l,on,names)=>{if(!on)return;for(const n of names){const e=l.querySelector(`[name$="_${n}"]`);if(e?.value){e.readOnly=true;e.classList.add('crm-locked');}}};
  const peopleLines=repeat(form,'[data-people]',(x,n)=>`<div class="form-grid">${cell('Name',n+'_cname',x.name,'maxlength="80" '+ph('e.g. Ahmed Ali'))}${cell('Job position',n+'_cjob',x.job,'maxlength="80" '+ph('e.g. Project Manager'))}
    ${cell('Email',n+'_cemail',x.email,'type="text" inputmode="email" maxlength="120" '+ph('name@company.com'))}${cell('Phone',n+'_cphone',uaeLocal(x.phone),'type="tel" inputmode="tel" '+ph('50 123 4567'))}</div>`,people,'+ Add Related Contacts');
  const projectLines=repeat(form,'[data-projects]',(x,n)=>`<div class="form-grid ct-proj">${cell('Project name',n+'_pname',x.name,'maxlength="90" '+ph('e.g. Dubai Hills Tower B'))}${cell('Location',n+'_paddr',x.address,'maxlength="300" '+ph('empty = the address of the customer'))}
    ${cell('Contact person',n+'_pperson',x.contactName,'maxlength="120" list="ct-people" '+ph('e.g. Ahmed · Store Keeper'))}${cell('Phone',n+'_pphone',uaeLocal(x.contactPhone),'type="tel" inputmode="tel" '+ph('50 123 4567'))}
    ${cell('Google Maps link',n+'_purl',x.url,ph('https://maps.app.goo.gl/…'))}${cell('Consultant',n+'_pcons',x.consultant,'maxlength="120" '+ph('company or engineer'))}
    ${cell('Notes',n+'_pnotes',x.notes,'maxlength="4000" '+ph('optional'))}<div class="field"><label>Drawings<input class="inp" type="file" name="${n}_pfiles" multiple accept="${DRAW_ACCEPT}" aria-label="Drawings"></label>${x.drawings?.length?`<div class="sub">${x.drawings.length} on this project already</div>`:''}</div></div>`,sites,'+ Add Project');
  const pbox=form.querySelector('[data-projects]'), cbox=form.querySelector('[data-people]');
  pbox._lines().forEach((l,i)=>{l.dataset.site=sites[i].id;if(projectBusy(sites[i].id))l.querySelector('.erp-remove').hidden=true;lockedLine(l,!crmMay('locations',sites[i]),['pperson','pphone']);});
  if(!may)cbox._lines().forEach(l=>{l.querySelector('.erp-remove').hidden=true;});
  for(const b of [pbox,cbox])b.querySelectorAll(':scope > .btn,:scope > .po-add').forEach(x=>{x.className='btn btn-sm ct-add';x.addEventListener('click',()=>b._lines().pop()?.querySelector('input')?.focus());});
  const bin=l=>{const x=l.querySelector('.erp-remove');x.innerHTML=ic('trash');x.className='od-x erp-remove';x.title='Remove this project';x.setAttribute('aria-label','Remove this project');};
  pbox._lines().forEach(bin);new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>n.matches?.('.erp-line')&&bin(n)))).observe(pbox.firstElementChild,{childList:true});
  const dl=document.createElement('datalist');dl.id='ct-people';form.append(dl);

  // the number on each tab, the names for the projects, and the contact's phone beside his name
  const typed=(l,k)=>String(fieldValue(l,k)||'').trim();
  const count=()=>{const set=(k,n)=>{const t=form.querySelector(`.od-tab[data-p="${k}"]`);t.innerHTML=t.textContent.replace(/ \d+$/,'').replace('&','&amp;')+(n?` <b>${n}</b>`:'');};
    const c=cbox._lines().filter(l=>typed(l,'cname'));set('people',c.length);set('projects',pbox._lines().filter(l=>typed(l,'pname')).length);
    dl.innerHTML=c.map(l=>`<option value="${esc(typed(l,'cname')+(typed(l,'cjob')?' · '+typed(l,'cjob'):''))}">`).join('');};
  form.addEventListener('input',count);
  form.addEventListener('change',e=>{count();const n=e.target.name||'', l=e.target.closest('.erp-line');
    if(n.endsWith('_pperson')&&!typed(l,'pphone')){const c=cbox._lines().find(x=>e.target.value&&[typed(x,'cname'),typed(x,'cname')+' · '+typed(x,'cjob')].includes(e.target.value.trim()));if(c)l.querySelector('[name$="_pphone"]').value=typed(c,'cphone');}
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
  if(sheet){sheet.classList.add('od-sheet');sheet.before(wrap);wrap.append(sheet);const side=document.createElement('aside');side.className='od-chat';side.innerHTML=old?`<div class="od-log">${Chat.list('customers',old)}</div>`:'<p class="od-new">Messages, notes and activities show here after you save.</p>';wrap.append(side);}
  chips();count();
  Places.wire(form,old);
  const free=['priority','notes','interests','owner'];
  crmLock(form,'customers',old,[...form.querySelectorAll('.cf input[name]:not([type=hidden]):not([type=file]):not([type=checkbox]),.cf select[name]')].map(e=>e.name).filter(n=>!free.includes(n)&&!/_p[a-z]+$/.test(n)));
  setTimeout(()=>{if(!old)form.querySelector('.cf-name')?.focus();},0);
  return form;
}
