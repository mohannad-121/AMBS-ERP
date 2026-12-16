/* The contact box the way Odoo does it (Dec 2026): type a few letters and the matching customers open under the box, then
   Create "x", Create and edit… (the full customer form in a window on top of the page) and Search more… (all customers in a list).
   Used on the small pipeline card, the opportunity, the quotation, the customer form (company of a person) and the Send window.
     data-cb="name"  the box keeps the typed name            data-cb="id"  a hidden field keeps the id of the customer
     data-cb="to"    the people a document is sent to; cb._add(person) puts one there
   Loaded before app.js; uses its helpers only when something is clicked. */
'use strict';
const coRows=()=>seen(state.customers).filter(c=>c.active!==false&&!c.partial);
function coBox(name,label,{id,value='',what='customer',placeholder='',extra=''}={}){
  const byId=id!==undefined, c=byId?get(state,'customers',id):oppCustomer(value);
  return `<span class="cb" data-cb="${byId?'id':'name'}"${byId?` data-pick="${name}"`:''} data-what="${what}"><input class="inp" name="${byId?name+'Search':name}" aria-label="${esc(label)}" role="combobox" aria-expanded="false" aria-autocomplete="list" autocomplete="off" maxlength="120"
    value="${esc(byId?c?.name||value:value)}" placeholder="${esc(placeholder)}" ${extra}>${byId?`<input type="hidden" name="${name}" value="${esc(id||'')}">`:''}<button type="button" data-ok class="od-ext cb-go" title="Open the ${what}" aria-label="Open the ${what}"${c?'':' hidden'}>→</button></span>`;
}
const Combo={
  open:null,at:-1,list:[],
  box:e=>e?.closest?.('[data-cb]')||null,
  text:cb=>cb.querySelector('input:not([type=hidden])'),
  /* the box may have been drawn again while a window was open */
  live(cb){if(cb.isConnected)return cb;const n=this.text(cb).name;return [...document.querySelectorAll('[data-cb]')].find(x=>this.text(x).name===n)||cb;},
  chosen(cb){const h=cb.querySelector('input[type=hidden]');return h?get(state,'customers',h.value):cb.dataset.cb==='name'?oppCustomer(this.text(cb).value):null;},
  arrow(cb){const b=cb.querySelector('.cb-go');if(b)b.hidden=!this.chosen(cb);},
  mark(t,w){const i=w?t.toLowerCase().indexOf(w.toLowerCase()):-1;return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+w.length))+'</mark>'+esc(t.slice(i+w.length));},
  find(words,rows=coRows()){const w=words.trim().toLowerCase();
    return rows.filter(c=>!w||c.name.toLowerCase().includes(w)||(c.short||'').toLowerCase().includes(w)).sort((a,b)=>(b.name.toLowerCase().startsWith(w)-a.name.toLowerCase().startsWith(w))||a.name.localeCompare(b.name));},

  show(cb){
    const inp=this.text(cb);if(inp.readOnly||inp.disabled)return;if(cb._sub)return this.draw(cb,cb._sub(inp.value.trim()));
    const typed=inp.value.trim(), done=this.chosen(cb), w=done&&done.name===typed?'':typed, to=cb.dataset.cb==='to', list=[];
    if(to){for(const p of sendPeople(cb._party).filter(p=>!w||(p.name+' '+p.email+' '+p.phone+' '+(p.mobile||'')).toLowerCase().includes(w.toLowerCase())).slice(0,8))list.push({html:`<span>${this.mark(p.name,w)}</span><small>${this.mark(p.email||p.phone||'no email yet',w)}</small>`,go:()=>cb._add(p)});}
    // the company first, then its people as "Company, Person", the way Odoo lists them
    else for(const x of contactRows({pick:true,only:cb.dataset.what==='company'?'company':''}).filter(x=>!w||contactNamed(x,w)).sort(contactOrder).slice(0,8))list.push({html:`<span>${this.mark(x.name,w)}</span>`,on:x.c===done&&!x.person,go:()=>this.pick(cb,x.c,x.person)});
    if(cb._more)list.push(...cb._more(w));
    const other=cb._party&&cb._party[0]!=='customers', same=coRows().some(c=>c.name.trim().toLowerCase()===w.toLowerCase());
    if(to&&w&&sendTyped(w))list.unshift({html:`<span>${esc(w)}</span><small>use this</small>`,go:()=>cb._add(sendTyped(w))});
    else if(!other){
      // "Company, Person" typed for a company we know: the person is new, not the company
      const cut=w.indexOf(','), co=cut>0&&!to&&cb.dataset.what!=='company'?oppCustomer(w.slice(0,cut).trim()):null, man=co&&w.slice(cut+1).trim();
      if(man)list.push({cls:'is-new',html:`Create contact “${esc(man)}” in ${esc(co.name)}`,go:async()=>{try{const p=await contactMake(co.id,{name:man});this.pick(this.live(cb),get(state,'customers',co.id),p);toast(man+' added.','ok');}catch(e){toast(e.message,'bad');}}});
      else if(w&&!same&&!to)list.push({cls:'is-new',html:`Create “${esc(w)}”`,go:()=>this.create(cb,w)});
      list.push({cls:'is-new',html:'Create and edit…',go:()=>coEdit('',w&&!same?w:'',c=>this.pick(this.live(cb),c),cb.dataset.what)});
      list.push({cls:'is-new',html:'Search more…',go:()=>coSearch(w,(c,p)=>this.pick(this.live(cb),c,p),cb.dataset.what)});
    }
    this.draw(cb,list);
  },
  draw(cb,list){
    const inp=this.text(cb);this.close();if(!list.length)return;
    const m=document.createElement('div');m.className='cb-menu';m.setAttribute('role','listbox');
    m.innerHTML=list.map((x,i)=>`<button type="button" tabindex="-1" role="option" data-i="${i}" class="${x.cls||''}${x.on?' on':''}">${x.html}</button>`).join('');
    document.body.append(m);this.open=cb;this.menu=m;this.list=list;this.at=-1;inp.setAttribute('aria-expanded','true');this.place();
  },
  /* the list floats over the page, so a column or a window never cuts it off */
  place(){if(!this.open)return;const r=this.text(this.open).getBoundingClientRect(), m=this.menu;if(!r.width||r.bottom<0||r.top>innerHeight)return this.close();
    const w=Math.min(Math.max(r.width,250),innerWidth-16), h=m.offsetHeight, up=r.bottom+h+6>innerHeight&&r.top>h+6;
    m.style.width=w+'px';m.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';m.style.top=(up?r.top-h-3:r.bottom+3)+'px';},
  close(){if(!this.open)return;this.text(this.open)?.setAttribute('aria-expanded','false');this.menu.remove();this.open=null;this.menu=null;this.list=[];},
  move(n){const b=[...this.menu.children];this.at=(this.at+n+b.length)%b.length;b.forEach((x,i)=>x.classList.toggle('is-at',i===this.at));b[this.at].scrollIntoView({block:'nearest'});},
  run(i){const x=this.list[i], cb=this.open;if(!x)return;
    // leaving the box for a window is not a change of the box
    if(x.cls&&cb.dataset.cb!=='to'){cb._hold=true;const t=this.text(cb);if(cb.closest('.od-opp'))t.value=t.defaultValue;t.blur();setTimeout(()=>{cb._hold=false;},60);}
    this.close();x.go();},
  /* person: one of the people of this company was chosen; the form takes the name, email and phone of that person */
  pick(cb,c,person){
    if(cb.dataset.cb==='to')return cb._add(person?{name:c.name+', '+(person.label||person.name),email:person.email,phone:person.phone,mobile:person.mobile||''}:{name:c.name,email:crmPerson(c).email,phone:crmPerson(c).phone,id:c.id});
    cb._hold=false;const t=this.text(cb), h=cb.querySelector('input[type=hidden]');t.value=c.name;if(h)h.value=c.id;cb._person=person||null;
    (h||t).dispatchEvent(new Event('change',{bubbles:true}));this.arrow(cb);if(!h)t.dispatchEvent(new Event('input',{bubbles:true}));this.close();
    cb.closest('form')?.querySelectorAll('.is-bad').forEach(b=>{if(b.contains(cb)||cb.contains(b)){b.classList.remove('is-bad');b.parentNode.querySelectorAll('.field-err').forEach(e=>e.remove());}});},
  async create(cb,name){try{const c=await coMake(name);this.pick(this.live(cb),c);toast(c.name+' added.','ok');}catch(e){toast(e.message,'bad');}}
};
document.addEventListener('focusin',e=>{const cb=Combo.box(e.target);if(cb&&e.target.matches('input:not([type=hidden])')&&!e.target.value)Combo.show(cb);else if(Combo.open&&!cb)Combo.close();});
document.addEventListener('click',e=>{const cb=Combo.box(e.target);if(cb&&e.target.matches('.cb-go')){const c=Combo.chosen(cb);if(!c)return;e.preventDefault();
  return cb.closest('.od-qc,.modal')&&!isOwner()?coEdit(c.id,'',()=>{}):(App.go('customers'),masterView('customers',c.id));}
  if(cb&&Combo.open!==cb&&e.target===Combo.text(cb))Combo.show(cb);});
