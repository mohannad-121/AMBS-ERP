/* Buying (Dec 2026): vendor offers, arrival dates of containers, and freight bills by weight. They read and change the same
   purchase requests as the rest of AMBS. */
'use strict';

/* ---------------- Vendor offers ----------------
   state.tenders: one item we want to buy, with the offers of several vendors:
     {id,no,sku,qty,due,note,at,by, offers:[{id,partnerId,price,cur,rate,freight,tool,max,reject,ready,note,at,by}], won,purchaseId,wonAt,wonBy}
   price is in the vendor's currency for one unit, rate = AED for 1 of that currency; freight and tool (moulds, dies) are totals in AED.
   Choosing an offer makes a draft purchase request. When that purchase is deleted or cancelled, the offers are open again. */
const CURS=['AED','USD','EUR','GBP','CNY','INR','TRY','SAR'], CUR_RATE={AED:1,USD:3.6725};
function offerCost(s,t,o){
  const unit=item(s,t.sku)?.unit, gross=t.qty/(1-(o.reject||0)/100), buy=measured(unit)?roundMeasured(gross):Math.ceil(gross-EPS), price=round2(o.price*o.rate);
  return {o,buy,price,total:round2(buy*price+(o.freight||0)+(o.tool||0)),short:o.max!=null&&buy>o.max+EPS,late:!!(t.due&&o.ready&&o.ready>t.due)};
}
/* the best first: enough and in time, then the lowest cost */
const offerList=(s,t)=>t.offers.map(o=>offerCost(s,t,o)).sort((a,b)=>(a.short-b.short)||(a.late-b.late)||a.total-b.total);
const tenderBuy=(s,t)=>{const p=t.purchaseId?get(s,'purchases',t.purchaseId):null;return p&&p.status!=='Cancelled'?p:null;};
const Offers={
  tab:'open',set(k){this.tab=k;App.render();},
  open(s=state){return (s.tenders||[]).filter(t=>!tenderBuy(s,t));},
  page(){
    const all=(state.tenders||[]).slice().sort(dateSort), open=all.filter(t=>!tenderBuy(state,t)), done=all.filter(t=>tenderBuy(state,t));
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Offers.set('${k}')">${esc(l)} <b>${n}</b></button>`;
    return head('Purchase',TITLES.offers,button('Compare a new item','Offers.edit()','btn-primary','plus'))+
      `<div class="mv-tabs of-tabs">${tab('open','To decide',open.length)}${tab('done','Decided',done.length)}</div>`+
      (this.tab==='done'?this.decided(done):open.map(t=>this.card(t)).join('')||`<section class="card"><div class="card-body sub">Nothing to decide. Click “Compare a new item” and type what each vendor offers.</div></section>`);
  },
  card(t){
    const list=offerList(state,t), unit=item(state,t.sku)?.unit, id=escapeArg(t.id), best=list.find(x=>!x.short&&!x.late);
    return `<section class="card erp-table"><div class="card-head"><div><div class="card-title">${esc(labelOf(state,t.sku))} × ${esc(qfmt(t.qty,unit))}</div>
      <div class="sub">${esc([t.no,t.due?'needed by '+fmtDate(t.due):'',t.note].filter(Boolean).join(' · '))}</div></div>
      <div class="inv-acts">${button('Add offer',`Offers.edit(${id})`,'btn-sm btn-primary','plus')}${dangerSmall('Delete',`Offers.remove(${id})`)}</div></div>
      ${table(['Vendor','Price for one','To order','Freight + tooling','Total (AED)','Ready on','',''],list.map(x=>{const o=x.o, a=`${id},${escapeArg(o.id)}`;
        return [cell(get(state,'partners',o.partnerId)?.name||'—',o.note||''),
          `${esc(aed(x.price))} AED${o.cur==='AED'?'':`<div class="sub">${esc(o.cur+' '+nfmt(o.price,4)+' × '+nfmt(o.rate,4))}</div>`}`,
          esc(qfmt(x.buy,unit))+(o.reject?`<div class="sub">with ${esc(nfmt(o.reject,1))}% for rejects</div>`:''),
          (o.freight||0)+(o.tool||0)?esc(aed((o.freight||0)+(o.tool||0))):'<span class="sub">—</span>',`<b class="num">${esc(aed(x.total))}</b>`,
          o.ready?`<span class="nw">${esc(fmtDate(o.ready))}</span>`:'—',
          x.short?statusChip('bad','Only '+qfmt(o.max,unit)):x.late?statusChip('warn','Too late'):x===best?statusChip('ok','Best offer'):'',
          `<div class="inv-acts">${x.short?'':button('Choose',`Offers.choose(${a})`,x===best?'btn-sm btn-primary':'btn-sm')}${small('Edit',`Offers.edit(${a})`)}</div>`];}),'No offer yet. Click “Add offer”.')}</section>`;
  },
  decided(rows){
    return `<section class="card erp-table"><div class="card-head"><div class="card-title">Decided</div></div>${table(['Date','Item','Quantity','Vendor','Total (AED)','Offers','Purchase'],rows.map(t=>{
      const x=offerList(state,t).find(x=>x.o.id===t.won), p=tenderBuy(state,t);
      return [`<span class="nw">${esc(fmtDate(t.wonAt||t.at))}</span>`,cell(labelOf(state,t.sku),t.no),esc(qfmt(t.qty,item(state,t.sku)?.unit)),esc(get(state,'partners',x?.o.partnerId)?.name||'—'),x?esc(aed(x.total)):'—',
        esc(String(t.offers.length)),`<b>${esc(p.no)}</b> ${chip(purStatus(p))}`+openBtn(`purchaseView(${escapeArg(p.id)})`)];}),'No offer was chosen yet.',
      rows.map(t=>[t.no,labelOf(state,t.sku),...t.offers.map(o=>get(state,'partners',o.partnerId)?.name)].join(' ')))}</section>`;
  },
  /* one form: a new item with its first offer, one more offer, or a correction */
  edit(tid='',oid=''){
    const t=tid?get(state,'tenders',tid):null, o=oid?t?.offers.find(x=>x.id===oid):null;if(tid&&!t||oid&&!o)return toast('This offer changed. Open the page again.','warn');
    const cur=o?.cur||t?.offers.at(-1)?.cur||'AED', rate=o?.rate??(CUR_RATE[cur]||t?.offers.findLast(x=>x.cur===cur)?.rate||'');
    const form=formModal(o?'Edit offer':t?'Add offer · '+labelOf(state,t.sku):'Compare a new item',(t?'':`<div class="form-grid">${searchable('Item','sku',pair(skus()),'')}${number('Quantity needed','qty','',0)}
      ${input('Needed by (optional)','due','',{type:'date'})}${input('Note (optional)','why','',{extra:'maxlength="200"'})}</div><div class="of-first">${esc('First offer')}</div>`)+
      `<div class="form-grid">${searchable('Vendor','vendor',pair(current(state,'suppliers')),o?.partnerId||'')}${number('Price for one unit','price',o?.price??'',0)}
      ${select('Currency','cur',same(CURS),cur)}${number('AED for 1 of this currency','rate',rate,0)}
      ${number('Freight, total (AED)','freight',o?.freight||'',0,'0.01',false)}${number('Tooling: moulds, dies (AED)','tool',o?.tool||'',0,'0.01',false)}
      ${number('Most they can supply','max',o?.max??'',0,'any',false)}${number('Expected rejects (%)','reject',o?.reject||'',0,'any',false)}
      ${input('Goods here on','ready',o?.ready||'',{type:'date'})}${input('Note (optional)','note',o?.note||'',{extra:'maxlength="200"'})}</div>`,async f=>{
      const c=valOf(f,'cur'), n=(k,l)=>valOf(f,k)===''?0:round2(qty(valOf(f,k),l,true)), ready=valOf(f,'ready'), due=t?'':valOf(f,'due');
      need(CURS.includes(c),'Choose the currency.');need(!ready||isoDate(ready),'Enter a valid date.');need(!due||isoDate(due),'Enter a valid date.');
      const price=qty(valOf(f,'price'),'Price'), r=c==='AED'?1:qty(valOf(f,'rate'),'Exchange rate'), reject=valOf(f,'reject')===''?0:+valOf(f,'reject');
      need(round2(price*r)>0,'The price is less than 0.01 AED for one unit.');need(reject>=0&&reject<=90,'Expected rejects must be 0 to 90%.');
      await commit(s=>{
        const it=stockItem(s,t?t.sku:valOf(f,'sku')), partnerId=live(s,'partners',valOf(f,'vendor')).id;
        const x=t?get(s,'tenders',tid):{id:key(),no:nextDocNo(s.tenders.map(y=>y.no),'OFF/'),sku:it.id,qty:componentQty(valOf(f,'qty'),it.unit,'Quantity needed'),due,note:valOf(f,'why').slice(0,200),offers:[],at:now(),by:whoami()};
        need(x&&!tenderBuy(s,x),'These offers are already decided.');
        const old=oid?x.offers.find(y=>y.id===oid):null;need(!oid||sameCloudRecord(old,o),'Somebody changed this offer. Open it again.');
        need(!x.offers.some(y=>y!==old&&y.partnerId===partnerId),'This vendor already has an offer here. Edit that one.');need(old||x.offers.length<30,'30 offers are enough.');
        const row={id:oid||key(),partnerId,price,cur:c,rate:r,freight:n('freight','Freight'),tool:n('tool','Tooling'),max:valOf(f,'max')===''?null:componentQty(valOf(f,'max'),it.unit,'Most they can supply'),
          reject,ready,note:valOf(f,'note').slice(0,200),at:old?.at||now(),by:old?.by||whoami()};
        x.offers=old?x.offers.map(y=>y===old?row:y):[...x.offers,row];if(!t)s.tenders.push(x);
      });
      return 'Offer saved.';
    },{text:'Save offer',page:false});
    const c=form.elements.cur, r=form.elements.rate, show=()=>{r.closest('.field').hidden=c.value==='AED';};
    c.addEventListener('change',()=>{r.value=CUR_RATE[c.value]||t?.offers.findLast(x=>x.cur===c.value)?.rate||'';show();});show();
  },
  choose(tid,oid){
    const t=get(state,'tenders',tid), x=t&&offerList(state,t).find(y=>y.o.id===oid);if(!x)return toast('This offer changed. Open the page again.','warn');
    const extra=o=>[o.freight?'Freight '+aed(o.freight)+' AED':'',o.tool?'Tooling '+aed(o.tool)+' AED':''].filter(Boolean).join(' · ');
    formModal('Choose this offer',(x.late?note('This vendor delivers after the date you need the goods.','warn'):'')+note('Makes a draft purchase request: '+get(state,'partners',x.o.partnerId)?.name+', '+labelOf(state,t.sku)+' × '+
      qfmt(x.buy,item(state,t.sku)?.unit)+' at '+aed(x.price)+' AED. Nothing is ordered until someone confirms it.'+(extra(x.o)?' '+extra(x.o)+' is written in its notes: add it as a landed cost when the bill comes.':'')),async()=>{
      await commit(s=>{
        const r=get(s,'tenders',tid);need(r&&!tenderBuy(s,r),'These offers are already decided.');const o=r.offers.find(y=>y.id===oid);need(sameCloudRecord(o,x.o),'Somebody changed this offer. Open it again.');
        const c=offerCost(s,r,o), home=homeLocation(s);need(!c.short,'This vendor cannot supply enough.');need(home,'Add a stock location in Settings › Locations first.');stockItem(s,r.sku);live(s,'partners',o.partnerId);
        const p={id:key(),no:operationNo('PR'),partnerId:o.partnerId,supplierSiteId:'',location:home.id,notes:['Offer '+r.no,o.ready&&'ready '+fmtDate(o.ready),extra(o)].filter(Boolean).join(' · '),
          lines:[{sku:r.sku,qty:c.buy,price:c.price,received:0}],status:'Draft',at:now()};
        add(s.purchases,p);Object.assign(r,{won:oid,purchaseId:p.id,wonAt:now(),wonBy:whoami()});
      });
      return 'Draft purchase request made.';
    },{text:'Make draft',page:false});
  },
  remove(tid){approval('Delete offers','The item and all its offers are removed.',s=>{const t=get(s,'tenders',tid);need(t&&!tenderBuy(s,t),'These offers are already decided.');s.tenders=s.tenders.filter(x=>x!==t);},'Delete');}
};

