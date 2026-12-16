/* Contact List and Quotation List (Dec 2026): two separate pages in the left menu for the salesmen, the administrators and the owner.
   Contact List: every person we know, from the customers, their projects and the open opportunities, one line each.
   Quotation List: every quotation, with who asked for it and where it stands.
   Every cell opens what it names: the person, the customer, the project, the quotation; a phone number calls, an email writes,
   a status or a salesman filters the list, a column title sorts it. Loaded before app.js; uses its helpers only when a screen is drawn. */
'use strict';
const Lists={
  contacts:{q:'',tab:'',who:'',cust:'',sort:'name',dir:1,page:1}, quotations:{q:'',tab:'',who:'',cust:'',sort:'date',dir:-1,page:1}, SIZE:50,
  fresh(r){Object.assign(this[r],{q:'',tab:'',who:'',cust:'',page:1});},
  set(r,k,v){Object.assign(this[r],{[k]:v,page:1});this.draw(r);},
  find(r,el){Object.assign(this[r],{q:el.value,page:1});const b=$('#ls-body');if(b)b.innerHTML=this.table(r);},
  turn(r,d){this[r].page+=d;this.draw(r);$('#ls')?.scrollIntoView({block:'start'});},
  by(r,k){const z=this[r];z.dir=z.sort===k?-z.dir:['date','total','quotes'].includes(k)?-1:1;z.sort=k;z.page=1;this.draw(r);},
  draw(r){const b=$('#ls');if(b&&b.dataset.k===r)b.innerHTML=this.inner(r);},
  /* from one list to the other, for one customer */
  of(r,cust){App.go(r);this[r].cust=cust;this.draw(r);},
  /* a cell that opens something else than its line */
  link:(text,act,cls='',tip='')=>`<a class="co-link ${cls}" href="#" role="button"${tip?` title="${esc(tip)}"`:''} onclick="event.preventDefault();event.stopPropagation();${act}">${text}</a>`,
  tel(p){if(!p)return '';const w=waNumber(p);
    return `<span class="zl-tel"><a class="co-link" href="tel:${esc(p.replace(/[^\d+]/g,''))}" title="Call" onclick="event.stopPropagation()">${esc(p)}</a>${w.length>=8?`<a class="zl-ic" href="https://wa.me/${esc(w)}" target="_blank" rel="noopener noreferrer" title="WhatsApp" aria-label="WhatsApp ${esc(p)}" onclick="event.stopPropagation()">${APP_ART.whatsapp||ic('send')}</a>`:''}</span>`;},
  who(r,k){return k?this.link(crmWho(k),`Lists.set('${r}','who',${escapeArg(k)})`,'','Show only this salesperson'):this.link('Office',`Lists.set('${r}','who','-')`,'','Show only the office');},

  rows(r){return r==='contacts'?this.people():this.quotes();},
  people(){
    const out=[], quotes=new Map();for(const o of seen(state.sales))quotes.set(o.customerId,(quotes.get(o.customerId)||0)+1);
    const same=x=>String(x||'').trim().toLowerCase(), had=new Set();
    const put=(id,x)=>{const n=same(x.name), p=waNumber(x.phone);if(n&&had.has(id+'|'+n+'|')&&(!p||had.has(id+'|'+n+'|'+p)))return;had.add(id+'|'+n+'|');if(p)had.add(id+'|'+n+'|'+p);out.push(x);};
    const custs=new Map(seen(state.customers).filter(c=>c.active!==false).map(c=>[c.id,c]));
    for(const c of custs.values()){
      const base={from:'Customer',cust:c.id,company:c.name,open:`masterView('customers',${escapeArg(c.id)})`,owner:PRIV.lc(c.owner),quotes:quotes.get(c.id)||0}, list=contactPeople(c);
      if(list.length)list.forEach((p,i)=>put(c.id,{...base,name:p.name,job:p.job||'',phone:p.phone||(i?'':c.phone)||'',email:p.email||(i?'':c.email)||''}));
      else put(c.id,{...base,name:'',job:'',phone:c.phone||'',email:c.email||''});
    }
    for(const l of state.locations){const c=l.ownerType==='customers'&&!l.masked&&l.active!==false&&custs.get(l.ownerId);if(!c||!(l.contactName||l.contactPhone))continue;
      put(c.id,{from:'Project',cust:c.id,company:c.name,open:`masterView('customers',${escapeArg(c.id)})`,owner:PRIV.lc(c.owner),quotes:quotes.get(c.id)||0,name:l.contactName||'',job:'',phone:l.contactPhone||'',email:'',project:l.name,site:l.id});}
    for(const l of seen(state.leads)){if(!leadOpen(l)||custs.has(l.customerId))continue;
      out.push({from:'Opportunity',cust:'',company:l.company||'',open:`leadView(${escapeArg(l.id)})`,owner:PRIV.lc(l.owner),quotes:0,name:l.contact||'',job:'',phone:l.phone||'',email:l.email||'',lead:l.id});}
    return out.map(x=>({...x,sort:{name:x.name||'\uffff'+x.company,job:x.job||'\uffff',company:x.company,phone:x.phone||'\uffff',email:x.email||'\uffff',from:x.from+(x.project||''),quotes:x.quotes,owner:ownerLabel(x.owner)},text:[x.name,x.job,x.company,x.phone,x.phone.replace(/\D/g,''),x.email,x.project,ownerLabel(x.owner)].join(' ').toLowerCase()}));
  },
  step:o=>o.status==='Cancelled'?'off':o.status!=='Draft'?'won':qStage(o)==='Sent'?'sent':'open',
  quotes(){
    return seen(state.sales).map(o=>{const c=get(state,'customers',o.customerId), s=get(state,'locations',o.siteId), p=c?crmPerson(c):{name:'',phone:''}, total=round2(salesTotal(o)+salesVat(o)), own=crmOwnerOf(o), h=o.status==='Draft'?Act.home('sales',o.id):null, by=ownerLabel(own)||o.salesperson||'Office';
      const who=s?.contactName||p.name, site=s&&!s.masked&&s.name!==c?.name?s:null;
      return {o,c,site,who,total,owner:own,cust:o.customerId,from:this.step(o),h,open:`salesView(${escapeArg(o.id)})`,
        sort:{no:o.no,date:String(o.date||'')+o.no,company:c?.name||'\uffff',name:who||'\uffff',project:site?.name||'\uffff',owner:by,next:h?.r.next||'9999',total,status:['open','sent','won','off'].indexOf(this.step(o))},
        text:[o.no,o.reference,c?.name,who,site?.name,by,...o.lines.map(l=>labelOf(state,l.sku))].join(' ').toLowerCase()};});
  },
  TABS:{contacts:[['','All'],['Customer','Customers'],['Project','Projects'],['Opportunity','Opportunities']],
    quotations:[['','All'],['open','To send'],['sent','Sent'],['won','Accepted'],['off','Cancelled']]},
  cols(r){
    const L=this.link, dash='<span class="sub">—</span>', office=!isSalesman();
    if(r==='contacts')return [
      ['name','Name',x=>`<b class="ls-n">${x.name?esc(x.name):esc(x.company||'No name')}</b>`],['job','Job position',x=>esc(x.job)||dash],
      ['company','Customer',x=>x.company?L(esc(x.company),x.open):dash],['phone','Phone',x=>this.tel(x.phone)||dash],
      ['email','Email',x=>!x.email?dash:x.cust&&crmPerson(get(state,'customers',x.cust)).email===x.email?L(esc(x.email),`crmMail('customers',${escapeArg(x.cust)})`,'','Write an email'):x.lead?L(esc(x.email),`crmMail('leads',${escapeArg(x.lead)})`,'','Write an email'):`<a class="co-link" href="mailto:${esc(x.email)}" title="Write an email" onclick="event.stopPropagation()">${esc(x.email)}</a>`],
      ['from','Found in',x=>x.site?L('Project: '+esc(x.project),`projectView(${escapeArg(x.site)})`):L(x.from,x.open)],
      ['quotes','Quotations',x=>x.quotes?L(String(x.quotes),`Lists.of('quotations',${escapeArg(x.cust)})`,'','Show the quotations'):dash],
      ...(office?[['owner','Salesperson',x=>this.who(r,x.owner)]]:[])];
    return [
      ['no','Number',x=>`<b class="ls-n nw">${esc(x.o.no)}</b>${x.o.reference?`<div class="sub">${esc(x.o.reference)}</div>`:''}`],['date','Date',x=>`<span class="nw">${esc(fmtDate(x.o.date))}</span>`],
      ['company','Customer',x=>x.c?L(esc(x.c.name),`masterView('customers',${escapeArg(x.c.id)})`):dash],
      ['name','Contact',x=>x.who?L(esc(x.who),`Lists.of('contacts',${escapeArg(x.cust)})`,'','Show the contacts of this customer'):dash],
      ['project','Project',x=>x.site?L(esc(x.site.name),`projectView(${escapeArg(x.site.id)})`):dash],
      ...(office?[['owner','Salesperson',x=>this.who(r,x.owner)]]:[]),
      ['next','Activity',x=>x.h?`<span class="od-actc">${actButton('sales',x.o.id,x.h.r.next,x.h.r.nextWhat)}<span>${esc(x.h.r.next?fmtDate(x.h.r.next):'')}</span></span>`:dash],
      ['total','Total (AED)',x=>x.total?`<b>${fmt2(x.total)}</b>`:dash],
      ['status','Status',x=>L(saleChip(x.o),`Lists.set('quotations','tab','${x.from}')`,'ls-st','Show only this status')]];
  },
  pick(r){
    const z=this[r], words=z.q.trim().toLowerCase().split(/\s+/).filter(Boolean), all=this.rows(r).filter(x=>(!z.who||(x.owner||'-')===z.who)&&(!z.cust||x.cust===z.cust));
    const rows=all.filter(x=>(!z.tab||x.from===z.tab)&&words.every(w=>x.text.includes(w)));
    rows.sort((a,b)=>{const x=a.sort[z.sort],y=b.sort[z.sort];return (typeof x==='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true,sensitivity:'base'}))*z.dir;});
    return {all,rows};
  },
  table(r){
    const z=this[r], {rows}=this.pick(r), cols=this.cols(r), pages=Math.max(1,Math.ceil(rows.length/this.SIZE));z.page=Math.min(Math.max(1,z.page),pages);
    if(!rows.length)return `<div class="ld-empty big">${z.q||z.tab||z.who||z.cust?'Nothing matches.':r==='contacts'?'No contacts yet. Click New to add a customer with its contacts.':'No quotations yet. Click New to make the first one.'}</div>`;
    const from=(z.page-1)*this.SIZE;
    return `<div class="zl-scroll"><table class="zl-table ls-table ls-${r}"><thead><tr>${cols.map(([k,l])=>`<th class="lc-${k}" aria-sort="${z.sort===k?z.dir>0?'ascending':'descending':'none'}"><button type="button" data-ok title="Sort by ${esc(l)}" onclick="Lists.by('${r}','${k}')">${esc(l)}${z.sort===k?z.dir>0?' ↑':' ↓':''}</button></th>`).join('')}</tr></thead><tbody>${rows.slice(from,from+this.SIZE).map(x=>
      `<tr tabindex="0" class="${x.from==='off'?'is-off':''}" onclick="${x.open}" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()">${cols.map(([k,l,f])=>{const h=f(x);return `<td class="lc-${k}${h==='<span class="sub">—</span>'?' ls-no':''}" data-l="${esc(l)}">${h}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>
      ${pages>1?`<div class="zl-foot"><span><b>${rows.length}</b> in the list</span><span class="zl-pg"><button type="button" data-ok class="btn btn-sm" aria-label="Previous page" ${z.page<2?'disabled':''} onclick="Lists.turn('${r}',-1)">‹</button>${from+1} – ${Math.min(rows.length,from+this.SIZE)}<button type="button" data-ok class="btn btn-sm" aria-label="Next page" ${z.page>=pages?'disabled':''} onclick="Lists.turn('${r}',1)">›</button></span></div>`:''}`;
  },
  inner(r){
    const z=this[r], {all}=this.pick(r), off=(k,t)=>`<button type="button" data-ok class="ls-f" aria-label="Remove the filter ${esc(t)}" onclick="Lists.set('${r}','${k}','')">${esc(t)} <span aria-hidden="true">×</span></button>`;
    return `<div class="zl-bar ls-bar"><div class="mv-tabs">${this.TABS[r].map(([k,l])=>`<button type="button" data-ok class="mv-tab${z.tab===k?' on':''}" onclick="Lists.set('${r}','tab','${k}')">${l} <b>${k?all.filter(x=>x.from===k).length:all.length}</b></button>`).join('')}</div>
      ${z.cust?off('cust',get(state,'customers',z.cust)?.name||'Customer'):''}${z.who?off('who',z.who==='-'?'Office':ownerLabel(z.who)):''}
      <span class="zl-gap"></span><input class="inp zl-q" type="search" placeholder="${r==='contacts'?'Name, company, phone…':'Number, customer, project…'}" aria-label="Search the list" value="${esc(z.q)}" oninput="Lists.find('${r}',this)"></div><div id="ls-body">${this.table(r)}</div>`;
  },
  page(r){
    return head('Lists',TITLES[r],button('New',r==='contacts'?"masterEdit('customers')":'salesEdit()','btn-primary','plus'))+`<section class="card ls" id="ls" data-k="${r}">${this.inner(r)}</section>`;
  }
};
