/* External search opens permitted pages and menus with one Enter or click.
   Record search and filter chips stay inside each page. The optional full-search mode
   retains the existing record/action search for callers that explicitly request it. */

/* pages: other words people use for them */
const FIND_PAGES={counts:'stock count counts counting cycle count physical inventory shelf difference recount stocktake',flows:'checklist checklists steps tick before order receive deliver post complete gate procedure',forecast:'forecast forecasts expected sales demand plan freeze approve mps months chance',services:'maintenance service services machine repair preventive due sign off work center',marks:'piece pieces mark marks register heat lot tag traceability cut join off-cut offcut recall scan',ecos:'change order change orders eco engineering change bom change drawing revision rev release approve bom controlled',alerts:'alert alerts rule rules warn warning watch due late overdue notify notification bell',holds:'hold held reserve reserved reservation keep stock project allocate allocation free stock',loads:'load loads loading truck trucks lorry weight kg plan route area shared truck capacity',offers:'vendor offers offer compare quote quotes supplier price prices tender rfq cheapest best',capacity:'machine machines load busy hours holiday stopped late jobs schedule what if container delay plan',home:'start apps main',dashboard:'overview start today summary',contacts:'contact people person phone number customer company companies client address book',
  quotations:'crm quotations quotation quote quotes offer price sales sale order orders so',sales:'crm quotation quote quotes offer price sale order so',pipeline:'crm deals deal opportunity opportunities leads lead kanban stages won lost',
  customers:'customer client clients company companies crm',tree:'contact people company customer crm map',visits:'visit visits meeting crm log map',clock:'time attendance check in out hours shift late',teamday:'team visits visit check in out attendance hours shift late salesmen timesheet day',sos:'sales order orders so po lpo confirmed customer purchase order deliver driver',marketing:'email campaign mail crm newsletter',
  control:'sales target targets goal salesmen permissions requests crm sleeping floating',requests:'permission ask crm',invoices:'invoice payment payments paid money due customer bill',purchase:'purchase purchases buy buying order orders po vendor supplier request',
  planning:'buy shortage need what to buy purchase',sheets:'plan excel need purchase',suppliers:'vendor vendors supplier buy factory subcontractor processing',bills:'bill vendor supplier pay payment',lcs:'advance letter of credit bank payment',
  accounting:'accounts ledger journal vat tax profit balance trial money',production:'manufacturing make order orders plan plans factory work',bom:'bill of materials recipe manufacturing components',workcenters:'machine machines work center manufacturing',
  inventory:'stock store items quantity count transfer warehouse',deliveries:'delivery deliver trip trips driver assign send transport',dispatch:'pack packing list load job jobs',replenish:'minimum reorder buy stock low',lots:'lot lots serial serials batch certificate barcode barcodes label labels scan scanner piece pieces sticker print',
  stockloc:'stock location store where',movement:'stock moves history in out',tracking:'live map driver trip gps where',drivers:'driver vehicle truck plate assign',whatsapp:'message status send driver',
  attributes:'color size finish options variants',materials:'raw material steel stock item items',parts:'part component item items',products:'product item items finished',
  reports:'report pdf excel numbers',tools:'calculator steel market',employees:'employee staff team people salary',import:'upload excel csv bring in',dups:'duplicates duplicate double copies twice merge same customer clean data balance',export:'download backup zip odoo',settings:'setting company logo backup options setup',
  acts:'crm my activities activity call meeting to do plan overdue today',teams:'crm sales teams team salesmen members',crmrep:'crm reporting report forecast pipeline leads activities analysis',
  crmset:'crm configuration settings sales teams members activity types plans stages tags lost reasons online quotation acceptance',
  users:'user sign in password account role access',places:'location store warehouse place',team:'activity who did what employees',items:'stock products parts materials',
  steel:'steel weight calculator kg',market:'market sections length',prodcalc:'product calculator take off',nesting:'cut cutting bars'};