document.addEventListener('input',e=>{const cb=Combo.box(e.target);if(!cb||!e.isTrusted)return;cb._person=null;const h=cb.querySelector('input[type=hidden]');if(h&&h.value){h.value='';h.dispatchEvent(new Event('change',{bubbles:true}));}Combo.arrow(cb);Combo.show(cb);});
document.addEventListener('change',e=>{const cb=Combo.box(e.target);if(cb?._hold||cb?._sel&&e.target!==cb._sel){e.stopImmediatePropagation();e.stopPropagation();}else if(cb)Combo.arrow(cb);},true);
document.addEventListener('mousedown',e=>{const b=e.target.closest?.('.cb-menu button');if(b){e.preventDefault();return;}if(Combo.open&&!Combo.box(e.target))Combo.close();},true);
document.addEventListener('click',e=>{const b=e.target.closest?.('.cb-menu button');if(b){e.preventDefault();e.stopPropagation();Combo.run(+b.dataset.i);}},true);
document.addEventListener('focusout',e=>{if(Combo.open&&Combo.box(e.target)===Combo.open&&!Combo.open.contains(e.relatedTarget))setTimeout(()=>{if(Combo.open&&!Combo.open.contains(document.activeElement))Combo.close();},120);});
document.addEventListener('keydown',e=>{if(!Combo.open||Combo.box(e.target)!==Combo.open)return;const k=e.key, stop=()=>{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();};
  if(k==='ArrowDown'||k==='ArrowUp'){stop();Combo.move(k==='ArrowDown'?1:Combo.at<0?0:-1);}
  else if(k==='Escape'){stop();Combo.close();}
  else if(k==='Enter'){stop();const real=Combo.list.filter(x=>!x.cls);Combo.at>=0?Combo.run(Combo.at):Combo.text(Combo.open).value.trim()&&real.length?Combo.run(0):Combo.text(Combo.open).value.trim()&&Combo.list[0].html.startsWith('Create “')?Combo.run(0):Combo.close();}},true);
