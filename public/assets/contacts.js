/* Contacts the way Odoo does it (Dec 2026): one list with every company and, right under it, its own people as "Company, Person".
   The search works like Odoo's: typing opens "Search Name for: …, Search Related Company for: …" and Enter takes the first one. Each
   search becomes a label in the box (two of the same kind mean "or", two kinds mean "and"), Backspace takes the last one away, and the
   arrow opens Filters, Group By and Favorites. The same list is the "Search more…" window of every customer box.
   Order, names and columns follow res.partner of Odoo 19: sorted by the complete name, so a company always comes before its people.
   Loaded before app.js; uses its helpers only when a screen is drawn. */
'use strict';
const contactLow=x=>String(x||'').trim().toLowerCase();
/* the picture before a name: the logo, else a coloured tile with the letters; a name always keeps its colour (white text reads well on all of them) */
const FACE=['#b4402f','#a65a00','#3f7d20','#0f7b6c','#0b7285','#2563c9','#5b4bc4','#8a3ab9','#b8327a','#8c4a2f','#4d6475','#1f7a4d'];
const faceColor=n=>FACE[Math.floor(pipeSeed(contactLow(n))*1000*FACE.length)%FACE.length];
const faceTile=(name,img='',cls='')=>validImage(img)?`<img class="fc is-img ${cls}" src="${esc(img)}" alt="" loading="lazy">`:`<span class="fc ${cls}" style="--f:${faceColor(name)}" aria-hidden="true">${esc(initials(name).slice(0,cls.includes('is-man')?2:1))}</span>`;
const tagPill=t=>`<span class="od-tag is-c" style="--f:${faceColor(t)}">${esc(t)}</span>`;
/* the planned activity as Odoo shows it: a sign for its kind, then what it is; nothing planned is only a clock */
const ACT_SIGN={Call:'M6.6 3.500l3 .3 1.200 4-2 1.600a12 12 0 0 0 5.800 5.800l1.600-2 4 1.200.3 3c-.2 1.600-1.600 2.800-3.200 2.600C10 19.200 4.800 14 3.900 6.700 3.800 5.100 5 3.700 6.600 3.500z',Email:'M3.500 6h17v12h-17zM4 6.500l8 6.500 8-6.500',Meeting:'M9 11a3.200 3.200 0 1 0 0-6.400A3.200 3.200 0 0 0 9 11zM3 19.500c.4-3.600 2.800-5.500 6-5.500s5.600 1.900 6 5.500M16 5a3 3 0 0 1 0 5.900M17.500 14.300c2 .6 3.300 2.300 3.500 5.200','To do':'M5 12.500l4.500 4.500L19 7.500'};
const actLine=(t,id,next,what)=>{if(!next)return actButton(t,id,'','');const s=actState(next), w=Act.split(what), kind=w.type!=='To do'?w.type:/^(call|phone|ring)/i.test(w.text)?'Call':/^(visit|meet)/i.test(w.text)?'Meeting':/^(send|email|mail)/i.test(w.text)?'Email':'To do', tip=ACT_WORD[s]+' · '+fmtDate(next)+' · '+w.type+(w.text?': '+w.text:'');
  return `<button type="button" class="ac-l" title="${esc(tip)}" aria-label="${esc(tip)}" onclick="event.stopPropagation();Act.plan('${t}',${escapeArg(id)})"><i class="is-${s}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ACT_SIGN[kind]}"/></svg></i><span>${esc(w.text||w.type)}</span><small class="is-${s}">${esc(dayShort(next))}</small></button>`;};
