/* Export & import (Dec 2026): everything that is in AMBS in one ZIP file, so the company can move to Odoo or any other system.
     START HERE.txt            what each file is and how to import it, step by step
     1 Odoo/                   one Excel file per Odoo page, numbered in the order they go in. Every row carries an External ID and the
                               rows point at each other with it (a contact at its company, an order line at its product), so nothing is
                               matched by name. Importing a file a second time updates the same rows: no duplicates.
     1 Odoo/History/           what is finished (delivered, received, paid). Optional: it does not belong to the open work.
     2 Any other CRM/          contacts, deals and products as plain CSV with one clear column for each thing
     3 Everything in Excel     every table of AMBS as readable sheets: names instead of codes, the lines of a document on their own sheet
     4 Files/                  every picture, drawing, proposal and scanned paper
     5 AMBS backup.json        the complete copy that AMBS itself reads back (Import Backup)
   Column names were checked against the source code of Odoo 19 and Odoo 20. A column an Odoo version does not have (Mobile, for
   example) stays unmatched in the import window and the same value is in the Notes. Owner and administrators only. */
'use strict';
const Exp={busy:'',demo:false,

/* ---------------- the page ---------------- */
page(){
  if(!canExport())return '';
  const n=t=>this.rows(t).length, has=[...LIVE,'leads'].some(t=>(state[t]||[]).some(r=>!this.real(r)));
  const rows=[['Customers',n('customers')],['Contacts and projects',this.people().filter(p=>['Contact','Project'].includes(p.kind)).length],['Vendors',n('suppliers')],['Opportunities',n('leads')],['Quotations and orders',n('sales')],['Items',n('materials')+n('parts')+n('products')+n('variants')],['Purchases',n('purchases')],['Deliveries',n('trips')]];
  const step=(t,s)=>`<li><b>${t}</b><span>${s}</span></li>`;
  return head('System',TITLES.export)+ckTwo(
    `<section class="card ex-card"><div class="card-head"><div class="card-title">Export everything</div></div><div class="card-body">
      <p>One ZIP file with all the data of AMBS: ready for Odoo, for any other CRM, and as Excel sheets. The pictures, drawings and papers are inside too.</p>
      <div class="ex-n">${rows.map(([l,v])=>`<span><b>${esc(nfmt(v,0))}</b>${esc(l)}</span>`).join('')}</div>
      ${has?`<label class="ex-demo"><input type="checkbox" ${this.demo?'checked':''} onchange="Exp.demo=this.checked;App.render()"> Include the demo data too (only to try it)</label>`:''}
      <div class="ex-acts">${button('Export everything','Exp.all()','btn-primary','download')}${button('Only the contact list','Exp.contacts()','','users')}</div><p class="sub" id="ex-say" role="status">${esc(this.busy)}</p></div></section>`,
    `<section class="card ex-card"><div class="card-head"><div class="card-title">Moving to Odoo</div></div><div class="card-body"><ol class="ex-steps">
      ${step('Export everything','Open the ZIP file and the folder “1 Odoo”.')}${step('Open the page in Odoo','Start with file 01. Click the gear, then Import records.')}
      ${step('Upload the file','Click Test, then Import. Then take the next number.')}</ol><p class="sub">“START HERE” in the ZIP names the Odoo page of every file.</p></div></section>
    ${Backups.card()}
    <section class="card ex-card"><div class="card-head"><div class="card-title">Backup file</div></div><div class="card-body">
      <p>Bring a backup file back into AMBS. What is already here stays; only what is missing is added.</p>
      <div class="ex-acts">${button('Import Backup',"document.getElementById('backup-file').click()",'','refresh')}${button('Export Backup (JSON)','exportBackup()','','download')}</div>
      <input type="file" id="backup-file" accept=".json,application/json" hidden onchange="previewBackup(this)"></div></section>`);
},
say(t){this.busy=t;const e=document.getElementById('ex-say');if(e)e.textContent=t;},

/* ---------------- helpers ---------------- */
real:r=>!r.demo&&!r.example&&!r.guide,
rows(t){return (state[t]||[]).filter(r=>this.demo||this.real(r));},
/* the External ID: the same record always gets the same one, so a second import updates instead of adding again */
xid:(kind,id)=>'ambs_'+kind+'_'+String(id).replace(/[^A-Za-z0-9]+/g,'_'),
slug(t){t=String(t||'').trim().toLowerCase().replace(/\s+/g,' ');let h=5381,g=52711;for(const c of t){const n=c.codePointAt(0);h=(Math.imul(h,33)^n)>>>0;g=(Math.imul(g,31)+n)>>>0;}return h.toString(36)+g.toString(36);},
day:v=>String(v||'').slice(0,10),
when(v){v=String(v||'');return v.length>10?new Date(v).toISOString().slice(0,19).replace('T',' '):v?v+' 08:00:00':'';},
html:list=>list.filter(Boolean).map(x=>esc(x).replace(/\n/g,'<br>')).join('<br>').slice(0,30000),

/* ---------------- everybody we know: customers, their people and projects, vendors, drivers ---------------- */
people(){
  const out=[], made=new Set(), byName=new Map(), visits=new Map(), X=this.xid, home=c=>c||HOME_LAND;
  for(const c of this.rows('customers'))byName.set(contactLow(c.name),c);
  for(const v of this.rows('visits'))if(v.customerId)visits.set(v.customerId,[...(visits.get(v.customerId)||[]),v]);
  const put=x=>{out.push({parent:'',company:false,co:'',type:'contact',job:'',email:'',phone:'',mobile:'',street:'',street2:'',city:'',state:'',zip:'',country:'',website:'',trn:'',tags:[],owner:'',ref:'',notes:[],active:true,level:1,...x});};
  const log=r=>(r.log||[]).map(l=>[fmtDate(this.day(l.at)),ownerLabel(l.by),l.text].filter(Boolean).join(' · '));
  const own=p=>p.mobile?'Personal number: '+p.mobile:'';
  const person=(p,boss,kind)=>{
    const typed=p.type&&p.type!=='contact', name=String(p.name||'').trim();if(!name)return;
    const x=X('p',boss.id)+'_'+this.slug(name+(typed?p.type:''));if(made.has(x))return;made.add(x);
    put({x,parent:boss.x,kind,co:boss.name,name,type:typed?p.type:'contact',job:p.job||'',email:p.email||'',phone:p.phone||'',mobile:p.mobile||'',
      ...(typed||p.street?{street:p.street||'',street2:p.street2||'',city:p.city||'',state:p.state||'',zip:p.zip||'',country:home(p.country)}:{}),
      owner:boss.owner||'',notes:[own(p),p.notes],cust:boss.cust,vend:boss.vend,at:boss.at,level:boss.level+1});
  };
  for(const c of this.rows('customers')){
    const a=addressParts(c), x=X('customer',c.id), emp=c.employer&&contactLow(c.employer)!==contactLow(c.name)?c.employer.trim():'', known=emp&&byName.get(contactLow(emp));
    let parent=known?X('customer',known.id):'';
    if(emp&&!known){parent='ambs_company_'+this.slug(emp);if(!made.has(parent)){made.add(parent);put({x:parent,kind:'Customer',company:true,name:emp,tags:['Customer'],cust:1,level:0});}}
    const boss={x,id:c.id,name:c.name,owner:c.owner,cust:1,at:c.addedAt||c.at,level:parent?1:0};
    put({x,parent,kind:emp?'Contact':'Customer',company:!emp,co:emp,name:c.name,job:c.job||'',email:c.email||'',phone:c.phone||'',mobile:c.mobile||'',
      street:a.street||'',street2:a.street2||'',city:a.city||'',state:a.state||'',zip:a.zip||'',country:home(c.country),website:c.website||'',trn:c.trn||'',
      tags:['Customer',...(c.interests||[])],owner:c.owner||'',ref:c.code||'',cust:1,active:c.active!==false,at:boss.at,level:boss.level,
      notes:[c.notes,own(c),c.priority?'Priority: '+c.priority:'',c.paymentTerms?'Payment terms: '+c.paymentTerms:'',c.creditLimit?'Credit limit: '+c.creditLimit+' AED':'',c.mapUrl?'Map: '+c.mapUrl:'',
        c.next?'Next activity: '+fmtDate(c.next)+(c.nextWhat?' · '+c.nextWhat:''):'',...log(c),
        ...(visits.get(c.id)||[]).sort((p,q)=>String(p.date).localeCompare(String(q.date))).map(v=>['Visit '+fmtDate(v.date),ownerLabel(v.by),v.purpose,v.result||v.reason,v.status].filter(Boolean).join(' · '))]});
    const had=new Set();
    for(const p of contactPeople(c)){had.add(contactLow(p.name));person(p,boss,'Contact');}
    for(const l of state.locations)if(l.ownerType==='customers'&&l.ownerId===c.id){
      const k=contactLow(l.contactName);if(k&&!had.has(k)){had.add(k);person({name:l.contactName,phone:l.contactPhone,job:l.name},boss,'Contact');}
      put({x:X('site',l.id),parent:x,kind:'Project',co:c.name,name:l.name,type:'delivery',phone:l.contactPhone||'',street:l.address||'',city:l.city||'',country:HOME_LAND,owner:l.owner||c.owner||'',cust:1,active:l.active!==false,at:l.addedAt||l.at,level:boss.level+1,
        notes:[l.contactName?'Contact on site: '+l.contactName:'',l.consultant?'Consultant: '+l.consultant:'',l.url||mapsLink(l)?'Map: '+(l.url||mapsLink(l)):'',l.notes]});
    }
  }
  for(const v of this.rows('suppliers')){
    const a=addressParts(v), x=X('vendor',v.id), land=v.country||(v.import?'':HOME_LAND), boss={x,id:v.id,name:v.name,vend:1,at:v.at,level:0};
    put({x,kind:'Vendor',company:true,name:v.name,email:v.email||'',phone:v.phone||'',mobile:v.mobile||'',street:a.street||'',street2:a.street2||'',city:a.city||'',state:a.state||'',zip:a.zip||'',country:land,website:v.website||'',trn:v.trn||'',
      tags:['Vendor',...(v.tags||[])],ref:v.code||'',vend:1,active:v.active!==false,at:v.at,level:0,
      notes:[v.details,v.notes,v.work,v.import?'Import vendor: no VAT, reverse charge':'',v.paymentTerms?'Payment terms: '+v.paymentTerms:'',v.leadTime?'Lead time: '+v.leadTime+' days':'',v.mapUrl?'Map: '+v.mapUrl:'']});
    for(const p of contactPeople(v))person(p,boss,'Vendor contact');
    for(const l of state.locations)if(l.ownerType==='suppliers'&&l.ownerId===v.id)
      put({x:X('site',l.id),parent:x,kind:'Vendor site',co:v.name,name:l.name,type:'other',phone:l.contactPhone||'',street:l.address||'',city:l.city||'',country:land,vend:1,active:l.active!==false,at:l.at,level:1,notes:[l.contactName?'Contact on site: '+l.contactName:'',l.url?'Map: '+l.url:'',l.notes]});
  }
  for(const d of this.rows('drivers')){
    const v=d.transporterId&&get(state,'suppliers',d.transporterId);
    put({x:X('driver',d.id),parent:v&&(this.demo||this.real(v))?X('vendor',v.id):'',kind:'Driver',co:v?.name||'',name:d.name,job:'Driver',phone:d.phone||'',mobile:d.whatsapp||'',tags:['Driver'],ref:d.code||'',active:d.active!==false,at:d.at,level:v?1:0,
      notes:[[d.kind,d.vehicleCat||d.vehicleType,d.plateNo].filter(Boolean).join(' · '),d.notes]});
  }
  return out.sort((a,b)=>a.level-b.level);   // a company always comes before its people
},
/* opportunities of companies that are not a customer yet are contacts too */
newLeads(){return this.rows('leads').filter(l=>!l.customerId||!get(state,'customers',l.customerId));},
contactSheet(){
  const split=n=>{const w=String(n).trim().split(/\s+/);return [w[0]||'',w.slice(1).join(' ')];};
  const rows=this.people().sort((a,b)=>(a.co||a.name).localeCompare(b.co||b.name)||a.level-b.level).map(p=>{
    const man=p.type==='contact'&&!p.company&&p.kind!=='Project', [f,l]=man?split(manName(p.name)):['',''];
    return [p.kind,p.company?p.name:p.co,p.company?'':p.name,f,l,p.job,p.email,p.phone,p.mobile,[p.street,p.street2].filter(Boolean).join(', '),p.city,p.state,p.country,p.website,p.trn,p.tags.join(', '),ownerLabel(p.owner),p.owner,p.active?'Yes':'No',this.day(p.at),p.notes.filter(Boolean).join('\n').slice(0,30000)];});
  for(const l of this.newLeads()){const [f,n]=split(manName(l.contact||''));
    rows.push(['Lead',l.company,l.contact||'',f,n,'',l.email||'',l.phone||'',leadMobile(l),l.address||'',l.city||'','','','','',['Lead',...(l.interests||[])].join(', '),ownerLabel(l.owner),l.owner||'',leadOpen(l)?'Yes':'No',this.day(l.addedAt||l.at),[l.notes,l.interest].filter(Boolean).join('\n')]);}
  return {name:'Contact list',columns:['Type','Company','Full name','First name','Last name','Job position','Email','Phone','Mobile (personal)','Address','City','State','Country','Website','TRN','Tags','Salesperson','Salesperson email','Active','Added','Notes'],rows};
},
contacts(){if(!canExport())return;const s=this.contactSheet();XLSX.save('AMBS_Contact_list_'+todayISO(),[s]);this.log('the contact list ('+s.rows.length+' rows)');},

/* ---------------- items: a product with options is one item for every combination, a flat list any system can read ---------------- */
goods(){
  const s=state, out=[], X=this.xid, memo=new Map(), costOf=id=>{try{return unitCost(s,id,memo);}catch{return null;}};
  const put=(x,r,kind,extra={})=>out.push({x,sku:r.id,code:r.code||'',name:r.name,unit:r.unit,kind,cat:r.category||kind,price:salesPriceOf(s,r.id,extra.combo||{}),cost:costOf(r.id),
    sell:kind!=='Raw material',buy:kind==='Raw material'||['Purchased','Stocked'].includes(r.source),active:r.active!==false,notes:[r.dimensions,r.notes].filter(Boolean).join(' · '),...extra});
  for(const r of this.rows('materials'))put(X('item',r.id),r,'Raw material');
  for(const r of this.rows('parts'))put(X('item',r.id),r,'Part');
  for(const r of this.rows('variants')){const p=get(s,'parts',r.partId)||{};put(X('item',r.id),{...p,...r,name:r.name||p.name+' ('+comboText(s,r.combo)+')',category:r.category||p.category,source:p.source},'Part');}
  for(const r of this.rows('products')){
    put(X('item',r.id),r,'Product');
    for(const c of configCombos(s,r))put(this.combo(r.id,c),r,'Product',{combo:c,code:configCode(s,r.id,c)||(r.code||'')+'-'+this.slug(comboKey(c)).slice(0,5).toUpperCase(),name:r.name+' ('+comboText(s,c)+')'});
  }
  return out;
},
combo(id,c){return this.xid('item',id)+'_'+this.slug(comboKey(c));},
/* the item of a document line, with its options when it has them */
ref(l){
  const id=l.sku||l.productId;if(!id||!item(state,id))return '';
  const r=get(state,'products',id), k=comboKey(l.options);
  return r&&k&&configCombos(state,r).some(c=>comboKey(c)===k)?this.combo(id,l.options):this.xid('item',id);
},
text(l){const it=item(state,l.sku||l.productId), o=it?optText(state,l):'';return l.text||l.desc||(it?it.name+(o?'\n'+o:''):l.name||'Other');},

/* what one piece is made of; a line that is only for some options goes to those items only */
boms(){
  const s=state, out=[], X=this.xid, six=n=>+(+n).toFixed(6);
  const gross=l=>{if(Number.isFinite(l.gross))return l.gross;try{return recipeLine(s,l).gross;}catch{return +l.formula||0;}};
  const part=(id,r,combo,x,code)=>{const lines=(r.lines||[]).filter(l=>applies(s,l.apply,combo)&&item(s,l.sku)).map(l=>({x:X('item',l.sku),n:six(gross(l))})).filter(l=>l.n>0);
    if(lines.length)out.push({x,item:X('item',id),type:'normal',code:code||r.ref||'',qty:bomMakes(r),lines});};
  for(const p of this.rows('parts')){
    const r=get(s,'recipes',p.id), vs=this.rows('variants').filter(v=>v.partId===p.id);
    if(r?.kind==='part'&&!vs.length)part(p.id,r,{},X('bom',p.id));
    for(const v of vs){const own=get(s,'recipes',v.id)||r;if(own?.kind==='part')part(v.id,own,v.combo||{},X('bom',v.id));}
    if(!vs.length)for(const a of altBoms(s,p.id))part(p.id,a,{},X('bom',a.id),a.ref||'Alternative');
  }
  for(const p of this.rows('products')){
    const r=get(s,'recipes',p.id);if(r?.kind!=='product'||!r.lines?.length)continue;const combos=configCombos(s,p);
    for(const c of combos.length?combos:[{}]){
      const lines=r.lines.filter(l=>applies(s,l.apply,c)).map(l=>({id:l.variantId||followVariant(s,l.partId,c)||l.partId||l.sku,n:six(l.count??l.qty??1)})).filter(l=>l.n>0&&item(s,l.id)).map(l=>({x:X('item',l.id),n:l.n}));
      if(lines.length)out.push({x:X('bom',p.id)+(combos.length?'_'+this.slug(comboKey(c)):''),item:combos.length?this.combo(p.id,c):X('item',p.id),type:'phantom',code:'',qty:1,lines});
    }
  }
  return out;
},

/* ---------------- the Odoo files ---------------- */
UOM:{PCS:'uom.product_uom_unit',M:'uom.product_uom_meter',MM:'uom.product_uom_millimeter',KG:'uom.product_uom_kgm',G:'uom.product_uom_gram',T:'uom.product_uom_ton',L:'uom.product_uom_litre','M²':'uom.product_uom_square_meter','M³':'uom.product_uom_cubic_meter'},
STATE:{dubai:'du','abu dhabi':'az',sharjah:'sh',ajman:'aj','umm al quwain':'uq','ras al khaimah':'rk',fujairah:'fu'},
odoo(){
  const X=this.xid, s=state, files=[], yes=v=>v?'True':'False', mail=v=>/@/.test(v||'')?v:'', gap=n=>Array(n).fill('');
  const add=(name,where,columns,rows,note='',old=false)=>{if(rows.length)files.push({name,where,columns,rows,note,old});};
  /* a document with lines: the first row has the document and its first line, the next rows only their line */
  const lined=(head,lines)=>lines.map((l,i)=>[...(i?gap(head.length):head),...l]);

  const people=this.people(), known=new Set(people.map(p=>p.x)), who=(t,id)=>{const x=X(t,id);return id&&known.has(x)?x:'';};
  const tag=t=>'ambs_tag_'+this.slug(t), tags=[...new Map(people.flatMap(p=>p.tags).filter(Boolean).map(t=>[tag(t),t]))];
  add('Contact tags','Contacts › Configuration › Contact Tags',['id','name'],tags);
  add('Contacts','Contacts',['id','parent_id/id','is_company','type','name','function','email','phone','mobile','street','street2','city','state_id/id','zip','country_id','website','vat','ref','category_id/id','user_id','customer_rank','supplier_rank','active','comment'],
    people.map(p=>{
      const em=p.country===HOME_LAND&&(this.STATE[String(p.state).toLowerCase()]||this.STATE[String(p.city).toLowerCase()]), trn=String(p.trn).replace(/\D/g,'');
      return [p.x,p.parent,yes(p.company),p.type,p.name,p.job,p.email,p.phone||p.mobile,p.mobile,p.street,p.street2,p.city,em?'base.state_ae_'+em:'',p.zip,p.country,p.website,trn.length===15?trn:'',p.ref,p.tags.map(tag).join(','),mail(p.owner),p.cust?1:0,p.vend?1:0,yes(p.active),
        this.html([...p.notes,p.state&&!em?'State: '+p.state:'',p.trn&&trn.length!==15?'TRN: '+p.trn:''])];
    }),'Companies, their people, projects (delivery addresses), vendors and drivers.');

  const goods=this.goods(), names=new Set(goods.map(g=>g.x)), cat=t=>'ambs_cat_'+this.slug(t), uom=u=>this.UOM[u]||(u?'ambs_unit_'+this.slug(u):'uom.product_uom_unit'), units=[...new Set(goods.map(g=>g.unit))].filter(u=>u&&!this.UOM[u]);
  add('Product categories','Inventory › Configuration › Product Categories',['id','name'],[...new Set(goods.map(g=>g.cat))].map(c=>[cat(c),c]));
  add('Units','Inventory › Configuration › Units & Packagings',['id','name'],units.map(u=>[uom(u),u]),'Only the units Odoo does not have. Switch on Settings › Sales › Units of Measure first.');
  add('Products','Inventory › Products › Product Variants',['id','default_code','name','type','is_storable','categ_id/id','uom_id/id','list_price','standard_price','sale_ok','purchase_ok','active','description_sale'],
    goods.map(g=>[g.x,g.code,g.name,'consu','True',cat(g.cat),uom(g.unit),g.price??0,g.cost==null?0:+g.cost.toFixed(4),yes(g.sell),yes(g.buy),yes(g.active),g.notes]),
    'Switch on Settings › Inventory › Variants first. Import on “Product Variants”, not on “Products”: the other files point at them.');
  add('Vendor prices','Purchase › Configuration › Vendor Pricelists',['id','partner_id/id','product_tmpl_id/id','price','delay'],
    this.rows('suppliers').flatMap(v=>(v.supplies||[]).filter(y=>names.has(X('item',y.sku))).map(y=>[X('price',v.id+'_'+y.sku),X('vendor',v.id),X('item',y.sku)+'_product_template',+y.price||0,v.leadTime||1])));
  add('Bills of materials','Manufacturing › Products › Bills of Materials',['id','product_tmpl_id/id','product_qty','type','code','bom_line_ids/product_id/id','bom_line_ids/product_qty'],
    this.boms().filter(b=>names.has(b.item)).flatMap(b=>lined([b.x,b.item+'_product_template',b.qty,b.type,b.code],b.lines.filter(l=>names.has(l.x)).map(l=>[l.x,l.n]))));

  const month=m=>/^\d{4}-\d{2}$/.test(m||'')?new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).toISOString().slice(0,10):'', stars={High:'2',Med:'1'};
  add('Opportunities','CRM › Pipeline',['id','name','type','partner_id/id','partner_name','contact_name','email_from','phone','mobile','expected_revenue','probability','stage_id','priority','date_deadline','user_id','active','description'],
    this.rows('leads').map(l=>{
      const col=this.stage(l), lost=col==='Lost', m=leadMobile(l);
      return [X('lead',l.id),oppName(l),'opportunity',who('customer',l.customerId),l.company,l.contact||'',l.email||'',l.phone||m,m,+l.value||0,this.chance(l,col),lost?'New':col,stars[l.priority]||'0',month(l.expMonth),mail(l.owner),yes(!lost),
        this.html([l.no,l.interest?'Looking for: '+l.interest:'',(l.interests||[]).length?'Interested in: '+l.interests.join(', '):'',m?'Personal number: '+m:'',l.source?'Source: '+l.source:'',lost&&l.lost?'Lost: '+l.lost.reason+(l.lost.note?' · '+l.lost.note:''):'',
          l.next?'Next activity: '+fmtDate(l.next)+(l.nextWhat?' · '+l.nextWhat:''):'',l.notes,...(l.log||[]).map(x=>[fmtDate(this.day(x.at)),ownerLabel(x.by),x.text].filter(Boolean).join(' · '))])];
    }));

  /* open documents carry only what is still to deliver or receive: the stock that already moved is in Stock on hand */
  const SO=['id','name','partner_id/id','partner_shipping_id/id','client_order_ref','date_order','validity_date','commitment_date','user_id','note','order_line/product_id/id','order_line/name','order_line/product_uom_qty','order_line/price_unit'];
  const left=(lines,k,on)=>lines.map(l=>({l,n:on?+(l.qty-(l[k]||0)).toFixed(4):l.qty})).filter(x=>x.n>0);
  const sale=(o,open)=>lined([X('sale',o.id),o.no,who('customer',o.customerId),who('site',o.siteId),o.reference||'',this.when(o.date||o.at),o.valid||'',this.when(o.due),mail(crmOwnerOf(o)),
    this.html([o.contact?'Contact: '+o.contact:'',o.terms,o.notes,o.prepay?'Prepayment: '+o.prepay+'%':'',o.payMethod,[o.incoterm,o.incotermPlace].filter(Boolean).join(' ')])],
    left(o.lines,'delivered',open).map(({l,n})=>[this.ref(l),this.text(l)+(open&&l.delivered?'\n('+l.delivered+' of '+l.qty+' already delivered)':''),n,+l.price||0]));
  const sales=this.rows('sales').filter(o=>who('customer',o.customerId)), pick=(...st)=>sales.filter(o=>st.includes(o.status));
  add('Quotations','Sales › Orders › Quotations',SO,pick('Draft').flatMap(o=>sale(o)));
  add('Orders still to deliver','Sales › Orders › Quotations',SO,pick('Confirmed','Partially delivered').flatMap(o=>sale(o,true)),'They come in as quotations. Select them, then Confirm. Only the quantity that is still to be delivered.');
  const PO=['id','name','partner_id/id','partner_ref','date_order','note','order_line/product_id/id','order_line/name','order_line/product_qty','order_line/price_unit'];
  const buy=(p,open)=>lined([X('purchase',p.id),p.no,X('vendor',p.supplierId),p.reference||'',this.when(p.at),this.html([p.notes,'AMBS: '+p.status])],left(p.lines,'received',open).map(({l,n})=>[this.ref(l),this.text(l),n,+l.price||0]));
  const pur=this.rows('purchases').filter(p=>who('vendor',p.supplierId));
  add('Purchases still to receive','Purchase › Orders › Requests for Quotation',PO,pur.filter(p=>['Draft','To approve','Ordered'].includes(p.status)).flatMap(p=>buy(p,true)),'They come in as requests for quotation. Confirm the ones that are ordered (it is written in the terms).');

  const IN=['id','name','move_type','partner_id/id','ref','invoice_date','invoice_date_due','invoice_origin','narration','invoice_line_ids/product_id/id','invoice_line_ids/name','invoice_line_ids/quantity','invoice_line_ids/price_unit'];
  const doc=(kind,type,i,partner,origin)=>lined([X(kind,i.id),i.no||'',type,partner,i.ref||'',i.date||'',i.due||'',origin,
    this.html(['VAT '+(i.vat||0)+'% · total '+aed(invTotal(i))+' AED',invPaid(i)?'Paid '+aed(invPaid(i))+' AED · still to pay '+aed(invDue(i))+' AED':'',...(i.payments||[]).map(p=>['Payment',fmtDate(p.date),aed(p.amount)+' AED',p.method,p.ref].filter(Boolean).join(' · '))])],
    i.lines.map(l=>[this.ref(l),this.text(l),l.qty,+l.price||0]));
  const off=i=>i.status==='Cancelled', open=i=>!off(i)&&(i.status!=='Posted'||invDue(i)>0.005), shut=i=>!off(i)&&!open(i);
  const cust=f=>sales.flatMap(o=>(o.invoices||[]).filter(f).flatMap(i=>doc('invoice','out_invoice',i,X('customer',o.customerId),o.no))), vend=f=>pur.flatMap(p=>(p.bills||[]).filter(f).flatMap(i=>doc('bill','in_invoice',i,X('vendor',p.supplierId),p.no)));
  add('Unpaid customer invoices','Accounting › Customers › Invoices',IN,cust(open),'They come in as drafts. Confirm them, then register what was already paid (it is in the terms of the invoice).');
  add('Unpaid vendor bills','Accounting › Vendors › Bills',IN,vend(open),'They come in as drafts. Confirm them.');
  const stock=stockRows(s).filter(r=>r.qty>EPS&&names.has(X('item',r.sku))&&get(s,'locations',r.location)), locs=[...new Set(stock.map(r=>r.location))].map(id=>get(s,'locations',id));
  add('Stock locations','Inventory › Configuration › Locations',['id','name','location_id/id','usage'],locs.map(l=>[X('loc',l.id),l.ownerId?(get(s,l.ownerType,l.ownerId)?.name||'')+' · '+l.name:l.name,'stock.stock_location_stock','internal']),'Switch on Settings › Inventory › Storage Locations first.');
  add('Stock on hand','Inventory › Operations › Physical Inventory',['product_id/id','location_id/id','inventory_quantity'],stock.map(r=>[X('item',r.sku),X('loc',r.location),+r.qty.toFixed(4)]),'After the import click Apply All. Import it once only.');
  add('Employees','Employees',['id','name','job_title','work_email','work_phone','mobile_phone'],this.rows('employees').map(e=>[X('employee',e.id),e.name,e.job||e.department||'',e.email||'',e.phone||'',e.mobile||'']));

  add('Delivered orders','Sales › Orders › Quotations',SO,pick('Delivered').flatMap(o=>sale(o)),'',true);
  add('Received purchases','Purchase › Orders › Requests for Quotation',PO,pur.filter(p=>p.status==='Received').flatMap(p=>buy(p)),'',true);
  add('Paid customer invoices','Accounting › Customers › Invoices',IN,cust(shut),'',true);
  add('Credit notes','Accounting › Customers › Credit Notes',IN,sales.flatMap(o=>(o.credits||[]).filter(c=>!off(c)).flatMap(c=>doc('credit','out_refund',c,X('customer',o.customerId),o.no))),'',true);
  add('Paid vendor bills','Accounting › Vendors › Bills',IN,vend(shut),'',true);
  let a=0,b=0;for(const f of files){f.file=String(f.old?++b:++a).padStart(2,'0')+' '+f.name+'.xlsx';f.n=f.columns[0]==='id'?f.rows.filter(r=>r[0]).length:f.rows.length;}
  return files;
},
stage:l=>l.stage==='Won'?'Won':leadOpen(l)?pipeRow('leads',l)?.col||'New':'Lost',
chance:(l,col)=>col==='Won'?100:col==='Lost'?0:oppPct(l,col),

