/* Quotation List (Dec 2026): its own page in the left menu for the salesmen, the administrators and the owner, next to the
   Contact List (contacts.js). Every quotation, with who asked for it and where it stands.
   Every cell opens what it names: the person, the customer, the project, the quotation; a phone number calls, an email writes,
   a status or a salesman filters the list, a column title sorts it. It looks like the Odoo list: the logo before the customer, coloured
   states, the planned activity in words, and a button that chooses the columns. Loaded before app.js; uses its helpers only when a screen is drawn. */
'use strict';
const Lists={
  quotations:{q:'',tab:'',who:'',cust:'',sort:'date',dir:-1,page:1}, SIZE:50,
  fresh(r){if(r==='quotations')crmStore.set('web-seen',now());Object.assign(this[r],{q:'',tab:'',who:'',cust:'',page:1});},
  set(r,k,v){Object.assign(this[r],{[k]:v,page:1});this.draw(r);},
  find(r,el){Object.assign(this[r],{q:el.value,page:1});const b=$('#ls-body'), g=$('#ls-pg');if(b)b.innerHTML=this.table(r);if(g)g.innerHTML=this.pager(r);},
  turn(r,d){this[r].page+=d;this.draw(r);$('#ls')?.scrollIntoView({block:'start'});},
  /* the owner: the quotations of one person */
  lists(){return Owners.list(this.rows());},
  show(who){App.go('quotations');this.quotations.who=who;App.render();scrollTo(0,0);},
  mine:k=>isOwner()?Contacts.whose(k):k||'-',
  by(r,k){const z=this[r];z.dir=z.sort===k?-z.dir:['date','due','total','quotes'].includes(k)?-1:1;z.sort=k;z.page=1;this.draw(r);},
  draw(r){const b=$('#ls');if(b&&b.dataset.k===r)b.innerHTML=this.inner(r);},
  /* from one list to the other, for one customer */
  of(r,cust){App.go(r);this[r].cust=cust;this.draw(r);},
  /* a cell that opens something else than its line */
  link:(text,act,cls='',tip='')=>`<a class="co-link ${cls}" href="#" role="button"${tip?` title="${esc(tip)}"`:''} onclick="event.preventDefault();event.stopPropagation();${act}">${text}</a>`,
  tel(p){if(!p)return '';const w=waNumber(p);
    return `<span class="zl-tel"><a class="co-link" href="tel:${esc(p.replace(/[^\d+]/g,''))}" title="Call" onclick="event.stopPropagation()">${esc(p)}</a>${w.length>=8?`<a class="zl-ic" href="https://wa.me/${esc(w)}" target="_blank" rel="noopener noreferrer" title="WhatsApp" aria-label="WhatsApp ${esc(p)}" onclick="event.stopPropagation()">${APP_ART.whatsapp||ic('send')}</a>`:''}</span>`;},
  who(r,k){const face=n=>`<span class="fc-l">${faceTile(n,'','is-man')}${esc(n)}</span>`;if(isOwner()){const w=this.mine(k);return this.link(face(w==='-'?'Owner':ownerLabel(k)),`Lists.show(${escapeArg(w)})`,'','Show only this person');}
    return k?this.link(face(ownerLabel(k)),`Lists.set('${r}','who',${escapeArg(k)})`,'','Show only this salesperson'):this.link(face('Office'),`Lists.set('${r}','who','-')`,'','Show only the office');},

  rows(){return this.quotes();},
  step:o=>o.status==='Cancelled'?'off':o.status!=='Draft'?'won':qStage(o)==='Sent'?'sent':'open',
  quotes(){
    return seen(state.sales).map(o=>{const c=get(state,'partners',o.partnerId), s=get(state,'locations',o.siteId), p=c?crmPerson(c):{name:'',phone:''}, total=round2(salesTotal(o)+salesVat(o)), own=crmOwnerOf(o), h=o.status==='Draft'?Act.home('sales',o.id):null, by=ownerLabel(own)||o.salesperson||'Office';
      const who=saleContact(o)?.name||siteName(s)||p.name, site=s&&!s.masked&&s.name!==c?.name?s:null;
      return {o,c,site,who,total,owner:own,cust:o.partnerId,from:this.step(o),h,open:`salesView(${escapeArg(o.id)})`,inv:salesInvoiceStatus(o),
        sort:{due:String(o.due||'9999'),ref:o.reference||'\uffff',inv:['To invoice','','Fully invoiced'].indexOf(salesInvoiceStatus(o)),no:o.no,date:String(o.date||'')+o.no,company:c?.name||'\uffff',name:who||'\uffff',project:site?.name||'\uffff',owner:by,next:h?.r.next||'9999',total,status:['open','sent','won','off'].indexOf(this.step(o))},
        text:[o.no,o.reference,c?.name,who,site?.name,by,...o.lines.map(l=>labelOf(state,l.sku))].join(' ').toLowerCase()};});
  },
  TABS:{quotations:[['','All'],['open','To send'],['sent','Sent'],['won','Accepted'],['off','Cancelled']]},
  /* shown only when there is something in them, or when the Dashboard opens the list with one */
  MORE:[['late','Late'],['inv','To invoice'],['Request','Without prices']],
  hit:(x,t)=>['late','inv','Request'].includes(t)?salPick(x.o,t):x.from===t,
  tabs(r,all){const t=this[r].tab;return [...this.TABS[r],...this.MORE.filter(([k])=>k===t||k!=='Request'&&!(k==='inv'&&isSalesman())&&all.some(x=>this.hit(x,k)))];},
  /* the day it was written, with the hour when we know it */
  when(o){const d=dayShort(o.date), t=o.at?new Date(o.at):null;if(!t||isNaN(t)||!String(o.at).includes('T')||new Date(t-t.getTimezoneOffset()*6e4).toISOString().slice(0,10)!==String(o.date||'').slice(0,10))return d||'—';return d+', '+t.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});},
  INV:{'To invoice':'To Invoice','Fully invoiced':'Fully Invoiced','':'Nothing to Invoice'},
  SHOWN:['no','date','company','owner','total','status','inv','next'], WIDE:['due','project'],
  shown(){try{const l=JSON.parse(crmStore.get('quote-cols','null'));if(Array.isArray(l)&&l.length)return l;}catch{}return innerWidth>=1650?[...this.SHOWN,...this.WIDE]:this.SHOWN;},
  cols(r){const on=this.shown();return this.allCols(r).filter(([k])=>k==='no'||on.includes(k));},
  columns(b){
    const was=$('#ls-cols');if(was)return was.remove();const m=document.createElement('div'), on=this.shown();m.id='ls-cols';m.className='oc-cols';
    m.innerHTML=this.allCols('quotations').slice(1).map(([k,l])=>`<label><input type="checkbox" value="${k}"${on.includes(k)?' checked':''}> ${l}</label>`).join('');
    m.onchange=()=>{crmStore.set('quote-cols',JSON.stringify(['no',...[...m.querySelectorAll(':checked')].map(x=>x.value)]));$('#ls-body').innerHTML=this.table('quotations');};
    const h=$('#ls');h.append(m);const q=b.getBoundingClientRect(), p=h.getBoundingClientRect();m.style.top=(q.bottom-p.top+4)+'px';m.style.right=Math.max(6,p.right-q.right)+'px';
    const away=e=>{if(m.isConnected&&e.target.closest('#ls-cols,.ls-cb'))return;m.remove();document.removeEventListener('mousedown',away,true);};document.addEventListener('mousedown',away,true);},
  allCols(r){
    const L=this.link, dash='<span class="sub">—</span>', office=!isSalesman();
    return [
      ['no','Number',x=>`<b class="ls-n nw">${esc(x.o.no)}</b>`],['date','Order Date',x=>`<span class="nw">${esc(this.when(x.o))}</span>`],['due','Promised Delivery',x=>x.o.due?`<span class="nw">${esc(dayShort(x.o.due))}</span>`:dash],
      ['company','Customer',x=>x.c?L(`<span class="fc-l">${faceTile(x.c.name,x.c.image)}<span class="ls-cut">${esc(x.c.name)}</span></span>`,`masterView('customers',${escapeArg(x.c.id)})`):dash],
      ['name','Contact',x=>x.who?L(esc(x.who),`Contacts.of(${escapeArg(x.cust)})`,'','Show the contacts of this customer'):dash],
      ['project','Project',x=>x.site?L(`<span class="ls-cut">${esc(x.site.name)}</span>`,`projectView(${escapeArg(x.site.id)})`):dash],
      ...(office&&!(isOwner()&&this[r].who)?[['owner','Salesperson',x=>this.who(r,x.owner)]]:[]),
      ['ref','Customer PO',x=>x.o.reference?esc(x.o.reference):dash],
      ['total','Total',x=>x.total?`<b class="nw${x.inv==='To invoice'?' ls-due':''}">${fmt2(x.total)} AED</b>`:dash],
      ['status','Status',x=>L(saleChip(x.o).replace('<span ',x.o.status==='Partially delivered'?`<span title="${salesProgress(x.o)}% delivered" `:'<span '),`Lists.set('quotations','tab','${x.from}')`,'ls-st',x.o.status==='Partially delivered'?'':'Show only this status')],
      ['inv','Invoice Status',x=>`<span class="od-st ${x.inv==='To invoice'?'is-inv':x.inv?'is-order':'is-nil'}">${this.INV[x.inv]}</span>`],
      ['next','Activities',x=>x.h?actLine('sales',x.o.id,x.h.r.next,x.h.r.nextWhat):'']];
  },
  pick(r){
    const z=this[r], words=z.q.trim().toLowerCase().split(/\s+/).filter(Boolean), all=this.rows(r).filter(x=>(!z.who||this.mine(x.owner)===z.who)&&(!z.cust||x.cust===z.cust));
    const some=all.filter(x=>!z.tab||this.hit(x,z.tab));let rows=some.filter(x=>words.every(w=>x.text.includes(w)));if(!rows.length&&searchKey(z.q))rows=some.filter(x=>contactNear(x.text,z.q));   // a typing mistake
    rows.sort((a,b)=>{const x=a.sort[z.sort],y=b.sort[z.sort];return (typeof x==='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true,sensitivity:'base'}))*z.dir;});
    return {all,rows};
  },
  table(r){
    const z=this[r], {rows}=this.pick(r), cols=this.cols(r), pages=Math.max(1,Math.ceil(rows.length/this.SIZE));z.page=Math.min(Math.max(1,z.page),pages);
    if(!rows.length)return `<div class="ld-empty big">${z.q||z.tab||z.who||z.cust?'Nothing matches.':'No quotations yet. Click New quotation to make the first one.'}</div>`;
    const from=(z.page-1)*this.SIZE;
    return `<div class="zl-scroll"><table class="zl-table ls-table ls-${r}"><thead><tr>${cols.map(([k,l])=>`<th class="lc-${k}" aria-sort="${z.sort===k?z.dir>0?'ascending':'descending':'none'}"><button type="button" data-ok title="Sort by ${esc(l)}" onclick="Lists.by('${r}','${k}')">${esc(l)}${z.sort===k?z.dir>0?' ↑':' ↓':''}</button></th>`).join('')}<th class="lc-cb"><button type="button" data-ok class="oc-cb ls-cb" aria-label="Choose the columns" title="Choose the columns" onclick="Lists.columns(this)">${CF_IC.cols}</button></th></tr></thead><tbody>${rows.slice(from,from+this.SIZE).map(x=>
      `<tr tabindex="0" class="${x.from==='off'?'is-off':''}" onclick="${x.open}" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()">${cols.map(([k,l,f])=>{const h=f(x);return `<td class="lc-${k}${h==='<span class="sub">—</span>'?' ls-no':''}" data-l="${esc(l)}">${h}</td>`;}).join('')}<td class="lc-cb ls-no"></td></tr>`).join('')}</tbody></table></div>`;
  },
  pager(r){const z=this[r], n=this.pick(r).rows.length, pages=Math.max(1,Math.ceil(n/this.SIZE)), from=(Math.min(Math.max(1,z.page),pages)-1)*this.SIZE;
    return !n?'':`<b>${from+1}-${Math.min(n,from+this.SIZE)}</b> / ${n}<button type="button" data-ok aria-label="Previous page"${z.page<2?' disabled':''} onclick="Lists.turn('${r}',-1)">‹</button><button type="button" data-ok aria-label="Next page"${z.page>=pages?' disabled':''} onclick="Lists.turn('${r}',1)">›</button>`;},
  inner(r){
    const z=this[r], {all}=this.pick(r), off=(k,t)=>`<button type="button" data-ok class="ls-f" aria-label="Remove the filter ${esc(t)}" onclick="Lists.set('${r}','${k}','')">${esc(t)} <span aria-hidden="true">×</span></button>`;
    return `<div class="zl-bar ls-bar"><div class="mv-tabs">${this.tabs(r,all).map(([k,l])=>`<button type="button" data-ok class="mv-tab${k==='late'?' mv-tab-bad':''}${z.tab===k?' on':''}" onclick="Lists.set('${r}','tab','${k}')">${l} <b>${k?all.filter(x=>this.hit(x,k)).length:all.length}</b></button>`).join('')}</div>
      ${z.cust?off('cust',get(state,'partners',z.cust)?.name||'Customer'):''}${z.who&&!isOwner()?off('who',z.who==='-'?'Office':ownerLabel(z.who)):''}
      <span class="zl-gap"></span><label class="od-find ls-q">${ic('search')}<input class="inp" type="search" placeholder="Number, customer, project…" aria-label="Search the list" value="${esc(z.q)}" oninput="Lists.find('${r}',this)"></label><span class="oc-pg" id="ls-pg">${this.pager(r)}</span></div><div id="ls-body">${this.table(r)}</div>`;
  },
  page(r){
    const l=this.lists(), me=l.find(x=>x[0]===this[r].who);
    return head('Lists',TITLES[r]+(me?' · '+me[1]:''),button('New quotation','salesEdit()','btn-primary','plus'))+Owners.pills('Lists',l)+Quo.bar()+`<section class="card ls" id="ls" data-k="${r}">${this.inner(r)}</section>`;
  }
};
