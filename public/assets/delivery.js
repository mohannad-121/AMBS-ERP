/* The delivery of a sales order the way Odoo does it (Dec 2026): a Delivery button with a truck stands on the quotation as soon as it is
   sent (Draft), and turns Waiting or Ready by itself when the order is confirmed. It opens the delivery: where it goes, what is ordered,
   what can leave now, Validate, a backorder for the rest, and the delivery note beside it.
   Nothing new is stored: a delivery is an open part of the order (its scheduled deliveries and trucks), or a delivery that was made
   (the stock movement). `out` on a movement keeps its number: WH/OUT/2026-0003, then WH/OUT/2026-0003-2 for the backorder. */
'use strict';
const DLV_ST=[['Draft','Draft'],['Waiting','Waiting'],['Ready','Ready'],['Done','Done']];
const Dlv={
  q:{},src:{},shot:null,
  /* how much of every order line left with a delivery that was made */
  sent(o,ev){return o.lines.map((l,i)=>ev.lineQty?+ev.lineQty[i]||0:(ev.kitSets?.[l.sku]||0)+ev.lines.filter(x=>x.sku===l.sku&&!x.kit&&x.delta<0).reduce((n,x)=>n-x.delta,0));},
  /* the deliveries of an order: made, on a truck, still to make. k is how one is called: a movement, t:a trip, a scheduled delivery or rest */
  rows(o,s=state){
    if(!o||o.masked||!(o.lines||[]).length)return [];
    const out=[];
    if(o.status==='Draft'){if(qStage(o)==='Sent')out.push({k:'rest',st:'Draft',date:o.due||'',amt:o.lines.map(l=>l.qty)});}
    else{
      for(const e of s.events.filter(e=>e.type==='Sales delivery'&&e.salesId===o.id).sort((a,b)=>String(a.at).localeCompare(String(b.at))))
        out.push({k:e.id,st:'Done',ev:e,out:e.out||0,date:String(e.at).slice(0,10),amt:this.sent(o,e),trip:s.trips.find(t=>t.id===e.tripId||t.salesId===o.id&&e.reference&&t.no===e.reference)||null});
      if(dplanOpen(o)){
        const left=o.lines.map((l,i)=>dplanLeft(o,i)), plan=dplanRows(o).sort((a,b)=>(a.rest?1:0)-(b.rest?1:0)||String(a.d.date).localeCompare(String(b.d.date)))
          .map(r=>({k:r.d.id||'rest',date:r.d.date||'',note:r.d.note||'',amt:o.lines.map((l,i)=>r.d.lines.filter(x=>x.ln===i).reduce((n,x)=>n+x.qty,0))}));
        const trucks=s.trips.filter(t=>t.salesId===o.id&&tripOpen(t)).sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.no).localeCompare(String(b.no))).map(t=>{
          const amt=left.map((n,i)=>Math.min(n,Array.isArray(t.qtys)?+t.qtys[i]||0:n));
          amt.forEach((q,i)=>{left[i]-=q;for(const p of [...plan].sort((a,b)=>(b.k===t.planId)-(a.k===t.planId))){const n=Math.min(p.amt[i],q);p.amt[i]=roundMeasured(p.amt[i]-n);q-=n;}});
          return {k:'t:'+t.id,plan:t.planId||'rest',trip:t,date:t.date||'',amt};});
        const some=r=>r.amt.some(n=>n>EPS);
        for(const r of [...trucks.filter(some),...plan.filter(some)])out.push({st:'Open',...r});
      }
    }
    const used=new Set(out.map(r=>r.out).filter(Boolean));let n=0;
    for(const r of out){if(!r.out){do n++;while(used.has(n));r.out=n;}r.no=this.no(o,r.out);}
    return out;
  },
  no:(o,n)=>'WH/OUT/'+String(o.no||'').replace(/^SO-/,'')+(n>1?'-'+n:''),
  /* the number the next movement of this order gets */
  out(s,o,k=''){const list=this.rows(o,s);return (list.find(r=>r.k===k)||list.find(r=>r.st==='Open'&&!r.trip)||list.find(r=>r.st==='Open'))?.out||1;},
  /* Ready: everything is in the store; Waiting: something is short */
  state(o,r,alloc){if(r.st!=='Open')return r.st;return this.short(o,r,alloc).length?'Waiting':'Ready';},
  short(o,r,alloc=dplanAllocation()){return r.st==='Open'?alloc.get(o.id+'|'+(r.plan||r.k))||[]:[];},
  chip(st,trip){return st==='Ready'&&trip?.status==='On the way'?statusChip('info','On the way'):statusChip({Draft:'neutral',Waiting:'warn',Ready:'info',Done:'ok'}[st],st);},
  find(o,k){
    const list=this.rows(o), r=list.find(x=>x.k===k);if(r||!k)return r||(list.length===1?list[0]:null);
    const t=k.startsWith('t:')&&get(state,'trips',k.slice(2));                             // its truck arrived, or somebody validated it meanwhile
    return (t?list.find(x=>x.trip?.id===t.id):null)||(k==='rest'&&list.filter(x=>x.st==='Done').pop())||list[list.length-1]||null;},
  forTrip(t){return this.rows(get(state,'sales',t.salesId)).find(r=>r.trip?.id===t.id)||null;},

  /* ---- on the order ---- */
  smart(o){
    const list=this.rows(o);if(!list.length)return '';
    const one=list.length===1?this.state(o,list[0]):'';
    return `<button type="button" data-ok class="co-smart" title="Open the delivery${one?'':' list'}" onclick="deliveryView(${escapeArg(o.id)})">${ic('truck')}<span><b>${list.length}</b><small>${one?'Delivery · '+one:'Deliveries'}</small></span></button>`;},
  table(o){
    const alloc=dplanAllocation();
    return table(['Reference','Date','Products','Driver','Status'],this.rows(o).map(r=>[`<b>${esc(r.no)}</b>`+openBtn(`deliveryView(${escapeArg(o.id)},${escapeArg(r.k)})`),esc(r.date?fmtDate(r.date):'—'),
      esc(o.lines.map((l,i)=>r.amt[i]>EPS?labelOf(state,l.sku)+' × '+qfmt(r.amt[i],item(state,l.sku)?.unit):'').filter(Boolean).join(', ')),esc(get(state,'drivers',r.trip?.driverId)?.name||'—'),this.chip(this.state(o,r,alloc),r.trip)]));},

  /* ---- the delivery itself ---- */
  open(id,k=''){
    const o=get(state,'sales',id);if(!o||o.masked)return toast('This order no longer exists.','warn');
    if(!this.rows(o).length)return toast('There is no delivery on this order yet. Send the quotation first.','warn');
    _odTab='';document.querySelectorAll('.modal-back').forEach(b=>closeModal(b));Mobile.closeMore();
    const go=()=>{App.show(isOps()||App.route==='deliveries'?'deliveries':'sales','deliveryView',id,k);App.render();scrollTo(0,0);};
    return Quo.form()?Quo.settle().then(go,()=>{}):go();},
  source(o,r){
    const key=o.id+r.k, sources=custody(), h=homeLocation(state), out=h&&flowSteps(state,h.id,'outSteps')>1&&state.locations.find(x=>x.parentId===h.id&&x.role==='output');
    if(r.ev)return r.ev.lines.find(l=>l.delta<0)?.location||'';
    return r.trip?.fromLocation||this.src[key]||(out?out.id:bestSource(o.lines.map((l,i)=>({sku:l.sku,qty:r.amt[i]})).filter(x=>x.qty>EPS))||sources[0]?.id||'');},
  /* what can leave now, until somebody types another quantity */
  qty(o,r){
    if(r.st!=='Open'||r.trip)return r.amt;const typed=this.q[o.id+r.k]||{}, from=this.source(o,r);
    return r.amt.map((n,i)=>typed[i]??(n>EPS?shipMost(o.lines[i],n,from):0)).map(n=>Number(n)||0);},
  type(el,id,k,i){(this.q[id+k]||(this.q[id+k]={}))[i]=el.value===''?0:Number(el.value);this.soon();},
  from(el,id,k){this.src[id+k]=el.value;delete this.q[id+k];App.render();},
  page(o,k){
    if(k==='all'||!k&&this.rows(o).length>1)return infoModal('Deliveries · '+o.no,this.table(o),this.back(o));
    const r=this.find(o,k);if(!r)throw Error('gone');
    const A=`${escapeArg(o.id)},${escapeArg(r.k)}`, st=this.state(o,r), done=st==='Done', draft=st==='Draft', open=r.st==='Open', me=isSalesman(), c=get(state,'partners',o.partnerId), short=this.short(o,r), q=this.qty(o,r),
      from=this.source(o,r), type=open&&!r.trip&&!me, sources=custody(), prev=this.rows(o).filter(x=>x.st==='Done'&&x.out<r.out).pop(), driver=get(state,'drivers',r.trip?.driverId), txt=v=>v?`<span>${esc(v)}</span>`:'';
    const trip=r.trip&&!me?button('Trip '+r.trip.no+' · '+r.trip.status,`tripView(${escapeArg(r.trip.id)})`,open?'btn-primary':''):'';
    const acts=[trip,type?button('Validate',`Dlv.validate(${A})`,st==='Ready'?'btn-primary':'','ok'):'',type&&truckRows(o).some(x=>x.key===r.k)?button('Assign driver',`assignDelivery('sale',${escapeArg(o.id)},'',${escapeArg(r.k)})`):'',
      `<button type="button" class="btn" data-ok onclick="Dlv.print(${A})">Print</button>`,done&&!me&&o.lines.some((l,ln)=>l.delivered-returnedQty(o,ln)>EPS)?button('Return',`returnEdit(${escapeArg(o.id)})`):''];
    const info=deliveryInfo('sale',o), to=[get(state,'locations',o.siteId)?.name||c?.name,info.location&&!info.location.startsWith(get(state,'locations',o.siteId)?.name||'\n')?info.location:info.location.replace(/^[^,]*,\s*/,'')].filter(uniqText).join('\n');
    const left=odF('Delivery Address',c?`<div><button type="button" data-ok class="link-btn" onclick="App.go('customers');masterView('customers',${escapeArg(c.id)})"><b>${esc(c.name)}</b></button><p class="dn-to">${esc(to)}</p></div>`:'—','is-main')+
      odF('Operation Type',txt('Delivery Orders'))+(draft?'':odF('Source Location',type&&sources.length>1?`<select class="sel" aria-label="Source Location" onchange="Dlv.from(this,${A})">${locOptions().map(([v,l])=>`<option value="${esc(v)}"${v===from?' selected':''}>${esc(l)}</option>`).join('')}</select>`:txt(locName(state,from))))+
      (prev?odF('Back Order of',`<button type="button" data-ok class="link-btn" onclick="deliveryView(${escapeArg(o.id)},${escapeArg(prev.k)})">${esc(prev.no)}</button>`):'');
    const late=!done&&!draft&&r.date&&r.date<todayISO();
    const right=(done?'':odF('Scheduled Date',r.date?`<span${late?' class="sales-late"':''}>${esc(fmtDate(r.date))}</span>`:txt('As soon as possible')))+(open?odF('Product Availability',short.length?`<span class="sales-late">Not available</span>`:`<span class="dn-ok">Available</span>`):'')+
      (done?odF('Effective Date',txt(stamp(r.ev.at))):'')+odF('Source Document',isOps()?txt(o.no):`<button type="button" data-ok class="link-btn" onclick="salesView(${escapeArg(o.id)})">${esc(o.no)}</button>`)+(r.trip?odF('Driver',txt([driver?.name,r.trip.vehicle,r.trip.status].filter(Boolean).join(' · '))):'');
    const lines=o.lines.map((l,i)=>({l,i})).filter(x=>r.amt[x.i]>EPS).map(({l,i})=>{const it=item(state,l.sku), u=it?.unit, can=type?shipMost(l,r.amt[i],from):0;
      const more=[l.options||l.multi?optText(state,l):'',(l.changes||[]).map(x=>changeText(state,x)).join('; ')].filter(Boolean).join(' · ');
      return `<tr><td class="od-p"><b>${esc(labelOf(state,l.sku))}</b>${more?`<small>${esc(more)}</small>`:''}${type&&can<r.amt[i]-EPS?`<small class="sales-late">${can>EPS?'Only '+esc(qfmt(can,u))+' can leave now':'Not in stock at this location'}</small>`:''}</td>
        <td class="num" data-h="Demand">${esc(qfmt(r.amt[i]))}</td>${draft?'':`<td class="num" data-h="Quantity">${type?`<input class="inp" type="number" min="0" step="any" inputmode="decimal" aria-label="Quantity of ${esc(labelOf(state,l.sku))}" value="${esc(q[i])}" oninput="Dlv.type(this,${A},${i})">`:`<b>${esc(qfmt(q[i]))}</b>`}</td>`}<td data-h="Unit">${esc(u||'')}</td></tr>`;}).join('');
    const ops=`<table class="od-lines dn-lines"><thead><tr><th>Product</th><th class="num">Demand</th>${draft?'':'<th class="num">Quantity</th>'}<th>Unit</th></tr></thead><tbody>${lines}</tbody></table>${short.length?`<p class="od-terms sales-late">Short: ${esc(shortText(state,short))}</p>`:''}`;
    const extra=`<div class="od-cols od-info"><div class="od-grp"><h4>Other Information</h4>${odF('Shipping Policy',txt(o.shipPolicy||'As soon as possible'))}${isOps()?'':odF('Salesperson',txt(o.salesperson))}${odF('Customer PO',txt(o.reference))}${odF('Contact',txt(saleContact(o)?.name))}${odF('Note',txt(r.note))}${done&&!me?odF('Validated by',txt(r.ev.by)):''}</div></div>`;
    const ask=draft?`<p class="dn-say">This delivery is prepared. It can leave after the quotation is confirmed.</p>`:'';
    const gear=me||draft?'':odGear([['Packing list',r.trip?`packingListPDF('trip',${escapeArg(r.trip.id)})`:`packingListPDF('sale',${escapeArg(o.id)})`],open?['Change plan',`dplanEdit(${escapeArg(o.id)})`]:0,open&&o.lines.some(l=>l.qty-l.delivered>EPS&&isKit(state,l.sku))&&!isOps()?['Remove / replace parts',`salesChanges(${escapeArg(o.id)})`]:0]);
    const view=odPage(r.no,[acts.join(''),odSteps(DLV_ST,st)],`<div class="co-smart-row">${done&&!me?`<button type="button" class="co-smart" onclick="eventView(${escapeArg(r.ev.id)})">${ic('layers')}<span><b>${r.ev.lines.length}</b><small>Moves</small></span></button>`:''}</div>
      <div class="od-form od-so"><h1 class="od-no">${esc(r.no)}</h1>${ask}<div class="od-cols"><div>${left}</div><div>${right}</div></div>${odTabs([['ops','Operations',ops],['extra','Additional Info',extra]])}</div>`,this.back(o)+gear,
      `<div class="qp-t"><b class="dn-cap">Delivery note</b></div><div class="qp dn" role="button" tabindex="0" title="Click to open it large" onclick="Dlv.large()" onkeydown="if(event.key==='Enter'){event.preventDefault();Dlv.large()}"></div>`);
    view.querySelector('.od-wrap').classList.add('has-paper');setTimeout(()=>this.paper());
    return view;
  },
  back:o=>isOps()?'':`<button type="button" class="btn btn-sm" data-ok data-keep onclick="salesView(${escapeArg(o.id)})">${o.status==='Draft'?'Quotation':'Sales order'}</button>`,

  /* ---- the paper beside it ---- */
  now(){const a=App.record?.fn==='deliveryView'&&App.record.args, o=a&&get(state,'sales',a[0]), r=o&&this.find(o,a[1]);return r?{o,r}:null;},
  slip(o,r){const q=this.qty(o,r);return {o,r:{...r,amt:q.some(n=>n>EPS)?q.map((n,i)=>Math.min(n,r.amt[i])):r.amt}};},
  print(id,k){const o=get(state,'sales',id), r=o&&this.find(o,k);if(!r)return;PdfMode.view();return deliveryNotePDF('row',this.slip(o,r));},
  large(){if(this.shot?.file&&!PdfView.el)Paper.large(this.shot.file,'Delivery note');},
  soon(){clearTimeout(this.pt);this.pt=setTimeout(()=>this.paper(),450);},
  async paper(){
    const box=$('#view .qp.dn'), x=this.now();if(!box||!x||!window.jspdf)return;if(this.drawing||Quo.drawing)return this.soon();
    const s=this.slip(x.o,x.r), sig=JSON.stringify([s,SET.doc,SET.address,SET.company]);
    if(this.shot?.sig===sig){if(!box.contains(this.shot.pages[0]))box.replaceChildren(...this.shot.pages);return;}
    this.drawing=true;try{await PDFR._prepare();const file=await DocLook.blob(()=>deliveryNotePDF('row',s)), pages=await Paper.pages(file,box.clientWidth*1.12);
      this.shot={sig,pages,file};if(box.isConnected)box.replaceChildren(...pages);else this.soon();
    }catch(e){console.warn(e);if(box.isConnected)box.innerHTML='<p class="od-new">The paper could not be shown here. Click Print.</p>';}finally{this.drawing=false;}},

  /* ---- Validate: the goods leave; less than the demand asks for the backorder, like Odoo ---- */
  validate(id,k){
    const o=get(state,'sales',id), r=o&&this.rows(o).find(x=>x.k===k);if(!r||r.st!=='Open'||r.trip)return toast('This delivery changed. Open it again.','warn');
    const q=this.qty(o,r);
    if(q.some((n,i)=>!(n>=0)||n>r.amt[i]+EPS))return toast('The quantity cannot be more than the demand.','bad');
    if(!q.some(n=>n>EPS))return toast(this.short(o,r).length?'Nothing of this delivery is in stock here yet.':'Type the quantity that leaves.','warn');
    const less=q.some((n,i)=>n<r.amt[i]-EPS);if(!less)return this.post(id,k,q,false);
    this.ask=no=>{closeModal();return this.post(id,k,q,no);};
    const only=!isOps()&&!this.rows(o).some(x=>x.st==='Open'&&x.k!==k);
    openModal(`<div class="modal-head"><h3>Create Backorder?</h3><button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div><div class="modal-body"><p>You deliver less than the demand.</p>
      <p class="sub">Create a backorder if you will deliver the rest later.${only?' Choose No Backorder if the rest will not be delivered.':''}</p></div>
      <div class="modal-foot"><button type="button" class="btn btn-primary" onclick="Dlv.ask(false)">Create Backorder</button>${only?'<button type="button" class="btn btn-danger" onclick="Dlv.ask(true)">No Backorder</button>':''}<button type="button" class="btn btn-ghost" onclick="closeModal()">Discard</button></div>`);},
  async post(id,k,q,no){
    if(this.busy)return;this.busy=true;
    const o=get(state,'sales',id), from=this.source(o,this.rows(o).find(x=>x.k===k));let ev;
    try{
      await commit(s=>{
        const r=get(s,'sales',id);need(r&&dplanOpen(r)&&sameCloudRecord(r.lines,o.lines),'This order changed. Look at the quantities again.');
        const nums=q.map((n,i)=>componentQty(n,item(s,r.lines[i].sku).unit,'Quantity',true));
        ev=postSalesDelivery(s,r,from,this.no(r,this.out(s,r,k)),nums,k==='rest'?'':k,{k});need(ev,'Nothing was delivered.');
        if(no){closeRest(s,r,'No backorder on '+this.no(r,get(s,'events',ev).out));dplanClamp(r);r.status='Delivered';}
      });
      delete this.q[id+k];const n=get(state,'sales',id), next=this.rows(n).find(x=>x.st==='Open'&&!x.trip);
      if(App.record?.fn==='deliveryView'){App.record.args=[id,ev];App.render();scrollTo(0,0);}
      toast('Delivery done.'+(no?' The rest is closed.':next?' Still to deliver: '+next.no+'.':''),'ok');
    }catch(e){toast(e.message,'bad');}finally{this.busy=false;}},
};
/* opens under the sales menu (for Operations under Deliveries); without a number it is the order's only delivery, or their list */
function deliveryView(id,k=''){
  if(!App.recordRendering)return Dlv.open(id,k);
  const o=get(state,'sales',id);if(!o||o.masked)throw Error('gone');return Dlv.page(o,k);}

