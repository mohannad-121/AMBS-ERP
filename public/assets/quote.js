/* The quotation page the way Odoo does it (Dec 2026): one page that is the quotation itself. The customer, the dates and the order lines
   are typed on it; Send, Confirm, Preview and Cancel are on top, the status (Quotation, Quotation Sent, Sales Order) on the right.
   Changes are kept while you type. They are saved with Save, by any button of the page, or when you leave the page; what cannot be saved
   yet (no customer, no product) waits under Quotations & Orders. A confirmed order is the same page, with its deliveries and invoices. */
'use strict';
const SALE_STEPS=[['Quotation','Quotation'],['Sent','Quotation Sent'],['Order','Sales Order']];
const saleStep=o=>!o||['Request','Quotation'].includes(qStage(o))?'Quotation':qStage(o)==='Sent'?'Sent':o.status==='Cancelled'?'':'Order';
const saleName=o=>o.status==='Cancelled'?'Cancelled':SALE_STEPS.find(s=>s[0]===saleStep(o))[1];
const saleChip=o=>`<span class="od-st is-${o.status==='Cancelled'?'off':saleStep(o).toLowerCase()}">${saleName(o)}</span>`;
const saleEditable=o=>!o||['Draft','Confirmed'].includes(o.status)&&o.lines.every(l=>!(l.delivered>0))&&!(o.invoices||[]).some(i=>i.status!=='Cancelled');
const TERMS=['Immediate payment','50% advance, 50% on delivery','Cash on delivery','15 days','30 days','45 days','60 days','90 days','PDC 30 days','PDC 60 days','PDC 90 days'];
const PAY_WAYS=['Bank transfer','Cash','Cheque','Post-dated cheque'], INCOTERMS=['EXW','FCA','FOB','CFR','CIF','CPT','CIP','DAP','DPU','DDP'], SHIP_POLICY=['As soon as possible','When all products are ready'];
const SALE_EXTRA=['contactPartnerId','prepay','payMethod','tags','incoterm','incotermPlace','shipPolicy','paper','specs'];
/* the look of the quotation paper, copied from the owner's sample quotations (Quotations format folder) */
/* AM ONE layouts supplement the six sample papers. */
const Q_DESIGNS=[['executive','Executive'],['catalogue','Visual catalogue'],['boq','Tender BOQ'],['proposal','Project proposal'],['trade','Trade quote'],['classic','AM Classic'],['company','Executive \u00b7 company']];
const Q_PAPERS=[['grid','Shaft Gate (Q904): boxed, photo inside the item'],['photo','Loading Platform (Q903, Q906): boxed, big photo row'],['specs','Safety Net (Q902, Q916): boxed + System Specs'],
  ['open','Vertical Netting (Q905): clean list'],['words','ALBA Shaft Gate (Q918): clean list, photo, total in words'],['innovo','Innovo Safety Net (Q923): compact list, warranty line, total in words'],...Q_DESIGNS];
const Q_EXTRA={specs:['System specs on the paper','System specs for the paper, one line each as  label: text&#10;Adjustment: High adjustment up to 4.2m height&#10;Net Size: 6.5m x 3.1m / 4.3m x 3.1m&#10;Warranty: 3 years letter for the safety net'],
  innovo:['Line above the total','e.g. AM Warranty (3 Years for Safety Net), (5 Years for Aluminum and Steel Parts)']};
const qPaperLast=()=>{try{const v=localStorage.getItem('ambs-qpaper');return Q_PAPERS.some(p=>p[0]===v)?v:'grid';}catch{return 'grid';}};
const lineFail=(msg,line,col)=>{const e=Error(msg);e.line=line;e.col=col;throw e;};
/* what a confirmed order needs now */
function saleActs(o){
  const a=escapeArg(o.id), me=isSalesman(), open=['Confirmed','Partially delivered'].includes(o.status), trip=activeTrip('salesId',o.id), out=[];
  if(me)return out;
  if(trip)out.push(button('Trip '+trip.no+' · '+trip.status,`tripView(${escapeArg(trip.id)})`,'btn-primary'));
  else if(open&&truckRows(o).length)out.push(button('Assign driver',`assignDelivery('sale',${a})`,'btn-primary'));
  if(salesInvoiceStatus(o)==='To invoice')out.push(button('Create invoice',`invoiceCreate(${a})`,out.length?'':'btn-primary'));
  return out;
}

/* One quotation line's paper extras (Dec 2026, owner's samples): a description that prints under the product (*word* prints red),
   a photo (the product's picture, or one uploaded for this line) and FOC (the price stays on the paper, the line counts 0). */