/* ---------------- every table as a readable sheet; pictures and papers become files ---------------- */
NAMES:{customers:'Customers',leads:'Opportunities',visits:'Visits',locations:'Locations and projects',suppliers:'Vendors',sales:'Quotations and orders',purchases:'Purchases',trips:'Deliveries',drivers:'Drivers',materials:'Raw materials',parts:'Parts',variants:'Part variants',products:'Products',attributes:'Attributes',recipes:'Bills of materials',workcenters:'Work centers',plans:'Production plans',orders:'Production orders',jobs:'Dispatch jobs',events:'Stock movements',transfers:'Transfers',certs:'Certificates',employees:'Employees',shifts:'Time clock',accounts:'Accounts',journals:'Journal entries',pplans:'Purchase plans',sendLog:'Sent documents',waCards:'WhatsApp cards',waAsks:'WhatsApp requests',crmReqs:'Permission requests',crmMsgs:'Messages',crmMail:'Emails',crmLog:'CRM log'},
/* short names for the sheets that come out of a document (Excel allows 31 letters) */
SUB:{'Quotations and orders · lines':'Order lines','Quotations and orders · talks':'Quotation history','Quotations and orders · invoices':'Customer invoices','Customer invoices · lines':'Customer invoice lines','Customer invoices · payments':'Customer payments','Quotations and orders · credits':'Credit notes','Quotations and orders · returns':'Returns','Quotations and orders · drawings':'Order drawings','Purchases · bills':'Vendor bills','Purchases · lines':'Purchase lines','Purchases · shipments':'Shipments','Purchases · landed':'Landed costs','Purchases · advances':'Vendor advances','Locations and projects · drawings':'Project drawings','Locations and projects · proposals':'Project proposals','Production orders · materials':'Production materials'},
sheets(files){
  const names=new Map(), book=new Map(), used=new Set(), skip=['demo','example','guide'];
  const label=r=>r.no||r.name||r.company||r.code||r.title||r.memo||r.subject||[r.type,r.date||this.day(r.at)].filter(Boolean).join(' · '), say=k=>{const t=k.replace(/Id$/,'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();return t?t[0].toUpperCase()+t.slice(1):k;};
  const tables=Object.keys(state).filter(t=>Array.isArray(state[t])&&t!=='deletedWorkbookParts');
  for(const t of tables)for(const r of state[t])if(r?.id&&!names.has(r.id))names.set(r.id,['materials','parts','products','variants'].includes(t)?[r.code,r.name].filter(Boolean).join(' · '):label(r)||r.id);
  for(const a of state.attributes)for(const v of a.values||[])names.set(v.id,v.name);
  const acc=new Map(accList(state).map(a=>[a.code,a.code+' · '+a.name]));
  const clean=t=>String(t||'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,70).replace(/[. ]+$/,'')||'File';
  const EXT={'application/pdf':'pdf','image/png':'png','image/jpeg':'jpg','image/jpg':'jpg','image/webp':'webp','image/gif':'gif','image/svg+xml':'svg'};
  const file=(v,t,who,o,k)=>{
    const m=/^data:([^;,]+)[^,]*;base64,(.*)$/s.exec(v);if(!m)return '';
    let n=clean(o.name&&o!==who.r?o.name:say(k));if(!/\.\w{2,4}$/.test(n))n+='.'+(EXT[m[1]]||'bin');
    const dir='4 Files/'+clean(this.NAMES[t]||say(t))+'/'+clean(who.n)+'/';let p=dir+n;for(let i=2;used.has(p.toLowerCase());i++)p=dir+n.replace(/(\.\w+)$/,' ('+i+')$1');used.add(p.toLowerCase());
    files.push({name:p,data:this.bytes(m[2])});return p;
  };
  const time=v=>{const d=new Date(v);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16).replace('T',' ');};
  const row=(sheet,t,who,o,pre)=>{
    let S=book.get(sheet);if(!S)book.set(sheet,S={cols:new Map(),rows:[]});const cells={...pre};
    const flat=(v,k,at=o)=>{
      if(v==null||v==='')return '';if(typeof v==='number')return v;if(typeof v==='boolean')return v?'Yes':'No';
      if(typeof v==='string')return v.startsWith('data:')?file(v,t,who,at,k):k!=='id'&&names.get(v)||k==='account'&&acc.get(v)||(/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v)?time(v):v.slice(0,32000));
      if(Array.isArray(v))return v.map(x=>flat(x,k,at)).filter(x=>x!=='').join(', ').slice(0,32000);
      return Object.entries(v).map(([a,b])=>{const x=flat(b,a,v);return x===''?'':(names.get(a)||say(a))+': '+x;}).filter(Boolean).join(' · ').slice(0,32000);
    };
    S.rows.push(cells);
    for(const [k,v] of Object.entries(o)){
      if(skip.includes(k))continue;
      if(Array.isArray(v)&&v.some(x=>x&&typeof x==='object'&&!Array.isArray(x))){cells[k]=v.length;
        v.forEach((x,i)=>{if(x&&typeof x==='object')row(this.SUB[sheet+' · '+say(k).toLowerCase()]||sheet+' · '+say(k).toLowerCase(),t,who,x,{'#of':who.n,...(pre['#i']?{'#up':o.no||o.name||pre['#i']}:{}),'#i':i+1});});}
      else cells[k]=flat(v,k);
    }
    for(const k in cells)if(!S.cols.has(k))S.cols.set(k,{'#of':'Belongs to','#for':'Made for','#i':'Line','#up':'Document',id:'AMBS ID'}[k]||say(k));
  };
  for(const t of [...Object.keys(this.NAMES),...tables.filter(t=>!this.NAMES[t])])for(const r of this.rows(t))row(this.NAMES[t]||say(t),t,{n:names.get(r.id)||label(r)||r.id,r},r,t==='recipes'?{'#for':names.get(r.partId||r.id)||''}:{});
  row('Company','settings',{n:'Company',r:SET},SET,{});
  for(const t of LEGACY)for(const r of legacy?.[t]||[])if(r&&typeof r==='object')row('Old · '+say(t),t,{n:label(r)||r.id||t,r},r,{});
  const taken=new Set(['contact list','stock on hand','protected contacts']), out=[];
  for(const [n,S] of book){
    const cols=[...S.cols.keys()].filter(k=>k!=='id'), keys=S.cols.has('id')?[...cols,'id']:cols;
    let name=n.slice(0,31);for(let i=2;taken.has(name.toLowerCase());i++)name=n.slice(0,28)+' '+i;taken.add(name.toLowerCase());
    out.push({name,columns:keys.map(k=>S.cols.get(k)),rows:S.rows.map(r=>keys.map(k=>r[k]??''))});
  }
  const here=stockRows(state).map(r=>({r,i:item(state,r.sku)})).filter(x=>x.i&&(this.demo||this.real(x.i)));
  return [this.contactSheet(),{name:'Stock on hand',columns:['Code','Item','Location','Quantity','Unit'],rows:here.map(({r,i})=>[i.code,i.name,locName(state,r.location),+r.qty.toFixed(4),i.unit])},...out];
},
bytes:b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)),
csv:(columns,rows)=>'﻿'+[columns,...rows].map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n'),