/* 17 Dec; the year only when it is another one */
const dayShort=d=>{const x=new Date(String(d).slice(0,10)+'T00:00:00');return isNaN(x)?'':x.toLocaleDateString('en-GB',{day:'numeric',month:'short',...(x.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})});};
/* every contact: the companies first, each with its people. A customer with a company written on it is a person of that company. */
function contactRows({archived=false,only='',pick=false}={}){
  const out=[], ix=crmIndex(), sites=new Map(), names=new Map();
  for(const c of seen(state.customers))names.set(contactLow(c.name),c);
  for(const c of seen(state.customers)){
    if((c.active===false)!==archived||pick&&c.partial)continue;
    const boss=c.employer&&contactLow(c.employer)!==contactLow(c.name)?names.get(contactLow(c.employer))?.name||c.employer:'', group=boss||c.name;
    const base={cust:c.id,c,group,owner:PRIV.lc(c.owner),tags:c.interests||[],country:c.country||'',city:c.city||'',state:c.state||'',street:c.street||c.address||''};
    out.push({...base,id:c.id,isCompany:!boss,parent:boss,short:c.name,name:boss?boss+', '+c.name:c.name,job:c.job||'',email:c.email||'',phone:c.phone||'',mobile:c.mobile||'',ref:[c.code,c.trn,c.short].filter(Boolean).join(' '),trn:c.trn||'',main:true,depth:boss?1:0});
    if(only==='company')continue;
    const had=new Set(), put=(p,i)=>{const n=contactLow(p.name);if(!n||typeof i==='string'&&had.has(n))return;had.add(n);const own=p.type&&p.type!=='contact'?p:null;
      out.push({...base,id:c.id+'/'+i,isCompany:false,parent:c.name,short:p.name.trim(),name:c.name+', '+p.name.trim(),job:p.job||'',email:p.email||'',phone:p.phone||'',mobile:p.mobile||'',ref:'',trn:'',...(own?{country:own.country||base.country,city:own.city||'',state:own.state||'',street:own.street||''}:{}),type:own?own.type:'',depth:boss?2:1,at:i,person:{name:ctNamed(p)?p.name.trim():'',label:p.name.trim(),email:p.email||'',phone:p.phone||'',mobile:p.mobile||''}});};
    contactPeople(c).forEach((p,i)=>put(p,i));
    (ix.sites.get(c.id)||[]).forEach((l,i)=>{if(!l.masked&&l.active!==false&&l.contactName)put({name:l.contactName,phone:l.contactPhone,job:l.name},'s'+i);});
  }
  return only==='company'?out.filter(x=>x.isCompany):out;
}
/* the company, then its people by name; companies by name */
const contactOrder=(a,b)=>a.group.localeCompare(b.group,undefined,{sensitivity:'base',numeric:true})||(a.parent?contactLow(a.name.slice(a.group.length)):'').localeCompare(b.parent?contactLow(b.name.slice(b.group.length)):'')||a.depth-b.depth;
const contactHas=(text,words)=>{const t=contactLow(text);return contactLow(words).split(/\s+/).every(w=>t.includes(w));};
/* the same with typing mistakes forgiven; used only when nothing is written exactly like that */
const contactNear=(text,words)=>{const t=searchKey(text), l=t.split(' ');return searchKey(words).split(' ').every(w=>t.includes(w)||l.some(x=>nearWord(w,x)));};
const pickNear=(rows,words,text)=>{if(!String(words||'').trim())return rows;const hit=rows.filter(x=>contactHas(text(x),words));return hit.length||!searchKey(words)?hit:rows.filter(x=>contactNear(text(x),words));};
/* what "Name" looks at in Odoo: the complete name, the email, the reference and the tax number */
const contactText=x=>[x.name,x.email,x.ref].join(' '), contactNamed=(x,w)=>contactHas(contactText(x),w);

const CF={   /* what can be searched, in Odoo's order */
  name:{l:'Name',near:contactText,hit:(x,v)=>contactNamed(x,v)},
  company:{l:'Related Company',near:x=>x.group,more:w=>[...new Map(pickNear(contactRows({only:'company'}),w,x=>x.name).sort(contactOrder).map(x=>[x.name,x.name])).keys()],hit:(x,v,exact)=>exact?contactLow(x.group)===contactLow(v):contactHas(x.group,v)},
  email:{l:'Email',near:x=>x.email,hit:(x,v)=>contactLow(x.email).includes(contactLow(v))},
  phone:{l:'Phone',hit:(x,v)=>{const d=v.replace(/\D/g,'').replace(/^(00971|971|0)/,'');return [x.phone,x.mobile].some(p=>d?p.replace(/\D/g,'').includes(d):contactLow(p).includes(contactLow(v)));}},
  tag:{l:'Tag',near:x=>x.tags.join(' '),more:w=>pickNear([...new Set(contactRows().flatMap(x=>x.tags))],w,t=>t).sort(),hit:(x,v,exact)=>x.tags.some(t=>exact?t===v:contactHas(t,v))},
  owner:{l:'Salesperson',office:true,near:x=>ownerLabel(x.owner),more:w=>pickNear([...new Set(contactRows().map(x=>ownerLabel(x.owner)).filter(Boolean))],w,t=>t).sort(),hit:(x,v,exact)=>exact?ownerLabel(x.owner)===v:contactHas(ownerLabel(x.owner),v)}
};
/* what a customer still misses: [key, label, the words that ask for it, the test]. It counts customers, and people only together with "Persons" */
const noTel=p=>String(p||'').replace(/\D/g,'').length<5;
const CF_MISS=[['no-email','No email',['email','mail','emails','gmail'],x=>!x.email.includes('@')],['no-phone','No phone number',['phone','number','telephone','tel','phones','numbers'],x=>noTel(x.phone)&&noTel(x.mobile)],['no-mobile','No personal number',['personal','mobile','whatsapp','cell'],x=>noTel(x.mobile)],
  ['no-person','No contact person',['person','people','contact','persons','contacts','name'],x=>x.main&&!contactPeople(x.c).length],['no-address','No address',['address','location','street','city','addresses'],x=>!(x.street||x.city).trim()],['no-trn','No TRN',['trn','tax','vat'],x=>!x.trn.trim()]];
const missTitle=m=>'Customers with '+m[1].toLowerCase().replace('trn','TRN');
const ASK_NO=/^(w[hit]{2,5}ou?t|no|not|without|missing|miss|empty|dont|doesnt|havent|none|lack|lacks|lacking|blank|need|needs)$/, ASK_SKIP=/^(a|an|all|and|any|are|companies|company|customer|customers|clients|client|do|does|find|for|has|have|having|in|is|it|me|my|of|on|or|show|that|the|their|them|there|they|to|which|who|with|list)$/;
/* "no email", "customers without phone number", "dont have trn", and the same written a little wrong or half: "no addres", "witout emial", "noemail".
   first: it is clearly the question, so it is the first answer; only "no", or only "address", offers it at the end */
