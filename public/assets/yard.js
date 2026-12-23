/* Store yard (Dec 2026): stock held for a project, barcode labels for lots and serial numbers, and truck loads.
   All three work on the same stock, sales orders and trips as the rest of AMBS. */
'use strict';

/* ---------------- Stock held for a project ----------------
   state.holds: {id,no,sku,location,qty,partnerId,siteId,saleId,note,used,at,by,end:{at,by,why}}
   A hold keeps stock in one of our stores for one customer: for a sales order, or for a project (or the customer) when the order
   is not there yet. Nobody else can take that stock out (event() in app.js asks holdGuard). A delivery of that order, or to that
   project, takes the held stock and uses the hold up (holdUse). It ends when it is used up, when its order is delivered or
   cancelled, or when somebody releases it. */
const HOLD_OPEN=['Confirmed','Partially delivered'];
/* moves that record what really happened (a count, scrap, a return): a hold never stops them */
const HOLD_FREE=['Physical Stock Check','Opening stock','Verified legacy opening','Customer return','Scrap'];
function holdLeft(s,h){
  if(!h||h.end)return 0;
  if(h.saleId&&!HOLD_OPEN.includes(get(s,'sales',h.saleId)?.status))return 0;
  return Math.max(0,roundMeasured(h.qty-(h.used||0)));
}
const holdOn=(s,h)=>holdLeft(s,h)>EPS;
/* is this hold for the delivery being made? ctx = {saleId,partnerId,siteId} of the delivery */
const holdMine=(h,ctx)=>!!ctx&&(h.saleId?h.saleId===ctx.saleId:!!h.partnerId&&h.partnerId===ctx.partnerId&&(!h.siteId||h.siteId===ctx.siteId));
/* what is held at a store for others than ctx */
function heldQty(s,sku,location,ctx=null){
  return roundMeasured((s.holds||[]).filter(h=>h.sku===sku&&h.location===location&&!holdMine(h,ctx)).reduce((n,h)=>n+holdLeft(s,h),0));
}
const holdFor=(s,h)=>[partnerLabel(s,h.partnerId)||'—',get(s,'locations',h.siteId)?.name,get(s,'sales',h.saleId)?.no].filter(Boolean).join(' · ');
/* event() in app.js, before stock goes out: totals = Map '[sku,location]' -> change */
function holdGuard(s,type,totals,ctx){
  if(HOLD_FREE.includes(type)||!(s.holds||[]).some(h=>holdOn(s,h)))return;
  for(const [k,delta] of totals){
    if(!(delta<-EPS))continue;
    const [sku,location]=JSON.parse(k), held=heldQty(s,sku,location,ctx);if(held<=EPS)continue;
    const balance=availability(s,sku,location), unit=item(s,sku)?.unit||'';
    const who=(s.holds||[]).filter(h=>h.sku===sku&&h.location===location&&!holdMine(h,ctx)&&holdOn(s,h)).map(h=>h.no+' ('+holdFor(s,h)+')');
    need(balance+delta>=held-EPS,labelOf(s,sku)+' at '+locName(s,location)+': only '+qfmt(Math.max(0,balance-held),unit)+' is free. '+qfmt(held,unit)+' is held for '+
      who.join(', ')+'. Release the hold (Inventory › Stock holds) or take other stock.');
  }
}
/* event() in app.js, after a delivery of ctx: the stock it took uses its own holds, those of the order first */
function holdUse(s,totals,ctx){
  if(!ctx)return;
  for(const [k,delta] of totals){
    if(!(delta<-EPS))continue;
    const [sku,location]=JSON.parse(k);let take=-delta;
    const mine=(s.holds||[]).filter(h=>h.sku===sku&&h.location===location&&holdMine(h,ctx)&&holdOn(s,h)).sort((a,b)=>(!!b.saleId-!!a.saleId)||String(a.at).localeCompare(String(b.at)));
    for(const h of mine){if(take<=EPS)break;const t=Math.min(take,holdLeft(s,h));h.used=roundMeasured((h.used||0)+t);take-=t;}
  }
}
const holdState=(s,h)=>h.end?'Released':(h.used||0)>=h.qty-EPS?'Used':h.saleId&&!HOLD_OPEN.includes(get(s,'sales',h.saleId)?.status)?'Order '+String(get(s,'sales',h.saleId)?.status||'removed').toLowerCase():'Held';
const ourStores=(s=state)=>custody(s).filter(l=>!l.partnerId);
const Holds={
  tab:'on',set(k){this.tab=k;App.render();},
  page(){
    const all=(state.holds||[]).slice().sort((a,b)=>String(b.at).localeCompare(String(a.at))), on=all.filter(h=>holdOn(state,h)), off=all.filter(h=>!holdOn(state,h));
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Holds.set('${k}')">${esc(l)} <b>${n}</b></button>`, list=this.tab==='off'?off:on;
    return head('Inventory',TITLES.holds,button('Hold stock','Holds.edit()','btn-primary','plus'))+
      `<details class="pg-help"${PGH.o?' open':''} ontoggle="PGH.o=this.open"><summary>${ic('help')}How this page works</summary><div class="pg-help-b">Keep stock in a store for one customer: for a sales order, or for a project when the order is not there yet. Nobody else can deliver, send or use that stock. A delivery of that order (or to that project) takes it and the hold goes down by itself. It ends when everything is delivered, when the order is cancelled, or when you click <b>Release</b>.</div></details>`+
      `<div class="mv-tabs of-tabs">${tab('on','Held now',on.length)}${tab('off','Ended',off.length)}</div>`+
      `<section class="card erp-table">${table(['Hold','Item','Store','Held','Free in the store','For','Since',''],list.map(h=>{
        const it=item(state,h.sku), left=holdLeft(state,h), free=availability(state,h.sku,h.location)-heldQty(state,h.sku,h.location);
        return [`<b>${esc(h.no)}</b>`+(h.note?`<div class="sub">${esc(h.note)}</div>`:''),esc(labelOf(state,h.sku)),esc(locName(state,h.location)),
          esc(qfmt(left,it?.unit))+(h.used?`<div class="sub">of ${esc(qfmt(h.qty,it?.unit))}, ${esc(qfmt(h.used))} delivered</div>`:''),
          esc(qfmt(Math.max(0,free),it?.unit)),esc(holdFor(state,h)),`<span class="nw">${esc(fmtDate(h.at))}</span><div class="sub">${esc(h.by||'')}</div>`,
          holdOn(state,h)?small('Release',`Holds.release(${escapeArg(h.id)})`):chip(holdState(state,h))];}),
        this.tab==='off'?'No hold has ended yet.':'Nothing is held. Click “Hold stock”.',list.map(h=>[h.no,labelOf(state,h.sku),holdFor(state,h),h.note].join(' ')))}</section>`;
  },
  edit(sku=''){
    const stores=ourStores();if(!stores.length)return toast('Add a store first (Settings › Locations).','warn');
    const sales=state.sales.filter(o=>HOLD_OPEN.includes(o.status)).sort(dateSort), sites=state.locations.filter(l=>l.ownerType==='customers'&&l.partnerId&&l.active!==false);
    formModal('Hold stock for a project',`<div class="form-grid">${searchable('Item','sku',pair(skus()),sku)}${select('Store','location',pair(stores,l=>locName(state,l.id)),stores[0].id)}
      ${number('Quantity to hold','qty','',0)}${select('For sales order (optional)','sale',sales.map(o=>[o.id,o.no+' · '+(partnerLabel(state,o.partnerId)||'')]),'',false,'No order yet')}
      ${searchable('Customer (when there is no order)','customer',pair(current(state,'customers')),'')}${select('Project (optional)','site',sites.map(l=>[l.id,(partnerLabel(state,l.partnerId)||'')+' · '+l.name]),'',false,'Any project of the customer')}
      ${input('Note (optional)','note','',{full:true,extra:'maxlength="200"'})}</div>`+
      note('Only free stock can be held: what is in the store and not held for somebody else.'),async f=>{
      await commit(s=>{
        const it=stockItem(s,valOf(f,'sku')), l=loc(s,valOf(f,'location'));need(!l.partnerId,'Choose one of our stores.');
        const sid=valOf(f,'sale'), o=sid?get(s,'sales',sid):null;need(!sid||o&&HOLD_OPEN.includes(o.status),'This sales order is not open any more.');
        const partnerId=o?o.partnerId:valOf(f,'customer');need(partnerId&&get(s,'partners',partnerId),'Choose the sales order or the customer.');
        const siteId=o?o.siteId||'':valOf(f,'site');
        if(siteId&&!o){const x=get(s,'locations',siteId);need(x&&x.ownerType==='customers'&&x.partnerId===partnerId,'This project belongs to another customer.');}
        const q=componentQty(valOf(f,'qty'),it.unit,'Quantity to hold'), free=roundMeasured(availability(s,it.id,l.id)-heldQty(s,it.id,l.id));
        need(q<=free+EPS,'Only '+qfmt(Math.max(0,free),it.unit)+' of '+labelOf(s,it.id)+' is free at '+locName(s,l.id)+'.');
        s.holds.push({id:key(),no:nextDocNo(s.holds.map(h=>h.no),'HOLD/'),sku:it.id,location:l.id,qty:q,partnerId,siteId,saleId:o?.id||'',note:valOf(f,'note').slice(0,200),used:0,at:now(),by:whoami()});
      });
      return 'Stock held.';
    },{text:'Hold',page:false});
  },
  release(id){
    const h=get(state,'holds',id);if(!h)return;
    approval('Release '+h.no,labelOf(state,h.sku)+' × '+qfmt(holdLeft(state,h),item(state,h.sku)?.unit)+' at '+locName(state,h.location)+' is free for everybody again.',s=>{
      const x=get(s,'holds',id);need(x&&holdOn(s,x),'This hold has already ended.');x.end={at:now(),by:whoami(),why:'Released'};},'Release');
  }
};

