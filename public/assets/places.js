/* Company search (Dec 2026) in the customer form. While the name is typed the box under it shows first the customers that are already in
   AMBS, then companies from Google Maps with their address. A click fills the name, the address, the phone and the website; nothing is
   saved before "Save customer" is pressed, and everything can also be typed by hand.
   Google is only asked by the AMBS server (supabase/functions/ambs-erp, POST /places), which holds the key. */
'use strict';
const Places={
  off:'',                                       // why Google search does not answer ('' = it works)
  ask(body){return CLOUD.raw('POST',body,'/places');},
  /* pop.done (a window opened from a quotation): the customers already in AMBS also get "Choose", which gives the customer back */
  /* customers this person may see whose name, phone or address contains the words */
  own(q,skip){
    const words=searchKey(q).split(' ').filter(Boolean), digits=q.replace(/\D/g,'').replace(/^(00)?971|^0/,'');
    if(!words.length)return [];
    return (roleRows(state,'customers')||[]).filter(c=>!c.masked&&c.id!==skip&&c.active!==false).map(c=>{
      const name=searchKey(c.name), all=searchKey([c.name,c.short,c.customerCode,c.address].filter(Boolean).join(' ')), first=name.startsWith(words.join(' '));
      return words.every(w=>all.includes(w))||digits.length>6&&String(c.phone||'').replace(/\D/g,'').endsWith(digits)?{c,n:first?0:name.includes(words[0])?1:2}:null;}).filter(Boolean)
      .sort((a,b)=>a.n-b.n||a.c.name.localeCompare(b.c.name)).slice(0,5).map(x=>x.c);
  },
  wire(form,old,pop){
    const name=form.querySelector('.cf-name');if(!name)return;
    const id=old?.id||'', el=k=>form.elements.namedItem(k), box=document.createElement('div');
    box.className='pl-box';box.id='pl-box';box.hidden=true;box.setAttribute('role','listbox');box.setAttribute('aria-label','Companies');
    const wrap=document.createElement('div');wrap.className='pl-wrap';name.before(wrap);wrap.append(name,box);
    const tag=document.createElement('div');tag.className='pl-tag';wrap.after(tag);
    for(const [k,v] of Object.entries({role:'combobox','aria-expanded':'false','aria-controls':'pl-box','aria-autocomplete':'list'}))name.setAttribute(k,v);
    let seq=0, timer=0, rows=[], on=-1, session='', google=[], note='', busy=false;
    const key=()=>session||(session=crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''));
    const shut=()=>{seq++;clearTimeout(timer);busy=false;box.hidden=true;on=-1;name.setAttribute('aria-expanded','false');name.removeAttribute('aria-activedescendant');};
    const show=()=>{
      const q=name.value.trim(), own=this.own(q,id);rows=[...own.map(c=>({c})),...google.map(g=>({g}))];if(on>=rows.length)on=-1;
      const li=(i,ic2,t,s,e='')=>`<button type="button" tabindex="-1" role="option" id="pl-${i}" aria-selected="${i===on}" class="pl-r${i===on?' on':''}" data-i="${i}"><span class="pl-i">${ic(ic2)}</span><span class="pl-t"><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:''}</span>${e}</button>`;
      box.innerHTML=(own.length?`<h6>Already in AMBS</h6>${own.map((c,i)=>li(i,'users',c.name,[c.address,c.phone].filter(Boolean).join(' · '),(pop?.done?'<em class="pl-pick" data-pick>Choose</em>':'')+'<em>Open</em>')).join('')}`:'')+
        (google.length?`<h6>Companies on <span class="pl-g" translate="no">Google Maps</span></h6>${google.map((g,i)=>{const have=roleRows(state,'customers').find(c=>!c.masked&&c.placeId&&c.placeId===g.id&&c.id!==id);return li(own.length+i,'pin',g.name,g.address,have?'<em>Already a customer</em>':'');}).join('')}`:'')+
        (busy?'<p class="pl-n">Searching companies…</p>':note?`<p class="pl-n">${esc(note)}</p>`:'')+'<p class="pl-n pl-m">Not in the list? Type the details yourself.</p>';
      box.hidden=q.length<2||!rows.length&&!busy&&!note;name.setAttribute('aria-expanded',String(!box.hidden));
      if(on>=0){name.setAttribute('aria-activedescendant','pl-'+on);box.querySelector('.pl-r.on')?.scrollIntoView({block:'nearest'});}else name.removeAttribute('aria-activedescendant');
    };
    const look=async()=>{
      const q=name.value.trim(), n=++seq;if(q.length<3||this.off){busy=false;google=[];note='';return show();}
      busy=true;note='';show();
      try{const r=await this.ask({q,session:key()});if(n!==seq)return;google=r.places||[];note=google.length?'':'No company found on Google Maps.';}
      catch(e){if(n!==seq)return;google=[];if(e.status===501){this.off=e.message;note=isAdmin()?e.message:'';}else note=e.status?e.message:'No internet: companies cannot be searched now.';}
      busy=false;show();
    };
    const fill=(k,v)=>{const i=el(k);if(!i||!v||i.readOnly)return false;i.value=v;i.dispatchEvent(new Event('change',{bubbles:true}));return true;};
    const mark=()=>{const p=el('placeId')?.value;tag.innerHTML=p?`${ic('pin')}<span>Linked to the company on <span translate="no">Google Maps</span></span><button type="button" class="link-btn">Remove link</button>`:'';
      const b=tag.querySelector('button');if(b)b.onclick=()=>{el('placeId').value='';el('mapUrl').value='';el('placeId').dispatchEvent(new Event('change',{bubbles:true}));mark();};};
    const pick=async i=>{
      const r=rows[i];if(!r)return;
      if(r.c){shut();App.leaveForm();return masterView('customers',r.c.id);}
      const have=roleRows(state,'customers').find(c=>!c.masked&&c.placeId===r.g.id&&c.id!==id);if(have){shut();toast(have.name+' is already a customer.','warn');App.leaveForm();return masterView('customers',have.id);}
      shut();if(name.readOnly)return toast('This contact is locked. Ask to edit it first.','warn');
      const n=seq;tag.innerHTML='<span>Reading the company’s details…</span>';
      try{
        const p=(await this.ask({id:r.g.id,session:key()})).place;session='';if(n!==seq||!form.isConnected)return;
        fill('name',p.name||r.g.name);fill('address',p.address||r.g.address);el('placeId').value=p.id||r.g.id;fill('mapUrl',p.map);
        if(!el('website')?.value)fill('website',p.website);
        const tel=uaeLocal(p.phone).replace(/\D/g,'').replace(/^0/,''), home=/^(\+|00)971/.test(p.phone||'')&&/^\d{8,9}$/.test(tel);
        if(home)fill('phone',uaeLocal(p.phone));
        mark();toast(p.phone?home?'Company details filled in. Check them, then save.':'Filled in. The phone number '+p.phone+' is not a UAE number: type one yourself.':'Filled in. Google has no phone number for this company.',p.phone&&home?'ok':'warn');
      }catch(e){session='';if(!form.isConnected)return;
        fill('name',r.g.name);fill('address',r.g.address);el('placeId').value=r.g.id;mark();toast('The name and address are filled in. The rest could not be read: '+e.message,'warn');}
      el('placeId').dispatchEvent(new Event('change',{bubbles:true}));
    };
    name.addEventListener('input',e=>{if(!e.isTrusted||name.readOnly)return;on=-1;clearTimeout(timer);seq++;const q=name.value.trim();
      if(q.length<2)return shut();if(q.length<3)google=[];note='';busy=!this.off&&q.length>=3;show();timer=setTimeout(look,320);});
    name.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!box.hidden){e.preventDefault();e.stopPropagation();return shut();}
      if(box.hidden||!rows.length)return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();on=e.key==='ArrowDown'?(on+1)%rows.length:(on<=0?rows.length:on)-1;show();}
      else if(e.key==='Enter'&&on>=0){e.preventDefault();pick(on);}else if(e.key==='Enter')shut();});
    name.addEventListener('blur',()=>setTimeout(()=>{if(!box.contains(document.activeElement))shut();},120));
    box.addEventListener('pointerdown',e=>e.preventDefault());   // the cursor stays in the name while a row is clicked
    box.addEventListener('click',e=>{const b=e.target.closest('.pl-r');if(!b)return;const r=rows[+b.dataset.i];
      // Choose: the quotation (or the box that opened this window) takes the existing customer, nothing new is made
      if(e.target.closest('[data-pick]')&&r?.c&&pop?.done){shut();closeModal(form.closest('.modal-back'));setTimeout(()=>pop.done(r.c));return toast(r.c.name+' chosen.','ok');}
      pick(+b.dataset.i);});
    mark();setTimeout(mark,0);   // again after an unsaved draft was put back
  },
  /* before saving: is this company already there? The server also knows the customers of the other salesmen, and only says yes or no. */
  async check(form,data,old,table='customers'){
    const {id,name,phone,placeId='',trn='',email=''}=data, vendor=table==='suppliers', ask={id,name,phone,placeId,trn,email};
    if(old&&old.name===name&&(old.placeId||'')===placeId&&(old.phone||'')===(phone||'')&&(old.trn||'')===(trn||'')&&(old.email||'')===(email||''))return;
    let hit=PRIV.taken(state,{...ask,table});
    if(!vendor&&hit?.kind!=='place'&&isSalesman())try{hit=(await this.ask({check:ask})).taken||hit;}catch(e){console.warn('duplicate check',e.message);}
    if(!hit)return;
    const c=get(state,table,hit.id), who=c&&!c.masked?c.name+' is already a '+(vendor?'vendor':'customer')+(c.phone?' ('+c.phone+')':''):'This company is already in AMBS with the office or another salesman';
    need(hit.kind!=='place',who+'. Open that customer instead of adding it again'+(c&&!c.masked?'.':', or ask the office.'));
    const k=JSON.stringify([hit.kind,name,phone]);if(form._dup===k)return;form._dup=k;
    need(false,(hit.kind==='name'||hit.kind==='place'?who:'A '+(vendor?'vendor':'customer')+' with '+({phone:'this phone number',trn:'this TRN',email:'this email',like:'nearly the same name'})[hit.kind]+' is already in AMBS'+(c&&!c.masked?': '+c.name:''))+'. If this is really a different one, press Save again.');
  }
};