/* photos the drivers sent and the protected copy of every contact are kept outside the workspace */
async server(files){
  const out={missed:0,vault:[]};if(CLOUD.demo)return out;
  try{out.vault=(await CLOUD.raw('POST',{},'/vault')).data||[];}catch(e){console.warn('export vault',e);}
  const trips=this.rows('trips').filter(t=>t.status==='Delivered'&&this.real(t));let at=0;
  const work=async()=>{while(at<trips.length){
    const t=trips[at++];if(at%10===1)this.say('Delivery photos: trip '+at+' of '+trips.length+'…');
    try{const list=(await CLOUD.api('GET',null,'/driver-photos?trip='+encodeURIComponent(t.id))).photos||[];
      list.forEach((p,i)=>{const m=/^data:image\/jpeg;base64,(.*)$/s.exec(p.photo||'');if(m)files.push({name:'4 Files/Delivery photos/'+String(t.no).replace(/[^\w-]+/g,'_')+' '+(i+1)+'.jpg',data:this.bytes(m[1])});});}
    catch{out.missed++;}
  }};
  await Promise.all([1,2,3,4].map(work));return out;
},
readme(odoo,info){
  const list=old=>odoo.filter(f=>!!f.old===old).map(f=>'  '+f.file+'  ('+f.n+')\r\n      Odoo page: '+f.where+(f.note?'\r\n      '+f.note:'')).join('\r\n\r\n')||'  (nothing)';
  return ['AMBS: ALL DATA, '+fmtDate(todayISO()),'',
    'WHAT IS INSIDE','  1 Odoo                  files for Odoo, numbered in the order you import them','  2 Any other CRM         contacts, deals and products as CSV (Zoho, HubSpot, Salesforce, Google...)','  3 Everything in Excel   every table of AMBS as readable sheets','  4 Files                 pictures, drawings, proposals, scanned papers, delivery photos','  5 AMBS backup.json      the complete copy AMBS reads back (System > Export & import > Import Backup)','',
    'HOW TO IMPORT IN ODOO (Odoo 19 or newer)','  1. Invite your employees in Odoo first, with the same emails they use in AMBS. Then every customer keeps its salesperson.','     If you do not want that: in the import window, remove the field next to the column user_id.',
    '  2. Open the Odoo page written under the file name below. Click the gear, then "Import records", then upload the file.','  3. Click Test. When everything is fine, click Import.','  4. Take the next number. Keep the order: each file uses the ones before it.','',
    '  Good to know','  - If something was wrong, correct it and import the same file again. The rows are updated, not added twice (except Stock on hand).','  - A column Odoo cannot place is not imported. Nothing is lost: personal numbers are in the Notes too, because new Odoo versions have one phone field.','  - Odoo adds its own default VAT to the lines. Check the documents with 0% VAT.','  - Practise first in a free Odoo trial database.','',
    'THE FILES, IN ORDER','',list(false),'',
    'HISTORY (folder 1 Odoo / History)','  Only if you want the finished documents in Odoo too. They come in as drafts. Do not confirm delivered orders and received','  purchases: that would move the stock a second time.','',list(true),'',
    'ANY OTHER CRM','  Import Contacts.csv first, then Deals.csv. Choose the matching field for every column; the column names are plain English.',
    ...(this.demo?['','THIS FILE INCLUDES THE DEMO DATA.']:[]),...(info.missed?['','The delivery photos of '+info.missed+' trips could not be downloaded. Export again to get them.']:[])].join('\r\n');
},
async all(){
  if(!canExport()||this.on)return;this.on=true;const pause=()=>new Promise(r=>setTimeout(r,30));
  try{
    const files=[], book=async sheets=>new Uint8Array(await XLSX.build(sheets).arrayBuffer());
    this.say('Preparing the Odoo files…');await pause();
    const odoo=this.odoo(), C=this.contactSheet();
    for(const f of odoo)files.push({name:'1 Odoo/'+(f.old?'History/':'')+f.file,data:await book([{name:f.name,columns:f.columns,rows:f.rows}])});
    const deals=this.rows('leads').map(l=>{const col=this.stage(l);return [oppName(l),l.company,l.contact,l.email,l.phone,leadMobile(l),l.value||0,col,this.chance(l,col),l.expMonth||'',l.priority||'',ownerLabel(l.owner),l.owner||'',l.source||'',this.day(l.at),l.notes||''];});
    files.push({name:'2 Any other CRM/Contacts.csv',data:this.csv(C.columns,C.rows)},
      {name:'2 Any other CRM/Deals.csv',data:this.csv(['Deal name','Company','Contact','Email','Phone','Mobile (personal)','Amount (AED)','Stage','Probability %','Expected close','Priority','Salesperson','Salesperson email','Source','Created','Notes'],deals)},
      {name:'2 Any other CRM/Products.csv',data:this.csv(['Code','Name','Category','Type','Unit','Sales price (AED)','Cost (AED)','Active','Description'],this.goods().map(g=>[g.code,g.name,g.cat,g.kind,g.unit,g.price??'',g.cost==null?'':round2(g.cost),g.active?'Yes':'No',g.notes]))});
    this.say('Preparing the Excel file and the pictures…');await pause();
    const sheets=this.sheets(files), info=await this.server(files), live=Object.fromEntries(['customers','leads','locations'].map(t=>[t,new Set((state[t]||[]).map(r=>r.id))]));
    if(info.vault.length)sheets.push({name:'Protected contacts',columns:['Kind','Name','Contact','Phone','Email','Salesman','Last change','Still in AMBS'],rows:info.vault.map(x=>{const d=x.data||{};return [{customers:'Customer',leads:'Lead',locations:'Project'}[x.kind]||x.kind,d.name||d.company||'',d.contact||d.contactName||'',d.phone||d.contactPhone||'',d.email||'',ownerLabel(d.owner),String(x.at).slice(0,16).replace('T',' '),live[x.kind]?.has(x.id)?'Yes':'No'];})});
    files.push({name:'3 Everything in Excel.xlsx',data:await book(sheets)},{name:'5 AMBS backup.json',data:JSON.stringify(await backupFile())});
    files.unshift({name:'START HERE.txt',data:'﻿'+this.readme(odoo,info)});
    this.say('Packing '+files.length+' files…');await pause();
    download('AMBS_Everything_'+todayISO()+'.zip',XLSX.zip(files,'application/zip'),'application/zip');
    this.say('Done: '+files.length+' files in one ZIP. It is in your Downloads.');this.log('everything (all data of AMBS)');
  }catch(e){console.error(e);this.say('');toast('The export stopped: '+e.message,'bad');}
  finally{this.on=false;}
},
log(what){crmAct({op:'export',what}).catch(e=>console.warn('export log',e));}
};