/* things to do: [title, other words, picture, the page it belongs to, what happens] */
const FIND_DO=[
  ['New quotation','crm make a quotation quote offer price sales order','quotations',['quotations','sales'],()=>{App.go('sales');salesEdit();}],
  ['New opportunity','crm pipeline lead deal','pipeline',['pipeline'],()=>Pipe.add()],
  ['New customer','contact company client project','customers',['customers','contacts'],()=>{App.go('customers');masterEdit('customers');}],
  ...CF_MISS.map(m=>[missTitle(m),'without missing empty dont have no contact list '+m[1],'contacts',['contacts'],()=>Contacts.missing(m[0])]),
  ['Log a visit','new visit meeting customer crm','visits',['visits'],()=>{App.go('visits');crmVisitEdit();}],
  ...[['CRM settings','settings','online quotation acceptance validity'],['Sales Teams','teams','team'],['Teams Members','members','team people'],['Activity Types','types','call meeting email'],['Activity Plans','plans','steps'],['Stages','stages','pipeline columns'],['Tags','tags','interested in'],['Lost Reasons','lost','why cancelled']].map(([t,k,w])=>[t,'crm configuration '+w,'control',['crmset'],()=>Cfg.open(k)]),
  ...[['Products quoted','items'],['Forecast','forecast'],['Leads report','leads'],['Pipeline report','pipeline'],['Activities report','acts']].map(([t,k])=>[t,'crm reporting report analysis'+(k==='items'?' how much quoted quantity salesman safety net nets colour color red yellow blue month product':''),'reports',['crmrep'],()=>Rep.open(k)]),
  ['Set sales targets','crm target goal month salesman salesmen','control',['control'],()=>Goal.open()],
  ['New purchase','buy something order vendor supplier po','purchase',['purchase'],()=>{App.go('purchase');purchaseEdit();}],
  ['New vendor','supplier factory subcontractor','suppliers',['suppliers'],()=>{App.go('suppliers');masterEdit('suppliers');}],
  ['New driver','vehicle truck','drivers',['drivers'],()=>{App.go('drivers');driverEdit();}],
  ['Assign a driver','send a delivery start trip new trip truck transport','deliveries',['deliveries'],()=>App.go('deliveries')],
  ['New production order','make parts manufacture','production',['production'],()=>{App.go('production');orderEdit();}],
  ['New production plan','make products manufacture','production',['production'],()=>App.go('plan-new')],
  ['New product','item','products',['products'],()=>{App.go('products');masterEdit('products');}],
  ['New part','item component','parts',['parts'],()=>{App.go('parts');masterEdit('parts');}],
  ['New raw material','item steel','materials',['materials'],()=>{App.go('materials');masterEdit('materials');}],
  ['Move stock','transfer send items location store','inventory',['inventory'],()=>{App.go('inventory');inventoryForm('transfer');}],
  ['Correct a quantity','adjust stock count add remove inventory','inventory',['inventory'],()=>{App.go('inventory');inventoryForm('adjust');}],
  ['New employee','staff salesman','employees',['employees'],()=>{App.go('employees');employeeEdit();}],
  ['New user','sign in account password access','users',['users'],()=>{App.go('users');userEdit();}],
  ['New journal entry','accounting ledger','accounting',['accounting'],()=>{App.go('accounting');journalEdit();}]
];
/* records: [type, plural, the pages that show them, the words that mean this kind] */
const FIND_KINDS=[
  ['customers','Customers',['customers','contacts'],'customer customers client clients contact'],
  ['projects','Projects',['customers','contacts'],'project projects site delivery address'],
  ['leads','Opportunities',['pipeline'],'opportunity opportunities lead leads deal deals crm pipeline'],
  ['sales','Quotations & orders',['quotations','sales'],'crm sales sale order orders so quotation quotations quote'],
  ['invoices','Invoices',['invoices'],'invoice invoices payment'],
  ['suppliers','Vendors',['suppliers'],'vendor vendors supplier suppliers processing'],
  ['purchases','Purchases',['purchase'],'purchase purchases po buy'],
  ['bills','Vendor bills',['bills'],'bill bills vendor payment'],
  ['drivers','Drivers',['drivers'],'driver drivers'],
  ['trips','Trips',['deliveries'],'trip trips delivery deliveries'],
  ['jobs','Dispatch jobs',['dispatch'],'dispatch job jobs packing'],
  ['plans','Production plans',['production'],'production plan plans'],
  ['orders','Production orders',['production'],'production order orders'],
  ['products','Products',['products'],'product products item'],
  ['parts','Parts',['parts'],'part parts item'],
  ['materials','Raw materials',['materials'],'raw material materials item'],
  ['employees','Employees',['employees'],'employee employees staff']
];