/* ---------------- Arrival dates of containers ----------------
   Every change of an ETA stays on the container: moves = [{from,to,why,at,by}]. A container that carries goods of several purchases
   has one row on each; a new date goes to all of them. */
const boxNo=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function etaMove(x,to,why=''){
  if(x.eta===to)return false;
  need(isoDate(to),'Enter the new date.');need(!x.etd||x.etd<=to,(x.container||x.bl||x.booking)+': it cannot arrive before it leaves ('+fmtDate(x.etd)+').');
  x.moves=[...(x.moves||[]),{from:x.eta,to,why:String(why||'').slice(0,200),at:now(),by:whoami()}].slice(-50);x.eta=to;return true;
}
const sameBox=(s,x)=>upcomingRows(s).filter(r=>r.x.id===x.id||boxNo(x.container)&&boxNo(r.x.container)===boxNo(x.container));
const etaWas=x=>x.moves?.length?`<div class="sub">was ${esc(fmtDate(x.moves[0].from))}</div>`:'';
const shipWay=x=>[[x.vessel,x.voyage].filter(Boolean).join(' / '),x.line,[x.pol,x.pod].filter(Boolean).join(' → ')].filter(Boolean);
const shipWayCell=x=>{const [a,...rest]=shipWay(x);return a?esc(a)+(rest.length?`<div class="sub">${esc(rest.join(' · '))}</div>`:''):'—';};
function etaEdit(pid,sid){
  const x=(get(state,'purchases',pid)?.shipments||[]).find(y=>y.id===sid);if(x?.status!=='On the way')return toast('This container is no longer on the way.','warn');
  const all=sameBox(state,x);
  formModal('New arrival date · '+(x.container||x.bl||x.booking),`<div class="form-grid">${input('Arrives on','eta',x.eta,{type:'date',required:true})}${input('Why? (optional)','why','',{extra:'maxlength="200" placeholder="e.g. Delay at the port"'})}</div>`+
    (all.length>1?note('This container is on '+all.map(r=>r.p.no).join(', ')+'. All get the new date.'):'')+
    (x.moves?.length?textTable(['Changed','From','To','Why','By'],x.moves.slice().reverse().map(m=>[stamp(m.at),fmtDate(m.from),fmtDate(m.to),m.why||'—',m.by])):''),async f=>{
    const to=valOf(f,'eta'), why=valOf(f,'why');need(isoDate(to),'Enter the new date.');need(to!==x.eta,'This is the date it already has.');
    await commit(s=>{const r=(get(s,'purchases',pid)?.shipments||[]).find(y=>y.id===sid);need(r?.status==='On the way','This container is no longer on the way.');for(const y of sameBox(s,r))etaMove(y.x,to,why);});
    if(document.querySelector('.modal'))closeModal();App.render();return 'Arrival date changed.';
  },{text:'Save',page:false});
}
/* many dates at once, pasted from Excel or from the shipping line's mail: container (or BL, booking), date, note. All or nothing. */
function etaRead(s,text){
  const rows=[], seen=new Set(), open=upcomingRows(s);
  String(text||'').split(/\r?\n/).forEach((line,i)=>{
    if(!line.trim())return;
    const [no='',date='',...more]=line.split(line.includes('\t')?'\t':line.includes(';')?';':',').map(v=>v.trim()), at='Line '+(i+1)+': ', k=boxNo(no), m=date.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
    const to=m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):date, real=new Date(to+'T12:00:00Z');
    if(!i&&k&&!/\d/.test(date))return;                                                                  // a title row
    need(k,at+'the container number is missing.');need(isoDate(to)&&!isNaN(real)&&real.toISOString().slice(0,10)===to,at+'“'+date+'” is not a date. Use 27/01/2027 or 2027-01-27.');
    const hit=open.filter(({x})=>[x.container,x.bl,x.booking].some(v=>boxNo(v)===k));need(hit.length,at+no+' is not on the way.');
    for(const h of hit){need(!seen.has(h.x.id),at+no+' is in the list twice.');seen.add(h.x.id);}
    rows.push({hit,to,why:more.join(' ').trim()});
  });
  need(rows.length,'Paste at least one line.');need(rows.length<=1000,'At most 1,000 lines at once.');return rows;
}
function etaMany(){
  formModal('Change many arrival dates',note('One line for each container: container number (or BL / booking), new date, and a note if you like. You can paste three columns from Excel.')+
    `<div class="form-grid">${field('Container, date, note','<textarea class="inp of-paste" name="rows" rows="8" placeholder="MSCU1234567, 27/01/2027, Delay at the port"></textarea>',true)}</div>`,async f=>{
    let n=0;await commit(s=>{n=0;for(const r of etaRead(s,valOf(f,'rows')))for(const h of r.hit)if(etaMove(h.x,r.to,r.why))n++;need(n,'These containers already have these dates.');});
    return n+' arrival date'+(n===1?'':'s')+' changed.';
  },{text:'Change dates',page:false});
}

