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
    const inp=this.text(cb);if(inp.readOnly||inp.disabled)return;
    const typed=inp.value.trim(), done=this.chosen(cb), w=done&&done.name===typed?'':typed, to=cb.dataset.cb==='to', list=[];
    if(to){for(const p of sendPeople(cb._party).filter(p=>!w||(p.name+' '+p.email+' '+p.phone).toLowerCase().includes(w.toLowerCase())).slice(0,8))list.push({html:`<span>${this.mark(p.name,w)}</span><small>${this.mark(p.email||p.phone||'no email yet',w)}</small>`,go:()=>cb._add(p)});}
    else for(const c of this.find(w).slice(0,8))list.push({html:`<span>${this.mark(c.name,w)}</span>`,on:c===done,go:()=>this.pick(cb,c)});
    const other=cb._party&&cb._party[0]!=='customers', same=coRows().some(c=>c.name.trim().toLowerCase()===w.toLowerCase());
    if(to&&w&&sendTyped(w))list.unshift({html:`<span>${esc(w)}</span><small>use this</small>`,go:()=>cb._add(sendTyped(w))});
    else if(!other){
      if(w&&!same&&!to)list.push({cls:'is-new',html:`Create “${esc(w)}”`,go:()=>this.create(cb,w)});
      list.push({cls:'is-new',html:'Create and edit…',go:()=>coEdit('',w&&!same?w:'',c=>this.pick(this.live(cb),c),cb.dataset.what)});
      list.push({cls:'is-new',html:'Search more…',go:()=>coSearch(w,c=>this.pick(this.live(cb),c),cb.dataset.what)});
    }
    this.close();if(!list.length)return;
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
  pick(cb,c){
    if(cb.dataset.cb==='to')return cb._add({name:c.name,email:crmPerson(c).email,phone:crmPerson(c).phone,id:c.id});
    cb._hold=false;const t=this.text(cb), h=cb.querySelector('input[type=hidden]');t.value=c.name;if(h)h.value=c.id;
    (h||t).dispatchEvent(new Event('change',{bubbles:true}));this.arrow(cb);if(!h)t.dispatchEvent(new Event('input',{bubbles:true}));this.close();
    cb.closest('form')?.querySelectorAll('.is-bad').forEach(b=>{if(b.contains(cb)||cb.contains(b)){b.classList.remove('is-bad');b.parentNode.querySelectorAll('.field-err').forEach(e=>e.remove());}});},
  async create(cb,name){try{const c=await coMake(name);this.pick(this.live(cb),c);toast(c.name+' added.','ok');}catch(e){toast(e.message,'bad');}}
};
document.addEventListener('focusin',e=>{const cb=Combo.box(e.target);if(cb&&e.target.matches('input:not([type=hidden])')&&!e.target.value)Combo.show(cb);else if(Combo.open&&!cb)Combo.close();});
document.addEventListener('click',e=>{const cb=Combo.box(e.target);if(cb&&e.target.matches('.cb-go')){const c=Combo.chosen(cb);if(!c)return;e.preventDefault();
  return cb.closest('.od-qc,.modal')&&!isOwner()?coEdit(c.id,'',()=>{}):(App.go('customers'),masterView('customers',c.id));}
  if(cb&&Combo.open!==cb&&e.target===Combo.text(cb))Combo.show(cb);});
document.addEventListener('input',e=>{const cb=Combo.box(e.target);if(!cb||!e.isTrusted)return;const h=cb.querySelector('input[type=hidden]');if(h&&h.value){h.value='';h.dispatchEvent(new Event('change',{bubbles:true}));}Combo.arrow(cb);Combo.show(cb);});
document.addEventListener('change',e=>{const cb=Combo.box(e.target);if(cb?._hold){e.stopImmediatePropagation();e.stopPropagation();}else if(cb)Combo.arrow(cb);},true);
document.addEventListener('mousedown',e=>{const b=e.target.closest?.('.cb-menu button');if(b){e.preventDefault();return;}if(Combo.open&&!Combo.box(e.target))Combo.close();},true);
document.addEventListener('click',e=>{const b=e.target.closest?.('.cb-menu button');if(b){e.preventDefault();e.stopPropagation();Combo.run(+b.dataset.i);}},true);
document.addEventListener('focusout',e=>{if(Combo.open&&Combo.box(e.target)===Combo.open&&!Combo.open.contains(e.relatedTarget))setTimeout(()=>{if(Combo.open&&!Combo.open.contains(document.activeElement))Combo.close();},120);});
document.addEventListener('keydown',e=>{if(!Combo.open||Combo.box(e.target)!==Combo.open)return;const k=e.key, stop=()=>{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();};
  if(k==='ArrowDown'||k==='ArrowUp'){stop();Combo.move(k==='ArrowDown'?1:Combo.at<0?0:-1);}
  else if(k==='Escape'){stop();Combo.close();}
  else if(k==='Enter'){stop();const real=Combo.list.filter(x=>!x.cls);Combo.at>=0?Combo.run(Combo.at):Combo.text(Combo.open).value.trim()&&real.length?Combo.run(0):Combo.text(Combo.open).value.trim()&&Combo.list[0].html.startsWith('Create “')?Combo.run(0):Combo.close();}},true);