addEventListener('scroll',e=>{if(Combo.open&&!e.target.closest?.('.cb-menu'))Combo.place();},true);addEventListener('resize',()=>Combo.close());

/* The project and the contact boxes work the same way: search, Create "x", Create and edit…
     subBox(select or input, {cust, make}): cust() = the customer chosen now, make() = the same, and a typed new customer is added first */
function subBox(el,{cust,make=async()=>cust()}){
  if(!el||el.closest('.cb'))return null;const site=el.tagName==='SELECT', cb=document.createElement('span');cb.className='cb';cb.dataset.cb=site?'site':'contact';el.before(cb);
  let t=el;if(site){t=document.createElement('input');t.className='inp';t.name=el.name+'Search';t.maxLength=90;t.setAttribute('aria-label',el.getAttribute('aria-label')||el.closest('label')?.firstChild?.textContent?.trim()||'Project');cb._sel=el;el.hidden=true;el.style.display='none';cb.append(t,el);}else cb.append(el);
  t.setAttribute('role','combobox');t.setAttribute('aria-expanded','false');t.setAttribute('aria-autocomplete','list');t.autocomplete='off';
  const opts=()=>site?[...el.options].filter(o=>o.value):[], now=()=>opts().find(o=>o.value===el.value)?.textContent||'', sync=()=>{if(document.activeElement!==t||!t.dataset.typing)t.value=now();t.disabled=el.disabled;t.placeholder=el.options[0]?.textContent||'';};
  const has=async fn=>{try{const c=await make();need(c,'Choose the customer first.');await fn(c);}catch(e){toast(e.message,'bad');}};
  const setSite=l=>{cb._hold=false;delete t.dataset.typing;if(!opts().some(o=>o.value===l.id))el.add(new Option(l.name,l.id));el.value=l.id;t.value=now();el.dispatchEvent(new Event('change',{bubbles:true}));Combo.close();};
  const setMan=p=>{cb._hold=false;t.value=p.name;cb._person=p;t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));Combo.close();};
  cb._sub=typed=>{const c=cust(), w=site&&typed===now()?'':typed, hit=x=>!w||contactHas(x,w), list=[];
    if(site)for(const o of opts().filter(o=>hit(o.textContent)).slice(0,8))list.push({html:`<span>${Combo.mark(o.textContent,w)}</span>`,on:o.value===el.value,go:()=>setSite({id:o.value,name:o.textContent})});
    else for(const p of personList(c).filter(p=>!w||w===p.name||hit(p.name+' '+(p.email||''))).slice(0,8))list.push({html:`<span>${Combo.mark(p.name,w)}</span><small>${esc(p.job||p.mobile||p.phone||'')}</small>`,on:p.name===typed,go:()=>setMan(p)});
    const same=site?opts().some(o=>contactLow(o.textContent)===contactLow(w)):personList(c).some(p=>contactLow(p.name)===contactLow(w));
    if(w&&!same)list.push({cls:'is-new',html:`Create “${esc(w)}”`,go:()=>has(async c=>{site?setSite(await siteMake(c.id,w)):setMan(await contactMake(c.id,{name:w}));toast(w+' added.','ok');})});
    list.push({cls:'is-new',html:'Create and edit…',go:()=>has(c=>site?projectEdit(c.id,'',{name:same?'':w,done:l=>setSite(l)}):contactWindow({name:same?'':w,home:c.address||'',save:async p=>setMan(await contactMake(c.id,p))}))});
    return list;};
  if(site){t.addEventListener('input',()=>{t.dataset.typing='1';});
    t.addEventListener('focusout',()=>setTimeout(()=>{if(cb._hold||!t.isConnected||document.activeElement===t||!t.dataset.typing)return;const w=t.value.trim();
      if(cb._late&&w){const o=opts().find(o=>contactLow(o.textContent)===contactLow(w));if(o)setSite({id:o.value,name:o.textContent});return;}   // the form adds it when it is saved
      delete t.dataset.typing;if(!w&&el.value){el.value='';el.dispatchEvent(new Event('change',{bubbles:true}));}else if(w&&contactLow(w)!==contactLow(now())){const o=opts().find(o=>contactLow(o.textContent)===contactLow(w));if(o)return setSite({id:o.value,name:o.textContent});toast('“'+w+'” was not added. Click Create in the list.','warn');}t.value=now();},150));
    new MutationObserver(()=>{delete t.dataset.typing;sync();}).observe(el,{childList:true});el.form?.addEventListener('change',()=>setTimeout(sync));setTimeout(sync);sync();}
  cb._clear=()=>{delete t.dataset.typing;cb._person=null;t.value='';};
  return cb;
}
/* the people of a customer: his contacts and the persons on his projects */
const personList=c=>{const out=[], had=new Set();if(c)for(const p of [...contactPeople(c).filter(ctNamed),...(crmIndex().sites.get(c.id)||[]).filter(l=>!l.masked&&l.active!==false&&l.contactName).map(l=>({name:l.contactName,phone:l.contactPhone||'',email:'',job:l.name}))]){const n=contactLow(p.name);if(n&&!had.has(n)){had.add(n);out.push(p);}}return out;};
/* a contact with only a name (or everything from the window) is added to the customer */
async function contactMake(custId,p){
  p={name:'',job:'',email:'',phone:'',...p};p.name=String(p.name).trim().slice(0,80);need(p.name,'Type the name.');const is=personOf(get(state,'customers',custId),p.name);if(is)return is;
  await commit(s=>{const c=get(s,'customers',custId);need(c,'This customer no longer exists.');const list=contactPeople(c);need(list.length<50,'A customer can have 50 contacts at most.');ctStore(c,[...list,p]);c.at=now();});return p;
}
/* a project with only a name: it starts with the address of the customer */
async function siteMake(custId,name){
  name=String(name).trim().slice(0,90);need(name,'Type the project name.');const is=customerProjects(state,custId).find(l=>contactLow(l.name)===contactLow(name));if(is)return is;
  const id=key(), c=get(state,'customers',custId);await commit(s=>{add(s.locations,{city:'',notes:'',lat:null,lng:null,stock:false,id,name,address:c.address||'',url:c.mapUrl||'',contactName:'',contactPhone:'',consultant:'',project:true,active:true,delivery:true,ownerType:'customers',ownerId:custId,at:now()});});
  return get(state,'locations',id);
}
/* the customer box of a form: what is chosen, and (make) the typed name added as a new customer */
const coOf=cb=>{const h=cb.querySelector('input[type=hidden]'), t=Combo.text(cb).value.trim();return h&&h.value?get(state,'customers',h.value):t?oppCustomer(t):null;};
async function coNow(cb){const c=coOf(cb), t=Combo.text(cb).value.trim();if(c){if(!cb.querySelector('input[type=hidden]')?.value)Combo.pick(cb,c);return c;}if(!t)return null;const n=await coMake(t);Combo.pick(cb,n);return n;}