/* ---------------- Tracking by the shipping lines (Dec 2026) ----------------
   The AMBS server asks ShipsGo about every container on the way (POST /track; the key is a secret there). A new arrival date goes
   through etaMove, so the history shows it with “Shipping line” as the reason; vessel, voyage, ports and the line are filled in.
   x.track = {id (ShipsGo), status, last:{event,where,at}, map, at}. It runs by itself in any open AMBS tab (not salesmen) when a
   container was not checked for 6 hours; “Check now” asks at once. Receiving stays by hand. */
const TRACK_EVENT={EMSH:'Empty box at the vendor',GTIN:'In the port',LOAD:'Loaded on the vessel',DEPA:'Left the port',ARRV:'Arrived at the port',DISC:'Unloaded at the port',GTOT:'Out of the port',EMRT:'Empty box returned'};
const TRACK_STATUS={NEW:'Looking it up',INPROGRESS:'Looking it up',BOOKED:'Booked',LOADED:'Loaded',SAILING:'Sailing',ARRIVED:'At the port',DISCHARGED:'Unloaded at the port',UNTRACKED:'Not found by the line'};
const TRACK_EVERY=6*3600e3;
function trackApply(x,t){
  if(!t||typeof t!=='object')return false;
  const eta=isoDate(t.eta)?t.eta:'', etd=isoDate(t.etd)?t.etd:'';let moved=false;
  if(etd&&etd<=(eta||x.eta))x.etd=etd;
  if(eta&&eta!==x.eta){if(x.etd&&x.etd>eta)x.etd='';moved=etaMove(x,eta,'Shipping line'+(t.line?' ('+String(t.line).slice(0,60)+')':''));}
  for(const k of ['vessel','voyage','pol','pod','line'])if(typeof t[k]==='string'&&t[k].trim())x[k]=t[k].trim().slice(0,k==='voyage'?40:80);
  const l=t.last&&typeof t.last==='object'?{event:String(t.last.event||'').slice(0,8),where:String(t.last.where||'').slice(0,80),at:isoDate(t.last.at)?t.last.at:''}:null;
  x.track={id:Number.isSafeInteger(t.id)?t.id:x.track?.id||0,status:String(t.status||'').slice(0,20),last:l,map:/^https:\/\/map\.shipsgo\.com\//.test(t.map||'')?String(t.map).slice(0,200):'',at:now()};
  return moved;
}
const trackCell=x=>{const t=x.track;if(!t)return '';const l=t.last, what=[TRACK_STATUS[t.status]||'',l&&[TRACK_EVENT[l.event]||l.event,l.where,l.at&&fmtDate(l.at)].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
  return what||t.map?`<div class="sub tr-line">${esc(what)}${t.map?` <a href="${esc(t.map)}" target="_blank" rel="noopener">Map</a>`:''}</div>`:'';};
const ShipTrack={
  busy:false, off:'', at:0,
  may(){return typeof CLOUD!=='undefined'&&!!state&&!isSalesman();},
  due(s=state){const old=Date.now()-TRACK_EVERY;return upcomingRows(s).some(({x})=>!x.track||new Date(x.track.at).getTime()<old);},
  head(){
    if(!this.may())return '';
    const last=upcomingRows().map(({x})=>x.track?.at||'').sort().at(-1);
    return (this.off?`<span class="sub" title="${esc(this.off)}">Tracking is off</span>`:last?`<span class="sub">Lines checked ${esc(stamp(last))}</span>`:'')+
      (this.off?'':small(this.busy?'Checking…':'Check now','ShipTrack.run()'));
  },
  async run(auto=false){
    if(this.busy||!this.may())return;this.busy=true;this.at=Date.now();this.show();
    try{
      const r=await CLOUD.raw('POST',{},'/track'), got=r?.tracks&&typeof r.tracks==='object'?r.tracks:{};let n=0;
      if(Object.keys(got).length)await commit(s=>{n=0;for(const {x} of upcomingRows(s))if(got[x.id])try{if(trackApply(x,got[x.id]))n++;}catch(e){console.warn('track',x.container,e.message);}});
      const miss=(r?.failed||[]).length?' Not found: '+r.failed.join(', ')+'.':'';
      if(!auto||n)toast((n?n+' arrival date'+(n===1?'':'s')+' changed by the shipping lines.':'The shipping lines have no new dates.')+miss+(r?.credits?' ShipsGo has no credits left.':''),miss||r?.credits?'warn':'ok');
    }catch(e){if(e.status===501)this.off=e.message;if(!auto)toast(e.status?e.message:'No internet: the shipping lines cannot be asked now.','warn');}
    finally{this.busy=false;this.show();}
  },
  auto(){if(!this.off&&!this.busy&&this.may()&&Date.now()-this.at>15*60e3&&this.due())this.run(true);},
  show(){const b=$('#tr-head');if(b)b.innerHTML=this.head();}
};
if(typeof window!=='undefined'&&typeof setInterval==='function'){setTimeout(()=>ShipTrack.auto(),30e3);setInterval(()=>ShipTrack.auto(),5*60e3);}

/* ---------------- Freight by weight or volume ----------------
   A landed cost with split 'kg' or 'm3' keeps the weight or volume of ONE unit of every item: per = {sku: number} (costs.js counts
   with it). People type the total of the line. A raw material in KG needs no typing, and what was typed the last time is filled in. */
const SPLITS=[['value','By value (qty × price)'],['qty','By quantity'],['kg','By weight (kg)'],['m3','By volume (m³)']], SPLIT_NAME={value:'By value',qty:'By quantity',kg:'By weight',m3:'By volume'};
const byPer=split=>split==='kg'||split==='m3';
function perOf(s,sku,split){
  if(split==='kg'&&item(s,sku)?.unit==='KG')return 1;
  return s.purchases.flatMap(p=>(p.landed||[]).filter(x=>x.split===split&&x.per?.[sku]>0&&x.reverses==null)).sort((a,b)=>String(b.at).localeCompare(String(a.at)))[0]?.per[sku]||0;
}
const perText=n=>n?String(Number(n.toFixed(3))):'';
/* the boxes for the totals of each line; they show only when the split needs them */
const perBoxes=(p,pre='w')=>`<div class="form-grid of-per" hidden>${p.lines.map((l,i)=>number((item(state,l.sku)?.code||labelOf(state,l.sku))+' × '+qfmt(l.qty,item(state,l.sku)?.unit),pre+i,'',0,'any',false)).join('')}</div>`;
function perFill(form,p,split,pre='w'){p.lines.forEach((l,i)=>{const e=form.elements[pre+i];if(e&&!e.dataset.typed)e.value=perText(perOf(state,l.sku,split)*l.qty);});}
function perRead(s,f,p,split,pre='w'){
  const per={};let sum=0;
  p.lines.forEach((l,i)=>{const v=valOf(f,pre+i), n=v===''?perOf(s,l.sku,split)*l.qty:qty(v,label(item(s,l.sku)),true);if(n>0){sum+=n;per[l.sku]=Number((n/l.qty).toFixed(9));}});
  need(sum>0,p.no+': type the '+(split==='kg'?'weight':'volume')+' of at least one item.');return per;
}
const PER_NOTE='Type the total kg (or m³) of each line, for the whole quantity. Write 0 for an item that was not in this shipment.';
/* the note and the boxes follow the split */
function perWire(form,list){
  const sel=form.elements.split, draw=()=>{const on=byPer(sel.value);form.querySelectorAll('.of-per').forEach(b=>{b.hidden=!on||!!b.closest('[data-off]');});const t=form.querySelector('[data-per-note]');if(t)t.hidden=!on;if(on)for(const [p,pre] of list)perFill(form,p,sel.value,pre);};
  form.addEventListener('input',e=>{if(e.target.closest('.of-per'))e.target.dataset.typed='1';});
  sel.addEventListener('change',()=>{form.querySelectorAll('.of-per input').forEach(e=>{delete e.dataset.typed;});draw();});draw();return draw;
}
/* one freight or customs bill for goods of several purchases: every purchase gets its part as a landed cost, to the last fil */
function freightShares(purchases,amount,split,pers){
  const w=purchases.map((p,i)=>p.lines.reduce((n,l)=>n+(split==='qty'?+l.qty||0:split==='value'?(+l.qty||0)*(+l.price||0):(+l.qty||0)*(pers[i]?.[l.sku]||0)),0));
  w.forEach((n,i)=>need(n>0,purchases[i].no+(split==='value'?' has no prices. Split the bill another way.':' has nothing to split by.')));
  const out=AMBS_COSTS.shares({lines:w.map(n=>({qty:n}))},{split:'qty',amount});out.forEach((n,i)=>need(n>0,'The part of '+purchases[i].no+' would be 0. Leave it out.'));return out;
}
function freightBill(){
  const list=state.purchases.filter(p=>['Ordered','Received'].includes(p.status)&&p.lines.some(l=>!l.service)).sort(dateSort).slice(0,30);
  if(!list.length)return toast('There is no ordered purchase yet.','warn');
  const name=p=>[p.no,get(state,'partners',p.partnerId)?.name,...new Set((p.shipments||[]).filter(x=>x.status!=='Cancelled').map(x=>x.container||x.bl).filter(Boolean))].filter(Boolean).join(' · ');
  const form=formModal('Split a freight bill',`<div class="form-grid">${select('Cost type','kind',same(LANDED_KINDS),'Freight')}${number('Amount of the bill (AED, before VAT)','amount','',0,'0.01')}
    ${input('Paid to (forwarder, customs …)','vendor','',{extra:'maxlength="120"'})}${input('Bill number','ref','',{extra:'maxlength="120"'})}
    ${input('Date','date',todayISO(),{type:'date',required:true})}${select('Split','split',SPLITS,'kg')}</div>
    <div class="of-first">Which purchases are on this bill?</div><div class="sub" data-per-note>${esc(PER_NOTE)}</div>
    ${list.map((p,i)=>`<div class="of-pur" data-off>${tick(name(p),'p'+i)}${perBoxes(p,'w'+i+'_')}</div>`).join('')}`,async f=>{
    const amount=round2(qty(valOf(f,'amount'),'Amount')), date=valOf(f,'date'), split=valOf(f,'split'), kind=valOf(f,'kind'), vendor=valOf(f,'vendor').slice(0,120), ref=valOf(f,'ref').slice(0,120);
    need(amount>0,'Enter the amount.');need(isoDate(date),'Enter the date.');need(SPLIT_NAME[split],'Choose how to split.');
    const on=list.map((p,i)=>[p,'w'+i+'_',checked(f,'p'+i)]).filter(x=>x[2]);need(on.length,'Tick the purchases on this bill.');
    await commit(s=>{
      const rows=on.map(([p])=>get(s,'purchases',p.id));rows.forEach((r,i)=>need(r&&['Ordered','Received'].includes(r.status)&&sameCloudRecord(r.lines.map(l=>[l.sku,l.qty]),on[i][0].lines.map(l=>[l.sku,l.qty])),on[i][0].no+' changed. Open this form again.'));
      const twice=ref&&s.purchases.find(p=>(p.landed||[]).some(x=>x.reverses==null&&!AMBS_BOOKS.undone(p.landed,x.id)&&x.kind===kind&&String(x.ref||'').toLowerCase()===ref.toLowerCase()&&String(x.vendor||'').toLowerCase()===vendor.toLowerCase()));
      need(!twice,'Bill '+ref+' is already on '+twice?.no+'.');
      const pers=rows.map((r,i)=>byPer(split)?perRead(s,f,r,split,on[i][1]):null), parts=freightShares(rows,amount,split,pers);
      rows.forEach((r,i)=>{r.landed=[...(r.landed||[]),{id:key(),kind,amount:parts[i],date,vendor,ref,split,...(pers[i]?{per:pers[i]}:{}),at:now(),by:whoami()}];});
    });
    return 'The bill is split over '+on.length+' purchase'+(on.length===1?'':'s')+'.';
  },{text:'Split the bill',page:false});
  const draw=perWire(form,list.map((p,i)=>[p,'w'+i+'_']));
  list.forEach((p,i)=>{const t=form.elements['p'+i];t.addEventListener('change',()=>{t.closest('.of-pur').toggleAttribute('data-off',!t.checked);draw();});});
}