/* ---------------- Piece barcodes ----------------
   Every lot or serial number gets a label with a Code 128 barcode (any handheld scanner reads it). Scanning it into the box on
   Lots & Serials (a scanner types like a keyboard and presses Enter) opens that piece: where it came from and where it went. */
const C128=('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 '+
  '221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 '+
  '231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 '+
  '314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 '+
  '111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 '+
  '114131 311141 411131 211412 211214 211232 2331112').split(' ');
/* the widths of bars and spaces (bar first), Code 128 set B with its check character */
function code128(text){
  const t=String(text||'');need(t&&t.length<=40&&/^[\x20-\x7e]+$/.test(t),'“'+t+'” cannot be a barcode: use 1 to 40 letters, digits and signs (A–Z, 0–9, - / . …).');
  const codes=[104,...[...t].map(c=>c.charCodeAt(0)-32)];
  codes.push(codes.reduce((n,c,i)=>n+c*(i||1),0)%103,106);
  return codes.map(c=>C128[c]).join('');
}
/* a scanned or typed code: a lot / serial number, else an item code */
function pieceFind(s,text){
  const v=String(text||'').trim().toLowerCase();if(!v)return null;
  const mk=(s.marks||[]).find(m=>m.mark.toLowerCase()===v);if(mk)return {mark:mk};   // a piece of the piece register
  const lots=lotRows(s).filter(r=>r.lot.toLowerCase()===v).sort((a,b)=>(b.qty>EPS)-(a.qty>EPS));
  if(lots.length)return {lot:lots[0],more:lots.length-1};
  const it=skus(s).find(r=>String(r.code||'').toLowerCase()===v);
  return it?{item:it}:null;
}
const LABEL_SIZES=[['label','Label printer, 100 × 50 mm'],['a4','A4 sheet, 12 labels']];
const Pieces={
  scan(text){
    const hit=pieceFind(state,text);
    if(!hit)return toast('Nothing has the code “'+String(text||'').trim()+'”.','warn');
    if(hit.mark)return Marks.view(hit.mark.id);
    if(hit.item)return trackItem(hit.item.id);
    if(hit.more)toast('This number is used by '+(hit.more+1)+' items. The one in stock is shown.','warn');
    lotView(hit.lot.sku,hit.lot.lot);
  },
  box:()=>`<div class="search yd-scan">${ic('search')}<input class="inp" aria-label="Scan a barcode" placeholder="Scan or type a lot, serial number or piece mark" autocomplete="off" onkeydown="if(event.key==='Enter'){event.preventDefault();Pieces.scan(this.value);this.value='';}"></div>`,
  /* the labels of one item: every lot or serial number in stock, `copies` labels each */
  rows(s,sku,copies=1){
    const lots=lotRows(s,[sku]).filter(r=>r.qty>EPS).sort((a,b)=>String(a.first.at).localeCompare(String(b.first.at))||a.lot.localeCompare(b.lot));
    return lots.flatMap(r=>Array.from({length:copies},()=>r));
  },
  choose(sku=''){
    const tracked=skus().filter(r=>lotRows(state,[r.id]).some(x=>x.qty>EPS));
    if(!tracked.length)return toast('No lot or serial number is in stock yet. Turn on Tracking on an item and receive it.','warn');
    formModal('Print labels',`<div class="form-grid">${searchable('Item','sku',pair(tracked),sku||tracked[0].id)}${select('Paper','size',LABEL_SIZES,'label')}
      ${number('Labels for each lot','copies',1,1,'1')}</div>`+note('One label for every lot or serial number of this item that is in stock. Each label has a barcode of the number.'),async f=>{
      const copies=Math.round(+valOf(f,'copies')||1);need(copies>=1&&copies<=50,'Print 1 to 50 labels for each lot.');
      const rows=this.rows(state,valOf(f,'sku'),copies);need(rows.length,'Nothing of this item is in stock with a lot or serial number.');need(rows.length<=500,'At most 500 labels at once.');
      this.pdf(rows,valOf(f,'size'));return rows.length+' label'+(rows.length===1?'':'s')+' ready.';
    },{text:'Print',page:false});
  },
  one(sku,lot){this.pdf(lotRows(state,[sku]).filter(r=>r.lot===lot),'label');},
  pdf(rows,size='label'){
    for(const r of rows)code128(r.lot);
    const {jsPDF}=window.jspdf, a4=size==='a4', doc=a4?new jsPDF({unit:'mm',format:'a4'}):new jsPDF({unit:'mm',format:[100,50],orientation:'landscape'});
    const W=a4?105:100, H=a4?49.5:50, company=String(state.settings.company||'AMBS');
    rows.forEach((r,i)=>{
      const at=a4?i%12:0;if(i&&(!a4||!at))doc.addPage();
      const x0=a4?(at%2)*W:0, y0=a4?Math.floor(at/2)*H:0, it=item(state,r.sku), here=[...r.where].filter(([,q])=>q>EPS).map(([l])=>locName(state,l)).join(', ');
      doc.setFont('helvetica','normal');doc.setFontSize(7);doc.text(company,x0+5,y0+5);doc.text(fmtDate(r.first.at),x0+W-5,y0+5,{align:'right'});
      doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(doc.splitTextToSize(String(it?.name||labelOf(state,r.sku)),W-10)[0],x0+5,y0+11);
      doc.setFont('helvetica','normal');doc.setFontSize(8);doc.text([it?.code,trackingOf(state,r.sku)==='serial'?'Serial':'Lot',qfmt(r.qty,it?.unit),here].filter(Boolean).join('  ·  ').slice(0,90),x0+5,y0+16);
      const bars=code128(r.lot), modules=[...bars].reduce((n,w)=>n+ +w,0)+20, m=Math.min(0.5,(W-10)/modules);let x=x0+(W-modules*m)/2+10*m;
      doc.setFillColor(0,0,0);[...bars].forEach((w,j)=>{if(j%2===0)doc.rect(x,y0+19,+w*m,18,'F');x+=+w*m;});
      doc.setFont('courier','bold');doc.setFontSize(11);doc.text(r.lot,x0+W/2,y0+42,{align:'center'});
    });
    doc.save('Labels_'+String(item(state,rows[0].sku)?.code||'lots').replace(/[^a-z0-9_-]+/gi,'_')+'_'+todayISO()+'.pdf');
    return doc;
  }
};