/* ================= The automatic backup: a copy of everything, every night at 02:00 (kept in the database; see migration 20261217140000) ================= */
const Backups={
  list:null,err:'',busy:false,all:false,
  /* the cloud keeps the copies; the browser-only demo has none */
  on:()=>!CLOUD.demo&&isAdmin(),
  async load(op='list',id){
    this.busy=true;
    try{this.list=(await CLOUD.raw('POST',{op,...(id?{id}:{})},'/backups')).data||[];this.err='';}
    catch(e){this.err=e.message||'The backups could not be read.';}
    finally{this.busy=false;this.at=Date.now();this.paint();}
  },
  paint(){const b=document.getElementById('bk-body');if(b)b.innerHTML=this.body();},
  card(){if(!this.on())return '';if(!this.busy&&Date.now()-(this.at||0)>60000)setTimeout(()=>this.load(),0);
    return `<section class="card ex-card"><div class="card-head"><div class="card-title">Automatic backup</div></div><div class="card-body" id="bk-body">${this.body()}</div></section>`;},
  n:(c,one,many)=>(c||0)+' '+(c===1?one:many),
  name(b){return b.kind==='night'?'Automatic':b.kind==='before'?'Before going back':'Made by hand';},
  body(){
    const l=this.list;if(!l)return `<p class="sub" role="status">${this.err?esc(this.err):'Loading…'}</p>`;
    const night=l.find(b=>b.kind==='night'), old=!night||Date.now()-new Date(night.at)>26*3600e3, show=this.all?l:l.slice(0,7), c=b=>b.info||{};
    return `<p>AMBS saves a copy of everything every night at 02:00. Copies stay for 30 days, and one of each month for a year.</p>
      ${this.err?`<p class="bk-bad" role="alert">${esc(this.err)}</p>`:old?'<p class="bk-bad" role="alert">There is no copy from last night. Click Save a copy now, and tell the person who looks after AMBS.</p>':''}
      <ul class="bk-l">${show.map(b=>`<li><span><b>${esc(stamp(b.at))}</b><small>${esc(this.name(b))}${b.by?' · '+esc(ownerLabel(b.by)):''} · ${Backups.n(c(b).customers,'customer','customers')}, ${Backups.n(c(b).sales,'quotation or order','quotations and orders')}</small></span>${button('Go back to this',`Backups.ask(${Number(b.id)})`,'btn-sm')}</li>`).join('')}</ul>
      <div class="ex-acts">${button('Save a copy now','Backups.now()','','download')}${l.length>7?`<button type="button" class="link-btn" onclick="Backups.all=!Backups.all;Backups.paint()">${this.all?'Show fewer':'Show all '+l.length}</button>`:''}</div>`;
  },
  async now(){if(this.busy)return;const top=this.list?.[0]?.id;await this.load('now');if(!this.err)toast(this.list[0]?.id===top?'Nothing changed since the last copy, so it is already safe.':'Copy saved.','ok');},
  ask(id){
    const b=this.list?.find(x=>x.id===id);if(!b)return;
    confirmModal({title:'Go back to '+stamp(b.at)+'?',danger:true,confirmText:'Go back',
      message:'AMBS becomes exactly as it was then, <b>for everybody</b>. Everything typed after that time goes away.<br><br>AMBS saves a copy of today first, so you can undo this from the same list.',
      onConfirm:async()=>{
        if(this.busy)return;this.busy=true;
        try{await CLOUD.raw('POST',{op:'restore',id},'/backups');toast('Done. AMBS is as it was on '+stamp(b.at)+'.','ok');setTimeout(()=>location.reload(),900);}
        catch(e){toast(e.message||'Nothing was changed. Try again.','bad');}
        finally{this.busy=false;}
      }});
  }
};