/* a customer with only a name; everything else can be added later */
async function coMake(name){
  name=String(name||'').trim().slice(0,120);need(name,'Type the name.');const old=oppCustomer(name);if(old)return old;
  need(!current(state,'customers').some(c=>c.name.trim().toLowerCase()===name.toLowerCase()),name+' is already in the list.');
  const id=key();await commit(s=>{add(s.customers,{id,name,code:nextCode(s,'customers'),phone:'',email:'',active:true,address:'',mapUrl:'',at:now(),...(isSalesman()?{owner:meKey(),ownedAt:now()}:{})});});
  return get(state,'customers',id);
}
/* the full customer form in a window; done(customer) after Save */
function coEdit(id,name,done,what='customer'){if(isOwner())return toast('The owner account is view-only.','warn');return customerEdit(id,{name,done,what});}
/* all contacts in a window, with the same search as the Contact List: click one to choose it */
function coSearch(words,done,what='customer'){
  const b=openModal(`<div class="modal-head"><h3>Search: ${esc(what[0].toUpperCase()+what.slice(1))}</h3><button type="button" class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div>
    <div class="modal-body cs"><div data-list></div></div>
    <div class="modal-foot cs-foot"><button type="button" class="btn btn-primary" data-new>Create New</button><button type="button" class="btn btn-ghost" onclick="closeModal()">Close</button></div>`,'lg');
  const take=(c,p)=>{closeModal(b);done(c,p);}, l=new ContactList($('[data-list]',b),{pick:take,only:what==='company'?'company':'',words});
  $('[data-new]',b).onclick=()=>{const w=l.inp.value.trim()||l.z.facets.find(f=>f.k==='name')?.vals[0].v||'';coEdit('',coRows().some(c=>c.name.toLowerCase().includes(w.toLowerCase()))?'':w,c=>take(c),what);};
  if(!matchMedia('(hover:none)').matches)l.inp.focus();
}
/* one of the people of a customer, by name */
const personOf=(c,name)=>{const n=contactLow(name), m=contactLow(manName(name)), l=c&&n?contactPeople(c):[];return !c||!n?null:l.find(p=>contactLow(p.name)===n)||l.find(p=>contactLow(manName(p.name))===m)||(crmIndex().sites.get(c.id)||[]).filter(l=>contactLow(l.contactName)===n).map(l=>({name:l.contactName,phone:l.contactPhone||'',email:''}))[0]||null;};