const Find={
  tags:{},at:'',   // the words that were kept, per box, until something is opened or the page changes
  path:(...p)=>['AMBS',...p.filter(Boolean)].filter((x,i,a)=>x!==a[i-1]),
  trail:(path,words)=>path.map((p,i)=>i===path.length-1?`<b class="hs-last">${markWords(p,words)}</b>`:markWords(p,words)).join('<i> / </i>'),
  routes(){return new Set(['home',...navGroups().flatMap(([,rows])=>rows.map(([r])=>r)),...(isAdmin()&&!isSalesman()?['users','places']:[])]);},
  /* how well a word is found: 4 a word starts with it, 3 it is inside, 1 only nearly the same (a typing mistake), 0 not there */
  hit(t,key){return !key.includes(t)?key.split(' ').some(w=>nearWord(t,w))?1:0:key.startsWith(t)||key.includes(' '+t)?4:3;},
  /* in the other words of a record, two letters must start a word and a short number must be the whole word (not a piece of a phone number) */
  inside(t,key){return /^\d{1,3}$/.test(t)?(' '+key+' ').includes(' '+t+' ')?4:0:t.length<3?key.startsWith(t)||key.includes(' '+t)?4:0:this.hit(t,key);},
  /* 0 is the best answer; null is no answer at all; `some` counts the words that were found */
  rank(x,q,words){
    if(x.key===q)return {n:0};const way=x.path&&searchKey(x.path.slice(1).join(' '));if(way&&x.path.length>2&&searchKey(x.path[1])===q)return {n:.5};if(x.key.startsWith(q))return {n:1};
    const a=words.map(t=>this.hit(t,x.key)), b=words.map((t,i)=>a[i]>=3?a[i]:Math.max(a[i],this.inside(t,x.text)));
    if(a.every(v=>v===4))return {n:2};if(a.every(v=>v>=3))return {n:3};
    if(way&&words.every(t=>this.hit(t,way)===4))return {n:3.5};if(b.every(v=>v>=3))return {n:4};if(b.every(v=>v))return {n:6};
    const some=b.filter((v,i)=>v>=3&&!/^(new|add|make|create|a|the)$/.test(words[i])).length;return some?{n:null,some}:null;
  },
  menu(){
    const ok=this.routes(), own=new Map(navGroups().flatMap(([g,rows])=>rows.map(([r])=>[r,g]))), icon=new Map(navGroups().flatMap(([,rows])=>rows));
    const K=(path,words)=>({path,key:searchKey(path[path.length-1]),text:searchKey(path.join(' ')+' '+words)}), of=r=>own.get(r)||(['users','places'].includes(r)?'Settings':r==='home'?'':'Tools');
    return {pages:[...ok].filter(r=>TITLES[r]).map(r=>({title:TITLES[r],sub:'',pic:appArt(r,icon.get(r)||'calc'),go:()=>App.go(r),...K(this.path(of(r),TITLES[r]),FIND_PAGES[r]||'')})),
      todo:FIND_DO.filter(d=>d[3].some(r=>ok.has(r)&&!(isSalesman()&&SALES_LOOK.includes(r)))).map(([title,words,art,at,go])=>{const r=at.find(r=>ok.has(r));return {title,sub:'',pic:appArt(art,'plus'),go,...K(this.path(of(r),TITLES[r],title),words+' create add make new')};})};
  },
  kinds(){const ok=this.routes();return FIND_KINDS.filter(([,,at])=>at.some(r=>ok.has(r)));},
  /* every record a person may open: what it is called, the words it is found by, and how to open it */
  records(){
    const ok=this.routes(), own=new Map(navGroups().flatMap(([g,rows])=>rows.map(([r])=>[r,g]))), kinds=new Map(this.kinds().map(k=>[k[0],k[3]])), out=[],
      where=new Map(this.kinds().map(k=>{const r=k[2].find(r=>ok.has(r));return [k[0],this.path(own.get(r),TITLES[r])];})), nm=(t,id)=>id?get(state,t,id)?.name||'':'', vendor=id=>id?procOf(state,id)?.name||'':'', item=id=>id?labelOf(state,id)||'':'', day=d=>d?fmtDate(d):'';
    const add=(type,r,title,sub,words,pic,go)=>{if(!r||r.masked||!kinds.has(type))return;title=String(title||'—');sub=(Array.isArray(sub)?sub.filter(Boolean).join(' · '):String(sub||''));
      out.push({type,title,sub,key:searchKey(title),at:where.get(type),text:searchKey([title,sub,...where.get(type),kinds.get(type),...words].filter(Boolean).join(' ')),pic,go});};
    const lines=r=>(r.lines||[]).map(l=>item(l.sku)), newest=rows=>[...(rows||[])].sort((a,b)=>String(b.no||'').localeCompare(String(a.no||'')));
    for(const type of ['customers','suppliers','materials','parts','products'])for(const r of rowsOf(state,type))
      add(type,r,r.name,codeOf(r,type)||r.code||'',[r.short,r.phone,r.email,r.category,r.size,r.color,r.address,r.work,...(r.tags||[]),...(type==='customers'?[r.phone,r.mobile,...contactPeople(r).flatMap(p=>[p.phone,p.mobile])].flatMap(telKeys).concat(contactPeople(r).flatMap(p=>[p.name,p.email])):[])],
        ()=>COMPANIES.includes(type)?companyAvatar(r,''):recordPicture(r,''),()=>{App.go(type);masterView(type,r.id);});
    for(const l of state.locations||[])if(l.ownerType==='customers'&&l.active!==false){const c=get(state,'partners',l.partnerId);
      if(c&&!c.masked)add('projects',l,l.name,c.name,[l.address,l.consultant,siteName(l),sitePhone(l)],()=>ic('pin'),()=>{App.go('customers');projectView(l.id);});}
    for(const l of state.leads||[])add('leads',l,l.company,[l.no,l.project,l.stage],[l.contact,l.phone,l.email,l.title,...telKeys(l.phone)],()=>APP_ART.pipeline||ic('chart'),()=>{App.go('pipeline');leadView(l.id);});
    for(const o of newest(state.sales)){const c=nm('customers',o.partnerId);
      add('sales',o,o.no+' · '+c,[day(o.date||o.at),o.status==='Draft'?'Quotation':o.status],[nm('locations',o.siteId),o.reference,o.location,saleContact(o)?.name,o.salesperson,...Dlv.rows(o).map(r=>r.no),...lines(o)],()=>ic('invoice'),()=>{App.go('sales');salesView(o.id);});
      if(kinds.has('invoices'))for(const v of o.invoices||[])add('invoices',v,invName(v)+' · '+c,[o.no,day(v.date),v.status],[],()=>ic('invoice'),()=>{App.go('invoices');invoiceView(o.id,v.id);});}
    for(const p of newest(state.purchases)){const v=vendor(p.partnerId);
      add('purchases',p,p.no+' · '+v,[day(p.date||p.at),p.status],[p.reference,...lines(p)],()=>ic('cart'),()=>{App.go('purchase');purchaseView(p.id);});
      if(kinds.has('bills'))for(const b of p.bills||[])add('bills',b,(b.no||'Draft bill')+' · '+v,[p.no,day(b.date),b.ref],[],()=>ic('invoice'),()=>{App.go('bills');billView(p.id,b.id);});}
    for(const d of state.drivers||[])add('drivers',d,d.name,[d.code,d.plateNo],[d.phone,d.kind,d.vehicleType,...telKeys(d.phone)],()=>companyAvatar(d,''),()=>{App.go('drivers');driverView(d.id);});
    for(const t of newest(state.trips))add('trips',t,t.no+(t.customerName?' · '+t.customerName:''),[day(t.date),nm('drivers',t.driverId),t.status],[t.project,t.location,t.vehicle,t.system,t.description,t.priority,nm('customers',t.partnerId)],()=>ic('truck'),()=>{App.go('deliveries');tripView(t.id);});
    for(const j of newest(state.jobs))add('jobs',j,j.no+' · '+(j.name||''),[nm('customers',j.partnerId),j.status],[item(j.productId),...(j.parts||[]).map(p=>item(p.sku))],()=>ic('truck'),()=>{App.go('dispatch');dispatchView(j.id);});
    for(const p of newest(state.plans))add('plans',p,p.no+' · '+(p.name||''),[nm('customers',p.partnerId),p.status],(p.products||[]).map(x=>item(x.productId)),()=>ic('wrench'),()=>{App.go('production');planView(p.id);});
    for(const o of newest(state.orders))add('orders',o,o.no+' · '+item(o.sku),[vendor(o.processorId),o.status],[nm('customers',o.partnerId),o.notes],()=>ic('wrench'),()=>{App.go('production');orderView(o.id);});
    for(const e of state.employees||[])add('employees',e,e.name,[e.job||e.position,e.department],[e.phone,e.email],()=>companyAvatar(e,''),()=>{App.go('employees');employeeEdit(e.id);});
    return out;
  },
  /* the answers, in groups; the group with the best answer stands first */
  groups(text,{menu,records,wide='',pagesOnly=false}){
    const words=[...new Set(OSearch.tokens(text))], q=searchKey(text).trim();if(!words.length)return [];
    const sets=pagesOnly?[['Pages','',menu.pages]]:[['Pages','',menu.pages],['Do','',menu.todo],...this.kinds().map(([type,plural])=>[plural,type,records.filter(r=>r.type===type)])];
    // "customers no addres": the question is understood, also when it is written a little wrong
    const ask=pagesOnly?[]:missAsked(text,true).list, asked=menu.todo.filter(x=>ask.some(m=>missTitle(m)===x.title));if(asked.length)return [{label:'Do',type:'',n:asked.length,rows:asked}];
    let part=[];
    const found=sets.map(([label,type,rows],at)=>{const hits=[];
      rows.forEach((x,i)=>{const r=this.rank(x,q,words);if(!r)return;if(r.n===null)part.push({x,label,type,at,i,some:r.some});else hits.push({x,n:r.n,i});});
      return {label,type,at,hits:hits.sort((a,b)=>a.n-b.n||a.i-b.i)};}).filter(g=>g.hits.length);
    // a typing mistake is only forgiven when nothing is written exactly like that
    const best=Math.min(...found.map(g=>g.hits[0].n)), list=found.map(g=>({...g,hits:best<6?g.hits.filter(h=>h.n<6):g.hits})).filter(g=>g.hits.length).sort((a,b)=>a.hits[0].n-b.hits[0].n||a.at-b.at);
    const total=list.reduce((n,g)=>n+g.hits.length,0), per=list.length>3?3:list.length>1?5:10;
    const out=list.filter(g=>!wide||g.type===wide).map(g=>({label:g.label,type:g.type,n:g.hits.length,rows:g.hits.slice(0,wide?200:g.type?per:10).map(h=>h.x)}));
    // not every word fits: the pages and records that fit the most words
    if(!wide&&words.length>1&&total<3){const top=Math.max(0,...part.map(p=>p.some)), near=part.filter(p=>p.some===top&&(total?!p.type:true)).sort((a,b)=>a.at-b.at||a.i-b.i).slice(0,total?3:8);
      if(near.length)out.push({label:total?'Also':'Closest',type:'',n:near.length,rows:near.map(p=>p.x)});}
    return out;
  },
  /* one search box: the field with its words, its list and its clear button */
  wire({input,drop,clear,id,done,pagesOnly=true}){
    if(!input||!drop)return;
    if(this.at!==App.route){this.at=App.route;this.tags={};}
    if(pagesOnly)this.tags[id]=[];
    const tags=this.tags[id]||(this.tags[id]=[]), hint=input.placeholder, box=document.createElement('span');box.className='hs-tags';input.before(box);
    let list=[], active=0, wide='', data=null;
    const show=on=>{drop.hidden=!on;input.setAttribute('aria-expanded',String(on));if(!on)input.removeAttribute('aria-activedescendant');};
    const mark=()=>drop.querySelectorAll('[data-k]').forEach(o=>{const on=+o.dataset.k===active;o.classList.toggle('on',on);o.setAttribute('aria-selected',on);if(on){input.setAttribute('aria-activedescendant',o.id);if(active>1)o.scrollIntoView({block:'nearest'});}});
    const paint=()=>{box.innerHTML=tags.map((t,i)=>`<span class="hs-tag">${esc(t)}<button type="button" data-x="${i}" tabindex="-1" aria-label="Remove ${esc(t)}">×</button></span>`).join('');box.hidden=!tags.length;box.scrollLeft=box.scrollWidth;
      input.placeholder=tags.length?'Next word…':hint;if(clear)clear.hidden=!input.value&&!tags.length;};
    const draw=()=>{
      const q=input.value.trim(), text=[...tags,q.replace(/^\/\s*/, '')].join(' ').trim(), words=OSearch.tokens(text);paint();
      list=[];active=0;if(!words.length)return show(false);
      data||={menu:this.menu(),records:pagesOnly?[]:this.records()};
      const groups=this.groups(text,{...data,wide,pagesOnly}), count=groups.reduce((n,g)=>n+g.n,0);let html='';
      // the word itself comes first: Enter keeps it and waits for the next one; with one answer left Enter opens it
      if(!pagesOnly&&OSearch.tokens(q).length&&count>1&&!groups.some(g=>g.label==='Closest')){list.push({tag:q});
        html=`<div class="hs-o is-word" id="${id}-0" data-k="0" role="option"><span class="hs-p">${APP_ART.search}</span><span class="hs-t">Search for <b>${esc(q)}</b><small>then type the next word</small></span><kbd>Enter</kbd></div>`;}
      html+=groups.map(g=>`<div class="hs-g">${esc(g.label)}${g.type?` · ${g.n}`:''}</div>`+[...g.rows,...(g.type&&g.n>g.rows.length&&!wide?[{all:g.type,title:'Show all '+g.n}]:[])].map(r=>{const k=list.push(r)-1;
        return `<div class="hs-o${r.all?' is-all':''}" id="${id}-${k}" data-k="${k}" role="option"><span class="hs-p">${r.all?'':typeof r.pic==='function'?r.pic():r.pic||''}</span><span class="hs-t">${r.all?`<b>${esc(r.title)}</b>`:r.path?`<span class="hs-path">${this.trail(r.path,words)}</span>`:
          `<b>${markWords(r.title,words)}</b><small>${esc([r.at.join(' / '),r.sub].filter(Boolean).join(' · '))}</small>`}</span></div>`;}).join('')).join('')||`<p class="hs-none">Nothing found for “${esc(text)}”.</p>`;
      drop.innerHTML=html;show(true);drop.scrollTop=0;mark();
    };
    const keep=t=>{if(!tags.some(x=>searchKey(x)===searchKey(t)))tags.push(t);input.value='';wide='';draw();};
    const open=k=>{const r=list[k];if(!r)return;if(r.tag)return keep(r.tag);if(r.all){wide=r.all;draw();return;}tags.length=0;input.value='';paint();show(false);input.blur();done?.();r.go();};
    const drops=i=>{tags.splice(i,1);wide='';draw();};
    input.addEventListener('input',()=>{wide='';draw();});
    input.addEventListener('focus',()=>{data=null;wide='';draw();});
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();open(active);}
      else if(e.key==='Backspace'&&!input.value&&tags.length){e.preventDefault();drops(tags.length-1);}
      else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&list.length){e.preventDefault();active=(active+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;mark();}
      else if(e.key==='Escape'){e.stopPropagation();if(input.value||tags.length){input.value='';tags.length=0;draw();}else input.blur();}
    });
    for(const el of [drop,box])el.addEventListener('mousedown',e=>e.preventDefault());   // the field keeps the cursor
    drop.addEventListener('click',e=>{const o=e.target.closest('[data-k]');if(o)open(+o.dataset.k);});
    box.addEventListener('click',e=>{const x=e.target.closest('[data-x]');input.focus();if(x)drops(+x.dataset.x);});
    clear?.addEventListener('mousedown',e=>e.preventDefault());
    clear?.addEventListener('click',()=>{input.value='';tags.length=0;input.focus();draw();});
    input.addEventListener('blur',()=>show(false));
    paint();
  }
};
