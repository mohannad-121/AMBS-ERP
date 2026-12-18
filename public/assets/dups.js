/* Duplicates (Dec 2026): the copies that are already in AMBS. One card for every company or item that is there more than once;
   "Merge into one" moves everything to the one that stays (join() in privacy.js, on the server), the x says "this one is different".
   The same rules find a copy while an Excel file is read (import.js) and while a customer is typed (places.js). Administrators only. */
'use strict';
const Dup={
  tab:'customers',keep:{},memo:null,busy:'',
  KINDS:{customers:['Customers','customer'],suppliers:['Vendors','vendor'],items:['Items','item']},
  size:r=>impLow(r.dimensions).replace(/(\d) mm\b/g,'$1').replace(/ /g,''),
  /* all groups of copies: [{table, rows, why, sure}] ; sure = exactly the same name or TRN */
  groups(){
    if(this.memo?.of===state)return this.memo.out;
    const out={customers:[],suppliers:[],items:[]}, skip=new Set(state.settings.notSame||[]);
    const gather=(table,rows,links)=>{   // links: [a, b, why, sure]
      const up=new Map(rows.map(r=>[r.id,r.id])), top=i=>{while(up.get(i)!==i)i=up.get(i);return i;}, why=new Map(), soft=new Set();
      const seen=new Set();for(const [a,b,w,sure] of links){const k=PRIV.pairKey(a.id,b.id);if(a===b||skip.has(k))continue;if(!seen.has(k)){seen.add(k);const x=top(a.id), y=top(b.id);if(x!==y)up.set(x,y);}
        for(const r of [a,b]){if(!why.has(r.id))why.set(r.id,new Set());why.get(r.id).add(w);}if(sure)soft.add(k);}
      const by=new Map();for(const r of rows)if(why.has(r.id)){const t=top(r.id);by.has(t)?by.get(t).push(r):by.set(t,[r]);}
      return [...by.values()].map(g=>({table,rows:g,why:[...new Set(g.flatMap(r=>[...why.get(r.id)]))],sure:g.every((r,i)=>g.every((q,j)=>j<=i||soft.has(PRIV.pairKey(r.id,q.id))))}));};
    for(const T of ['customers','suppliers']){
      const rows=rowsOf(state,T).filter(r=>r.active!==false&&!r.masked&&r.name), links=[], maps={}, same=(m,k,r,w,sure)=>{if(!k)return;const M=maps[m]||=new Map();for(const q of M.get(k)||[])links.push([q,r,w,sure]);M.has(k)?M.get(k).push(r):M.set(k,[r]);}, book=PRIV.nameBook();
      for(const r of rows){const trn=String(r.trn||'').replace(/\D/g,''), tel=PRIV.digits(r.phone);
        same('name',PRIV.firm(r.name),r,'the same name',true);if(trn.length===15)same('trn',trn,r,'the same TRN',true);if(tel.length>6)same('phone',tel,r,'the same phone',false);same('email',PRIV.lc(r.email),r,'the same email',false);
        for(const q of book.find(r.name))if(PRIV.firm(q.name)!==PRIV.firm(r.name))links.push([q,r,'nearly the same name',false]);book.add(r.name,r);}
      out[T]=gather(T,rows,links);
    }
    for(const T of ['materials','parts']){
      const rows=rowsOf(state,T).filter(r=>r.active!==false&&r.name), by=new Map(), links=[];
      for(const r of rows){const k=impLow(r.name);for(const q of by.get(k)||[]){const a=this.size(q), b=this.size(r);if(!a||!b||a===b)links.push([q,r,a===b?'the same name'+(a?' and dimensions':''):'the same name',a===b]);}by.has(k)?by.get(k).push(r):by.set(k,[r]);}
      out.items.push(...gather(T,rows,links));
    }
    for(const k in out)out[k].sort((a,b)=>b.sure-a.sure||a.rows[0].name.localeCompare(b.rows[0].name));
    this.memo={of:state,out};return out;
  },
  count(){const g=this.groups();return g.customers.length+g.suppliers.length+g.items.length;},
  /* what hangs on a record, and which one is the best to keep: the one with the most behind it */
  uses(T,r){
    if(T==='customers')return [[state.sales.filter(o=>o.partnerId===r.id).length,'quotation or order','quotations and orders'],[state.locations.filter(l=>l.partnerId===r.id&&l.project&&l.active!==false).length,'project'],[(state.visits||[]).filter(v=>v.partnerId===r.id).length,'visit'],[contactPeople(r).length,'contact']];
    if(T==='suppliers')return [[state.purchases.filter(p=>p.partnerId===r.id).length,'purchase'],[(r.supplies||[]).length,'item'],[contactPeople(r).length,'contact']];
    return [[this.moves().get(r.id)||0,'stock movement'],[state.recipes.filter(x=>x.lines.some(l=>[l.sku,l.variantId,l.partId].includes(r.id))).length,'bill of materials','bills of materials'],[state.purchases.filter(p=>p.lines.some(l=>l.sku===r.id)).length,'purchase']];
  },
  moves(){if(this.mv?.of!==state.events){const n=new Map();for(const e of state.events)for(const l of e.lines)n.set(l.sku,(n.get(l.sku)||0)+1);this.mv={of:state.events,n};}return this.mv.n;},
  best(g){const k=g.rows.map(r=>r.id).sort().join(), said=this.keep[k];if(g.rows.some(r=>r.id===said))return said;
    const score=r=>this.uses(g.table,r).reduce((n,[c],i)=>n+c*(i?1:100),0)+['phone','email','trn','address','cost','dimensions'].filter(x=>r[x]).length/10;
    return [...g.rows].sort((a,b)=>score(b)-score(a)||String(a.addedAt||a.at||'').localeCompare(String(b.addedAt||b.at||'')))[0].id;},
  page(){
    if(!isAdmin())return '';
    const all=this.groups(), list=all[this.tab], one=this.KINDS[this.tab][1], sure=list.filter(g=>g.sure), SHOW=60;
    return head('System',TITLES.dups)+`<div class="mv-tabs dp-tabs">${Object.entries(this.KINDS).map(([k,[l]])=>`<button type="button" data-ok class="mv-tab${this.tab===k?' on':''}" aria-pressed="${this.tab===k}" onclick="Dup.tab='${k}';App.render()">${l}${all[k].length?` <b class="dp-n">${all[k].length}</b>`:''}</button>`).join('')}</div>`+
      (list.length?`<div class="dp-top"><p>${stN(list.length,one)} ${list.length===1?'is':'are'} in AMBS more than once. Choose which one stays, then merge: everything of the others goes to it.</p>${sure.length>1?button('Merge all '+sure.length+' with the same name','Dup.mergeAll()','btn-primary','ok'):''}</div>
      <div class="dp-list">${list.slice(0,SHOW).map((g,i)=>this.card(g,i)).join('')}</div>${list.length>SHOW?`<p class="sub">The first ${SHOW} of ${nfmt(list.length,0)}. The next ones show when these are done.</p>`:''}`:
      `<section class="card is-fit"><div class="ow-ok">✅ No copies. Every ${one} is in AMBS once.</div></section>`);
  },
  card(g,i){
    const keep=this.best(g);
    return `<section class="card dp-card"><div class="card-head"><div class="card-title">${esc(g.why.join(', ').replace(/^./,c=>c.toUpperCase()))}</div></div>
      <div class="dp-rows" role="radiogroup" aria-label="Which one stays">${g.rows.map(r=>{const uses=this.uses(g.table,r).filter(x=>x[0]).map(([n,a,b])=>stN(n,a,b||a+'s')), goods=this.tab==='items';
        const info=goods?[r.code,r.dimensions,r.unit]:[r.phone,r.email,r.trn&&'TRN '+r.trn,g.table==='customers'&&(ownerLabel(r.owner)||'Office')];
        return `<div class="dp-row${r.id===keep?' on':''}"><label><input type="radio" name="dp${i}" ${r.id===keep?'checked':''} onchange="Dup.stay(${i},${escapeArg(r.id)})"><span><b>${esc(r.name)}${r.id===keep?' <i class="dp-k">Stays</i>':''}</b><small>${esc(info.filter(Boolean).join(' · '))}</small><small>${esc(uses.join(' · ')||'Nothing on it yet')}</small></span></label>
          <button type="button" class="link-btn" onclick="masterView('${g.table}',${escapeArg(r.id)})">Open</button><button type="button" class="link-btn" title="This one is different: do not show it here again" onclick="Dup.differs(${i},${escapeArg(r.id)})">Different</button></div>`;}).join('')}</div>
      <div class="dp-go">${button('Merge into one',`Dup.merge(${i})`,'btn-primary','ok')}</div></section>`;
  },
  stay(i,id){const g=this.groups()[this.tab][i];this.keep[g.rows.map(r=>r.id).sort().join()]=id;Imp.draw();},
  async differs(i,id){const g=this.groups()[this.tab][i];await crmDo({op:'notSame',pairs:g.rows.filter(r=>r.id!==id).map(r=>[r.id,id])},'It is not shown as a copy again.');},
  merge(i){this.ask([this.groups()[this.tab][i]]);},
  mergeAll(){this.ask(this.groups()[this.tab].filter(g=>g.sure));},
  ask(list){
    const one=list.length===1?get(state,list[0].table,this.best(list[0])):null, n=list.reduce((t,g)=>t+g.rows.length-1,0);
    confirmModal({title:one?'Merge into '+one.name+'?':'Merge '+list.length+' at once?',message:(one?'Everything of the other '+(n===1?'one':n)+' goes to it':stN(n,'copy','copies')+' '+(n===1?'goes':'go')+' into the one marked “Stays”')+(this.tab==='items'?'. ':': contacts, projects, quotations and notes. ')+(CLOUD.demo?'':'AMBS saves a copy of everything first, so it can be undone.'),
      confirmText:'Merge',onConfirm:()=>this.run(list)});
  },
  async run(list){
    const jobs={};for(const g of list){const keep=this.best(g);(jobs[g.table]||=[]).push({keep,drop:g.rows.filter(r=>r.id!==keep).map(r=>r.id)});}
    if(!CLOUD.demo)try{await CLOUD.raw('POST',{op:'now'},'/backups');Backups.at=0;}catch{return toast('The safety copy could not be saved, so nothing was merged. Try again in a minute.','bad');}
    for(const [table,groups] of Object.entries(jobs))for(let i=0;i<groups.length;i+=200)if(!await crmDo({op:'merge',table,groups:groups.slice(i,i+200)},list.length===1?'Merged into one.':'Merged.'))return;
  },
  /* an item typed by hand that is already there */
  item(form,type,data,old){
    if(old&&impLow(old.name)===impLow(data.name)&&this.size(old)===this.size(data))return;
    const hit=rowsOf(state,type).find(r=>r.id!==data.id&&r.active!==false&&impLow(r.name)===impLow(data.name)&&(!this.size(r)||!this.size(data)||this.size(r)===this.size(data)));if(!hit)return;
    const k=data.name+'|'+this.size(data);if(form._dup===k)return;form._dup=k;
    need(false,'An item with this name is already in AMBS: '+hit.name+' ('+hit.code+'). If this is really a different one, press Save again.');
  }
};