const QL={
  text(sku){return salesDescOf(sku);},   // the product's Sales Description (product form › Sales tab)
  pic(sku){const it=sku&&item(state,sku);if(!it)return '';return [it.image,it.productId&&get(state,'products',it.productId)?.image,it.partId&&get(state,'parts',it.partId)?.image].find(validImage)||'';},
  layout(l){
    const h=Number(l.picHeight), pos=l.picPosition, at=QPlace.spot(l.at);
    return {...(h>0?{picHeight:Math.min(320,Math.max(24,Math.round(h)))}:{}),
      ...(['left','right','above','below'].includes(pos)?{picPosition:pos}:{}),...(at?{at}:{})};
  },
  details(l){
    const explanation=String(l.explanation||'').trim().slice(0,1500);
    const extraPics=Array.isArray(l.extraPics)?l.extraPics.filter(v=>validImage(v)&&v.length<400000).slice(0,3):[];
    return {...(explanation?{explanation}:{}),...(extraPics.length?{extraPics}:{}),...(l.printDetails?{printDetails:true}:{})};
  },
  extra(src){return `<button type="button" class="ql-extra" aria-label="Remove extra picture" onclick="this.remove();Quo.touch()"><img alt="" src="${esc(src)}"> &times;</button>`;},
  controls(n,l){
    const {picHeight:h,picPosition:pos}=this.layout(l);
    return `<div class="ql-layout" ${l.photo?'':'hidden'}>
      <label>Picture height <output>${h?h+' px':'Auto'}</output>
        <input type="range" name="${n}_height" min="24" max="320" step="1" value="${h||120}" data-auto-height="${h?'0':'1'}"></label>
      <label>Picture position<select class="sel" name="${n}_position">${[['','Format default'],['left','Left of text'],['right','Right of text'],['above','Above text'],['below','Below text']].map(([v,t])=>`<option value="${v}"${pos===v?' selected':''}>${t}</option>`).join('')}</select></label>
      <button type="button" class="btn btn-sm" onclick="QL.reset(this)">Auto size</button>
      <button type="button" class="btn btn-sm" onclick="QL.removePhoto(this)">Remove picture</button>
    </div>
    <details class="ql-details"><summary>Product details &amp; extra pictures</summary>
      <textarea class="inp" name="${n}_explain" aria-label="Explanation for the customer" placeholder="Explanation for the customer" rows="3" maxlength="1500">${esc(l.explanation||'')}</textarea>
      <div class="ql-b"><span class="ql-extras">${(this.details(l).extraPics||[]).map(p=>this.extra(p)).join('')}</span>
        <label class="ql-up">Add picture (up to 3)<input type="file" data-qlpic data-extra accept="image/png,image/jpeg,image/webp" aria-label="Add extra picture"></label></div>
      <label class="ql-ck"><input type="checkbox" name="${n}_details" ${l.printDetails?'checked':''}> Print product details</label>
    </details>`;
  },
  reset(b){const box=b.closest('.ql-layout'), slider=box.querySelector('input');
    slider.dataset.autoHeight='1';slider.value=120;box.querySelector('output').textContent='Auto';Quo.touch();},
  removePhoto(b){const tr=b.closest('tr'), q=tr.querySelector('[data-ql]');
    q.querySelector('[name$=_own]').value='';q.querySelector('[name$=_photo]').checked=false;q.querySelector('[data-qat]').value='';
    q.querySelector('.ql-up img')?.remove();q.querySelector('.ql-up span').textContent='Upload a photo';
    q.querySelector('select').value='';this.reset(b);this.show(tr);},
  html(n,l){const own=l.photo&&l.photo!=='item'?l.photo:'', has=!!l.photo, preview=own||(has&&this.pic(l.sku));
    return `<div class="ql" data-ql${l.sku?'':' hidden'}><textarea class="inp ql-d" name="${n}_desc" data-auto="${esc(this.text(l.sku))}" rows="${Math.min(6,Math.max(1,String(l.desc||'').split('\n').length))}" maxlength="1500" aria-label="Description on the paper" placeholder="Description on the paper (*word* prints red)">${esc(l.desc??this.text(l.sku))}</textarea>
      <div class="ql-b"><label class="ql-ck"><input type="checkbox" name="${n}_photo"${has?' checked':''}> Photo</label><label class="ql-up">${preview?`<img src="${esc(preview)}" alt="">`:''}<span>${preview?'Replace picture':'Upload a photo'}</span><input type="file" name="${n}_pic" data-qlpic accept="image/png,image/jpeg,image/webp" aria-label="Photo for this line"></label><label class="ql-ck"><input type="checkbox" name="${n}_foc"${l.foc?' checked':''}> FOC</label></div><input type="hidden" name="${n}_own" value="${esc(own)}"><input type="hidden" name="${n}_place" data-qat value="${esc(l.at?JSON.stringify(l.at):'')}">${this.controls(n,l)}</div>`;},
  read(tr){const ph=tr.querySelector('[name$=_photo]'), own=tr.querySelector('[name$=_own]')?.value||'';const slider=tr.querySelector('[data-auto-height]');
    return {...this.details({explanation:tr.querySelector('[name$=_explain]')?.value,printDetails:tr.querySelector('[name$=_details]')?.checked,
      extraPics:Array.from(tr.querySelectorAll('.ql-extra img'),img=>img.getAttribute('src'))}),...this.layout({picHeight:slider?.dataset.autoHeight==='0'?slider.value:0,picPosition:tr.querySelector('[name$=_position]')?.value,at:QPlace.json(tr.querySelector('[data-qat]')?.value)}),desc:tr.querySelector('[name$=_desc]')?.value.trim()||'',photo:ph?.checked?own||'item':'',foc:!!tr.querySelector('[name$=_foc]')?.checked};},
  foc(tr){return !!tr.querySelector('[name$=_foc]')?.checked;},
  show(tr){const q=tr.querySelector('[data-ql]');if(q){q.hidden=!fieldValue(tr,'sku');const enabled=q.querySelector('[name$=_photo]').checked;
    q.querySelector('.ql-layout').hidden=!enabled;
    const lab=q.querySelector('.ql-up'), src=enabled&&(q.querySelector('[name$=_own]').value||this.pic(fieldValue(tr,'sku')));
    const img=lab.querySelector('img');
    if(!src)img?.remove();
    else if(img?.getAttribute('src')!==src){const thumb=new Image();thumb.alt='';thumb.src=src;img?img.replaceWith(thumb):lab.prepend(thumb);}
    lab.querySelector('span').textContent=src?'Replace picture':'Upload a photo';}},
  // The next empty row can exist before the previous picture is resized.
  // Copy the height when a product is selected, once per new line.
  inheritHeight(tr){
    for(let prev=tr.previousElementSibling;prev;prev=prev.previousElementSibling){
      if(!prev.querySelector('[name$=_photo]')?.checked||!fieldValue(prev,'sku'))continue;
      const source=prev.querySelector('[data-auto-height]');
      if(source?.dataset.autoHeight==='0'){
        const slider=tr.querySelector('[data-auto-height]');
        slider.value=source.value;
        slider.dataset.autoHeight='0';
        slider.closest('label').querySelector('output').textContent=slider.value+' px';
      }
      break;
    }
  },
  fill(tr,sku){
    if(sku&&tr.hasAttribute('data-new-line')){
      this.inheritHeight(tr);QPlace.fitNew(tr,this.pic(sku));
      tr.removeAttribute('data-new-line');
    }
    const d=tr.querySelector('[name$=_desc]');if(d&&(!d.value.trim()||d.value===d.dataset.auto)){d.value=d.dataset.auto=this.text(sku);d.rows=Math.min(6,Math.max(1,d.value.split('\n').length));}const o=tr.querySelector('[name$=_own]'), ph=tr.querySelector('[name$=_photo]');if(o&&!o.value&&ph)ph.checked=!!this.pic(sku);this.show(tr);},
  /* a photo for this line only: made small (640 px) so the quotation stays light */
  async upload(inp){const f=inp.files?.[0], tr=inp.closest('tr');inp.value='';if(!f||!tr)return;
    try{need(/^image\/(png|jpeg|webp)$/.test(f.type),'Use a PNG, JPEG or WebP picture.');const src=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(f);});
      const img=new Image();img.src=src;await img.decode();const k=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
      const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);let url=c.toDataURL('image/webp',.78);if(!url.startsWith('data:image/webp'))url=c.toDataURL('image/jpeg',.8);
      need(url.length<400000,'Choose a smaller picture.');
      if(inp.hasAttribute('data-extra')){
        const box=tr.querySelector('.ql-extras');need(box.children.length<3,'Remove an extra picture before adding another.');
        box.insertAdjacentHTML('beforeend',this.extra(url));tr.querySelector('[name$=_details]').checked=true;Quo.touch();return;
      }
      tr.querySelector('[name$=_own]').value=url;tr.querySelector('[name$=_photo]').checked=true;QPlace.fitNew(tr,url);
      this.show(tr);Quo.touch();Quo.count();}catch(e){toast(e.message||'The picture could not be read.','bad');}}
};
const Quo={key:'',id:'',d:null,base:null,files:[],dirty:false,n:0,busy:null,stash:null,
  /* ---- the quotation as plain values ---- */
  from(o){const r=reqOf(o), free=o.lines.length>0&&o.lines.every(l=>!l.price&&!l.foc)&&qStage(o)!=='Request';
    return {customer:o.partnerId,site:o.siteId||'',date:o.date||todayISO(),valid:o.valid||'',terms:o.terms||'',due:o.due||'',expMonth:o.expMonth||'',via:r?.via||'Email',ref:r?.ref||'',invoicePartnerId:o.invoicePartnerId||'',
      salesperson:o.salesperson||'',reference:o.reference||'',referenceDate:o.referenceDate||'',notes:o.notes||'',noPrice:free&&o.status==='Draft',x:o.x||{},leadId:saleLead(o)?.id||'',
      contactPartnerId:o.contactPartnerId||'',prepay:o.prepay?String(o.prepay):'',payMethod:o.payMethod||'',tags:(o.tags||[]).join(', '),incoterm:o.incoterm||'',incotermPlace:o.incotermPlace||'',shipPolicy:o.shipPolicy||'',paper:o.paper||'grid',specs:o.specs||'',heads:(o.heads||[]).map(h=>({...h})),...(Array.isArray(o.marks)?{marks:o.marks.map(m=>({...m}))}:{}),
      lines:o.lines.map(l=>({sku:l.sku,qty:String(l.qty),price:l.foc?String(l.list||''):l.price?String(l.price):qStage(o)==='Request'||free?'':'0',options:{...(l.options||{})},multi:{...(l.multi||{})},custom:{...(l.custom||{})},desc:'desc' in l?l.desc:QL.text(l.sku),photo:l.photo||'',...QL.layout(l),...QL.details(l),foc:!!l.foc}))};},
  blank(p={}){const l=p.leadId&&crmRow('leads',p.leadId), c=get(state,'partners',p.partnerId)||l&&(get(state,'partners',l.partnerId)||oppCustomer(l.company));
    return {customer:c?.id||'',newCust:c||!l?'':l.company,newPhone:l?.phone||'',newEmail:l?.email||'',site:p.siteId||'',date:todayISO(),valid:crmPlus(SET.validDays||30),terms:c?.paymentTerms||'',due:'',expMonth:'',via:'Email',ref:'',
      invoicePartnerId:contactFor(c,'invoice')?.id||'',salesperson:p.salesperson||l?.salesperson||mySalesName(),reference:'',referenceDate:'',notes:'',noPrice:false,x:{},leadId:l?.id||'',contactPartnerId:personOf(c,l?.contactPartnerId)?.id||'',paper:qPaperLast(),specs:'',prepay:'',payMethod:'',tags:'',incoterm:'',incotermPlace:'',shipPolicy:'',heads:[],lines:[{}]};},
  form(){return $('#view form.od-so');},
  paperPick(sel){const w=sel.form?.querySelector('[data-specs]'), x=Q_EXTRA[sel.value];if(w){w.hidden=!x;if(x){w.querySelector('b').textContent=x[0];sel.form.elements.specs.placeholder=x[1].replace(/&#10;/g,'\n');sel.form.elements.specs.focus();}}},
  rows(f=this.form()){return [...f.querySelectorAll('tr[data-line]')];},
  read(f=this.form()){
    const d={...this.d}, at=n=>f.elements.namedItem(n);
    for(const n of ['customer','newPhone','site','date','valid','terms','due','expMonth','via','ref','invoicePartnerId','salesperson','reference','referenceDate','notes',...SALE_EXTRA])if(at(n))d[n]=valOf(f,n);
    const box=f.querySelector('[data-pick=customer]');if(box)d.newCust=!d.customer&&box.dataset.made&&box.dataset.made===valOf(f,'customerSearch')?box.dataset.made:'';
    d.typed=d.customer||d.newCust?'':valOf(f,'customerSearch');
    if(at('noPrice'))d.noPrice=checked(f,'noPrice');
    d.lines=this.rows(f).map(tr=>({sku:fieldValue(tr,'sku'),qty:fieldValue(tr,'qty'),price:fieldValue(tr,'price'),...readOptionControls(tr,'sopt'),...QL.read(tr),
      custom:Object.fromEntries([...tr.querySelectorAll('[data-custom-for]:not([hidden]) [data-scustom]')].map(x=>[x.dataset.scustom,x.value.trim()]))}));
    {let i=0;d.heads=[];for(const tr of f.querySelectorAll('.od-lines tbody tr')){if(tr.dataset.line!=null)i++;else if(tr.dataset.head)d.heads.push({at:i,kind:tr.dataset.head,text:tr.querySelector('input').value.trim()});}}
    try{d.x=studioRead(f,'sales',{x:this.d.x});delete d.xBad;}catch(e){d.xBad=e.message;}
    return d;
  },
  full:d=>!!((d.heads||[]).some(h=>h.text)||d.customer||d.newCust||d.typed||d.notes||d.lines.some(l=>l.sku||l.qty||l.price)),

  /* ---- kept while typing, also when the browser is closed ---- */
  all(){
    const user=meKey();
    if(!this.stash||this.stashUser!==user){
      this.stashUser=user;this.stash=new Map();this.stored=null;this.storageWarned=false;
    }
    // Refresh drafts from other tabs without losing files held only in this tab.
    try{
      const raw=localStorage.getItem('ambs-quo-'+user);
      if(raw!==this.stored&&!this.storageWarned){
        const next=new Map(JSON.parse(raw||'[]'));
        for(const [k,v] of this.stash)if(v.saving||next.get(k)?.at===v.at)next.set(k,v);
        this.stash=next;this.stored=raw;
      }
    }catch{}
    return this.stash;
  },
  persist(){
    try{
      const list=[...this.stash].map(([k,v])=>[k,{...v,files:undefined,saving:undefined}]);
      const raw=list.length?JSON.stringify(list):null, storageKey='ambs-quo-'+this.stashUser;
      if(raw)localStorage.setItem(storageKey,raw);else localStorage.removeItem(storageKey);
      this.stored=raw;this.storageWarned=false;
    }catch{
      if(!this.storageWarned)toast('Quotation drafts only fit in this tab. Save your work before closing it.','warn');
      this.storageWarned=true;
    }
  },
  drop(k){this.all().delete(k);this.persist();},
  keep(){const f=this.form();if(!f||!this.dirty)return;this.d=this.read(f);this.all().set(this.key,{d:this.d,id:this.id,base:this.base,files:this.files,at:now()});this.persist();},
  touch(){this.soon();if(!this.dirty){this.dirty=true;App.editing=true;this.mark();}clearTimeout(this.t);this.t=setTimeout(()=>this.keep(),500);},
  mark(){const b=$('#od-dirty');if(b){b.hidden=!this.dirty&&!!this.id;b.classList.toggle('is-on',this.dirty);}},
  /* before every screen drawing: the same page is drawn again with what was typed, another page saves this one */
  before(){
    // the two halves are only for the quotation being filled: every other screen has the menu back
    document.body.classList.remove('q-split');
    if(this.splitOff&&this.splitOff!=='pending'&&!(App.record?.fn==='salesView'&&App.record.args?.[0]===this.splitOff))this.splitOff='';
    if(!this.form()){this.dirty=false;return;}if(!this.dirty)return;
    clearTimeout(this.t);this.keep();const r=App.record, here=r&&(r.fn==='salesView'&&r.args[0]===this.key||r.fn==='salesNew'&&this.newKey(r.args[0])===this.key);
    if(here)return;
    const k=this.key;this.dirty=false;App.editing=false;setTimeout(()=>this.away(k));
  },
  async away(k){const e=this.all().get(k);if(!e||this.key===k&&this.form())return;
    e.saving=true;
    try{const id=await this.write(e.d,e.id,e.base,e.files||[]);this.drop(k);toast((get(state,'sales',id)?.no||'Quotation')+' saved.','ok');}
    catch(err){delete e.saving;if(!e.id&&!this.full(e.d)){this.drop(k);return;}toast('Not saved yet: '+err.message+' It waits under '+TITLES.sales+'.','warn');}
    if(!App.editing&&!_modalStack&&!this.dirty)crmDraw();},
  newKey:p=>p?.draftKey,
  pause(){
    if(this.busy||!this.form())return;
    if(!this.dirty&&!this.id&&this.full(this.read(this.form())))this.dirty=true;
    clearTimeout(this.t);this.keep();this.dirty=false;App.editing=false;
    App.go(oneList()?'quotations':'sales');
  },

  /* ---- the paper next to it: the real PDF, drawn again while you type ---- */
  live(){
    const o=this.id?get(state,'sales',this.id):null, f=this.form();if(!f||o&&!saleEditable(o))return {o,customer:o&&get(state,'partners',o.partnerId)};
    const d=this.read(f), num=v=>Math.max(0,Number(v)||0), items=d.lines.map((l,ln)=>({...l,ln})).filter(l=>l.sku&&item(state,l.sku)), talks=(o?.talks||[]).filter(t=>t.kind!=='request');
    return {customer:get(state,'partners',d.customer)||(d.newCust||d.typed?{name:d.newCust||d.typed,phone:d.newPhone||'',code:''}:null),
      o:{...(o||{}),id:this.id,no:o?.no||'New',status:o?.status||'Draft',partnerId:d.customer,siteId:d.site||'',date:d.date,valid:isoDate(d.valid)?d.valid:'',due:isoDate(d.due)?d.due:'',terms:d.terms||'',reference:d.reference||'',referenceDate:d.referenceDate||'',notes:d.notes||'',
        salesperson:d.salesperson,contactPartnerId:d.contactPartnerId||'',prepay:num(d.prepay),payMethod:d.payMethod||'',incoterm:d.incoterm||'',incotermPlace:d.incotermPlace||'',shipPolicy:d.shipPolicy||'',paper:d.paper||'grid',specs:d.specs||'',...(Array.isArray(d.marks)?{marks:QPlace.clean(d.marks)}:{}),invoicePartnerId:d.invoicePartnerId||'',talks:[{kind:'request',ref:d.ref||''},...talks],
        heads:(d.heads||[]).filter(h=>h.text).map(h=>({...h,at:items.filter(l=>l.ln<h.at).length})),lines:items.map(l=>({_row:l.ln,sku:l.sku,qty:num(l.qty),price:d.noPrice||l.foc?0:num(l.price),delivered:0,options:l.options,multi:l.multi,custom:l.custom,desc:l.desc,photo:l.photo,...QL.layout(l),...QL.details(l),...(l.foc&&!d.noPrice?{foc:true,list:num(l.price)}:{})}))}};},
  side(o,chat){const t=this.sideTab(o);return `<div class="qp-t" role="tablist" aria-label="Beside the quotation">${[['paper','Paper'],['msg','Messages']].map(([k,l])=>`<button type="button" data-ok role="tab" data-k="${k}" aria-selected="${k===t}" onclick="Quo.sideGo('${k}')">${l}</button>`).join('')}</div>
    <div class="qp" data-side="paper" role="button" tabindex="0" title="Click to open it large" onclick="Quo.large()" onkeydown="if(event.key==='Enter'){event.preventDefault();Quo.large()}"${t==='paper'?'':' hidden'}></div><div class="qp-m" data-side="msg"${t==='msg'?'':' hidden'}>${chat}</div>`;},
  /* the paper for a quotation, the messages for an order, or what was opened last */
  sideTab:o=>o&&pipeAsks(o.id).some(m=>!m.answer&&m.to===meKey())?'msg':crmStore.get('qside-'+(!o||o.status==='Draft'?'q':'o'),'')||(!o||o.status==='Draft'?'paper':'msg'),
  sideGo(k){const o=this.id&&get(state,'sales',this.id);crmStore.set('qside-'+(!o||o.status==='Draft'?'q':'o'),k);const box=$('#view .od-chat');
    box.querySelectorAll('[role=tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));box.querySelectorAll('[data-side]').forEach(x=>x.hidden=x.dataset.side!==k);box.parentNode.classList.toggle('has-paper',k==='paper');this.paper();},
  /* a click on the paper: the same page over the whole screen */
  async large(){if(!this.shot?.file||PdfView.el)return;let file=this.shot.file;if(this.shot.info&&this.form()){try{file=await DocLook.blob(()=>salesOrderPDF(this.id,this.live()));}catch{}}Paper.large(file,'Quotation');},   // the screen paper has no pictures in it (the frames show them)
  soon(){clearTimeout(this.pt);this.pt=setTimeout(()=>this.paper(),450);},
  async paper(){
    const box=$('#view .qp:not(.dn)');if(!box||box.hidden||!window.jspdf)return;
    if(this.drawing||Dlv.drawing){this.again=true;if(!this.drawing)this.soon();return;}
    const x=this.live();if(!x.o)return;const sig=JSON.stringify([x.o,x.customer,SET.doc,SET.address,SET.company,String(SET.logo||'').length]), top=box.scrollTop;
    if(this.shot?.sig===sig){if(!box.contains(this.shot.pages[0]))box.replaceChildren(...this.shot.pages);QPlace.bar(box,this.shot.info);return;}
    if(this.shot?.key===this.key&&!box.firstChild)box.replaceChildren(...this.shot.pages);   // the page was drawn again: the last paper stays until the new one is ready
    this.drawing=true;try{await PDFR._prepare();const edit=x.o.status==='Draft'&&!!this.form()&&saleEditable(x.o.id?get(state,'sales',x.o.id):null);QPAPER.last=null;QPAPER.live=edit;let file;try{file=await DocLook.blob(()=>salesOrderPDF(this.id,x));}finally{QPAPER.live=false;}
      const info=x.o.status==='Draft'?QPAPER.last:null, pages=QPlace.wrap(await Paper.pages(file,box.clientWidth*1.12),info,edit);
      this.shot={sig,key:this.key,pages,file,info};if(box.isConnected){box.replaceChildren(...pages);QPlace.bar(box,info);box.scrollTop=top;}else this.again=true;
    }catch(e){console.warn(e);if(box.isConnected&&!box.firstChild)box.innerHTML='<p class="od-new">The paper could not be shown here. Click Preview.</p>';}finally{this.drawing=false;if(this.again){this.again=false;this.soon();}}
  },

  /* ---- save ---- */
  save(quiet,full){return this.busy||(this.busy=this.store(quiet,full).finally(()=>{this.busy=null;}));},
  async store(quiet,full){
    const f=this.form();if(!f)return this.id;
    if(this.id&&!this.dirty&&!full)return this.id;
    clearTimeout(this.t);f.querySelector('.erp-error').textContent='';clearFieldErrors(f);
    // a customer or a project that was typed and is not in the list yet is added now
    const cb=f.querySelector('[data-pick=customer]'), w=f.elements.site&&!f.elements.site.value?valOf(f,'siteSearch'):'';try{if(cb&&!f.elements.customer.value&&!cb.dataset.made&&Combo.text(cb).value.trim())await coNow(cb);const c=f.elements.customer?.value;if(w&&c){const l=await siteMake(c,w), s=f.elements.site;if(![...s.options].some(o=>o.value===l.id))s.add(new Option(l.name,l.id));s.value=l.id;}}
    catch(e){showFieldError(Combo.text(cb),e.message);e.shown=true;throw e;}
    this.d=this.read(f);
    let id;try{id=await this.write(this.d,this.id,this.base,this.files,full);}catch(e){this.fail(e);e.shown=true;throw e;}
    this.drop(this.key);this.dirty=false;this.files=[];App.editing=false;
    if(!this.id){Trail.swap=true;App.route='sales';App.record={fn:'salesView',args:[id]};if(location.hash!=='#/sales')history.replaceState(history.state,'','#/sales');}
    crmDraw();if(!quiet)toast('Saved.','ok');return id;
  },
  fail(e){const f=this.form();if(!f)return toast(e.message,'bad');
    const show=el=>{const p=el.closest('.od-pane[hidden]');if(p)odTab(f.querySelector(`.od-tab[data-p="${p.dataset.p}"]`));};
    if(e.line!=null){const tr=this.rows(f)[e.line], el=tr?.querySelector(`[name$="_${e.col}"]`);if(el){show(el);showFieldError(el.type==='hidden'?el.parentNode.querySelector('input'):el,e.message);(el.type==='hidden'?el.parentNode.querySelector('input'):el).focus();return;}}
    if(e.col){const el=f.elements.namedItem(e.col);if(el){show(el);showFieldError(el,e.message);el.focus();return;}}
    const b=f.querySelector('.erp-error');b.textContent=e.message;b.scrollIntoView({block:'center'});},
  settle(){return this.dirty&&this.form()?this.save(true):Promise.resolve();},
  /* a button of the page: save first, then do it */
  async go(what){
    if(what==='preview'&&this.form()){PdfMode.view();return salesOrderPDF(this.id,this.live());}   // the paper as it is on the screen: nothing has to be filled in or saved first
    const full=['send','confirm'].includes(what);let id;try{id=await this.save(true,full);}catch(e){if(!e.shown)toast(e.message,'bad');return;}
    ({send:()=>sendDoc('sales',id),confirm:()=>salesStatus(id,'Confirmed'),preview:()=>{PdfMode.view();recordPDF('sales',id);},file:()=>{PdfMode.dl();recordPDF('sales',id);},draw:()=>drawingsAdd(id),copy:()=>salesDuplicate(id),lost:()=>salesLost(id)})[what]();
  },
  /* Two halves (Dec 2026, the owner): while a quotation is filled, the form is the left half and the paper the right half, with
     only a small Back and a small Save on top. After Save the page is the usual one again, with the menu. */
  splitOff:'',
  async splitSave(){this.splitOff='pending';let id;
    try{id=await this.save(true);}catch(e){this.splitOff='';if(!e.shown)toast(e.message,'bad');return;}
    this.splitOff=id||this.id||'';toast('Saved.','ok');crmDraw();scrollTo(0,0);},
  discard(){const back=!this.id, go=()=>{clearTimeout(this.t);this.dirty=false;App.editing=false;this.drop(this.key);this.files=[];back?App.back():crmDraw();};
    if(!this.dirty||!this.full(this.read()))return go();
    confirmModal({title:'Discard changes?',message:back?'This quotation is not saved. What you typed will be deleted.':'What you changed will be undone.',confirmText:'Discard',danger:true,onConfirm:go});},
  async write(d,id,base,files,full){
    const old=id?get(state,'sales',id):null;need(!id||old,'This quotation no longer exists.');
    need(!d.xBad,d.xBad);const closed=!!old&&old.status!=='Draft', asked=!old||qStage(old)==='Request';
    if(!d.customer&&!d.newCust)lineFail(d.typed?'“'+d.typed+'” is not in the list. Click it in the list, or click Create.':'Choose the customer.',null,'customerSearch');
    let items=d.lines.map((l,ln)=>({...l,ln})).filter(l=>l.sku||l.qty||l.price);
    const asRequest=!full&&asked&&!d.noPrice&&(!items.length||items.some(l=>l.price===''));
    if(!items.length&&!(asRequest&&(files.length||old?.drawings?.length)))lineFail('Add a product.',0,'sku');
    for(const l of items){
      if(!l.sku)lineFail('Choose the product.',l.ln,'sku');
      if(!l.qty)lineFail('Type the quantity.',l.ln,'qty');
      if(!asRequest&&!closed&&!d.noPrice&&!l.foc&&l.price==='')lineFail('Type the price.',l.ln,'price');
      if(l.photo)need(l.photo==='item'||validImage(l.photo)&&l.photo.length<400000,'The photo of line '+(l.ln+1)+' is too large. Choose a smaller one.');
      if(d.noPrice)l.price='';
      if(!Object.values(l.options).every(Boolean))lineFail('Choose every option of this product.',l.ln,'sku');
      const bad=excludedPick(state,get(state,'products',l.sku),{...l.options,...l.multi});if(bad)lineFail(excludeText(state,bad)+' cannot go together.',l.ln,'sku');
      for(const [a,v] of Object.entries(l.custom))if(!v)lineFail('Type the customer\'s request for '+(get(state,'attributes',a)?.name||'the option')+'.',l.ln,'sku');
    }
    const heads=(d.heads||[]).filter(h=>h.text).map(h=>({at:items.filter(l=>l.ln<h.at).length,kind:h.kind,text:h.text.slice(0,h.kind==='section'?120:600)})).slice(0,60), prepay=d.prepay?qty(d.prepay,'Prepayment',true):0;
    if(prepay>100)lineFail('The prepayment is between 0 and 100%.',null,'prepay');
    const same2=new Set();for(const l of items){const k=JSON.stringify([l.sku,l.options,l.multi,l.custom]);if(same2.has(k))lineFail('This product is already on another line.',l.ln,'sku');same2.add(k);}
    need(isoDate(d.date),'Enter the quotation date.');need(!d.valid||isoDate(d.valid),'Enter a valid expiration date.');need(!d.due||isoDate(d.due)&&d.due>=d.date,'The delivery date cannot be before the quotation date.');
    need(!d.referenceDate||isoDate(d.referenceDate),'Enter a valid customer PO date.');need(!d.expMonth||/^\d{4}-\d{2}$/.test(d.expMonth),'Choose the expected month.');
    const phone=d.newCust?phoneText(d.newPhone):'', drawings=[];for(const x of files)drawings.push(await drawingRead(x));
    const nid=id||key();try{if(d.paper)localStorage.setItem('ambs-qpaper',d.paper);}catch{}   // the next new quotation starts with the same format
    await commit(s=>{
      const prev=id?get(s,'sales',id):null;
      need(!id||prev&&saleEditable(prev)&&sameCloudRecord(prev,base),'Somebody changed this quotation in the meantime. Click Discard to see the newest one.');
      let partnerId, siteId=d.newCust?'':d.site;
      if(d.newCust){need(!current(s,'customers').some(c=>c.name.trim().toLowerCase()===d.newCust.toLowerCase()),d.newCust+' is already in the list: choose it there.');partnerId=key();
        add(s.partners,{id:partnerId,name:d.newCust.slice(0,120),isCompany:true,isCustomer:true,customerCode:nextCode(s,'customers'),phone,email:d.newEmail||'',active:true,address:'',mapUrl:'',at:now(),...(isSalesman()?{owner:meKey(),ownedAt:now()}:{})});}
      else partnerId=live(s,'partners',d.customer).id;
      checkedCompanySite(s,'customers',partnerId,siteId);
      const lines=items.map(l=>{const row=stockItem(s,l.sku), list=l.price===''?0:qty(l.price,'Unit price',true), foc=!!l.foc&&!d.noPrice;return {sku:l.sku,qty:componentQty(l.qty,row.unit,'Ordered quantity'),price:foc?0:list,delivered:0,
        ...(foc?{foc:true,list}:{}),desc:String(l.desc||'').slice(0,1500),...QL.details(l),...(l.photo?{photo:l.photo,...QL.layout(l)}:{}),
        ...(Object.keys(l.options).length?{options:l.options}:{}),...(Object.keys(l.multi).length?{multi:l.multi}:{}),...(Object.keys(l.custom).length?{custom:l.custom}:{})};});
      const cust=get(s,'partners',partnerId), own=prev?prev.owner:isSalesman()?meKey():cust?.owner;
      if(!prev&&isSalesman()&&!mineRow(cust)&&!cust.partial){cust.owner=meKey();cust.ownedAt=now();}   // a quotation for a floating customer makes him yours
      const sig=(ls,h)=>JSON.stringify([ls.map(l=>[l.sku,l.qty,l.price||0,l.options||{},l.multi||{},l.custom||{},l.desc||'',String(l.photo||'').length+String(l.photo||'').slice(-24),!!l.foc,l.list||0,l.picHeight,l.picPosition,l.at||0,QL.details(l)]),(h||[]).map(x=>[x.at,x.kind,x.text])]), moved=!prev||sig(prev.lines,prev.heads)!==sig(lines,heads);
      const row={...(prev||{}),id:nid,no:prev?.no||operationNo('SO'),partnerId,siteId,reference:d.reference,referenceDate:d.referenceDate,date:d.date,valid:d.valid,terms:d.terms.slice(0,120),due:d.due,notes:d.notes,salesperson:d.salesperson.slice(0,80),
        expMonth:d.expMonth,invoicePartnerId:d.invoicePartnerId||'',leadId:d.leadId||prev?.leadId,x:d.x,heads,contactPartnerId:d.contactPartnerId||'',prepay,payMethod:d.payMethod||'',tags:crmTags(d.tags),incoterm:d.incoterm||'',incotermPlace:(d.incotermPlace||'').slice(0,80),paper:Q_PAPERS.some(p=>p[0]===d.paper)&&d.paper!=='grid'?d.paper:'',specs:String(d.specs||'').slice(0,3000),shipPolicy:d.shipPolicy||'',...(Array.isArray(d.marks)?{marks:QPlace.clean(d.marks)}:{}),lines:moved?lines:prev.lines,status:prev?.status||'Draft',at:prev?.at||now(),by:prev?.by||whoami(),...(own?{owner:own}:{}),...(drawings.length?{drawings:[...(prev?.drawings||[]),...drawings].slice(0,40)}:{})};
      if(moved){delete row.bareOk;if(row.plan&&!(prev.lines.length===lines.length&&prev.lines.every((l,i)=>l.sku===lines[i].sku)))delete row.plan;}
      if(!closed){   // the status of the quotation; a sent one whose lines change goes out again as the next revision
        const talks=(prev?.talks||[]).map(t=>({...t})), via=REQ_VIA.includes(d.via)?d.via:'Other', r=talks.find(t=>t.kind==='request');
        if(!prev)talks.push({kind:'request',via,...(d.ref?{ref:d.ref.slice(0,80)}:{}),at:now(),by:whoami()});else if(r){r.via=via;if(d.ref)r.ref=d.ref.slice(0,80);else delete r.ref;}
        const was=prev?qStage(prev):'Request';row.stage=asRequest?'Request':was==='Request'||was==='Sent'&&moved?'Quotation':was;if(talks.length)row.talks=talks;
      }
      for(const k of ['contact','invoiceAddress'])delete row[k];   // written as text before the contacts became records
      for(const k of ['contactPartnerId','invoicePartnerId'])if(row[k]&&!personOf(cust,row[k],s))row[k]='';   // only people of this customer
      for(const k of ['referenceDate','valid','terms','salesperson','expMonth','invoicePartnerId','leadId','by','heads',...SALE_EXTRA])if(!row[k]||Array.isArray(row[k])&&!row[k].length)delete row[k];
      add(s.sales,row);if(get(s,'sales',nid).plan)dplanClamp(get(s,'sales',nid));
      const lead=d.leadId||prev&&(s.leads||[]).find(l=>l.salesId===id)?.id;if(lead&&!closed)leadQuoted(s,lead,row,prev?round2(salesTotal(prev)):null);
    });
    return nid;
  },

  /* ---- the page ---- */
  page(o,preset){
    const k=o?o.id:this.newKey(preset), kept=this.all().get(k), edit=saleEditable(o);
    this.key=k;this.id=o?.id||'';this.n=0;this.items=null;
    const use=edit&&kept;this.d=use?kept.d:o?this.from(o):this.blank(preset);this.base=use?kept.base:o;this.files=use&&kept.files||[];this.dirty=!!use;
    const d=this.d, a=o?escapeArg(o.id):'', draft=!o||o.status==='Draft', off=o?.status==='Cancelled', me=isSalesman(), brief=me&&draft, lead=d.leadId&&crmRow('leads',d.leadId), c=get(state,'partners',d.customer);
    const go=(t,w,cls='')=>button(t,`Quo.go('${w}')`,cls), openQty=o?o.lines.some(l=>l.qty-l.delivered>EPS):false, open=o&&['Confirmed','Partially delivered'].includes(o.status), none=!o||o.lines.every(l=>l.delivered===0), sent=o&&qStage(o)==='Sent';
    const acts=draft?[...(sent?[go('Confirm','confirm','btn-primary'),go('Send','send')]:[go('Send','send','btn-primary'),go('Confirm','confirm')]),go('Preview','preview')]:
      off?[none?button('Set to Quotation',`salesRequote(${a})`,'btn-primary'):'',go('Preview','preview')]:[...saleActs(o),go('Send','send',me?'btn-primary':''),go('Preview','preview'),none?`<button type="button" class="btn" data-keep onclick="salesStatus(${a},'Cancelled')">Cancel</button>`:''];
    const look=crmBoss()?['Document layout','docLookEdit()']:0, gear=!o?odGear([['Download PDF',"Quo.go('file')"],look]):odGear([['Download PDF',"Quo.go('file')"],look,['Duplicate',"Quo.go('copy')"],draft&&sent&&o.web?['Copy the customer link',`Web.copy(${a})`,'ok']:0,draft?['Cancel quotation',"Quo.go('lost')"]:0,open?['Partial delivery',`salesDeliver(${a})`]:0,open?['Change plan',`dplanEdit(${a})`]:0,
      !draft&&!off?['Packing list',`packingListPDF('sale',${a})`]:0,!draft&&!off?['Delivery note',`deliveryNotePDF('sale',${a})`]:0,o.lines.some((l,ln)=>l.delivered-returnedQty(o,ln)>EPS)?['Return',`returnEdit(${a})`]:0,
      open&&o.lines.some(l=>l.qty-l.delivered>EPS&&isKit(state,l.sku))?['Remove / replace parts',`salesChanges(${a})`]:0,o.status==='Partially delivered'?['Close the rest (no backorder)',`salesCloseRest(${a})`]:0,
      none&&!(o.invoices||[]).some(i=>i.status!=='Draft')?['Delete',`deleteOperation('sales',${a})`,'danger']:0]);
    const txt=v=>v?`<span>${esc(v)}</span>`:'', f=(label,name,text,html)=>odF(label,edit?html:txt(text)), day=v=>v?fmtDate(v):'', site=get(state,'locations',d.site);
    const fmt=draft?f('Paper format','paper',(Q_PAPERS.find(p=>p[0]===(d.paper||'grid'))||Q_PAPERS[0])[1],odSel('Paper format','paper',Q_PAPERS,d.paper||'grid').replace('<select ','<select onchange="Quo.paperPick(this)" ')):'';
    const left=edit?`${odF('Customer',coBox('customer','Customer',{id:d.customer||'',value:d.newCust||d.typed||'',placeholder:'Type to find a customer…'}),'is-main')}${odF('Contact',`<select class="sel" name="contactPartnerId" data-kind="person" aria-label="Contact">${this.men(d.customer,d.contactPartnerId)}</select>`)}<p class="od-addr" data-addr>${esc(this.addr(d.customer,d.contactPartnerId,d.site))}</p>
        <div data-newcust ${d.newCust?'':'hidden'}>${odF('Phone',odIn('Phone of the new customer','newPhone',d.newPhone,{extra:'inputmode="tel" maxlength="40" placeholder="e.g. 50 123 4567"'}))}</div>${odF('Project',`<select class="sel" name="site" aria-label="Project"></select>`)}${fmt}`:
      odF('Customer',c?`<button type="button" data-ok class="link-btn" onclick="App.go('customers');masterView('customers',${escapeArg(c.id)})"><b>${esc(c.name)}</b></button>`:'—','is-main')+`<p class="od-addr">${esc(this.addr(d.customer,d.contactPartnerId,d.site))}</p>`+odF('Project',txt(site?.name));
    const right=(draft?f('Expiration','valid',day(d.valid),odIn('Expiration','valid',d.valid,{type:'date'})):'')+(draft?'':f(draft?'Quotation Date':'Order Date','date',day(d.date),odIn('Quotation date','date',d.date,{type:'date'})))+
      (draft?'':f('Customer PO','reference',d.reference,odIn('Customer PO number','reference',d.reference,{extra:'maxlength="80"'}))+f('PO date','referenceDate',day(d.referenceDate),odIn('PO date','referenceDate',d.referenceDate,{type:'date'})))+
      f('Payment Terms','terms',d.terms,odIn('Payment terms','terms',d.terms,{extra:'maxlength="120" list="od-terms" placeholder="e.g. 30 days"'})+`<datalist id="od-terms">${TERMS.map(t=>`<option value="${t}">`).join('')}</datalist>`)+f(draft&&!sent?'Delivery Date':'Promised Delivery','due',day(d.due),odIn('Delivery date','due',d.due,{type:'date'}));
    const people=(state.employees||[]).filter(e=>e.active!==false&&e.department==='Sales'), draws=o?.drawings||[];
    const grp=(title,html)=>html?`<div class="od-grp"><h4>${title}</h4>${html}</div>`:'', base=salesTotal({lines:d.lines.map(l=>({qty:Number(l.qty)||0,price:Number(l.price)||0}))}), pick=(l,n,list)=>f(l,n,d[n],odSel(l,n,list.map(v=>[v,v]),d[n],''));
    const info=`<div class="od-cols od-info">${grp('Confirmation',f('Prepayment','prepay',d.prepay?d.prepay+'%':'',`<input class="inp od-pre" name="prepay" aria-label="Prepayment" type="number" min="0" max="100" step="any" placeholder="0" value="${esc(d.prepay||'')}"> % <span data-pre>${d.prepay?esc(fmt2(base*(1+VAT_DEFAULT/100)*d.prepay/100))+' AED':''}</span>`)+
          (draft&&edit?`<label class="tick"><input type="checkbox" name="noPrice" ${d.noPrice?'checked':''}> Materials only: no prices on this quotation</label>`:'')+(o?.bareOk?odF('Untreated steel',txt('Accepted in writing · '+o.bareOk.by+' · '+stamp(o.bareOk.at))):''))}
      ${grp('Sales',(draft?f('Quotation Date','date',day(d.date),odIn('Quotation date','date',d.date,{type:'date'})):'')+f('Salesperson','salesperson',d.salesperson,odIn('Salesperson','salesperson',d.salesperson,{extra:'maxlength="80" list="sales-people"'})+`<datalist id="sales-people">${people.map(e=>`<option value="${esc(e.name)}">`).join('')}</datalist>`)+
          (draft?f('Customer Reference','ref',d.ref,odIn('Customer Reference','ref',d.ref,{extra:'maxlength="80"'})):odF('Request',txt([d.via,d.ref].filter(Boolean).join(' · '))))+f('Tags','tags',d.tags,odIn('Tags','tags',d.tags,{extra:'maxlength="300" list="od-int2" placeholder="e.g. Safety nets, Urgent"'})+`<datalist id="od-int2">${crmInterests().map(t=>`<option value="${esc(t)}">`).join('')}</datalist>`)+
          (draft?f('Request came by','via',d.via,odSel('Request came by','via',REQ_VIA.map(v=>[v,v]),d.via))+(brief?'':f('Expected month','expMonth',d.expMonth,odIn('Expected month','expMonth',d.expMonth,{type:'month'}))):''))}
      ${grp('Invoicing',pick('Payment Method','payMethod',PAY_WAYS)+f('Invoice Address','invoicePartnerId',invoiceTo(d,c),`<select class="sel" name="invoicePartnerId" data-kind="person" data-type="invoice" aria-label="Invoice address">${this.men(d.customer,d.invoicePartnerId,'invoice')}</select>`)+(!draft&&!off?odF('Invoicing',txt(salesInvoiceStatus(o))):''))}
      ${grp('Delivery',pick('Incoterm','incoterm',INCOTERMS)+f('Incoterm Location','incotermPlace',d.incotermPlace,odIn('Incoterm Location','incotermPlace',d.incotermPlace,{extra:'maxlength="80"'}))+pick('Shipping Policy','shipPolicy',SHIP_POLICY)+(!draft&&!off?odF('Delivered',txt(salesProgress(o)+'%')):''))}</div>${edit?studioSlot('sales',{x:d.x},'more','grid'):studioFieldsHTML('sales',o)}`;
    const files=`${draws.length?table(['Drawing','Added',''],draws.map(x=>[`<b>${esc(x.name)}</b>`,esc([stamp(x.at),x.by].filter(Boolean).join(' · ')),`<div class="inv-acts">${okBtn('Open',`drawingOpen(${a},${escapeArg(x.id)})`)}${small('Remove',`Quo.settle().then(()=>drawingRemove(${a},${escapeArg(x.id)}))`)}</div>`])):''}
      ${o?button('Add drawings',"Quo.go('draw')",'btn-sm'):`<label class="od-file">PDF or pictures of the customer, up to 6 MB each<input class="inp" type="file" data-files multiple accept="${DRAW_ACCEPT}" aria-label="Drawings"></label><p class="od-new" data-filenames>${esc(this.files.map(x=>x.name).join(', '))}</p>`}`;
    const body=`<div class="co-smart-row">${lead?`<button type="button" data-ok class="co-smart" onclick="pipeOpen('leads',${escapeArg(lead.id)})">${ic('chart')}<span><b>1</b><small>Opportunity</small></span></button>`:''}${o?Dlv.smart(o):''}</div>
      <form class="od-form od-so" data-studio="sales:${edit?'form':'details'}" autocomplete="off" onsubmit="return false"><div class="erp-error" role="alert"></div>
      ${off?`<span class="od-ribbon is-lost">Cancelled</span>`:''}<h1 class="od-no">${esc(o?.no||'New')}${o&&draft&&qRev(o)-(sent?1:0)>0?`<small>Rev ${qRev(o)-(sent?1:0)}</small>`:''}</h1>${o?.lost?`<p class="od-lostwhy">${esc(o.lost.reason+(o.lost.note?' — '+o.lost.note:''))}</p>`:''}
      <div class="od-cols"><div>${left}</div><div>${right}</div></div>
      ${odTabs([['lines','Order Lines',this.lines(o,edit)],['info','Other Info',info],['files','Drawings'+(draws.length?` <b>${draws.length}</b>`:''),files]])}</form>
      ${o&&!draft?flowPanels('sales',o)+dplanPanel(o)+invoicesPanel(o)+returnsPanel(o)+linkedDocsPanel(o.id):''}`;
    const view=odPage(o?.no||'New',[acts.join(''),odSteps(SALE_STEPS,off?'':saleStep(o))],body,(!o?'':'<button type="button" class="btn btn-sm" onclick="salesEdit()">New</button>')+gear,this.side(o,Chat.html('sales',o)));
    view.querySelector('.od-wrap').classList.toggle('has-paper',this.sideTab(o)==='paper');setTimeout(()=>this.paper());
    if(this.splitOff&&this.splitOff!=='pending'&&this.splitOff!==k)this.splitOff='';
    if(edit&&this.sideTab(o)==='paper'&&!this.splitOff){document.body.classList.add('q-split');
      view.querySelector('.o-cp')?.insertAdjacentHTML('afterbegin',`<div class="qs-bar"><button type="button" class="btn btn-sm" data-ok onclick="App.back()">${ic('back')}Back</button><button type="button" class="btn btn-sm btn-primary" data-ok onclick="Quo.splitSave()">Save</button><button type="button" class="btn btn-sm" data-ok onclick="Quo.pause()">Keep draft</button><b class="qs-no">${esc(o?.no||'New quotation')}</b></div>`);
      {const cp=view.querySelector('.o-cp'), fh=view.querySelector('.o-form-header');if(cp&&fh)cp.querySelector('.o-cp-actions')?cp.insertBefore(fh,cp.querySelector('.o-cp-actions')):cp.append(fh);}}   // Send, Confirm, Preview and the steps sit small in the middle of the top bar
    if(edit){view.querySelector('.o-bc').insertAdjacentHTML('afterend',`<span id="od-dirty" class="od-dirty"><button type="button" class="btn btn-sm btn-primary" onclick="Quo.save().catch(()=>{})">Save</button><button type="button" class="btn btn-sm" data-ok onclick="Quo.pause()">Keep draft</button><button type="button" class="btn btn-sm" data-ok onclick="Quo.discard()">Discard</button></span>`);this.wire(view.querySelector('form.od-so'));}
    if(use)App.editing=true;this.mark();studioApply(view.querySelector('form.od-so'));
    return view;
  },
  /* the people (or the invoice addresses) of the customer, to choose one */
  men(id,v,type='contact'){const c=id&&get(state,'partners',id), l=c?contactPeople(c).filter(p=>type==='invoice'?['invoice','other'].includes(p.type):(p.type||'contact')==='contact'):[];
    return `<option value="">${type==='invoice'?'The customer’s own address':'No contact person'}</option>`+l.map(p=>`<option value="${esc(p.id)}"${p.id===v?' selected':''}>${esc(type==='invoice'?[ctNamed(p)&&p.name,ctAddress(p)].filter(Boolean).join(', ')||p.name:p.name+(p.job?' · '+p.job:''))}</option>`).join('');},
  addr(id,man,site){const c=id&&get(state,'partners',id), to=c&&!site&&contactForText(c,'delivery'), who=personOf(c,man)?.name;return !c?'':[who&&'Attention: '+who,c.address,c.country&&!(c.address||'').includes(c.country)?c.country:''].filter(Boolean).join(', ')+(to?'\nDeliver to: '+to:'');},
  incl:()=>crmStore.get('incl','')==='1',
  tax(v){crmStore.set('incl',v?'1':'');document.querySelectorAll('.od-tax button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===v));const f=this.form();if(f)this.count(f);else crmDraw();},
  amount(v){return fmt2(round2(v*(this.incl()?1+VAT_DEFAULT/100:1)));},
  /* the products with the sections and notes between them */
  mix:(lines,heads,line,head)=>{let out='';for(let i=0;i<=lines.length;i++){for(const h of heads||[])if(Math.min(h.at,lines.length)===i)out+=head(h);if(i<lines.length)out+=line(lines[i]);}return out;},
  head(h){return `<tr data-head="${h.kind}" class="od-h is-${h.kind}"><td class="od-p" colspan="6"><i class="od-grip" title="Pull to move"></i><input class="inp" name="h${this.n++}" aria-label="${h.kind==='section'?'Section':'Note'}" maxlength="${h.kind==='section'?120:600}" placeholder="${h.kind==='section'?'e.g. Safety nets':'Type a note…'}" value="${esc(h.text||'')}"></td><td class="od-del"><button type="button" class="od-x" aria-label="Remove this line" title="Remove" onclick="Quo.remove(this)">${ic('trash')}</button></td></tr>`;},
  addHead(kind){const body=this.form().querySelector('.od-lines tbody'), last=this.rows().pop();if(last&&!fieldValue(last,'sku')&&this.rows().length>1)last.remove();body.insertAdjacentHTML('beforeend',this.head({kind}));body.lastElementChild.querySelector('input').focus();this.touch();},
  lines(o,edit){
    const d=this.d, draft=!o||o.status==='Draft', specs=edit&&draft?`<div data-specs ${Q_EXTRA[d.paper]?'':'hidden'}><b class="od-new">${(Q_EXTRA[d.paper]||Q_EXTRA.specs)[0]}</b><textarea class="inp od-area" name="specs" rows="6" maxlength="3000" aria-label="System specs" placeholder="${(Q_EXTRA[d.paper]||Q_EXTRA.specs)[1]}">${esc(d.specs||'')}</textarea></div>`:'', note=edit?`<textarea class="inp od-area" name="notes" rows="3" aria-label="Terms and conditions" placeholder="Terms and conditions, or a note for the customer…">${esc(d.notes)}</textarea>`:`<p class="od-terms">${esc(d.notes)}</p>`;
    const tax=`<div class="od-tax" role="group" aria-label="Amounts">${[['','Tax Excl.'],['1','Tax Incl.']].map(([v,l])=>`<button type="button" data-ok data-v="${v}" class="${(v==='1')===this.incl()?'on':''}" onclick="Quo.tax(${v==='1'})">${l}</button>`).join('')}</div>`, total=`<div class="od-foot"><div>${specs}${note}</div><dl class="od-total" data-total>${this.total(d.lines,d.noPrice,o)}</dl></div>`;
    if(edit)return `<table class="od-lines is-edit"><thead><tr><th>Product</th><th class="num">Quantity</th><th>Unit</th><th class="num">Unit price</th><th>Taxes</th><th class="num">Amount</th><th></th></tr></thead><tbody>${this.mix(d.lines.length?d.lines:[{}],d.heads,l=>this.row(l),h=>this.head(h))}</tbody></table>
      <div class="od-addl"><button type="button" class="link-btn" onclick="Quo.add()">Add Line</button><button type="button" class="link-btn" onclick="Quo.catalog()">Catalog</button><details class="od-more" onclick="if(event.target.closest('button'))this.open=false"><summary>More</summary><div><button type="button" class="link-btn" onclick="Quo.addHead('section')">Add Section</button><button type="button" class="link-btn" onclick="Quo.addHead('note')">Add Note</button></div></details>${tax}</div>${total}`;
    return `<table class="od-lines"><thead><tr><th>Product</th><th class="num">Quantity</th>${draft?'':'<th class="num">Delivered</th>'}<th class="num">Unit price</th><th>Taxes</th><th class="num">Amount</th></tr></thead><tbody>${this.mix(o.lines,o.heads,l=>{const u=item(state,l.sku)?.unit;
      const more=[l.options||l.multi?optText(state,l):'',String(l.desc||'').replace(/\*/g,''),l.foc?'FOC (free of charge)':'',(l.changes||[]).map(x=>changeText(state,x)).join('; '),l.dropped?'No backorder: '+qfmt(l.dropped,u)+' not delivered':''].filter(Boolean).join(' · ');
      return `<tr><td class="od-p"><b>${esc(labelOf(state,l.sku))}</b>${more?`<small>${esc(more)}</small>`:''}</td><td class="num" data-h="Quantity">${esc(qfmt(l.qty,u))}</td>${draft?'':`<td class="num" data-h="Delivered">${esc(qfmt(l.delivered,u))}</td>`}<td class="num" data-h="Unit price">${l.price?fmt2(l.price):'—'}</td><td data-h="Taxes">${l.price?'5%':''}</td><td class="num" data-h="Amount">${l.price?this.amount(l.price*l.qty):'—'}</td></tr>`;},h=>`<tr class="od-h is-${h.kind}"><td colspan="${draft?5:6}">${esc(h.text)}</td></tr>`)||'<tr><td colspan="6" class="od-new">No products yet.</td></tr>'}</tbody></table><div class="od-addl">${tax}</div>${total}`;
  },
  row(l={}){const n='l'+(this.n++), it=l.sku&&item(state,l.sku);this.items=this.items||pair(skus().filter(sellOk));const items=l.sku&&!this.items.some(x=>x[0]===l.sku)?[...this.items,[l.sku,labelOf(state,l.sku)]]:this.items;
    return `<tr data-line${l.sku?'':' data-new-line'}><td class="od-p"><i class="od-grip" title="Pull to move"></i>${searchable('Product',n+'_sku',items,l.sku||'')}<small data-stock>${esc(this.stock(l.sku))}</small><div data-sopts>${l.sku?salesOptionPickers(l.sku,{...(l.options||{}),...(l.multi||{})},l.custom):''}</div>${QL.html(n,l)}</td>
      <td class="num" data-h="Quantity"><input class="inp" name="${n}_qty" aria-label="Quantity" type="number" min="0" step="any" inputmode="decimal" value="${esc(l.qty??'')}"></td><td data-h="Unit" data-unit>${esc(it?.unit||'')}</td>
      <td class="num" data-h="Unit price"><input class="inp" name="${n}_price" aria-label="Unit price" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(l.price??'')}"${l.price?' data-auto="0"':''}></td><td data-h="Taxes" data-tax></td><td class="num" data-h="Amount"><output data-lt></output></td>
      <td class="od-del"><button type="button" class="od-x" aria-label="Remove this product" title="Remove" onclick="Quo.remove(this)">${ic('trash')}</button></td></tr>`;},
  stock(sku){if(!sku)return '';if(isKit(state,sku)||isService(sku))return '';const u=item(state,sku)?.unit, n=physical(state,sku);return n>EPS?qfmt(n,u)+' in stock':'Not in stock';},
  total(lines,off,o){
    const sum=off?0:round2(lines.reduce((n,l)=>n+(l.foc?0:(Number(l.qty)||0)*(Number(l.price)||0)),0)), vat=round2(sum*VAT_DEFAULT/100);
    let m='';if(sum&&!isSalesman()){const rows=lines.filter(l=>l.sku&&Number(l.qty)>0).map(l=>({...l,qty:Number(l.qty),price:l.foc?0:Number(l.price)||0}));try{const x=salesMargin(state,{lines:rows});if(!x.missing)m=`<div class="od-margin"><dt>Margin</dt><dd>${fmt2(x.margin)} (${nfmt(x.margin/sum*100,1)}%)</dd></div>`;}catch{}}
    return off?'<div><dt>Materials only</dt><dd>no prices</dd></div>':`<div><dt>Untaxed amount</dt><dd>${fmt2(sum)} AED</dd></div><div><dt>VAT 5%</dt><dd>${fmt2(vat)} AED</dd></div><div class="sum"><dt>Total</dt><dd>${fmt2(round2(sum+vat))} AED</dd></div>${m}`;},

  /* ---- typing on it ---- */
  wire(f){
    const box=f.querySelector('[data-pick=customer]');if(this.d.newCust){box.dataset.made=this.d.newCust;f.elements.customerSearch.value=this.d.newCust;f.elements.customerSearch.defaultValue=this.d.newCust;}
    else if(this.d.typed)f.elements.customerSearch.value=this.d.typed;
    this.drag(f.querySelector('.od-lines tbody'));
    wirePicks(f);wireCompanySite(f,'customers','customer','site',this.d.site);const cust=()=>get(state,'partners',f.elements.customer.value);subBox(f.elements.site,{cust,make:()=>coNow(box)})._late=true;
    for(const n of ['contactPartnerId','invoicePartnerId'])if(f.elements[n])subBox(f.elements[n],{cust,make:()=>coNow(box)});
    f.elements.customer.addEventListener('change',()=>{const id=f.elements.customer.value, c=get(state,'partners',id);
      if(id||valOf(f,'customerSearch')!==box.dataset.made){delete box.dataset.made;f.querySelector('[data-newcust]').hidden=true;}
      const man=f.elements.contactPartnerId;if(man){man.innerHTML=this.men(id,box._person?.id||'');man.dispatchEvent(new Event('change',{bubbles:true}));}
      const inv=f.elements.invoicePartnerId;if(inv){inv.innerHTML=this.men(id,contactFor(c,'invoice')?.id||'','invoice');inv.dispatchEvent(new Event('change',{bubbles:true}));}
      $('[data-addr]',f).textContent=this.addr(id,man?.value);if(!c)return;const t=f.elements.terms, last=state.sales.filter(o=>o.partnerId===id&&!o.masked).sort(dateSort)[0], v=c.paymentTerms||last?.terms||'';if(t&&(!t.value||t.dataset.auto)){t.value=v;t.dataset.auto='1';}
      const sites=[...f.elements.site.options].filter(o=>o.value);if(sites.length===1)f.elements.site.value=sites[0].value;addr();});
    const addr=()=>{$('[data-addr]',f).textContent=this.addr(f.elements.customer.value,f.elements.contactPartnerId?.value,f.elements.site.value);};f.elements.site.addEventListener('change',addr);f.elements.contactPartnerId?.addEventListener('change',addr);
    f.addEventListener('input',e=>{const n=e.target.name||'';if(e.target.matches('[data-auto-height]')){e.target.dataset.autoHeight='0';e.target.closest('label').querySelector('output').textContent=e.target.value+' px';QPlace.fromSlider(e.target);this.touch();return;}
      if(n.endsWith('_price'))e.target.dataset.auto=e.target.value===''?'':'0';if(n==='terms')delete e.target.dataset.auto;
      e.target.closest('.is-bad,td')?.querySelectorAll('.field-err').forEach(x=>x.remove());if(e.isTrusted||n)this.touch();this.count(f);});
    f.addEventListener('change',e=>{const n=e.target.name||'', tr=e.target.closest('tr[data-line]');
      if(e.target.matches('[data-qlpic]')){QL.upload(e.target);return;}
      if(e.target.matches('[data-files]')){this.files=[...this.files,...e.target.files];$('[data-filenames]',f).textContent=this.files.map(x=>x.name).join(', ');e.target.value='';}
      if(n.endsWith('_sku')){tr.querySelector('[data-sopts]').innerHTML=salesOptionPickers(e.target.value);tr.querySelector('[data-unit]').textContent=item(state,e.target.value)?.unit||'';tr.querySelector('[data-stock]').textContent=this.stock(e.target.value);const q=tr.querySelector('[name$=_qty]');if(e.target.value&&!q.value)q.value=1;
        // a product is chosen: go to its quantity, and the next empty line is already there
        QL.fill(tr,e.target.value);
        if(e.target.value&&!_modalStack&&!Mobile.on()){if(tr===tr.parentNode.lastElementChild)this.add({},true);setTimeout(()=>{if(q.isConnected&&!_modalStack){q.focus();q.select();}});}}
      const opt=e.target.closest('[data-sopt]');if(opt){const b=opt.closest('[data-sopts]').querySelector(`[data-custom-for="${opt.dataset.sopt}"]`);if(b){const v=opt.tagName==='SELECT'?opt.value:opt.querySelector('input:checked')?.value;b.hidden=!b.dataset.customIds.split(' ').includes(v);}}
      if(tr){const p=tr.querySelector('[name$=_price]');if(e.target!==p&&p.dataset.auto!=='0'&&(p.value===''||p.dataset.auto==='1')){const sku=fieldValue(tr,'sku'), o=readOptionControls(tr,'sopt'), v=sku?salesPriceOf(state,sku,o.options,o.multi):null;if(v!=null){p.value=v;p.dataset.auto='1';}}}
      this.touch();this.count(f);});
    f.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();this.save().catch(()=>{});}
      if(e.key==='Enter'&&e.target.matches('input')&&!e.defaultPrevented){e.preventDefault();const tr=e.target.closest('tr[data-line]');if(tr&&/_(qty|price)$/.test(e.target.name)){const next=tr.nextElementSibling;next?next.querySelector('input').focus():this.add();}}});
    this.count(f);
  },
  /* pull a line by its handle to another place */
  drag(body){body.addEventListener('pointerdown',e=>{const g=e.target.closest('.od-grip');if(!g||e.button)return;e.preventDefault();const tr=g.closest('tr');let moved=false;tr.classList.add('is-drag');g.setPointerCapture(e.pointerId);
    g.onpointermove=m=>{const over=[...body.children].find(x=>{const r=x.getBoundingClientRect();return x!==tr&&m.clientY>r.top&&m.clientY<r.bottom;});if(!over)return;const r=over.getBoundingClientRect(), after=m.clientY>r.top+r.height/2, at=after?over.nextSibling:over;if(at!==tr&&at!==tr.nextSibling){body.insertBefore(tr,at);moved=true;}};
    g.onpointerup=g.onpointercancel=()=>{g.onpointermove=g.onpointerup=g.onpointercancel=null;tr.classList.remove('is-drag');if(moved){this.touch();this.count();}};});},
  count(f=this.form()){const off=checked(f,'noPrice');
    for(const tr of this.rows(f)){const p=tr.querySelector('[name$=_price]'), foc=QL.foc(tr), v=round2((Number(fieldValue(tr,'qty'))||0)*(Number(p.value)||0));p.disabled=off;tr.querySelector('[data-lt]').textContent=off||!fieldValue(tr,'sku')?'':foc?'FOC':this.amount(v);QL.show(tr);tr.querySelector('[data-tax]').textContent=off||!fieldValue(tr,'sku')?'':'5%';}
    {const p=$('[data-pre]',f), n=Number(valOf(f,'prepay'))||0;if(p)p.textContent=n&&!off?fmt2(this.rows(f).reduce((s,tr)=>s+(QL.foc(tr)?0:(Number(fieldValue(tr,'qty'))||0)*(Number(fieldValue(tr,'price'))||0)),0)*(1+VAT_DEFAULT/100)*n/100)+' AED':'';}
    $('[data-total]',f).innerHTML=this.total(this.rows(f).map(tr=>({sku:fieldValue(tr,'sku'),qty:fieldValue(tr,'qty'),price:fieldValue(tr,'price'),foc:QL.foc(tr),...readOptionControls(tr,'sopt')})),off);},
  add(l,quiet){const f=this.form(), body=f.querySelector('.od-lines tbody'), last=body.lastElementChild;
    if(!l&&last?.dataset.line!=null&&!fieldValue(last,'sku')){last.querySelector('input').focus();return last;}
    body.insertAdjacentHTML('beforeend',this.row(l));const tr=body.lastElementChild;wirePicks(tr);if(!quiet)tr.querySelector('input').focus();this.count(f);return tr;},
  remove(b){const tr=b.closest('tr'), body=tr.parentNode;tr.remove();if(!this.rows().length)this.add(undefined,true);this.touch();this.count();},
  /* the products as pictures: + puts one on the quotation */
  catalog(){
    const ids=[...current(state,'products'),...current(state,'variants'),...current(state,'parts'),...current(state,'materials')].filter(r=>{if(!sellOk(r))return false;try{stockItem(state,r.id);return true;}catch{return false;}});
    const b=openModal(`<div class="modal-head"><h3>Catalog</h3><button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div><div class="modal-body"><label class="od-find">${ic('search')}<input class="inp" type="search" aria-label="Search the catalog" placeholder="Search a product…"></label><div class="od-cat"></div></div>
      <div class="modal-foot"><button type="button" class="btn btn-primary" onclick="closeModal()">Back to the quotation</button></div>`,'lg'), grid=$('.od-cat',b), box=$('input',b);
    const of=sku=>this.rows().find(tr=>fieldValue(tr,'sku')===sku), have=sku=>this.rows().filter(tr=>fieldValue(tr,'sku')===sku).reduce((n,tr)=>n+(Number(fieldValue(tr,'qty'))||0),0);
    const foot=sku=>{const n=have(sku);return n?`<button type="button" data-n="-1" aria-label="One less">−</button><b>${esc(nfmt(n,3))}</b><button type="button" data-n="1" aria-label="One more">+</button>`:'<button type="button" class="is-add" data-n="1">Add</button>';};
    const draw=()=>{const w=box.value.toLowerCase().split(/\s+/).filter(Boolean), hit=ids.filter(r=>w.every(x=>label(r).toLowerCase().includes(x))).slice(0,80);
      grid.innerHTML=hit.map(r=>{const p=salesPriceOf(state,r.id);return `<div class="od-ci" data-sku="${esc(r.id)}">${recordPicture(item(state,r.id),'')}<div><b>${esc(r.name)}</b><small>${esc(r.code||'')}</small><span>${p!=null?fmt2(p)+' AED':'No price'}</span><small>${esc(this.stock(r.id))}</small></div><footer>${foot(r.id)}</footer></div>`;}).join('')||'<p class="od-new">Nothing found.</p>';};
    grid.onclick=e=>{const x=e.target.closest('[data-n]');if(!x)return;const card=x.closest('.od-ci'), sku=card.dataset.sku;let tr=of(sku);
      if(!tr){const free=this.rows().find(t=>!fieldValue(t,'sku')&&!fieldValue(t,'qty'));free?.remove();tr=this.add({sku,qty:1},true);tr.setAttribute('data-new-line','');const h=tr.querySelector('input[type=hidden]');h.dispatchEvent(new Event('change',{bubbles:true}));}
      else{const q=tr.querySelector('[name$=_qty]'), v=(Number(q.value)||0)+Number(x.dataset.n);if(v<=0){tr.remove();if(!this.rows().length)this.add(undefined,true);}else q.value=String(roundMeasured(v));this.touch();this.count();}
      $('footer',card).innerHTML=foot(sku);};
    box.oninput=draw;draw();if(!matchMedia('(hover:none)').matches)box.focus();
  },
  /* quotations that could not be saved yet */
  open(k){
    const e=this.all().get(k);if(!e||e.saving)return toast('This quotation is being saved or is no longer available.','warn');
    if(e.id)return salesView(e.id);
    salesNew({draftKey:k,leadId:e.d.leadId,partnerId:e.d.customer});
  }
};
for(const e of ['pagehide','visibilitychange'])addEventListener(e,()=>{if(e==='pagehide'||document.hidden)Quo.keep();},true);
/* a new quotation (the first argument is an existing one, kept for older callers) */
function salesEdit(id,mode,preset){if(id)return pipeOpen('sales',id);
  document.querySelectorAll('.modal-back').forEach(b=>closeModal(b));App.show('sales','salesNew',{...preset,draftKey:preset?.draftKey||'new:'+key()});App.render();scrollTo(0,0);}
function salesNew(preset){if(!App.recordRendering)return salesEdit('','',preset);_odTab='';return Quo.page(null,preset||{});}
function salesView(id){const o=get(state,'sales',id);
  if(!o||o.masked){if(!App.recordRendering)return toast('This quotation no longer exists.','warn');throw Error('gone');}
  return App.recordRendering?Quo.page(o):pipeOpen('sales',id);}

/* ================= The list ================= */
const SAL_TABS=[['','All'],['quo','Quotations'],['ord','Sales Orders'],['inv','To Invoice'],['late','Late']];
const SAL_MORE={Request:'Without prices',Quotation:'To send',Sent:'Quotation Sent',Confirmed:'To deliver','Partially delivered':'Partly delivered',Delivered:'Delivered',Cancelled:'Cancelled'};
const Sal={tab:'',set(t){this.tab=t;if(App.route==='quotations'&&oneList())return Lists.set('quotations','tab',{quo:'open',ord:'won',Quotation:'open',Sent:'sent',Confirmed:'won','Partially delivered':'won',Delivered:'won',Cancelled:'off'}[t]||t);if(App.route==='sales'&&!App.record)App.render();}};
const salLate=o=>SALES_OPEN.includes(o.status)&&o.due&&o.due<todayISO();
const salPick=(o,t)=>!t||(t==='quo'?o.status==='Draft':t==='ord'?!['Draft','Cancelled'].includes(o.status):t==='late'?salLate(o):t==='inv'?salesInvoiceStatus(o)==='To invoice':QUOTE_STAGES.includes(t)?qStage(o)===t:o.status===t);
function salList(){
  const all=seen(state.sales).slice().sort(dateSort), t=Sal.tab, me=isSalesman(), ord=['ord','inv','late','Confirmed','Partially delivered','Delivered'].includes(t);
  const tabs=[...SAL_TABS.filter(([k])=>!(me&&k==='inv')&&(k!=='late'||all.some(salLate))),...(SAL_MORE[t]?[[t,SAL_MORE[t]]]:[])].map(([k,l])=>`<button type="button" data-ok class="mv-tab${k==='late'?' mv-tab-bad':''}${t===k?' on':''}" onclick="Sal.set('${k}')">${esc(l)} <b>${all.filter(o=>salPick(o,k)).length}</b></button>`).join('');
  const rows=all.filter(o=>salPick(o,t)), dash='<span class="sub">—</span>';
  return `<section class="card erp-table" id="sal-list" data-studio="sales:list"><div class="card-head"><div class="card-title">${esc([...SAL_TABS,...Object.entries(SAL_MORE)].find(x=>x[0]===t)?.[1]||'All')}</div></div><div class="mv-tabs">${tabs}</div>
    ${table(['Number','Creation date','Customer','Salesperson',...(ord?['Delivered','Deliver by']:['Activity']),'Total (AED)','Status',...(ord&&!me?['']:[])],rows.map(o=>{
      const a=escapeArg(o.id), c=get(state,'partners',o.partnerId), site=get(state,'locations',o.siteId), total=salesTotal(o), pct=salesProgress(o), h=o.status==='Draft'?Act.home('sales',o.id):null;
      return [cell(o.no,o.reference||'')+openBtn(`salesView(${a})`),`<span class="mv-date">${esc(fmtDate(o.date))}</span>`,cell(c?.name||'—',site?.name&&site.name!==c?.name?site.name:''),esc(o.salesperson||ownerLabel(crmOwnerOf(o))||'—'),
        ...(ord?[`<div class="dsp-qty"><b>${pct}%</b><div class="dsp-bar"><i style="width:${pct}%"></i></div></div>`,o.due?(salLate(o)?`<span class="sales-late">${esc(fmtDate(o.due))}<small> late</small></span>`:esc(fmtDate(o.due))):dash]:
          [h?`<span class="od-actc">${actButton('sales',o.id,h.r.next,h.r.nextWhat)}<span>${esc(h.r.next?Act.split(h.r.nextWhat).type+' · '+fmtDate(h.r.next):'')}</span></span>`:dash]),
        total?`<b class="num">${fmt2(round2(total+salesVat(o)))}</b>`:dash,`<div class="sal-st">${saleChip(o)}${!me&&salesInvoiceStatus(o)==='To invoice'?'<small class="sub">To invoice</small>':''}</div>`,...(ord&&!me?[`<div class="inv-acts">${(saleActs(o)[0]||'').replace('class="btn ','class="btn btn-sm ')}</div>`]:[])];
    }),t?'Nothing here.':'Nothing yet. Click “New” to make a quotation.',rows.map(o=>[o.no,o.reference,get(state,'partners',o.partnerId)?.name,...o.lines.map(l=>labelOf(state,l.sku))].join(' ')))}</section>`;
}
function salesPage(){
  const deliveries=isSalesman()?[]:state.events.filter(e=>e.type==='Sales delivery'), ord=Sal.tab==='ord'&&!isSalesman();
  return head('Sales',TITLES.sales,Example.button(),button('New','salesEdit()','btn-primary','plus'))+salList()+(ord?dplanSchedule():'')+
    (ord&&deliveries.length?`<details class="mv-legacy"><summary>Deliveries made for sales orders (${deliveries.length})</summary>${panel('Sales deliveries',eventsTable(deliveries))}</details>`:'');
}
