/* Quotation List (Dec 2026): its own page in the left menu for the salesmen, the administrators and the owner, next to the
   Contact List (contacts.js). Every quotation, with who asked for it and where it stands.
   Every cell opens what it names: the person, the customer, the project, the quotation; a phone number calls, an email writes,
   a status or a salesman filters the list, a column title sorts it. Loaded before app.js; uses its helpers only when a screen is drawn. */
'use strict';
const Lists={
  quotations:{q:'',tab:'',who:'',cust:'',sort:'date',dir:-1,page:1}, SIZE:50,
  fresh(r){Object.assign(this[r],{q:'',tab:'',who:'',cust:'',page:1});},
  set(r,k,v){Object.assign(this[r],{[k]:v,page:1});this.draw(r);},
  find(r,el){Object.assign(this[r],{q:el.value,page:1});const b=$('#ls-body');if(b)b.innerHTML=this.table(r);},
  turn(r,d){this[r].page+=d;this.draw(r);$('#ls')?.scrollIntoView({block:'start'});},
  /* the owner: the quotations of one person */
  lists(){return Owners.list(this.rows());},
  show(who){App.go('quotations');this.quotations.who=who;App.render();scrollTo(0,0);},
  mine:k=>isOwner()?Contacts.whose(k):k||'-',
  by(r,k){const z=this[r];z.dir=z.sort===k?-z.dir:['date','total','quotes'].includes(k)?-1:1;z.sort=k;z.page=1;this.draw(r);},
  draw(r){const b=$('#ls');if(b&&b.dataset.k===r)b.innerHTML=this.inner(r);},
  /* from one list to the other, for one customer */
  of(r,cust){App.go(r);this[r].cust=cust;this.draw(r);},
  /* a cell that opens something else than its line */
  link:(text,act,cls='',tip='')=>`<a class="co-link ${cls}" href="#" role="button"${tip?` title="${esc(tip)}"`:''} onclick="event.preventDefault();event.stopPropagation();${act}">${text}</a>`,
  tel(p){if(!p)return '';const w=waNumber(p);
    return `<span class="zl-tel"><a class="co-link" href="tel:${esc(p.replace(/[^\d+]/g,''))}" title="Call" onclick="event.stopPropagation()">${esc(p)}</a>${w.length>=8?`<a class="zl-ic" href="https://wa.me/${esc(w)}" target="_blank" rel="noopener noreferrer" title="WhatsApp" aria-label="WhatsApp ${esc(p)}" onclick="event.stopPropagation()">${APP_ART.whatsapp||ic('send')}</a>`:''}</span>`;},
  who(r,k){if(isOwner()){const w=this.mine(k);return this.link(w==='-'?'Owner':esc(ownerLabel(k)),`Lists.show(${escapeArg(w)})`,'','Show only this person');}
    return k?this.link(crmWho(k),`Lists.set('${r}','who',${escapeArg(k)})`,'','Show only this salesperson'):this.link('Office',`Lists.set('${r}','who','-')`,'','Show only the office');},

  rows(){return this.quotes();},
  step:o=>o.status==='Cancelled'?'off':o.status!=='Draft'?'won':qStage(o)==='Sent'?'sent':'open',
  quotes(){
    return seen(state.sales).map(o=>{const c=get(state,'customers',o.customerId), s=get(state,'locations',o.siteId), p=c?crmPerson(c):{name:'',phone:''}, total=round2(salesTotal(o)+salesVat(o)), own=crmOwnerOf(o), h=o.status==='Draft'?Act.home('sales',o.id):null, by=ownerLabel(own)||o.salesperson||'Office';
      const who=o.contact||s?.contactName||p.name, site=s&&!s.masked&&s.name!==c?.name?s:null;
      return {o,c,site,who,total,owner:own,cust:o.customerId,from:this.step(o),h,open:`salesView(${escapeArg(o.id)})`,
        sort:{no:o.no,date:String(o.date||'')+o.no,company:c?.name||'\uffff',name:who||'\uffff',project:site?.name||'\uffff',owner:by,next:h?.r.next||'9999',total,status:['open','sent','won','off'].indexOf(this.step(o))},
        text:[o.no,o.reference,c?.name,who,site?.name,by,...o.lines.map(l=>labelOf(state,l.sku))].join(' ').toLowerCase()};});
  },
  TABS:{quotations:[['','All'],['open','To send'],['sent','Sent'],['won','Accepted'],['off','Cancelled']]},
  /* shown only when there is something in them, or when the Dashboard opens the list with one */
  MORE:[['late','Late'],['inv','To invoice'],['Request','Without prices']],
  hit:(x,t)=>['late','inv','Request'].includes(t)?salPick(x.o,t):x.from===t,
  tabs(r,all){const t=this[r].tab;return [...this.TABS[r],...this.MORE.filter(([k])=>k===t||k!=='Request'&&!(k==='inv'&&isSalesman())&&all.some(x=>this.hit(x,k)))];},
  cols(r){
    const L=this.link, dash='<span class="sub">—</span>', office=!isSalesman();
    return [
      ['no','Number',x=>`<b class="ls-n nw">${esc(x.o.no)}</b>${x.o.reference?`<div class="sub">${esc(x.o.reference)}</div>`:''}`],['date','Date',x=>`<span class="nw">${esc(fmtDate(x.o.date))}</span>`],
      ['company','Customer',x=>x.c?L(esc(x.c.name),`masterView('customers',${escapeArg(x.c.id)})`):dash],
      ['name','Contact',x=>x.who?L(esc(x.who),`Contacts.of(${escapeArg(x.cust)})`,'','Show the contacts of this customer'):dash],
      ['project','Project',x=>x.site?L(esc(x.site.name),`projectView(${escapeArg(x.site.id)})`):dash],
      ...(office&&!(isOwner()&&this[r].who)?[['owner','Salesperson',x=>this.who(r,x.owner)]]:[]),
      ['next','Activity',x=>x.h?`<span class="od-actc">${actButton('sales',x.o.id,x.h.r.next,x.h.r.nextWhat)}<span>${esc(x.h.r.next?fmtDate(x.h.r.next):'')}</span></span>`:dash],
      ['total','Total (AED)',x=>x.total?`<b>${fmt2(x.total)}</b>`:dash],
      ['status','Status',x=>L(saleChip(x.o),`Lists.set('quotations','tab','${x.from}')`,'ls-st','Show only this status')+(['Partially delivered','Delivered'].includes(x.o.status)?`<div class="sub">${salesProgress(x.o)}% delivered</div>`:'')]];
  },
  pick(r){
    const z=this[r], words=z.q.trim().toLowerCase().split(/\s+/).filter(Boolean), all=this.rows(r).filter(x=>(!z.who||this.mine(x.owner)===z.who)&&(!z.cust||x.cust===z.cust));
    const rows=all.filter(x=>(!z.tab||this.hit(x,z.tab))&&words.every(w=>x.text.includes(w)));
    rows.sort((a,b)=>{const x=a.sort[z.sort],y=b.sort[z.sort];return (typeof x==='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true,sensitivity:'base'}))*z.dir;});
    return {all,rows};
  },
  table(r){
    const z=this[r], {rows}=this.pick(r), cols=this.cols(r), pages=Math.max(1,Math.ceil(rows.length/this.SIZE));z.page=Math.min(Math.max(1,z.page),pages);
    if(!rows.length)return `<div class="ld-empty big">${z.q||z.tab||z.who||z.cust?'Nothing matches.':'No quotations yet. Click New quotation to make the first one.'}</div>`;
    const from=(z.page-1)*this.SIZE;
    return `<div class="zl-scroll"><table class="zl-table ls-table ls-${r}"><thead><tr>${cols.map(([k,l])=>`<th class="lc-${k}" aria-sort="${z.sort===k?z.dir>0?'ascending':'descending':'none'}"><button type="button" data-ok title="Sort by ${esc(l)}" onclick="Lists.by('${r}','${k}')">${esc(l)}${z.sort===k?z.dir>0?' ↑':' ↓':''}</button></th>`).join('')}</tr></thead><tbody>${rows.slice(from,from+this.SIZE).map(x=>
      `<tr tabindex="0" class="${x.from==='off'?'is-off':''}" onclick="${x.open}" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()">${cols.map(([k,l,f])=>{const h=f(x);return `<td class="lc-${k}${h==='<span class="sub">—</span>'?' ls-no':''}" data-l="${esc(l)}">${h}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>
      ${pages>1?`<div class="zl-foot"><span><b>${rows.length}</b> in the list</span><span class="zl-pg"><button type="button" data-ok class="btn btn-sm" aria-label="Previous page" ${z.page<2?'disabled':''} onclick="Lists.turn('${r}',-1)">‹</button>${from+1} – ${Math.min(rows.length,from+this.SIZE)}<button type="button" data-ok class="btn btn-sm" aria-label="Next page" ${z.page>=pages?'disabled':''} onclick="Lists.turn('${r}',1)">›</button></span></div>`:''}`;
  },
  inner(r){
    const z=this[r], {all}=this.pick(r), off=(k,t)=>`<button type="button" data-ok class="ls-f" aria-label="Remove the filter ${esc(t)}" onclick="Lists.set('${r}','${k}','')">${esc(t)} <span aria-hidden="true">×</span></button>`;
    return `<div class="zl-bar ls-bar"><div class="mv-tabs">${this.tabs(r,all).map(([k,l])=>`<button type="button" data-ok class="mv-tab${k==='late'?' mv-tab-bad':''}${z.tab===k?' on':''}" onclick="Lists.set('${r}','tab','${k}')">${l} <b>${k?all.filter(x=>this.hit(x,k)).length:all.length}</b></button>`).join('')}</div>
      ${z.cust?off('cust',get(state,'customers',z.cust)?.name||'Customer'):''}${z.who&&!isOwner()?off('who',z.who==='-'?'Office':ownerLabel(z.who)):''}
      <span class="zl-gap"></span><input class="inp zl-q" type="search" placeholder="${'Number, customer, project…'}" aria-label="Search the list" value="${esc(z.q)}" oninput="Lists.find('${r}',this)"></div><div id="ls-body">${this.table(r)}</div>`;
  },
  page(r){
    const l=this.lists(), me=l.find(x=>x[0]===this[r].who);
    return head('Lists',TITLES[r]+(me?' · '+me[1]:''),button('New quotation','salesEdit()','btn-primary','plus'))+Owners.pills('Lists',l)+Quo.bar()+`<section class="card ls" id="ls" data-k="${r}">${this.inner(r)}</section>`;
  }
};