/* ---------------- Load planning ----------------
   The deliveries waiting for a driver, put on as few trucks as possible: by area, then the heaviest first, within what one truck
   carries (kg and m³). A truck's deliveries are then given one driver: the first gets its trip, the others share that truck.
   The weight of one piece is kept on the item (kgEach, m3Each); KG and T items, kits and past freight bills fill it in. */
const VEH_CAP={'1 TON':[1000,6],'3 TON':[3000,15],'5 TON':[5000,22],'7 TON':[7000,30],'10 TON':[10000,40],'12 M TRAILER':[24000,70],'15 M TRAILER':[28000,85],'LOWBED TRAILER':[40000,60]};
function eachOf(s,sku,k,seen=new Set()){
  const r=item(s,sku);if(!r||seen.has(sku))return 0;seen.add(sku);
  if(k==='kgEach'&&r.unit==='KG')return 1;
  if(k==='kgEach'&&r.unit==='T')return 1000;
  if(r[k]>0)return r[k];
  const base=r.partId?get(s,'parts',r.partId):null;if(base?.[k]>0)return base[k];
  const rec=get(s,'recipes',sku);
  if(rec?.kind==='product'&&rec.lines?.length){let n=0;for(const l of rec.lines){const x=eachOf(s,l.partId,k,seen);if(!(x>0))return 0;n+=l.count*x;}return n;}
  return typeof perOf==='function'?perOf(s,sku,k==='kgEach'?'kg':'m3'):0;
}
const kgEach=(s,sku)=>eachOf(s,sku,'kgEach'), m3Each=(s,sku)=>eachOf(s,sku,'m3Each');
/* every delivery waiting for a driver, with its weight and volume (0 = not known) */
function loadRows(s=state){
  return deliveryQueue().map(({kind,doc,plan})=>{
    const lines=kind==='job'?[{sku:doc.productId,qty:doc.qty-doc.delivered}]:plan?plan.lines.map(x=>({sku:doc.lines[x.ln]?.sku,qty:x.qty})):doc.lines.map(l=>({sku:l.sku,qty:l.qty-l.delivered})).filter(l=>l.qty>EPS);
    const info=deliveryInfo(kind,doc,s), sum=f=>lines.every(l=>f(s,l.sku)>0)?roundMeasured(lines.reduce((n,l)=>n+l.qty*f(s,l.sku),0)):0;
    const area=String(info.location||'').split(',').map(x=>x.trim()).filter(Boolean).pop()||info.customerName||'';
    return {id:kind+':'+doc.id+':'+(plan?.key||''),kind,doc,plan:plan?.key||'',no:kind==='sale'?(Dlv.rows(doc).find(r=>r.k===plan?.key)?.no||doc.no):doc.no,
      customer:info.customerName,area,lines,kg:sum(kgEach),m3:sum(m3Each)};
  });
}
/* rows: [{id,area,kg,m3}], cap: {kg,m3} (m3 0 = no limit) -> {trucks:[{area,kg,m3,rows}], over:[rows too big for one truck]} */
function loadPlan(rows,cap){
  need(cap.kg>0,'Type what one truck can carry (kg).');need(rows.length,'Tick the deliveries to plan.');
  const trucks=[], over=[], k=a=>String(a||'').trim().toLowerCase();
  for(const r of rows)need(r.kg>0,r.no+': type its weight.');
  for(const r of rows.slice().sort((a,b)=>k(a.area).localeCompare(k(b.area))||b.kg-a.kg||String(a.no).localeCompare(String(b.no)))){
    if(r.kg>cap.kg+EPS||cap.m3>0&&r.m3>cap.m3+EPS){over.push(r);continue;}
    let t=trucks.find(t=>k(t.area)===k(r.area)&&t.kg+r.kg<=cap.kg+EPS&&(!(cap.m3>0)||t.m3+r.m3<=cap.m3+EPS));
    if(!t)trucks.push(t={area:r.area,kg:0,m3:0,rows:[]});
    t.kg=roundMeasured(t.kg+r.kg);t.m3=roundMeasured(t.m3+r.m3);t.rows.push(r);
  }
  return {trucks,over};
}
const Loads={
  veh:'10 TON',kg:10000,m3:40,pick:{},typed:{},res:null,
  vehicle(v){this.veh=v;const c=VEH_CAP[v];if(c)[this.kg,this.m3]=c;this.res=null;App.render();},
  page(){
    const rows=loadRows(), unknown=this.unknown();
    const fields=r=>{const t=this.typed[r.id]||{};return `<input class="inp yd-n" name="area_${esc(r.id)}" value="${esc(t.area??r.area)}" aria-label="Area">`;};
    const num=(r,k)=>{const t=this.typed[r.id]||{}, v=t[k]??(r[k]||'');return `<input class="inp yd-n${k==='kg'&&!v?' yd-miss':''}" type="number" min="0" step="any" name="${k}_${esc(r.id)}" value="${esc(v)}" aria-label="${k}">`;};
    return head('Transport',TITLES.loads)+
      `<details class="pg-help"${PGH.o?' open':''} ontoggle="PGH.o=this.open"><summary>${ic('help')}How this page works</summary><div class="pg-help-b">Choose the truck, tick the deliveries waiting for a driver and click <b>Make loads</b>. AMBS puts the deliveries of one area together, the heaviest first, as long as the truck can carry them. Then click <b>Assign driver</b> on a truck: the first delivery gets the trip and the others go on the same truck. The weight comes from the items; when it is missing, type it once with <b>Item weights</b>.</div></details>`+
      (rows.length?`<form class="card yd-form" onsubmit="event.preventDefault();Loads.make(Object.fromEntries(new FormData(this)),[...new FormData(this).getAll('pick')])">
        <div class="yd-truck">${select('Truck','veh',same(vehicleCats()),this.veh,false,'Other truck').replace('<select ','<select onchange="Loads.vehicle(this.value)" ')}
          ${number('Carries (kg)','kg',this.kg,0)}${number('Space (m³, 0 = no limit)','m3',this.m3,0)}
          <div class="field yd-acts">${unknown.length?small('Item weights ('+unknown.length+' missing)','Loads.weights()'):''}<button class="btn btn-primary">${ic('truck')}Make loads</button></div></div>
        ${table(['','Delivery','Customer','Area','Items','Weight (kg)','Space (m³)'],rows.map(r=>[
          `<input type="checkbox" name="pick" value="${esc(r.id)}" ${this.pick[r.id]===false?'':'checked'} aria-label="Plan ${esc(r.no)}">`,`<b>${esc(r.no)}</b>`,esc(r.customer||'—'),fields(r),dlvItems(r.lines),num(r,'kg'),num(r,'m3')]))}</form>`:
        `<section class="card"><div class="card-body sub">No delivery is waiting for a driver.</div></section>`)+
      (this.res?this.result(rows):'');
  },
  /* values: the form as an object; picked: the ticked delivery ids */
  make(values,picked){
    const rows=loadRows(), on=new Set(picked), num=v=>v===''||v==null?0:+v;
    this.veh=values.veh||'';this.kg=num(values.kg);this.m3=num(values.m3);
    for(const r of rows){this.pick[r.id]=on.has(r.id);this.typed[r.id]={area:values['area_'+r.id]??r.area,kg:values['kg_'+r.id]??'',m3:values['m3_'+r.id]??''};}
    try{
      const use=rows.filter(r=>on.has(r.id)).map(r=>{const t=this.typed[r.id], kg=t.kg===''?r.kg:num(t.kg), m3=t.m3===''?r.m3:num(t.m3);need(kg>=0&&m3>=0,'Weights cannot be below 0.');return {...r,area:String(t.area||'').trim(),kg,m3};});
      this.res=loadPlan(use,{kg:this.kg,m3:this.m3});
    }catch(e){this.res=null;toast(e.message,'warn');}
    App.render();return this.res;
  },
  result(rows){
    const {trucks,over}=this.res, ids=new Set(rows.map(r=>r.id)), pct=(a,b)=>b>0?Math.round(a/b*100)+'%':'';
    const go=(r,share='')=>`assignDelivery('${r.kind}',${escapeArg(r.doc.id)},''${r.plan||share?','+escapeArg(r.plan):''}${share?','+escapeArg(share):''})`;
    const trip=r=>state.trips.find(t=>(r.kind==='job'?t.jobId===r.doc.id:t.salesId===r.doc.id&&(!r.plan||!t.planId||t.planId===r.plan))&&t.status==='Next');
    return `<section class="card erp-table"><div class="card-head"><div class="card-title">${trucks.length} truck${trucks.length===1?'':'s'}${this.veh?' · '+esc(this.veh):''}</div></div>
      ${over.length?note(over.map(r=>r.no).join(', ')+(over.length===1?' is':' are')+' too big for one truck. Give '+(over.length===1?'it':'them')+' a bigger truck, or two trips.','warn'):''}
      ${trucks.map((t,i)=>{
        // a delivery that got its trip leaves the waiting list; that trip is the truck the others join
        const left=t.rows.filter(r=>ids.has(r.id)), first=t.rows.map(trip).find(Boolean);
        return `<div class="yd-load"><div class="yd-load-h"><b>Truck ${i+1}</b><span>${esc(t.area||'—')}</span>
          <span class="yd-bar" title="${esc(pct(t.kg,this.kg))} of the weight"><i style="width:${Math.min(100,t.kg/this.kg*100)}%"></i><b>${esc(nfmt(t.kg,0))} kg${this.kg?' · '+pct(t.kg,this.kg):''}</b></span>
          ${t.m3?`<span class="sub">${esc(nfmt(t.m3,2))} m³${this.m3?' · '+pct(t.m3,this.m3):''}</span>`:''}</div>
          ${textTable(['Delivery','Customer','Weight (kg)','Space (m³)'],t.rows.map(r=>[r.no,r.customer||'—',nfmt(r.kg,1),r.m3?nfmt(r.m3,2):'—']))}
          <div class="inv-acts">${!left.length?'<span class="sub">Every delivery of this truck has its trip.</span>':
            first?left.map(r=>button('Put '+r.no+' on '+first.no,go(r,first.id),'btn-sm','truck')).join(''):button('Assign driver',go(left[0]),'btn-sm btn-primary','truck')}</div></div>`;}).join('')}</section>`;
  },
  /* items of the waiting deliveries whose weight is not known */
  unknown(s=state){
    // a set without a weight asks for the weights of its parts; a variant for the weight of its part
    const miss=sku=>{const r=item(s,sku);if(!r||kgEach(s,sku)>0)return [];const rec=get(s,'recipes',sku);
      if(rec?.kind==='product'&&rec.lines?.length)return rec.lines.flatMap(l=>miss(l.partId));return [r.partId?get(s,'parts',r.partId)||r:r];};
    return loadRows(s).flatMap(r=>r.lines.flatMap(l=>miss(l.sku))).filter((r,i,a)=>a.findIndex(x=>x.id===r.id)===i);
  },
  weights(){
    const list=this.unknown();if(!list.length)return toast('Every item already has a weight.','ok');
    formModal('Item weights',note('The weight of ONE piece (one '+'unit) of each item. It stays on the item for the next loads.')+
      `<div class="form-grid">${list.map((r,i)=>number(label(r)+' · kg for one '+String(r.unit||'').toLowerCase(),'kg'+i,'',0,'any',false)+number('m³ for one (optional)','m3'+i,r.m3Each||'',0,'any',false)).join('')}</div>`,async f=>{
      let n=0;
      await commit(s=>{n=0;list.forEach((r,i)=>{
        const kg=valOf(f,'kg'+i), m3=valOf(f,'m3'+i), row=item(s,r.id)||get(s,'parts',r.id);need(row,label(r)+' no longer exists.');
        if(kg!==''){const v=+kg;need(Number.isFinite(v)&&v>0&&v<1e6,'Type a weight above 0 for '+label(r)+'.');row.kgEach=Number(v.toFixed(4));n++;}
        if(m3!==''){const v=+m3;need(Number.isFinite(v)&&v>0&&v<1e4,'Type a volume above 0 for '+label(r)+'.');row.m3Each=Number(v.toFixed(6));}
      });need(n,'Type at least one weight.');});
      return n+' weight'+(n===1?'':'s')+' saved.';
    },{text:'Save',page:false});
  }
};