addEventListener('scroll',e=>{if(Combo.open&&!e.target.closest?.('.cb-menu'))Combo.place();},true);addEventListener('resize',()=>Combo.close());

/* a customer with only a name; everything else can be added later */
async function coMake(name){
  name=String(name||'').trim().slice(0,120);need(name,'Type the name.');const old=oppCustomer(name);if(old)return old;
  need(!current(state,'customers').some(c=>c.name.trim().toLowerCase()===name.toLowerCase()),name+' is already in the list.');
  const id=key();await commit(s=>{add(s.customers,{id,name,code:nextCode(s,'customers'),phone:'',email:'',active:true,address:'',mapUrl:'',at:now(),...(isSalesman()?{owner:meKey(),ownedAt:now()}:{})});});
  return get(state,'customers',id);
}
/* the full customer form in a window; done(customer) after Save */
function coEdit(id,name,done,what='customer'){if(isOwner())return toast('The owner account is view-only.','warn');return customerEdit(id,{name,done,what});}
/* all customers in a list: click one to choose it */
function coSearch(words,done,what='customer'){
  const W=what[0].toUpperCase()+what.slice(1), PAGE=40;let page=0;
  const b=openModal(`<div class="modal-head"><h3>Search: ${esc(W)}</h3><button type="button" class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div>
    <div class="modal-body cs"><div class="cs-bar"><label class="od-find">${ic('search')}<input class="inp" type="search" aria-label="Search" placeholder="Search…" value="${esc(words||'')}"></label><span class="cs-pg"></span></div><div class="cs-list"></div></div>
    <div class="modal-foot cs-foot"><button type="button" class="btn btn-primary" data-new>Create New</button><button type="button" class="btn btn-ghost" onclick="closeModal()">Close</button></div>`,'lg'), box=$('input',b);
  const take=c=>{closeModal(b);done(c);};
  const draw=()=>{
    const w=box.value.trim().toLowerCase(), all=Combo.find('').filter(c=>{const p=crmPerson(c);return !w||[c.name,c.short,c.code,p.name,p.email,p.phone,c.address].join(' ').toLowerCase().includes(w);}), last=Math.max(0,Math.ceil(all.length/PAGE)-1);page=Math.min(page,last);
    const rows=all.slice(page*PAGE,(page+1)*PAGE), n=(x,icon,t)=>x?`<span class="cs-n" title="${t}">${icon} ${x}</span>`:'';
    $('.cs-pg',b).innerHTML=all.length?`<b>${page*PAGE+1}-${page*PAGE+rows.length}</b> / ${all.length}<button type="button" data-p="-1" aria-label="Previous"${page?'':' disabled'}>‹</button><button type="button" data-p="1" aria-label="Next"${page<last?'':' disabled'}>›</button>`:'';
    $('.cs-list',b).innerHTML=rows.length?`<table class="cs-t"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Activities</th><th>Country</th><th></th></tr></thead><tbody>${rows.map(c=>{const p=crmPerson(c);
      return `<tr tabindex="0" data-id="${esc(c.id)}"><td><span class="pk-av">${esc(initials(c.name))}</span><b>${esc(c.name)}</b></td><td>${esc(p.email)}</td><td class="cs-tel">${esc(p.phone)}</td><td>${c.next?crmNextTag(c.next):''}</td><td>${esc(c.country||'')}</td><td class="cs-c">${n(Cust.opps(c.id).length,'★','Opportunities')}${n(Cust.sales(c.id).length,ic('cart'),'Quotations and orders')}</td></tr>`;}).join('')}</tbody></table>`:'<p class="od-new">Nothing found. Click Create New.</p>';};
  b.addEventListener('click',e=>{const p=e.target.closest('[data-p]'), tr=e.target.closest('tr[data-id]');if(p){page+=+p.dataset.p;draw();}else if(tr)take(get(state,'customers',tr.dataset.id));else if(e.target.closest('[data-new]'))coEdit('',coRows().some(c=>c.name.toLowerCase().includes(box.value.trim().toLowerCase()))?'':box.value.trim(),take,what);});
  b.addEventListener('keydown',e=>{const tr=e.target.closest?.('tr[data-id]');if(e.key==='Enter'&&tr){e.preventDefault();take(get(state,'customers',tr.dataset.id));}});
  box.oninput=()=>{page=0;draw();};draw();if(!matchMedia('(hover:none)').matches)box.focus();
}