function missAsked(text,sure=false){
  let no=false;const words=[];
  for(const w of contactLow(text).replace(/[’'`]/g,'').replace(/\be[- ]mail/g,'email').split(/[^a-z0-9]+/).filter(Boolean)){
    if(ASK_NO.test(w)||['without','missing','empty'].some(n=>nearWord(w,n))){no=true;continue;}
    const m=w.match(/^(?:no|without)([a-z]{4,})$/);if(m&&missWord(m[1]).length){no=true;words.push(m[1]);continue;}
    if(!ASK_SKIP.test(w)&&!['customer','customers'].some(n=>nearWord(w,n)))words.push(w);
  }
  let hit=no||words.length===1&&words[0].length>=4?[...new Set(words.flatMap(missWord))]:[];
  if(hit.length>1)hit=hit.filter(m=>m[0]!=='no-person');if(hit.some(m=>m[0]==='no-mobile'))hit=hit.filter(m=>m[0]!=='no-phone');
  if(sure&&!no)hit=[];
  return {first:no&&hit.length>0,list:hit.length||!no||sure?hit:CF_MISS};
}
/* exactly that word, else the beginning of it, else nearly that word */
function missWord(w){for(const is of [k=>k===w,k=>w.length>1&&k.startsWith(w),k=>nearWord(w,k)]){const l=CF_MISS.filter(m=>m[2].some(is));if(l.length)return l;}return [];}
const CF_FILTERS=[['person','Persons'],['company','Companies'],null,...CF_MISS.map(m=>[m[0],m[1]]),null,['archived','Archived']], isMiss=f=>f.startsWith('no-');
const CF_GROUPS=[['owner','Salesperson',x=>ownerLabel(x.owner)],['company','Company',x=>x.group],['country','Country',x=>x.country]];
const CF_COLS=[['email','Email'],['phone','Phone'],['mobile','Personal number'],['activity','Activities'],['country','Country'],['trn','TRN'],['owner','Salesperson'],['job','Job position'],['street','Address'],['city','City'],['state','Emirate'],['tags','Tags']], CF_SHOWN=['email','phone','mobile','activity'];
const CF_IC={funnel:'<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3 4h18l-7 8.500V20l-4-2.200v-5.300z"/></svg>',group:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/></svg>',
  star:'<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.600.8-4.900 4.600 1.300 6.700L12 17.500l-5.900 3.300 1.300-6.700L2.500 9.500l6.600-.8z"/></svg>',down:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  list:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',cards:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>',
  cols:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/></svg>'};

class ContactList{
  /* pick(customer, person): the list is a window that gives one contact back; only:'company' shows companies */
  constructor(host,{pick=null,only='',words='',keep=null,who=''}={}){
    Object.assign(this,{host,pickOne:pick,only,who,SIZE:80});
    this.z=keep||{facets:[],filters:[],groups:[],open:{},sort:'name',dir:1,page:1,view:pick?'list':crmStore.get('contact-view','list')};
    if(!keep&&!pick){const f=this.favs().find(f=>f.on);if(f)this.use(f,true);}
    if(words)this.add('name',words,false,true);
    host.classList.add('oc');host.innerHTML=`<div class="oc-bar"><div class="oc-s" role="search"><span class="oc-mag">${ic('search')}</span><span class="oc-fs"></span><input class="oc-i" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-label="Search" placeholder="Search…"><button type="button" data-ok class="oc-more" aria-label="Filters, group by and favorites" title="Filters, group by and favorites">${CF_IC.down}</button><div class="oc-drop" hidden></div></div><span class="oc-pg"></span>
      ${pick?'':`<span class="oc-v">${[['list','List'],['cards','Kanban']].map(([v,l])=>`<button type="button" data-ok data-view="${v}" title="${l}" aria-label="${l}">${CF_IC[v]}</button>`).join('')}</span>`}</div><div class="oc-body"></div>`;
    this.inp=host.querySelector('.oc-i');this.drop=host.querySelector('.oc-drop');this.at=0;this.list=[];this.wide='';
    this.wire();this.draw();
  }
  favs(){try{return JSON.parse(crmStore.get('contact-favs','[]'))||[];}catch{return [];}}
  saveFavs(l){crmStore.set('contact-favs',JSON.stringify(l.slice(0,30)));}
  use(f,quiet){Object.assign(this.z,{facets:structuredClone(f.facets),filters:[...f.filters],groups:[...f.groups],page:1,open:{},fav:f.name});if(!quiet)this.draw();}
  add(k,v,exact,quiet){v=String(v).trim();if(!v)return;let f=this.z.facets.find(f=>f.k===k);if(!f)this.z.facets.push(f={k,vals:[]});if(!f.vals.some(x=>x.v===v))f.vals.push({v,...(exact?{exact:true}:{})});this.z.page=1;this.z.fav='';if(!quiet)this.draw();}

  /* ---- the rows ---- */
  rows(){
    const z=this.z, t=z.filters.filter(f=>f!=='archived'&&!isMiss(f)), miss=CF_MISS.filter(m=>z.filters.includes(m[0]));
    let list=contactRows({archived:z.filters.includes('archived'),only:this.only,pick:!!this.pickOne}).filter(x=>(!this.who||Contacts.whose(x.owner)===this.who)&&(!t.length?!miss.length||x.main:t.includes(x.isCompany?'company':'person'))&&(!miss.length||!x.c.masked&&!x.c.partial&&miss.every(m=>m[3](x))));
    // each word as it is written; when nothing has it, what is nearly the same
    this.near=[];for(const f of z.facets){const h=CF[f.k], on=new Set();for(const v of f.vals){let n=0;for(const x of list)if(h.hit(x,v.v,v.exact)){on.add(x);n++;}
      if(!n&&!v.exact&&h.near&&list.length){const l=list.filter(x=>contactNear(h.near(x),v.v));if(l.length&&searchKey(v.v)){this.near.push(v.v);l.forEach(x=>on.add(x));}}}list=list.filter(x=>on.has(x));}
    const val=x=>z.sort==='owner'?ownerLabel(x.owner):z.sort==='activity'?x.main&&x.c.next||'9999':z.sort==='tags'?x.tags.join():x[z.sort]||'';
    if(z.sort==='name'&&z.dir>0)list.sort(contactOrder);
    else if(z.sort==='name')list.sort((a,b)=>b.group.localeCompare(a.group,undefined,{sensitivity:'base',numeric:true})||contactOrder(a,b));
    else list.sort((a,b)=>{const x=val(a), y=val(b);return !x!==!y?(x?-1:1):String(x).localeCompare(String(y),undefined,{sensitivity:'base',numeric:true})*z.dir||contactOrder(a,b);});
    return list;
  }
  cols(){if(this.pickOne)return CF_SHOWN;const all=CF_COLS.map(c=>c[0]).filter(k=>(k!=='owner'||!isSalesman())&&!(isOps()&&['owner','activity'].includes(k)));let on;try{on=JSON.parse(crmStore.get('contact-cols','null'));}catch{}const miss={'no-email':'email','no-phone':'phone','no-mobile':'mobile','no-address':'street','no-trn':'trn'}, ask=this.z.filters.map(f=>miss[f]);return all.filter(k=>(on||CF_SHOWN).includes(k)||ask.includes(k));}   // what is asked for is always shown

  stats(x){if(!x.main||isOps())return '';const o=Cust.opps(x.cust).length, s=Cust.sales(x.cust).length, b=(n,icon,t,w)=>!n?'':this.pickOne?`<span class="oc-n" title="${t}">${icon} ${n}</span>`:`<button type="button" data-ok class="oc-n" data-smart="${w}" data-cust="${esc(x.cust)}" title="${t}" aria-label="${n} ${t}">${icon} ${n}</button>`;
    return b(o,CF_IC.star,'Opportunities','opps')+b(s,ic('cart'),'Quotations and orders','sales');}
  cell(x,k){
    if(k==='email')return !x.email?'':this.pickOne?esc(x.email):`<a class="co-link" href="mailto:${esc(x.email)}" title="Write an email">${esc(x.email)}</a>`;
    if(k==='phone'||k==='mobile')return !x[k]?'':this.pickOne?`<span class="nw">${esc(x[k])}</span>`:Lists.tel(x[k]);
    if(k==='activity')return x.main?this.pickOne?(x.c.next?crmNextTag(x.c.next):''):actLine('customers',x.cust,x.c.next,x.c.nextWhat):'';
    if(k==='owner')return x.owner?`<span class="fc-l">${faceTile(ownerLabel(x.owner),'','is-man')}${esc(ownerLabel(x.owner))}</span>`:'';
    if(k==='tags')return x.tags.map(tagPill).join(' ');
    return esc(x[k]||'');
  }
  face(x){return x.type?`<span class="pk-av oc-av is-ic" aria-hidden="true">${ctIcon(ctType(x))}</span>`:faceTile(x.short,x.main?x.c.image:'','oc-av'+(x.isCompany?' is-co':' is-man'));}
  attr(x){return `tabindex="0" data-row="${esc(x.id)}" data-cust="${esc(x.cust)}"`;}
  table(rows,cols){
    const z=this.z, th=(k,l)=>`<th class="oc-${k}" aria-sort="${z.sort===k?z.dir>0?'ascending':'descending':'none'}"><button type="button" data-ok data-sort="${k}">${l}${z.sort===k?z.dir>0?' ↑':' ↓':''}</button></th>`, line=x=>`<tr ${this.attr(x)} class="${x.depth?'is-sub':''}"><td class="oc-name"><span class="oc-nm">${this.face(x)}<b>${esc(x.name)}</b></span></td>${cols.map(k=>`<td class="oc-${k}" data-l="${esc(CF_COLS.find(c=>c[0]===k)[1])}">${this.cell(x,k)}</td>`).join('')}<td class="oc-st">${this.stats(x)}</td></tr>`;
    const body=list=>list.map(line).join(''), n=cols.length+2;
    const tree=(list,gs,path)=>{if(!gs.length)return body(list);const g=CF_GROUPS.find(g=>g[0]===gs[0]), m=new Map();for(const x of list){const v=g[2](x)||'';m.has(v)?m.get(v).push(x):m.set(v,[x]);}
      return [...m].sort(([a],[b])=>!a-!b||a.localeCompare(b,undefined,{sensitivity:'base'})).map(([v,l])=>{const p=path+'/'+gs[0]+':'+v, on=z.open[p];return `<tr class="oc-g" tabindex="0" data-grp="${esc(p)}" aria-expanded="${!!on}"><td colspan="${n}" style="padding-left:${10+(path.split('/').length-1)*18}px"><i aria-hidden="true">${on?'▾':'▸'}</i><b>${esc(v||'None')}</b> (${l.length})</td></tr>`+(on?tree(l,gs.slice(1),p):'');}).join('');};
    return `<div class="oc-scroll"><table class="oc-t"><thead><tr>${th('name','Name')}${cols.map(k=>th(k,CF_COLS.find(c=>c[0]===k)[1])).join('')}<th class="oc-st">${this.pickOne?'':`<button type="button" data-ok class="oc-cb" aria-label="Choose the columns" title="Choose the columns">${CF_IC.cols}</button>`}</th></tr></thead><tbody>${z.groups.length?tree(rows,z.groups,''):body(rows)}</tbody></table></div>`;
  }
  card(x){return `<article class="oc-card" ${this.attr(x)}>${this.face(x)}<div><b>${esc(x.name)}</b>${x.job?`<small>${esc(x.job)}</small>`:''}${x.email?`<span>${CF_ICON.mail}${this.cell(x,'email')}</span>`:''}${x.phone?`<span>${ic('phone')}${this.cell(x,'phone')}</span>`:''}${x.mobile?`<span title="Personal number">${ic('phone')}${this.cell(x,'mobile')}<small>Personal</small></span>`:''}${x.city||x.country?`<span>${ic('pin')}${esc([x.city,x.country].filter(Boolean).join(', '))}</span>`:''}<footer>${this.stats(x)}${this.cell(x,'activity')}</footer></div></article>`;}
  draw(){
    const z=this.z, all=this.rows(), grouped=z.groups.length>0&&z.view!=='cards', last=Math.max(1,Math.ceil(all.length/this.SIZE));z.page=Math.min(z.page,last);
    const from=(z.page-1)*this.SIZE, rows=grouped?all:all.slice(from,from+this.SIZE), h=this.host;
    h.querySelector('.oc-fs').innerHTML=this.chips();this.inp.placeholder=h.querySelector('.oc-f')?'':this.pickOne?'Search…':'Search… or type: no email';
    h.querySelector('.oc-pg').innerHTML=!all.length?'':grouped?`<b>${all.length}</b>`:`<b>${from+1}-${from+rows.length}</b> / ${all.length}<button type="button" data-ok data-turn="-1" aria-label="Previous"${z.page>1?'':' disabled'}>‹</button><button type="button" data-ok data-turn="1" aria-label="Next"${z.page<last?'':' disabled'}>›</button>`;
    h.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===z.view));
    h.querySelector('.oc-body').innerHTML=(this.near.length?`<p class="oc-near">Nothing is written exactly like “${esc(this.near.join(', '))}”. These are the closest.</p>`:'')+(!all.length?`<p class="oc-none">${z.filters.some(isMiss)&&!z.facets.length?z.filters.filter(isMiss).length>1?'No customer misses all of these. Take one label away to see more.':'Nothing is missing: every customer here has it.':z.facets.length||z.filters.length?'No contact found. Take a search label away to see more.':'No contacts yet. Click New to add the first one.'}</p>`:z.view==='cards'?`<div class="oc-cards">${rows.map(x=>this.card(x)).join('')}</div>`:this.table(rows,this.cols()));
  }

  /* ---- the search box ---- */
  chips(){
    const z=this.z, chip=(i,head,text,act)=>`<span class="oc-f"><em>${head}</em><span>${text}</span><button type="button" data-ok data-off="${i}" aria-label="Remove ${esc(act)}">×</button></span>`, or=' <i>or</i> ';
    return z.facets.map((f,i)=>chip('f'+i,esc(CF[f.k].l),f.vals.map(v=>esc(v.v)).join(or),CF[f.k].l)).join('')+
      [['t',z.filters.filter(f=>!isMiss(f))],['m',z.filters.filter(isMiss)]].map(([i,l])=>l.length?chip(i,CF_IC.funnel,l.map(f=>CF_FILTERS.find(x=>x?.[0]===f)[1]).join(i==='m'?' <i>and</i> ':or),'the filter'):'').join('')+(z.groups.length?chip('g',CF_IC.group,z.groups.map(g=>CF_GROUPS.find(x=>x[0]===g)[1]).join(' <i>&gt;</i> '),'the grouping'):'');
  }
  off(i){const z=this.z;if(i==='t'||i==='m')z.filters=z.filters.filter(f=>isMiss(f)!==(i==='m'));else if(i==='g'){z.groups=[];z.open={};}else z.facets.splice(+i.slice(1),1);z.page=1;z.fav='';this.draw();}
  suggest(){
    const w=this.inp.value.trim();if(!w)return this.shut();this.list=[];
    const ask=this.pickOne?{list:[]}:missAsked(w), miss=ask.list.map(m=>({k:'miss',v:m[0],html:`<i class="oc-x">${CF_IC.funnel}</i><span>Show customers with <b>${m[1].toLowerCase().replace('trn','TRN')}</b></span>`})), first=ask.first;
    if(first&&miss.length>1)miss.unshift({k:'miss',v:ask.list.map(m=>m[0]).join(),html:`<i class="oc-x">${CF_IC.funnel}</i><span>Show customers with <b>${ask.list.map(m=>m[1].toLowerCase().replace('trn','TRN')).join(' and ')}</b></span>`});if(first)this.list.push(...miss);
    for(const [k,f] of Object.entries(CF)){if(f.office&&(isSalesman()||isOps())||this.only&&k==='company')continue;
      this.list.push({k,v:w,html:`${f.more?`<button type="button" data-ok tabindex="-1" class="oc-x" aria-label="Show the matches">${this.wide===k?'▾':'▸'}</button>`:'<i class="oc-x"></i>'}<span>Search <em>${f.l}</em> for: <b>${esc(w)}</b></span>`});
      if(f.more&&this.wide===k){const m=f.more(w);m.slice(0,8).forEach(v=>this.list.push({k,v,exact:true,sub:true,html:`<span>${esc(v)}</span>`}));if(!m.length)this.list.push({none:true,sub:true,html:'<span class="sub">(no result)</span>'});}}
    if(!first)this.list.push(...miss);
    this.at=Math.min(this.at,this.list.length-1);this.drop.className='oc-drop is-sug';
    this.drop.innerHTML=this.list.map((x,i)=>`<div role="option" class="oc-o${x.sub?' is-sub':''}${i===this.at?' is-at':''}" data-i="${i}" aria-selected="${i===this.at}">${x.html}</div>`).join('');this.show();
  }
  panel(){
    const z=this.z, row=(a,on,l)=>`<button type="button" data-ok class="oc-m${on?' on':''}" aria-pressed="${!!on}" data-do="${a}">${l}</button>`, favs=this.favs();
    this.drop.className='oc-drop is-panel';this.drop.innerHTML=`<section><h4>${CF_IC.funnel} Filters</h4>${CF_FILTERS.filter((f,i,a)=>this.pickOne?f?!isMiss(f[0])&&(!this.only||f[0]==='archived'):i===2:true).map(f=>f?row('t:'+f[0],z.filters.includes(f[0]),f[1]):'<hr>').join('')}</section>
      ${this.pickOne?'':`<section><h4>${CF_IC.group} Group By</h4>${CF_GROUPS.filter(g=>g[0]!=='owner'||!isSalesman()&&!isOps()).map(g=>row('g:'+g[0],z.groups.includes(g[0]),g[1])).join('')}</section>
      <section><h4>${CF_IC.star} Favorites</h4>${favs.map((f,i)=>`<span class="oc-fav">${row('v:'+i,z.fav===f.name,esc(f.name))}<button type="button" data-ok data-do="d:${i}" aria-label="Delete ${esc(f.name)}">${ic('trash')}</button></span>`).join('')}
        <div class="oc-save"><input class="inp" type="text" data-fav maxlength="60" aria-label="Name of this search" placeholder="Name of this search"><label><input type="checkbox" data-favon> Default filter</label><button type="button" data-ok class="btn btn-sm btn-primary" data-do="s:">Save current search</button></div></section>`}`;this.show();
  }
  do(a){
    const [k,v]=a.split(':'), z=this.z, flip=(l,x)=>l.includes(x)?l.filter(y=>y!==x):[...l,x];
    if(k==='t')z.filters=flip(z.filters,v);else if(k==='g'){z.groups=flip(z.groups,v);z.open={};if(z.groups.length)z.view='list';}
    else if(k==='v'){this.use(this.favs()[+v]);return this.panel();}
    else if(k==='d'){this.saveFavs(this.favs().filter((x,i)=>i!==+v));return this.panel();}
    else if(k==='s'){const e=this.drop.querySelector('[data-fav]'), n=e.value.trim(), on=this.drop.querySelector('[data-favon]').checked;if(!n){toast('Type a name for this search.','bad');return e.focus();}
      this.saveFavs([...this.favs().filter(f=>f.name!==n).map(f=>on?{...f,on:false}:f),{name:n,on,facets:z.facets,filters:z.filters,groups:z.groups}]);z.fav=n;return this.panel();}
    z.page=1;z.fav='';this.draw();this.panel();this.drop.querySelector(`[data-do="${a}"]`)?.focus({preventScroll:true});
  }
  show(){this.drop.hidden=false;this.inp.setAttribute('aria-expanded','true');}
  shut(){this.drop.hidden=true;this.drop.innerHTML='';this.list=[];this.at=0;this.wide='';this.inp.setAttribute('aria-expanded','false');}
  take(i){const x=this.list[i];if(!x||x.none)return;this.inp.value='';this.z.q='';this.shut();if(x.k==='miss'){const z=this.z;for(const v of x.v.split(','))if(!z.filters.includes(v))z.filters.push(v);z.page=1;z.fav='';this.draw();}else this.add(x.k,x.v,x.exact);this.inp.focus();}
  widen(i,on){const x=this.list[i];if(!x||x.sub||!CF[x.k]?.more)return false;this.wide=on&&this.wide!==x.k||on===undefined&&this.wide!==x.k?x.k:'';this.at=this.list.slice(0,i).filter(y=>!y.sub).length;const k=x.k;this.suggest();this.at=this.list.findIndex(y=>y.k===k&&!y.sub);this.suggest();return true;}
  openRow(id,cust){
    const x=contactRows({archived:this.z.filters.includes('archived'),only:this.only}).find(r=>r.id===id);if(!x)return;
    if(this.pickOne)return this.pickOne(x.c,x.person||null);
    masterView('customers',cust);if(x.person)setTimeout(()=>{const c=document.querySelector(`#co-people [data-ct="${x.at}"]`);c?.scrollIntoView({block:'center'});c?.classList.add('is-here');},120);
  }
  wire(){
    const h=this.host, i=this.inp;
    i.addEventListener('input',()=>{this.z.q=i.value;this.at=0;this.suggest();});
    i.addEventListener('keydown',e=>{const k=e.key, open=!this.drop.hidden&&this.list.length, stop=()=>{e.preventDefault();e.stopPropagation();};
      if(k==='Enter'){stop();if(open)this.take(this.at);}
      else if((k==='ArrowDown'||k==='ArrowUp')&&open){stop();this.at=(this.at+(k==='ArrowDown'?1:-1)+this.list.length)%this.list.length;this.suggest();this.drop.querySelector('.is-at')?.scrollIntoView({block:'nearest'});}
      else if(k==='ArrowDown'&&!open){stop();this.panel();}
      else if(k==='ArrowRight'&&open&&i.selectionStart===i.value.length&&this.list[this.at]&&this.wide!==this.list[this.at].k){if(this.widen(this.at,true))stop();}
      else if(k==='ArrowLeft'&&open&&this.wide){stop();this.wide='';this.at=0;this.suggest();}
      else if(k==='Escape'&&!this.drop.hidden){stop();this.shut();}
      else if(k==='Backspace'&&!i.value){const z=this.z;if(z.groups.length)this.off('g');else if(z.filters.some(isMiss))this.off('m');else if(z.filters.length)this.off('t');else if(z.facets.length)this.off('f'+(z.facets.length-1));}});
    h.querySelector('.oc-s').addEventListener('mousedown',e=>{if(!e.target.closest('input,button,.oc-drop')){e.preventDefault();i.focus();}});
    this.drop.addEventListener('mousedown',e=>{if(!e.target.closest('input,label'))e.preventDefault();});
    this.drop.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-fav]')){e.preventDefault();this.do('s:');}if(e.key==='Escape'){e.stopPropagation();this.shut();i.focus();}});
    h.addEventListener('click',e=>{const t=e.target, at=s=>t.closest(s);let b;
      if(b=at('.oc-o')){const n=+b.dataset.i;return at('button.oc-x')?this.widen(n):this.take(n);}
      if(b=at('[data-do]'))return this.do(b.dataset.do);if(at('.oc-more'))return this.drop.classList.contains('is-panel')&&!this.drop.hidden?this.shut():this.panel();
      if(at('.oc-drop'))return;if(b=at('[data-off]')){this.off(b.dataset.off);return i.focus();}
      if(b=at('[data-turn]')){this.z.page+=+b.dataset.turn;this.draw();return h.scrollIntoView({block:'nearest'});}
      if(b=at('[data-view]')){this.z.view=b.dataset.view;crmStore.set('contact-view',b.dataset.view);return this.draw();}
      if(b=at('[data-sort]')){const k=b.dataset.sort;this.z.dir=this.z.sort===k?-this.z.dir:1;this.z.sort=k;this.z.page=1;return this.draw();}
      if(b=at('.oc-cb'))return this.columns(b);if(b=at("[data-smart]"))return Cust.open(b.dataset.smart,b.dataset.cust);if(at('.oc-body a,.oc-body button'))return;
      if(b=at('[data-grp]')){const p=b.dataset.grp;this.z.open[p]=!this.z.open[p];return this.draw();}
      if(b=at('[data-row]'))this.openRow(b.dataset.row,b.dataset.cust);});
    h.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-row],[data-grp]')){e.preventDefault();e.target.click();}});
    this.away=e=>{if(!h.isConnected)return document.removeEventListener('mousedown',this.away,true);if(!this.drop.hidden&&!e.target.closest('.oc-s'))this.shut();if(this.menu&&!e.target.closest('.oc-cols,.oc-cb')){this.menu.remove();this.menu=null;}};
    document.addEventListener('mousedown',this.away,true);
  }
  columns(b){
    if(this.menu){this.menu.remove();this.menu=null;return;}const m=this.menu=document.createElement('div');m.className='oc-cols';
    m.innerHTML=CF_COLS.filter(c=>(c[0]!=='owner'||!isSalesman())&&!(isOps()&&['owner','activity'].includes(c[0]))).map(([k,l])=>`<label><input type="checkbox" value="${k}"${this.cols().includes(k)?' checked':''}> ${l}</label>`).join('');
    m.onchange=()=>{crmStore.set('contact-cols',JSON.stringify([...m.querySelectorAll(':checked')].map(x=>x.value)));this.draw();};
    this.host.append(m);const r=b.getBoundingClientRect(), p=this.host.getBoundingClientRect();m.style.top=(r.bottom-p.top+4)+'px';m.style.right=Math.max(6,p.right-r.right)+'px';
  }
}
/* the page in the left menu; what was searched stays while a contact is open and you come back */
/* the owner's buttons for one person's records: under the page in the menu, and as a row on the page on a phone */
const Owners={
  list(rows){if(!isOwner())return [];const n=new Map();for(const x of rows){const w=Contacts.whose(x.owner);n.set(w,(n.get(w)||0)+1);}
    const nice=k=>ownerLabel(k).replace(/^./,c=>c.toUpperCase());return [['-','Owner'],...salesmen().map(k=>[PRIV.lc(k),nice(k)])].map(([k,t])=>[k,t,n.get(k)||0]);},
  at:r=>r==='contacts'?[Contacts,'Contacts',Contacts.who]:r==='quotations'?[Lists,'Lists',Lists.quotations.who]:null,
  /* a folder like CRM: a click drops the people down, another click closes it; this device remembers it */
  folder(r,i,sel){const [o,name,who]=this.at(r), here=sel===r, shut=!here&&SideNav.all()[r]!==0, l=o.lists();
    return `<div class="o-side-group${shut?' shut':''}" data-g="${r}" data-drop><button type="button" class="o-side-folder" data-ok aria-expanded="${!shut}" onclick="SideNav.toggle(this)">${appArt(r,i)}<span>${esc(TITLES[r])}</span>${SideNav.chev}</button>
      <div class="o-side-rows"><div>${[['','All',l.reduce((n,x)=>n+x[2],0)],...l].map(([k,t,n])=>{const on=here&&who===k;return `<a href="#/${r}" class="o-side-link${on?' on':''}"${on?' aria-current="page"':''} onclick="event.preventDefault();App.toggleNavigation(false);${name}.show(${escapeArg(k)})"><i class="oc-av" aria-hidden="true">${k?esc(t[0]):ic('users')}</i><span>${esc(t)}</span><small>${n}</small></a>`;}).join('')}</div></div></div>`;},
  pills(name,l){const who=name==='Contacts'?Contacts.who:Lists.quotations.who;
    return l.length?`<nav class="oc-who" aria-label="One person">${[['','All'],...l].map(([k,t])=>`<button type="button" data-ok class="${who===k?'on':''}" aria-pressed="${who===k}" onclick="${name}.show(${escapeArg(k)})">${esc(t)}</button>`).join('')}</nav>`:'';}
};
const Contacts={keep:null,who:'',
  fresh(){this.keep=null;this.who='';},
  /* the owner opens the list of one person: the salesmen come from Settings > Users & sign-ins, so a new one appears by himself;
     what belongs to no salesman is the owner's */
  whose(k){k=PRIV.lc(k);return k&&salesmen().some(s=>PRIV.lc(s)===k)?k:'-';},
  lists(){return Owners.list(contactRows());},
  show(who){App.go('contacts');this.who=who;this.keep=null;App.render();scrollTo(0,0);},
  page(){setTimeout(()=>this.mount());const l=this.lists(), me=l.find(x=>x[0]===this.who);return head('Lists',TITLES.contacts+(me?' · '+me[1]:''),button('New',"masterEdit('customers')",'btn-primary','plus'))+Owners.pills('Contacts',l)+'<section class="card ls" id="ls" data-k="contacts"></section>';},
  mount(){const h=document.querySelector('#ls[data-k=contacts]');if(!h||h.dataset.on)return;h.dataset.on='1';const first=!this.keep, l=new ContactList(h,{keep:this.keep,who:this.who});this.keep=l.z;this.now=l;if(l.z.q){l.inp.value=l.z.q;l.inp.focus({preventScroll:true});l.suggest();}else if(first&&!matchMedia('(hover:none)').matches&&!document.querySelector('.modal-back'))l.inp.focus({preventScroll:true});},
  /* from the search on Home: the customers that miss something */
  missing(k){this.show('');this.keep={facets:[],filters:[k],groups:[],open:{},sort:'name',dir:1,page:1,view:'list'};App.render();},
  of(cust){const c=get(state,'customers',cust);App.go('contacts');this.keep={facets:c?[{k:'company',vals:[{v:c.name,exact:true}]}]:[],filters:[],groups:[],open:{},sort:'name',dir:1,page:1,view:'list'};const h=document.querySelector('#ls[data-k=contacts]');if(h){h.replaceWith(Object.assign(document.createElement('section'),{className:'card ls',id:'ls'}));const n=document.getElementById('ls');n.dataset.k='contacts';this.mount();}}
};