/* ================= Sales orders for Operations (Dec 2026) =================
   When a salesman confirms a quotation it becomes a sales order (SO); the customer's PO or LPO number is kept on it.
   Operations (Utrkash) sees every confirmed order here, without prices: who it is for, the project and where it goes,
   the items, the drawings, and the driver. One button gives it a driver, another follows the trip. */
const Sos={tab:'open',q:'',
  set(k,v){this[k]=v;App.render();},
  list(){return seen(state.sales).filter(o=>['Confirmed','Partially delivered','Delivered'].includes(o.status)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.no).localeCompare(String(a.no)));},
  trips(o){return state.trips.filter(t=>t.salesId===o.id).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));},
  /* where the order stands for the store: [colour, words] */
  step(o){const live=this.trips(o).find(tripOpen), wait=truckRows(o).length;
    return o.status==='Delivered'?['ok','Delivered']:live?.status==='On the way'?['info','On the way']:live?['info','Driver assigned']:wait?['warn',o.status==='Partially delivered'?'Rest waits for a driver':'Waiting for a driver']:['info','Partly delivered'];},
  who(o){const k=o.owner||get(state,'partners',o.partnerId)?.owner;return k?ownerLabel(k):'';},
  acts(o){const A=escapeArg(o.id), next=truckRows(o)[0], live=this.trips(o).find(tripOpen);
    return (next?button('Assign driver',`assignDelivery('sale',${A},'',${escapeArg(next.key)})`,'btn-sm btn-primary','truck'):'')+(live?button('Track',`tripView(${escapeArg(live.id)})`,'btn-sm','route'):'')+okBtn('Open',`Sos.open(${A})`);},
  page(){
    const all=this.list(), open=all.filter(o=>o.status!=='Delivered'), wait=open.filter(o=>truckRows(o).length), rows=this.tab==='done'?all.filter(o=>o.status==='Delivered'):this.tab==='all'?all:open;
    const tab=(k,l,n)=>`<button type="button" data-ok class="mv-tab${this.tab===k?' on':''}" onclick="Sos.set('tab','${k}')">${l}${n?` <b>${n}</b>`:''}</button>`;
    return head('Overview',TITLES.sos)+(wait.length?note(crmN(wait.length,'confirmed order waits','confirmed orders wait')+' for a driver. Click Assign driver to make the trip.','warn'):'')+
      `<div class="mv-tabs">${tab('open','To deliver',open.length)}${tab('done','Delivered')}${tab('all','All')}</div>`+
      searchableTable(['Order','Customer','Project / where','Customer PO / LPO','Salesman','Delivery',''],rows.map(o=>{const c=get(state,'partners',o.partnerId), site=get(state,'locations',o.siteId), [k,t]=this.step(o);
        return [`<button type="button" data-ok class="link-btn" onclick="Sos.open(${escapeArg(o.id)})"><b>${esc(o.no)}</b></button><div class="sub">${esc(fmtDate(o.date))}${o.due?' · by '+esc(fmtDate(o.due)):''}</div>`,
          `<b>${esc(c?.name||'—')}</b>${saleContact(o)?`<div class="sub">${esc(saleContact(o).name)}${saleContact(o).phone?' · '+esc(saleContact(o).phone):''}</div>`:''}`,
          `${esc(site?.name||'—')}${site?.address?`<div class="sub">${esc(site.address)}</div>`:''}`,esc(o.reference||'—'),esc(this.who(o)||'—'),statusChip(k,t),`<div class="inv-acts">${this.acts(o)}</div>`];}),
        this.tab==='open'?'No orders to deliver. A quotation shows here as soon as the salesman confirms it.':'No orders here.',
        rows.map(o=>[o.no,o.reference,get(state,'partners',o.partnerId)?.name,get(state,'locations',o.siteId)?.name,this.who(o)].join(' ')),{placeholder:'Search an order, customer, project or PO…',noun:'orders'});
  },
  open(id){
    const o=get(state,'sales',id);if(!o||o.masked)return toast('This order is not confirmed yet.','warn');
    const c=get(state,'partners',o.partnerId), site=get(state,'locations',o.siteId)||deliverySite(state,'customers',o.partnerId), A=escapeArg(id), trips=this.trips(o), [k,t]=this.step(o);
    const items=table(['Item','Ordered','Delivered','Left'],o.lines.map(l=>{const it=item(state,l.sku);return [`<b>${esc(it?.name||labelOf(state,l.sku)||l.name||'—')}</b>${l.note?`<div class="sub">${esc(l.note)}</div>`:''}`,esc(qfmt(l.qty,it?.unit)),esc(qfmt(l.delivered||0)),esc(qfmt(Math.max(0,l.qty-(l.delivered||0))))];}),'No items.');
    const draws=(o.drawings||[]).length?table(['Drawing',''],o.drawings.map(x=>[esc(x.name),okBtn('Open',`drawingOpen(${A},${escapeArg(x.id)})`)])):'';
    const tr=trips.length?table(['Trip','Date','Driver','Status',''],trips.map(x=>[esc(x.no||''),esc(fmtDate(x.date)),esc(get(state,'drivers',x.driverId)?.name||'—'),tripChip(x),okBtn(tripOpen(x)?'Track':'Open',`closeModal();tripView(${escapeArg(x.id)})`)])):'<p class="sub">No trip yet.</p>';
    openModal(`<div class="modal-head"><h3>${esc('Sales order '+o.no)}</h3><button type="button" class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div>
      <div class="modal-body erp-modal-body"><p>${statusChip(k,t)}</p>${kv([['Customer',c?.name||'—'],['Customer PO / LPO',o.reference||'—'],['Confirmed on',fmtDate(o.date)],['Deliver by',o.due?fmtDate(o.due):''],['Salesman',this.who(o)],
        ['Project',site?.name||''],['Delivery address',[site?.address,site?.city].filter(Boolean).join(', ')],['Contact',[saleContact(o)?.name,saleContact(o)?.phone].filter(Boolean).join(' · ')||(site?[siteWho(site),sitePhone(site)].filter(Boolean).join(' · '):'')],['Notes',o.notes||'']])}
        ${site&&mapsLink(site)?`<p>${mapBtn(mapsLink(site),'Open the map')}</p>`:''}
        <h4 class="erp-sub-head">Items</h4>${items}${draws?`<h4 class="erp-sub-head">Drawings</h4>${draws}`:''}<h4 class="erp-sub-head">Trips</h4>${tr}</div>
      <div class="modal-foot"><button type="button" class="btn btn-ghost" onclick="closeModal()">Close</button>${truckRows(o).length?button('Assign driver',`closeModal();assignDelivery('sale',${A},'',${escapeArg(truckRows(o)[0].key)})`,'btn-primary','truck'):''}</div>`,'lg');
  }
};
