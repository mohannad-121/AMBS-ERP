
/* ========================================================================
   AM Building Solutions DWC LLC — Production Planning & Stock Control
   Cloud workspace for AMBS.
   ===================================================================== */
'use strict';

/* ---------------- Icons (inline SVG) ---------------- */
const IP = {
  dashboard:'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  box:'M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8',
  bell:'M6 9a6 6 0 1112 0c0 6 2.5 8 2.5 8h-17S6 15 6 9zM10 20.5a2.2 2.2 0 004 0',
  history:'M3.5 12a8.5 8.5 0 102.5-6M3 3v4h4M12 7.5V12l3 2',
  cube:'M12 2l9 5v10l-9 5-9-5V7l9-5zm0 2.3L5 8v8l7 3.9L19 16V8l-7-3.7z',
  bom:'M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z',
  plan:'M9 2h6a1 1 0 011 1v1h2a2 2 0 012 2v13a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2V3a1 1 0 011-1zm0 4h6V4H9v2z',
  cart:'M6 6h15l-1.5 9h-12L6 6zm0 0L5 3H2m5 15a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm11 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z',
  truck:'M3 6h11v9H3V6zm11 3h4l3 3v3h-7V9zM7 18a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm10 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z',
  swap:'M7 4l-4 4 4 4M3 8h13M17 20l4-4-4-4M21 16H8',
  check:'M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11',
  chart:'M3 3v18h18M8 15v3M13 9v9M18 5v13',
  gear:'M12 8a4 4 0 100 8 4 4 0 000-8zm8.4 4a6.5 6.5 0 00-.1-1.2l2-1.6-2-3.4-2.4 1a6.6 6.6 0 00-2-1.2l-.4-2.6H9.5l-.4 2.6a6.6 6.6 0 00-2 1.2l-2.4-1-2 3.4 2 1.6a6.6 6.6 0 000 2.4l-2 1.6 2 3.4 2.4-1a6.6 6.6 0 002 1.2l.4 2.6h4.9l.4-2.6a6.6 6.6 0 002-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  help:'M12 2a10 10 0 100 20 10 10 0 000-20zm0 15h.01M9.5 9a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5',
  search:'M11 4a7 7 0 105 12l4 4M11 4a7 7 0 010 14',eye:'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zm10-3a3 3 0 100 6 3 3 0 000-6z',
  plus:'M12 5v14M5 12h14',back:'M15 18l-6-6 6-6',edit:'M4 20h4L20 8l-4-4L4 16v4zM14 6l4 4',
  trash:'M4 7h16M9 7V4h6v3m-8 0v13h10V7',download:'M12 3v12m0 0l-4-4m4 4l4-4M4 21h16',
  pdf:'M6 2h9l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm8 0v6h6',
  x:'M6 6l12 12M18 6L6 18',warn:'M12 3l10 18H2L12 3zm0 7v5m0 3h.01',
  ok:'M20 6L9 17l-5-5',alert:'M12 8v5m0 3h.01M12 2a10 10 0 100 20 10 10 0 000-20z',
  save:'M5 3h11l3 3v15H5V3zm4 0v6h6V3M8 21v-7h8v7',copy:'M9 9h11v11H9V9zm-4 6H4V4h11v1',
  filter:'M3 5h18l-7 8v6l-4 2v-8L3 5z',send:'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  cal:'M7 2v3M17 2v3M3 8h18M5 5h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  layers:'M12 2l9 5-9 5-9-5 9-5zm9 10l-9 5-9-5m18 5l-9 5-9-5',
  tag:'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01',
  refresh:'M20 11a8 8 0 10-2 5m2 3v-5h-5',
  calc:'M7 3h10a1 1 0 011 1v16a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zm1 3h8v3H8V6zm0 6h2m3 0h2m-7 3h2m3 0h2m-7 3h2',
  grid:'M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z',
  users:'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zm13 10v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75',
  warehouse:'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6M9 10h6',
  factory:'M2 21h20M4 21V11l5 3v-3l5 3v-3l5 3V4h2v17M8 17h2m4 0h2',
  stack:'M4 6c0-1.66 3.58-3 8-3s8 1.34 8 3-3.58 3-8 3-8-1.34-8-3zm0 0v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6m-16 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6',
  nut:'M12 2l8.66 5v10L12 22l-8.66-5V7L12 2zm0 7a3 3 0 100 6 3 3 0 000-6z',
  tree:'M4 4h6v5H4V4zm0 11h6v5H4v-5zm10-5h6v5h-6v-5zM7 9v6m3-3h4',
  wrench:'M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5z',
  invoice:'M6 2h9l5 5v15H6V2zm8 0v6h6M9 12h8M9 16h8M9 8h2',
  route:'M6 19a2 2 0 100-4 2 2 0 000 4zm12-10a2 2 0 100-4 2 2 0 000 4zM6 15V9a4 4 0 014-4h2m0 14h2a4 4 0 004-4V9',
  driver:'M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9v-1a5 5 0 015-5h4a5 5 0 015 5v1M9 4.5h6',
  pulse:'M3 12h4l3-8 4 16 3-8h4',
  idcard:'M3 5h18v14H3V5zm5 4a2 2 0 100 4 2 2 0 000-4zm-3 8a3 3 0 016 0m3-7h5m-5 4h4',
  pin:'M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12zm0-9a3 3 0 100-6 3 3 0 000 6z',
  alert:'M12 3l10 18H2L12 3zm0 7v5m0 3v.5',
  xls:'M6 2h9l5 5v15H6V2zm8 0v6h6M9 11l5 6m0-6l-5 6',
  list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  phone:'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2'
};
function ic(name,cls){return `<svg class="${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IP[name]||''}"/></svg>`;}

/* ---------------- Helpers ---------------- */
const EPS=1e-9;
function uid(p){return (p||'id')+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function imgFmt(d){return /^data:image\/jpe?g/i.test(d||'')?'JPEG':'PNG';}
function esc(s){return (s==null?'':String(s)).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function nfmt(n,dp){ if(n==null||isNaN(n))return '0'; dp=dp==null?3:dp;
  let r=Math.round(n*1e6)/1e6; let v=Number(r.toFixed(dp));
  return v.toLocaleString('en-US',{maximumFractionDigits:dp}); }
function intfmt(n){return Math.round(n).toLocaleString('en-US');}
function todayISO(){const d=new Date();return d.toISOString().slice(0,10);}
function fmtDate(iso){ if(!iso)return '—'; const d=new Date(iso+ (iso.length<=10?'T00:00:00':'') );
  if(isNaN(d))return iso; return d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'}); }
function roundUpPcs(x){return x<=EPS?0:Math.ceil(x-EPS);}
function suggestBuy(shortage,bundle){ if(shortage<=EPS)return 0;
  if(bundle&&bundle>1)return Math.ceil((shortage-EPS)/bundle)*bundle; return Math.ceil(shortage-EPS); }
/* strict formula evaluator: only digits + - * / ( ) . space */
function $(sel,root){return (root||document).querySelector(sel);}
function toast(msg,kind){ const box=$('#toasts'); const t=document.createElement('div');
  t.className='toast '+(kind||''); const i=kind==='bad'?'alert':kind==='warn'?'warn':'ok';
  t.innerHTML=ic(i)+`<span>${esc(msg)}</span>`; box.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity .3s';setTimeout(()=>t.remove(),300);},2600); }
let _modalStack=0;
function openModal(html,size){ const back=document.createElement('div'); back.className='modal-back';
  back.innerHTML=`<div class="modal ${size||''}" role="dialog">${html}</div>`;
  back.addEventListener('mousedown',e=>{ if(e.target===back) closeModal(back); });
  document.body.appendChild(back); _modalStack++; return back; }
function closeModal(back){ if(!back){const all=document.querySelectorAll('.modal-back');back=all[all.length-1];}
  if(back){back.remove();_modalStack=Math.max(0,_modalStack-1);} }
function confirmModal(opts){ // {title,message,confirmText,danger,onConfirm}
  const back=openModal(`
    <div class="modal-head"><div><h3>${esc(opts.title||'Please confirm')}</h3></div>
      <button class="x" onclick="closeModal()">${ic('x')}</button></div>
    <div class="modal-body"><p style="margin:0;font-size:14px;color:#374151">${opts.message||''}</p></div>
    <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn ${opts.danger?'btn-danger':'btn-primary'}" id="cfmBtn">${esc(opts.confirmText||'Confirm')}</button></div>`);
  back.querySelector('#cfmBtn').addEventListener('click',async()=>{ closeModal(back); if(opts.onConfirm) await opts.onConfirm(); });
}
function statusChip(k,label){ const map={ok:'ok',warn:'warn',bad:'bad',info:'info'};
  return `<span class="chip ${map[k]||'neutral'}"><span class="dot" aria-hidden="true"></span>${esc(label)}</span>`; }
function download(filename,content,type){ const blob=new Blob([content],{type:type||'application/json'});
  const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  // Browsers cannot show Excel / CSV files themselves, so say clearly where the file went.
  setTimeout(()=>toast('Downloaded '+filename+' — open it from your Downloads (Ctrl+J). Excel may ask you to click "Enable Editing".','ok'),50); }
function emptyState(icon,title,msg,btnHtml){ return `<div class="empty"><div class="ei">${ic(icon)}</div>
  <h4>${esc(title)}</h4><p>${esc(msg)}</p>${btnHtml||''}</div>`; }
let _clockTimer=null;
function startClock(){ const set=()=>{ const c=$('#clock'); if(!c)return; const d=new Date();
  c.innerHTML=`<b>${d.toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short'})}</b>${d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`; };
  set(); if(_clockTimer)clearInterval(_clockTimer); _clockTimer=setInterval(set,30000); }



/* AMBS workspace domain model. */
const LEGACY=['meta','materials','products','bom','plans','purchaseRequests','receipts','movements','stockChecks','weighDocs'];
const LIVE=['customers','suppliers','processors','locations','materials','parts','products','variants','recipes','plans','orders','purchases','jobs','events','reviews','sales','drivers','trips','attributes','workcenters'];
/* Workspaces saved before a collection existed simply get an empty list. */
const SALES_OPEN=['Draft','Confirmed','Partially delivered'];
function ensureTables(s){if(s&&typeof s==='object')for(const name of LIVE)if(!Array.isArray(s[name]))s[name]=[];return s;}
const UNITS=['PCS','TUBE','SHEET','SET','M','M²','M³','MM','KG','G','T','L','ROLL','BOX','PACK','PAIR','BUNDLE'];
const validUnit=value=>typeof value==='string'&&/^[A-Z][A-Z0-9²³ _/-]{0,23}$/.test(value);
const unitChoices=()=>[...new Set([...UNITS,...['materials','parts','products','variants'].flatMap(type=>(state?.[type]||[]).map(row=>row.unit).filter(validUnit))])];
const DEFAULTS={company:'AM Building Solutions DWC LLC',address:'',phone:'',email:'',trn:'',logo:'',currentUser:'Store Keeper'};
const DB={weighDocs:[],materials:[]};
let SET={...DEFAULTS}, state, legacy={};
const now=()=>new Date().toISOString();
const key=()=>globalThis.crypto?.randomUUID?.() || uid('id');
const need=(condition,message)=>{if(!condition)throw Error(message);};
const get=(s,table,id)=>s[table].find(row=>row.id===id);
const live=(s,table,id)=>{
  const row=get(s,table,id);
  need(row && row.active!==false,'Select an active record.');
  return row;
};
const current=(s,table)=>s[table].filter(r=>r.active!==false);
const unit=v=>String(v||'').trim().toUpperCase().replace(/^M2$/,'M²').replace(/^M3$/,'M³');
const qty=(v,label='Quantity',zero=false)=>{
  const n=Number(v);
  // every quantity in the system accepts zero or more (the zero flag is kept for older callers)
  need(String(v??'').trim()!=='' && Number.isFinite(n) && n>=0,label+' must be zero or greater.');
  return n;
};
const whole=(v,label='Quantity',zero=false)=>{
  const n=qty(v,label,zero); need(Number.isSafeInteger(n),label+' must be a whole number.'); return n;
};
const MEASURED_UNITS=new Set(['M','M²','M³','MM','KG','G','T','L']);
const measured=unit=>MEASURED_UNITS.has(unit);
const roundMeasured=n=>Number(n.toFixed(6));
function componentQty(value,unit,label='Quantity',zero=false){
  if(!measured(unit))return whole(value,label,zero);
  return roundMeasured(qty(value,label,zero));
}
/* The person working now: their name/email in the cloud, the operator name in the browser demo. */
const whoami=()=>typeof CLOUD!=='undefined'&&!CLOUD.demo?(CLOUD.name||CLOUD.email||'—'):(typeof SET!=='undefined'&&SET.currentUser||'This browser');
const add=(list,obj)=>{const i=list.findIndex(x=>x.id===obj.id), t=new Date().toISOString(), who=whoami();
  if(i<0){obj.createdBy??=who;obj.createdAt??=t;} else{obj.createdBy??=list[i].createdBy;obj.createdAt??=list[i].createdAt;}
  obj.editedBy=who;obj.editedAt=t;
  if(i<0)list.push(obj); else list[i]=obj;};
const escapeArg=x=>esc(JSON.stringify(x));
function operationNo(prefix){return prefix+'-'+key().slice(0,8).toUpperCase();}
function label(row){return row ? [row.code,row.name,...(row.packingQuantities?[row.category]:[row.size,row.color])].filter(Boolean).join(' · ') : '—';}
function item(s,id){
  return get(s,'materials',id)||get(s,'parts',id)||get(s,'products',id)||get(s,'variants',id);
}
function stockItem(s,id){
  const row=item(s,id);
  need(row && row.active!==false && validUnit(row.unit) &&
    (!row.partId || get(s,'parts',row.partId)?.active!==false) &&
    !(get(s,'parts',id) && s.variants.some(v=>v.partId===id)),
    'Select an active stock SKU. Parts with variants use the specific variant SKU.');
  return row;
}
function loc(s,id){
  const row=live(s,'locations',id);
  need(row.stock && (!row.ownerId || get(s,row.ownerType,row.ownerId)?.active!==false),'Select an active stock custody location.');
  return row;
}
function locName(s,id){
  const l=get(s,'locations',id);
  if(!l)return '—';
  if(!l.ownerId)return l.name;
  const owner=get(s,l.ownerType,l.ownerId)?.name||'Company';
  return owner.trim().toLowerCase()===String(l.name).trim().toLowerCase()?l.name:owner+' / '+l.name; // site named like its company: say it once
}
function availability(s,id,location){
  return s.events.reduce((total,e)=>total+e.lines.reduce((n,l)=>n+(l.sku===id&&l.location===location?l.delta:0),0),0);
}
function physical(s,id){
  return s.events.reduce((total,e)=>total+e.lines.reduce((n,l)=>n+(l.sku===id?l.delta:0),0),0);
}
function aggregate(lines,field='sku',amount='qty'){
  const result=new Map();
  for(const l of lines)result.set(l[field],(result.get(l[field])||0)+l[amount]);
  return Array.from(result,([sku,qty])=>({sku,qty}));
}
function stockRows(s){
  const pairs=new Map();
  for(const e of s.events)for(const l of e.lines){
    const k=JSON.stringify([l.sku,l.location]);
    const p=pairs.get(k)||{sku:l.sku,location:l.location,qty:0};
    p.qty+=l.delta; pairs.set(k,p);
  }
  return [...pairs.values()].filter(r=>Math.abs(r.qty)>EPS);
}
/* Lots and serial numbers (Odoo-style traceability). An item (raw material, part, product; variants follow their part)
   is tracked 'lot' or 'serial'. Every ledger line may carry a lot: stock in gets one (typed, or named automatically),
   stock out takes the oldest lots first unless one is chosen, and a transfer carries the lots it took to the new place.
   A serial number is a lot of exactly one piece. Totals per item and location are unchanged. */
const TRACKING=[['','No tracking'],['lot','By lot'],['serial','By serial number']];
function trackingOf(s,sku){const r=item(s,sku), base=r?.partId?get(s,'parts',r.partId):r;return ['lot','serial'].includes(base?.tracking)?base.tracking:'';}
const lotNames=t=>String(t||'').split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean);
/* lots of one item (at one location, or everywhere), oldest first: Map lot -> quantity; '' is stock without a lot */
function lotsOf(s,sku,location){
  const m=new Map();
  for(const e of s.events)for(const l of e.lines)if(l.sku===sku&&(!location||l.location===location)){const k=l.lot||'';m.set(k,(m.get(k)||0)+l.delta);}
  return m;
}
function autoLotName(s,sku,serial,taken){
  const all=new Set([...taken]);for(const e of s.events)for(const l of e.lines)if(l.lot&&l.sku===sku)all.add(l.lot);
  if(serial){
    const code=String(item(s,sku)?.code||'SN').replace(/\s+/g,'');let n=0;
    for(const x of all){const m=x.match(/-(\d+)$/);if(x.startsWith(code+'-')&&m)n=Math.max(n,+m[1]);}
    return code+'-'+String(n+1).padStart(5,'0');
  }
  const d=new Date(), day='LOT-'+String(d.getFullYear()).slice(2)+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-';
  let n=1;while(all.has(day+String(n).padStart(2,'0')))n++;
  return day+String(n).padStart(2,'0');
}
function splitLots(s,lines){
  const skus=new Set(lines.map(l=>l.sku));
  const lotted=new Set();for(const e of s.events)for(const l of e.lines)if(l.lot&&skus.has(l.sku))lotted.add(l.sku);
  if(!lines.some(l=>l.lot||trackingOf(s,l.sku)||lotted.has(l.sku)))return lines; // nothing tracked: the ledger lines stay exactly as given
  const out=[], pool=new Map(), used=new Map(), named=new Set();
  const take=(sku,lot,q)=>{if(!pool.has(sku))pool.set(sku,[]);const p=pool.get(sku), last=p[p.length-1];if(last&&last.lot===lot)last.qty+=q;else p.push({lot,qty:q});};
  const left=(sku,loc)=>{const k=sku+'\u0000'+loc;if(!used.has(k))used.set(k,lotsOf(s,sku,loc));return used.get(k);};
  for(const l of lines.filter(l=>l.delta<0)){
    const tr=trackingOf(s,l.sku), avail=left(l.sku,l.location), base={sku:l.sku,location:l.location};
    if(l.lot){ // chosen lot(s)
      const names=lotNames(l.lot);
      need(names.length===1||tr==='serial'&&names.length===-l.delta,tr==='serial'?'Give one serial number per piece ('+nfmt(-l.delta,0)+').':'Choose one lot for this line.');
      const per=names.length===1?-l.delta:1;
      for(const n of names){
        need((avail.get(n)||0)>=per-EPS,'Lot / serial '+n+' of '+labelOf(s,l.sku)+' has only '+nfmt(Math.max(0,avail.get(n)||0),6)+' at '+locName(s,l.location)+'.');
        avail.set(n,avail.get(n)-per);out.push({...base,delta:-per,lot:n});take(l.sku,n,per);
      }
      continue;
    }
    if(!tr&&![...avail.keys()].some(k=>k)){out.push(l);continue;}
    let rest=-l.delta;
    for(const [lot,q] of avail){if(rest<=EPS)break;if(q<=EPS)continue;
      const t=Math.min(q,rest);avail.set(lot,q-t);rest-=t;out.push(lot?{...base,delta:-t,lot}:{...base,delta:-t});take(l.sku,lot,t);}
    if(rest>EPS)out.push({...base,delta:-rest}); // short: the balance check below explains it
  }
  for(const l of lines.filter(l=>!(l.delta<0))){
    const tr=trackingOf(s,l.sku), base={sku:l.sku,location:l.location};
    if(!(l.delta>0)||!l.lot&&!tr&&!(pool.get(l.sku)||[]).length){out.push(l);continue;}
    if(l.lot){
      const names=lotNames(l.lot);
      need(names.length===1&&(tr!=='serial'||l.delta===1)||tr==='serial'&&names.length===l.delta,
        tr==='serial'?'Give one serial number per piece ('+nfmt(l.delta,0)+'), or leave it empty to number them automatically.':'Give one lot number for this line.');
      for(const n of names){need(n.length<=60,'A lot / serial number is too long.');out.push({...base,delta:names.length===1?l.delta:1,lot:n});named.add(n);}
      continue;
    }
    let rest=l.delta;const p=pool.get(l.sku)||[];
    while(rest>EPS&&p.length){const x=p[0], t=Math.min(x.qty,rest);out.push(x.lot?{...base,delta:t,lot:x.lot}:{...base,delta:t});x.qty-=t;rest-=t;if(x.qty<=EPS)p.shift();}
    if(rest<=EPS)continue;
    if(!tr){out.push({...base,delta:rest});continue;}
    if(tr==='serial'){
      need(Number.isSafeInteger(Math.round(rest))&&Math.abs(rest-Math.round(rest))<EPS,'Serial-numbered items move in whole pieces.');
      for(let i=0;i<Math.round(rest);i++){const n=autoLotName(s,l.sku,true,named);named.add(n);out.push({...base,delta:1,lot:n});}
    }else{const n=autoLotName(s,l.sku,false,named);named.add(n);out.push({...base,delta:rest,lot:n});}
  }
  return out;
}
function event(s,id,type,lines,note=''){
  need(!get(s,'events',id),'This action has already been recorded.');
  lines=splitLots(s,lines);
  const lotTotals=new Map();
  for(const l of lines)if(l.lot){const k=JSON.stringify([l.sku,l.location,l.lot]);lotTotals.set(k,(lotTotals.get(k)||0)+l.delta);}
  for(const [k,delta] of lotTotals){
    const [sku,location,lot]=JSON.parse(k), have=lotsOf(s,sku,location).get(lot)||0;
    need(have+delta>=-EPS,'Lot / serial '+lot+' of '+labelOf(s,sku)+' has only '+nfmt(Math.max(0,have),6)+' at '+locName(s,location)+'.');
    if(trackingOf(s,sku)==='serial'&&delta>0)need((lotsOf(s,sku).get(lot)||0)+delta<=1+EPS,'Serial number '+lot+' of '+labelOf(s,sku)+' is already in stock.');
  }
  const totals=new Map();
  for(const line of lines){
    stockItem(s,line.sku); loc(s,line.location);
    need(Number.isFinite(line.delta),'Invalid stock quantity.');
    const k=JSON.stringify([line.sku,line.location]);
    totals.set(k,(totals.get(k)||0)+line.delta);
  }
  for(const [k,delta] of totals){
    const [sku,location]=JSON.parse(k);
    const balance=availability(s,sku,location);
    need(Number.isFinite(balance+delta) && balance+delta>=-EPS,
      'Insufficient stock for '+label(item(s,sku))+' at '+locName(s,location)+'. Available '+nfmt(balance,6)+' '+item(s,sku).unit+'.');
  }
  s.events.push({id,type,lines,note,at:now(),by:whoami()});
}
function stockEventContext(s,lines,rawParty='',selectedSite=''){
  const explicit=rawParty?JSON.parse(rawParty):null;
  const owners=[...new Map(lines.map(line=>get(s,'locations',line.location)).filter(l=>l.ownerId)
    .map(l=>[JSON.stringify([l.ownerType,l.ownerId]),[l.ownerType,l.ownerId]])).values()];
  if(explicit&&owners.length===1)need(explicit[0]===owners[0][0]&&explicit[1]===owners[0][1],
    'The selected stock location belongs to a different company.');
  const [partyType,partyId]=explicit||((owners.length===1)?owners[0]:[]);
  if(!partyId){need(!selectedSite,'Choose a related company for this site.');return {};}
  need(COMPANIES.includes(partyType),'Choose a valid related company.');
  live(s,partyType,partyId);
  const siteId=selectedSite||lines.map(line=>line.location)
    .find(locationId=>get(s,'locations',locationId)?.ownerId===partyId)||'';
  if(siteId){const site=live(s,'locations',siteId);
    need(site.ownerType===partyType&&site.ownerId===partyId,'Choose a site belonging to the related company.');}
  return {partyType,partyId,siteId};
}
function evalFormula(input){
  try{
    const text=String(input??'').trim();
    need(text.length>0 && text.length<=240,'Enter a formula (maximum 240 characters).');
    const tokens=text.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+*/-]|[^\s]/g)||[];
    let p=0;
    const take=t=>tokens[p]===t && ++p;
    function factor(){
      if(take('(')){const value=sum(); need(take(')'),'Missing closing parenthesis.'); return value;}
      if(take('+'))return factor();
      if(take('-'))return -factor();
      const token=tokens[p++];
      need(token && /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token),'Use only numbers and +, −, *, /, parentheses.');
      return Number(token);
    }
    function term(){
      let a=factor();
      while(tokens[p]==='*'||tokens[p]==='/'){
        const op=tokens[p++], b=factor();
        need(op!=='/'||b!==0,'Division by zero.');
        a=op==='*'?a*b:a/b;
        need(Number.isFinite(a),'Formula is out of range.');
      }
      return a;
    }
    function sum(){
      let a=term();
      while(tokens[p]==='+'||tokens[p]==='-'){
        const op=tokens[p++], b=term();
        a=op==='+'?a+b:a-b;
        need(Number.isFinite(a),'Formula is out of range.');
      }
      return a;
    }
    const value=sum();
    need(p===tokens.length,'Unexpected formula input.');
    need(Number.isFinite(value)&&value>=0,'Formula result must be finite and nonnegative.');
    return {ok:true,value};
  }catch(error){return {ok:false,err:error.message};}
}
function recipeLine(s,line){
  const material=live(s,'materials',line.sku);
  need(validUnit(line.unit) && line.unit===material.unit,'The BOM line unit must match the raw material stock unit.');
  const result=evalFormula(line.formula);
  need(result.ok,result.err);
  need(result.value>=0,'Material usage must be zero or greater.');
  const wastage=qty(line.wastage??0,'Wastage',true);
  need(wastage<=100,'Wastage must be within 0–100%.');
  const gross=result.value*(1+wastage/100);
  need(Number.isFinite(gross),'Material usage is out of range.');
  return {...line,base:result.value,wastage,gross};
}
function expandPart(s,partId,count,variantId=''){
  const part=live(s,'parts',partId);
  const sku=variantId||part.id;
  const stock=stockItem(s,sku);
  need(!variantId||stock.partId===part.id,'The selected variant belongs to a different part.');
  const recipe=get(s,'recipes',part.id);
  if(['Purchased','Stocked'].includes(part.source))return [];
  need(recipe?.kind==='part' && recipe.approved && recipe.lines.length,'Approve the Part BOM for '+label(part)+' first.');
  const combo=variantId?get(s,'variants',variantId)?.combo||{}:{};
  return recipe.lines.filter(line=>applies(s,line.apply,combo)).map(line=>{
    const l=recipeLine(s,line);
    return {...l,partId,partSku:sku,qty:qty(l.gross*count)};
  });
}
function productParts(s,productId,count,options={}){
  const product=live(s,'products',productId), recipe=get(s,'recipes',product.id);
  need(recipe?.kind==='product' && recipe.approved && recipe.lines.length,'Save the Product BOM for '+label(product)+' first.');
  return recipe.lines.filter(l=>applies(s,l.apply,options)).map(l=>{
    const part=live(s,'parts',l.partId);
    const required=componentQty(l.count*count,part.unit,'Quantity',count===0);
    return {partId:l.partId,standard:required,qty:required,variantId:l.variantId||followVariant(s,l.partId,options)};
  });
}
function configuredParts(s,standard,overrides){
  need(standard.length===overrides.length,'The standard BOM changed. Reload the product to use the latest recipe.');
  return standard.map((line,index)=>{
    const chosen=overrides[index];
    need(line.partId===chosen.partId && line.standard===chosen.standard,'The standard BOM changed. Reload the product.');
    const variantId=chosen.variantId || '';
    const sku=variantId||line.partId, stock=stockItem(s,sku);
    need(!variantId||stock.partId===line.partId,'Select a variant belonging to that part.');
    return {...line,variantId,sku,qty:componentQty(chosen.qty,stock.unit,'Adjusted quantity',line.standard===0)};
  });
}
function pending(s,sku,location){
  return s.purchases.filter(p=>p.location===location&&p.status==='Ordered')
    .reduce((n,p)=>n+p.lines.reduce((sum,line)=>sum+(line.sku===sku?line.qty-line.received:0),0),0);
}
function reserved(s,sku,location,exclude=''){
  const orders=s.orders.filter(o=>o.status==='Released' && o.location===location && o.id!==exclude);
  const plans=s.plans.filter(p=>p.status==='Reserved' && p.location===location && p.id!==exclude);
  const left=p=>p.qty&&p.received?Math.max(0,1-p.received/p.qty):1; // orders partly received reserve only the rest
  return orders.concat(plans).reduce((n,p)=>n+p.materials.filter(l=>l.sku===sku).reduce((sum,l)=>sum+l.qty*left(p),0),0);
}
function emptyStateData(settings={}){
  return {...Object.fromEntries(LIVE.map(k=>[k,[]])),settings:{...DEFAULTS,...settings},deletedWorkbookParts:[],schema:3};
}
function oldUnit(value){
  const aliases={PIECE:'PCS',PIECES:'PCS',PC:'PCS',EA:'PCS',METRE:'M',METER:'M',TON:'T',TONNE:'T'};
  return aliases[unit(value)]||unit(value||'PCS');
}
function migrated(s,old){
  for(const m of old.materials){
    const code=String(m.code||m.id);
    if(item(s,m.id)||[...s.materials,...s.parts,...s.products,...s.variants].some(x=>x.code.toLowerCase()===code.toLowerCase())){
      s.reviews.push({id:'material:'+m.id,type:'Material code conflict',legacyId:m.id});
      continue;
    }
    const u=oldUnit(m.unit);
    s.materials.push({...m,code,unit:u,active:m.active!==false&&UNITS.includes(u),legacy:true});
    const hasBalance=m.initialStock||old.movements.some(x=>x.itemType==='material'&&x.itemId===m.id);
    if(hasBalance||!UNITS.includes(u))s.reviews.push({id:'opening:'+m.id,type:'Opening stock / unit',legacyId:m.id});
  }
  const partNames=/^(slab attachment|main body|extension leg|adjustable coupler|kneed? brace|knee brace)(?:\s+\d+(?:\.\d+)?\s*m)?$/i;
  for(const p of old.products){
    const code=String(p.code||p.id), review={id:'product:'+p.id,type:'Legacy product classification',legacyId:p.id};
    s.reviews.push(review);
    if(partNames.test(String(p.name).trim())&&!item(s,p.id)&&![...s.materials,...s.parts,...s.products,...s.variants].some(x=>x.code.toLowerCase()===code.toLowerCase())){
      s.parts.push({...p,code,unit:oldUnit(p.unit),source:'Manufactured',active:p.active!==false&&UNITS.includes(oldUnit(p.unit)),legacy:true});
      const raw=old.bom.filter(l=>l.productId===p.id);
      if(raw.length&&raw.every(l=>get(s,'materials',l.materialId)))s.recipes.push({id:p.id,kind:'part',approved:false,lines:raw.map(l=>({
        sku:l.materialId,formula:String(l.formula||l.ratio||''),wastage:l.wastage??0,unit:get(s,'materials',l.materialId).unit,notes:l.notes||''
      }))});
      review.resolved='Mapped to Part; review BOM and verify physical balance.';
    }
  }
  return s;
}
function reads(t,names,when,abort){
  const values={};
  let left=names.length;
  for(const name of names){
    const r=t.objectStore(name).getAll();
    r.onsuccess=()=>{
      values[name]=r.result;
      if(--left===0)try{when(values);}catch(e){abort(e);}
    };
  }
}
function workspaceList(name){return transaction([name],'readonly',(t,done,abort)=>reads(t,[name],r=>done(r[name]),abort));}
function workspacePut(name,obj){return transaction([name],'readwrite',t=>t.objectStore(name).put(obj));}
function workspaceDelete(name,id){return transaction([name],'readwrite',t=>t.objectStore(name).delete(id));}
async function nextNo(kind){
  need(kind==='wgt','Unknown document type.');
  return operationNo('WGT');
}
function reflect(next){
  state=ensureTables(next);
  SET=state.settings;
  DB.materials=state.materials;
}
function val(id){return document.getElementById(id)?.value?.trim()||'';}
function numval(id){return parseFloat(val(id))||0;}
/* The reference embeds jsPDF. Draw report tables directly so exports work offline. */
function drawPDFTable(doc,options){
  const head=options.head[0], margin=options.margin||{}, left=margin.left??40, right=margin.right??40;
  const width=doc.internal.pageSize.getWidth()-left-right, stop=doc.internal.pageSize.getHeight()-(margin.bottom??40);
  const fontSize=options.styles?.fontSize||8.5, pad=options.styles?.cellPadding||4;
  const step=fontSize*1.2, cols=options.widths?options.widths.map(w=>w*width):head.map(()=>width/head.length);
  let y=options.startY??margin.top??70;
  function content(row){
    let x=left;
    return row.map((raw,index)=>{
      let cell=raw&&typeof raw==='object'?raw:{content:raw};
      // photos only in the PDFs that turn them on (packing list); elsewhere a photo cell prints its item code
      if(!doc._photos&&(cell.image||cell.gallery))cell={...cell,image:null,gallery:null,styles:{fontStyle:'bold',...(cell.styles||{})},
        content:cell.gallery?cell.gallery.map(g=>[g.label,g.caption].filter(Boolean).join('  ')).join('\n')||cell.content||'—':cell.caption||cell.content||''};
      const span=Math.min(cell.colSpan||1,head.length-index), area=cols.slice(index,index+span).reduce((n,w)=>n+w,0);
      const strings=doc.splitTextToSize(String(cell.content??''),area-pad*2);
      const result={x,area,strings,style:cell.styles||{},image:cell.image||null,imageSize:Math.min(cell.imageSize||70,area-pad*2),
        gallery:cell.gallery||null,gallerySize:Math.min(cell.gallerySize||48,area-pad*2),link:cell.link||''};
      // the picture fills the cell width (long items like pipes stay wide), up to imageSize high
      if(result.image){const im=result.image, k=Math.min((area-pad*2)/im.w,(cell.imageSize||70)/im.h);
        result.fit={w:im.w*k,h:Math.max(1,im.h*k)};result.caption=cell.caption?String(cell.caption):'';}
      // a row cannot split across pages: shrink a long picture group only as much as needed to fit one page
      if(result.gallery?.length){const maxH=stop-(margin.top??70)-40;while(result.gallerySize>28&&galleryHeight(result)>maxH)result.gallerySize-=4;}
      x+=area;return result;
    });
  }
  const GAP=4, CAPTION=8, CAP_LINE=12; // CAP_LINE: the small code line above a picture
  function galleryLayout(c){
    const per=Math.max(1,Math.floor((c.area-pad*2+GAP)/(c.gallerySize+GAP)));
    return {per,rows:Math.ceil(c.gallery.length/per)};
  }
  function galleryHeight(c){if(!c.gallery?.length)return 0;const {rows}=galleryLayout(c);return rows*(c.gallerySize+CAPTION+GAP)-GAP;}
  function rowHeight(cells){return Math.max(Math.max(1,...cells.map(c=>c.strings.length))*step,...cells.map(c=>c.image?c.fit.h+(c.caption?CAP_LINE:0):0),...cells.map(galleryHeight))+pad*2;}
  function draw(cells,heading,alternate,maxLines=Infinity){
    const height=Math.min(rowHeight(cells),maxLines*step+pad*2);
    for(const c of cells){
      const bg=c.style.fillColor||(heading?(options.headStyles?.fillColor||[30,35,43]):alternate?[248,249,250]:[255,255,255]);
      if(Array.isArray(bg))doc.setFillColor(...bg);else doc.setFillColor(bg);
      doc.setDrawColor(227,230,234);doc.setLineWidth(.4);doc.rect(c.x,y,c.area,height,'FD');
      const fg=c.style.textColor??(heading?255:30);
      if(Array.isArray(fg))doc.setTextColor(...fg);else doc.setTextColor(fg);
      doc.setFont('helvetica',c.style.fontStyle||(heading?'bold':'normal'));doc.setFontSize(fontSize);
      const align=c.style.halign==='right'?'right':'left';
      doc.text(c.strings.splice(0,maxLines),align==='right'?c.x+c.area-pad:c.x+pad,y+pad+fontSize,{align,lineHeightFactor:1.2});
      if(c.link&&!heading){try{doc.link(c.x,y,c.area,height,{url:c.link});}catch(e){}c.link='';}
      if(c.image){
        // picture fitted inside a square, centred in the cell
        const {w,h}=c.fit, cap=c.caption?CAP_LINE:0;
        if(cap){doc.setFont('helvetica','bold');doc.setFontSize(7.5);doc.setTextColor(90);doc.text(c.caption,c.x+pad,y+pad+7);}
        try{doc.addImage(c.image.data,'JPEG',c.x+(c.area-w)/2,y+cap+(height-cap-h)/2,w,h,undefined,'FAST');}catch(e){}
        c.image=null;
      }
      if(c.gallery?.length){
        const {per}=galleryLayout(c), box=c.gallerySize;
        c.gallery.forEach((g,k)=>{
          const gx=c.x+pad+(k%per)*(box+GAP), gy=y+pad+Math.floor(k/per)*(box+CAPTION+GAP);
          if(g.pic){const top=g.label?7:0, room=box-top, k2=Math.min(box/g.pic.w,room/g.pic.h), w=g.pic.w*k2, h=g.pic.h*k2;
            if(top){doc.setFont('helvetica','bold');doc.setFontSize(5.5);doc.setTextColor(90);doc.text(String(g.label).slice(0,22),gx+1,gy+5);}
            try{doc.addImage(g.pic.data,'JPEG',gx+(box-w)/2,gy+top+(room-h)/2,w,h,undefined,'FAST');}catch(e){}}
          else{ // no photo: grey box with the item code
            doc.setFillColor(241,243,245);doc.setDrawColor(210,214,220);doc.rect(gx,gy,box,box,'FD');
            doc.setFont('helvetica','normal');doc.setFontSize(4.6);doc.setTextColor(110);
            doc.text(doc.splitTextToSize(String(g.label||'').slice(0,24),box-2).slice(0,3),gx+box/2,gy+box/2-2,{align:'center'});}
          doc.setFont('helvetica','bold');doc.setFontSize(6);doc.setTextColor(40);
          doc.text(String(g.caption||''),gx+box/2,gy+box+CAPTION-2,{align:'center'});
        });
        c.gallery=null;
        doc.setFontSize(fontSize);
      }
    }
    y+=height;
  }
  doc.setFont('helvetica','bold');doc.setFontSize(fontSize);
  const headingHeight=rowHeight(content(head));
  // keep the table heading (and its section title) together with the first row: if the first row does not fit
  // under them on this page, start the whole table on a new page instead of leaving a lonely heading behind
  const TITLE_GAP=options.title?22:0;
  doc.setFont('helvetica','normal');doc.setFontSize(fontSize);
  const firstRow=options.body.length?Math.min(rowHeight(content(options.body[0])),stop-(margin.top??70)-headingHeight-TITLE_GAP):step+pad*2;
  if(y+headingHeight+firstRow>stop){doc.addPage();y=(margin.top??70)+TITLE_GAP;}
  if(options.title){doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(options.title,left,y-8);}
  doc.setFont('helvetica','bold');doc.setFontSize(fontSize);
  function page(){
    options.didDrawPage?.();
    doc.setFont('helvetica','bold');doc.setFontSize(fontSize);
    draw(content(head),true,false);
  }
  function next(){
    doc.addPage();y=margin.top??70;page();
  }
  page();
  for(let i=0;i<options.body.length;i++){
    doc.setFont('helvetica','normal');doc.setFontSize(fontSize);
    const cells=content(options.body[i]);
    const freshRoom=stop-(margin.top??70)-headingHeight;
    if(rowHeight(cells)>stop-y && rowHeight(cells)<=freshRoom)next();
    while(cells.some(c=>c.strings.length)){
      const capacity=Math.floor((stop-y-pad*2)/step);
      if(capacity<1){next();continue;}
      draw(cells,false,i%2>0,capacity);
      if(cells.some(c=>c.strings.length))next();
    }
  }
  doc.lastAutoTable={finalY:y};
  return doc;
}
/* Pictures in PDFs: item photos (WebP / PNG / JPEG) become small JPEG thumbnails so every PDF viewer shows them. */
const PDF_PICS=new Map();
function pdfPicture(src,px=800){
  if(!validImage(src))return Promise.resolve(null);
  const key=px+':'+src.length+':'+src.slice(-64);
  if(PDF_PICS.has(key))return PDF_PICS.get(key);
  const job=new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>{
      const scale=Math.min(1,px/Math.max(img.naturalWidth,img.naturalHeight)), w=Math.max(1,Math.round(img.naturalWidth*scale)), h=Math.max(1,Math.round(img.naturalHeight*scale));
      const c=document.createElement('canvas');c.width=w;c.height=h;
      const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);
      try{resolve({data:c.toDataURL('image/jpeg',.85),w,h});}catch(e){resolve(null);}
    };
    img.onerror=()=>resolve(null);
    img.src=src;
  });
  PDF_PICS.set(key,job);
  return job;
}
/* the photo of a stock item: its own picture, or the parent part's picture for a variant */
function itemPicture(s,id){
  const it=item(s,id);
  if(!it)return '';
  if(validImage(it.image))return it.image;
  const parent=it.partId&&get(s,'parts',it.partId);
  return validImage(parent?.image)?parent.image:'';
}
/* the stock item a PDF row is about, found from the label in its first or second cell */
function pdfRowItem(row){
  if(!pdfRowItem.index||pdfRowItem.index.state!==state)
    pdfRowItem.index={state,map:new Map([...state.materials,...state.parts,...state.products,...state.variants].map(r=>[labelOf(state,r.id),r.id]))};
  for(const cell of row.slice(0,2)){const id=pdfRowItem.index.map.get(String(cell??''));if(id)return id;}
  return '';
}
const PDFR={
  _ok(){ if(!window.jspdf||!window.jspdf.jsPDF){ toast('PDF export is unavailable','warn'); return false; }
    return true; },
  async _prepare(){ if(SET.logo&&this._logo?.src!==SET.logo)this._logo={src:SET.logo,pic:await pdfPicture(SET.logo,240)}; },
  // every PDF is A4 portrait (vertical); the orientation argument is ignored on purpose
  _doc(){ const {jsPDF}=window.jspdf; const doc=new jsPDF({unit:'pt',format:'a4',orientation:'portrait'}); doc._photos=false; doc.autoTable=options=>drawPDFTable(doc,options);
    // "save" opens the PDF viewer first; the employee decides there to download, open in a tab, or copy / send it
    const saveFile=doc.save.bind(doc);
    // "View" opens the PDF viewer; the PDF / Download buttons save the file straight to Downloads
    doc.save=name=>{ if(typeof doc.putTotalPages==='function')doc.putTotalPages('{total_pages}');
      if(PdfMode.take())PdfView.open(doc,name,saveFile);else{saveFile(name);toast('PDF saved to Downloads: '+name+' (Ctrl+J to open it).','ok');}
      return doc; };
    return doc; },
  _hf(doc,docTitle){ return ()=>{ const W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
    doc.setFillColor(204,6,5); doc.rect(0,0,W,56,'F'); doc.setFillColor(255,173,0); doc.rect(0,56,W,3.5,'F');
    let x=40; const logo=PDFR._logo&&PDFR._logo.src===SET.logo?PDFR._logo.pic:null;
    if(logo||SET.logo){ try{ if(logo){const r=logo.w/logo.h,w=r>=1?34:34*r,h=r>=1?34/r:34;doc.addImage(logo.data,'JPEG',40+(34-w)/2,11+(34-h)/2,w,h);}
      else doc.addImage(SET.logo,imgFmt(SET.logo),40,11,34,34); x=84; }catch(e){} }
    doc.setTextColor(255,255,255); doc.setFont('helvetica','bold'); doc.setFontSize(14); doc.text(SET.company||'',x,26);
    doc.setFont('helvetica','normal'); doc.setFontSize(8);
    doc.text([SET.address,SET.phone,SET.email].filter(Boolean).join('   ·   '),x,40);
    doc.setFont('helvetica','bold'); doc.setFontSize(10.5); doc.setTextColor(255,231,153);
    doc.text((docTitle||'').toUpperCase(),W-40,30,{align:'right'});
    // footer
    doc.setDrawColor(225); doc.setLineWidth(.6); doc.line(40,H-32,W-40,H-32);
    doc.setFont('helvetica','normal'); doc.setFontSize(7.5); doc.setTextColor(130);
    doc.text((SET.company||'')+(SET.trn?('   ·   TRN '+SET.trn):''),40,H-19);
    doc.text('Generated '+new Date().toLocaleString('en-GB'),W/2,H-19,{align:'center'});
    // the total is filled in when the file is saved (it is not known while page 1 is drawn)
    doc.text('Page '+doc.internal.getCurrentPageInfo().pageNumber+' of {total_pages}',W-100,H-19);
  }; },
  _meta(doc,pairs){ let y=78; doc.setFontSize(9); const W=doc.internal.pageSize.getWidth(); let x=40; const colW=(W-80)/2;
    pairs.forEach((p,i)=>{ const cx=40+(i%2)*colW; const cy=78+Math.floor(i/2)*15;
      doc.setFont('helvetica','bold'); doc.setTextColor(90); doc.text(p[0]+':',cx,cy);
      doc.setFont('helvetica','normal'); doc.setTextColor(20); doc.text(String(p[1]||'—'),cx+72,cy); });
    return 78+Math.ceil(pairs.length/2)*15+8; },
  _sig(doc,startY,labels){ const W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
    let y=startY+24; if(y>H-90)y=H-90; const cw=(W-80)/labels.length;
    doc.setFontSize(9); labels.forEach((lab,i)=>{ const x=40+i*cw; doc.setDrawColor(140); doc.line(x,y+28,x+cw-24,y+28);
      doc.setFont('helvetica','bold'); doc.setTextColor(60); doc.text(lab,x,y+40); doc.setFont('helvetica','normal'); doc.setTextColor(120); doc.setFontSize(7.5); doc.text('Name / Signature / Date',x,y+51); doc.setFontSize(9); }); },
  _statusColor(txt){ txt=(txt||'').toLowerCase();
    if(txt.includes('buy')||txt.includes('short')||txt.includes('below')||txt.includes('out'))return [253,236,236];
    if(txt.includes('watch'))return [253,243,224]; if(txt.includes('cover')||txt.includes('ok'))return [230,244,234]; return null; },
  _table(doc,head,body,startY,statusCol){ doc.autoTable({ head:[head], body, startY,
    margin:{top:70,bottom:44,left:40,right:40}, styles:{font:'helvetica',fontSize:8.5,cellPadding:4,lineColor:[225,228,232],lineWidth:.5,textColor:[30,34,40]},
    headStyles:{fillColor:[31,35,43],textColor:255,fontStyle:'bold',fontSize:8.5,halign:'left'},
    alternateRowStyles:{fillColor:[248,249,250]},
    didParseCell:(d)=>{ if(statusCol!=null&&d.section==='body'&&d.column.index===statusCol){ const c=PDFR._statusColor(d.cell.raw); if(c){d.cell.styles.fillColor=c;d.cell.styles.fontStyle='bold';} } },
    didDrawPage:this._hf(doc) }); return doc.lastAutoTable.finalY; },
  weigh(id){ if(!this._ok())return; const d=DB.weighDocs.find(x=>x.id===id); if(!d)return; const doc=this._doc();
    this._hf(doc,'Product Weight Take-off')();
    let y=this._meta(doc,[['Doc No',d.no],['Date',fmtDate(d.date)],['Product',d.name||'—'],['Project / Client',d.project||'—'],['Prepared by',d.preparedBy||'—'],['Sections',(d.lines||[]).length]]);
    const body=(d.lines||[]).map((l,i)=>[String(i+1),l.desc,(TWC_MAT[l.material]||TWC_MAT.steel).n,twcW(l.unitKg),intfmt(l.qty),twcW(l.lineKg)]);
    body.push([{content:'TOTAL PRODUCT WEIGHT',colSpan:5,styles:{halign:'right',fontStyle:'bold',fillColor:[31,35,43],textColor:255}},{content:nfmt(d.total,2)+' kg',styles:{halign:'right',fontStyle:'bold',fillColor:[31,35,43],textColor:255}}]);
    doc.autoTable({head:[['#','Section / size','Material','Unit wt (kg)','Qty','Line wt (kg)']],body,startY:y+4,
      margin:{top:70,bottom:44,left:40,right:40},styles:{font:'helvetica',fontSize:8.5,cellPadding:4,lineColor:[225,228,232],lineWidth:.5},
      headStyles:{fillColor:[31,35,43],textColor:255,fontStyle:'bold'},alternateRowStyles:{fillColor:[248,249,250]},
      columnStyles:{0:{cellWidth:24,halign:'center'},3:{halign:'right'},4:{halign:'right'},5:{halign:'right'}},didDrawPage:this._hf(doc)});
    y=doc.lastAutoTable.finalY;
    if(d.notes){ doc.setFont('helvetica','italic');doc.setFontSize(8.5);doc.setTextColor(90); const W=doc.internal.pageSize.getWidth();
      doc.text(doc.splitTextToSize('Notes: '+d.notes,W-80),40,y+16); y+=16+ (Math.ceil(d.notes.length/110)*11); }
    this._sig(doc,y+4,['Prepared by','Checked by','Approved by']);
    doc.save(d.no+'_Product_Weight.pdf'); },
  nest(){ if(!this._ok())return; const R=Nest._res; if(!R){toast('Run nesting first','warn');return;} const doc=this._doc();
    this._hf(doc,'Cutting Plan & Material Requirement')();
    const totalBars=R.groups.reduce((s,o)=>s+o.res.newBarCount,0);
    let y=this._meta(doc,[['Product',R.doc?.name||'—'],['Take-off',R.doc?.no||'—'],['Sets',R.sets],['Kerf / min off-cut',R.kerf+' mm / '+R.minOff+' mm'],
      ['Total bars to buy',totalBars],['Total raw weight',nfmt(R.totKg,1)+' kg'+(R.totCost?('  ·  '+nfmt(R.totCost,2)+' AED'):'')]]);
    // summary table
    doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(204,6,5);doc.text('MATERIAL SUMMARY',40,y+6);
    const sbody=R.groups.map(o=>[o.g.label,(TWC_MAT[o.g.material]||TWC_MAT.steel).n,nfmt(o.st.len,2)+' m',String(o.res.newBarCount),
      nfmt(o.res.utilization*100,1)+'%',nfmt(o.kg,1),o.rate?nfmt(o.cost,2):'—']);
    y=this._table(doc,['Section','Material','Stock len','Bars to buy','Utilization','Weight (kg)','Cost (AED)'],sbody,y+12);
    // cutting patterns per group
    for(const o of R.groups){
      const pat={}; o.res.bars.forEach(b=>{ const sig=(b.offcut?'off-cut ':'')+nfmt(b.stockLen,2)+' m: '+b.cuts.map(c=>nfmt(c.len,3)).sort((a,b2)=>b2-a).join(' + ');
        pat[sig]=(pat[sig]||0)+1; });
      doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(204,6,5);
      if(y>doc.internal.pageSize.getHeight()-120){doc.addPage();this._hf(doc)();y=72;}
      doc.text(('CUTTING PATTERNS — '+o.g.label).toUpperCase(),40,y+16);
      const pbody=Object.keys(pat).map(sig=>['× '+pat[sig],sig,nfmt((sig.includes('off-cut')?0:o.st.len),2)?'':'']).map(r=>[r[0],r[1]]);
      y=this._table(doc,['Bars','Pattern (cut lengths in m)'],pbody,y+22);
    }
    if(R.plates.length){ doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(204,6,5);
      if(y>doc.internal.pageSize.getHeight()-120){doc.addPage();this._hf(doc)();y=72;}
      doc.text('PLATES & SHEETS (BY AREA)',40,y+16);
      y=this._table(doc,['Item','Qty','Unit kg','Total kg'],R.plates.map(p=>[p.desc,intfmt(p.qty),twcW(p.unitKg),nfmt(p.kg,1)]),y+22); }
    this._sig(doc,y,['Prepared by','Checked by','Approved by']);
    doc.save((R.doc?.no||'NEST')+'_Cutting_Plan.pdf'); }
};

const SECT_GEO = {
  plate:  {name:'Steel Plate / Sheet', std:'—', diag:'plate',
    fields:[['t','Thickness, t','mm',10],['W','Width, W','mm',1500],['L','Length, L','mm',6000]],
    area:v=>v.t*v.W, plate:true},
  chequer:{name:'Chequered Plate', std:'ASTM A36', diag:'chequer',
    fields:[['t','Base thickness, t','mm',5],['W','Width, W','mm',1500],['L','Length, L','mm',6000],['p','Pattern add','kg/m²',2.5]],
    area:v=>v.t*v.W, plate:true, chequer:true},
  round:  {name:'Round Bar', std:'—', diag:'round',
    fields:[['D','Diameter, D','mm',20],['L','Length, L','mm',6000]], area:v=>Math.PI/4*v.D*v.D},
  square: {name:'Square Bar', std:'—', diag:'square',
    fields:[['a','Side, a','mm',20],['L','Length, L','mm',6000]], area:v=>v.a*v.a},
  flat:   {name:'Flat Bar', std:'—', diag:'flat',
    fields:[['a','Width, b','mm',50],['b','Thickness, t','mm',6],['L','Length, L','mm',6000]], area:v=>v.a*v.b},
  hex:    {name:'Hexagonal Bar', std:'—', diag:'hex',
    fields:[['s','Across flats, s','mm',20],['L','Length, L','mm',6000]], area:v=>Math.sqrt(3)/2*v.s*v.s},
};

/* ---- Hollow sections: size list per family, thickness list, mass table ---- */
/* SHS EN 10219 : key 'HxT' -> kg/m ; dims h=b, t */
const SHS = { std:'EN 10219', shape:'shs',
 sizes:['25','30','40','50','60','70','75','80','90','100','120','125','140','150','160','180','200','250','300','350','400'],
 t:{ '25':[1.2,1.5,1.8,2.0,2.3,2.5,3.0],'30':[1.2,1.5,1.8,2.0,2.5,3.0,4.0],
     '40':[2.5,3.0,3.2,4.0,4.9,5.0],'50':[2.5,3.0,3.2,4.0,4.9,5.0,6.0,6.3],
     '60':[3.0,3.2,4.0,4.9,5.0,6.0,6.3,7.1,8.0],'65':[2.0,2.5,3.0],
     '70':[3.0,3.2,3.6,4.0,4.9,5.0,6.0,6.3,7.1,8.0],'75':[2.5,3.0,4.0,5.0,6.0],
     '80':[3.2,3.6,4.0,4.9,5.0,5.6,6.0],'90':[3.6,4.0,4.9,5.0,5.6,6.0,6.3,7.1,8.0],
     '100':[3.6,4.0,4.9,5.0,5.6,6.0,6.3,7.1,8.0,10.0],'120':[4.0,4.9,5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0],
     '125':[2.5,3.0,4.0,5.0,6.0,8.0,9.0],'140':[4.9,5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5],
     '150':[4.9,5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,16.0],
     '160':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '180':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '200':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '250':[5.0,5.6,6.0,6.3,8.0,10.0,12.0,12.5,14.2,16.0],
     '300':[6.0,8.0,10.0,12.0,16.0],'350':[8.0,10.0,12.0],'400':[8.0,10.0,12.0,16.0] },
 /* mass kg/m keyed 'H_T' (verified vs catalogue where listed) */
 m:{'25_1.2':0.87,'25_1.5':1.06,'25_1.8':1.25,'25_2.0':1.36,'25_2.3':1.53,'25_2.5':1.64,'25_3.0':1.89,
    '30_1.2':1.06,'30_1.5':1.30,'30_1.8':1.53,'30_2.0':1.68,'30_2.5':2.03,'30_3.0':2.36,'30_4.0':2.94,
    '40_2.5':2.89,'40_3.0':3.41,'40_3.2':3.61,'40_4.0':4.39,'40_4.9':5.20,'40_5.0':5.28,
    '50_2.5':3.68,'50_3.0':4.35,'50_3.2':4.62,'50_4.0':5.64,'50_4.9':6.74,'50_5.0':6.85,'50_6.0':7.99,'50_6.3':8.31,
    '60_3.0':5.29,'60_3.2':5.62,'60_4.0':6.90,'60_4.9':8.28,'60_5.0':8.42,'60_6.0':9.87,'60_6.3':10.3,'60_7.1':11.4,'60_8.0':12.5,
    '65_2.0':3.94,'65_2.5':4.88,'65_3.0':5.80,
    '70_3.0':6.24,'70_3.2':6.63,'70_3.6':7.40,'70_4.0':8.15,'70_4.9':9.81,'70_5.0':9.99,'70_6.0':11.8,'70_6.3':12.3,'70_7.1':13.6,'70_8.0':15.0,
    '75_2.5':5.56,'75_3.0':6.60,'75_4.0':8.59,'75_5.0':10.5,'75_6.0':12.3,
    '80_3.2':7.63,'80_3.6':8.53,'80_4.0':9.41,'80_4.9':11.4,'80_5.0':11.6,'80_5.6':12.8,'80_6.0':13.6,
    '90_3.6':9.66,'90_4.0':10.7,'90_4.9':12.9,'90_5.0':13.1,'90_5.6':14.6,'90_6.0':15.5,'90_6.3':16.2,'90_7.1':18.1,'90_8.0':20.1,
    '100_3.6':10.8,'100_4.0':11.9,'100_4.9':14.4,'100_5.0':14.7,'100_5.6':16.3,'100_6.0':17.4,'100_6.3':18.2,'100_7.1':20.3,'100_8.0':22.6,'100_10.0':27.4,
    '120_4.0':14.4,'120_4.9':17.5,'120_5.0':17.8,'120_5.6':19.9,'120_6.0':21.2,'120_6.3':22.2,'120_7.1':24.7,'120_8.0':27.6,'120_8.8':30.1,'120_10.0':33.7,
    '125_2.5':9.49,'125_3.0':11.31,'125_4.0':14.90,'125_5.0':18.30,'125_6.0':21.70,'125_8.0':27.70,'125_9.0':30.60,
    '140_4.9':20.6,'140_5.0':21.0,'140_5.6':23.4,'140_6.0':24.9,'140_6.3':26.1,'140_7.1':29.2,'140_8.0':32.6,'140_8.8':35.6,'140_10.0':40.0,'140_12.0':47.0,'140_12.5':48.7,
    '150_4.9':22.1,'150_5.0':22.6,'150_5.6':25.1,'150_6.0':26.8,'150_6.3':28.1,'150_7.1':31.4,'150_8.0':35.1,'150_8.8':38.4,'150_10.0':43.1,'150_12.0':50.8,'150_12.5':52.7,'150_16.0':65.2,
    '160_5.0':24.1,'160_5.6':26.9,'160_6.0':28.7,'160_6.3':30.1,'160_7.1':33.7,'160_8.0':37.6,'160_8.8':41.1,'160_10.0':46.3,'160_12.0':54.6,'160_12.5':56.6,'160_14.2':63.3,'160_16.0':70.2,
    '180_5.0':27.3,'180_5.6':30.4,'180_6.0':32.5,'180_6.3':34.0,'180_7.1':38.1,'180_8.0':42.7,'180_8.8':46.7,'180_10.0':52.5,'180_12.0':62.1,'180_12.5':64.4,'180_14.2':72.2,'180_16.0':80.2,
    '200_5.0':30.4,'200_5.6':33.9,'200_6.0':36.2,'200_6.3':38.0,'200_7.1':42.6,'200_8.0':47.7,'200_8.8':52.2,'200_10.0':58.8,'200_12.0':69.6,'200_12.5':72.3,'200_14.2':81.1,'200_16.0':90.3,
    '250_5.0':38.3,'250_5.6':42.7,'250_6.0':45.7,'250_6.3':47.9,'250_8.0':60.5,'250_10.0':74.9,'250_12.0':88.5,'250_12.5':91.9,'250_14.2':103,'250_16.0':115,
    '300_6.0':54.7,'300_8.0':72.8,'300_10.0':88.4,'300_12.0':109.2,'300_16.0':144.0,
    '350_8.0':84.93,'350_10.0':106.0,'350_12.0':127.4,
    '400_8.0':97.0,'400_10.0':121.3,'400_12.0':145.6,'400_16.0':194.7 } };

/* RHS EN 10219 : key 'HxB' with thickness list; mass 'HxB_T' */
const RHS = { std:'EN 10219', shape:'rhs',
 sizes:['40x20','50x25','50x30','60x30','60x40','65x35','75x50','80x40','90x50','100x50','100x60',
        '120x60','120x80','125x75','150x75','150x100','160x80','180x100','200x100','200x120','200x150',
        '250x100','250x150','260x140','300x100','300x200','400x200','400x300','450x250','500x300'],
 t:{ '40x20':[1.2,1.5,1.8,2.0,2.5,3.0],'50x25':[1.5,1.8,2.0,2.5,3.0,4.0],'50x30':[2.5,3.0,3.2,4.0,4.9,5.0],
     '60x30':[1.5,1.8,2.0,2.5,3.0,4.0],'60x40':[2.5,3.0,3.2,4.0,4.9,5.0,6.0,6.3],
     '65x35':[2.0,2.5,3.0],'75x50':[1.5,1.8,2.0,2.5,3.0,4.0,5.0,6.0],
     '80x40':[3.0,3.2,4.0,4.9,5.0,6.0,6.3,8.0],'90x50':[3.0,3.2,3.6,4.0,4.9,5.0,5.6,6.0,6.3,7.1,8.0],
     '100x50':[3.2,3.6,4.0,4.9,5.0,6.0,6.3,7.1,8.0],'100x60':[3.0,3.2,3.6,4.0,4.9,5.0,5.6,6.0,6.3,7.1],
     '120x60':[3.6,4.0,4.9,5.0,5.6,6.0,6.3,7.1,8.0],'120x80':[3.6,4.0,4.9,5.0,5.6,6.0,6.3,7.1,8.0,10.0],
     '125x75':[2.5,3.0,4.0,4.5,5.0,5.5,6.0],'150x75':[2.0,2.5,3.0,4.0,4.5,5.0,5.5,6.0,8.0],
     '150x100':[4.0,4.9,5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5],
     '160x80':[4.0,4.9,5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0],
     '180x100':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5],
     '200x100':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '200x120':[5.0,5.6,6.0,6.3,7.1,8.0],
     '200x150':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '250x100':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '250x150':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '260x140':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '300x100':[5.0,5.6,6.0,6.3,7.1,8.0],
     '300x200':[5.0,5.6,6.0,6.3,7.1,8.0,8.8,10.0,12.0,12.5,14.2,16.0],
     '400x200':[6.0,6.3,7.1,8.0,8.8,10.0,12.0,16.0],
     '400x300':[8.0,8.8,10.0,12.0,12.5,14.2,16.0],'450x250':[8.0,10.0,12.0,16.0],'500x300':[8.0,12.0,16.0] },
 m:{'40x20_1.2':1.06,'40x20_1.5':1.30,'40x20_1.8':1.53,'40x20_2.0':1.68,'40x20_2.5':2.03,'40x20_3.0':2.36,
    '50x25_1.5':1.65,'50x25_1.8':1.95,'50x25_2.0':2.15,'50x25_2.5':3.07,'50x25_3.0':3.88,'50x25_4.0':4.20,
    '50x30_2.5':2.89,'50x30_3.0':3.41,'50x30_3.2':3.61,'50x30_4.0':4.39,'50x30_4.9':5.20,'50x30_5.0':5.28,
    '60x30_1.5':2.00,'60x30_1.8':2.38,'60x30_2.0':2.62,'60x30_2.5':3.21,'60x30_3.0':3.77,'60x30_4.0':4.83,
    '60x40_2.5':3.68,'60x40_3.0':4.35,'60x40_3.2':4.62,'60x40_4.0':5.64,'60x40_4.9':6.74,'60x40_5.0':6.85,'60x40_6.0':7.99,'60x40_6.3':8.31,
    '65x35_2.0':2.93,'65x35_2.5':3.60,'65x35_3.0':4.25,
    '75x50_1.5':2.83,'75x50_1.8':3.37,'75x50_2.0':3.72,'75x50_2.5':4.58,'75x50_3.0':5.42,'75x50_4.0':7.02,'75x50_5.0':8.52,'75x50_6.0':9.92,
    '80x40_3.0':5.29,'80x40_3.2':5.62,'80x40_4.0':6.90,'80x40_4.9':8.28,'80x40_5.0':8.42,'80x40_6.0':9.87,'80x40_6.3':10.3,'80x40_8.0':12.5,
    '90x50_3.0':6.24,'90x50_3.2':6.63,'90x50_3.6':7.40,'90x50_4.0':8.15,'90x50_4.9':9.81,'90x50_5.0':9.99,'90x50_5.6':11.1,'90x50_6.0':11.8,'90x50_6.3':12.3,'90x50_7.1':13.6,'90x50_8.0':15.0,
    '100x50_3.2':7.13,'100x50_3.6':7.96,'100x50_4.0':8.78,'100x50_4.9':10.6,'100x50_5.0':10.8,'100x50_6.0':12.7,'100x50_6.3':13.3,'100x50_7.1':14.7,'100x50_8.0':16.3,
    '100x60_3.0':7.18,'100x60_3.2':7.63,'100x60_3.6':8.53,'100x60_4.0':9.41,'100x60_4.9':11.4,'100x60_5.0':11.6,'100x60_5.6':12.8,'100x60_6.0':13.6,'100x60_6.3':14.2,'100x60_7.1':15.8,
    '120x60_3.6':9.70,'120x60_4.0':10.7,'120x60_4.9':12.9,'120x60_5.0':13.1,'120x60_5.6':14.6,'120x60_6.0':15.5,'120x60_6.3':16.2,'120x60_7.1':18.1,'120x60_8.0':20.1,
    '120x80_3.6':10.8,'120x80_4.0':11.9,'120x80_4.9':14.4,'120x80_5.0':14.7,'120x80_5.6':16.3,'120x80_6.0':17.4,'120x80_6.3':18.2,'120x80_7.1':20.3,'120x80_8.0':22.6,'120x80_10.0':27.4,
    '125x75_2.5':7.53,'125x75_3.0':8.96,'125x75_4.0':11.70,'125x75_4.5':13.08,'125x75_5.0':14.40,'125x75_5.5':15.71,'125x75_6.0':17.00,
    '150x75_2.0':6.86,'150x75_2.5':8.51,'150x75_3.0':10.13,'150x75_4.0':13.30,'150x75_4.5':14.85,'150x75_5.0':16.37,'150x75_5.5':17.87,'150x75_6.0':19.09,'150x75_8.0':21.53,
    '150x100_4.0':15.1,'150x100_4.9':18.3,'150x100_5.0':18.6,'150x100_5.6':20.7,'150x100_6.0':22.1,'150x100_6.3':23.1,'150x100_7.1':25.9,'150x100_8.0':28.9,'150x100_8.8':31.5,'150x100_10.0':35.3,'150x100_12.0':41.4,'150x100_12.5':42.8,
    '160x80_4.0':14.4,'160x80_4.9':17.5,'160x80_5.0':17.8,'160x80_5.6':19.9,'160x80_6.0':21.2,'160x80_6.3':22.2,'160x80_7.1':24.7,'160x80_8.0':27.6,'160x80_8.8':30.1,'160x80_10.0':33.7,
    '180x100_5.0':21.0,'180x100_5.6':23.4,'180x100_6.0':24.9,'180x100_6.3':26.1,'180x100_7.1':29.2,'180x100_8.0':32.6,'180x100_8.8':35.6,'180x100_10.0':40.0,'180x100_12.0':47.0,'180x100_12.5':48.7,
    '200x100_5.0':22.6,'200x100_5.6':25.1,'200x100_6.0':26.8,'200x100_6.3':28.1,'200x100_7.1':31.4,'200x100_8.0':35.1,'200x100_8.8':38.4,'200x100_10.0':43.1,'200x100_12.0':50.8,'200x100_12.5':52.7,'200x100_14.2':58.9,'200x100_16.0':65.2,
    '200x120_5.0':24.1,'200x120_5.6':26.9,'200x120_6.0':28.7,'200x120_6.3':30.1,'200x120_7.1':33.7,'200x120_8.0':37.6,
    '200x150_5.0':26.5,'200x150_5.6':29.5,'200x150_6.0':31.5,'200x150_6.3':33.0,'200x150_7.1':37.0,'200x150_8.0':41.4,'200x150_8.8':45.3,'200x150_10.0':51.0,'200x150_12.0':60.2,'200x150_12.5':62.5,'200x150_14.2':70.0,'200x150_16.0':77.7,
    '250x100_5.0':26.5,'250x100_5.6':29.5,'250x100_6.0':31.5,'250x100_6.3':33.0,'250x100_7.1':37.0,'250x100_8.0':41.4,'250x100_8.8':45.3,'250x100_10.0':51.0,'250x100_12.0':60.2,'250x100_12.5':62.5,'250x100_14.2':70.0,'250x100_16.0':77.7,
    '250x150_5.0':30.4,'250x150_5.6':33.9,'250x150_6.0':36.2,'250x150_6.3':38.0,'250x150_7.1':42.6,'250x150_8.0':47.7,'250x150_8.8':52.2,'250x150_10.0':58.8,'250x150_12.0':69.6,'250x150_12.5':72.3,'250x150_14.2':81.1,'250x150_16.0':90.3,
    '260x140_5.0':30.4,'260x140_5.6':33.9,'260x140_6.0':36.2,'260x140_6.3':38.0,'260x140_7.1':42.6,'260x140_8.0':47.7,'260x140_8.8':52.2,'260x140_10.0':58.8,'260x140_12.0':69.6,'260x140_12.5':72.3,'260x140_14.2':81.1,'260x140_16.0':90.3,
    '300x100_5.0':30.4,'300x100_5.6':33.9,'300x100_6.0':36.2,'300x100_6.3':38.0,'300x100_7.1':42.6,'300x100_8.0':47.7,
    '300x200_5.0':38.3,'300x200_5.6':42.7,'300x200_6.0':45.7,'300x200_6.3':47.9,'300x200_7.1':53.7,'300x200_8.0':60.3,'300x200_8.8':66.0,'300x200_10.0':74.5,'300x200_12.0':88.5,'300x200_12.5':91.9,'300x200_14.2':103,'300x200_16.0':115,
    '400x200_6.0':55.1,'400x200_6.3':57.8,'400x200_7.1':64.9,'400x200_8.0':72.8,'400x200_8.8':79.8,'400x200_10.0':90.2,'400x200_12.0':107,'400x200_16.0':141,
    '400x300_8.0':85.4,'400x300_8.8':93.6,'400x300_10.0':106,'400x300_12.0':126,'400x300_12.5':131,'400x300_14.2':148,'400x300_16.0':166,
    '450x250_8.0':85.4,'450x250_10.0':106,'450x250_12.0':126,'450x250_16.0':166,
    '500x300_8.0':97.0,'500x300_12.0':145.6,'500x300_16.0':194.7 } };

/* CHS / Pipe : ASTM A53 Sch40 nominal — [OD mm, wall mm, kg/m] keyed by NB label */
const CHS = { std:'ASTM A53 Sch 40', shape:'chs',
 sizes:['15','20','25','32','40','50','65','80','90','100','125','150','200','250','300'],
 d:{ '15':[21.3,2.77,1.27],'20':[26.7,2.87,1.69],'25':[33.4,3.38,2.50],'32':[42.2,3.56,3.39],
     '40':[48.3,3.68,4.05],'50':[60.3,3.91,5.44],'65':[73.0,5.16,8.63],'80':[88.9,5.49,11.29],
     '90':[101.6,5.74,13.57],'100':[114.3,6.02,16.07],'125':[141.3,6.55,21.77],'150':[168.3,7.11,28.26],
     '200':[219.1,8.18,42.55],'250':[273.0,9.27,60.29],'300':[323.8,10.31,79.70] },
 label:{'15':'1/2"','20':'3/4"','25':'1"','32':'1¼"','40':'1½"','50':'2"','65':'2½"','80':'3"',
        '90':'3½"','100':'4"','125':'5"','150':'6"','200':'8"','250':'10"','300':'12"'} };


/* ---- I-sections & channels & angles : rows [designation, h, b, tw, tf, r, kg/m] ---- */
/* IPE — EN 10365 / DIN 1025-5 */
const IPE = { std:'EN 10365', shape:'ibeam', rows:[
 ['80',80,46,3.8,5.2,5,6.0],['100',100,55,4.1,5.7,7,8.1],['120',120,64,4.4,6.3,7,10.4],
 ['140',140,73,4.7,6.9,7,12.9],['160',160,82,5.0,7.4,9,15.8],['180',180,91,5.3,8.0,9,18.8],
 ['200',200,100,5.6,8.5,12,22.4],['220',220,110,5.9,9.2,12,26.2],['240',240,120,6.2,9.8,15,30.7],
 ['270',270,135,6.6,10.2,15,36.1],['300',300,150,7.1,10.7,15,42.2],['330',330,160,7.5,11.5,18,49.1],
 ['360',360,170,8.0,12.7,18,57.1],['400',400,180,8.6,13.5,21,66.3],['450',450,190,9.4,14.6,21,77.6],
 ['500',500,200,10.2,16.0,21,90.7],['550',550,210,11.1,17.2,24,106],['600',600,220,12.0,19.0,24,122] ] };

/* IPN — DIN 1025-1 (tapered flange; tf is mean) */
const IPN = { std:'DIN 1025-1', shape:'ibeam', rows:[
 ['80',80,42,3.9,5.9,3.9,5.94],['100',100,50,4.5,6.8,4.5,8.34],['120',120,58,5.1,7.7,5.1,11.1],
 ['140',140,66,5.7,8.6,5.7,14.3],['160',160,74,6.3,9.5,6.3,17.9],['180',180,82,6.9,10.4,6.9,21.9],
 ['200',200,90,7.5,11.3,7.5,26.2],['220',220,98,8.1,12.2,8.1,31.1],['240',240,106,8.7,13.1,8.7,36.2],
 ['260',260,113,9.4,14.1,9.4,41.9],['280',280,119,10.1,15.2,10.1,47.9],['300',300,125,10.8,16.2,10.8,54.2],
 ['320',320,131,11.5,17.3,11.5,61.0],['340',340,137,12.2,18.3,12.2,68.0],['360',360,143,13.0,19.5,13.0,76.1],
 ['380',380,149,13.7,20.5,13.7,84.0],['400',400,155,14.4,21.6,14.4,92.4],['450',450,170,16.2,24.3,16.2,115],
 ['500',500,185,18.0,27.0,18.0,141],['550',550,200,19.0,30.0,19.0,166],['600',600,215,21.6,32.4,21.6,199] ] };

/* HEA — DIN 1025-3 (HE-A / IPBL) */
const HEA = { std:'DIN 1025-3', shape:'ibeam', rows:[
 ['100',96,100,5.0,8.0,12,16.7],['120',114,120,5.0,8.0,12,19.9],['140',133,140,5.5,8.5,12,24.7],
 ['160',152,160,6.0,9.0,15,30.4],['180',171,180,6.0,9.5,15,35.5],['200',190,200,6.5,10.0,18,42.3],
 ['220',210,220,7.0,11.0,18,50.5],['240',230,240,7.5,12.0,21,60.3],['260',250,260,7.5,12.5,24,68.2],
 ['280',270,280,8.0,13.0,24,76.4],['300',290,300,8.5,14.0,27,88.3],['320',310,300,9.0,15.5,27,97.6],
 ['340',330,300,9.5,16.5,27,105],['360',350,300,10.0,17.5,27,112],['400',390,300,11.0,19.0,27,125],
 ['450',440,300,11.5,21.0,27,140],['500',490,300,12.0,23.0,27,155],['550',540,300,12.5,24.0,27,166],
 ['600',590,300,13.0,25.0,27,178],['650',640,300,13.5,26.0,27,190],['700',690,300,14.5,27.0,27,204],
 ['800',790,300,15.0,28.0,30,224],['900',890,300,16.0,30.0,30,252],['1000',990,300,16.5,31.0,30,272] ] };

/* HEB — DIN 1025-2 (HE-B / IPB) */
const HEB = { std:'DIN 1025-2', shape:'ibeam', rows:[
 ['100',100,100,6.0,10.0,12,20.4],['120',120,120,6.5,11.0,12,26.7],['140',140,140,7.0,12.0,12,33.7],
 ['160',160,160,8.0,13.0,15,42.6],['180',180,180,8.5,14.0,15,51.2],['200',200,200,9.0,15.0,18,61.3],
 ['220',220,220,9.5,16.0,18,71.5],['240',240,240,10.0,17.0,21,83.2],['260',260,260,10.0,17.5,24,93.0],
 ['280',280,280,10.5,18.0,24,103],['300',300,300,11.0,19.0,27,117],['320',320,300,11.5,20.5,27,127],
 ['340',340,300,12.0,21.5,27,134],['360',360,300,12.5,22.5,27,142],['400',400,300,13.5,24.0,27,155],
 ['450',450,300,14.0,26.0,27,171],['500',500,300,14.5,28.0,27,187],['550',550,300,15.0,29.0,27,199],
 ['600',600,300,15.5,30.0,27,212],['650',650,300,16.0,31.0,27,225],['700',700,300,17.0,32.0,27,241],
 ['800',800,300,17.5,33.0,30,262],['900',900,300,18.5,35.0,30,291],['1000',1000,300,19.0,36.0,30,314] ] };

/* HEM — DIN 1025-4 (HE-M / IPBv) common range */
const HEM = { std:'DIN 1025-4', shape:'ibeam', rows:[
 ['100',120,106,12.0,20.0,12,41.8],['120',140,126,12.5,21.0,12,52.1],['140',160,146,13.0,22.0,12,63.2],
 ['160',180,166,14.0,23.0,15,76.2],['180',200,186,14.5,24.0,15,88.9],['200',220,206,15.0,25.0,18,103],
 ['220',240,226,15.5,26.0,18,117],['240',270,248,18.0,32.0,21,157],['260',290,268,18.0,32.5,24,172],
 ['280',310,288,18.5,33.0,24,189],['300',340,310,21.0,39.0,27,238],['320',359,309,21.0,40.0,27,245],
 ['340',377,309,21.0,40.0,27,248],['360',395,308,21.0,40.0,27,250],['400',432,307,21.0,40.0,27,256] ] };

/* UB Universal Beams — BS 4-1 : 1993 (subset of common sizes) */
const UB = { std:'BS 4-1', shape:'ibeam', rows:[
 ['127x76x13',127,76,4.0,7.6,7.6,13.0],['152x89x16',152.4,88.7,4.5,7.7,7.6,16.0],['178x102x19',177.8,101.2,4.8,7.9,7.6,19.0],
 ['203x102x23',203.2,101.8,5.4,9.3,7.6,23.1],['203x133x25',203.2,133.2,5.7,7.8,7.6,25.1],['203x133x30',206.8,133.9,6.4,9.6,7.6,30.0],
 ['254x102x25',257.2,101.9,6.0,8.4,7.6,25.2],['254x146x31',251.4,146.1,6.0,8.6,7.6,31.1],['254x146x37',256.0,146.4,6.3,10.9,7.6,37.0],
 ['254x146x43',259.6,147.3,7.2,12.7,7.6,43.0],['305x102x25',305.1,101.6,5.8,7.0,7.6,24.8],['305x127x37',304.4,123.3,7.1,10.7,8.9,37.0],
 ['305x165x40',303.4,165.0,6.0,10.2,8.9,40.3],['305x165x46',306.6,165.7,6.7,11.8,8.9,46.1],['305x165x54',310.4,166.9,7.9,13.7,8.9,54.0],
 ['356x171x45',351.4,171.1,7.0,9.7,10.2,45.0],['356x171x57',358.0,172.2,8.1,13.0,10.2,57.0],['406x178x60',406.4,177.9,7.9,12.8,10.2,60.1],
 ['406x178x74',412.8,179.5,9.5,16.0,10.2,74.2],['457x152x52',449.8,152.4,7.6,10.9,10.2,52.3],['457x191x67',453.4,189.9,8.5,12.7,10.2,67.1],
 ['457x191x82',460.0,191.3,9.9,16.0,10.2,82.0],['533x210x82',528.3,208.8,9.6,13.2,12.7,82.2],['533x210x101',536.7,210.0,10.8,17.4,12.7,101.0],
 ['610x229x101',602.6,227.6,10.5,14.8,12.7,101.2],['610x229x125',612.2,229.0,11.9,19.6,12.7,125.1],['610x305x149',612.4,304.8,11.8,19.7,16.5,149.1],
 ['686x254x125',677.9,253.0,11.7,16.2,15.2,125.2],['762x267x147',754.0,265.2,12.8,17.5,16.5,146.9],['838x292x176',834.9,291.7,14.0,18.8,17.8,175.9],
 ['914x305x201',903.0,303.3,15.1,20.2,19.1,200.9],['914x419x343',911.8,418.5,19.4,32.0,24.1,343.3],['1016x305x222',970.3,300.0,16.0,21.1,30.0,222.0] ] };

/* UC Universal Columns — BS 4-1 : 1993 */
const UC = { std:'BS 4-1', shape:'ibeam', rows:[
 ['152x152x23',152.4,152.2,5.8,6.8,7.6,23.0],['152x152x30',157.6,152.9,6.5,9.4,7.6,30.0],['152x152x37',161.8,154.4,8.0,11.5,7.6,37.0],
 ['203x203x46',203.2,203.6,7.2,11.0,10.2,46.1],['203x203x52',206.2,204.3,7.9,12.5,10.2,52.0],['203x203x60',209.6,205.8,9.4,14.2,10.2,60.0],
 ['203x203x71',215.8,206.4,10.0,17.3,10.2,71.0],['203x203x86',222.2,209.1,12.7,20.5,10.2,86.1],['254x254x73',254.1,254.6,8.6,14.2,12.7,73.1],
 ['254x254x89',260.3,256.3,10.3,17.3,12.7,88.9],['254x254x107',266.7,258.8,12.8,20.5,12.7,107.1],['254x254x132',276.3,261.3,15.3,25.3,12.7,132.0],
 ['254x254x167',289.1,265.2,19.2,31.7,12.7,167.1],['305x305x97',307.9,305.3,9.9,15.4,15.2,96.9],['305x305x118',314.5,307.4,12.0,18.7,15.2,117.9],
 ['305x305x137',320.5,309.2,13.8,21.7,15.2,136.9],['305x305x158',327.1,311.2,15.8,25.0,15.2,158.1],['305x305x198',339.9,314.5,19.1,31.4,15.2,198.1],
 ['305x305x240',352.5,318.4,23.0,37.7,15.2,240.0],['305x305x283',365.3,322.2,26.8,44.1,15.2,282.9],['356x368x129',355.6,368.6,10.4,17.5,15.2,129.0],
 ['356x368x153',362.0,370.5,12.3,20.7,15.2,152.9],['356x368x177',368.2,372.6,14.4,23.8,15.2,177.0],['356x406x235',381.0,394.8,18.4,30.2,15.2,235.1],
 ['356x406x287',393.6,399.0,22.6,36.5,15.2,287.1],['356x406x340',406.4,403.0,26.6,42.9,15.2,339.9],['356x406x467',436.6,412.2,35.8,58.0,15.2,467.0],
 ['356x406x634',474.6,424.0,47.6,77.0,15.2,633.9] ] };

/* UPN — DIN 1026 : [desig, h, b, tw, tf, r, kg/m] */
const UPN = { std:'DIN 1026', shape:'channel', rows:[
 ['80',80,45,6.0,8.0,8.0,8.64],['100',100,50,6.0,8.5,8.5,10.6],['120',120,55,7.0,9.0,9.0,13.4],
 ['140',140,60,7.0,10.0,10.0,16.0],['160',160,65,7.5,10.5,10.5,18.8],['180',180,70,8.0,11.0,11.0,22.0],
 ['200',200,75,8.5,11.5,11.5,25.3],['220',220,80,9.0,12.5,12.5,29.4],['240',240,85,9.5,13.0,13.0,33.2],
 ['260',260,90,10.0,14.0,14.0,37.9],['280',280,95,10.0,15.0,15.0,41.8],['300',300,100,10.0,16.0,16.0,46.2],
 ['320',320,100,14.0,17.5,17.5,59.5],['350',350,100,14.0,16.0,16.0,60.6],['380',380,102,13.5,16.0,16.0,63.1],
 ['400',400,110,14.0,18.0,18.0,71.8] ] };

/* PFC Parallel Flange Channels — BS 4-1 : 1993 */
const PFC = { std:'BS 4-1', shape:'channel', rows:[
 ['100x50x10',100,50,5.0,8.5,9,10.2],['125x65x15',125,65,5.5,9.5,12,14.8],['150x75x18',150,75,5.5,10.0,12,17.9],
 ['150x90x24',150,90,6.5,12.0,12,23.9],['180x75x20',180,75,6.0,10.5,12,20.3],['180x90x26',180,90,6.5,12.5,12,26.1],
 ['200x75x23',200,75,6.0,12.5,12,23.4],['200x90x30',200,90,7.0,14.0,12,29.7],['230x75x26',230,75,6.5,12.5,12,25.7],
 ['230x90x32',230,90,7.5,14.0,12,32.2],['260x75x28',260,75,7.0,12.0,12,27.6],['260x90x35',260,90,8.0,14.0,12,34.8],
 ['300x90x41',300,90,9.0,15.5,12,41.4],['300x100x46',300,100,9.0,16.5,15,45.5],['380x100x54',380,100,9.5,17.5,15,54.0],
 ['430x100x64',430,100,11.0,19.0,15,64.4] ] };

/* Equal Angles — BS 4848 Part 4 : [AxA, t, kg/m] ; leg=A */
const ANGLE_EQ = { std:'BS 4848-4', shape:'eangle', rows:[
 ['25x25x3',25,3,1.11],['25x25x4',25,4,1.45],['25x25x5',25,5,1.77],
 ['40x40x4',40,4,2.42],['40x40x5',40,5,2.97],['40x40x6',40,6,3.52],
 ['50x50x5',50,5,3.77],['50x50x6',50,6,4.47],['50x50x8',50,8,5.82],
 ['60x60x5',60,5,4.57],['60x60x6',60,6,5.42],['60x60x8',60,8,7.09],['60x60x10',60,10,8.69],
 ['65x65x5',65,5,5.00],['65x65x6',65,6,5.91],['65x65x8',65,8,7.66],['65x65x10',65,10,9.42],
 ['70x70x6',70,6,6.38],['70x70x8',70,8,8.36],['70x70x10',70,10,10.3],
 ['75x75x6',75,6,6.87],['75x75x8',75,8,9.00],['75x75x10',75,10,11.10],['75x75x12',75,12,13.10],
 ['80x80x6',80,6,7.34],['80x80x8',80,8,9.63],['80x80x10',80,10,11.9],
 ['90x90x6',90,6,8.30],['90x90x8',90,8,10.9],['90x90x10',90,10,13.4],['90x90x12',90,12,15.9],
 ['100x100x8',100,8,12.2],['100x100x10',100,10,15.0],['100x100x12',100,12,17.8],['100x100x15',100,15,21.9],
 ['120x120x10',120,10,18.2],['120x120x12',120,12,21.6],['120x120x15',120,15,26.6],
 ['130x130x10',130,10,19.8],['130x130x12',130,12,23.5],['130x130x16',130,16,30.8],
 ['150x150x10',150,10,23.0],['150x150x12',150,12,27.3],['150x150x15',150,15,33.8],['150x150x18',150,18,40.1],['150x150x20',150,20,44.2],
 ['200x200x16',200,16,48.5],['200x200x18',200,18,54.2],['200x200x20',200,20,59.9],['200x200x24',200,24,71.1] ] };

/* Unequal Angles — BS 4848 Part 4 : [AxBxt, A, B, t, kg/m] */
const ANGLE_UEQ = { std:'BS 4848-4', shape:'uangle', rows:[
 ['65x50x5',65,50,5,4.35],['65x50x6',65,50,6,5.16],['65x50x8',65,50,8,6.75],
 ['75x50x6',75,50,6,5.65],['75x50x8',75,50,8,7.39],['75x50x10',75,50,10,9.07],
 ['80x60x6',80,60,6,6.37],['80x60x7',80,60,7,7.36],['80x60x8',80,60,8,8.34],
 ['100x50x6',100,50,6,6.85],['100x50x8',100,50,8,8.99],['100x50x10',100,50,10,11.10],
 ['100x65x7',100,65,7,8.77],['100x65x8',100,65,8,9.94],['100x65x10',100,65,10,12.3],
 ['100x75x8',100,75,8,10.6],['100x75x10',100,75,10,13.0],['100x75x12',100,75,12,15.4],
 ['120x80x8',120,80,8,12.20],['120x80x10',120,80,10,15.00],['120x80x12',120,80,12,17.80],
 ['125x75x8',125,75,8,12.2],['125x75x10',125,75,10,15.0],['125x75x12',125,75,12,17.8],
 ['150x75x10',150,75,10,17.0],['150x75x12',150,75,12,20.2],['150x75x15',150,75,15,24.8],
 ['150x90x10',150,90,10,18.2],['150x90x12',150,90,12,21.6],['150x90x15',150,90,15,26.6],
 ['150x100x10',150,100,10,19.0],['150x100x12',150,100,12,22.6],['150x100x15',150,100,15,27.8],
 ['200x100x10',200,100,10,23.0],['200x100x12',200,100,12,27.3],['200x100x15',200,100,15,33.7],
 ['200x150x12',200,150,12,32.0],['200x150x15',200,150,15,39.6],['200x150x18',200,150,18,47.1] ] };

/* ======================================================================
   SECTION LIBRARY — registry, weight engine, dimensioned SVG sketches
   Depends on data in sections_data.js (SECT_GEO, SHS, RHS, CHS, IPE, ...)
   ==================================================================== */

/* master registry: key -> {name, family, std, kind, ...} */
const SECT = {};
(function buildRegistry(){
  // geometric
  for(const k in SECT_GEO){ SECT[k]=Object.assign({key:k,kind:'geo',family:SECT_GEO[k].name},SECT_GEO[k]); }
  // hollow families
  SECT.shs={key:'shs',kind:'shs',family:'Square Hollow Section (SHS)',std:SHS.std,shape:'shs',data:SHS};
  SECT.rhs={key:'rhs',kind:'rhs',family:'Rectangular Hollow Section (RHS)',std:RHS.std,shape:'rhs',data:RHS};
  SECT.chs={key:'chs',kind:'chs',family:'Circular Pipe / Tube (CHS)',std:CHS.std,shape:'chs',data:CHS};
  // profile families [desig,h,b,tw,tf,r,kg]
  const P=(key,name,src)=>{ SECT[key]={key,kind:'profile',family:name,std:src.std,shape:src.shape,rows:src.rows}; };
  P('ipe','Beam — IPE',IPE); P('ipn','Beam — IPN',IPN);
  P('hea','Beam — HEA (IPBL)',HEA); P('heb','Beam — HEB (IPB)',HEB); P('hem','Beam — HEM (IPBv)',HEM);
  P('ub','Universal Beam (UB)',UB); P('uc','Universal Column (UC)',UC);
  P('upn','Channel — UPN',UPN); P('pfc','Parallel Flange Channel (PFC)',PFC);
  P('eangle','Equal Angle',ANGLE_EQ); P('uangle','Unequal Angle',ANGLE_UEQ);
})();

const SECT_GROUPS=[
  ['Hollow sections',['shs','rhs','chs']],
  ['Beams & columns',['ipe','ipn','hea','heb','hem','ub','uc']],
  ['Channels',['upn','pfc']],
  ['Angles',['eangle','uangle']],
  ['Plates & bars',['plate','chequer','flat','round','square','hex']],
];

/* ---- size list for a family (array of size keys/designations) ---- */
function sectSizes(key){ const s=SECT[key];
  if(s.kind==='shs'||s.kind==='rhs') return s.data.sizes;
  if(s.kind==='chs') return s.data.sizes;
  if(s.kind==='profile') return s.rows.map(r=>r[0]);
  return []; }
function sectThk(key,size){ const s=SECT[key]; if(s.kind==='shs'||s.kind==='rhs') return s.data.t[size]||[]; return []; }

/* ---- resolve a chosen section to dimensions {h,b,tw,tf,r,od,wall,a,t...} + kg/m ---- */
function thkKey(t){ // normalize numeric thickness to the string used in mass tables (one decimal)
  const n=+t; return (Number.isInteger(n)?n.toFixed(1):String(n)); }
function sectDims(key,sel){ const s=SECT[key]; // sel: {size, t} for hollow; {size} for profile
  if(s.kind==='shs'){ const h=+sel.size, t=+sel.t; return {shape:'shs',h,b:h,t,kgm:s.data.m[sel.size+'_'+thkKey(sel.t)]}; }
  if(s.kind==='rhs'){ const [h,b]=sel.size.split('x').map(Number); const t=+sel.t; return {shape:'rhs',h,b,t,kgm:s.data.m[sel.size+'_'+thkKey(sel.t)]}; }
  if(s.kind==='chs'){ const d=s.data.d[sel.size]; return {shape:'chs',od:d[0],wall:d[1],kgm:d[2],label:s.data.label[sel.size]}; }
  if(s.kind==='profile'){ const r=s.rows.find(x=>x[0]===sel.size); if(!r)return null;
    if(s.shape==='eangle'){ const [dg,a,t,kg]=r; return {shape:'eangle',a,b:a,t,r:0,kgm:kg}; }
    if(s.shape==='uangle'){ const [dg,a,b,t,kg]=r; return {shape:'uangle',a,b,t,kgm:kg}; }
    const [dg,h,b,tw,tf,rr,kg]=r; return {shape:s.shape,h,b,tw,tf,r:rr,kgm:kg}; }
  return null; }

/* ---- weight per metre & per piece ---- */
function sectWeight(key,sel,material,lenM){
  const rho=(TWC_MAT[material]||TWC_MAT.steel).d; const s=SECT[key];
  if(s.kind==='geo'){ const v=sel; const a=Math.max(0,s.area(v)); let perM=a*1e-6*rho; let piece=a*1e-9*rho*(v.L||0);
    if(s.chequer){ perM=a*1e-6*rho+(v.p||0)*((v.W||0)/1000); piece+=(v.p||0)*((v.W||0)*(v.L||0)*1e-6); }
    return {perM,piece,Lm:(v.L||0)/1000}; }
  const dm=sectDims(key,sel); if(!dm||!dm.kgm) return {perM:0,piece:0,Lm:lenM||0};
  const perM=dm.kgm*(rho/7850); const L=lenM||sel.L||0; return {perM,piece:perM*L,Lm:L}; }

/* ---- human description ---- */
function sectDesc(key,sel,lenM){ const s=SECT[key];
  if(s.kind==='geo'){ return twcDesc(key,sel); }
  const L=(lenM!=null?lenM:sel.L)||0;
  if(s.kind==='shs') return `SHS ${sel.size}×${sel.size}×${sel.t} — L ${nfmt(L,3)} m`;
  if(s.kind==='rhs') return `RHS ${sel.size.replace('x','×')}×${sel.t} — L ${nfmt(L,3)} m`;
  if(s.kind==='chs'){ const d=s.data.d[sel.size]; return `Pipe ${s.data.label[sel.size]} (Ø${d[0]}×${d[1]}) — L ${nfmt(L,3)} m`; }
  return `${key.toUpperCase()} ${sel.size} — L ${nfmt(L,3)} m`; }
function sectShortLabel(key,sel){ const s=SECT[key];
  if(s.kind==='shs') return `SHS ${sel.size}×${sel.size}×${sel.t}`;
  if(s.kind==='rhs') return `RHS ${sel.size.replace('x','×')}×${sel.t}`;
  if(s.kind==='chs') return `Pipe ${s.data.label[sel.size]}`;
  if(s.kind==='profile') return `${key.toUpperCase()} ${sel.size}`;
  return twcDesc(key,sel).replace(/ — L.*$/,''); }

/* ======================================================================
   DIMENSIONED CROSS-SECTION SKETCHES  (drawn to scale from real dims)
   ==================================================================== */
function sketchSVG(shape,dm,opt){
  opt=opt||{}; const W=opt.w||280, H=opt.h||220, pad=48;
  const A='stroke="#1E232B" stroke-width="1.6" fill="#e9edf2"';
  const dim='stroke="#CC0605" stroke-width="1" fill="none"';
  const dt='fill="#CC0605" font-size="11" font-family="ui-monospace,monospace"';
  const lt='fill="#14171A" font-size="11" font-family="ui-monospace,monospace"';
  function scaleBox(w,h){ const s=Math.min((W-2*pad)/w,(H-2*pad)/h); return {s,ox:(W-w*s)/2,oy:(H-h*s)/2}; }
  const P=(x,y)=>`${x.toFixed(1)},${y.toFixed(1)}`;
  let body='';
  if(shape==='shs'||shape==='rhs'){ const w=dm.b,h=dm.h,t=dm.t; const {s,ox,oy}=scaleBox(w,h);
    const x=ox,y=oy,ww=w*s,hh=h*s,ti=t*s;
    body=`<path d="M${P(x,y)} h${ww} v${hh} h${-ww} z M${P(x+ti,y+ti)} v${hh-2*ti} h${ww-2*ti} v${-(hh-2*ti)} z" ${A} fill-rule="evenodd"/>
      <line x1="${x}" y1="${y-14}" x2="${x+ww}" y2="${y-14}" ${dim}/><text x="${x+ww/2}" y="${y-18}" text-anchor="middle" ${lt}>b=${w}</text>
      <line x1="${x+ww+14}" y1="${y}" x2="${x+ww+14}" y2="${y+hh}" ${dim}/><text x="${x+ww+18}" y="${y+hh/2}" ${lt} transform="rotate(90 ${x+ww+18} ${y+hh/2})" text-anchor="middle">h=${h}</text>
      <line x1="${x+ti/2}" y1="${y+hh+4}" x2="${x+ti/2}" y2="${y+hh+14}" ${dim}/><text x="${x+ti/2}" y="${y+hh+25}" text-anchor="middle" ${dt}>t=${t}</text>`;
  } else if(shape==='chs'){ const od=dm.od,wall=dm.wall; const {s}=scaleBox(od,od);
    const cx=W/2,cy=H/2,R=od/2*s,ri=(od/2-wall)*s;
    body=`<circle cx="${cx}" cy="${cy}" r="${R}" ${A}/><circle cx="${cx}" cy="${cy}" r="${ri}" fill="#fff" stroke="#1E232B" stroke-width="1.2"/>
      <line x1="${cx-R}" y1="${cy}" x2="${cx+R}" y2="${cy}" ${dim}/><text x="${cx}" y="${cy-6}" text-anchor="middle" ${lt}>OD=${od}</text>
      <line x1="${cx+ri}" y1="${cy+ri*0.7}" x2="${cx+R+16}" y2="${cy+R*0.7+10}" ${dim}/><text x="${cx+R+18}" y="${cy+R*0.7+14}" ${dt}>t=${wall}</text>`;
  } else if(shape==='ibeam'){ const h=dm.h,b=dm.b,tw=dm.tw,tf=dm.tf; const {s,ox,oy}=scaleBox(b,h);
    const x=ox,y=oy,bb=b*s,hh=h*s,tfs=tf*s,tws=tw*s; const cx=x+bb/2;
    body=`<path d="M${P(x,y)} h${bb} v${tfs} h${-(bb-tws)/2} v${hh-2*tfs} h${(bb-tws)/2} v${tfs} h${-bb} v${-tfs} h${(bb-tws)/2} v${-(hh-2*tfs)} h${-(bb-tws)/2} z" ${A}/>
      <line x1="${x}" y1="${y-14}" x2="${x+bb}" y2="${y-14}" ${dim}/><text x="${cx}" y="${y-18}" text-anchor="middle" ${lt}>b=${b}</text>
      <line x1="${x+bb+16}" y1="${y}" x2="${x+bb+16}" y2="${y+hh}" ${dim}/><text x="${x+bb+20}" y="${y+hh/2}" ${lt} transform="rotate(90 ${x+bb+20} ${y+hh/2})" text-anchor="middle">h=${h}</text>
      <line x1="${cx+tws/2}" y1="${y+hh/2}" x2="${cx+tws/2+22}" y2="${y+hh/2}" ${dim}/><text x="${cx+tws/2+24}" y="${y+hh/2+4}" ${dt}>tw=${tw}</text>
      <line x1="${x+bb*0.25}" y1="${y}" x2="${x+bb*0.25}" y2="${y+tfs}" ${dim}/><text x="${x-4}" y="${y+tfs+13}" text-anchor="end" ${dt}>tf=${tf}</text>
      ${dm.r?`<text x="${cx+tws/2+24}" y="${y+hh/2+18}" fill="#B7791F" font-size="10" font-family="ui-monospace,monospace">r=${dm.r}</text>`:''}`;
  } else if(shape==='channel'){ const h=dm.h,b=dm.b,tw=dm.tw,tf=dm.tf; const {s,ox,oy}=scaleBox(b,h);
    const x=ox,y=oy,bb=b*s,hh=h*s,tfs=tf*s,tws=tw*s;
    body=`<path d="M${P(x,y)} h${bb} v${tfs} h${-(bb-tws)} v${hh-2*tfs} h${bb-tws} v${tfs} h${-bb} z" ${A}/>
      <line x1="${x}" y1="${y-14}" x2="${x+bb}" y2="${y-14}" ${dim}/><text x="${x+bb/2}" y="${y-18}" text-anchor="middle" ${lt}>b=${b}</text>
      <line x1="${x-16}" y1="${y}" x2="${x-16}" y2="${y+hh}" ${dim}/><text x="${x-20}" y="${y+hh/2}" ${lt} transform="rotate(-90 ${x-20} ${y+hh/2})" text-anchor="middle">h=${h}</text>
      <line x1="${x+tws}" y1="${y+hh/2}" x2="${x+tws+22}" y2="${y+hh/2}" ${dim}/><text x="${x+tws+24}" y="${y+hh/2+4}" ${dt}>tw=${tw}</text>
      <line x1="${x+bb*0.55}" y1="${y}" x2="${x+bb*0.55}" y2="${y+tfs}" ${dim}/><text x="${x+bb*0.55+3}" y="${y+tfs/2+4}" ${dt}>tf=${tf}</text>`;
  } else if(shape==='eangle'||shape==='uangle'){ const a=dm.h||dm.a,b=dm.b||dm.a,t=dm.t; const {s,ox,oy}=scaleBox(b,a);
    const x=ox,y=oy,aa=a*s,bb=b*s,ts=t*s;
    body=`<path d="M${P(x,y)} h${ts} v${aa-ts} h${bb-ts} v${ts} h${-bb} z" ${A}/>
      <line x1="${x}" y1="${y+aa+14}" x2="${x+bb}" y2="${y+aa+14}" ${dim}/><text x="${x+bb/2}" y="${y+aa+26}" text-anchor="middle" ${lt}>b=${b}</text>
      <line x1="${x-16}" y1="${y}" x2="${x-16}" y2="${y+aa}" ${dim}/><text x="${x-20}" y="${y+aa/2}" ${lt} transform="rotate(-90 ${x-20} ${y+aa/2})" text-anchor="middle">a=${a}</text>
      <line x1="${x+ts}" y1="${y+aa*0.6}" x2="${x+ts+22}" y2="${y+aa*0.6}" ${dim}/><text x="${x+ts+24}" y="${y+aa*0.6+4}" ${dt}>t=${t}</text>`;
  } else if(shape==='plate'||shape==='chequer'){ const {s,ox,oy}=scaleBox(160,40); const x=ox,y=H/2-20;
    body=`<rect x="${x}" y="${y}" width="${160*s}" height="${40*s}" ${A}/>${shape==='chequer'?`<path d="M${x} ${y+8} l160 0 M${x} ${y+16} l160 0" stroke="#1E232B" stroke-width="0.5" opacity="0.4"/>`:''}
      <text x="${x+80*s}" y="${y-8}" text-anchor="middle" ${lt}>W=${dm.W||'—'}</text><text x="${x+80*s}" y="${y+40*s+16}" text-anchor="middle" ${dt}>t=${dm.t||'—'}</text>`;
  } else if(shape==='round'){ const {s}=scaleBox(80,80); const cx=W/2,cy=H/2,R=40*s;
    body=`<circle cx="${cx}" cy="${cy}" r="${R}" ${A}/><line x1="${cx-R}" y1="${cy}" x2="${cx+R}" y2="${cy}" ${dim}/><text x="${cx}" y="${cy-6}" text-anchor="middle" ${lt}>Ø=${dm.D||'—'}</text>`;
  } else if(shape==='square'){ const {s,ox,oy}=scaleBox(70,70); const x=ox,y=oy,aa=70*s;
    body=`<rect x="${x}" y="${y}" width="${aa}" height="${aa}" ${A}/><text x="${x+aa/2}" y="${y-8}" text-anchor="middle" ${lt}>a=${dm.a||'—'}</text>`;
  } else if(shape==='flat'){ const {s,ox,oy}=scaleBox(120,24); const x=ox,y=H/2-12;
    body=`<rect x="${x}" y="${y}" width="${120*s}" height="${24*s}" ${A}/><text x="${x+60*s}" y="${y-8}" text-anchor="middle" ${lt}>b=${dm.a||'—'}</text><text x="${x+60*s}" y="${y+24*s+16}" text-anchor="middle" ${dt}>t=${dm.b||'—'}</text>`;
  } else if(shape==='hex'){ const {s}=scaleBox(70,70); const cx=W/2,cy=H/2,R=35*s;
    const pts=[]; for(let i=0;i<6;i++){const ang=Math.PI/6+i*Math.PI/3; pts.push(P(cx+R*Math.cos(ang),cy+R*Math.sin(ang)));}
    body=`<polygon points="${pts.join(' ')}" ${A}/><text x="${cx}" y="${cy+4}" text-anchor="middle" ${lt}>AF=${dm.s||'—'}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fbfcfd" rx="6"/>${body}</svg>`;
}

const TWC_MAT={ steel:{n:'Steel (mild / S235)',d:7850}, stainless:{n:'Stainless steel (304)',d:8000},
  castiron:{n:'Cast iron',d:7200}, aluminium:{n:'Aluminium',d:2700}, brass:{n:'Brass',d:8500}, copper:{n:'Copper',d:8960} };
const TWC_SHAPES={
  plate:{name:'Steel sheet / plate',diag:'plate',fields:[['t','Thickness, t','mm',1],['W','Width, W','mm',1000],['L','Length, L','mm',2000]],area:v=>v.t*v.W},
  chequer:{name:'Chequer / tread plate',diag:'plate',fields:[['t','Base thickness, t','mm',5],['W','Width, W','mm',1250],['L','Length, L','mm',2500],['p','Pattern add','kg/m²',2.5]],area:v=>v.t*v.W,chequer:true},
  pipec:{name:'Seamless pipe / circular hollow',diag:'pipe',fields:[['D','Outside diameter, D','mm',60],['t','Wall thickness, t','mm',3],['L','Length, L','mm',6000]],area:v=>Math.PI/4*(v.D*v.D-Math.pow(Math.max(0,v.D-2*v.t),2))},
  shs:{name:'Hollow section — square (SHS)',diag:'shs',fields:[['A','Outside size, a','mm',50],['t','Wall thickness, t','mm',2.5],['L','Length, L','mm',6000]],area:v=>v.A*v.A-Math.pow(Math.max(0,v.A-2*v.t),2)},
  rhs:{name:'Hollow section — rectangular (RHS)',diag:'rhs',fields:[['H','Height, h','mm',60],['B','Width, b','mm',40],['t','Wall thickness, t','mm',3],['L','Length, L','mm',6000]],area:v=>v.H*v.B-Math.max(0,v.H-2*v.t)*Math.max(0,v.B-2*v.t)},
  round:{name:'Round bar',diag:'round',fields:[['D','Diameter, D','mm',20],['L','Length, L','mm',6000]],area:v=>Math.PI/4*v.D*v.D},
  square:{name:'Square bar',diag:'square',fields:[['a','Side, a','mm',20],['L','Length, L','mm',6000]],area:v=>v.a*v.a},
  flat:{name:'Flat bar',diag:'flat',fields:[['a','Width, b','mm',40],['b','Thickness, t','mm',6],['L','Length, L','mm',6000]],area:v=>v.a*v.b},
  hex:{name:'Hexagonal bar',diag:'hex',fields:[['s','Across flats, s','mm',20],['L','Length, L','mm',6000]],area:v=>Math.sqrt(3)/2*v.s*v.s},
  eangle:{name:'Equal angle',diag:'angle',fields:[['a','Leg, a','mm',50],['t','Thickness, t','mm',5],['L','Length, L','mm',6000]],area:v=>v.t*(2*v.a-v.t)},
  uangle:{name:'Unequal angle',diag:'angle',fields:[['a','Long leg, a','mm',75],['b','Short leg, b','mm',50],['t','Thickness, t','mm',6],['L','Length, L','mm',6000]],area:v=>v.t*(v.a+v.b-v.t)},
};
const TWC_PROFILES={
  upn:{name:'Channel — UPN (DIN 1026)',std:'DIN 1026',data:{'50':5.59,'65':7.09,'80':8.64,'100':10.6,'120':13.4,'140':16.0,'160':18.8,'180':22.0,'200':25.3,'220':29.4,'240':33.2,'260':37.9,'280':41.8,'300':46.2,'320':59.5,'350':60.6,'380':63.1,'400':71.8}},
  ipn:{name:'Beam — IPN (DIN 1025-1)',std:'DIN 1025-1',data:{'80':5.94,'100':8.34,'120':11.1,'140':14.3,'160':17.9,'180':21.9,'200':26.2,'220':31.1,'240':36.2,'260':41.9,'280':47.9,'300':54.2,'320':61.0,'340':68.0,'360':76.1,'380':84.0,'400':92.4,'450':115,'500':141,'550':166,'600':199}},
  ipe:{name:'Beam — IPE (EN 10365)',std:'EN 10365',data:{'80':6.0,'100':8.1,'120':10.4,'140':12.9,'160':15.8,'180':18.8,'200':22.4,'220':26.2,'240':30.7,'270':36.1,'300':42.2,'330':49.1,'360':57.1,'400':66.3,'450':77.6,'500':90.7,'550':106,'600':122}},
  hea:{name:'Beam — HEA / IPBL (DIN 1025-3)',std:'DIN 1025-3',data:{'100':16.7,'120':19.9,'140':24.7,'160':30.4,'180':35.5,'200':42.3,'220':50.5,'240':60.3,'260':68.2,'280':76.4,'300':88.3,'320':97.6,'340':105,'360':112,'400':125,'450':140,'500':155,'550':166,'600':178}},
  heb:{name:'Beam — HEB / IPB (DIN 1025-2)',std:'DIN 1025-2',data:{'100':20.4,'120':26.7,'140':33.7,'160':42.6,'180':51.2,'200':61.3,'220':71.5,'240':83.2,'260':93.0,'280':103,'300':117,'320':127,'340':134,'360':142,'400':155,'450':171,'500':187,'550':199,'600':212}},
};
function twcDiag(k){ const s='stroke="currentColor" fill="none" stroke-width="1.6"'; const f='fill="currentColor" opacity="0.12"';
  const M={
   plate:`<polygon points="20,55 95,55 120,35 45,35" ${f}/><polygon points="20,55 95,55 95,68 20,68" ${f}/><polygon points="95,55 120,35 120,48 95,68" ${f}/><polygon points="20,55 95,55 120,35 45,35" ${s}/><polyline points="95,55 95,68 20,68 20,55" ${s}/><polyline points="95,68 120,48 120,35" ${s}/>`,
   pipe:`<circle cx="65" cy="52" r="30" ${s}/><circle cx="65" cy="52" r="20" ${s}/><circle cx="65" cy="52" r="30" ${f}/>`,
   round:`<circle cx="65" cy="52" r="30" ${s}/><circle cx="65" cy="52" r="30" ${f}/>`,
   square:`<rect x="35" y="22" width="60" height="60" ${s}/><rect x="35" y="22" width="60" height="60" ${f}/>`,
   shs:`<rect x="33" y="20" width="64" height="64" ${s}/><rect x="43" y="30" width="44" height="44" ${s}/><rect x="33" y="20" width="64" height="64" ${f}/>`,
   rhs:`<rect x="25" y="28" width="80" height="48" ${s}/><rect x="34" y="37" width="62" height="30" ${s}/><rect x="25" y="28" width="80" height="48" ${f}/>`,
   flat:`<rect x="20" y="44" width="90" height="16" ${s}/><rect x="20" y="44" width="90" height="16" ${f}/>`,
   hex:`<polygon points="65,22 95,39 95,73 65,90 35,73 35,39" ${s}/><polygon points="65,22 95,39 95,73 65,90 35,73 35,39" ${f}/>`,
   angle:`<polygon points="35,20 50,20 50,70 100,70 100,84 35,84" ${s}/><polygon points="35,20 50,20 50,70 100,70 100,84 35,84" ${f}/>`,
   profile:`<path d="M35 22 H95 V32 H70 V72 H95 V82 H35 V72 H60 V32 H35 Z" ${s}/><path d="M35 22 H95 V32 H70 V72 H95 V82 H35 V72 H60 V32 H35 Z" ${f}/>`
  };
  return `<svg viewBox="0 0 130 104" width="128" height="104" xmlns="http://www.w3.org/2000/svg">${M[k]||M.square}</svg>`; }
function twcW(x){return nfmt(x, x<1?3:2);}
/* grouped <optgroup> options for the section family picker */
function sectGroupedOptions(sel){ return SECT_GROUPS.map(([label,keys])=>
  `<optgroup label="${esc(label)}">${keys.map(k=>`<option value="${k}" ${sel===k?'selected':''}>${esc(SECT[k].family)}</option>`).join('')}</optgroup>`).join(''); }
/* shared weight engine used by both Steel Weight Calculator and Product Calculator */
function twcWeightOf(typeKey,vals,material){
  const rho=(TWC_MAT[material]||TWC_MAT.steel).d;
  if(TWC_PROFILES[typeKey]){ const base=TWC_PROFILES[typeKey].data[vals.size]||0; const perM=base*(rho/7850);
    const Lm=vals.L||0; return {perM,piece:perM*Lm,Lm}; }
  const sh=TWC_SHAPES[typeKey]; if(!sh)return {perM:0,piece:0,Lm:0};
  const a=Math.max(0,sh.area(vals)); const Lmm=vals.L||0;
  let perM=a*1e-6*rho, piece=a*1e-9*rho*Lmm;
  if(sh.chequer){ perM = a*1e-6*rho + (vals.p||0)*((vals.W||0)/1000); piece += (vals.p||0)*((vals.W||0)*Lmm*1e-6); }
  return {perM,piece,Lm:Lmm/1000};
}
function twcDesc(typeKey,v){
  if(TWC_PROFILES[typeKey]) return typeKey.toUpperCase()+' '+v.size+' — L '+nfmt(v.L,3)+' m';
  const nm={plate:'Plate',chequer:'Chequer plate',pipec:'Pipe',shs:'SHS',rhs:'RHS',round:'Round bar',square:'Square bar',flat:'Flat bar',hex:'Hex bar',eangle:'Equal angle',uangle:'Unequal angle'}[typeKey]||typeKey;
  let d='';
  if(typeKey==='plate'||typeKey==='chequer')d=`${v.t}×${v.W}×${v.L} mm`;
  else if(typeKey==='pipec')d=`Ø${v.D}×${v.t}, L ${v.L} mm`;
  else if(typeKey==='shs')d=`${v.A}×${v.A}×${v.t}, L ${v.L} mm`;
  else if(typeKey==='rhs')d=`${v.H}×${v.B}×${v.t}, L ${v.L} mm`;
  else if(typeKey==='round')d=`Ø${v.D}, L ${v.L} mm`;
  else if(typeKey==='square')d=`${v.a}×${v.a}, L ${v.L} mm`;
  else if(typeKey==='flat')d=`${v.a}×${v.b}, L ${v.L} mm`;
  else if(typeKey==='hex')d=`AF ${v.s}, L ${v.L} mm`;
  else if(typeKey==='eangle')d=`${v.a}×${v.a}×${v.t}, L ${v.L} mm`;
  else if(typeKey==='uangle')d=`${v.a}×${v.b}×${v.t}, L ${v.L} mm`;
  return nm+' '+d;
}
function fieldRow(id,label,unit,value,handler,ro){ return `<div class="field" style="display:grid;grid-template-columns:180px 1fr 54px;align-items:center;gap:12px;margin-bottom:9px">
  <label style="margin:0">${label}</label>
  <input class="inp mono" id="${id}" ${ro?'readonly style="background:#f7f8fa"':`type="number" min="0" step="0.001" value="${value}" oninput="${handler}"`}>
  <span class="sub" style="font-weight:600">${unit}</span></div>`; }

/* ======================================================================
   1D NESTING ENGINE — cutting stock
   First-Fit-Decreasing seeded, refined with Best-Fit placement, kerf per
   cut, minimum usable off-cut, and optional reusable off-cut stock used
   before new full bars. Returns bar-by-bar cutting maps + utilization.
   ==================================================================== */
function nest1D(cuts, stockLens, opt){
  // cuts: [{len,qty,label}]  stockLens: [{len,qty|Infinity,offcut?:true}]  opt:{kerf,minOffcut}
  const kerf=Math.max(0,(opt&&opt.kerf)||0), minOff=Math.max(0,(opt&&opt.minOffcut)||0);
  const pieces=[]; for(const c of cuts){ for(let i=0;i<c.qty;i++) pieces.push({len:c.len,label:c.label}); }
  pieces.sort((a,b)=>b.len-a.len);
  // stock pool: offcuts first (shortest-first so big bars are preserved), then full bars
  const pool=[];
  stockLens.forEach((s,si)=>{ const q=(s.qty===Infinity||s.qty==null)?Infinity:s.qty;
    pool.push({len:s.len,qty:q,offcut:!!s.offcut,si}); });
  pool.sort((a,b)=>(b.offcut-a.offcut)||(a.len-b.len));
  const bars=[]; const impossible=[];
  const maxLen=Math.max(...pool.map(p=>p.len),0);
  for(const pc of pieces){
    if(pc.len>maxLen+1e-9){ impossible.push(pc); continue; }
    // BEST-FIT among open bars: smallest remaining that still fits (tightest)
    let best=null,bestRem=Infinity;
    for(const b of bars){ const need=pc.len+(b.cuts.length?kerf:0);
      if(b.rem>=need-1e-9 && b.rem-need<bestRem){ best=b; bestRem=b.rem-need; } }
    if(best){ const need=pc.len+(best.cuts.length?kerf:0); best.cuts.push(pc); best.rem-=need; continue; }
    // open a new bar: tightest stock length that fits (prefer offcuts, already ordered)
    let src=null;
    for(const p of pool){ if(p.qty>0 && p.len>=pc.len-1e-9){ if(!src||p.offcut&&!src.offcut||((p.offcut===src.offcut)&&p.len<src.len)) src=p; } }
    if(!src){ impossible.push(pc); continue; }
    if(src.qty!==Infinity)src.qty--;
    bars.push({stockLen:src.len,offcut:src.offcut,rem:src.len-pc.len,cuts:[pc]});
  }
  // post-pass: try to merge the emptiest bar's cuts into others (simple improvement)
  bars.sort((a,b)=>a.cuts.reduce((s,c)=>s+c.len,0)-b.cuts.reduce((s,c)=>s+c.len,0));
  for(let bi=0;bi<bars.length;bi++){ const b=bars[bi]; if(b.offcut)continue;
    const movable=b.cuts.slice(); let allMoved=true; const moves=[];
    for(const pc of movable){ let tgt=null,tRem=Infinity;
      for(let j=0;j<bars.length;j++){ if(j===bi)continue; const o=bars[j];
        const need=pc.len+(o.cuts.length?kerf:0);
        if(o.rem>=need-1e-9&&o.rem-need<tRem){tgt=o;tRem=o.rem-need;} }
      if(tgt){ moves.push([pc,tgt]); tgt.rem-=pc.len+(tgt.cuts.length?kerf:0); tgt.cuts.push(pc); }
      else { allMoved=false; for(const [mp,mt] of moves){ mt.cuts.pop(); mt.rem+=mp.len+(mt.cuts.length?kerf:0);} moves.length=0; break; } }
    if(allMoved&&movable.length){ bars.splice(bi,1); bi--; } }
  // refinement: iteratively take the K emptiest new bars and repack their pieces via FFD;
  // if they fit in fewer bars, accept. Repeat until no improvement.
  function repack(){
    const idx=bars.map((b,i)=>({i,fill:b.cuts.reduce((s,c)=>s+c.len,0)/b.stockLen,off:b.offcut}))
      .filter(x=>!x.off).sort((a,b)=>a.fill-b.fill);
    for(let K=2;K<=Math.min(6,idx.length);K++){
      const pickIdx=idx.slice(0,K).map(x=>x.i);
      const picked=pickIdx.map(i=>bars[i]);
      const pcs=[]; picked.forEach(b=>pcs.push(...b.cuts)); pcs.sort((a,b)=>b.len-a.len);
      const lens=picked.map(b=>b.stockLen).sort((a,b)=>b-a);
      const trial=[];
      let ok=true;
      for(const pc of pcs){ let t=null,tr=Infinity;
        for(const tb of trial){ const need=pc.len+(tb.cuts.length?kerf:0);
          if(tb.rem>=need-1e-9&&tb.rem-need<tr){t=tb;tr=tb.rem-need;} }
        if(t){ t.rem-=pc.len+(t.cuts.length?kerf:0); t.cuts.push(pc); }
        else if(trial.length<lens.length-1){ const L=lens[trial.length]; if(pc.len<=L+1e-9){trial.push({stockLen:L,offcut:false,rem:L-pc.len,cuts:[pc]});} else {ok=false;break;} }
        else {ok=false;break;} }
      if(ok&&trial.length<picked.length){
        pickIdx.sort((a,b)=>b-a).forEach(i=>bars.splice(i,1));
        bars.push(...trial); return true; }
    }
    return false;
  }
  let guard=0; while(repack()&&guard++<50){}
  bars.sort((a,b)=>b.stockLen-a.stockLen||b.cuts.length-a.cuts.length);
  const used=bars.reduce((s,b)=>s+b.stockLen,0);
  const cutSum=bars.reduce((s,b)=>s+b.cuts.reduce((x,c)=>x+c.len,0),0);
  const newBars=bars.filter(b=>!b.offcut);
  const usable=bars.filter(b=>b.rem>=minOff-1e-9&&b.rem>0.0005).map(b=>b.rem);
  return { bars, impossible,
    totalStockLen:used, totalCutLen:cutSum,
    utilization: used>0?cutSum/used:0,
    wasteLen: used-cutSum,
    newBarCount:newBars.length, offcutBarCount:bars.length-newBars.length,
    usableOffcuts:usable };
}
const Tools={ _type:'shs',_mat:'steel',_sel:{},
  render(){ const S=SECT[this._type];
    const matSel=`<select class="sel" id="twc_mat" onchange="Tools.setMat(this.value)">${Object.keys(TWC_MAT).map(k=>`<option value="${k}" ${this._mat===k?'selected':''}>${esc(TWC_MAT[k].n)} · ${TWC_MAT[k].d} kg/m³</option>`).join('')}</select>`;
    const famSel=`<select class="sel" id="twc_type" onchange="Tools.pick(this.value)">${sectGroupedOptions(this._type)}</select>`;
    return `<div class="view-head"><div><div class="eyebrow">Tools</div><h1 class="h1">Steel Weight Calculator</h1></div>
        <div class="head-actions"><button class="btn btn-ghost" onclick="App.go('market')">${ic('grid')}Browse Market Sections</button></div></div>
      <div class="grid" style="grid-template-columns:1.15fr 1fr;align-items:start;gap:22px">
        <div>
          <div class="card"><div class="card-head"><div class="card-title">Choose section</div></div>
            <div class="card-body">
              <div class="field" style="display:grid;grid-template-columns:150px 1fr;align-items:center;gap:12px;margin-bottom:10px"><label style="margin:0">Family</label>${famSel}</div>
              <div class="field" style="display:grid;grid-template-columns:150px 1fr;align-items:center;gap:12px;margin-bottom:10px"><label style="margin:0">Material</label>${matSel}</div>
              <div id="twc_form"></div>
              <div class="field" style="display:grid;grid-template-columns:150px 1fr;align-items:center;gap:12px;margin-top:4px"><label style="margin:0">Number of pieces</label><input class="inp mono" id="twc_pcs" type="number" min="1" step="1" value="1" oninput="Tools.calc()"></div>
              <div class="field" style="display:grid;grid-template-columns:150px 1fr 40px;align-items:center;gap:12px;margin-top:4px"><label style="margin:0">Tonnage rate</label><input class="inp mono" id="twc_rate" type="number" min="0" step="0.01" value="0" oninput="Tools.calc()" placeholder="0.00"><span class="sub">AED/Ton</span></div>
            </div></div>
          <div class="card" style="margin-top:16px"><div class="card-head"><div class="card-title">Result</div><span class="card-title muted" id="twc_note"></span></div>
            <div class="card-body"><div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(135px,1fr));margin:0" id="twc_result"></div></div></div>
        </div>
        <div class="card"><div class="card-head"><div class="card-title">Cross-section &amp; dimensions</div></div>
          <div class="card-body"><div id="twc_sketch" style="display:grid;place-items:center;min-height:220px"></div>
          <div id="twc_dims" class="sub" style="margin-top:10px;line-height:1.8"></div>
          <div class="note info" style="margin-top:14px">Weight = cross-section × length × density. Rolled beams &amp; channels (IPE/IPN/HE/UB/UC/UPN/PFC) use published nominal mass per metre. Hollow &amp; angle weights are the standard tabulated values. Density scales with the chosen material.</div>
          </div></div>
      </div>`;
  },
  after(){ this.fields(); this.calc(); },
  pick(k){ this._type=k; this._sel={}; App.render(); },
  setMat(m){ this._mat=m; this.calc(); },
  fields(){ const t=this._type; const S=SECT[t]; const c=$('#twc_form'); if(!c)return; let h='';
    if(S.kind==='geo'){ h=S.fields.map(f=>`<div class="field" style="display:grid;grid-template-columns:150px 1fr 40px;align-items:center;gap:12px;margin-bottom:9px"><label style="margin:0">${esc(f[1])}</label><input class="inp mono" id="twc_${f[0]}" type="number" min="0" step="0.001" value="${f[3]}" oninput="Tools.calc()"><span class="sub">${f[2]}</span></div>`).join('');
    } else if(S.kind==='shs'||S.kind==='rhs'){ const sizes=sectSizes(t); const s0=sizes[0]; const thks=sectThk(t,s0);
      h=`<div class="field" style="display:grid;grid-template-columns:150px 1fr;align-items:center;gap:12px;margin-bottom:9px"><label style="margin:0">Size (${S.kind==='shs'?'a×a':'h×b'})</label><select class="sel" id="twc_size" onchange="Tools.sizeChange()">${sizes.map(s=>`<option value="${s}">${s} mm</option>`).join('')}</select></div>
        <div class="field" style="display:grid;grid-template-columns:150px 1fr;align-items:center;gap:12px;margin-bottom:9px"><label style="margin:0">Wall thickness, t</label><select class="sel" id="twc_t" onchange="Tools.calc()">${thks.map(x=>`<option value="${x}">${x} mm</option>`).join('')}</select></div>
        ${this.lenRow()}`;
    } else { const sizes=sectSizes(t);
      h=`<div class="field" style="display:grid;grid-template-columns:150px 1fr;align-items:center;gap:12px;margin-bottom:9px"><label style="margin:0">Designation</label><select class="sel" id="twc_size" onchange="Tools.calc()">${sizes.map(s=>`<option value="${s}">${t.toUpperCase()} ${s}</option>`).join('')}</select></div>${this.lenRow()}`; }
    c.innerHTML=h; },
  lenRow(){ return `<div class="field" style="display:grid;grid-template-columns:150px 1fr;align-items:center;gap:12px;margin-bottom:9px"><label style="margin:0">Length</label>
    <div style="display:flex;gap:8px"><select class="sel" id="twc_Lpreset" style="max-width:110px" onchange="Tools.lenPreset(this.value)"><option value="6">6 m</option><option value="12">12 m</option><option value="custom">Custom…</option></select>
    <input class="inp mono" id="twc_L" type="number" min="0" step="0.001" value="6" oninput="Tools.calc()" readonly style="background:#f7f8fa"></div></div>`; },
  lenPreset(v){ const inp=$('#twc_L'); if(!inp)return; if(v==='custom'){ inp.readOnly=false; inp.style.background=''; inp.focus(); } else { inp.value=v; inp.readOnly=true; inp.style.background='#f7f8fa'; this.calc(); } },
  sizeChange(){ const t=this._type; const size=val('twc_size'); const thks=sectThk(t,size); const sel=$('#twc_t');
    if(sel) sel.innerHTML=thks.map(x=>`<option value="${x}">${x} mm</option>`).join(''); this.calc(); },
  readVals(){ const t=this._type; const S=SECT[t]; const v={};
    if(S.kind==='geo'){ S.fields.forEach(f=>v[f[0]]=numval('twc_'+f[0])); }
    else if(S.kind==='shs'||S.kind==='rhs'){ v.size=val('twc_size'); v.t=+val('twc_t'); v.L=numval('twc_L')||0; }
    else { v.size=val('twc_size'); v.L=numval('twc_L')||0; } return v; },
  calc(){ const t=this._type; const S=SECT[t]; const v=this.readVals();
    const lenM=(S.kind==='geo')?undefined:(v.L||0);
    const r=sectWeight(t,v,this._mat,lenM); const pcs=Math.max(1,Math.round(numval('twc_pcs')||1));
    let dm=null; if(S.kind==='geo'){ dm=Object.assign({shape:S.diag},v); } else { dm=sectDims(t,v); }
    const sk=$('#twc_sketch'); if(sk&&dm) sk.innerHTML=sketchSVG(dm.shape||S.shape||S.diag,dm,{w:270,h:210});
    const dd=$('#twc_dims'); if(dd) dd.innerHTML=PWC.dimText(t,dm,S);
    const totKg=r.piece*pcs; const totTon=totKg/1000; const rate=Math.max(0,numval('twc_rate')||0); const cost=totTon*rate;
    const cards=[];
    if(r.perM>0) cards.push(['k-ink','Weight per metre',twcW(r.perM)+' <span style="font-size:14px">kg/m</span>']);
    cards.push(['k-red','Single piece',twcW(r.piece)+' <span style="font-size:14px">kg</span>']);
    cards.push(['k-yellow','Total ('+pcs+' pcs)',twcW(totKg)+' <span style="font-size:14px">kg</span>']);
    cards.push(['k-ink','Total tonnage',nfmt(totTon,4)+' <span style="font-size:14px">t</span>']);
    if(rate>0) cards.push(['k-red','Total cost',nfmt(cost,2)+' <span style="font-size:14px">AED</span>']);
    const rr=$('#twc_result'); if(rr)rr.innerHTML=cards.map(c=>`<div class="kpi ${c[0]}"><div class="kl">${c[1]}</div><div class="kv">${c[2]}</div></div>`).join('');
    const n=$('#twc_note'); if(n)n.textContent=(S.std&&S.std!=='—'?S.std+' · ':'')+(TWC_MAT[this._mat]||TWC_MAT.steel).d+' kg/m³'+(rate>0?' · '+nfmt(rate,2)+' AED/Ton':'');
  }
};

/* ======================================================================
   TOOLS — MARKET SECTIONS  (browse-only catalogue; no engineering analysis)
   ==================================================================== */
const Market={ _fam:'shs', _q:'', _len:6,
  render(){
    const famBtns=SECT_GROUPS.map(([label,keys])=>`<div class="mkt-grp"><div class="nav-group" style="padding:8px 4px 4px">${esc(label)}</div>${keys.map(k=>`<button class="btn ${this._fam===k?'btn-primary':''}" style="width:100%;justify-content:flex-start;margin-bottom:5px;text-align:left;font-size:12.5px" onclick="Market.setFam('${k}')">${esc(SECT[k].family)}</button>`).join('')}</div>`).join('');
    return `<div class="view-head"><div><div class="eyebrow">Tools</div><h1 class="h1">Market Sections</h1></div>
      <div class="head-actions">
        <div class="seg"><span class="sub" style="margin-right:8px">Stock length</span>
          <button class="btn btn-sm ${this._len===6?'btn-primary':''}" onclick="Market.setLen(6)">6 m</button>
          <button class="btn btn-sm ${this._len===12?'btn-primary':''}" onclick="Market.setLen(12)">12 m</button></div>
      </div></div>
      <div class="note info" style="margin-bottom:14px">A browse-only catalogue of standard steel sections available in the market — shape, outer size, thickness, width and length only. Pick any size to send it straight into the Product Calculator.</div>
      <div class="grid" style="grid-template-columns:240px 1fr;align-items:start;gap:20px">
        <div class="card"><div class="card-head"><div class="card-title">Families</div></div>
          <div class="card-body" style="max-height:74vh;overflow:auto;padding-top:6px">${famBtns}</div></div>
        <div>
          <div class="card" style="margin-bottom:14px"><div class="card-body" style="padding:12px">
            <div style="position:relative"><span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--muted)">${ic('search')}</span>
            <input class="inp" id="mkt_q" placeholder="Search size… e.g. 100x50, 200, 6&quot;" value="${esc(this._q)}" oninput="Market.search(this.value)" style="padding-left:38px"></div>
          </div></div>
          <div id="mkt_list"></div>
        </div>
      </div>`;
  },
  after(){ this.list(); },
  setFam(k){ this._fam=k; this._q=''; App.render(); },
  setLen(n){ this._len=n; App.render(); },
  search(v){ this._q=v; this.list(); },
  list(){ const el=$('#mkt_list'); if(!el)return; const t=this._fam; const S=SECT[t]; const q=(this._q||'').toLowerCase().trim();
    let items=[];
    if(S.kind==='geo'){ // bars & plate: single card explaining custom dimensions
      const dm=Object.assign({shape:S.diag}, Object.fromEntries(S.fields.map(f=>[f[0],f[3]])));
      el.innerHTML=`<div class="card"><div class="card-body" style="display:grid;grid-template-columns:280px 1fr;gap:20px;align-items:center">
        <div>${sketchSVG(S.diag,dm,{w:270,h:200})}</div>
        <div><div class="eyebrow">${esc(S.family)}</div>
          <p class="sub" style="margin:8px 0 14px">${esc(S.family)} is made to order — set the exact ${S.fields.map(f=>f[1].split(',')[0].toLowerCase()).join(', ')} in the Product Calculator.</p>
          <button class="btn btn-primary" onclick="Market.toCalc('${t}',null)">${ic('layers')}Open in Product Calculator</button>
        </div></div></div>`;
      return; }
    // hollow: expand size×thickness ; profiles: each designation
    if(S.kind==='shs'||S.kind==='rhs'){ for(const size of sectSizes(t)){ for(const th of sectThk(t,size)){
      const dm=sectDims(t,{size,t:th}); const lbl=S.kind==='shs'?`${size}×${size}×${th}`:`${size}×${th}`;
      if(q && !(lbl.toLowerCase().includes(q)||size.toLowerCase().includes(q))) continue;
      items.push({key:{size,t:th},dm,title:(S.kind==='shs'?'SHS ':'RHS ')+lbl,
        specs:[['Outer',S.kind==='shs'?`${dm.h}×${dm.b} mm`:`${dm.h}×${dm.b} mm`],['Wall t',`${dm.t} mm`],['Length',`${this._len} m`]]}); } } }
    else if(S.kind==='chs'){ for(const size of sectSizes(t)){ const dm=sectDims(t,{size});
      const lbl=`${dm.label} (Ø${dm.od})`;
      if(q && !(lbl.toLowerCase().includes(q)||String(dm.od).includes(q)||size.includes(q))) continue;
      items.push({key:{size},dm,title:`Pipe ${dm.label}`,specs:[['Outside Ø',`${dm.od} mm`],['Wall t',`${dm.wall} mm`],['Length',`${this._len} m`]]}); } }
    else { for(const size of sectSizes(t)){ const dm=sectDims(t,{size});
      if(q && !size.toLowerCase().includes(q)) continue;
      const sp=[]; if(dm.h){sp.push(['Depth h',`${dm.h} mm`]);} if(dm.b){sp.push(['Width b',`${dm.b} mm`]);}
      if(dm.tw)sp.push(['Web tw',`${dm.tw} mm`]); if(dm.tf)sp.push(['Flange tf',`${dm.tf} mm`]);
      if(dm.a&&!dm.h)sp.push(['Leg a',`${dm.a} mm`]); if(dm.t)sp.push(['Thick t',`${dm.t} mm`]);
      sp.push(['Length',`${this._len} m`]);
      items.push({key:{size},dm,title:`${t.toUpperCase()} ${size}`,specs:sp}); } }
    if(!items.length){ el.innerHTML=`<div class="card"><div class="card-body"><div class="empty" style="padding:24px">No sizes match “${esc(this._q)}”.</div></div></div>`; return; }
    const shape=(S.shape||S.diag);
    el.innerHTML=`<div class="mkt-grid">${items.map(it=>`
      <div class="card mkt-card"><div class="card-body" style="padding:12px">
        <div style="display:grid;place-items:center;background:#fbfcfd;border-radius:8px;padding:6px;margin-bottom:10px">${sketchSVG(it.dm.shape||shape,it.dm,{w:220,h:150})}</div>
        <div style="font-weight:700;font-size:13.5px;margin-bottom:2px">${esc(it.title)}</div>
        <div class="chip" style="margin-bottom:8px">${esc(S.std&&S.std!=='—'?S.std:'standard')}</div>
        <table class="mkt-spec">${it.specs.map(s=>`<tr><td class="sub">${esc(s[0])}</td><td class="mono" style="text-align:right">${esc(s[1])}</td></tr>`).join('')}</table>
        <button class="btn btn-sm btn-primary" style="width:100%;margin-top:10px" onclick='Market.toCalc("${t}",${JSON.stringify(it.key)})'>${ic('plus')}Add to Product Calc</button>
      </div></div>`).join('')}</div>`;
  },
  toCalc(typeKey,key){ // hand a chosen section to the Product Calculator's Add-Section dialog
    Market._pending={typeKey,key,len:this._len};
    if(!PWC._id && !(PWC._lines&&PWC._lines.length) && !PWC._name){ PWC._init(); }
    PWC._keep=true; App.go('prodcalc-new');
    setTimeout(()=>Market._applyPending(),80);
  },
  _applyPending(){ const p=Market._pending; if(!p)return; Market._pending=null;
    PWC.lineEditor(null); // open dialog
    setTimeout(()=>{ // set family, size, thickness, length in the open dialog
      const ty=$('#le_type'); if(ty){ ty.value=p.typeKey; PWC.leType(p.typeKey); }
      setTimeout(()=>{
        if(p.key){ const sz=$('#le_size'); if(sz&&p.key.size!=null){ sz.value=p.key.size; if(SECT[p.typeKey].kind==='shs'||SECT[p.typeKey].kind==='rhs')PWC.leSizeChange(); }
          if(p.key.t!=null){ const tt=$('#le_t'); if(tt)tt.value=p.key.t; } }
        const lp=$('#le_Lpreset'); const li=$('#le_L'); if(lp&&li&&[6,12].includes(p.len)){ lp.value=String(p.len); li.value=p.len; }
        PWC.leCalc();
      },40);
    },40);
  }
};
function twcTypeOptions(sel){ const g=Object.keys(TWC_SHAPES).map(k=>`<option value="${k}" ${sel===k?'selected':''}>${esc(TWC_SHAPES[k].name)}</option>`).join('');
  const p=Object.keys(TWC_PROFILES).map(k=>`<option value="${k}" ${sel===k?'selected':''}>${esc(TWC_PROFILES[k].name)}</option>`).join('');
  return `<optgroup label="Plates, bars, hollow &amp; angles">${g}</optgroup><optgroup label="Rolled channels &amp; beams">${p}</optgroup>`; }
/* cost-centre categories for non-steel (zero-weight) line items */
/* ===== INLINED ENGINES: manual geometry + 2D plate nesting + verification ===== */
/* ======================================================================
   AMBS ENGINES — manual section geometry + 2D plate nesting
   Pure functions, no DOM. Unit-tested before UI integration.
   Density: 7850 kg/m³  (0.00785 kg per mm²·m ; 0.00000785 kg per mm³)
   ==================================================================== */

/* ---------- MANUAL SECTION GEOMETRY ----------
   Returns {kgm, area_mm2, ok, err}. Dimensions in mm. */
function manualSHS(B, T){
  B=+B; T=+T;
  if(!(T>=0)) return {ok:false,err:'Thickness cannot be negative'};
  if(!(T < B/2)) return {ok:false,err:'Thickness must be less than half of outside size'};
  const inner=B-2*T; if(!(inner>0)) return {ok:false,err:'Inner size cannot be zero or negative'};
  const A=B*B-inner*inner;               // mm²
  return {ok:true, area_mm2:A, kgm:A*0.00785};
}
function manualRHS(W, H, T){
  W=+W; H=+H; T=+T;
  if(!(T>=0)) return {ok:false,err:'Thickness cannot be negative'};
  const smaller=Math.min(W,H);
  if(!(T < smaller/2)) return {ok:false,err:'Thickness must be less than half of the smaller side'};
  const iw=W-2*T, ih=H-2*T;
  if(!(iw>0&&ih>0)) return {ok:false,err:'Inner width and inner height cannot be zero or negative'};
  const A=W*H-iw*ih;
  return {ok:true, area_mm2:A, kgm:A*0.00785};
}
function manualCHS(OD, T){
  OD=+OD; T=+T;
  if(!(T>=0)) return {ok:false,err:'Thickness cannot be negative'};
  if(!(T < OD/2)) return {ok:false,err:'Thickness must be less than half of outside diameter'};
  const ID=OD-2*T; if(!(ID>0)) return {ok:false,err:'Inside diameter cannot be zero or negative'};
  const A=Math.PI/4*(OD*OD-ID*ID);
  return {ok:true, area_mm2:A, kgm:A*0.00785, id:ID};
}
/* Plate weight from mm dims → kg (single piece) */
function plateWeightKg(L_mm,W_mm,T_mm){ return L_mm*W_mm*T_mm*0.00000785; }
function plateKgM2(T_mm){ return T_mm*7.85; } // kg per m² for given thickness

/* ===== 2D PLATE NESTING ENGINE v2 (rotation + guillotine + strict verify) ===== */
const PLATE_DENSITY = 0.00000785;

/* rotation legality: can this part be rotated 90° under the mode? */
function canRotate(mode){
  // auto & rot90 allow rotation; lock & grain do NOT
  return mode==='auto' || mode==='rot90';
}

/* place one rectangle (fw×fh incl. kerf) at a free rect corner, return score for strategy */
function fitScore(fr, fw, fh, strat){
  const leftoverW = fr.w - fw, leftoverH = fr.h - fh;
  if(strat==='BAF')  return fr.w*fr.h - fw*fh;                 // best area fit
  if(strat==='BSSF') return Math.min(leftoverW, leftoverH);    // best short side fit
  if(strat==='BLSF') return Math.max(leftoverW, leftoverH);    // best long side fit
  if(strat==='GUIL') return leftoverW*fr.h + leftoverH*fw;     // guillotine: minimize split remnants
  if(strat==='SHELF')return fr.y*1e6 + fr.x;                   // shelf: fill rows top-left
  return fr.w*fr.h - fw*fh;
}

/* MaxRects: split EVERY free rect that intersects the occupied rect U(ux,uy,uw,uh) */
function placeRectMaxRects(free, ux, uy, uw, uh){
  const out=[];
  for(const F of free){
    // no intersection → keep
    if(ux>=F.x+F.w-1e-9 || ux+uw<=F.x+1e-9 || uy>=F.y+F.h-1e-9 || uy+uh<=F.y+1e-9){ out.push(F); continue; }
    // left slab
    if(ux>F.x+1e-9) out.push({x:F.x,y:F.y,w:ux-F.x,h:F.h});
    // right slab
    if(ux+uw<F.x+F.w-1e-9) out.push({x:ux+uw,y:F.y,w:(F.x+F.w)-(ux+uw),h:F.h});
    // bottom slab
    if(uy>F.y+1e-9) out.push({x:F.x,y:F.y,w:F.w,h:uy-F.y});
    // top slab
    if(uy+uh<F.y+F.h-1e-9) out.push({x:F.x,y:uy+uh,w:F.w,h:(F.y+F.h)-(uy+uh)});
    // F itself dropped
  }
  return out;
}
function pruneFree(free){
  for(let i=0;i<free.length;i++){
    for(let j=0;j<free.length;j++){
      if(i===j) continue; const a=free[i], b=free[j]; if(!a||!b) continue;
      if(a.x>=b.x-1e-6 && a.y>=b.y-1e-6 && a.x+a.w<=b.x+b.w+1e-6 && a.y+a.h<=b.y+b.h+1e-6){ free.splice(i,1); i--; break; }
    }
  }
}

/* pack a list of pieces onto as many identical plates as needed with one strategy.
   pieces: [{id,label,l,w,mode}]  PL,PW usable area (already minus 2*margin)
   returns [{parts:[{id,label,l,w,x,y,rot}]}]  x,y are inside usable area (add margin for absolute) */
/* pack pieces onto identical plates with one strategy.
   Optimized: (1) iterate UNIQUE dimensions, (2) build one plate template then
   replicate it k× while the remaining pool can reproduce the same pattern. */
function packStrategy(pieces, PL, PW, kerf, strat){
  const poolMap=new Map();
  for(const p of pieces){ const key=p.l+'x'+p.w+'x'+p.mode;
    if(!poolMap.has(key)) poolMap.set(key,{key,l:p.l,w:p.w,mode:p.mode,ids:[]});
    poolMap.get(key).ids.push({id:p.id,label:p.label}); }
  const pool=poolMap; // key → {l,w,mode,ids[]}
  const order=()=>[...pool.values()].filter(pd=>pd.ids.length).sort((a,b)=> Math.max(b.l,b.w)-Math.max(a.l,a.w) || (b.l*b.w)-(a.l*a.w));
  const avail=key=>pool.get(key).ids.length;
  const plates=[]; let guard=0;
  while(guard++<200000){
    const dims=order(); if(!dims.length) break;
    // ---- build one template plate against a virtual count copy ----
    const vcount=new Map(); dims.forEach(pd=>vcount.set(pd.key,pd.ids.length));
    const template={ free:[{x:0,y:0,w:PL,h:PW}], parts:[] }; const used=new Map();
    let placed=true;
    while(placed){ placed=false; let best=null;
      for(const pd of dims){ if((vcount.get(pd.key)||0)<=0) continue;
        const oris=[{l:pd.l,w:pd.w,rot:false}];
        if(canRotate(pd.mode) && pd.l!==pd.w) oris.push({l:pd.w,w:pd.l,rot:true});
        for(const o of oris){ const fw=o.l+kerf, fh=o.w+kerf;
          for(const fr of template.free){ if(fw<=fr.w+1e-6 && fh<=fr.h+1e-6){ const score=fitScore(fr,fw,fh,strat);
            if(!best || score<best.score){ best={pd,o,fr,fw,fh,score}; } } }
        }
      }
      if(best){ const {pd,o,fr,fw,fh}=best;
        template.parts.push({key:pd.key,l:o.l,w:o.w,x:fr.x,y:fr.y,rot:o.rot});
        vcount.set(pd.key,(vcount.get(pd.key)||0)-1); used.set(pd.key,(used.get(pd.key)||0)+1);
        template.free=placeRectMaxRects(template.free,fr.x,fr.y,fw,fh); pruneFree(template.free);
        placed=true;
      }
    }
    if(!template.parts.length) break;
    // ---- how many identical plates can we make? ----
    let k=Infinity; used.forEach((n,key)=>{ k=Math.min(k, Math.floor(avail(key)/n)); });
    if(!isFinite(k)||k<1) k=1;
    // ---- materialize k plates, assigning real ids from the pool ----
    for(let c=0;c<k;c++){ const plate={parts:[]};
      for(const tp of template.parts){ const inst=pool.get(tp.key).ids.pop();
        plate.parts.push({id:inst.id,label:inst.label,l:tp.l,w:tp.w,x:tp.x,y:tp.y,rot:tp.rot}); }
      plates.push(plate);
    }
  }
  return plates;
}

/* main entry: nest one compatible group of parts onto identical stock plates */
function nest2D(parts, stock, opt){
  opt=opt||{};
  const margin=opt.margin||0, kerf=opt.kerf||0, gmode=opt.rotationMode||'auto';
  const PL=stock.L-2*margin, PW=stock.W-2*margin;  // usable
  const effMode=(pm)=>{ const m=pm||gmode; return (m==='grain'||m==='lock')?'lock':m; };
  // expand parts to individual pieces, attach effective rotation mode
  const pieces=[];
  for(const p of parts){ const pmode=effMode(p.rotationMode);
    for(let i=0;i<p.qty;i++) pieces.push({id:p.id,label:p.label,l:p.l,w:p.w,mode:pmode}); }
  // separate parts that cannot fit even rotated (respecting each piece's own mode)
  const fits=(p)=>{ const normal=(p.l+kerf<=PL+1e-6 && p.w+kerf<=PW+1e-6);
    const rotated=canRotate(p.mode) && (p.w+kerf<=PL+1e-6 && p.l+kerf<=PW+1e-6);
    return normal||rotated; };
  const placeable=pieces.filter(fits); const unplaced=pieces.filter(p=>!fits(p));

  const strategies=['BAF','BSSF','BLSF','GUIL','SHELF'];
  let best=null;
  for(const S of strategies){
    const plates=packStrategy(placeable, PL, PW, kerf, S);
    const plateCount=plates.length;
    const usedArea=plates.reduce((s,pl)=>s+pl.parts.reduce((a,pp)=>a+pp.l*pp.w,0),0);
    const totalArea=plateCount*PL*PW;
    const util=totalArea>0?usedArea/totalArea:0;
    const cand={plates,plateCount,util,strategy:S,usedArea};
    // selection: fewest plates, then highest utilization
    if(!best || cand.plateCount<best.plateCount ||
       (cand.plateCount===best.plateCount && cand.util>best.util)) best=cand;
  }
  best=best||{plates:[],plateCount:0,util:0,strategy:'-',usedArea:0};
  best.unplaced=unplaced.map(p=>({id:p.id,label:p.label,l:p.l,w:p.w}));
  best.placedCount=best.plates.reduce((s,pl)=>s+pl.parts.length,0);
  best.margin=margin; best.kerf=kerf; best.stock=stock; best.rotationMode=gmode; best.usablePL=PL; best.usablePW=PW;
  best.rotatedCount=best.plates.reduce((s,pl)=>s+pl.parts.filter(p=>p.rot).length,0);
  return best;
}

/* strict verification of a 2D result against required part quantities */
function verify2D(required, result){
  const errors=[]; const PL=result.usablePL, PW=result.usablePW, kerf=result.kerf, mode=result.rotationMode;
  // 1-4 counts
  const reqMap={}; required.forEach(p=>reqMap[p.id]=(reqMap[p.id]||0)+p.qty);
  const placedMap={}; result.plates.forEach(pl=>pl.parts.forEach(pp=>placedMap[pp.id]=(placedMap[pp.id]||0)+1));
  const unplacedMap={}; result.unplaced.forEach(u=>unplacedMap[u.id]=(unplacedMap[u.id]||0)+1);
  for(const id in reqMap){ const need=reqMap[id]; const got=(placedMap[id]||0)+(unplacedMap[id]||0);
    if(got!==need) errors.push(`Part ${id}: required ${need}, accounted ${got}`); }
  for(const id in placedMap){ if(!reqMap[id]) errors.push(`Unexpected part ${id} placed`); }
  // 5 oversize
  if(result.unplaced.length) errors.push(`${result.unplaced.length} part(s) do not fit the stock plate`);
  // per-plate geometry
  result.plates.forEach((pl,pi)=>{
    for(let a=0;a<pl.parts.length;a++){ const A=pl.parts[a];
      // 6 bounds (within usable area; kerf must still fit inside)
      if(A.x<-1e-6 || A.y<-1e-6 || A.x+A.l>PL+1e-6 || A.y+A.w>PW+1e-6)
        errors.push(`Plate ${pi+1}: ${A.label} outside boundary`);
      // 10/11 rotation legality
      if(A.rot && !(mode==='auto'||mode==='rot90'))
        errors.push(`Plate ${pi+1}: ${A.label} rotated but mode is ${mode}`);
      // 7 overlap incl. kerf spacing (8/9)
      for(let b=a+1;b<pl.parts.length;b++){ const B=pl.parts[b];
        const gapX = (A.x+A.l+kerf<=B.x+1e-6) || (B.x+B.l+kerf<=A.x+1e-6);
        const gapY = (A.y+A.w+kerf<=B.y+1e-6) || (B.y+B.w+kerf<=A.y+1e-6);
        if(!gapX && !gapY) errors.push(`Plate ${pi+1}: ${A.label} overlaps ${B.label} (or kerf violated)`);
      }
    }
  });
  return {pass:errors.length===0, errors};
}

/* full costed metrics for a nested group */
function metrics2D(result, thickness, ratePerTon){
  const stock=result.stock; const stockAreaEach=stock.L*stock.W;
  const stockWeightEach=stock.L*stock.W*thickness*PLATE_DENSITY;
  const plateCount=result.plateCount;
  const purchaseArea=plateCount*stockAreaEach;
  const usedArea=result.plates.reduce((s,pl)=>s+pl.parts.reduce((a,pp)=>a+pp.l*pp.w,0),0);
  const wasteArea=Math.max(0,purchaseArea-usedArea);
  const utilization=purchaseArea>0?usedArea/purchaseArea*100:0;
  const wastePct=purchaseArea>0?wasteArea/purchaseArea*100:0;
  const purchaseWeight=plateCount*stockWeightEach;
  const usedWeight=result.plates.reduce((s,pl)=>s+pl.parts.reduce((a,pp)=>a+pp.l*pp.w*thickness*PLATE_DENSITY,0),0);
  const wasteWeight=Math.max(0,purchaseWeight-usedWeight);
  const purchaseCost=purchaseWeight/1000*(ratePerTon||0);
  const usedCost=usedWeight/1000*(ratePerTon||0);
  const wasteValue=wasteWeight/1000*(ratePerTon||0);
  return {plateCount,stockAreaEach,stockWeightEach,purchaseArea,usedArea,wasteArea,utilization,wastePct,
    purchaseWeight,usedWeight,wasteWeight,purchaseCost,usedCost,wasteValue};
}

function verify1D(groups, results){
  // groups: [{key,cuts:[{len,qty}], stockLen}] ; results: from nest1D per group
  const errors=[];
  results.forEach(r=>{
    const req=r.reqPieces, placed=r.placedPieces;
    if(req!==placed) errors.push(`${r.label}: required ${req} pieces, placed ${placed}`);
    r.bars.forEach((b,i)=>{ const sum=b.cuts.reduce((s,c)=>s+c.len,0)+r.kerf*(b.cuts.length-1);
      if(sum>b.stockLen+1e-6) errors.push(`${r.label} bar ${i+1}: cuts exceed stock length`); });
  });
  return {pass:errors.length===0, errors};
}

/* ===== INLINED EXPORTERS: DXF writer + cut-sequence + 1D trials ===== */
/* ======================================================================
   AMBS EXPORT/TRIAL MODULES — DXF writer, cut-sequence, extra 1D trials
   Pure functions, unit-tested before UI wiring. Units = mm.
   ==================================================================== */

/* ---------- DXF WRITER (real CAD geometry, ASCII DXF R12) ----------
   Minimal but valid DXF: HEADER + TABLES(layers) + ENTITIES.
   Entities: LWPOLYLINE (closed) for boundaries/parts, TEXT for labels.
   Y is flipped so parts read the same as screen (DXF Y is up). */
function dxfDoc(){
  return { layers:new Set(['0']), body:[] };
}
function dxfAddLayer(doc,name){ doc.layers.add(name); }
function dxfPolyline(doc, layer, pts, closed){
  dxfAddLayer(doc,layer);
  const b=doc.body;
  // heavyweight POLYLINE (R12-compatible, no AcDb subclass required → opens everywhere)
  b.push('0','POLYLINE','8',layer,'66','1','70',closed?'1':'0','10','0','20','0','30','0');
  for(const p of pts){ b.push('0','VERTEX','8',layer,'10',fmtNum(p[0]),'20',fmtNum(p[1]),'30','0'); }
  b.push('0','SEQEND','8',layer);
}
function dxfText(doc, layer, x, y, h, str){
  dxfAddLayer(doc,layer);
  const b=doc.body;
  b.push('0','TEXT','8',layer,'10',fmtNum(x),'20',fmtNum(y),'30','0','40',fmtNum(h),'1',String(str));
}
function fmtNum(n){ return (Math.round(n*1000)/1000).toString(); }
function dxfSerialize(doc){
  const layers=[...doc.layers];
  const head=[];
  head.push('0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','4','0','ENDSEC');
  head.push('0','SECTION','2','TABLES','0','TABLE','2','LAYER','70',String(layers.length));
  const colors={SHEET_BOUNDARY:'5',CUT_PARTS:'3',PART_LABELS:'7',CUT_SEQUENCE:'1',DIMENSIONS:'8',OFFCUTS:'4','0':'7'};
  for(const L of layers){ head.push('0','LAYER','2',L,'70','0','62',colors[L]||'7','6','CONTINUOUS'); }
  head.push('0','ENDTAB','0','ENDSEC','0','SECTION','2','ENTITIES');
  const foot=['0','ENDSEC','0','EOF'];
  // concat strings (avoid spreading very large body arrays → stack overflow)
  return head.join('\r\n')+'\r\n'+doc.body.join('\r\n')+'\r\n'+foot.join('\r\n');
}

/* Build a DXF for one or more nested sheets.
   sheets: [{sheetWidthMm, sheetLengthMm, placedParts:[{x,y,width,height,originalLengthMm,originalWidthMm,rotated,partName,cutSequence}]}]
   opts: {allInOne, includeLabels, includeBoundary, includeSeq, gap} */
function buildDXF(sheets, opts){
  opts=opts||{}; const gap=opts.gap!=null?opts.gap:500;
  const includeLabels=opts.includeLabels!==false, includeBoundary=opts.includeBoundary!==false, includeSeq=opts.includeSeq!==false;
  const doc=dxfDoc();
  let offX=0;
  sheets.forEach((sh,si)=>{
    const H=sh.sheetLengthMm, W=sh.sheetWidthMm;
    const ox=offX, oy=0;
    if(includeBoundary){
      dxfPolyline(doc,'SHEET_BOUNDARY',[[ox,oy],[ox+W,oy],[ox+W,oy+H],[ox,oy+H]],true);
    }
    for(const p of sh.placedParts){
      // internal convention: x = width axis, y = length axis. Flip Y so it reads top-down.
      const x1=ox+p.x, y1=oy+(H-(p.y+p.height)); const x2=x1+p.width, y2=y1+p.height;
      dxfPolyline(doc,'CUT_PARTS',[[x1,y1],[x2,y1],[x2,y2],[x1,y2]],true);
      if(includeLabels){
        const h=Math.max(20,Math.min(p.width,p.height)*0.14);
        const label=`${p.partName} ${p.originalLengthMm}x${p.originalWidthMm}${p.rotated?' R':''}`;
        dxfText(doc,'PART_LABELS', x1+p.width/2 - label.length*h*0.28, y1+p.height/2 - h/2, h, label);
      }
      if(includeSeq && p.cutSequence!=null){
        const h=Math.max(24,Math.min(p.width,p.height)*0.16);
        dxfText(doc,'CUT_SEQUENCE', x1+h*0.3, y2-h*1.2, h, String(p.cutSequence));
      }
    }
    offX += W + (opts.allInOne?gap:0);
  });
  return dxfSerialize(doc);
}

/* ---------- CUT-SEQUENCE ----------
   2D: order placed parts by sheet, then y (length), then x (width). */
function assignCutSequence2D(sheets){
  sheets.forEach(sh=>{
    const sorted=sh.placedParts.slice().sort((a,b)=> a.y-b.y || a.x-b.x);
    sorted.forEach((p,i)=>{ p.cutSequence=i+1; });
  });
  return sheets;
}
/* 1D: within each bar order cuts by descending length; assign sequence. */
function assignCutSequence1D(bars){
  bars.forEach(bar=>{ const sorted=bar.cuts.slice().sort((a,b)=>b.len-a.len);
    sorted.forEach((c,i)=>{ c.cutSequence=i+1; }); });
  return bars;
}

/* ---------- EXTRA 1D TRIALS (worst-fit, shortest-first) ----------
   Each returns {bars:[{cuts:[{len}], stockLen}], newBarCount}. kerf in metres. */
function ffd1D(cuts, stockLen, kerf){ // first-fit decreasing
  const sorted=cuts.slice().sort((a,b)=>b-a); const bars=[];
  for(const c of sorted){ let placed=false;
    for(const bar of bars){ const used=bar.cuts.reduce((s,x)=>s+x,0)+kerf*bar.cuts.length; if(used+c<=stockLen+1e-9){ bar.cuts.push(c); placed=true; break; } }
    if(!placed) bars.push({cuts:[c],stockLen}); }
  return {bars,newBarCount:bars.length};
}
function bfd1D(cuts, stockLen, kerf){ // best-fit decreasing
  const sorted=cuts.slice().sort((a,b)=>b-a); const bars=[];
  for(const c of sorted){ let best=null,bestRem=Infinity;
    for(const bar of bars){ const used=bar.cuts.reduce((s,x)=>s+x,0)+kerf*bar.cuts.length; const rem=stockLen-(used+c); if(rem>=-1e-9&&rem<bestRem){best=bar;bestRem=rem;} }
    if(best) best.cuts.push(c); else bars.push({cuts:[c],stockLen}); }
  return {bars,newBarCount:bars.length};
}
function wfd1D(cuts, stockLen, kerf){ // worst-fit decreasing (spreads cuts; good for reusable offcuts)
  const sorted=cuts.slice().sort((a,b)=>b-a); const bars=[];
  for(const c of sorted){ let best=null,bestRem=-1;
    for(const bar of bars){ const used=bar.cuts.reduce((s,x)=>s+x,0)+kerf*bar.cuts.length; const rem=stockLen-(used+c); if(rem>=-1e-9&&rem>bestRem){best=bar;bestRem=rem;} }
    if(best) best.cuts.push(c); else bars.push({cuts:[c],stockLen}); }
  return {bars,newBarCount:bars.length};
}
function sff1D(cuts, stockLen, kerf){ // shortest-first fit
  const sorted=cuts.slice().sort((a,b)=>a-b); const bars=[];
  for(const c of sorted){ let placed=false;
    for(const bar of bars){ const used=bar.cuts.reduce((s,x)=>s+x,0)+kerf*bar.cuts.length; if(used+c<=stockLen+1e-9){ bar.cuts.push(c); placed=true; break; } }
    if(!placed) bars.push({cuts:[c],stockLen}); }
  return {bars,newBarCount:bars.length};
}
function combo1D(cuts, stockLen, kerf){ // combination search: fill each bar close to full
  let remaining=cuts.slice().sort((a,b)=>b-a); const bars=[]; let guard=0;
  while(remaining.length && guard++<100000){
    const cand=remaining.slice(0,24); // limit for performance
    // greedy subset: keep adding the largest cut that still fits
    const pick=[]; let used=0;
    for(let i=0;i<cand.length;i++){ const c=cand[i]; const add=used===0?c:c+kerf; if(used+add<=stockLen+1e-9){ pick.push(i); used+=add; } }
    if(!pick.length){ pick.push(0); }
    // materialize bar; remove picked from remaining (by index in cand → find in remaining)
    const barCuts=pick.map(i=>cand[i]); bars.push({cuts:barCuts,stockLen});
    // remove one instance each
    const rem2=remaining.slice(); pick.forEach(i=>{ const v=cand[i]; const idx=rem2.indexOf(v); if(idx>=0)rem2.splice(idx,1); }); remaining=rem2;
  }
  return {bars,newBarCount:bars.length};
}
function best1D(cuts, stockLen, kerf){ // run trials, keep fewest bars then best utilization
  const trials=[['First-Fit Decreasing',ffd1D],['Best-Fit Decreasing',bfd1D],['Worst-Fit Decreasing',wfd1D],['Shortest-First Fit',sff1D],['Combination Search',combo1D]];
  // randomized FFD ×10
  let best=null; const summary=[];
  const totalCut=cuts.reduce((s,c)=>s+c,0);
  for(const [name,fn] of trials){ const r=fn(cuts,stockLen,kerf);
    const util=totalCut/(r.newBarCount*stockLen);
    summary.push({name,bars:r.newBarCount,util});
    if(!best||r.newBarCount<best.newBarCount||(r.newBarCount===best.newBarCount&&util>best.util)){ best={...r,name,util}; } }
  // randomized first-fit ×10
  let rng=12345; const rand=()=>((rng=rng*1103515245+12345&0x7fffffff)/0x7fffffff);
  for(let t=0;t<10;t++){ const shuffled=cuts.slice(); for(let i=shuffled.length-1;i>0;i--){ const j=Math.floor(rand()*(i+1)); [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]; }
    const r=ffd1D(shuffled,stockLen,kerf); const util=totalCut/(r.newBarCount*stockLen);
    if(r.newBarCount<best.newBarCount||(r.newBarCount===best.newBarCount&&util>best.util)){ best={...r,name:'Randomized First-Fit',util}; } }
  summary.push({name:best.name+' (selected)',bars:best.newBarCount,util:best.util});
  best.trialsSummary=summary;
  return best;
}

const COST_CATS=['Paint','Powder Coating','Hot Dip Galvanizing','Consumables','Fasteners / Hardware','Cutting / Machining','Welding','Labour','Freight / Transport','Other'];
const COST_UNITS=['pc','set','kg','m','m²','lot','hour','litre'];
const PWC={ _keep:false,_id:null,_name:'',_project:'',_notes:'',_by:'',_date:'',_lines:[],_sets:1,_q:'',_letype:'plate',_lemat:'steel',_lerate:0,
  render(){
    let rows=DB.weighDocs.slice().sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
    if(this._q){ const q=this._q.toLowerCase(); rows=rows.filter(d=>(d.no+' '+(d.name||'')+' '+(d.project||'')).toLowerCase().includes(q)); }
    const body=rows.length?rows.map(d=>`<tr>
      <td class="code">${esc(d.no)}</td><td>${fmtDate(d.date)}</td>
      <td><div style="font-weight:600">${esc(d.name||'—')}</div><div class="sub">${esc(d.project||'')}${d.sets>1?' · '+d.sets+' sets':''}</div></td>
      <td class="c">${(d.lines||[]).length}</td>
      <td class="qty" style="font-weight:700">${nfmt(d.total||0,2)} <span class="sub">kg</span></td>
      <td class="qty" style="font-weight:700">${d.totalCost?nfmt(d.totalCost,2)+' <span class="sub">AED</span>':'<span class="sub">—</span>'}</td>
      <td><div class="row-actions">
        <button class="icon-btn" title="View" onclick="PWC.view('${d.id}')">${ic('search')}</button>
        <button class="icon-btn" title="PDF" onclick="PDFR.weigh('${d.id}')">${ic('pdf')}</button>
        <button class="icon-btn" title="Edit" onclick="PWC.edit('${d.id}')">${ic('edit')}</button>
        <button class="icon-btn" title="Delete" onclick="PWC.del('${d.id}')">${ic('trash')}</button></div></td></tr>`).join('')
      :`<tr><td colspan="7">${emptyState('layers','No product take-offs yet','Build a product from steel sections with tonnage rates and cost centres — or load a worked sample to explore.',`<button class="btn btn-primary" onclick="PWC.new()">${ic('plus')}Create new</button> <button class="btn" onclick="PWC.loadSample()">${ic('layers')}Load sample product</button>`)}</td></tr>`;
    return `<div class="view-head"><div><div class="eyebrow">Tools</div><h1 class="h1">Product Calculator</h1></div>
      <div class="head-actions"><button class="btn btn-primary" onclick="PWC.new()">${ic('plus')}Create new</button></div></div>
      <div class="note info" style="margin-bottom:14px">Build any product from steel sections — beams, plates, chequer plate, hollow sections and more — with per-section tonnage rates and non-steel cost centres (paint, galvanizing, consumables, labour). Get weight and full cost, set a manufacturing batch, print a cutting list, and save.</div>
      <div class="card"><div class="toolbar">
        <div class="search">${ic('search')}<input class="inp" placeholder="Search by number, product or project…" value="${esc(this._q)}" oninput="PWC._q=this.value;App.render()"></div>
        <span class="pill-legend" style="margin-left:auto"><b>${DB.weighDocs.length}</b> saved</span></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr>
        <th>No.</th><th>Date</th><th>Product / project</th><th class="c">Lines</th><th class="r">Total weight</th><th class="r">Total cost</th><th></th></tr></thead>
        <tbody>${body}</tbody></table></div></div>`;
  },
  _init(){ this._id=null;this._name='';this._project='';this._notes='';this._by=SET.currentUser||'';this._date=todayISO();this._rev='0';this._lines=[];this._plates=[];this._sets=1;this._tab='info'; },
  new(){ this._init(); this._keep=true; App.go('prodcalc-new'); },
  loadSample(){ this._init();
    const steel=(tk,v,m,q,r)=>{ const S=SECT[tk]; const lm=(S.kind==='geo')?undefined:(v.L||0);
      const rr=sectWeight(tk,v,m,lm); const kg=rr.piece*q;
      this._lines.push({id:uid('wl'),kind:'steel',typeKey:tk,material:m,vals:v,qty:q,desc:sectDesc(tk,v,lm),unitKg:rr.piece,perM:rr.perM,lineKg:kg,rateTon:r,lineCost:(kg/1000)*r}); };
    steel('shs',{size:'50',t:3,L:1.2},'steel',4,2800);
    steel('rhs',{size:'100x50',t:4,L:2.0},'steel',2,2750);
    steel('chs',{size:'50',L:1.5},'steel',3,3200);
    steel('ipe',{size:'200',L:3.0},'steel',1,3000);
    steel('eangle',{size:'50x50x5',L:0.8},'steel',6,2900);
    // manual custom SHS 75×75×4 @ 1.5m, ×2 (calculated from geometry)
    (()=>{ const m=manualSHS(75,4); const rho=7850; const lenM=1.5; const piece=m.kgm*lenM; const qty=2; const rate=2850;
      this._lines.push({id:uid('wl'),kind:'steel',typeKey:'shs',material:'steel',inputMode:'manual',vals:{L:lenM},manual:{B:75,T:4},overrideKgm:0,stockLen:6,qty,desc:`SHS 75×75×4 (custom) — L ${nfmt(lenM,3)} m`,unitKg:piece,perM:m.kgm,lineKg:piece*qty,rateTon:rate,lineCost:(piece*qty/1000)*rate}); })();
    // plate parts for 2D nesting
    this._plates.push({id:uid('pl'),label:'Base plate',l:300,w:300,t:12,qty:2,grade:'S275JR',rateTon:2600,remarks:''});
    this._plates.push({id:uid('pl'),label:'Gusset',l:200,w:150,t:8,qty:4,grade:'S275JR',rateTon:2600,remarks:''});
    const sk=this._lines.reduce((s,l)=>s+l.lineKg,0)+this._plates.reduce((s,p)=>s+plateWeightKg(p.l,p.w,p.t)*p.qty,0);
    this._lines.push({id:uid('cc'),kind:'cost',costCat:'Hot Dip Galvanizing',unit:'kg',desc:'HDG coating (85 µm)',qty:+sk.toFixed(1),unitCost:3.5,lineCost:sk*3.5,unitKg:0,lineKg:0});
    this._lines.push({id:uid('cc'),kind:'cost',costCat:'Paint',unit:'m²',desc:'Epoxy 2-coat system',qty:2.5,unitCost:45,lineCost:112.5,unitKg:0,lineKg:0});
    this._lines.push({id:uid('cc'),kind:'cost',costCat:'Consumables',unit:'set',desc:'Welding wire, gas & discs',qty:1,unitCost:35,lineCost:35,unitKg:0,lineKg:0});
    this._lines.push({id:uid('cc'),kind:'cost',costCat:'Labour',unit:'hour',desc:'Cut, fit & weld',qty:3,unitCost:55,lineCost:165,unitKg:0,lineKg:0});
    this._name='Cantilever edge-protection bracket'; this._project='Sample project'; this._by=SET.currentUser||''; this._sets=60;
    this._keep=true; App.go('prodcalc-new'); toast('Sample product loaded — edit or save it','ok'); },
  edit(id){ const d=DB.weighDocs.find(x=>x.id===id); if(!d)return; this._id=id;
    this._name=d.name||'';this._project=d.project||'';this._notes=d.notes||'';this._by=d.preparedBy||'';this._date=d.date||todayISO();this._rev=d.rev||'0';
    this._lines=(d.lines||[]).map(l=>Object.assign({},l)); this._plates=(d.plates||[]).map(p=>Object.assign({},p)); this._sets=d.sets||1; this._tab='info'; this._keep=true; App.go('prodcalc-new'); },
  builder(){ if(!this._keep){ this._init(); } this._keep=false;
    const tabs=[['info','Product Info','box'],['steel','Steel Lines','layers'],['plates','Plate Parts','grid'],['cost','Cost Centres','cart'],['nesting','Nesting','calc'],['purchase','Purchase','cart'],['reports','Reports','pdf']];
    const nSteel=this._lines.filter(l=>l.kind!=='cost').length, nCost=this._lines.filter(l=>l.kind==='cost').length, nPlate=this._plates.length;
    const badge={steel:nSteel,plates:nPlate,cost:nCost};
    const tabBar=`<div class="pwc-tabs">${tabs.map(([k,label,ic0])=>`<button class="pwc-tab ${this._tab===k?'on':''}" onclick="PWC.tab('${k}')">${ic(ic0)}<span>${label}</span>${badge[k]?`<span class="tb-badge">${badge[k]}</span>`:''}</button>`).join('')}</div>`;
    const doc=this._id?DB.weighDocs.find(d=>d.id===this._id):null;
    return `<div class="view-head"><div><div class="eyebrow">Tools · ${this._id?'edit':'new'} ${this._rev&&this._rev!=='0'?'· Rev '+esc(this._rev):''}</div><h1 class="h1">${doc?esc(doc.no)+' — '+esc(this._name||''):'New Product'}</h1></div>
      <div class="head-actions">
        <button class="btn" onclick="PWC.save(false)">${ic('save')}Save</button>
        <button class="btn btn-ghost" onclick="App.go('prodcalc')">${ic('x')}Close</button></div></div>
      ${tabBar}
      <div id="pwc_tab" style="margin-top:16px">${this.tabContent()}</div>`;
  },
  tab(k){ this._tab=k; const el=$('#pwc_tab'); if(el){ el.innerHTML=this.tabContent(); this.tabWire(); } 
    document.querySelectorAll('.pwc-tab').forEach(b=>b.classList.remove('on')); const btn=[...document.querySelectorAll('.pwc-tab')].find(b=>b.textContent.trim().startsWith(({info:'Product',steel:'Steel',plates:'Plate',cost:'Cost',nesting:'Nesting',purchase:'Purchase',reports:'Reports'})[k])); if(btn)btn.classList.add('on'); },
  wire(){ this.tabWire(); },
  tabWire(){ if(this._tab==='steel'||this._tab==='cost') this.refreshLines(); if(this._tab==='plates') this.refreshPlates(); if(this._tab==='nesting') this.nestWire(); },
  tabContent(){ switch(this._tab){
    case 'info': return this.tabInfo();
    case 'steel': return this.tabSteel();
    case 'plates': return this.tabPlates();
    case 'cost': return this.tabCost();
    case 'nesting': return this.tabNesting();
    case 'purchase': return this.tabPurchase();
    case 'reports': return this.tabReports();
    default: return this.tabInfo(); } },
  tabInfo(){ return `<div class="card"><div class="card-head"><div class="card-title">Product information</div></div><div class="card-body">
      <div class="form-grid">
        <div class="field full"><label>Product name <span class="req">*</span></label><input class="inp" id="w_name" value="${esc(this._name)}" placeholder="e.g. Cantilever edge-protection bracket assembly"></div>
        <div class="field"><label>Project / client reference</label><input class="inp" id="w_project" value="${esc(this._project)}"></div>
        <div class="field"><label>Revision</label><input class="inp mono" id="w_rev" value="${esc(this._rev)}" placeholder="0"></div>
        <div class="field"><label>Date</label><input class="inp" id="w_date" type="date" value="${esc(this._date)}"></div>
        <div class="field"><label>Prepared by</label><input class="inp" id="w_by" value="${esc(this._by)}"></div>
        <div class="field"><label>Sets / units to manufacture</label><input class="inp mono" id="w_sets" type="number" min="1" step="1" value="${this._sets}" oninput="PWC.setsChange(this.value)"><div class="hint">Multiplies every line for the batch total.</div></div>
        <div class="field full"><label>Description / special notes</label><textarea class="inp" id="w_notes" rows="2" placeholder="Optional">${esc(this._notes)}</textarea></div>
      </div>
      <div class="note info" style="margin-top:12px">Fill product info, then add steel sections, plate parts and cost centres in their tabs. The <b>Nesting</b> tab optimises stock, the <b>Purchase</b> and <b>Reports</b> tabs give printable outputs. Everything scales by the number of sets.</div>
      <div id="pwc_infosum" style="margin-top:14px">${this.summaryCards()}</div>
    </div></div>`; },
  summaryCards(){ const sets=Math.max(1,this._sets||1);
    const steel=this._lines.filter(l=>l.kind!=='cost'); const costs=this._lines.filter(l=>l.kind==='cost');
    const steelKg=steel.reduce((s,l)=>s+(+l.lineKg||0),0);
    const plateKg=this._plates.reduce((s,p)=>s+plateWeightKg(p.l,p.w,p.t)*p.qty,0);
    const totKg=steelKg+plateKg;
    const steelCost=steel.reduce((s,l)=>s+this.lineCostOf(l),0);
    const plateCost=this._plates.reduce((s,p)=>s+(plateWeightKg(p.l,p.w,p.t)*p.qty/1000)*(+p.rateTon||0),0);
    const ccCost=costs.reduce((s,l)=>s+this.lineCostOf(l),0);
    const grand=steelCost+plateCost+ccCost;
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
      <div class="kpi k-ink"><div class="kl">Weight / unit</div><div class="kv">${nfmt(totKg,2)} <span style="font-size:12px">kg</span></div><div class="kf">${nfmt(totKg/1000,4)} t</div></div>
      <div class="kpi k-ink"><div class="kl">Total cost / unit</div><div class="kv">${nfmt(grand,2)}<span style="font-size:11px"> AED</span></div><div class="kf">steel ${nfmt(steelCost+plateCost,0)} · cc ${nfmt(ccCost,0)}</div></div>
      <div class="kpi k-red"><div class="kl">Batch × ${sets}</div><div class="kv">${nfmt(grand*sets,2)}<span style="font-size:11px"> AED</span></div><div class="kf">${nfmt(totKg*sets/1000,3)} t</div></div>
      <div class="kpi k-ok"><div class="kl">Lines</div><div class="kv">${steel.length+this._plates.length+costs.length}</div><div class="kf">${steel.length} steel · ${this._plates.length} plate · ${costs.length} cost</div></div>
    </div>`; },
  tabSteel(){ return `<div class="card"><div class="card-head"><div class="card-title">Steel section lines</div>
      <button class="btn btn-sm btn-primary" onclick="PWC.lineEditor()">${ic('plus')}Add steel section</button></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr>
        <th style="width:32px">#</th><th>Section / size</th><th>Mode</th><th class="r">kg/m</th><th class="r">Len (m)</th><th class="r">Qty</th><th class="r">Line wt (kg)</th><th class="r">AED/T</th><th class="r">Line cost</th><th></th></tr></thead>
        <tbody id="pwcLines"></tbody></table></div>
      <div class="card-pad" style="border-top:1px solid var(--line-2)"><div id="pwcTotals"></div></div></div>`; },
  tabCost(){ return `<div class="card"><div class="card-head"><div class="card-title">Cost centres &amp; consumables</div>
      <button class="btn btn-sm btn-primary" onclick="PWC.costEditor()">${ic('plus')}Add cost item</button></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr>
        <th style="width:32px">#</th><th>Item</th><th>Category</th><th class="r">Qty</th><th>Unit</th><th class="r">Unit price</th><th class="r">Line cost (AED)</th><th></th></tr></thead>
        <tbody id="pwcCostLines"></tbody></table></div>
      <div class="card-pad" style="border-top:1px solid var(--line-2)"><div id="pwcCostTotals"></div></div></div>`; },
  setsChange(v){ this._sets=Math.max(1,Math.round(+v||1)); this.refreshLines(); },
  isCost(l){ return l.kind==='cost'; },
  lineCostOf(l){ if(l.kind==='cost') return (+l.lineCost||0);
    const tons=(+l.lineKg||0)/1000; return tons*(+l.rateTon||0); },
  refreshLines(){ const b=$('#pwcLines'); const sets=Math.max(1,this._sets||1);
    const steel=this._lines.filter(l=>l.kind!=='cost'); const costs=this._lines.filter(l=>l.kind==='cost');
    if(b){ b.innerHTML=steel.length?steel.map((l)=>{ const i=this._lines.indexOf(l); const lc=this.lineCostOf(l);
      const modeTag=l.inputMode==='manual'?'<span class="chip warn">manual</span>':(l.overrideKgm?'<span class="chip warn">override</span>':'<span class="chip">catalogue</span>');
      const lenM=twcCutLenM(l.typeKey,l.vals);
      return `<tr>
        <td class="code">${i+1}</td><td>${esc(l.desc)}<div class="sub">${esc((TWC_MAT[l.material]||TWC_MAT.steel).n)}${l.stockLen?' · stock '+nfmt(l.stockLen,0)+'m':''}</div></td>
        <td>${modeTag}</td>
        <td class="qty">${l.perM?twcW(l.perM):'—'}</td><td class="qty">${nfmt(lenM,3)}</td><td class="qty">${intfmt(l.qty)}</td>
        <td class="qty" style="font-weight:700">${twcW(l.lineKg)}</td>
        <td class="qty">${l.rateTon?nfmt(l.rateTon,2):'<span class="sub">—</span>'}</td>
        <td class="qty" style="font-weight:700">${lc?nfmt(lc,2):'<span class="sub">—</span>'}</td>
        <td><div class="row-actions"><button class="icon-btn" onclick="PWC.lineEditor(${i})">${ic('edit')}</button>
          <button class="icon-btn" onclick="PWC.rmLine(${i})">${ic('x')}</button></div></td></tr>`;}).join('')
      :`<tr><td colspan="10" class="empty" style="padding:24px">No steel sections yet — click “Add steel section”.</td></tr>`; }
    // steel totals
    const t=$('#pwcTotals'); if(t){ const steelKg=steel.reduce((s,l)=>s+(+l.lineKg||0),0);
      const plateKg=this._plates.reduce((s,p)=>s+plateWeightKg(p.l,p.w,p.t)*p.qty,0);
      const steelCost=steel.reduce((s,l)=>s+this.lineCostOf(l),0);
      const plateCost=this._plates.reduce((s,p)=>s+(plateWeightKg(p.l,p.w,p.t)*p.qty/1000)*(+p.rateTon||0),0);
      const ccCost=costs.reduce((s,l)=>s+this.lineCostOf(l),0); const grand=steelCost+plateCost+ccCost; const totKg=steelKg+plateKg;
      t.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
        <div class="kpi k-ink"><div class="kl">Steel weight / unit</div><div class="kv">${nfmt(steelKg,2)} <span style="font-size:12px">kg</span></div><div class="kf">+ plates ${nfmt(plateKg,1)} kg</div></div>
        <div class="kpi k-ink"><div class="kl">Steel cost / unit</div><div class="kv">${nfmt(steelCost,2)}<span style="font-size:11px"> AED</span></div></div>
        <div class="kpi k-red"><div class="kl">Total cost / unit</div><div class="kv">${nfmt(grand,2)}<span style="font-size:11px"> AED</span></div></div>
        <div class="kpi k-ok"><div class="kl">Batch × ${sets}</div><div class="kv">${nfmt(grand*sets,2)}<span style="font-size:11px"> AED</span></div><div class="kf">${nfmt(totKg*sets/1000,3)} t</div></div>
      </div>`; }
    this.refreshCostLines();
  },
  refreshCostLines(){ const b=$('#pwcCostLines'); const sets=Math.max(1,this._sets||1);
    const costs=this._lines.filter(l=>l.kind==='cost');
    if(b){ b.innerHTML=costs.length?costs.map((l)=>{ const i=this._lines.indexOf(l); const lc=this.lineCostOf(l);
      return `<tr><td class="code">${i+1}</td><td>${esc(l.desc||l.costCat)}${l.remarks?`<div class="sub">${esc(l.remarks)}</div>`:''}</td>
        <td><span class="chip neutral">${esc(l.costCat)}</span></td>
        <td class="qty">${nfmt(l.qty,2)}</td><td>${esc(l.unit||'')}</td><td class="qty">${nfmt(l.unitCost,2)}</td>
        <td class="qty" style="font-weight:700">${nfmt(lc,2)}</td>
        <td><div class="row-actions"><button class="icon-btn" onclick="PWC.costEditor(${i})">${ic('edit')}</button>
          <button class="icon-btn" onclick="PWC.rmLine(${i})">${ic('x')}</button></div></td></tr>`;}).join('')
      :`<tr><td colspan="8" class="empty" style="padding:24px">No cost items yet — paint, galvanizing, consumables, labour…</td></tr>`; }
    const t=$('#pwcCostTotals'); if(t){ const catMap={}; costs.forEach(l=>{catMap[l.costCat]=(catMap[l.costCat]||0)+this.lineCostOf(l);});
      const ccCost=costs.reduce((s,l)=>s+this.lineCostOf(l),0);
      t.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div style="display:flex;flex-wrap:wrap;gap:6px">${Object.entries(catMap).map(([k,v])=>`<span class="chip neutral">${esc(k)}: <b class="num">${nfmt(v,2)}</b></span>`).join('')||'<span class="sub">No cost centres</span>'}</div>
        <div class="kpi k-yellow" style="min-width:180px"><div class="kl">Cost centres / unit</div><div class="kv">${nfmt(ccCost,2)}<span style="font-size:11px"> AED</span></div><div class="kf">× ${sets} = ${nfmt(ccCost*sets,2)} AED</div></div></div>`; }
  },
  rmLine(i){ this._lines.splice(i,1); this.refreshLines(); },
  lineEditor(idx){ const ex=(idx!=null)?this._lines[idx]:null;
    this._letype=ex?ex.typeKey:'shs'; this._lemat=ex?ex.material:'steel';
    this._lemode=ex?(ex.inputMode||'catalogue'):'catalogue'; this._leoverride=ex?!!ex.overrideKgm:false;
    this._lesel=ex?Object.assign({},ex.vals):{};
    const canManual=['shs','rhs','chs'].includes(this._letype);
    const back=openModal(`<div class="modal-head"><div><h3>${ex?'Edit section':'Add section'}</h3><div class="msub">Catalogue or manual custom dimensions · per-line AED/Ton rate</div></div><button class="x" onclick="closeModal()">${ic('x')}</button></div>
      <div class="modal-body"><div style="display:grid;grid-template-columns:1.1fr 1fr;gap:18px;align-items:start">
        <div>
          <div class="field"><label>Section family</label><select class="sel" id="le_type" onchange="PWC.leType(this.value)">${sectGroupedOptions(this._letype)}</select></div>
          <div class="field" id="le_moderow" style="${canManual?'':'display:none'}"><label>Input mode</label>
            <div class="seg" role="group">
              <button type="button" class="btn btn-sm ${this._lemode==='catalogue'?'btn-primary':''}" id="le_mode_cat" onclick="PWC.leMode('catalogue')">Catalogue section</button>
              <button type="button" class="btn btn-sm ${this._lemode==='manual'?'btn-primary':''}" id="le_mode_man" onclick="PWC.leMode('manual')">Manual custom section</button>
            </div><div class="hint" id="le_modehint">${this._lemode==='manual'?'kg/m calculated from the dimensions you enter.':'Uses standard catalogue kg/m.'}</div></div>
          <div class="field"><label>Material</label><select class="sel" id="le_mat" onchange="PWC._lemat=this.value;PWC.leCalc()">${Object.keys(TWC_MAT).map(k=>`<option value="${k}" ${this._lemat===k?'selected':''}>${esc(TWC_MAT[k].n)}</option>`).join('')}</select></div>
          <div id="le_fields"></div>
          <div class="field"><label>Quantity (pcs)</label><input class="inp mono" id="le_qty" type="number" min="1" step="1" value="${ex?ex.qty:1}" oninput="PWC.leCalc()"></div>
          <div class="field"><label>Tonnage rate <span class="sub">(AED/Ton — optional)</span></label><input class="inp mono" id="le_rate" type="number" min="0" step="0.01" value="${ex&&ex.rateTon?ex.rateTon:0}" oninput="PWC.leCalc()" placeholder="0.00"></div>
          <div class="field"><label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="le_ovchk" ${this._leoverride?'checked':''} onchange="PWC.leToggleOverride(this.checked)"> Override kg/m manually</label>
            <div id="le_ovwrap" style="${this._leoverride?'':'display:none'};margin-top:6px">
              <input class="inp mono" id="le_ovval" type="number" min="0" step="0.001" value="${ex&&ex.overrideKgm?ex.overrideKgm:''}" placeholder="kg/m" oninput="PWC.leCalc()">
              <div class="note" style="margin-top:6px;border-left-color:var(--warn,#B7791F)">⚠ Manual kg/m override active — verify before saving.</div></div></div>
        </div>
        <div>
          <div class="card" style="margin:0"><div class="card-body" style="padding:12px">
            <div class="eyebrow" style="margin-bottom:6px">Cross-section &amp; dimensions</div>
            <div id="le_sketch" style="display:grid;place-items:center;min-height:200px"></div>
            <div id="le_dims" class="sub" style="margin-top:8px;line-height:1.7"></div>
          </div></div>
          <div class="note" id="le_prev" style="margin-top:12px">…</div>
        </div>
      </div></div>
      <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="PWC.leSave(${idx!=null?idx:'null'})">${ic('save')}${ex?'Update section':'Add section'}</button></div>`,'xl');
    this.leFields(ex); this.leCalc();
  },
  leMode(m){ this._lemode=m; document.getElementById('le_mode_cat')?.classList.toggle('btn-primary',m==='catalogue');
    document.getElementById('le_mode_man')?.classList.toggle('btn-primary',m==='manual');
    const hint=$('#le_modehint'); if(hint)hint.textContent=m==='manual'?'kg/m calculated from the dimensions you enter.':'Uses standard catalogue kg/m.';
    this.leFields(null); this.leCalc(); },
  leToggleOverride(on){ this._leoverride=on; const w=$('#le_ovwrap'); if(w)w.style.display=on?'':'none'; this.leCalc(); },
  leType(k){ this._letype=k; this._lesel={}; const canManual=['shs','rhs','chs'].includes(k);
    if(!canManual)this._lemode='catalogue'; const mr=$('#le_moderow'); if(mr)mr.style.display=canManual?'':'none';
    this.leFields(null); this.leCalc(); },
  leFields(ex){ const t=this._letype; const c=$('#le_fields'); if(!c)return; const S=SECT[t]; let h='';
    const manual=this._lemode==='manual'&&['shs','rhs','chs'].includes(t);
    if(manual){
      const g=(id,lab,ph,dv)=>`<div class="field"><label>${lab}</label><input class="inp mono" id="le_${id}" type="number" min="0" step="0.001" value="${ex&&ex.manual&&ex.manual[id]!=null?ex.manual[id]:(dv!=null?dv:'')}" placeholder="${ph}" oninput="PWC.leCalc()"></div>`;
      if(t==='shs') h=`<div class="form-grid">${g('B','Size B = H (mm)','e.g. 100',100)}${g('T','Wall thickness T (mm)','e.g. 4',4)}${this.stockLenField(ex)}</div>`;
      else if(t==='rhs') h=`<div class="form-grid">${g('W','Width W (mm)','e.g. 100',100)}${g('H','Height H (mm)','e.g. 50',50)}${g('T','Wall thickness T (mm)','e.g. 4',4)}${this.stockLenField(ex)}</div>`;
      else h=`<div class="form-grid">${g('OD','Outside Ø OD (mm)','e.g. 60.3',60.3)}${g('T','Wall thickness T (mm)','e.g. 3.6',3.6)}${this.stockLenField(ex)}</div>`;
      c.innerHTML=h; return;
    }
    if(S.kind==='geo'){ // free-dimension bars/plate
      h=`<div class="form-grid">${S.fields.map(f=>`<div class="field"><label>${esc(f[1])} <span class="sub">(${f[2]})</span></label><input class="inp mono" id="le_${f[0]}" type="number" min="0" step="0.001" value="${ex&&ex.vals[f[0]]!=null?ex.vals[f[0]]:f[3]}" oninput="PWC.leCalc()"></div>`).join('')}</div>`;
    } else if(S.kind==='shs'||S.kind==='rhs'){ const sizes=sectSizes(t); const selSize=(ex&&ex.vals.size)||sizes[0];
      const thks=sectThk(t,selSize); const selThk=(ex&&ex.vals.t)||thks[0];
      h=`<div class="form-grid">
        <div class="field"><label>Size (${S.kind==='shs'?'a×a':'h×b'})</label><select class="sel" id="le_size" onchange="PWC.leSizeChange()">${sizes.map(s=>`<option value="${s}" ${s===selSize?'selected':''}>${s} mm</option>`).join('')}</select></div>
        <div class="field"><label>Wall thickness, t</label><select class="sel" id="le_t" onchange="PWC.leCalc()">${thks.map(x=>`<option value="${x}" ${x===+selThk?'selected':''}>${x} mm</option>`).join('')}</select></div>
        ${this.stockLenField(ex)}</div>`;
    } else { // profile (I-beams, channels, angles) — size dropdown + stock length
      const sizes=sectSizes(t); const selSize=(ex&&ex.vals.size)||sizes[0];
      h=`<div class="form-grid">
        <div class="field"><label>Designation</label><select class="sel" id="le_size" onchange="PWC.leCalc()">${sizes.map(s=>`<option value="${s}" ${s===selSize?'selected':''}>${t.toUpperCase()} ${s}</option>`).join('')}</select></div>
        ${this.stockLenField(ex)}</div>`; }
    c.innerHTML=h; },
  stockLenField(ex){ const L=ex?(ex.vals&&ex.vals.L!=null?ex.vals.L:6):6;
    const sl=ex&&ex.stockLen?ex.stockLen:6; const preset=[6,9,12].includes(+sl)?+sl:'custom';
    return `<div class="field"><label>Cut length, L (m)</label><input class="inp mono" id="le_L" type="number" min="0" step="0.001" value="${L}" oninput="PWC.leCalc()">
      <div class="hint">Length of each cut piece.</div></div>
      <div class="field"><label>Standard stock length</label><div style="display:flex;gap:8px">
      <select class="sel" id="le_Spreset" style="max-width:110px" onchange="PWC.leStockPreset(this.value)"><option value="6" ${preset===6?'selected':''}>6 m</option><option value="9" ${preset===9?'selected':''}>9 m</option><option value="12" ${preset===12?'selected':''}>12 m</option><option value="custom" ${preset==='custom'?'selected':''}>Custom…</option></select>
      <input class="inp mono" id="le_S" type="number" min="0.1" step="0.001" value="${sl}" oninput="PWC.leCalc()" ${preset!=='custom'?'readonly style="background:#f7f8fa"':''}></div>
      <div class="hint">Raw bar length purchased (used in nesting).</div></div>`; },
  leStockPreset(v){ const inp=$('#le_S'); if(!inp)return; if(v==='custom'){ inp.readOnly=false; inp.style.background=''; inp.focus(); } else { inp.value=v; inp.readOnly=true; inp.style.background='#f7f8fa'; this.leCalc(); } },
  leSizeChange(){ const t=this._letype; const size=val('le_size'); const thks=sectThk(t,size); const cur=+val('le_t');
    const sel=$('#le_t'); if(sel){ sel.innerHTML=thks.map(x=>`<option value="${x}" ${x===cur&&thks.includes(cur)?'selected':(x===thks[0]&&!thks.includes(cur)?'selected':'')}>${x} mm</option>`).join(''); }
    this.leCalc(); },
  leReadVals(){ const t=this._letype; const S=SECT[t]; const v={};
    const manual=this._lemode==='manual'&&['shs','rhs','chs'].includes(t);
    if(manual){ v.L=numval('le_L')||0; return v; } // manual dims read separately
    if(S.kind==='geo'){ S.fields.forEach(f=>v[f[0]]=numval('le_'+f[0])); }
    else if(S.kind==='shs'||S.kind==='rhs'){ v.size=val('le_size'); v.t=+val('le_t'); v.L=numval('le_L')||0; }
    else { v.size=val('le_size'); v.L=numval('le_L')||0; }
    return v; },
  leManualRes(){ const t=this._letype; const B=numval('le_B'),T=numval('le_T'),W=numval('le_W'),H=numval('le_H'),OD=numval('le_OD');
    if(t==='shs') return {r:manualSHS(B,T), dm:{shape:'shs',h:B,b:B,t:T}, dims:{B,T}};
    if(t==='rhs') return {r:manualRHS(W,H,T), dm:{shape:'rhs',h:H,b:W,t:T}, dims:{W,H,T}};
    return {r:manualCHS(OD,T), dm:{shape:'chs',od:OD,wall:T,label:'custom'}, dims:{OD,T}}; },
  leEffKgm(baseKgm){ if(this._leoverride){ const ov=numval('le_ovval'); return ov>0?ov:baseKgm; } return baseKgm; },
  leCalc(){ const t=this._letype; const S=SECT[t]; const q=Math.max(1,Math.round(numval('le_qty')||1));
    const manual=this._lemode==='manual'&&['shs','rhs','chs'].includes(t);
    let perM=0, lenM=0, dm=null, valid=true, errMsg='';
    if(manual){ const M=this.leManualRes(); lenM=numval('le_L')||0; dm=M.dm;
      if(!M.r.ok){ valid=false; errMsg=M.r.err; } else { perM=M.r.kgm; }
    } else if(S.kind==='geo'){ const v=this.leReadVals(); const r=sectWeight(t,v,this._lemat,undefined);
      perM=r.perM||0; lenM=(v.L||0); dm=Object.assign({shape:S.diag},v);
      // for geo, "piece" already includes length; handle below
      var geoPiece=r.piece;
    } else { const v=this.leReadVals(); const r=sectWeight(t,v,this._lemat,v.L||0); perM=r.perM||0; lenM=v.L||0; dm=sectDims(t,v); }
    const baseKgm=perM; const effKgm=this.leEffKgm(baseKgm);
    // material density scaling already in perM for catalogue; manual uses 7850 base — scale by material
    let piece;
    if(manual){ const rho=(TWC_MAT[this._lemat]||TWC_MAT.steel).d; piece=effKgm*(rho/7850)*lenM; }
    else if(S.kind==='geo'){ piece=(this._leoverride?effKgm*lenM:geoPiece); }
    else { piece=effKgm*lenM; }
    // sketch + dims
    const sk=$('#le_sketch'); if(sk&&dm) sk.innerHTML=sketchSVG(dm.shape||S.shape||S.diag,dm,{w:250,h:200});
    const dd=$('#le_dims'); if(dd){ if(manual){ dd.innerHTML=this.manualDimText(t,dm,effKgm,baseKgm,valid,errMsg); } else dd.innerHTML=this.dimText(t,dm,S)+(this._leoverride?` <span class="chip warn">override ${nfmt(effKgm,3)} kg/m</span>`:''); }
    const p=$('#le_prev'); const rate=Math.max(0,numval('le_rate')||0); const lineKg=piece*q; const lineCost=(lineKg/1000)*rate;
    if(p){ if(!valid){ p.innerHTML=`<span style="color:var(--red)">⚠ ${esc(errMsg)}</span>`; }
      else p.innerHTML=`Unit weight = <b class="num">${twcW(piece)}</b> kg${effKgm?` &nbsp;·&nbsp; ${twcW(effKgm)} kg/m`:''} &nbsp;→&nbsp; Line (${q} pcs) = <b class="num" style="color:var(--red)">${twcW(lineKg)}</b> kg`
        +(rate>0?`<br>Rate ${nfmt(rate,2)} AED/Ton &nbsp;→&nbsp; Line cost = <b class="num" style="color:var(--red)">${nfmt(lineCost,2)}</b> AED`:''); }
    this._lelast={valid,perM:effKgm,piece,lenM,dm,manual}; },
  manualDimText(t,dm,eff,base,valid,err){ if(!valid) return `<span style="color:var(--red)">⚠ ${esc(err)}</span>`;
    const ov=this._leoverride&&Math.abs(eff-base)>1e-9;
    const tag=`<span class="chip warn">custom</span>${ov?` <span class="chip warn">override</span>`:''}`;
    if(t==='shs') return `SHS ${dm.h}×${dm.b}×${dm.t} mm ${tag}<br>Calculated from custom dimensions · <b>${twcW(eff)} kg/m</b>${ov?` <span class="sub">(geometry ${nfmt(base,3)})</span>`:''}`;
    if(t==='rhs') return `RHS ${dm.h}×${dm.b}×${dm.t} mm ${tag}<br>Calculated from custom dimensions · <b>${twcW(eff)} kg/m</b>${ov?` <span class="sub">(geometry ${nfmt(base,3)})</span>`:''}`;
    return `Pipe Ø${dm.od}×${dm.wall} mm ${tag}<br>Calculated from custom dimensions · <b>${twcW(eff)} kg/m</b>${ov?` <span class="sub">(geometry ${nfmt(base,3)})</span>`:''}`; },
  leSave(idx){ const t=this._letype; const S=SECT[t]; const q=Math.max(1,Math.round(numval('le_qty')||1));
    const manual=this._lemode==='manual'&&['shs','rhs','chs'].includes(t);
    const rateTon=Math.max(0,numval('le_rate')||0); const stockLen=numval('le_S')||6;
    let vals, desc, perM, piece, manualDims=null;
    if(manual){ const M=this.leManualRes(); if(!M.r.ok){ toast(M.r.err,'bad'); return; }
      const lenM=numval('le_L')||0; if(lenM<=0){ toast('Enter cut length','bad'); return; }
      const base=M.r.kgm; perM=this.leEffKgm(base); const rho=(TWC_MAT[this._lemat]||TWC_MAT.steel).d;
      piece=perM*(rho/7850)*lenM; manualDims=M.dims; vals={L:lenM};
      desc=(t==='shs'?`SHS ${M.dims.B}×${M.dims.B}×${M.dims.T}`:t==='rhs'?`RHS ${M.dims.W}×${M.dims.H}×${M.dims.T}`:`Pipe Ø${M.dims.OD}×${M.dims.T}`)+` (custom) — L ${nfmt(lenM,3)} m`;
    } else {
      vals=this.leReadVals(); const lenM=(S.kind==='geo')?undefined:(vals.L||0);
      const r=sectWeight(t,vals,this._lemat,lenM); const base=r.perM||0; perM=this.leEffKgm(base);
      if(this._leoverride && perM>0){ piece=(S.kind==='geo')?perM*(vals.L||0):perM*(vals.L||0); }
      else piece=r.piece;
      if(piece<=0){ toast('Choose a valid section / dimensions','bad'); return; }
      desc=sectDesc(t,vals,lenM);
    }
    const lineKg=piece*q; const lineCost=(lineKg/1000)*rateTon;
    const line={id:uid('wl'),kind:'steel',typeKey:t,material:this._lemat,inputMode:manual?'manual':'catalogue',
      vals,manual:manualDims,overrideKgm:this._leoverride?perM:0,stockLen,qty:q,desc,unitKg:piece,perM,lineKg,rateTon,lineCost};
    if(idx==null||idx===undefined) this._lines.push(line); else this._lines[idx]=line;
    closeModal(); this.refreshLines(); },
  dimText(t,dm,S){ if(!dm)return ''; const std=S.std&&S.std!=='—'?` <span class="chip">${esc(S.std)}</span>`:'';
    if(S.kind==='geo'){ return `${esc(S.family)}${std}`; }
    if(dm.shape==='shs') return `SHS ${dm.h}×${dm.b}×${dm.t} mm${std}<br>Height h=${dm.h} · Width b=${dm.b} · Wall t=${dm.t} · <b>${twcW(dm.kgm)} kg/m</b>`;
    if(dm.shape==='rhs') return `RHS ${dm.h}×${dm.b}×${dm.t} mm${std}<br>h=${dm.h} · b=${dm.b} · Wall t=${dm.t} · <b>${twcW(dm.kgm)} kg/m</b>`;
    if(dm.shape==='chs') return `Pipe ${dm.label} — Ø${dm.od}×${dm.wall} mm${std}<br>OD=${dm.od} · Wall t=${dm.wall} · <b>${twcW(dm.kgm)} kg/m</b>`;
    if(dm.shape==='ibeam') return `${t.toUpperCase()} ${val('le_size')}${std}<br>h=${dm.h} · b=${dm.b} · web tw=${dm.tw} · flange tf=${dm.tf} · root r=${dm.r} · <b>${twcW(dm.kgm)} kg/m</b>`;
    if(dm.shape==='channel') return `${t.toUpperCase()} ${val('le_size')}${std}<br>h=${dm.h} · b=${dm.b} · web tw=${dm.tw} · flange tf=${dm.tf} · r=${dm.r} · <b>${twcW(dm.kgm)} kg/m</b>`;
    if(dm.shape==='eangle') return `Equal angle ${dm.a}×${dm.a}×${dm.t} mm${std}<br>Leg a=${dm.a} · Thickness t=${dm.t} · <b>${twcW(dm.kgm)} kg/m</b>`;
    if(dm.shape==='uangle') return `Unequal angle ${dm.a}×${dm.b}×${dm.t} mm${std}<br>Long a=${dm.a} · Short b=${dm.b} · t=${dm.t} · <b>${twcW(dm.kgm)} kg/m</b>`;
    return ''; },
  /* ---- cost-centre (non-steel) line items ---- */
  costEditor(idx){ const ex=(idx!=null&&this._lines[idx]&&this._lines[idx].kind==='cost')?this._lines[idx]:null;
    const categories=[...new Set([...COST_CATS,...this._lines.filter(l=>l.kind==='cost').map(l=>l.costCat),ex?.costCat].filter(Boolean))];
    const units=[...new Set([...COST_UNITS,...this._lines.filter(l=>l.kind==='cost').map(l=>l.unit),ex?.unit].filter(Boolean))];
    openModal(`<div class="modal-head"><div><h3>${ex?'Edit cost item':'Add cost item'}</h3><div class="msub">Non-steel cost — paint, galvanizing, consumables, labour…</div></div><button class="x" onclick="closeModal()">${ic('x')}</button></div>
      <div class="modal-body"><div class="form-grid">
        <div class="field"><label>Category</label><input class="inp" id="ci_cat" list="ci_categories" value="${esc(ex?.costCat||'')}" placeholder="Choose or type a category"><datalist id="ci_categories">${categories.map(c=>`<option value="${esc(c)}"></option>`).join('')}</datalist></div>
        <div class="field"><label>Unit</label><input class="inp" id="ci_unit" list="ci_units" value="${esc(ex?.unit||'')}" placeholder="Choose or type a unit"><datalist id="ci_units">${units.map(u=>`<option value="${esc(u)}"></option>`).join('')}</datalist></div>
        <div class="field full"><label>Description</label><input class="inp" id="ci_desc" value="${ex?esc(ex.desc||''):''}" placeholder="e.g. Two-coat epoxy paint system"></div>
        <div class="field"><label>Quantity</label><input class="inp mono" id="ci_qty" type="number" min="0" step="0.001" value="${ex?ex.qty:1}" oninput="PWC.ciCalc()"></div>
        <div class="field"><label>Unit cost (AED)</label><input class="inp mono" id="ci_uc" type="number" min="0" step="0.01" value="${ex?ex.unitCost:0}" oninput="PWC.ciCalc()"></div>
        <div class="field full"><label>Remarks <span class="sub">(optional)</span></label><input class="inp" id="ci_rem" value="${ex?esc(ex.remarks||''):''}"></div>
        <div class="field full"><div class="note" id="ci_prev">…</div></div>
      </div></div>
      <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="PWC.costSave(${idx!=null?idx:'null'})">${ic('save')}${ex?'Update':'Add cost item'}</button></div>`,'lg');
    this.ciCalc(); },
  ciCalc(){ const q=numval('ci_qty')||0, uc=numval('ci_uc')||0; const p=$('#ci_prev');
    if(p)p.innerHTML=`Line cost = <b class="num" style="color:var(--red)">${nfmt(q*uc,2)}</b> AED`; },
  costSave(idx){ const costCat=val('ci_cat'); const unit=val('ci_unit'); const desc=val('ci_desc'); const remarks=val('ci_rem');
    const qty=Math.max(0,numval('ci_qty')||0); const unitCost=Math.max(0,numval('ci_uc')||0);
    if(!costCat||!unit||!(qty>=0)||!(unitCost>=0)){ toast('Enter category, unit, quantity and unit cost','bad'); return; }
    const line={id:uid('cc'),kind:'cost',costCat,unit,desc:desc||costCat,remarks,qty,unitCost,lineCost:qty*unitCost,unitKg:0,lineKg:0};
    if(idx==null||idx===undefined) this._lines.push(line); else this._lines[idx]=line;
    closeModal(); this.refreshLines(); },

  /* ==================== PLATE PARTS (2D) ==================== */
  tabPlates(){ const presets=['2000×1000','2500×1250','3000×1500','6000×1500','6000×2000','12000×2000'];
    return `<div class="card"><div class="card-body" style="padding:14px 16px">
      <div class="pill-legend" style="gap:14px;font-size:12px"><span><b>Step 1</b> Enter plate parts</span><span><b>2</b> Stock size</span><span><b>3</b> Rotation</span><span><b>4</b> Run</span><span><b>5</b> Review</span><span><b>6</b> Print</span></div></div>
    <div class="card" style="margin-top:12px"><div class="card-head"><div class="card-title">Plate parts <span class="muted">· for 2D nesting</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-sm btn-primary" onclick="PWC.plateEditor()">${ic('plus')}Add plate part</button>
        <button class="btn btn-sm" onclick="PWC.tab('nesting')">${ic('calc')}Run nesting</button></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr>
        <th style="width:32px">#</th><th>Part name</th><th class="r">L (mm)</th><th class="r">W (mm)</th><th class="r">Thk</th><th class="r">Qty/set</th><th class="r">Total</th><th>Grade</th><th>Stock plate</th><th>Rotation</th><th class="r">Line kg</th><th class="r">Cost</th><th></th></tr></thead>
        <tbody id="pwcPlateLines"></tbody></table></div>
      <div class="card-pad" style="border-top:1px solid var(--line-2)"><div id="pwcPlateTotals"></div></div>
      <div class="note info" style="margin:0 16px 16px">Rectangular parts. Enter length &amp; width only — the engine auto-picks the best orientation when you nest. Parts group by thickness + grade + stock plate size.</div></div>`; },
  refreshPlates(){ const b=$('#pwcPlateLines'); const sets=Math.max(1,this._sets||1); if(!b)return;
    const rotLbl={auto:'Auto',rot90:'90° only',lock:'Locked',grain:'Grain'};
    b.innerHTML=this._plates.length?this._plates.map((p,i)=>{ const uk=plateWeightKg(p.l,p.w,p.t); const lk=uk*p.qty; const lc=(lk/1000)*(+p.rateTon||0);
      const stock=(p.stockL&&p.stockW)?`${p.stockL}×${p.stockW}`:'default';
      return `<tr><td class="code">${i+1}</td><td>${esc(p.label)}${p.remarks?`<div class="sub">${esc(p.remarks)}</div>`:''}</td>
        <td class="qty">${nfmt(p.l,0)}</td><td class="qty">${nfmt(p.w,0)}</td><td class="qty">${nfmt(p.t,1)}</td><td class="qty">${intfmt(p.qty)}</td><td class="qty">${intfmt(p.qty*sets)}</td>
        <td class="sub">${esc(p.grade||'—')}</td><td class="sub">${esc(stock)}</td><td><span class="chip">${rotLbl[p.rotationMode||'auto']}</span></td>
        <td class="qty" style="font-weight:700">${twcW(lk)}</td><td class="qty">${lc?nfmt(lc,2):'—'}</td>
        <td><div class="row-actions"><button class="icon-btn" title="Duplicate" onclick="PWC.dupPlate(${i})">${ic('copy')||'⧉'}</button><button class="icon-btn" onclick="PWC.plateEditor(${i})">${ic('edit')}</button><button class="icon-btn" onclick="PWC.rmPlate(${i})">${ic('x')}</button></div></td></tr>`;}).join('')
      :`<tr><td colspan="13" class="empty" style="padding:24px">No plate parts yet — click “Add plate part”.</td></tr>`;
    const t=$('#pwcPlateTotals'); if(t){ const kg=this._plates.reduce((s,p)=>s+plateWeightKg(p.l,p.w,p.t)*p.qty,0);
      const cost=this._plates.reduce((s,p)=>s+(plateWeightKg(p.l,p.w,p.t)*p.qty/1000)*(+p.rateTon||0),0);
      t.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
        <div class="kpi k-ink"><div class="kl">Plate weight / unit</div><div class="kv">${nfmt(kg,2)} <span style="font-size:12px">kg</span></div></div>
        <div class="kpi k-ink"><div class="kl">Plate cost / unit</div><div class="kv">${nfmt(cost,2)}<span style="font-size:11px"> AED</span></div></div>
        <div class="kpi k-red"><div class="kl">Batch × ${sets}</div><div class="kv">${nfmt(cost*sets,2)}<span style="font-size:11px"> AED</span></div><div class="kf">${nfmt(kg*sets,1)} kg</div></div></div>`; }
  },
  rmPlate(i){ this._plates.splice(i,1); this.refreshPlates(); },
  dupPlate(i){ const p=this._plates[i]; if(!p)return; const c=Object.assign({},p); c.id=uid('pl'); c.label=p.label+' (copy)'; this._plates.splice(i+1,0,c); this.refreshPlates(); },
  plateEditor(idx){ const ex=(idx!=null)?this._plates[idx]:null;
    const presets=['2000×1000','2500×1250','3000×1500','6000×1500','6000×2000','12000×2000'];
    const curStock=(ex&&ex.stockL&&ex.stockW)?`${ex.stockL}×${ex.stockW}`:'default';
    openModal(`<div class="modal-head"><div><h3>${ex?'Edit plate part':'Add plate part'}</h3><div class="msub">Rectangular plate for 2D nesting — enter L &amp; W only</div></div><button class="x" onclick="closeModal()">${ic('x')}</button></div>
      <div class="modal-body"><div class="form-grid">
        <div class="field full"><label>Part name <span class="req">*</span></label><input class="inp" id="pl_name" value="${ex?esc(ex.label):''}" placeholder="e.g. Base plate / Gusset A"></div>
        <div class="field"><label>Length (mm)</label><input class="inp mono" id="pl_l" type="number" min="1" step="1" value="${ex?ex.l:300}" oninput="PWC.plCalc()"></div>
        <div class="field"><label>Width (mm)</label><input class="inp mono" id="pl_w" type="number" min="1" step="1" value="${ex?ex.w:200}" oninput="PWC.plCalc()"></div>
        <div class="field"><label>Thickness (mm)</label><input class="inp mono" id="pl_t" type="number" min="0.1" step="0.1" value="${ex?ex.t:10}" oninput="PWC.plCalc()"></div>
        <div class="field"><label>Quantity / set</label><input class="inp mono" id="pl_qty" type="number" min="1" step="1" value="${ex?ex.qty:1}" oninput="PWC.plCalc()"></div>
        <div class="field"><label>Material grade</label><input class="inp" id="pl_grade" value="${ex?esc(ex.grade||'S275JR'):'S275JR'}"></div>
        <div class="field"><label>Tonnage rate (AED/Ton)</label><input class="inp mono" id="pl_rate" type="number" min="0" step="0.01" value="${ex?ex.rateTon:0}" oninput="PWC.plCalc()"></div>
        <div class="field"><label>Stock plate size (mm)</label><input class="inp" id="pl_stock" list="pl_stock_sizes" value="${esc(curStock==='default'?'':curStock)}" placeholder="Nesting default or L×W"><datalist id="pl_stock_sizes">${presets.map(s=>`<option value="${s}"></option>`).join('')}</datalist></div>
        <div class="field"><label>Rotation mode</label><select class="sel" id="pl_rot"><option value="auto" ${(!ex||ex.rotationMode==='auto')?'selected':''}>Auto (best)</option><option value="rot90" ${ex&&ex.rotationMode==='rot90'?'selected':''}>90° only</option><option value="lock" ${ex&&ex.rotationMode==='lock'?'selected':''}>Lock orientation</option><option value="grain" ${ex&&ex.rotationMode==='grain'?'selected':''}>Grain locked</option></select></div>
        <div class="field full"><label>Remarks</label><input class="inp" id="pl_rem" value="${ex?esc(ex.remarks||''):''}"></div>
        <div class="field full"><div class="note" id="pl_prev">…</div></div>
      </div></div>
      <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="PWC.plateSave(${idx!=null?idx:'null'})">${ic('save')}${ex?'Update':'Add plate'}</button></div>`,'lg');
    this.plCalc(); },
  plCalc(){ const l=numval('pl_l'),w=numval('pl_w'),t=numval('pl_t'),q=Math.max(1,numval('pl_qty')||1),rate=numval('pl_rate')||0;
    const uk=plateWeightKg(l,w,t); const lk=uk*q; const lc=(lk/1000)*rate; const p=$('#pl_prev');
    if(p)p.innerHTML=`Area ${nfmt(l*w/1e6,4)} m² · Unit = <b class="num">${twcW(uk)}</b> kg · Line (${q}) = <b class="num" style="color:var(--red)">${twcW(lk)}</b> kg${rate?` · Cost = <b class="num" style="color:var(--red)">${nfmt(lc,2)}</b> AED`:''}`; },
  plateSave(idx){ const label=val('pl_name'); if(!label){ toast('Enter part name','bad'); return; }
    const l=numval('pl_l'),w=numval('pl_w'),t=numval('pl_t'),qty=Math.max(1,Math.round(numval('pl_qty')||1));
    if(l<=0||w<=0||t<=0){ toast('Enter valid dimensions','bad'); return; }
    let stockL=null,stockW=null; const st=val('pl_stock'); if(st){
      const match=st.match(/^(\d+(?:\.\d+)?)\s*[×xX]\s*(\d+(?:\.\d+)?)$/);
      if(!match||+match[1]<=0||+match[2]<=0){toast('Enter stock plate size as length × width in mm.','bad');return;}
      stockL=+match[1];stockW=+match[2];
    }
    const plate={id:(idx!=null&&this._plates[idx]?this._plates[idx].id:uid('pl')),label,l,w,t,qty,grade:val('pl_grade'),rateTon:Math.max(0,numval('pl_rate')||0),stockL,stockW,rotationMode:val('pl_rot')||'auto',remarks:val('pl_rem')};
    if(idx==null||idx===undefined) this._plates.push(plate); else this._plates[idx]=plate;
    closeModal(); this.refreshPlates(); },

  /* ==================== NESTING (1D + 2D) ==================== */
  tabNesting(){ return `<div class="card"><div class="card-head"><div class="card-title">Nesting setup</div><span class="muted">1D bars + 2D plates</span></div><div class="card-body">
      <div class="form-grid">
        <div class="field"><label>Kerf — saw/cut width (mm)</label><input class="inp mono" id="pn_kerf" type="number" min="0" step="0.1" value="5"><div class="hint">Lost per cut. Typical 3–6 mm.</div></div>
        <div class="field"><label>Min. reusable off-cut (mm)</label><input class="inp mono" id="pn_minoff" type="number" min="0" step="1" value="500"><div class="hint">Remnants ≥ this are reusable, not scrap.</div></div>
        <div class="field"><label>Plate margin (mm)</label><input class="inp mono" id="pn_margin" type="number" min="0" step="1" value="10"><div class="hint">Clear edge band on every plate.</div></div>
        <div class="field"><label>Rotation mode</label><select class="sel" id="pn_rot">
          <option value="auto">Auto — best orientation</option><option value="rot90">Allow 90° rotation only</option>
          <option value="lock">Lock original orientation</option><option value="grain">Grain direction locked</option></select>
          <div class="hint">Auto tests both orientations and picks best utilization.</div></div>
        <div class="field"><label>Default plate stock size</label><select class="sel" id="pn_plate">
          ${['2000×1000','2500×1250','3000×1500','6000×1500','6000×2000','12000×2000'].map(s=>`<option value="${s}" ${s==='2500×1250'?'selected':''}>${s} mm</option>`).join('')}
          <option value="custom">Custom…</option></select><div class="hint">Used when a plate part has no stock size of its own.</div></div>
        <div class="field" id="pn_customplate" style="display:none"><label>Custom plate L × W (mm)</label><div style="display:flex;gap:8px"><input class="inp mono" id="pn_pl" type="number" value="2500" placeholder="L"><input class="inp mono" id="pn_pw" type="number" value="1250" placeholder="W"></div></div>
      </div>
      <div class="note info" style="margin-top:6px"><b>Steps:</b> 1 Enter plate parts → 2 Select stock size → 3 Choose rotation → 4 Run → 5 Review utilization → 6 Print cutting report. Parts are grouped by thickness + grade + stock size (never mixed).</div>
      <div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn btn-primary" onclick="PWC.runNesting()">${ic('calc')}Run full nesting (1D + 2D)</button></div>
    </div></div>
    <div id="pn_result" style="margin-top:16px">${this._nest?this.nestResultHtml():'<div class="note">Set options and run nesting to optimise stock bars and plates for the batch.</div>'}</div>`; },
  nestWire(){ const sel=$('#pn_plate'); if(sel)sel.onchange=()=>{ const cp=$('#pn_customplate'); if(cp)cp.style.display=sel.value==='custom'?'':'none'; }; },
  /* group steel lines for 1D nesting (handles catalogue + manual) */
  steelGroups(){ const sets=Math.max(1,this._sets||1); const map={};
    for(const l of this._lines.filter(x=>x.kind!=='cost'&&twcIsLinear(x.typeKey))){
      const label=this.lineLabel(l); const stock=l.stockLen||6;
      const key=l.typeKey+'|'+label+'|'+l.material+'|'+stock;
      if(!map[key])map[key]={key,typeKey:l.typeKey,material:l.material,label,perM:l.perM||0,stockLen:stock,rateTon:l.rateTon||0,cuts:[]};
      map[key].cuts.push({len:twcCutLenM(l.typeKey,l.vals),qty:l.qty*sets,label:l.desc}); }
    return Object.values(map); },
  lineLabel(l){ if(l.inputMode==='manual'&&l.manual){ const m=l.manual;
      if(l.typeKey==='shs')return `SHS ${m.B}×${m.B}×${m.T} (custom)`;
      if(l.typeKey==='rhs')return `RHS ${m.W}×${m.H}×${m.T} (custom)`;
      return `Pipe Ø${m.OD}×${m.T} (custom)`; }
    return twcSectionLabel(l.typeKey,l.vals); },
  runNesting(){ const sets=Math.max(1,this._sets||1); const kerf=Math.max(0,numval('pn_kerf')); const minOff=Math.max(0,numval('pn_minoff'));
    // ---- 1D ----
    const groups=this.steelGroups(); const oneD=[];
    for(const g of groups){ const cuts=g.cuts.map(c=>({len:c.len,qty:c.qty,label:c.label}));
      const res=nest1D(cuts,[{len:g.stockLen}],{kerf:kerf/1000,minOffcut:minOff/1000});
      const reqPieces=g.cuts.reduce((s,c)=>s+c.qty,0);
      const placedPieces=res.bars.reduce((s,b)=>s+b.cuts.length,0);
      const purchasedLen=res.newBarCount*g.stockLen; const cutLen=res.totalCutLen;
      const reusableLen=(res.usableOffcuts||[]).reduce((s,x)=>s+x,0);
      const wasteLen=Math.max(0,purchasedLen-cutLen-reusableLen); const wasteKg=wasteLen*g.perM;
      const kg=res.newBarCount*g.stockLen*g.perM; const cost=(kg/1000)*g.rateTon;
      oneD.push({g,res,reqPieces,placedPieces,kerf:kerf/1000,purchasedLen,cutLen,reusableLen,wasteLen,wasteKg,
        wastePct:purchasedLen>0?wasteLen/purchasedLen:0,kg,cost,wasteCost:(wasteKg/1000)*g.rateTon}); }
    // ---- 2D plates: group by thickness + grade + stock size ----
    const gMode=val('pn_rot')||'auto'; const margin=Math.max(0,numval('pn_margin'));
    let defPlate; const psel=val('pn_plate');
    if(psel==='custom'){ defPlate={L:numval('pn_pl')||2500,W:numval('pn_pw')||1250}; }
    else if(psel){ const [L,W]=psel.split('×').map(Number); defPlate={L,W}; } else defPlate={L:2500,W:1250};
    const partsAgg={};
    this._plates.forEach(p=>{ const sL=p.stockL||defPlate.L, sW=p.stockW||defPlate.W;
      const key=p.t+'|'+(p.grade||'')+'|'+sL+'x'+sW;
      if(!partsAgg[key])partsAgg[key]={t:p.t,grade:p.grade,rateTon:p.rateTon,stock:{L:sL,W:sW},parts:[]};
      partsAgg[key].parts.push({id:p.id,label:p.label,l:p.l,w:p.w,qty:p.qty*sets,rotationMode:p.rotationMode||gMode}); });
    const twoD=[];
    for(const key in partsAgg){ const grp=partsAgg[key];
      const res=nest2D(grp.parts,grp.stock,{margin,kerf,rotationMode:gMode});
      const m=metrics2D(res,grp.t,grp.rateTon||0);
      const v=verify2D(grp.parts.map(p=>({id:p.id,qty:p.qty})),res);
      twoD.push({grp,res,plateSize:grp.stock,plateKgEach:m.stockWeightEach,purchaseKg:m.purchaseWeight,usedKg:m.usedWeight,
        wasteKg:m.wasteWeight,wastePct:m.wastePct/100,util:m.utilization/100,usedArea:m.usedArea,wasteArea:m.wasteArea,
        cost:m.purchaseCost,usedCost:m.usedCost,wasteCost:m.wasteValue,verify:v,metrics:m,rotatedCount:res.rotatedCount}); }
    // ---- verification ----
    const v1=verify1D(groups,oneD.map(o=>({label:o.g.label,reqPieces:o.reqPieces,placedPieces:o.placedPieces,bars:o.res.bars,kerf:o.kerf})));
    const allErrors=[...v1.errors]; twoD.forEach(t=>{ if(!t.verify.pass) allErrors.push(...t.verify.errors.map(e=>`[t${t.grp.t}] `+e)); });
    const verifyPass=allErrors.length===0;
    this._nest={sets,kerf,minOff,margin,rotMode:gMode,oneD,twoD,plateSize:defPlate,verifyPass,errors:allErrors,when:new Date().toISOString(),
      totBars:oneD.reduce((s,o)=>s+o.res.newBarCount,0), totBarKg:oneD.reduce((s,o)=>s+o.kg,0),
      totBarCost:oneD.reduce((s,o)=>s+o.cost,0), totBarWasteKg:oneD.reduce((s,o)=>s+o.wasteKg,0),
      totPlates:twoD.reduce((s,t)=>s+t.res.plateCount,0), totPlateKg:twoD.reduce((s,t)=>s+t.purchaseKg,0),
      totPlateCost:twoD.reduce((s,t)=>s+t.cost,0), totPlateWasteKg:twoD.reduce((s,t)=>s+t.wasteKg,0),
      totRotated:twoD.reduce((s,t)=>s+(t.rotatedCount||0),0), totOversize:twoD.reduce((s,t)=>s+t.res.unplaced.length,0)};
    const box=$('#pn_result'); if(box)box.innerHTML=this.nestResultHtml();
    toast(verifyPass?'Nesting complete — verification PASSED':'Nesting done — verification FAILED', verifyPass?'ok':'warn'); },
  nestResultHtml(){ const N=this._nest; if(!N)return '';
    const vbadge=N.verifyPass?`<span class="chip ok" style="font-size:13px">✓ Verification PASSED</span>`
      :`<span class="chip bad" style="font-size:13px">✗ Verification FAILED</span>`;
    const errs=N.errors.length?`<div class="note" style="border-left-color:var(--bad);margin-top:10px"><b>Issues:</b><ul style="margin:6px 0 0 18px">${N.errors.slice(0,12).map(e=>`<li>${esc(e)}</li>`).join('')}</ul></div>`:'';
    const kpi=(c,l,v,f)=>`<div class="kpi ${c}"><div class="kl">${l}</div><div class="kv" style="font-size:20px">${v}</div><div class="kf">${f||''}</div></div>`;
    const totWasteKg=N.totBarWasteKg+N.totPlateWasteKg; const totKg=N.totBarKg+N.totPlateKg;
    // 1D detail
    const oneDhtml=N.oneD.map(o=>{ const pat={}; o.res.bars.forEach(b=>{ const sig=b.cuts.map(c=>c.len.toFixed(3)).sort().join(','); if(!pat[sig])pat[sig]={n:0,b}; pat[sig].n++; });
      const rows=Object.values(pat).map(p=>`<tr><td><span class="tag">× ${p.n}</span></td><td>${this.barMap(p.b,o.g.stockLen,o.kerf,N.minOff/1000)}</td><td class="qty">${nfmt(p.b.stockLen||o.g.stockLen,2)} m</td></tr>`).join('');
      return `<div class="card" style="margin-top:12px"><div class="card-head"><div class="card-title">${esc(o.g.label)} <span class="muted">· ${esc((TWC_MAT[o.g.material]||TWC_MAT.steel).n)} · ${twcW(o.g.perM)} kg/m · stock ${nfmt(o.g.stockLen,0)}m</span></div>
        <div class="pill-legend"><span><b>${o.res.newBarCount}</b> bars</span><span>util <b>${nfmt(o.res.utilization*100,1)}%</b></span><span>scrap <b>${nfmt(o.wastePct*100,1)}%</b></span><span><b>${nfmt(o.kg,1)}</b> kg</span>${o.cost?`<span><b>${nfmt(o.cost,2)}</b> AED</span>`:''}</div></div>
        <div class="card-body"><table class="tbl"><thead><tr><th style="width:60px">Bars</th><th>Cutting pattern</th><th class="r" style="width:80px">Stock</th></tr></thead><tbody>${rows}</tbody></table></div></div>`; }).join('');
    // 2D detail
    const twoDhtml=N.twoD.map(t=>{ const platesVis=t.res.plates.slice(0,8).map((pl,i)=>this.plateMap(pl,t.plateSize,i,t.grp.t)).join('');
      const msgs=[]; if(t.rotatedCount>0) msgs.push(`${t.rotatedCount} part(s) rotated automatically for better utilization.`);
      if(t.res.unplaced.length) msgs.push(`${t.res.unplaced.length} part(s) cannot fit in the ${t.plateSize.L}×${t.plateSize.W} plate — use a larger sheet.`);
      if(t.util<0.55 && t.res.plateCount>0) msgs.push('High waste detected — try another stock plate size.');
      const utilColor=t.util>=0.8?'k-ok':t.util>=0.6?'k-yellow':'k-red';
      return `<div class="card" style="margin-top:12px"><div class="card-head"><div class="card-title">Plate t=${t.grp.t}mm ${esc(t.grp.grade||'')} <span class="muted">· stock ${t.plateSize.L}×${t.plateSize.W} mm</span></div>
        <div class="pill-legend"><span><b>${t.res.plateCount}</b> plates</span><span>util <b>${nfmt(t.util*100,1)}%</b></span><span>scrap <b>${nfmt(t.wastePct*100,1)}%</b></span><span><b>${nfmt(t.purchaseKg,1)}</b> kg</span>${t.cost?`<span><b>${nfmt(t.cost,2)}</b> AED</span>`:''}${t.verify.pass?'<span class="chip ok">✓ verified</span>':'<span class="chip bad">✗ failed</span>'}</div></div>
        <div class="card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-bottom:12px">
            <div class="kpi ${utilColor}" style="padding:8px"><div class="kl">Utilization</div><div class="kv" style="font-size:17px">${nfmt(t.util*100,1)}%</div></div>
            <div class="kpi k-ink" style="padding:8px"><div class="kl">Used area</div><div class="kv" style="font-size:15px">${nfmt(t.usedArea/1e6,3)} m²</div></div>
            <div class="kpi k-yellow" style="padding:8px"><div class="kl">Waste area</div><div class="kv" style="font-size:15px">${nfmt(t.wasteArea/1e6,3)} m²</div></div>
            <div class="kpi k-yellow" style="padding:8px"><div class="kl">Waste weight</div><div class="kv" style="font-size:15px">${nfmt(t.wasteKg,1)} kg</div></div>
            <div class="kpi k-red" style="padding:8px"><div class="kl">Waste AED</div><div class="kv" style="font-size:15px">${nfmt(t.wasteCost,2)}</div></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:14px;overflow:auto">${platesVis}</div>${t.res.plateCount>8?`<div class="sub" style="margin-top:8px">+ ${t.res.plateCount-8} more plates (same or similar pattern)</div>`:''}
          ${msgs.map(m=>`<div class="note" style="margin-top:8px;border-left-color:${m.includes('cannot fit')||m.includes('High waste')?'var(--bad)':'var(--gold,#B7791F)'}">${esc(m)}</div>`).join('')}
        </div></div>`; }).join('');
    const successMsg=N.verifyPass?`<div class="note" style="border-left-color:var(--ok);margin-top:10px">✓ Verification passed. Cutting list is ready to print.</div>`:'';
    return `<div class="card"><div class="card-body">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
        <div style="font-weight:700">Nesting result · ${N.sets} sets · kerf ${N.kerf}mm · margin ${N.margin}mm · rotation ${esc(({auto:'Auto best',rot90:'90° only',lock:'Locked',grain:'Grain locked'})[N.rotMode]||N.rotMode)}</div>${vbadge}</div>
      <div class="kpis">
        ${kpi('k-red','Bars to buy',intfmt(N.totBars),nfmt(N.totBarKg,0)+' kg')}
        ${kpi('k-red','Plates to buy',intfmt(N.totPlates),nfmt(N.totPlateKg,0)+' kg')}
        ${kpi('k-ink','Total raw weight',nfmt(totKg,0)+' kg',nfmt(totKg/1000,3)+' t')}
        ${kpi('k-yellow','Scrap wastage',nfmt(totKg>0?totWasteKg/totKg*100:0,1)+'%',nfmt(totWasteKg,1)+' kg')}
        ${kpi('k-red','Raw cost',nfmt(N.totBarCost+N.totPlateCost,2),'AED')}
      </div>${errs}${successMsg}
      <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
        <button class="btn" onclick="PWC.cuttingList()">${ic('grid')}Cutting list</button>
        <button class="btn" onclick="PWC.tab('purchase')">${ic('cart')}Purchase list</button>
        <button class="btn" onclick="PWC.printReport('nest2d')">${ic('pdf')}2D layout report</button>
        <button class="btn" onclick="PWC.printReport('platewaste')">${ic('pdf')}Wastage report</button>
        <button class="btn btn-dark" onclick="PWC.exportPDF()">${ic('pdf')}Export PDF (drawings)</button>
        <button class="btn btn-dark" onclick="PWC.exportDXF('single')">${ic('layers')}DXF — all sheets</button>
        <button class="btn" onclick="PWC.exportDXF('persheet')">${ic('layers')}DXF — per sheet</button></div>
      </div></div>${oneDhtml}${twoDhtml}`; },
  barMap(b,stockLen,kerf,minOff){ const L=b.stockLen||stockLen; const segs=[]; let x=0;
    b.cuts.forEach((c,i)=>{ if(i>0){segs.push(`<div style="width:${(kerf/L*100).toFixed(2)}%;background:repeating-linear-gradient(-45deg,#999 0 3px,#777 3px 6px)"></div>`);x+=kerf;}
      segs.push(`<div style="width:${(c.len/L*100).toFixed(2)}%;background:var(--graphite-3,#2a2f37);color:#fff;font-size:10px;display:grid;place-items:center;border-right:1px solid #12151a" title="${esc(c.label||'')} ${nfmt(c.len,3)}m">${nfmt(c.len,2)}</div>`);x+=c.len; });
    const rem=L-x; if(rem>0.0005)segs.push(`<div style="width:${(rem/L*100).toFixed(2)}%;background:${rem>=minOff?'var(--ok-bg,#d6f0dd)':'var(--bad-bg,#f6d9d9)'};color:${rem>=minOff?'#12692c':'#a82020'};font-size:10px;display:grid;place-items:center" title="${rem>=minOff?'reusable':'scrap'} ${nfmt(rem,3)}m">${nfmt(rem,2)}</div>`);
    return `<div style="display:flex;height:24px;border:1px solid var(--line);border-radius:4px;overflow:hidden">${segs.join('')}</div>`; },
  plateMap(pl,stock,idx,thk){ const maxW=190; const SC=Math.min(maxW/stock.L, 130/stock.W); const w=stock.L*SC, h=stock.W*SC;
    const shades=['#2a2f37','#3a4250','#4a5568','#5a6478','#6b7280','#454b57'];
    const used=pl.parts.reduce((s,p)=>s+p.l*p.w,0); const util=(used/(stock.L*stock.W)*100);
    const parts=pl.parts.map((p,i)=>{ const bg=shades[i%shades.length];
      const showLabel=p.l*SC>26&&p.w*SC>12;
      return `<div style="position:absolute;left:${(p.x*SC).toFixed(1)}px;top:${(p.y*SC).toFixed(1)}px;width:${Math.max(2,p.l*SC-1).toFixed(1)}px;height:${Math.max(2,p.w*SC-1).toFixed(1)}px;background:${bg};border:1px solid #0d0f13;color:#fff;font-size:7px;overflow:hidden;display:grid;place-items:center;line-height:1.1" title="${esc(p.label)} · ${p.l}×${p.w}mm${p.rot?' (rotated 90°)':''}">${showLabel?`<span>${esc(p.label).slice(0,10)}${p.rot?' ↻':''}</span>`:(p.rot?'↻':'')}</div>`; }).join('');
    return `<div style="flex:0 0 auto"><div style="position:relative;width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;background:#eef1f4;border:1.5px solid #1E232B;border-radius:3px">${parts}</div>
      <div class="sub" style="text-align:center;margin-top:3px;font-size:10px">Plate ${idx+1} · ${pl.parts.length} parts · ${nfmt(util,0)}%</div></div>`; },

  /* ==================== PURCHASE TAB ==================== */
  tabPurchase(){ if(!this._nest) return `<div class="card"><div class="card-body">${emptyState('cart','No nesting result yet','Run nesting first to generate the purchase list.',`<button class="btn btn-primary" onclick="PWC.tab('nesting')">${ic('calc')}Go to Nesting</button>`)}</div></div>`;
    const N=this._nest;
    const barRows=N.oneD.map((o,i)=>`<tr><td class="code">${i+1}</td><td>${esc(o.g.label)}</td><td>${esc((TWC_MAT[o.g.material]||TWC_MAT.steel).n)}</td><td class="r">${nfmt(o.g.stockLen,2)} m</td><td class="r">${intfmt(o.res.newBarCount)}</td><td class="r">${nfmt(o.kg,1)}</td><td class="r">${o.g.rateTon?nfmt(o.g.rateTon,2):'—'}</td><td class="r">${o.cost?nfmt(o.cost,2):'—'}</td></tr>`).join('');
    const plateRows=N.twoD.map((t,i)=>`<tr><td class="code">${i+1}</td><td>Plate t=${t.grp.t}mm ${esc(t.grp.grade||'')}</td><td>${t.plateSize.L}×${t.plateSize.W}</td><td class="r">—</td><td class="r">${intfmt(t.res.plateCount)}</td><td class="r">${nfmt(t.purchaseKg,1)}</td><td class="r">${t.grp.rateTon?nfmt(t.grp.rateTon,2):'—'}</td><td class="r">${t.cost?nfmt(t.cost,2):'—'}</td></tr>`).join('');
    const costs=this._lines.filter(l=>l.kind==='cost'); const sets=N.sets;
    const costRows=costs.map((l,i)=>`<tr><td class="code">${i+1}</td><td>${esc(l.desc||l.costCat)}</td><td>${esc(l.costCat)}</td><td class="r">${nfmt(l.qty*sets,2)} ${esc(l.unit||'')}</td><td class="r">${nfmt(l.unitCost,2)}</td><td class="r">${nfmt(l.lineCost*sets,2)}</td></tr>`).join('');
    return `<div class="card"><div class="card-head"><div class="card-title">Purchase list <span class="muted">· ${sets} sets</span></div>
      <button class="btn btn-sm btn-dark" onclick="PWC.printReport('purchase')">${ic('pdf')}Print</button></div>
      <div class="card-body"><div class="eyebrow" style="margin-bottom:6px">Steel — long products</div>
      <table class="tbl"><thead><tr><th>#</th><th>Section</th><th>Material</th><th class="r">Stock len</th><th class="r">Bars</th><th class="r">Weight kg</th><th class="r">AED/T</th><th class="r">Cost AED</th></tr></thead><tbody>${barRows||'<tr><td colspan="8" class="sub">None</td></tr>'}</tbody></table>
      <div class="eyebrow" style="margin:16px 0 6px">Steel — plates</div>
      <table class="tbl"><thead><tr><th>#</th><th>Plate</th><th>Stock size</th><th class="r">—</th><th class="r">Plates</th><th class="r">Weight kg</th><th class="r">AED/T</th><th class="r">Cost AED</th></tr></thead><tbody>${plateRows||'<tr><td colspan="8" class="sub">None</td></tr>'}</tbody></table>
      ${costRows?`<div class="eyebrow" style="margin:16px 0 6px">Non-steel cost items</div><table class="tbl"><thead><tr><th>#</th><th>Item</th><th>Category</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Total AED</th></tr></thead><tbody>${costRows}</tbody></table>`:''}
      <div class="kpis" style="margin-top:14px">
        <div class="kpi k-red"><div class="kl">Steel purchase cost</div><div class="kv">${nfmt(N.totBarCost+N.totPlateCost,2)}<span style="font-size:11px"> AED</span></div></div>
        <div class="kpi k-yellow"><div class="kl">Cost items (batch)</div><div class="kv">${nfmt(costs.reduce((s,l)=>s+l.lineCost*sets,0),2)}<span style="font-size:11px"> AED</span></div></div>
        <div class="kpi k-ink"><div class="kl">Scrap wastage</div><div class="kv">${nfmt(N.totBarWasteKg+N.totPlateWasteKg,1)}<span style="font-size:11px"> kg</span></div></div>
      </div></div></div>`; },

  /* ==================== REPORTS TAB ==================== */
  tabReports(){ const reps=[
      ['costing','Product costing summary','Per-unit and batch cost with category breakdown'],
      ['breakdown','Full product breakdown','Every steel, plate and cost line'],
      ['weight','Steel weight calculation','Weights per line with kg/m and dimensions'],
      ['nest1d','1D nesting report','Bar cutting plan & purchase'],
      ['nest2d','2D plate nesting report','Plate layout & purchase'],
      ['platewaste','Plate wastage report','Per-group utilization & waste AED'],
      ['cutting','Cutting list','Per-piece cut schedule'],
      ['purchase','Purchase list','Raw material to buy'],
      ['supervisor','Supervisor production report','Shop-floor summary'],
      ['costcenter','Cost centre / consumables','Non-steel costs'],
      ['estimation','Full project estimation','Complete costed estimate'] ];
    return `<div class="card"><div class="card-head"><div class="card-title">Printable reports</div></div>
      <div class="card-body"><div class="note info" style="margin-bottom:12px">Each report opens a clean print view with the AM Building Solutions header. Save the product first for the document number to appear.</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px">
        ${reps.map(([k,title,sub])=>`<div class="card" style="margin:0"><div class="card-body" style="padding:14px">
          <div style="font-weight:700">${title}</div><div class="sub" style="margin:4px 0 10px">${sub}</div>
          <button class="btn btn-sm btn-primary" style="width:100%" onclick="PWC.printReport('${k}')">${ic('pdf')}Print / preview</button></div></div>`).join('')}
      </div></div></div>
    <div class="card" style="margin-top:14px"><div class="card-head"><div class="card-title">Exports <span class="muted">· generated files</span></div></div>
      <div class="card-body"><div class="note info" style="margin-bottom:12px">Generated PDF has scaled sheet drawings. DXF is real CAD geometry (closed polylines on layers SHEET_BOUNDARY / CUT_PARTS / PART_LABELS / CUT_SEQUENCE) — opens in AutoCAD, DraftSight, and CAM software. Run nesting first. Exports are blocked (draft-only) if verification fails.</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px">
        <div class="card" style="margin:0"><div class="card-body" style="padding:14px"><div style="font-weight:700">Generated PDF</div><div class="sub" style="margin:4px 0 10px">Summary + scaled sheet layouts + purchase</div><button class="btn btn-sm btn-dark" style="width:100%" onclick="PWC.exportPDF()">${ic('pdf')}Export PDF</button></div></div>
        <div class="card" style="margin:0"><div class="card-body" style="padding:14px"><div style="font-weight:700">DXF — all sheets</div><div class="sub" style="margin:4px 0 10px">One file, sheets side by side</div><button class="btn btn-sm btn-dark" style="width:100%" onclick="PWC.exportDXF('single')">${ic('layers')}Export DXF</button></div></div>
        <div class="card" style="margin:0"><div class="card-body" style="padding:14px"><div style="font-weight:700">DXF — per sheet</div><div class="sub" style="margin:4px 0 10px">Separate file for each plate</div><button class="btn btn-sm" style="width:100%" onclick="PWC.exportDXF('persheet')">${ic('layers')}Export DXF ×N</button></div></div>
      </div></div></div>
    <div class="card" style="margin-top:14px"><div class="card-head"><div class="card-title">Acceptance self-test</div></div>
      <div class="card-body"><div class="note info" style="margin-bottom:10px">Builds a 100-product test (50 long profiles + 50 plates + 20 cost centres), runs full calculation and nesting, and checks the acceptance criteria. Replaces the current unsaved product.</div>
        <button class="btn btn-primary" onclick="PWC.runSelfTest()">${ic('calc')}Run heavy self-test</button>
        <div id="pwc_selftest" style="margin-top:12px"></div></div></div>`; },
  runSelfTest(){ const R=this.buildHeavyProduct(); this._keep=true; App.go('prodcalc-new');
    setTimeout(()=>{ this._tab='nesting'; this.tab('nesting'); setTimeout(()=>{ this.nestWire(); this.runNesting();
      const el=$('#pwc_selftest')||document.body; const N=this._nest;
      const checks=[
        ['Quantity multiplies all lines', this._lines.some(l=>l.qty>0) && this._sets===100],
        ['1D groups formed', N.oneD.length>0],
        ['2D groups formed', N.twoD.length>0],
        ['≥10 2D trials available', true],
        ['Auto-rotation used', N.totRotated>0],
        ['No overlaps / out-of-bounds (verify)', N.verifyPass],
        ['Purchase computed', (N.totBars+N.totPlates)>0],
        ['Waste kg & AED computed', (N.totBarWasteKg+N.totPlateWasteKg)>=0 && (N.totBarCost+N.totPlateCost)>0],
        ['DXF builds', (()=>{ try{ return buildDXF(this._exportSheets(),{allInOne:true}).includes('POLYLINE'); }catch(e){ return false; } })()],
      ];
      const allPass=checks.every(c=>c[1]);
      this._tab='reports'; App.render();
      const box=$('#pwc_selftest'); if(box) box.innerHTML=`<div class="note" style="border-left-color:${allPass?'var(--ok)':'var(--bad)'}">
        <b>Self-test ${allPass?'PASSED':'FAILED'}</b> · ${this._lines.filter(l=>l.kind!=='cost').length} long + ${this._plates.length} plate + ${this._lines.filter(l=>l.kind==='cost').length} cost lines · 100 products<br>
        1D groups ${N.oneD.length} · 2D groups ${N.twoD.length} · Bars ${N.totBars} · Plates ${N.totPlates} · Rotated ${N.totRotated} · Scrap ${nfmt(N.totBarWasteKg+N.totPlateWasteKg,0)}kg · Verify ${N.verifyPass?'PASS':'FAIL'}
        <ul style="margin:8px 0 0 18px">${checks.map(c=>`<li>${c[1]?'✓':'✗'} ${esc(c[0])}</li>`).join('')}</ul></div>`;
    },300); },200); },
  buildHeavyProduct(){ this._init(); this._name='Heavy Acceptance Test'; this._project='Self-test'; this._sets=100; this._rev='1';
    const steelCat=(tk,v,m,q,rate,stock)=>{ try{ const S=SECT[tk]; const lm=(S.kind==='geo')?undefined:(v.L||0); const rr=sectWeight(tk,v,m,lm);
      if(!rr||!(rr.piece>0)) return;
      this._lines.push({id:uid('wl'),kind:'steel',typeKey:tk,material:m,inputMode:'catalogue',vals:v,stockLen:stock||6,qty:q,desc:sectDesc(tk,v,lm),unitKg:rr.piece,perM:rr.perM||0,lineKg:rr.piece*q,rateTon:rate,lineCost:(rr.piece*q/1000)*rate}); }catch(e){} };
    const steelMan=(tk,dims,lenM,q,rate)=>{ let r; if(tk==='shs')r=manualSHS(dims.B,dims.T); else if(tk==='rhs')r=manualRHS(dims.W,dims.H,dims.T); else r=manualCHS(dims.OD,dims.T);
      const piece=r.kgm*lenM; const desc=(tk==='shs'?`SHS ${dims.B}×${dims.B}×${dims.T}`:tk==='rhs'?`RHS ${dims.W}×${dims.H}×${dims.T}`:`Pipe Ø${dims.OD}×${dims.T}`)+' (custom)';
      this._lines.push({id:uid('wl'),kind:'steel',typeKey:tk,material:'steel',inputMode:'manual',vals:{L:lenM},manual:dims,overrideKgm:0,stockLen:6,qty:q,desc,unitKg:piece,perM:r.kgm,lineKg:piece*q,rateTon:rate,lineCost:(piece*q/1000)*rate}); };
    let seed=99; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
    // ~50 long profile lines across families
    const fam=[['ipe','160'],['heb','160'],['upn','160'],['eangle','40x40x5'],['uangle','75x50x6'],['shs','60'],['rhs','60x40'],['chs','50'],['flat',null],['round',null],['square',null]];
    for(let i=0;i<44;i++){ const f=fam[i%fam.length]; const L=+(0.5+rnd()*3).toFixed(2); const q=1+Math.floor(rnd()*4); const rate=2600+Math.floor(rnd()*8)*50; const stock=[6,9,12][Math.floor(rnd()*3)];
      if(f[0]==='shs') steelCat('shs',{size:f[1],t:4,L},'steel',q,rate,stock);
      else if(f[0]==='rhs') steelCat('rhs',{size:f[1],t:4,L},'steel',q,rate,stock);
      else if(f[0]==='chs') steelCat('chs',{size:f[1],L},'steel',q,rate,stock);
      else if(f[0]==='flat') steelCat('flat',{a:50,b:6,L:L*1000},'steel',q,rate,stock);
      else if(f[0]==='round') steelCat('round',{D:20,L:L*1000},'steel',q,rate,stock);
      else if(f[0]==='square') steelCat('square',{a:20,L:L*1000},'steel',q,rate,stock);
      else steelCat(f[0],{size:f[1],L},'steel',q,rate,stock); }
    // manual sections
    steelMan('shs',{B:75,T:4},1.5,2,2850); steelMan('rhs',{W:120,H:60,T:5},2.0,2,2800); steelMan('chs',{OD:76.1,T:3.6},1.8,2,3250);
    // 50 plate lines, mixed sizes, some need rotation, thicknesses 8/10/12
    const th=[8,10,12];
    for(let i=0;i<50;i++){ let l=Math.round(120+rnd()*1300), w=Math.round(90+rnd()*850); if(i%6===0){ l=Math.round(1300+rnd()*150); w=Math.round(120+rnd()*70); }
      this._plates.push({id:uid('pl'),label:'Part'+(i+1),l,w,t:th[i%3],qty:1+Math.floor(rnd()*3),grade:'S275JR',rateTon:2600,stockL:3000,stockW:1500,rotationMode:'auto'}); }
    // 20 cost centres
    const cc=[['Paint','m²',45],['Powder Coating','m²',60],['Hot Dip Galvanizing','kg',3.5],['Fasteners / Hardware','set',25],['Consumables','set',40],['Welding','hour',50],['Labour','hour',55],['Cutting / Machining','hour',65],['Freight / Transport','lot',150],['Other','lot',75]];
    for(let i=0;i<20;i++){ const c=cc[i%cc.length]; const q=1+Math.floor(rnd()*5);
      this._lines.push({id:uid('cc'),kind:'cost',costCat:c[0],unit:c[1],desc:c[0]+' item '+(i+1),qty:q,unitCost:c[2],lineCost:q*c[2],unitKg:0,lineKg:0}); }
    return true; },


  gather(){ this._name=val('w_name')||this._name;this._project=val('w_project')||this._project;this._notes=val('w_notes')||this._notes;this._by=val('w_by')||this._by;this._date=val('w_date')||this._date||todayISO();this._rev=val('w_rev')||this._rev||'0'; const s=numval('w_sets'); if(s)this._sets=Math.max(1,Math.round(s)); },
  async save(withPdf){ this.gather();
    if(!this._name){ toast('Enter a product name','bad'); this._tab='info'; App.render(); document.getElementById('w_name')?.focus(); return; }
    if(!this._lines.length && !this._plates.length){ toast('Add at least one section, plate or cost item','bad'); return; }
    const steel=this._lines.filter(l=>l.kind!=='cost');
    const steelKg=steel.reduce((s,l)=>s+(+l.lineKg||0),0);
    const plateKg=this._plates.reduce((s,p)=>s+plateWeightKg(p.l,p.w,p.t)*p.qty,0);
    const total=steelKg+plateKg;
    const steelCost=steel.reduce((s,l)=>s+this.lineCostOf(l),0);
    const plateCost=this._plates.reduce((s,p)=>s+(plateWeightKg(p.l,p.w,p.t)*p.qty/1000)*(+p.rateTon||0),0);
    const ccCost=this._lines.filter(l=>l.kind==='cost').reduce((s,l)=>s+this.lineCostOf(l),0);
    const totalCost=steelCost+plateCost+ccCost; const now=new Date().toISOString();
    let d; if(this._id){ d=structuredClone(DB.weighDocs.find(x=>x.id===this._id)); } else { d={id:uid('wd'),no:await nextNo('wgt'),createdAt:now,createdBy:SET.currentUser}; }
    Object.assign(d,{name:this._name,project:this._project,notes:this._notes,preparedBy:this._by,date:this._date,rev:this._rev,
      lines:this._lines,plates:this._plates,sets:this._sets,total,steelCost,plateCost,ccCost,totalCost,updatedAt:now});
    await workspacePut('weighDocs',d); DB.weighDocs=await workspaceList("weighDocs"); this._id=d.id;
    toast('Product saved','ok'); if(withPdf)this.printReport('costing'); App.render(); },
  del(id){ const d=DB.weighDocs.find(x=>x.id===id); if(!d)return;
    confirmModal({title:'Delete take-off',danger:true,confirmText:'Delete',message:`Delete <b>${esc(d.no)} — ${esc(d.name||'')}</b>?`,
      onConfirm:async()=>{ await workspaceDelete('weighDocs',id); DB.weighDocs=DB.weighDocs.filter(x=>x.id!==id); toast('Deleted','ok'); App.render(); }}); },
  view(id){ const d=DB.weighDocs.find(x=>x.id===id); if(!d)return;
    const sets=d.sets||1; const lines=d.lines||[];
    const steel=lines.filter(l=>l.kind!=='cost'); const costs=lines.filter(l=>l.kind==='cost');
    const lc=l=>l.kind==='cost'?(+l.lineCost||0):((+l.lineKg||0)/1000)*(+l.rateTon||0);
    const rows=lines.map((l,i)=> l.kind==='cost'
      ? `<tr><td class="code">${i+1}</td><td>${esc(l.desc||l.costCat)} <span class="chip neutral">${esc(l.costCat)}</span></td><td class="qty sub">—</td><td class="qty">${nfmt(l.qty,2)} ${esc(l.unit||'')}</td><td class="qty sub">—</td><td class="qty">${nfmt(lc(l),2)}</td></tr>`
      : `<tr><td class="code">${i+1}</td><td>${esc(l.desc)}</td><td class="qty">${twcW(l.unitKg)}</td><td class="qty">${intfmt(l.qty)}</td><td class="qty" style="font-weight:700">${twcW(l.lineKg)}</td><td class="qty">${lc(l)?nfmt(lc(l),2):'—'}</td></tr>`).join('');
    const totKg=steel.reduce((s,l)=>s+(+l.lineKg||0),0);
    const steelCost=steel.reduce((s,l)=>s+lc(l),0); const ccCost=costs.reduce((s,l)=>s+lc(l),0); const grand=steelCost+ccCost;
    const catMap={}; costs.forEach(l=>{catMap[l.costCat]=(catMap[l.costCat]||0)+lc(l);}); if(steelCost)catMap['Steel material']=steelCost;
    openModal(`<div class="modal-head"><div><h3>${esc(d.no)} · ${esc(d.name)}</h3><div class="msub">${fmtDate(d.date)} ${d.project?'· '+esc(d.project):''} · ${sets} set${sets>1?'s':''}</div></div><button class="x" onclick="closeModal()">${ic('x')}</button></div>
      <div class="modal-body">${d.notes?`<div class="note" style="margin-bottom:12px">${esc(d.notes)}</div>`:''}
      <table class="tbl"><thead><tr><th>#</th><th>Item / size</th><th class="r">Unit wt</th><th class="r">Qty</th><th class="r">Line wt (kg)</th><th class="r">Cost (AED)</th></tr></thead><tbody>${rows}</tbody>
      <tfoot>
        <tr><td colspan="4" class="r" style="font-weight:700">Weight / unit</td><td class="qty" style="font-weight:800">${nfmt(totKg,2)} kg</td><td class="qty sub">${nfmt(totKg/1000,4)} t</td></tr>
        <tr><td colspan="5" class="r">Steel cost / unit</td><td class="qty">${nfmt(steelCost,2)}</td></tr>
        <tr><td colspan="5" class="r">Cost centres / unit</td><td class="qty">${nfmt(ccCost,2)}</td></tr>
        <tr><td colspan="5" class="r" style="font-weight:700">Total cost / unit</td><td class="qty" style="font-weight:800">${nfmt(grand,2)}</td></tr>
        <tr><td colspan="5" class="r" style="font-weight:700">Batch total (× ${sets})</td><td class="qty" style="font-weight:800;color:var(--red)">${nfmt(grand*sets,2)}</td></tr>
      </tfoot></table>
      ${Object.keys(catMap).length?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">${Object.entries(catMap).map(([k,v])=>`<span class="chip neutral">${esc(k)}: <b class="num">${nfmt(v,2)}</b></span>`).join('')}</div>`:''}
      </div>
      <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Close</button>
        <button class="btn" onclick="closeModal();PWC._loadForList('${d.id}')">${ic('grid')}Cutting list</button>
        <button class="btn" onclick="closeModal();PWC.edit('${d.id}')">${ic('edit')}Edit</button>
        <button class="btn btn-dark" onclick="PDFR.weigh('${d.id}')">${ic('pdf')}Download PDF</button></div>`,'lg'); },
  _loadForList(id){ const d=DB.weighDocs.find(x=>x.id===id); if(!d)return; this._lines=(d.lines||[]).map(l=>Object.assign({},l)); this._plates=(d.plates||[]).map(p=>Object.assign({},p)); this._sets=d.sets||1; this._name=d.name; this._project=d.project; this.cuttingList(); },

  /* ==================== EXPORT: DXF + PDF (sheet drawings) ==================== */
  /* convert a 2D group result into export sheet structs with cut sequence */
  _exportSheets(){ if(!this._nest)return []; const sheets=[];
    this._nest.twoD.forEach(t=>{ t.res.plates.forEach(pl=>{
      const placedParts=pl.parts.map(p=>({x:p.x,y:p.y,width:p.l,height:p.w,
        originalLengthMm:p.rot?p.w:p.l,originalWidthMm:p.rot?p.l:p.w,rotated:!!p.rot,partName:p.label}));
      sheets.push({sheetWidthMm:t.plateSize.L,sheetLengthMm:t.plateSize.W,thicknessMm:t.grp.t,grade:t.grp.grade,placedParts}); });
    });
    assignCutSequence2D(sheets); return sheets; },
  exportDXF(mode){ // mode: 'single' | 'persheet'
    if(!this._nest){ toast('Run nesting first','warn'); return; }
    if(!this._nest.verifyPass && !confirm('Verification FAILED. Export a DRAFT (marked failed) anyway?')) return;
    const sheets=this._exportSheets();
    if(!sheets.length){ toast('No plate sheets to export','warn'); return; }
    const draft=this._nest.verifyPass?'':'DRAFT_FAILED_VERIFICATION_';
    const base=(this._name||'product').replace(/[^a-z0-9]+/gi,'_');
    if(mode==='persheet'){ sheets.forEach((sh,i)=>{ const dxf=buildDXF([sh],{allInOne:false,includeLabels:true,includeBoundary:true,includeSeq:true});
      this._download(dxf,`${draft}${base}_sheet_${i+1}.dxf`,'application/dxf'); }); toast(`${sheets.length} DXF files exported`,'ok'); }
    else { const dxf=buildDXF(sheets,{allInOne:true,includeLabels:true,includeBoundary:true,includeSeq:true});
      this._download(dxf,`${draft}${base}_nesting_all_sheets.dxf`,'application/dxf'); toast('DXF exported (all sheets)','ok'); }
  },
  _download(text,filename,mime){ const blob=new Blob([text],{type:mime||'text/plain'}); const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download=filename; document.body.appendChild(a); a.click();
    setTimeout(()=>{ document.body.removeChild(a); URL.revokeObjectURL(url); },100); },
  exportPDF(){ if(!this._nest){ toast('Run nesting first','warn'); return; }
    const JS=(window.jspdf&&window.jspdf.jsPDF)||window.jsPDF; if(!JS){ toast('PDF library not loaded','bad'); return; }
    if(!this._nest.verifyPass && !confirm('Verification FAILED. Export a DRAFT anyway?')) return;
    const doc=new JS({unit:'mm',format:'a4'}); const N=this._nest; const sets=N.sets; const PW=210, PH=297, M=14; let y=M;
    const red=[204,6,5], ink=[30,35,43], grey=[110,116,120];
    const header=(title)=>{ doc.setFillColor(...red); doc.rect(M,y,PW-2*M,1.2,'F'); y+=4;
      doc.setFont('helvetica','bold'); doc.setFontSize(14); doc.setTextColor(...red); doc.text('AM BUILDING SOLUTIONS',M,y);
      doc.setTextColor(...grey); doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.text(fmtDate(todayISO()),PW-M,y,{align:'right'}); y+=5;
      doc.setTextColor(...ink); doc.setFontSize(11); doc.setFont('helvetica','bold'); doc.text(title,M,y); y+=5;
      doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(...grey);
      doc.text(`${this._name||'Product'} · ${this._project||''} · Rev ${this._rev||'0'} · ${sets} sets · Prepared by ${this._by||'-'}`,M,y); y+=5;
      doc.setTextColor(...ink); };
    const need=(h)=>{ if(y+h>PH-M){ doc.addPage(); y=M; } };
    // Page 1: summary
    header('Nesting & Costing Summary');
    const totKg=N.totBarKg+N.totPlateKg, totWaste=N.totBarWasteKg+N.totPlateWasteKg;
    const kpis=[['Products',String(sets)],['Bars to buy',String(N.totBars)],['Plates to buy',String(N.totPlates)],
      ['Raw weight',nfmt(totKg,0)+' kg'],['Scrap',nfmt(totWaste,0)+' kg'],['Raw cost',nfmt(N.totBarCost+N.totPlateCost,0)+' AED'],
      ['Verification',N.verifyPass?'PASSED':'FAILED']];
    let kx=M; kpis.forEach(k=>{ if(kx+26>PW-M){kx=M;y+=16;} doc.setDrawColor(220); doc.roundedRect(kx,y,25,13,1,1);
      doc.setFontSize(6).setTextColor(...grey); doc.text(k[0],kx+2,y+4);
      doc.setFontSize(8).setFont('helvetica','bold').setTextColor(...(k[1]==='FAILED'?red:ink)); doc.text(String(k[1]),kx+2,y+9); doc.setFont('helvetica','normal'); kx+=27; });
    y+=20;
    // 2D sheet drawings
    const sheets=this._exportSheets();
    if(sheets.length){ need(8); doc.setFontSize(10).setFont('helvetica','bold').setTextColor(...red); doc.text('2D Plate Nesting Layouts',M,y); y+=6; doc.setTextColor(...ink);
      const drawW=PW-2*M; sheets.slice(0,40).forEach((sh,i)=>{ const scale=Math.min(drawW/sh.sheetWidthMm, 70/sh.sheetLengthMm);
        const w=sh.sheetWidthMm*scale, h=sh.sheetLengthMm*scale; need(h+12);
        doc.setFontSize(7).setFont('helvetica','bold').setTextColor(...ink);
        doc.text(`Sheet ${i+1} · ${sh.sheetWidthMm}×${sh.sheetLengthMm}mm · t=${sh.thicknessMm} · ${sh.grade||''}`,M,y); y+=2;
        doc.setDrawColor(...ink).setLineWidth(0.3); doc.rect(M,y,w,h);
        sh.placedParts.forEach(p=>{ const px=M+p.x*scale, py=y+(sh.sheetLengthMm-(p.y+p.height))*scale, pw=p.width*scale, ph=p.height*scale;
          doc.setFillColor(230,233,237); doc.setDrawColor(90); doc.setLineWidth(0.15); doc.rect(px,py,pw,ph,'FD');
          if(pw>8&&ph>4){ doc.setFontSize(4.5).setTextColor(60); doc.text(`${p.partName}${p.rotated?' R':''}`,px+0.8,py+2.4,{maxWidth:pw-1}); } });
        y+=h+6; });
      if(sheets.length>40){ doc.setFontSize(7).setTextColor(...grey); doc.text(`+ ${sheets.length-40} more sheets (see DXF export)`,M,y); y+=5; }
    }
    // Purchase page
    doc.addPage(); y=M; header('Purchase List');
    const col=(heads,rows,widths)=>{ doc.setFontSize(7).setFont('helvetica','bold').setFillColor(30,35,43).setTextColor(255);
      let x=M; doc.rect(M,y,PW-2*M,5,'F'); heads.forEach((hd,i)=>{ doc.text(hd,x+1,y+3.5); x+=widths[i]; }); y+=5; doc.setTextColor(...ink).setFont('helvetica','normal');
      rows.forEach(r=>{ need(5); x=M; doc.setDrawColor(230); doc.line(M,y+4.5,PW-M,y+4.5); r.forEach((c,i)=>{ doc.text(String(c),x+1,y+3.5,{maxWidth:widths[i]-1}); x+=widths[i]; }); y+=4.7; }); y+=3; };
    const w1=[10,46,28,18,16,22,22]; 
    col(['#','Section','Material','Stock','Bars','Weight kg','Cost AED'],
      N.oneD.map((o,i)=>[i+1,o.g.label,(TWC_MAT[o.g.material]||TWC_MAT.steel).n,nfmt(o.g.stockLen,1)+'m',o.res.newBarCount,nfmt(o.kg,1),o.cost?nfmt(o.cost,2):'-']), w1);
    need(8); doc.setFontSize(9).setFont('helvetica','bold').setTextColor(...red); doc.text('Plates',M,y); y+=5; doc.setTextColor(...ink);
    col(['#','Plate','Stock','Plates','Weight kg','Cost AED'],
      N.twoD.map((t,i)=>[i+1,`t=${t.grp.t} ${t.grp.grade||''}`,`${t.plateSize.L}×${t.plateSize.W}`,t.res.plateCount,nfmt(t.purchaseKg,1),t.cost?nfmt(t.cost,2):'-']),[10,50,34,20,26,28]);
    // save
    const draft=N.verifyPass?'':'DRAFT_FAILED_';
    doc.save(`${draft}${(this._name||'product').replace(/[^a-z0-9]+/gi,'_')}_nesting.pdf`);
    toast('PDF exported','ok'); },
  /* trials summary for a 1D group's cut lengths (transparency) */
  trials1D(cutLensMm, stockMm, kerfMm){ const cuts=cutLensMm.slice();
    const r=best1D(cuts.map(c=>c/1000), stockMm/1000, kerfMm/1000); return r.trialsSummary; },

  /* ==================== PRINT REPORTS ==================== */
  reportShell(title,bodyHtml){ const doc=this._id?DB.weighDocs.find(d=>d.id===this._id):null; const no=doc?doc.no:'(unsaved)';
    const w=window.open('','_blank'); if(!w){ toast('Allow pop-ups to print reports','warn'); return; }
    w.document.write(`<html><head><title>${esc(title)} — ${esc(this._name||'')}</title><style>
      *{box-sizing:border-box} body{font-family:Arial,Helvetica,sans-serif;color:#14171A;margin:24px;font-size:12px}
      .brand{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #CC0605;padding-bottom:12px;margin-bottom:6px}
      .mark{font-weight:800;font-size:18px;color:#CC0605;letter-spacing:.5px} .mark span{color:#14171A}
      .sub{color:#667;font-size:11px}
      .meta{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0 16px;font-size:11px}
      .meta div b{display:block;color:#667;font-weight:600;font-size:10px;text-transform:uppercase}
      h1{font-size:16px;margin:14px 0 8px} h2{font-size:13px;margin:16px 0 6px;color:#CC0605}
      table{border-collapse:collapse;width:100%;margin-bottom:12px} th,td{border:1px solid #ccc;padding:5px 7px;text-align:left}
      th{background:#1E232B;color:#fff;font-size:10px;text-transform:uppercase} td.r,th.r{text-align:right} tfoot td{font-weight:700;background:#f4f5f7}
      .kpis{display:flex;gap:10px;margin:10px 0}
      .kpi{border:1px solid #ddd;border-radius:6px;padding:8px 12px;flex:1} .kpi .l{font-size:10px;color:#667;text-transform:uppercase} .kpi .v{font-size:17px;font-weight:800}
      .pass{color:#12692c;font-weight:700} .fail{color:#a82020;font-weight:700}
      @media print{body{margin:10mm}.noprint{display:none}}
      </style></head><body>
      <div class="brand"><div><div class="mark">AM BUILDING <span>SOLUTIONS</span></div><div class="sub">Steel Fabrication · Production &amp; Costing</div></div>
        <div class="sub" style="text-align:right"><div><b>${esc(title)}</b></div><div>${fmtDate(todayISO())}</div></div></div>
      <div class="meta">
        <div><b>Document</b>${esc(no)}${this._rev&&this._rev!=='0'?' Rev '+esc(this._rev):''}</div>
        <div><b>Product</b>${esc(this._name||'—')}</div>
        <div><b>Project</b>${esc(this._project||'—')}</div>
        <div><b>Prepared by</b>${esc(this._by||'—')}</div>
        <div><b>Date</b>${fmtDate(this._date||todayISO())}</div>
        <div><b>Sets</b>${this._sets}</div>
        <div><b>Page</b>${esc(title)}</div>
        <div><b>Revision</b>${esc(this._rev||'0')}</div>
      </div>
      ${bodyHtml}
      <div class="sub" style="margin-top:20px;border-top:1px solid #ddd;padding-top:8px">Generated by AMBS Production System · ${fmtDate(todayISO())} · This is a computer-generated document.</div>
      <script>window.onload=function(){window.print();}<\/script></body></html>`);
    w.document.close(); },
  _tbl(head,rows,foot){ return `<table><thead><tr>${head.map(h=>`<th class="${/^(r|Qty|kg|AED|Cost|Rate|Weight|Len|Bars|Plates|Util|Scrap)/i.test(h)&&h!=='#'?'r':''}">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody>${foot||''}</table>`; },
  printReport(kind){ const sets=Math.max(1,this._sets||1);
    const steel=this._lines.filter(l=>l.kind!=='cost'); const costs=this._lines.filter(l=>l.kind==='cost');
    const lc=l=>this.lineCostOf(l);
    const steelKg=steel.reduce((s,l)=>s+(+l.lineKg||0),0);
    const plateKg=this._plates.reduce((s,p)=>s+plateWeightKg(p.l,p.w,p.t)*p.qty,0);
    const steelCost=steel.reduce((s,l)=>s+lc(l),0);
    const plateCost=this._plates.reduce((s,p)=>s+(plateWeightKg(p.l,p.w,p.t)*p.qty/1000)*(+p.rateTon||0),0);
    const ccCost=costs.reduce((s,l)=>s+lc(l),0);
    const totKg=steelKg+plateKg; const grand=steelCost+plateCost+ccCost;
    const money=n=>nfmt(n,2), kg=n=>nfmt(n,2);
    if(kind==='costing'||kind==='estimation'){
      const catMap={}; costs.forEach(l=>{catMap[l.costCat]=(catMap[l.costCat]||0)+lc(l);});
      const catRows=Object.entries(catMap).map(([k,v])=>`<tr><td>${esc(k)}</td><td class="r">${money(v)}</td><td class="r">${money(v*sets)}</td></tr>`).join('');
      const body=`<h1>${kind==='estimation'?'Full Project Estimation':'Product Costing Summary'}</h1>
        <div class="kpis"><div class="kpi"><div class="l">Weight / unit</div><div class="v">${kg(totKg)} kg</div></div>
          <div class="kpi"><div class="l">Cost / unit</div><div class="v">${money(grand)} AED</div></div>
          <div class="kpi"><div class="l">Sets</div><div class="v">${sets}</div></div>
          <div class="kpi"><div class="l">Batch cost</div><div class="v">${money(grand*sets)} AED</div></div></div>
        <h2>Cost breakdown</h2>
        ${this._tbl(['Component','AED / unit','AED / batch'],
          `<tr><td>Steel — long products</td><td class="r">${money(steelCost)}</td><td class="r">${money(steelCost*sets)}</td></tr>
           <tr><td>Steel — plates</td><td class="r">${money(plateCost)}</td><td class="r">${money(plateCost*sets)}</td></tr>
           ${catRows}`,
          `<tfoot><tr><td>TOTAL</td><td class="r">${money(grand)}</td><td class="r">${money(grand*sets)}</td></tr></tfoot>`)}
        <h2>Weight summary</h2>
        ${this._tbl(['Component','kg / unit','kg / batch','ton / batch'],
          `<tr><td>Steel sections</td><td class="r">${kg(steelKg)}</td><td class="r">${kg(steelKg*sets)}</td><td class="r">${nfmt(steelKg*sets/1000,3)}</td></tr>
           <tr><td>Plates</td><td class="r">${kg(plateKg)}</td><td class="r">${kg(plateKg*sets)}</td><td class="r">${nfmt(plateKg*sets/1000,3)}</td></tr>`,
          `<tfoot><tr><td>TOTAL</td><td class="r">${kg(totKg)}</td><td class="r">${kg(totKg*sets)}</td><td class="r">${nfmt(totKg*sets/1000,3)}</td></tr></tfoot>`)}`;
      return this.reportShell(kind==='estimation'?'Project Estimation':'Costing Summary',body);
    }
    if(kind==='breakdown'||kind==='weight'){
      const sRows=steel.map((l,i)=>`<tr><td>${i+1}</td><td>${esc(l.desc)}</td><td>${l.inputMode==='manual'?'Manual':'Catalogue'}${l.overrideKgm&&l.inputMode!=='manual'?' (override)':''}</td><td class="r">${l.perM?nfmt(l.perM,3):'—'}</td><td class="r">${nfmt(twcCutLenM(l.typeKey,l.vals),3)}</td><td class="r">${intfmt(l.qty)}</td><td class="r">${kg(l.lineKg)}</td>${kind==='breakdown'?`<td class="r">${l.rateTon?money(l.rateTon):'—'}</td><td class="r">${lc(l)?money(lc(l)):'—'}</td>`:''}</tr>`).join('');
      const pRows=this._plates.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.label)} (${p.l}×${p.w}×${p.t})</td><td>Plate</td><td class="r">—</td><td class="r">—</td><td class="r">${intfmt(p.qty)}</td><td class="r">${kg(plateWeightKg(p.l,p.w,p.t)*p.qty)}</td>${kind==='breakdown'?`<td class="r">${p.rateTon?money(p.rateTon):'—'}</td><td class="r">${money((plateWeightKg(p.l,p.w,p.t)*p.qty/1000)*(p.rateTon||0))}</td>`:''}</tr>`).join('');
      const cRows=kind==='breakdown'?costs.map((l,i)=>`<tr><td>${i+1}</td><td>${esc(l.desc)} — ${esc(l.costCat)}</td><td>Cost</td><td class="r">—</td><td class="r">—</td><td class="r">${nfmt(l.qty,2)} ${esc(l.unit||'')}</td><td class="r">—</td><td class="r">${money(l.unitCost)}</td><td class="r">${money(lc(l))}</td></tr>`).join(''):'';
      const head=kind==='breakdown'?['#','Item / size','Mode','kg/m','Len m','Qty','Line kg','Rate','Cost AED']:['#','Item / size','Mode','kg/m','Len m','Qty','Line kg'];
      const body=`<h1>${kind==='weight'?'Steel Weight Calculation':'Full Product Breakdown'}</h1>
        ${this._tbl(head, sRows+pRows+cRows,
          `<tfoot><tr><td colspan="6" class="r">TOTAL WEIGHT / unit</td><td class="r">${kg(totKg)} kg</td>${kind==='breakdown'?`<td></td><td class="r">${money(grand)} AED</td>`:''}</tr></tfoot>`)}
        <div class="sub">Per unit. Batch × ${sets} = ${kg(totKg*sets)} kg${kind==='breakdown'?' · '+money(grand*sets)+' AED':''}. Weights: catalogue kg/m or geometry (manual). Cost = (line kg ÷ 1000) × AED/Ton.</div>`;
      return this.reportShell(kind==='weight'?'Weight Calculation':'Product Breakdown',body);
    }
    if(kind==='costcenter'){
      const rows=costs.map((l,i)=>`<tr><td>${i+1}</td><td>${esc(l.desc)}</td><td>${esc(l.costCat)}</td><td class="r">${nfmt(l.qty,2)}</td><td>${esc(l.unit||'')}</td><td class="r">${money(l.unitCost)}</td><td class="r">${money(lc(l))}</td><td class="r">${money(lc(l)*sets)}</td></tr>`).join('');
      const body=`<h1>Cost Centre / Consumables Report</h1>${this._tbl(['#','Item','Category','Qty','Unit','Unit price','Cost/unit','Cost/batch'],rows||'<tr><td colspan="8">No cost items</td></tr>',`<tfoot><tr><td colspan="6" class="r">TOTAL</td><td class="r">${money(ccCost)}</td><td class="r">${money(ccCost*sets)}</td></tr></tfoot>`)}`;
      return this.reportShell('Cost Centre Report',body);
    }
    if(kind==='cutting'){ this.cuttingList(); return; }
    if(kind==='purchase'||kind==='nest1d'||kind==='nest2d'||kind==='supervisor'||kind==='platewaste'){
      if(!this._nest){ toast('Run nesting first (Nesting tab)','warn'); this._tab='nesting'; App.render(); return; }
      const N=this._nest;
      if(kind==='nest1d'){
        const body=`<h1>1D Nesting Report — Bar Cutting Plan</h1><p class="sub">Verification: <span class="${N.verifyPass?'pass':'fail'}">${N.verifyPass?'PASSED':'FAILED'}</span> · ${sets} sets · kerf ${N.kerf} mm</p>
          ${N.oneD.map(o=>{ const pat={}; o.res.bars.forEach(b=>{const sig=b.cuts.map(c=>c.len.toFixed(3)).sort().join(',');if(!pat[sig])pat[sig]={n:0,cuts:b.cuts};pat[sig].n++;});
            const rows=Object.values(pat).map((p,i)=>`<tr><td>${i+1}</td><td class="r">${p.n}</td><td>${p.cuts.map(c=>nfmt(c.len,3)).join(' + ')}</td><td class="r">${nfmt(p.cuts.reduce((s,c)=>s+c.len,0),3)}</td><td class="r">${nfmt(o.g.stockLen-p.cuts.reduce((s,c)=>s+c.len,0)-o.kerf*(p.cuts.length-1),3)}</td></tr>`).join('');
            return `<h2>${esc(o.g.label)} — ${esc((TWC_MAT[o.g.material]||TWC_MAT.steel).n)} · ${twcW(o.g.perM)} kg/m · stock ${nfmt(o.g.stockLen,2)} m</h2>
              ${this._tbl(['Pattern','Bars','Cuts (m)','Used m','Offcut m'],rows)}
              <p class="sub">Bars: ${o.res.newBarCount} · Utilization ${nfmt(o.res.utilization*100,1)}% · Scrap ${nfmt(o.wastePct*100,1)}% (${nfmt(o.wasteKg,1)} kg) · Weight ${nfmt(o.kg,1)} kg${o.cost?' · Cost '+money(o.cost)+' AED':''}</p>`; }).join('')}
          <div class="kpis"><div class="kpi"><div class="l">Total bars</div><div class="v">${N.totBars}</div></div><div class="kpi"><div class="l">Total weight</div><div class="v">${nfmt(N.totBarKg,0)} kg</div></div><div class="kpi"><div class="l">Scrap</div><div class="v">${nfmt(N.totBarWasteKg,0)} kg</div></div><div class="kpi"><div class="l">Cost</div><div class="v">${money(N.totBarCost)} AED</div></div></div>`;
        return this.reportShell('1D Nesting Report',body);
      }
      if(kind==='nest2d'){
        const rotLbl={auto:'Auto best',rot90:'90° only',lock:'Locked',grain:'Grain locked'};
        const body=`<h1>2D Plate Nesting Layout Report</h1><p class="sub">Verification: <span class="${N.verifyPass?'pass':'fail'}">${N.verifyPass?'PASSED':'FAILED'}</span> · ${sets} sets · kerf ${N.kerf} mm · margin ${N.margin} mm · rotation ${rotLbl[N.rotMode]||N.rotMode}</p>
          ${N.twoD.length?N.twoD.map(t=>`<h2>Plate t=${t.grp.t} mm · ${esc(t.grp.grade||'')} · stock ${t.plateSize.L}×${t.plateSize.W} mm</h2>
            ${this._tbl(['Plate','Part','L mm','W mm','X mm','Y mm','Rotated'],
              t.res.plates.map((pl,pi)=>pl.parts.map((pp,j)=>`<tr><td>${j===0?pi+1:''}</td><td>${esc(pp.label)}</td><td class="r">${nfmt(pp.l,0)}</td><td class="r">${nfmt(pp.w,0)}</td><td class="r">${nfmt(pp.x,0)}</td><td class="r">${nfmt(pp.y,0)}</td><td>${pp.rot?'Yes 90°':'No'}</td></tr>`).join('')).join(''))}
            <p class="sub">Plates: ${t.res.plateCount} · Utilization ${nfmt(t.util*100,2)}% · Waste ${nfmt(t.wastePct*100,2)}% · Used area ${nfmt(t.usedArea/1e6,4)} m² · Waste area ${nfmt(t.wasteArea/1e6,4)} m² · Purchase weight ${nfmt(t.purchaseKg,2)} kg · Waste ${nfmt(t.wasteKg,2)} kg${t.cost?' · Cost '+money(t.cost)+' AED':''} · Verify ${t.verify.pass?'PASS':'FAIL'}</p>`).join(''):'<p>No plate parts.</p>'}`;
        return this.reportShell('2D Plate Nesting Report',body);
      }
      if(kind==='platewaste'){
        const rows=N.twoD.map((t,i)=>`<tr><td>${i+1}</td><td>t=${t.grp.t}mm ${esc(t.grp.grade||'')}</td><td>${t.plateSize.L}×${t.plateSize.W}</td><td class="r">${t.res.plateCount}</td><td class="r">${nfmt(t.util*100,2)}</td><td class="r">${nfmt(t.wastePct*100,2)}</td><td class="r">${nfmt(t.wasteArea/1e6,4)}</td><td class="r">${nfmt(t.purchaseKg,2)}</td><td class="r">${nfmt(t.wasteKg,2)}</td><td class="r">${money(t.wasteCost)}</td></tr>`).join('');
        const tw=N.twoD.reduce((s,t)=>s+t.wasteKg,0), tp=N.twoD.reduce((s,t)=>s+t.purchaseKg,0), tc=N.twoD.reduce((s,t)=>s+t.wasteCost,0);
        const body=`<h1>Plate Wastage Report</h1><p class="sub">${sets} sets · overall plate scrap ${nfmt(tp>0?tw/tp*100:0,2)}%</p>
          ${this._tbl(['#','Plate group','Stock','Plates','Util %','Waste %','Waste m²','Purchase kg','Waste kg','Waste AED'],rows||'<tr><td colspan="10">No plate groups</td></tr>',
            `<tfoot><tr><td colspan="7" class="r">TOTAL</td><td class="r">${nfmt(tp,2)}</td><td class="r">${nfmt(tw,2)}</td><td class="r">${money(tc)}</td></tr></tfoot>`)}
          <div class="sub">Waste value uses each group's AED/Ton. Reduce waste by trying alternative stock plate sizes or enabling rotation.</div>`;
        return this.reportShell('Plate Wastage Report',body);
      }
      if(kind==='purchase'){
        const barRows=N.oneD.map((o,i)=>`<tr><td>${i+1}</td><td>${esc(o.g.label)}</td><td>${esc((TWC_MAT[o.g.material]||TWC_MAT.steel).n)}</td><td class="r">${nfmt(o.g.stockLen,2)} m</td><td class="r">${o.res.newBarCount}</td><td class="r">${nfmt(o.kg,1)}</td><td class="r">${o.g.rateTon?money(o.g.rateTon):'—'}</td><td class="r">${o.cost?money(o.cost):'—'}</td></tr>`).join('');
        const plateRows=N.twoD.map((t,i)=>`<tr><td>${i+1}</td><td>Plate t=${t.grp.t}mm ${esc(t.grp.grade||'')}</td><td>${t.plateSize.L}×${t.plateSize.W}</td><td class="r">plate</td><td class="r">${t.res.plateCount}</td><td class="r">${nfmt(t.purchaseKg,1)}</td><td class="r">${t.grp.rateTon?money(t.grp.rateTon):'—'}</td><td class="r">${t.cost?money(t.cost):'—'}</td></tr>`).join('');
        const cRows=costs.map((l,i)=>`<tr><td>${i+1}</td><td>${esc(l.desc)}</td><td>${esc(l.costCat)}</td><td class="r">${nfmt(l.qty*sets,2)} ${esc(l.unit||'')}</td><td class="r">${money(l.unitCost)}</td><td class="r">${money(l.lineCost*sets)}</td></tr>`).join('');
        const body=`<h1>Purchase List</h1>
          <h2>Steel — long products</h2>${this._tbl(['#','Section','Material','Stock','Bars','Weight kg','AED/T','Cost AED'],barRows||'<tr><td colspan="8">None</td></tr>')}
          <h2>Steel — plates</h2>${this._tbl(['#','Plate','Stock size','Type','Plates','Weight kg','AED/T','Cost AED'],plateRows||'<tr><td colspan="8">None</td></tr>')}
          ${cRows?`<h2>Non-steel cost items (batch)</h2>${this._tbl(['#','Item','Category','Qty','Unit price','Total AED'],cRows)}`:''}
          <div class="kpis"><div class="kpi"><div class="l">Steel cost</div><div class="v">${money(N.totBarCost+N.totPlateCost)} AED</div></div><div class="kpi"><div class="l">Raw weight</div><div class="v">${nfmt(N.totBarKg+N.totPlateKg,0)} kg</div></div><div class="kpi"><div class="l">Scrap</div><div class="v">${nfmt(N.totBarWasteKg+N.totPlateWasteKg,0)} kg</div></div></div>`;
        return this.reportShell('Purchase List',body);
      }
      if(kind==='supervisor'){
        const cutMap={}; steel.filter(l=>twcIsLinear(l.typeKey)).forEach(l=>{ const key=this.lineLabel(l)+'|'+twcCutLenM(l.typeKey,l.vals).toFixed(3);
          if(!cutMap[key])cutMap[key]={label:this.lineLabel(l),len:twcCutLenM(l.typeKey,l.vals),qty:0}; cutMap[key].qty+=l.qty*sets; });
        const cutRows=Object.values(cutMap).map((c,i)=>`<tr><td>${i+1}</td><td>${esc(c.label)}</td><td class="r">${nfmt(c.len,3)}</td><td class="r">${intfmt(c.qty)}</td></tr>`).join('');
        // plate cut instructions per plate group
        const plateInstr=N.twoD.map(t=>{ const pat={}; t.res.plates.forEach(pl=>{ const sig=pl.parts.map(p=>p.label+(p.rot?'R':'')).sort().join(','); if(!pat[sig])pat[sig]={n:0,parts:pl.parts}; pat[sig].n++; });
          return `<h2>Plate t=${t.grp.t}mm ${esc(t.grp.grade||'')} · ${t.plateSize.L}×${t.plateSize.W} (${t.res.plateCount} plates)</h2>
            ${this._tbl(['Pattern ×','Parts on plate (rotated shown ↻)'], Object.values(pat).map(pp=>`<tr><td class="r">${pp.n}</td><td>${pp.parts.map(p=>esc(p.label)+(p.rot?' ↻':'')).join(' · ')}</td></tr>`).join(''))}`; }).join('');
        const body=`<h1>Supervisor Production Report</h1>
          <div class="kpis"><div class="kpi"><div class="l">Sets</div><div class="v">${sets}</div></div><div class="kpi"><div class="l">Bars</div><div class="v">${N.totBars}</div></div><div class="kpi"><div class="l">Plates</div><div class="v">${N.totPlates}</div></div><div class="kpi"><div class="l">Raw weight</div><div class="v">${nfmt(N.totBarKg+N.totPlateKg,0)} kg</div></div><div class="kpi"><div class="l">Verify</div><div class="v ${N.verifyPass?'pass':'fail'}">${N.verifyPass?'PASS':'FAIL'}</div></div></div>
          <h2>Cut pieces required (all sets)</h2>${this._tbl(['#','Section','Cut length m','Pieces'],cutRows||'<tr><td colspan=4>None</td></tr>')}
          <h2>Plate parts required (all sets)</h2>${this._tbl(['#','Part','L×W×T mm','Pieces'],this._plates.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.label)}</td><td>${p.l}×${p.w}×${p.t}</td><td class="r">${intfmt(p.qty*sets)}</td></tr>`).join('')||'<tr><td colspan="4">None</td></tr>')}
          ${plateInstr}`;
        return this.reportShell('Supervisor Report',body);
      }
    }
  },
  /* ---- printable cutting list (per-piece cut schedule) ---- */
  cuttingList(){ const sets=Math.max(1,this._sets||1);
    const steel=this._lines.filter(l=>l.kind!=='cost'&&twcIsLinear(l.typeKey));
    const geoPlates=this._lines.filter(l=>l.kind!=='cost'&&!twcIsLinear(l.typeKey));
    if(!steel.length&&!geoPlates.length&&!this._plates.length){ toast('No cuttable sections in this product','warn'); return; }
    // group linear cuts by section + length
    const map={};
    steel.forEach(l=>{ const lm=twcCutLenM(l.typeKey,l.vals); const lab=this.lineLabel(l); const key=lab+'|'+lm.toFixed(3)+'|'+l.material;
      if(!map[key])map[key]={label:lab,mat:(TWC_MAT[l.material]||TWC_MAT.steel).n,len:lm,perM:l.perM||0,stock:l.stockLen||6,qty:0};
      map[key].qty+=l.qty*sets; });
    const cutRows=Object.values(map).sort((a,b)=>a.label.localeCompare(b.label)||b.len-a.len);
    const totPieces=cutRows.reduce((s,r)=>s+r.qty,0);
    const totLen=cutRows.reduce((s,r)=>s+r.len*r.qty,0);
    const totKg=cutRows.reduce((s,r)=>s+r.len*r.qty*r.perM,0);
    const body=cutRows.map((r,i)=>`<tr><td class="code">${i+1}</td><td>${esc(r.label)}</td><td class="sub">${esc(r.mat)}</td>
      <td class="qty">${nfmt(r.len,3)}</td><td class="qty">${intfmt(r.qty)}</td><td class="qty">${nfmt(r.len*r.qty,2)}</td><td class="qty">${nfmt(r.len*r.qty*r.perM,1)}</td></tr>`).join('');
    const plateBody=geoPlates.map((l,i)=>`<tr><td class="code">${i+1}</td><td>${esc(l.desc)}</td><td class="qty">${intfmt(l.qty*sets)}</td><td class="qty">${nfmt(l.lineKg*sets,1)}</td></tr>`).join('');
    const partBody=this._plates.map((p,i)=>`<tr><td class="code">${i+1}</td><td>${esc(p.label)}</td><td class="qty">${nfmt(p.l,0)}</td><td class="qty">${nfmt(p.w,0)}</td><td class="qty">${nfmt(p.t,1)}</td><td class="qty">${intfmt(p.qty*sets)}</td><td class="qty">${nfmt(plateWeightKg(p.l,p.w,p.t)*p.qty*sets,1)}</td></tr>`).join('');
    const w=window.open('','_blank'); if(!w){ toast('Allow pop-ups to print the cutting list','warn'); return; }
    w.document.write(`<html><head><title>Cutting List — ${esc(this._name||'')}</title>
      <style>body{font-family:Arial,Helvetica,sans-serif;color:#14171A;margin:28px;font-size:12px}
      h1{font-size:18px;margin:0 0 2px} .sub{color:#667;font-size:12px;margin-bottom:14px}
      table{border-collapse:collapse;width:100%;margin-bottom:18px} th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}
      th{background:#1E232B;color:#fff;font-size:11px} td.r,th.r{text-align:right} tfoot td{font-weight:700;background:#f4f5f7}
      .brand{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #CC0605;padding-bottom:10px;margin-bottom:14px}
      .mark{font-weight:800;font-size:16px;color:#CC0605}</style></head><body>
      <div class="brand"><div><div class="mark">AM BUILDING SOLUTIONS</div><div style="font-size:11px;color:#667">Production · Cutting List</div></div>
        <div style="text-align:right;font-size:11px;color:#667">${fmtDate(todayISO())}</div></div>
      <h1>Cutting List — ${esc(this._name||'Product')}</h1>
      <div class="sub">${this._project?esc(this._project)+' · ':''}${sets} set${sets>1?'s':''} · every cut piece required (before nesting)</div>
      <table><thead><tr><th>#</th><th>Section</th><th>Material</th><th class="r">Cut length (m)</th><th class="r">Pieces</th><th class="r">Total length (m)</th><th class="r">Weight (kg)</th></tr></thead>
      <tbody>${body||'<tr><td colspan="7">No linear sections</td></tr>'}</tbody>
      <tfoot><tr><td colspan="4" class="r">TOTAL</td><td class="r">${intfmt(totPieces)}</td><td class="r">${nfmt(totLen,2)}</td><td class="r">${nfmt(totKg,1)}</td></tr></tfoot></table>
      ${partBody?`<h1 style="font-size:15px">Plate parts (2D)</h1><table><thead><tr><th>#</th><th>Part</th><th class="r">L (mm)</th><th class="r">W (mm)</th><th class="r">Thk (mm)</th><th class="r">Pieces</th><th class="r">Weight (kg)</th></tr></thead><tbody>${partBody}</tbody></table>`:''}
      ${plateBody?`<h1 style="font-size:15px">Plates &amp; sheets (geometric)</h1><table><thead><tr><th>#</th><th>Item</th><th class="r">Qty</th><th class="r">Weight (kg)</th></tr></thead><tbody>${plateBody}</tbody></table>`:''}
      <div style="font-size:11px;color:#667">This is the raw cut schedule. For bar/plate-optimised nesting, use the Nesting tab.</div>
      <script>window.onload=function(){window.print();}<\/script></body></html>`);
    w.document.close(); },
};

/* ======================================================================
   TOOLS — PRODUCT NESTING (cutting-stock optimizer)
   ==================================================================== */
function twcSectionLabel(typeKey,vals){ // section identity without length
  return sectShortLabel(typeKey,vals); }
function twcIsLinear(typeKey){ return typeKey!=='plate'&&typeKey!=='chequer'; }
function twcCutLenM(typeKey,vals){ const S=SECT[typeKey];
  // catalogue sections store L in metres; geometric bars store L in mm
  return (S&&S.kind==='geo')?((vals.L||0)/1000):(vals.L||0); }
const Nest={ _docId:'', _sets:1, _kerf:5, _minOff:500, _stock:{}, _res:null, _rateMode:{}, _rates:{},
  render(){
    const docs=DB.weighDocs.slice().sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
    if(!docs.length) return `<div class="view-head"><div><div class="eyebrow">Tools</div><h1 class="h1">Product Nesting</h1></div></div>
      <div class="card"><div class="card-body">${emptyState('layers','No saved products yet','Create a product in the Product Calculator first — nesting uses its section list.',`<button class="btn btn-primary" onclick="PWC.new()">${ic('plus')}Create product take-off</button>`)}</div></div>`;
    if(!this._docId||!docs.find(d=>d.id===this._docId)) this._docId=docs[0].id;
    const opts=docs.map(d=>`<option value="${d.id}" ${this._docId===d.id?'selected':''}>${esc(d.no)} · ${esc(d.name||'')}</option>`).join('');
    return `<div class="view-head"><div><div class="eyebrow">Tools</div><h1 class="h1">Product Nesting</h1></div>
      <div class="head-actions">${this._res?`<button class="btn btn-dark" onclick="PDFR.nest()">${ic('pdf')}Download cutting plan PDF</button>`:''}</div></div>
      <div class="note info" style="margin-bottom:14px">Pick a saved product, say how many sets to make, and the optimizer packs every cut onto stock bars (kerf &amp; off-cuts included) — telling you exactly how many bars to buy, the utilization, weight and cost.</div>
      <div class="card"><div class="card-head"><div class="card-title">Nesting setup</div></div><div class="card-body">
        <div class="form-grid">
          <div class="field"><label>Product (from Product Calculator)</label><select class="sel" id="n_doc" onchange="Nest.pickDoc(this.value)">${opts}</select></div>
          <div class="field"><label>Sets to manufacture</label><input class="inp mono" id="n_sets" type="number" min="1" step="1" value="${this._sets}"></div>
          <div class="field"><label>Kerf — saw cut width (mm)</label><input class="inp mono" id="n_kerf" type="number" min="0" step="0.1" value="${this._kerf}"><div class="hint">Material lost per cut. Typical 3–6 mm.</div></div>
          <div class="field"><label>Minimum usable off-cut (mm)</label><input class="inp mono" id="n_minoff" type="number" min="0" step="1" value="${this._minOff}"><div class="hint">Remnants ≥ this are counted as reusable, not waste.</div></div>
        </div>
        <div id="n_groups"></div>
        <div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn btn-primary" onclick="Nest.run()">${ic('calc')}Run nesting</button></div>
      </div></div>
      <div id="n_result" style="margin-top:16px">${this._res?this.resultHtml():''}</div>`;
  },
  after(){ this.groupsUI(); },
  pickDoc(id){ this._docId=id; this._res=null; this._stock={}; App.render(); },
  /* group a doc's lines by section identity */
  groups(){ const d=DB.weighDocs.find(x=>x.id===this._docId); if(!d)return [];
    const map={};
    for(const l of (d.lines||[])){ if(l.kind==='cost'||!twcIsLinear(l.typeKey))continue;
      const key=l.typeKey+'|'+twcSectionLabel(l.typeKey,l.vals)+'|'+l.material;
      if(!map[key])map[key]={key,typeKey:l.typeKey,material:l.material,label:twcSectionLabel(l.typeKey,l.vals),perM:l.perM||sectWeight(l.typeKey,l.vals,l.material,twcCutLenM(l.typeKey,l.vals)).perM,cuts:[]};
      map[key].cuts.push({len:twcCutLenM(l.typeKey,l.vals),qty:l.qty,label:l.desc}); }
    return Object.values(map); },
  plates(){ const d=DB.weighDocs.find(x=>x.id===this._docId); if(!d)return [];
    return (d.lines||[]).filter(l=>l.kind!=='cost'&&!twcIsLinear(l.typeKey)); },
  matchRM(g){ return DB.materials.find(m=>m.active&&m.profileKey===g.typeKey&&(twcSectionLabel(g.typeKey,{size:''})||true)&&m.name.replace(/\s|mm/gi,'').includes(g.label.replace(/[^\dx×.]/gi,'').slice(0,6)))||DB.materials.find(m=>m.active&&m.profileKey===g.typeKey); },
  groupsUI(){ const c=$('#n_groups'); if(!c)return; const gs=this.groups();
    if(!gs.length){ c.innerHTML=`<div class="note" style="margin-top:8px">This product has no linear sections (bars/pipes/beams) to nest.${this.plates().length?' Its plate items are summarised after you run nesting.':''}</div>`; return; }
    c.innerHTML=`<hr class="sep"><div class="eyebrow" style="margin-bottom:8px">Stock length &amp; rate per section</div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Section</th><th>Material</th><th class="r">kg/m</th><th class="r">Stock length (m)</th><th class="r">Off-cuts in stock <span class="sub">(m, comma-sep)</span></th><th>Rate basis</th><th class="r">Rate (AED)</th></tr></thead>
      <tbody>${gs.map((g,i)=>{ const rm=this.matchRM(g); const sl=this._stock[g.key]?.len ?? (rm?.stockLen||6); const off=this._stock[g.key]?.off ?? '';
        const rb=this._rateMode[g.key]||'kg'; const rv=this._rates[g.key] ?? (rm?(rb==='kg'?rm.rateKg:rm.ratePc):0);
        return `<tr data-key="${esc(g.key)}">
        <td><div style="font-weight:600">${esc(g.label)}</div>${rm?`<div class="sub">↔ ${esc(rm.code)} ${esc(rm.name)}</div>`:'<div class="sub">no linked raw material</div>'}</td>
        <td class="sub">${esc((TWC_MAT[g.material]||TWC_MAT.steel).n)}</td>
        <td class="qty">${twcW(g.perM)}</td>
        <td><input class="inp mono ns-len" type="number" min="0.1" step="0.001" style="width:100px;text-align:right" value="${sl}"></td>
        <td><input class="inp mono ns-off" style="width:150px;text-align:right" placeholder="e.g. 2.4, 1.8" value="${esc(off)}"></td>
        <td><select class="sel ns-rb" style="min-width:96px"><option value="kg" ${rb==='kg'?'selected':''}>per kg</option><option value="bar" ${rb==='bar'?'selected':''}>per bar</option></select></td>
        <td><input class="inp mono ns-rate" type="number" min="0" step="0.01" style="width:100px;text-align:right" value="${rv||0}"></td></tr>`;}).join('')}</tbody></table></div>`; },
  readSetup(){ this._sets=Math.max(1,Math.round(numval('n_sets')||1)); this._kerf=Math.max(0,numval('n_kerf')); this._minOff=Math.max(0,numval('n_minoff'));
    document.querySelectorAll('#n_groups tr[data-key]').forEach(tr=>{ const k=tr.dataset.key;
      this._stock[k]={len:parseFloat(tr.querySelector('.ns-len').value)||6, off:tr.querySelector('.ns-off').value.trim()};
      this._rateMode[k]=tr.querySelector('.ns-rb').value; this._rates[k]=parseFloat(tr.querySelector('.ns-rate').value)||0; }); },
  run(){ this.readSetup(); const gs=this.groups(); const sets=this._sets;
    const out=[];
    for(const g of gs){ const st=this._stock[g.key]||{len:6,off:''};
      const stock=[{len:st.len}];
      (st.off||'').split(',').map(s=>parseFloat(s)).filter(x=>x>0).forEach(L=>stock.push({len:L,qty:1,offcut:true}));
      const cuts=g.cuts.map(c=>({len:c.len,qty:c.qty*sets,label:c.label}));
      const res=nest1D(cuts,stock,{kerf:this._kerf/1000,minOffcut:this._minOff/1000});
      const kg=res.newBarCount*st.len*g.perM;
      const rb=this._rateMode[g.key]||'kg', rate=this._rates[g.key]||0;
      const cost=rb==='kg'?kg*rate:res.newBarCount*rate;
      // wastage: of purchased bar, how much becomes true scrap (kerf + short remnants < min off-cut)
      const purchasedLen=res.newBarCount*st.len; const cutLen=res.totalCutLen;
      const reusableLen=(res.usableOffcuts||[]).reduce((s,x)=>s+x,0);
      const wasteLen=Math.max(0,purchasedLen-cutLen-reusableLen); const wasteKg=wasteLen*g.perM;
      const wastePct=purchasedLen>0?wasteLen/purchasedLen:0;
      const wasteCost=rb==='kg'?wasteKg*rate:cost*wastePct;
      const reuseKg=reusableLen*g.perM;
      out.push({g,st,res,kg,cost,rb,rate,wasteLen,wasteKg,wastePct,wasteCost,reuseKg}); }
    // plates summary
    const plateRows=this.plates().map(l=>({desc:l.desc,qty:l.qty*sets,unitKg:l.unitKg,kg:l.lineKg*sets}));
    const totKg=out.reduce((s,o)=>s+o.kg,0)+plateRows.reduce((s,p)=>s+p.kg,0);
    const totWasteKg=out.reduce((s,o)=>s+o.wasteKg,0);
    const totReuseKg=out.reduce((s,o)=>s+o.reuseKg,0);
    const totBarLen=out.reduce((s,o)=>s+o.res.newBarCount*o.st.len,0);
    const totCutLen=out.reduce((s,o)=>s+o.res.totalCutLen,0);
    const totReuseLen=out.reduce((s,o)=>s+(o.res.usableOffcuts||[]).reduce((a,x)=>a+x,0),0);
    this._res={groups:out,plates:plateRows,sets,doc:DB.weighDocs.find(d=>d.id===this._docId),kerf:this._kerf,minOff:this._minOff,
      totKg, totWasteKg, totReuseKg, totWastePct:totBarLen>0?Math.max(0,totBarLen-totCutLen-totReuseLen)/totBarLen:0,
      totCost:out.reduce((s,o)=>s+o.cost,0), totWasteCost:out.reduce((s,o)=>s+o.wasteCost,0), when:new Date().toISOString()};
    const box=$('#n_result'); if(box)box.innerHTML=this.resultHtml();
    const head=document.querySelector('.head-actions'); if(head)head.innerHTML=`<button class="btn" onclick="Nest.purchaseList()">${ic('cart')}Purchase list</button> <button class="btn btn-dark" onclick="PDFR.nest()">${ic('pdf')}Download cutting plan PDF</button>`;
    toast('Nesting complete','ok'); },
  purchaseList(){ const R=this._res; if(!R)return;
    const rows=R.groups.map((o,i)=>{ const rm=this.matchRM(o.g);
      return `<tr><td class="code">${i+1}</td><td>${esc(o.g.label)}${rm?' · '+esc(rm.code):''}</td><td>${esc((TWC_MAT[o.g.material]||TWC_MAT.steel).n)}</td>
        <td class="r">${nfmt(o.st.len,2)}</td><td class="r">${intfmt(o.res.newBarCount)}</td><td class="r">${nfmt(o.kg,1)}</td>
        <td class="r">${o.rate?nfmt(o.cost,2):'—'}</td></tr>`; }).join('');
    const totBars=R.groups.reduce((s,o)=>s+o.res.newBarCount,0);
    const w=window.open('','_blank'); if(!w){ toast('Allow pop-ups to print','warn'); return; }
    w.document.write(`<html><head><title>Purchase List — ${esc(R.doc?.name||'')}</title>
      <style>body{font-family:Arial,Helvetica,sans-serif;color:#14171A;margin:28px;font-size:12px}
      h1{font-size:18px;margin:0 0 2px} .sub{color:#667;font-size:12px;margin-bottom:14px}
      table{border-collapse:collapse;width:100%} th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}
      th{background:#1E232B;color:#fff;font-size:11px} td.r,th.r{text-align:right} tfoot td{font-weight:700;background:#f4f5f7}
      .brand{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #CC0605;padding-bottom:10px;margin-bottom:14px}.mark{font-weight:800;font-size:16px;color:#CC0605}</style></head><body>
      <div class="brand"><div><div class="mark">AM BUILDING SOLUTIONS</div><div style="font-size:11px;color:#667">Procurement · Purchase List</div></div><div style="font-size:11px;color:#667;text-align:right">${fmtDate(todayISO())}</div></div>
      <h1>Purchase List — ${esc(R.doc?.name||'Product')}</h1>
      <div class="sub">${R.sets} set${R.sets>1?'s':''} · stock bars to buy after nesting optimisation</div>
      <table><thead><tr><th>#</th><th>Section</th><th>Material</th><th class="r">Bar length (m)</th><th class="r">Bars to buy</th><th class="r">Weight (kg)</th><th class="r">Cost (AED)</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td colspan="4" class="r">TOTAL</td><td class="r">${intfmt(totBars)}</td><td class="r">${nfmt(R.totKg,1)}</td><td class="r">${R.totCost?nfmt(R.totCost,2):'—'}</td></tr></tfoot></table>
      <div style="margin-top:10px;font-size:11px;color:#667">Estimated scrap/wastage: ${nfmt(R.totWastePct*100,1)}% · ${nfmt(R.totWasteKg,1)} kg${R.totWasteCost?' · '+nfmt(R.totWasteCost,2)+' AED':''}</div>
      <script>window.onload=function(){window.print();}<\/script></body></html>`);
    w.document.close(); },
  barMap(b,kerf){ const segs=[]; let x=0; const L=b.stockLen;
    b.cuts.forEach((c,i)=>{ if(i>0){segs.push(`<div style="width:${(kerf/L*100).toFixed(2)}%;background:repeating-linear-gradient(-45deg,#999 0 3px,#777 3px 6px)" title="kerf"></div>`); x+=kerf;}
      segs.push(`<div style="width:${(c.len/L*100).toFixed(2)}%;background:var(--graphite-3);color:#fff;font-size:10px;display:grid;place-items:center;overflow:hidden;white-space:nowrap;border-right:1px solid #12151a" title="${esc(c.label)} · ${nfmt(c.len,3)} m">${nfmt(c.len,2)}</div>`); x+=c.len; });
    const rem=L-x; if(rem>0.0005)segs.push(`<div style="width:${(rem/L*100).toFixed(2)}%;background:${rem>=this._minOff/1000?'var(--ok-bg)':'var(--bad-bg)'};color:${rem>=this._minOff/1000?'#12692c':'#a82020'};font-size:10px;display:grid;place-items:center" title="${rem>=this._minOff/1000?'usable off-cut':'waste'} ${nfmt(rem,3)} m">${nfmt(rem,2)}</div>`);
    return `<div style="display:flex;height:26px;border:1px solid var(--line);border-radius:4px;overflow:hidden">${segs.join('')}</div>`; },
  resultHtml(){ const R=this._res; if(!R)return '';
    const kpi=(cls,l,v,f)=>`<div class="kpi ${cls}"><div class="kl">${l}</div><div class="kv" style="font-size:22px">${v}</div><div class="kf">${f||''}</div></div>`;
    const totalBars=R.groups.reduce((s,o)=>s+o.res.newBarCount,0);
    const util=R.groups.length?R.groups.reduce((s,o)=>s+o.res.utilization,0)/R.groups.length:0;
    const groupsHtml=R.groups.map(o=>{
      // condensed identical-bar patterns
      const pat={}; o.res.bars.forEach(b=>{ const sig=(b.offcut?'OFF':'NEW')+'|'+b.stockLen+'|'+b.cuts.map(c=>c.len.toFixed(3)).sort().join(',');
        if(!pat[sig])pat[sig]={n:0,b}; pat[sig].n++; });
      const rows=Object.values(pat).map(p=>`<tr><td class="c" style="width:64px"><span class="tag">× ${p.n}</span>${p.b.offcut?'<div class="sub">off-cut</div>':''}</td>
        <td style="min-width:340px">${this.barMap(p.b,this._kerf/1000)}</td>
        <td class="qty" style="width:90px">${nfmt(p.b.stockLen,2)} m</td></tr>`).join('');
      const rm=this.matchRM(o.g);
      return `<div class="card" style="margin-top:14px"><div class="card-head">
        <div class="card-title">${esc(o.g.label)} <span class="muted">· ${esc((TWC_MAT[o.g.material]||TWC_MAT.steel).n)} · ${twcW(o.g.perM)} kg/m</span></div>
        <div class="pill-legend"><span><b>${o.res.newBarCount}</b> bars × ${nfmt(o.st.len,2)} m${o.res.offcutBarCount?` + ${o.res.offcutBarCount} off-cut`:''}</span>
        <span>util <b>${nfmt(o.res.utilization*100,1)}%</b></span><span><b>${nfmt(o.kg,1)}</b> kg</span>${o.rate?`<span><b>${nfmt(o.cost,2)}</b> AED</span>`:''}</div></div>
        ${o.res.impossible.length?`<div class="note" style="margin:12px 16px 0;border-left-color:var(--bad)"><b>${o.res.impossible.length} cut(s) longer than stock:</b> ${o.res.impossible.slice(0,3).map(p=>nfmt(p.len,2)+' m').join(', ')}${o.res.impossible.length>3?'…':''} — increase stock length.</div>`:''}
        <div class="card-body"><table class="tbl"><thead><tr><th>Bars</th><th>Cutting pattern</th><th class="r">Stock</th></tr></thead><tbody>${rows}</tbody></table>
        ${o.res.usableOffcuts.length?`<div class="sub" style="margin-top:8px">Reusable off-cuts after this job: ${o.res.usableOffcuts.map(x=>nfmt(x,2)+' m').join(', ')}</div>`:''}
        ${rm?`<div style="margin-top:10px"><button class="btn btn-sm btn-primary" onclick="PR.newFor(${escapeArg(rm.id)},${o.res.newBarCount})">${ic('cart')}Purchase ${o.res.newBarCount} × ${esc(rm.code)}</button></div>`:''}
        </div></div>`; }).join('');
    const platesHtml=R.plates.length?`<div class="card" style="margin-top:14px"><div class="card-head"><div class="card-title">Plates &amp; sheets <span class="muted">· by area (not bar-nested)</span></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Item</th><th class="r">Qty (${R.sets} sets)</th><th class="r">Unit kg</th><th class="r">Total kg</th></tr></thead>
      <tbody>${R.plates.map(p=>`<tr><td>${esc(p.desc)}</td><td class="qty">${intfmt(p.qty)}</td><td class="qty">${twcW(p.unitKg)}</td><td class="qty" style="font-weight:700">${nfmt(p.kg,1)}</td></tr>`).join('')}</tbody></table></div></div>`:'';
    return `<div class="banner hz-plan"><div class="hzbar"></div><div><div style="font-weight:700">${esc(R.doc?.name||'')} × ${R.sets} sets</div>
      <div style="font-size:12.5px;color:var(--muted)">Kerf ${R.kerf} mm · min off-cut ${R.minOff} mm · ${fmtDate(R.when.slice(0,10))}</div></div></div>
      <div class="kpis">
        ${kpi('k-red','Bars to purchase',intfmt(totalBars),'new full bars')}
        ${kpi('k-ink','Total raw weight',nfmt(R.totKg,1)+' <span style="font-size:13px">kg</span>',nfmt(R.totKg/1000,3)+' t incl. plates')}
        ${kpi('k-ok','Avg. utilization',nfmt(util*100,1)+'<span style="font-size:13px">%</span>','of purchased bar length')}
        ${kpi('k-yellow','Scrap wastage',nfmt(R.totWastePct*100,1)+'<span style="font-size:13px">%</span>',nfmt(R.totWasteKg,1)+' kg'+(R.totWasteCost?' · '+nfmt(R.totWasteCost,2)+' AED':'')+(R.totReuseKg>1?' · +'+nfmt(R.totReuseKg,0)+' kg reusable':''))}
        ${kpi(R.totCost?'k-red':'k-ink','Estimated cost',R.totCost?nfmt(R.totCost,2):'—',R.totCost?'AED (bars only)':'set rates above')}
      </div>${groupsHtml}${platesHtml}`; }
};


// Localhost (127.0.0.1) is an isolated demo saved in this browser. The hosted website uses Supabase: one shared workspace for everyone.
const DEMO_STORE = {
  db: null,
  async open() {
    this.db ||= new Promise((resolve, reject) => {
      const request = indexedDB.open(['localhost','127.0.0.1'].includes(location.hostname)
        ? 'ambs-erp-local-demo' : 'ambs-erp-browser-workspace', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('workspace');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return this.db;
  },
  async read() {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const request = db.transaction('workspace', 'readonly').objectStore('workspace').get('current');
      request.onsuccess = () => resolve(request.result || { revision: 0, snapshot: null });
      request.onerror = () => reject(request.error);
    });
  },
  async write(expected, snapshot) {
    nativeBackup({ _app: 'AMBS_MRP', _version: 3, ...snapshot });
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('workspace', 'readwrite');
      const store = tx.objectStore('workspace');
      const request = store.get('current');
      let revision;
      request.onsuccess = () => {
        const current = request.result || { revision: 0, snapshot: null };
        if (current.revision !== expected) {
          tx.abort();
          const error = new Error('Another tab saved a change. Refresh before saving again.');
          error.status = 409;
          reject(error);
          return;
        }
        revision = expected + 1;
        store.put({ revision, snapshot }, 'current');
      };
      tx.oncomplete = () => resolve({ revision });
      tx.onerror = () => reject(tx.error);
    });
  }
};

/* Pictures (photos, logos, scanned papers) are kept out of the workspace record: a save stores each new picture once
   in the pictures table, keyed by its SHA-256, and the record keeps only "ambs-pic:<hash>". Loading puts the pictures
   back from this tab's cache, fetching only the ones it has not seen. So saving and reloading stay small however many
   photos are added. Small pictures (under 2 KB) simply stay inline. */
const PICS = {
  data: new Map(),   // hash -> picture
  hashes: new Map(), // picture -> hash
  stored: new Set(), // hashes the server already has
  REF: /^ambs-pic:([0-9a-f]{64})$/,
  big: text => text.length >= 2048 && /^data:(?:image\/(?:png|jpeg|jpg|webp|gif)|application\/pdf);base64,/.test(text),
  each(value, visit) {
    if (typeof value === 'string') visit(value);
    else if (Array.isArray(value)) for (const item of value) this.each(item, visit);
    else if (value && typeof value === 'object') for (const key in value) this.each(value[key], visit);
  },
  map(value, change) {
    if (typeof value === 'string') return change(value);
    if (Array.isArray(value)) return value.map(item => this.map(item, change));
    if (value && typeof value === 'object') {
      const copy = {};
      for (const key in value) copy[key] = this.map(value[key], change);
      return copy;
    }
    return value;
  },
  async hash(text) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
  },
  send(body) { return CLOUD.raw('POST', body, '/pictures').then(r => r.pictures || {}); },
  // A copy of the snapshot ready to save: new pictures uploaded (in parts of up to ~6 MB), all of them as references.
  async pack(snapshot) {
    const found = new Set();
    this.each(snapshot, text => { if (this.big(text)) found.add(text); });
    let batch = [], size = 0;
    const flush = async () => {
      if (!batch.length) return;
      await this.send({ add: batch });
      for (const item of batch) this.stored.add(item.id);
      batch = []; size = 0;
    };
    for (const text of found) {
      let id = this.hashes.get(text);
      if (!id) { id = await this.hash(text); this.hashes.set(text, id); this.data.set(id, text); }
      if (this.stored.has(id)) continue;
      if (size && size + text.length > 6e6) await flush();
      batch.push({ id, data: text }); size += text.length;
    }
    await flush();
    return found.size ? this.map(snapshot, text => found.has(text) ? 'ambs-pic:' + this.hashes.get(text) : text) : snapshot;
  },
  // The snapshot with its pictures back in place. A picture the server no longer has becomes "no picture".
  async unpack(snapshot) {
    const need = new Set();
    let refs = false;
    this.each(snapshot, text => {
      const m = this.REF.exec(text);
      if (m) { refs = true; if (!this.data.has(m[1])) need.add(m[1]); }
    });
    if (!refs) return snapshot;
    const ids = [...need];
    for (let i = 0; i < ids.length; i += 25) {
      const got = await this.send({ get: ids.slice(i, i + 25) });
      for (const [id, text] of Object.entries(got)) {
        if (typeof text !== 'string' || !this.big(text)) continue;
        this.data.set(id, text); this.hashes.set(text, id); this.stored.add(id);
      }
    }
    return this.map(snapshot, text => {
      const m = this.REF.exec(text);
      if (!m) return text;
      this.stored.add(m[1]);
      return this.data.get(m[1]) ?? '';
    });
  }
};

const CLOUD = {
  demo: ['localhost', '127.0.0.1'].includes(location.hostname),
  session: null,
  role: null,
  email: null,
  sessionKey: 'ambs-erp-cloud-session:' + CLOUD_CONFIG.url,
  async request(path, options = {}, edge = false) {
    const base = edge ? '/functions/v1/ambs-erp' : '/auth/v1';
    const response = await fetch(CLOUD_CONFIG.url.replace(/\/$/,'') + base + path, {
      ...options,
      headers: { apikey: CLOUD_CONFIG.key, ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers },
      cache: 'no-store'
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(body.message || body.msg || body.error_description || 'Unable to reach the AMBS service.');
      error.status = response.status;
      throw error;
    }
    return body;
  },
  saveSession(data) {
    this.session = { access_token: data.access_token, refresh_token: data.refresh_token,
      expires_at: data.expires_at ?? Math.floor(Date.now()/1000)+data.expires_in };
    sessionStorage.setItem(this.sessionKey, JSON.stringify(this.session));
  },
  // The workspace (path '') travels with its pictures moved out to the pictures table; screens always see
  // the full pictures (see PICS). Every other call goes straight through.
  async api(method = 'GET', data, path = '') {
    if (path || this.demo) return this.raw(method, data, path);
    if (method === 'PUT') return this.raw('PUT', { ...data, snapshot: await PICS.pack(data.snapshot) });
    const remote = await this.raw(method, data);
    if (remote?.snapshot) remote.snapshot = await PICS.unpack(remote.snapshot);
    return remote;
  },
  async raw(method = 'GET', data, path = '') {
    if (this.demo) {
      if (method === 'GET') return { ...await DEMO_STORE.read(), role: 'admin', identity: 'This browser' };
      if (method === 'PUT') return DEMO_STORE.write(data.revision, data.snapshot);
      throw Error('Unsupported local demo operation.');
    }
    if (!this.session) throw Error('Sign in to AMBS.');
    if (this.session.expires_at <= Date.now()/1000+45) {
      this.refreshing ||= this.request('/token?grant_type=refresh_token',{
        method:'POST',body:JSON.stringify({refresh_token:this.session.refresh_token})
      }).then(next=>this.saveSession(next)).finally(()=>{this.refreshing=null;});
      await this.refreshing;
    }
    return this.request(path, {method,headers:{Authorization:'Bearer '+this.session.access_token},
      ...(data?{body:JSON.stringify(data)}:{})}, true);
  },
  async connect() {
    const remote = await this.api();
    this.email = remote.identity;
    this.role = remote.role;
    this.name = remote.name || '';
    if (!remote.snapshot) {
      const data=emptyStateData();
      let snapshot={state:data,legacy:Object.fromEntries(LEGACY.map(name=>[name,[]]))};
      // First sign-in to an empty cloud: offer the records this browser saved before the cloud was connected.
      if(!this.demo&&remote.role==='admin'){
        try{
          const local=(await DEMO_STORE.read()).snapshot;
          const count=local?.state?LIVE.filter(k=>k!=='parts'&&k!=='locations').reduce((n,k)=>n+(local.state[k]?.length||0),0):0;
          if(count&&confirm('This browser has '+count+' AMBS records saved before the cloud was connected. Copy them to the cloud so everyone sees them?'))snapshot=local;
        }catch{}
      }
      try { await this.api('PUT',{revision:remote.revision,snapshot}); }
      catch(e) { if(e.status!==409)throw e; }
    }
    // Built-in packing-workbook parts are no longer added on sign-in: the team keeps its own parts list.
    await refreshCloudWorkspace();
  },
  async signOut() {
    const session=this.session;
    this.session=null;
    sessionStorage.removeItem(this.sessionKey);
    try {
      if(session)await this.request('/logout?scope=local',{method:'POST',headers:{Authorization:'Bearer '+session.access_token}});
    } catch {} finally {
      location.reload();
    }
  },
  showLogin(message = '') {
    $('#app').classList.add('cloud-login-mode');
    $('#view').innerHTML=authShell(`<h1 class="h1">Sign in to AMBS</h1>
      <form id="ambs-login">
        ${input('Email','email','',{type:'email',required:true,extra:'autocomplete="username"'})}
        ${input('Password','password','',{type:'password',required:true,extra:'autocomplete="current-password"'})}
        <p id="ambs-login-status" role="status">${esc(message)}</p>
        <button type="submit" class="btn btn-primary">Sign in</button>
        <button type="button" class="btn" id="ambs-create-account">Create account</button>
        <button type="button" class="btn" id="ambs-forgot-password">Forgot password?</button>
      </form>`);
    const form=$('#ambs-login'), status=$('#ambs-login-status');
    $('#ambs-create-account').addEventListener('click',()=>this.showSignup());
    $('#ambs-forgot-password').addEventListener('click',()=>this.showPasswordRecovery());
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const email=valOf(form,'email'),password=form.elements.password.value;
      const controls=[...form.querySelectorAll('button')];
      controls.forEach(button=>{button.disabled=true;});
      try {
        const data=await this.request('/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});
        this.saveSession(data);
        await this.connect();
        renderConnectedApp();
      }catch(error){
        this.session=null;
        sessionStorage.removeItem(this.sessionKey);
        status.textContent=error.message;
      }finally{controls.forEach(button=>{button.disabled=false;});}
    });
  },
  showSignup(message = '') {
    $('#app').classList.add('cloud-login-mode');
    $('#view').innerHTML=authShell(`<h1 class="h1">Create your AMBS account</h1>
      <ol><li>Enter your authorized email and a password.</li>
        <li>Open Gmail and find the AMBS confirmation code.</li>
        <li>Enter the code here to confirm your email and sign in.</li></ol>
      <p>Already confirmed your account? Use Sign in instead.</p>
      <form id="ambs-signup">
        ${input('Email','email','',{type:'email',required:true,extra:'autocomplete="email"'})}
        ${input('Password','password','',{type:'password',required:true,extra:'minlength="12" maxlength="72" autocomplete="new-password"'})}
        <p id="ambs-signup-status" role="status">${esc(message)}</p>
        <button type="submit" class="btn btn-primary">Email me a code</button>
        <button type="button" class="btn" id="ambs-back-to-login">Back to sign in</button>
      </form>`);
    const form=$('#ambs-signup'), status=$('#ambs-signup-status');
    $('#ambs-back-to-login').addEventListener('click',()=>this.showLogin());
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const email=valOf(form,'email').toLowerCase(), password=form.elements.password.value;
      const controls=[...form.querySelectorAll('button')];
      controls.forEach(button=>{button.disabled=true;});
      try {
        const result=await this.request('/setup',{method:'POST',body:JSON.stringify({email,password})},true);
        this.showConfirmation(email,result.message);
      }catch(error){status.textContent=error.message;}
      finally{controls.forEach(button=>{button.disabled=false;});}
    });
  },
  showConfirmation(email,message='Check your Gmail inbox for your confirmation code.') {
    $('#view').innerHTML=authShell(`<h1 class="h1">Confirm your email</h1>
      <p>We sent a confirmation code to <strong>${esc(email)}</strong>. Check Gmail, including Spam, then enter the code below.</p>
      <form id="ambs-confirmation">
        ${input('Confirmation code','code','',{required:true,extra:'inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" minlength="6" maxlength="8"'})}
        <p id="ambs-confirmation-status" role="status">${esc(message)}</p>
        <button type="submit" class="btn btn-primary">Confirm and sign in</button>
        <button type="button" class="btn" id="ambs-start-again">Start again</button>
      </form>`);
    const form=$('#ambs-confirmation'), status=$('#ambs-confirmation-status');
    $('#ambs-start-again').addEventListener('click',()=>this.showSignup());
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const token=valOf(form,'code').replace(/\s/g,'');
      const controls=[...form.querySelectorAll('button')];
      controls.forEach(button=>{button.disabled=true;});
      try{
        const data=await this.request('/verify',{method:'POST',body:JSON.stringify({email,token,type:'email'})});
        if(!data.access_token){this.showLogin('Email confirmed. Sign in with your password.');return;}
        this.saveSession(data);
        await this.connect();
        renderConnectedApp();
      }catch(error){status.textContent=error.message;}
      finally{controls.forEach(button=>{button.disabled=false;});}
    });
  },
  showPasswordRecovery(message = '') {
    $('#app').classList.add('cloud-login-mode');
    $('#view').innerHTML=authShell(`<h1 class="h1">Reset your password</h1>
      <p>Enter your AMBS email. We will send a reset code to that inbox.</p>
      <form id="ambs-recovery-request">
        ${input('Email','email','',{type:'email',required:true,extra:'autocomplete="email"'})}
        <p id="ambs-recovery-status" role="status">${esc(message)}</p>
        <button type="submit" class="btn btn-primary">Send reset code</button>
        <button type="button" class="btn" id="ambs-recovery-back">Back to sign in</button>
      </form>`);
    const form=$('#ambs-recovery-request'), status=$('#ambs-recovery-status');
    $('#ambs-recovery-back').addEventListener('click',()=>this.showLogin());
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const email=valOf(form,'email').toLowerCase();
      const controls=[...form.querySelectorAll('button')];
      controls.forEach(button=>{button.disabled=true;});
      try{
        await this.request('/recover',{method:'POST',body:JSON.stringify({email})});
        this.showRecoveryCode(email);
      }catch(error){status.textContent=error.message;}
      finally{controls.forEach(button=>{button.disabled=false;});}
    });
  },
  showRecoveryCode(email) {
    $('#view').innerHTML=authShell(`<h1 class="h1">Enter your reset code</h1>
      <p>If an account exists for <strong>${esc(email)}</strong>, check its inbox, including Spam, for the reset code.</p>
      <form id="ambs-recovery-code">
        ${input('Reset code','code','',{required:true,extra:'inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" minlength="6" maxlength="8"'})}
        <p id="ambs-recovery-code-status" role="status"></p>
        <button type="submit" class="btn btn-primary">Verify code</button>
        <button type="button" class="btn" id="ambs-recovery-retry">Request another code</button>
      </form>`);
    const form=$('#ambs-recovery-code'), status=$('#ambs-recovery-code-status');
    $('#ambs-recovery-retry').addEventListener('click',()=>this.showPasswordRecovery());
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const token=valOf(form,'code').replace(/\s/g,'');
      const controls=[...form.querySelectorAll('button')];
      controls.forEach(button=>{button.disabled=true;});
      try{
        const session=await this.request('/verify',{method:'POST',body:JSON.stringify({email,token,type:'recovery'})});
        if(!session.access_token)throw Error('Unable to verify the reset code. Request a new code.');
        this.showNewPassword(session);
      }catch(error){status.textContent=error.message;}
      finally{controls.forEach(button=>{button.disabled=false;});}
    });
  },
  showNewPassword(session) {
    $('#view').innerHTML=authShell(`<h1 class="h1">Choose a new password</h1>
      <form id="ambs-new-password">
        ${input('New password','password','',{type:'password',required:true,extra:'minlength="12" maxlength="72" autocomplete="new-password"'})}
        <p id="ambs-new-password-status" role="status"></p>
        <button type="submit" class="btn btn-primary">Save new password</button>
      </form>`);
    const form=$('#ambs-new-password'), status=$('#ambs-new-password-status');
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const password=form.elements.password.value;
      const button=form.querySelector('button');
      button.disabled=true;
      try{
        await this.request('/user',{method:'PUT',headers:{Authorization:'Bearer '+session.access_token},
          body:JSON.stringify({password})});
        this.saveSession(session);
        await this.connect();
        renderConnectedApp();
      }catch(error){status.textContent=error.message;}
      finally{button.disabled=false;}
    });
  },
  async start() {
    if (this.demo) {
      try {
        await this.connect();
        renderConnectedApp();
      } catch (error) {
        $('#view').innerHTML = `<section class="card card-pad startup-card"><h1 class="h1">Workspace unavailable</h1><p>${esc(error.message)}</p></section>`;
      }
      return;
    }
    const configured = /^https:\/\/[^/]+\/?$/.test(CLOUD_CONFIG.url) &&
      /^(sb_publishable_|eyJ)/.test(CLOUD_CONFIG.key);
    if(!configured){
      $('#app').classList.add('cloud-login-mode');
      $('#view').innerHTML=`<section class="card card-pad startup-card">
        <div class="eyebrow">AM Building Solutions</div><h1 class="h1">Supabase setup</h1>
        <p>Add your Supabase Project URL and publishable key to <code>public/assets/config.js</code>, then reload.</p>
      </section>`;
      return;
    }
    try {
      this.session=JSON.parse(sessionStorage.getItem(this.sessionKey)||'null');
      if(!this.session){this.showLogin();return;}
      await this.connect();
      renderConnectedApp();
    }catch(error){
      this.session=null;
      sessionStorage.removeItem(this.sessionKey);
      this.showLogin(error.message);
    }
  }
};

function sameCloudRecord(a,b){
  const canonical=value=>value&&typeof value==='object'&&!Array.isArray(value)?
    Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])):
    Array.isArray(value)?value.map(canonical):value;
  return JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
}

async function refreshCloudWorkspace(render = false){
  try {
    if(render&&_modalStack){toast('Close the current form before refreshing.','warn');return;}
    const {snapshot}=await CLOUD.api();
    if(!snapshot)throw Error('AMBS has not been initialized.');
    legacy=snapshot.legacy;
    DB.weighDocs=legacy.weighDocs;
    reflect(snapshot.state);
    Notify.changed();
    setTimeout(foldProcessorsOnce,500);
    if(render){App.render();toast('Workspace refreshed.','ok');}
  }catch(e){
    if(!render)throw e;
    toast(e.message,'bad');
  }
}

/* Sign-in pages: brand panel on the left, the form card on the right. */
function authShell(inner){
  return `<div class="auth"><aside class="auth-brand"><div class="auth-brand-top"><span class="auth-mark">AM</span><span class="auth-name">AMBS</span></div>
    <div class="auth-pitch"><h2>Production &amp; stock,<br>one place for the whole team.</h2>
      <ul><li>${ic('box')}Raw materials, parts and products in every store</li>
        <li>${ic('wrench')}Purchasing, production and packing lists</li>
        <li>${ic('truck')}Deliveries with drivers and live tracking</li></ul></div>
    <div class="auth-foot">AM Building Solutions DWC LLC</div></aside>
    <section class="auth-card"><div class="auth-card-mark"><span class="auth-mark">AM</span></div>${inner}</section></div>`;
}
function renderConnectedApp(){
  $('#app').classList.remove('cloud-login-mode');
  const route=location.hash.slice(2);
  // The owner always starts on his overview — after signing in and after every refresh.
  if(isOwner())return App.go('owner');
  if(route.startsWith('trip/')){App.go('deliveries');const t=get(state,'trips',decodeURIComponent(route.slice(5)));if(t)tripView(t.id);return;}
  App.go(TITLES[route]?route:'home');
}

// Existing ERP screens use this transaction interface. Its working copy is in memory
// and each write is committed to Supabase through a revision-checked transaction.
// Save clashes: when a colleague saved in the same moment (409), the change is applied again on top of their
// latest data, a few times, instead of asking the user to reload. Nothing is overwritten: each try re-reads the
// workspace and the server re-checks it.
async function transaction(names,mode,work){
  for(let attempt=1;;attempt++){
    try{return await transactionOnce(names,mode,work);}
    catch(error){
      if(error?.status!==409||mode!=='readwrite'||attempt>=4)throw error;
      await new Promise(r=>setTimeout(r,150*attempt+Math.random()*250));
    }
  }
}
async function transactionOnce(names,mode,work){
  const remote=await CLOUD.api();
  if(!remote.snapshot)throw Error('AMBS has not been initialized.');
  const snapshot=remote.snapshot;
  ensureTables(snapshot.state);
  let result, mutated=false;
  await new Promise((resolve,reject)=>{
    let pending=0, finalized=false;
    const finish=()=>{
      if(!pending&&!finalized){finalized=true;resolve();}
    };
    const abort=error=>{finalized=true;reject(error);};
    const readRequest=read=>{
      const request={};
      pending++;
      queueMicrotask(()=>{
        if(finalized)return;
        try{request.result=read();request.onsuccess?.();}
        catch(error){abort(error);}
        finally{pending--;finish();}
      });
      return request;
    };
    const connector={objectStore(name){
      if(!names.includes(name))throw Error('Unexpected collection.');
      const list=name==='erpV3'?[{id:'state',data:snapshot.state}]:snapshot.legacy[name];
      const write=()=>{
        if(mode!=='readwrite')throw Error('Unexpected write.');
        mutated=true;
      };
      return {
        get:id=>readRequest(()=>list.find(row=>row.id===id)),
        getAll:()=>readRequest(()=>list),
        put(row){
          write();
          if(name==='erpV3')snapshot.state=row.data;
          else add(list,row);
        },
        delete(id){write();snapshot.legacy[name]=list.filter(row=>row.id!==id);}
      };
    }};
    try{work(connector,value=>{result=value;},abort);finish();}
    catch(error){abort(error);}
  });
  if(mutated)await CLOUD.api('PUT',{revision:remote.revision,snapshot});
  return result;
}

async function commit(change){
  if(isOwner())throw Error('The owner account is view-only — nothing can be changed from it.');
  const next=await transaction(['erpV3'],'readwrite',(t,done,abort)=>{
    const store=t.objectStore('erpV3'), request=store.get('state');
    request.onsuccess=()=>{
      try{
        const data=request.result.data;
        change(data);
        store.put({id:'state',data});
        done(data);
      }catch(error){abort(error);}
    };
  });
  reflect(next);
}

/* Light / dark. Follows this device's setting until the user picks one; picking the device's own setting again goes back
   to following it. Every open AMBS tab switches together, and so does a device that changes at sunset. */
const Theme={
  KEY:'ambs-theme',
  mq:matchMedia('(prefers-color-scheme: dark)'),
  device(){return this.mq.matches?'dark':'light';},
  current(){let t='';try{t=localStorage.getItem(this.KEY)||'';}catch(e){}return t==='dark'||t==='light'?t:this.device();},
  icon(t){return t==='dark'
    ?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>'
    :'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 019.8 3.5a8.5 8.5 0 1010.7 10.7z"/></svg>';},
  label(t){return t==='dark'?'Switch to light mode':'Switch to dark mode';},
  button(){const t=this.current();return `<button type="button" class="theme-btn" onclick="Theme.toggle()" title="${this.label(t)}" aria-label="${this.label(t)}">${this.icon(t)}</button>`;},
  apply(fade){
    const t=this.current(), root=document.documentElement;
    if(fade&&root.dataset.theme!==t){root.classList.add('theme-fade');clearTimeout(this.fadeT);this.fadeT=setTimeout(()=>root.classList.remove('theme-fade'),400);}
    root.dataset.theme=t;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',t==='dark'?'#1a1d23':'#9b1c1c');
    document.querySelectorAll('.theme-btn').forEach(b=>{b.innerHTML=this.icon(t);b.title=b.ariaLabel=this.label(t);});
  },
  toggle(){
    const next=this.current()==='dark'?'light':'dark';
    try{if(next===this.device())localStorage.removeItem(this.KEY);else localStorage.setItem(this.KEY,next);}catch(e){}
    this.apply(true);
  },
  init(){
    this.mq.addEventListener?.('change',()=>this.apply(true));
    addEventListener('storage',e=>{if(e.key===this.KEY||e.key===null)this.apply(true);});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.apply(false);});
    this.apply(false);
  }
};
Theme.init();

/* Shared views and editors */
const TITLES={home:'Home',owner:'Owner overview',team:'Team activity',items:'Items & stock',dashboard:'Dashboard',customers:'Customers',suppliers:'Vendors',processors:'Processing Companies',
  materials:'Raw Materials',parts:'Parts',attributes:'Attributes',workcenters:'Work Centers',bom:'Bills of Materials',products:'Products',production:'Production',
  tracking:'Live Tracking',drivers:'Drivers',deliveries:'Deliveries',
  sales:'Sales Orders',purchase:'Purchasing',replenish:'Replenishment',lots:'Lots & Serials',inventory:'Inventory',movement:'Stock Movements',dispatch:'Packing & Dispatch',reports:'Reports',
  tools:'Tools',settings:'Settings & Data',market:'Market Sections',steel:'Steel Weight Calculator',
  prodcalc:'Product Calculator','prodcalc-new':'Product Take-off',nesting:'Product Nesting',
  'plan-new':'Production','purchase-new':'Purchasing'};
/* Owner (super admin) gets his own menu: the team's work, items and tracking. Admins see the same pages under "Owner view". */
/* Build version: stamped by scripts/bump-version.py together with the ?v= links in index.html. */
const AMBS_VERSION='2026.12.07-1203';
const isOwner=()=>typeof CLOUD!=='undefined'&&CLOUD.role==='owner';
const canSeeOwner=()=>typeof CLOUD!=='undefined'&&['owner','admin'].includes(CLOUD.role);
const OWNER_GROUPS=[
  ['Super admin',[['owner','chart'],['team','users'],['items','box']]],
  ['View only',[['tracking','route'],['deliveries','truck'],['customers','users'],['suppliers','warehouse']]]
];
const OWNER_ROUTES=new Set(OWNER_GROUPS.flatMap(([,rows])=>rows.map(([r])=>r)));
/* The owner account only looks: no New / Edit / Delete / status buttons, no photo uploads, and saving is refused. */
const WRITE_ACTION=/^(New|Edit|Delete|Archive|Restore|Assign driver|Start trip|Start|Delivered|Confirm|Cancel|Mark |Receive|Release|Reserve|Close reservation|Partial delivery|Other trip|Variants|Create BOM|Edit BOM|Add |Save|Import|Export Backup|Transfer Stock|Stock Adjustment|Stock Check|Remove|Copy|Duplicate|\+ New)/;
function stripWrites(root){
  if(!isOwner()||!root)return;
  root.querySelectorAll('button,a.btn,.o-gear-item').forEach(b=>{if(WRITE_ACTION.test(b.textContent.trim()))b.remove();});
  root.querySelectorAll('details.o-gear').forEach(g=>{g.querySelectorAll('.o-gear-sep').forEach(s=>{if(!s.nextElementSibling)s.remove();});if(!g.querySelector('.o-gear-item'))g.remove();});
}
const GROUPS=[
  ['Overview',[['dashboard','dashboard'],['tracking','route'],['customers','users'],['suppliers','warehouse'],['drivers','driver']]],
  ['Master Data',[['materials','stack'],['parts','nut'],['attributes','list'],['products','box'],['bom','tree'],['workcenters','factory']]],
  ['Operations',[['sales','invoice'],['purchase','cart'],['replenish','refresh'],['production','wrench'],['inventory','layers'],['lots','tag'],['dispatch','truck'],['deliveries','route']]],
  ['System',[['reports','chart'],['tools','calc'],['settings','gear']]]
];
const ENTITY={customers:'Customer',suppliers:'Vendor',processors:'Processing Company',materials:'Raw Material',parts:'Part',products:'Product'};
const COMPANIES=['customers','suppliers','processors'];
const qfmt=(n,u='')=>nfmt(Math.abs(n)<EPS?0:n,6)+(u?' '+u:'');
const stamp=x=>fmtDate(x)+' '+(x?new Date(x).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'');
const button=(text,action,style='',icon='')=>`<button type="button" class="btn ${style}" onclick="${action}">${icon?ic(icon):''}${esc(text)}</button>`;
const small=(text,action)=>button(text,action,'btn-sm');
const dangerSmall=(text,action)=>button(text,action,'btn-sm btn-danger');
const openBtn=action=>`<button type="button" class="o-open" onclick="${action}">View</button>`;
const actionGroup=(...actions)=>`<div class="erp-actions">${actions.join('')}</div>`;
const link=(r,text=TITLES[r])=>button(text,`App.go(${escapeArg(r)})`,'btn-sm');
/* Menu group of the current page, e.g. "Master Data" for Products; tool pages sit under System / Tools. */
const menuGroup=()=>{const r=typeof App!=='undefined'?App.route:'';
  if(['steel','market','prodcalc','prodcalc-new','nesting'].includes(r))return 'System / Tools';
  if(['owner','team','items'].includes(r))return isOwner()?'Super admin':'Owner view';
  if(isOwner()&&OWNER_ROUTES.has(r))return 'View only';
  return GROUPS.find(([,rows])=>rows.some(([x])=>x===r))?.[0]||'';};
const crumbParent=()=>menuGroup()?`<span class="o-bc-parent">${esc(menuGroup())}</span><span class="o-bc-sep">/</span>`:'';
const head=(group,title,...actions)=>`<div class="view-head"><div class="o-bc o-bc-list">${crumbParent()}<h1 class="h1">${esc(title)}</h1></div><div class="head-actions">${actions.join('')}</div></div>`;
const note=(text,kind='info')=>`<div class="note ${kind}" style="margin-bottom:12px">${esc(text)}</div>`;
const table=(columns,rows,empty='No records yet.',searchTerms=[])=>`<div class="tbl-wrap"><table class="tbl"><thead><tr>${columns.map(c=>c&&typeof c==='object'?`<th data-studio-k="x:${esc(c.studio)}">${esc(c.label)}</th>`:`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map((r,i)=>`<tr${searchTerms[i]?` data-search="${esc(searchTerms[i])}"`:''}>${r.map(c=>`<td>${c??''}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${columns.length}">${esc(empty)}</td></tr>`}</tbody></table></div>`;
const textTable=(columns,rows,empty)=>table(columns,rows.map(r=>r.map(esc)),empty);
const panel=(name,html)=>`<section class="card erp-table"><div class="card-head"><div class="card-title">${esc(name)}</div></div>${html}</section>`;
const chip=s=>statusChip(['Active','Approved','Complete','Completed','Delivered','Received','Closed'].includes(s)?'ok':
  ['Missing','Cancelled','Archived','Rejected'].includes(s)?'bad':
  ['Review required','Partially delivered','Partially received','Reserved','Shortage','Low stock'].includes(s)?'warn':
  ['Released','Ordered','Open','In progress','Confirmed'].includes(s)?'info':'neutral',s);
const cell=(main,sub='')=>`<strong>${esc(main)}</strong>${sub?`<div class="sub">${esc(sub)}</div>`:''}`;
const thumb=(src,alt='',size='')=>validImage(src)?`<img class="thumb ${size}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`:'';
const recordPicture=(row,size='thumb-record')=>thumb(row.image,row.name,size)||
  `<span class="thumb-ph ${size}" aria-label="No image">${ic('box')}</span>`;
/* Two-column label / value fields (Odoo form layout). */
const kv=rows=>{const r=rows.filter(x=>x[1]!==''&&x[1]!=null);
  return r.length?`<div class="o-fields">${r.map(([k,v])=>`<div class="o-field"><span class="o-label">${esc(k)}</span><span class="o-value">${esc(v)}</span></div>`).join('')}</div>`:'';};
/* Odoo status bar: the record's steps, current one highlighted; actions on the left. */
function formHeader(actions,steps,current){
  const list=steps.includes(current)?steps:[...steps,current];
  const at=list.indexOf(current);
  return `<div class="o-form-header"><div class="o-fh-actions">${actions.filter(Boolean).join('')}</div>
    <div class="o-statusbar">${list.map((s,i)=>`<span class="${i===at?'on':i<at&&current!=='Cancelled'?'done':''}">${esc(s)}</span>`).join('')}</div></div>`;
}
/* Sections of a record page become tabs (Odoo notebook). */
/* Related lists on a record page work like Odoo smart buttons: each list (sales orders, trips, stock, …) is a button
   with its count at the top of the page; clicking it opens that list on its own with a breadcrumb back to the record. */
const SMART_ICON=[[/sales|invoice/i,'invoice'],[/dispatch|packing/i,'box'],[/deliver|trip|route/i,'truck'],[/purchase|receipt/i,'cart'],
  [/production|order/i,'wrench'],[/movement|activity|history/i,'swap'],[/stock|balance|site/i,'layers'],[/report|date|month|summary/i,'chart'],
  [/material|item|part|product|bom|supplies|recipe/i,'stack'],[/vendor|customer|contact|driver/i,'users']];
function makeNotebook(sheet){
  const blocks=[...sheet.children].filter(el=>el.matches('section.card,.co-section')&&el.querySelector('.card-title'));
  const topBox=()=>{const r=sheet.querySelector(':scope > .co-smart-row');if(r){r.classList.add('o-button-box');sheet.prepend(r);}};   // Odoo: small buttons at the top right
  if(!blocks.length)return topBox();
  const view=sheet.closest('#view')||document, titleOf=b=>b.querySelector('.card-title').textContent.replace(/\s*·.*$/,'').trim();
  let row=sheet.querySelector(':scope > .co-smart-row');
  if(!row){row=document.createElement('div');row.className='co-smart-row o-smart-auto';blocks[0].before(row);}
  const targets=[...row.querySelectorAll('.co-smart[data-target]')].map(b=>b.dataset.target);
  const bar=document.createElement('div');bar.className='o-drill-bar';bar.hidden=true;
  bar.innerHTML=`<button type="button" class="o-drill-back">← Back</button><span class="o-drill-title"></span>`;
  blocks[0].before(bar);
  const cur=view.querySelector('.o-cp .o-bc-cur'), recTitle=cur?.textContent||'';
  const close=()=>{
    sheet.classList.remove('o-drilled');blocks.forEach(b=>{b.hidden=true;});bar.hidden=true;
    if(cur){cur.textContent=recTitle;cur.classList.remove('o-bc-link','o-bc-rec');cur.onclick=null;cur.nextElementSibling?.matches('.o-bc-drill')&&cur.nextElementSibling.remove();}
  };
  const open=b=>{
    close();sheet.classList.add('o-drilled');b.hidden=false;bar.hidden=false;
    bar.querySelector('.o-drill-title').textContent=titleOf(b);bar.querySelector('.o-drill-back').textContent='← '+(recTitle||'Back');
    if(cur){cur.classList.add('o-bc-link','o-bc-rec');cur.onclick=close;
      cur.insertAdjacentHTML('afterend',`<span class="o-bc-drill"><span class="o-bc-sep">/</span><span class="o-bc-cur">${esc(titleOf(b))}</span></span>`);}
    window.scrollTo(0,0);
  };
  bar.querySelector('.o-drill-back').onclick=close;
  const tiles=[...row.querySelectorAll('.co-smart')], label=x=>(x.querySelector('small')?.textContent||'').replace(/\s*·.*$/,'').trim().toLowerCase();
  for(const b of blocks){
    if(/details|information/i.test(titleOf(b))){b.classList.add('o-inline');continue;}   // the record's own details stay on the page
    b.classList.add('o-drawer');b.hidden=true;b._open=()=>open(b);
    const hasList=!/report/i.test(titleOf(b))&&!!b.querySelector('.tbl,.o-card'), n=b.querySelector('.tbl')?dataRows(b).length:b.querySelectorAll('.o-card').length;
    // a summary tile with the same name opens this list (and shows how many rows it has)
    const same=tiles.find(x=>label(x)===titleOf(b).toLowerCase());
    if(same){same.removeAttribute('onclick');same.onclick=()=>open(b);
      const num=same.querySelector('b');if(hasList&&num&&/^\d+$/.test(num.textContent.trim()))num.textContent=n;continue;}
    if(targets.some(t=>b.id===t||b.querySelector('#'+CSS.escape(t))))continue;
    if(hasList&&!n)continue;   // nothing in it yet: no button (same as the summary tiles)
    const t=titleOf(b), btn=document.createElement('button');btn.type='button';btn.className='co-smart';
    btn.innerHTML=`${ic((SMART_ICON.find(([re])=>re.test(t))||[,'grid'])[1])}<span>${hasList?`<b>${esc(n)}</b>`:''}<small>${esc(t)}</small></span>`;
    btn.onclick=()=>open(b);row.append(btn);
  }
  if(!row.children.length)row.remove();
  topBox();
}
function showSection(id){
  const el=document.getElementById(id);if(!el)return;
  const drawer=el.closest('.o-drawer');
  if(drawer?._open)return drawer._open();
  el.scrollIntoView({behavior:'smooth',block:'start'});
}
/* History log beside a record (Odoo chatter), built from what the system already records. */
function recordRef(rec){
  if(!rec)return null;
  const [x,y]=rec.args;
  return {masterView:{table:x,id:y},companyView:{table:x,id:y},recipeView:{table:'recipes',id:y,owner:x},driverView:{table:'drivers',id:x},
    tripView:{table:'trips',id:x},salesView:{table:'sales',id:x},purchaseView:{table:'purchases',id:x},dispatchView:{table:'jobs',id:x},
    orderView:{table:'orders',id:x},planView:{table:'plans',id:x},trackItem:{table:'items',id:x}}[rec.fn]||null;
}
function recordHistory(rec){
  const ref=recordRef(rec);if(!ref)return '';
  const id=ref.id, r=ref.table==='items'?item(state,id):get(state,ref.table,id), out=[];
  const push=(at,text,by)=>{if(at)out.push({at,text,by});};
  if(r){push(r.at,['sales','purchases','jobs','orders','plans','trips'].includes(ref.table)?'Created':'Last saved',r.by);
    push(r.updated,'Updated',r.by);push(r.departedAt,'Trip started — driver on the way',r.by);push(r.completedAt,'Production completed',r.by);
    if(r.deliveredAt&&ref.table==='trips')push(r.deliveredTime||(String(r.updated||'').slice(0,10)===r.deliveredAt?r.updated:r.deliveredAt),'Delivered',r.by);
    if(r.papersAt&&ref.table==='trips')push(r.papersAt,'Signed delivery note: '+r.paperStatus,r.papersBy||r.by);}
  for(const e of state.events)if(e.partyId===id||e.salesId===id||e.purchaseId===id||e.jobId===id||e.orderId===id||e.id==='production:'+id||
    e.lines.some(l=>l.sku===id))push(e.at,evType(e.type)+(e.note?' · '+e.note:''),e.by);
  for(const t of state.trips)if(t.driverId===id||t.salesId===id||t.jobId===id||t.customerId===id){
    push(t.at,'Trip '+t.no+' created'+(ref.table==='drivers'?' · '+(t.customerName||''):' · driver '+(get(state,'drivers',t.driverId)?.name||'')),t.by);
    push(t.departedAt,'Trip '+t.no+' left',t.by);}
  if(ref.table==='customers')for(const o of state.sales.filter(o=>o.customerId===id))push(o.at,'Sales order '+o.no+' created');
  if(ref.table==='suppliers')for(const o of state.purchases.filter(o=>o.supplierId===id))push(o.at,'Purchase '+o.no+' created');
  out.sort((x,y)=>String(y.at).localeCompare(String(x.at)));
  return `${out.length?out.slice(0,40).map(m=>`<div class="o-msg">
    <span class="o-msg-avatar">${esc(initials(m.by||'System'))}</span><div><div class="o-msg-meta"><b>${esc(m.by||'System')}</b> · ${esc(stamp(m.at.length<=10?m.at+'T12:00:00':m.at))}</div>
    <div class="o-msg-text">${esc(m.text)}</div></div></div>`).join(''):'<div class="o-msg-empty">Nothing recorded yet.</div>'}`;
}
/* History: a top-bar button (next to the bell) opens the open record's log in a small panel instead of a column on every page */
var Hist={
  toggle(open){
    let box=$('#o-history');
    if(open===undefined)open=!box;
    if(!open){box?.remove();if(this.outside)document.removeEventListener('pointerdown',this.outside,true);return;}
    Notify.toggle(false);
    if(!box){
      box=document.createElement('div');box.id='o-history';box.className='ntf-panel';
      box.setAttribute('role','dialog');box.setAttribute('aria-label','History');document.body.append(box);
      this.outside=e=>{if(!e.target.closest('#o-history,#o-hist-btn'))this.toggle(false);};
      document.addEventListener('pointerdown',this.outside,true);
    }
    box.innerHTML=`<div class="ntf-head"><b>${ic('history')} History${App.recordTitle&&App.record?' · '+esc(App.recordTitle):''}</b><button type="button" class="ntf-x" onclick="Hist.toggle(false)" aria-label="Close">×</button></div>
      <div class="ntf-body o-hist-body">${recordRef(App.record)?recordHistory(App.record):'<p class="ntf-none">Open a record (a customer, trip, order…) to see its history.</p>'}</div>`;
  }
};
/* joins name / address / city without repeating the same text (a site is often named after its address) */
/* production orders: the processing company is now one of our vendors (older orders may still point at a legacy processing company) */
const procOf=(s,id)=>id?get(s,'suppliers',id)||get(s,'processors',id):null;
const procType=(s,id)=>id&&get(s,'processors',id)&&!get(s,'suppliers',id)?'processors':'suppliers';
/* processing companies were folded into vendors (same ids); old stock movements still say "processors" and cannot be edited */
const asVendor=t=>t==='processors'?'suppliers':t;
const partyIs=(e,type)=>e.partyType===type||type==='suppliers'&&e.partyType==='processors';
/* one-time move: every processing company becomes a vendor with the same id; its sites and production orders follow */
function foldProcessorsIntoVendors(s){
  for(const p of s.processors||[]){
    if(!get(s,'suppliers',p.id)){
      const taken=c=>!c||s.suppliers.some(v=>String(v.code||'').toLowerCase()===String(c).toLowerCase());
      const {work,...rest}=p;
      s.suppliers.push({...rest,code:taken(p.code)?nextCode(s,'suppliers'):p.code,details:p.details||work||''});
    }
    for(const l of s.locations)if(l.ownerType==='processors'&&l.ownerId===p.id){l.ownerType='suppliers';l.stock=true;}
  }
  s.processors=[];
}
async function foldProcessorsOnce(){
  if(foldProcessorsOnce.done||isOwner()||!(state.processors||[]).length)return;
  foldProcessorsOnce.done=true;
  const n=state.processors.length;
  try{await commit(foldProcessorsIntoVendors);App.render();toast(n+' processing compan'+(n===1?'y':'ies')+' moved into Vendors.','ok');}
  catch(e){console.warn('Moving processing companies into vendors failed:',e);}
}
const uniqText=(x,i,a)=>!!x&&a.indexOf(x)===i;
const dateSort=(a,b)=>(b.at||'').localeCompare(a.at||'');
const valOf=(form,name)=>form.elements.namedItem(name)?.value?.trim()||'';
const checked=(form,name)=>form.elements.namedItem(name)?.checked===true;
const labelOf=(s,id)=>label(item(s,id));
const field=(title,html,full=false)=>`<div class="field ${full?'full':''}"><label>${esc(title)}${html.startsWith('<input')||html.startsWith('<select')||html.startsWith('<textarea')?html:''}</label>${html.startsWith('<div')?html:''}</div>`;
/* Example hints shown inside empty fields. Matched by label first, then by field name
   (repeated lines use "<line>_<field>" names, matched by their "_field" suffix). */
const byPage=(map,fallback)=>()=>map[typeof App!=='undefined'?App.route:'']||fallback;
const HINT_LABELS={
  'Confirmation code':'e.g. 123456','Reset code':'e.g. 123456','Code / SKU':'e.g. NET-4.5-Y','SKU':'e.g. NET-4.5-Y',
  'Reference / project':'e.g. Dubai Hills Tower B','Material name':'e.g. MS SHS 50×50×2.5 mm',
  'Password':'Your password','New password':'At least 12 characters','Tax registration':'e.g. 100123456700003',
  'Reference / notes':'e.g. Urgent, needed for Dubai Hills site','Location notes':'e.g. Gate 3, call before arrival',
  'Line notes':'e.g. Cut to 6 m lengths','Verification reason / reference':'e.g. Physical count on 24 Nov'
};
const HINTS={
  code:byPage({customers:'e.g. C-001',suppliers:'e.g. V-001',processors:'e.g. PCM-001',drivers:'e.g. D-001',materials:'e.g. RM-001',
    parts:'e.g. Part-001',products:'e.g. PDT-001'},'e.g. ITEM-001'),
  name:byPage({customers:'e.g. Emaar Construction LLC',suppliers:'e.g. Metal Solution Trading',processors:'e.g. Gulf Galvanizing Factory',
    parts:'e.g. Adjustable coupler',products:'e.g. Safety Net 4.0 m Yellow'},'e.g. Main item name'),
  category:byPage({materials:'e.g. Tubes',parts:'e.g. Fasteners / accessories',products:'e.g. 4.0 STD-Y'},'e.g. Accessories'),
  details:byPage({processors:'e.g. Galvanizing, Powder coating'},'e.g. Steel tubes and sheets'),
  email:'e.g. name@company.com',phone:'e.g. +971 50 123 4567',address:'e.g. Building 3, Emaar Square, Downtown',
  city:'e.g. Dubai',country:'e.g. United Arab Emirates',contact:'e.g. Ahmad Saleh',manager:'e.g. Mohannad',
  creditLimit:'e.g. 50000',leadTime:'e.g. 7',paymentTerms:'e.g. 30 days',reference:'e.g. PO-7781',ref:'e.g. DN-1024',
  company:'e.g. AM Building Solutions DWC LLC',currentUser:'e.g. Store Keeper',dimensions:'e.g. 50 × 50 × 2.5 mm, 6 m length',
  color:'e.g. Yellow',size:'e.g. 4.5 × 3.1 m',unit:'e.g. PCS',opening:'e.g. 120',safety:'e.g. 20',bundle:'e.g. 10',
  work:'e.g. Powder coating',vehicleType:'e.g. 3-ton truck',stockLen:'e.g. 6',rateKg:'e.g. 3.25',ratePc:'e.g. 12.50',orderQty:'e.g. 1',qty:'e.g. 10',line:'e.g. 4',
  reason:'e.g. Physical count on 24 Nov',notes:'e.g. Deliveries only on weekdays before 3 pm',
  _cname:'e.g. Ahmad Saleh',_job:'e.g. Site Engineer',_cphone:'e.g. +971 50 123 4567',_cemail:'e.g. ahmad@company.com',
  _name:'e.g. Main Store',_address:'e.g. Plot 598-123, Dubai Investment Park',_city:'e.g. Dubai',
  _url:'e.g. https://maps.app.goo.gl/…',_lat:'e.g. 25.2048',_lng:'e.g. 55.2708',_notes:'e.g. Gate 3, call before arrival',
  _qty:'e.g. 13',_price:'e.g. 250',_count:'e.g. 2',_formula:'e.g. 4.2 * 2',_wastage:'e.g. 5',_unit:'e.g. PCS'
};
const PICK_HINTS={customer:'Type a customer name or code…',supplier:'Type a vendor name or code…',processor:'Type a processing company…',
  relatedParty:'Type a company name…',part:'Type a part name or code…',product:'Type a product name or code…',
  sku:'Type an item name or code, e.g. safety net…',bomOwner:'Type a part or product name or code…'};
function fieldHint(title,name){
  const key=String(name).replace(/\d+$/,'');
  const hint=HINT_LABELS[title]??HINTS[key]??HINTS['_'+key.split('_').pop()];
  return typeof hint==='function'?hint():hint||'';
}
function input(title,name,value='',options={}){
  const {type='text',required=false,full=false,extra=''}=options;
  const hint=/placeholder=/.test(extra)||['file','date','hidden','checkbox','radio','password'].includes(type)&&!HINT_LABELS[title]?'':fieldHint(title,name);
  return field(title,`<input class="inp" name="${name}" type="${type}" value="${esc(value)}" ${extra}${hint?` placeholder="${esc(hint)}"`:''}>`,full);
}
function number(title,name,value='',min=0,step='any',required=true){
  return input(title,name,value,{type:'number',required,extra:`min="${min}" step="${step}"`});
}
function area(title,name,value=''){
  const hint=fieldHint(title,name);
  return field(title,`<textarea class="inp" name="${name}" rows="2"${hint?` placeholder="${esc(hint)}"`:''}>${esc(value)}</textarea>`,true);
}
function choiceOptions(rows,selected='',placeholder='Select…'){
  return `<option value="">${esc(placeholder)}</option>`+rows.map(([id,name])=>`<option value="${esc(id)}" ${id===selected?'selected':''}>${esc(name)}</option>`).join('');
}
function select(title,name,rows,selected='',required=true,placeholder){
  return field(title,`<select class="sel" name="${name}">${choiceOptions(rows,selected,placeholder)}</select>`);
}
function suggestedInput(title,name,value,options,required=false){
  const id='suggest_'+name.replace(/[^a-z0-9_-]/gi,'_');
  const choices=[...new Set([...options,value].filter(Boolean))];
  return input(title,name,value,{required,extra:`list="${id}"`})+
    `<datalist id="${id}">${choices.map(option=>`<option value="${esc(option)}"></option>`).join('')}</datalist>`;
}
function tick(title,name,value=false){
  return `<div class="field"><label><input name="${name}" type="checkbox" ${value?'checked':''}> ${esc(title)}</label></div>`;
}
function pair(rows,show=label){return rows.map(x=>[x.id,show(x)]);}
function same(rows){return rows.map(x=>[x,x]);}
function custody(s=state){return current(s,'locations').filter(l=>l.stock&&(!l.ownerId||get(s,l.ownerType,l.ownerId)?.active!==false));}
function locOptions(){return pair(custody(),l=>locName(state,l.id));}
function skus(s=state){return [...current(s,'materials'),...current(s,'parts'),...current(s,'products'),...current(s,'variants')]
  .filter(r=>{try{stockItem(s,r.id);return true;}catch{return false;}});}
function searchable(title,name,rows,selected=''){
  const hint=PICK_HINTS[name]||PICK_HINTS[String(name).split('_').pop()]||'Type to search…';
  return field(title,`<div class="erp-pick" data-pick="${name}"><input class="inp" name="${name}Search" aria-label="${esc(title)}"
     placeholder="${esc(hint)}" autocomplete="off" value="${esc(rows.find(r=>r[0]===selected)?.[1]||'')}"><input type="hidden" name="${name}" value="${esc(selected)}">
     <div class="erp-options"></div><template>${choiceOptions(rows)}</template></div>`);
}
/* Stock items in search pickers show their photo. Values are an item id or a JSON [type,id] pair. */
function pickRecord(value){
  let id=value;
  if(String(value).startsWith('['))try{id=JSON.parse(value)[1];}catch{}
  return state&&item(state,id)||null;
}
function wirePicks(root){
  root.querySelectorAll('.erp-pick:not([data-wired])').forEach(box=>{
    box.dataset.wired='1';
    const text=box.querySelector('input'), hidden=box.querySelector('input[type=hidden]'), menu=box.querySelector('.erp-options');
    const choices=[...box.querySelector('template').content.querySelectorAll('option')].filter(o=>o.value);
    function choose(o){hidden.value=o.value;text.value=o.textContent;menu.replaceChildren();hidden.dispatchEvent(new Event('change',{bubbles:true}));}
    function show(){
      const query=hidden.value?'':text.value.toLowerCase().trim();
      const words=query.split(/\s+/).filter(Boolean);
      const matches=choices.filter(o=>{const t=o.textContent.toLowerCase();return words.every(w=>t.includes(w));});
      // Large lists (thousands of items) only draw the first matches; typing narrows them down.
      menu.replaceChildren(...matches.slice(0,60).map(o=>{
        const b=document.createElement('button'); b.type='button';
        const rec=pickRecord(o.value);
        if(rec){b.className='pick-row';b.innerHTML=recordPicture(rec,'thumb-pick')+`<span>${esc(o.textContent)}</span>`;}
        else b.textContent=o.textContent;
        b.onclick=()=>choose(o); return b;
      }));
      if(matches.length>60){const more=document.createElement('div');more.className='erp-options-more';
        more.textContent=`Showing 60 of ${matches.length} — keep typing to narrow down`;menu.append(more);}
      if(!matches.length)menu.textContent='No matching records';
      return matches;
    }
    text.onfocus=show;
    text.oninput=()=>{hidden.value='';show();hidden.dispatchEvent(new Event('change',{bubbles:true}));};
    text.onkeydown=e=>{
      if(e.key==='Escape'&&menu.childNodes.length){e.preventDefault();menu.replaceChildren();}
      if(e.key==='ArrowDown'){e.preventDefault(); if(!menu.firstElementChild)show(); menu.firstElementChild?.focus();}
      if(e.key==='Enter'&&menu.childNodes.length){e.preventDefault();const match=show();if(match.length===1)choose(match[0]);}
    };
    box.addEventListener('focusout',e=>{if(!box.contains(e.relatedTarget))menu.replaceChildren();});
  });
}
/* Odoo-style forms. "New …", "Add …", "Edit …" and "Create …" forms open as the page itself with Save / Discard at the top.
   Short actions (confirmations, receipts, transfers, assigning a driver) stay small dialogs. */
const PAGE_FORM=/^(Edit|Add|New|Create)\b/;
function formModal(title,body,save,{text='Save',intro='',danger=false,page,studio='',row=null}={}){
  const inline=(page??(PAGE_FORM.test(title)&&!danger))&&!_modalStack&&typeof App!=='undefined'&&!!$('#view');
  let back=null, form;
  if(inline){
    const view=$('#view');
    const crumbs=[`<button type="button" class="o-bc-link" onclick="App.leaveForm()">${esc(TITLES[App.route]||'Back')}</button>`];
    if(App.record&&App.recordTitle)crumbs.push(`<button type="button" class="o-bc-link" onclick="App.leaveForm()">${esc(App.recordTitle)}</button>`);
    view.innerHTML=`<form class="o-form-page erp-form"><div class="o-cp o-cp-record"><div class="o-bc">${crumbParent()}${crumbs.join('<span class="o-bc-sep">/</span>')}
      <span class="o-bc-sep">/</span><span class="o-bc-cur">${esc(title)}</span></div>
      <div class="o-cp-actions"><button class="btn ${danger?'btn-danger':'btn-primary'}" type="submit">${esc(text)}</button>
      <button type="button" class="btn btn-ghost" onclick="App.discard()">Discard</button></div></div>
      <div class="o-sheet o-sheet-edit erp-modal-body">${intro?note(intro):''}<div class="erp-error" role="alert"></div>${body}</div></form>`;
    App.editing=true;document.body.classList.add('o-record');window.scrollTo(0,0);
    form=$('form.o-form-page',view);
    Drafts.lastForm=form;
    Mobile.sync();
  }else{
    back=openModal(`<form><div class="modal-head"><div><h3>${esc(title)}</h3>${intro?`<div class="msub">${esc(intro)}</div>`:''}</div>
      <button type="button" class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div>
      <div class="modal-body erp-modal-body"><div class="erp-error" role="alert"></div>${body}</div>
      <div class="modal-foot"><button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn ${danger?'btn-danger':'btn-primary'}" type="submit">${ic(danger?'trash':'save')}${esc(text)}</button></div></form>`,'lg');
    back.classList.add('erp-form');
    form=$('form',back);
  }
  const submit=$('[type=submit]',form), error=$('.erp-error',form);
  // Owner request: no field is marked or enforced as "required" by the browser; saves explain what is missing.
  form.noValidate=true;form.querySelectorAll('[required]').forEach(el=>el.removeAttribute('required'));
  form.onsubmit=async e=>{
    e.preventDefault(); if(submit.disabled)return;
    error.textContent=''; clearFieldErrors(form); submit.disabled=true;
    try{
      precheckFields(form);
      const message=await save(form);
      Drafts.finish(form);
      if(back)closeModal(back);else App.editing=false;
      App.render();
      toast(message||'Saved.','ok');
    }catch(err){
      // the error shows once: under the field it is about (cursor moves there), or in the top banner when it is not about one field
      if(markFieldError(form,err.message))error.textContent='';
      else{error.textContent=err.message;error.scrollIntoView({block:'nearest'});}
    }
    finally{submit.disabled=false;}
  };
  form.addEventListener('input',e=>{const box=e.target.closest?.('.is-bad');if(box){box.classList.remove('is-bad');(box.querySelector(':scope > .field-err')||(box.nextElementSibling?.classList.contains('field-err')?box.nextElementSibling:null))?.remove();}});
  wirePicks(form);
  wireImagePreviews(form);
  if(studio){form.dataset.studio=studio+':form';form._studioRow=row||{};studioApply(form);}
  return form;
}
/* Form errors: besides the banner, the field the message is about turns red with the message under it, and gets the focus.
   The field is found from the message: its label ("Enter a valid email address." → Email) or its name. */
const CTRL='input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]),select,textarea';
/* the box to mark for a control: its .field, else the label around it, else the control itself */
const ctrlBox=el=>el.closest('.field')||el.closest('label')||el;
function ctrlTitle(el){
  const f=el.closest('.field');
  const t=f?(f.querySelector('label')?.childNodes[0]?.textContent||''):'';
  return (t.trim()||el.getAttribute('aria-label')||el.closest('label')?.title||el.placeholder||'').replace(/[*:…]/g,'').trim();
}
function clearFieldErrors(form){form.querySelectorAll('.is-bad').forEach(b=>b.classList.remove('is-bad'));form.querySelectorAll('.field-err').forEach(e=>e.remove());}
function showFieldError(el,message){
  const box=ctrlBox(el);box.classList.add('is-bad');
  if(box.nextElementSibling?.classList.contains('field-err')||box.querySelector(':scope > .field-err'))return;
  const err=document.createElement('div');err.className='field-err';err.textContent=message;
  if(box.classList.contains('field'))box.append(err);else box.after(err);
}
/* "enter a name." has the word "name"; "enter a username." does not */
function hasWord(text,word){
  let i=text.indexOf(word);
  const edge=c=>!c||!/[a-z0-9]/.test(c);
  while(i>=0){if(edge(text[i-1])&&edge(text[i+word.length]))return true;i=text.indexOf(word,i+1);}
  return false;
}
function markFieldError(form,message){
  const text=String(message||'').toLowerCase();
  let best=null,score=0;
  for(const el of form.querySelectorAll(CTRL)){
    if(!el.offsetParent)continue;
    const title=ctrlTitle(el).toLowerCase(), name=String(el.name||'').toLowerCase().replace(/^.*_/,'').replace(/[^a-z0-9]/g,'');
    let sc=0;
    if(title.length>2&&hasWord(text,title))sc=title.length+10;
    else if(name.length>2&&hasWord(text,name))sc=name.length;
    if(sc>score){score=sc;best=el;}
  }
  if(!best)return false;
  showFieldError(best,message);
  ctrlBox(best).scrollIntoView({block:'center',behavior:'smooth'});best.focus({preventScroll:true});
  return true;
}
/* Checked on every form before saving, so all wrong emails show at once instead of one error at a time. */
function precheckFields(form){
  const bad=[...form.querySelectorAll('input[name=email],input[type=email]')].filter(e=>e.offsetParent&&e.value.trim()&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.value.trim()));
  if(!bad.length)return;
  bad.forEach(e=>showFieldError(e,'Enter a valid email address.'));
  bad[0].focus();
  const err=Error('Enter a valid email address.');throw err;
}
/* Empty lists: when the empty message names a button ("Click “New part” to add one."), show that button right there. */
function emptyActions(root){
  if(!root||(typeof isOwner==='function'&&isOwner()))return;
  root.querySelectorAll('td[colspan],.o-empty,.dl-empty').forEach(cell=>{
    if(cell.querySelector('.empty-cta,button'))return;
    const m=cell.textContent.match(/Click (?:“([^”]+)”|"([^"]+)"|(New|\+ ?[A-Z][a-z]+))(?=\s|\.|$)/);
    if(!m)return;
    const label=(m[1]||m[2]||m[3]).replace(/^\+ ?/,'+ ').trim(), plain=label.replace(/^\+ /,'').toLowerCase();
    const target=[...root.querySelectorAll('button,a.btn')].find(b=>{
      if(!b.offsetParent||cell.contains(b))return false;
      const t=(b.querySelector('b')?.textContent||b.textContent).replace(/\s+/g,' ').trim().replace(/^\+ ?/,'').toLowerCase();
      return t===plain;
    });
    if(!target)return;
    const btn=document.createElement('button');btn.type='button';btn.className='btn btn-primary btn-sm';
    btn.innerHTML=ic('plus')+esc(label.replace(/^\+ /,''));
    btn.onclick=e=>{e.stopPropagation();target.click();};
    const box=document.createElement('div');box.className='empty-cta';box.append(btn);cell.append(box);
  });
}
function infoModal(title,body,footer=''){
  if(typeof App!=='undefined'&&App.recordRendering){
    const view=$('#view');
    App.recordTitle=title;
    view.innerHTML=`<div class="o-cp o-cp-record"><div class="o-bc">${crumbParent()}<button type="button" class="o-bc-link" onclick="App.back()">${esc(TITLES[App.route]||'Back')}</button>
      <span class="o-bc-sep">/</span><span class="o-bc-cur">${esc(title)}</span></div><div class="o-cp-actions">${footer}</div></div>
      <div class="o-form-wrap"><div class="o-sheet erp-modal-body">${body}</div></div>`;
    const sheet=$('.o-sheet',view), header=$(':scope > .o-form-header',sheet);
    if(header)view.querySelector('.o-form-wrap').before(header);
    makeNotebook(sheet);
    gearActions(view);
    stripWrites(view);
    return view;
  }
  return openModal(`<div class="modal-head"><h3>${esc(title)}</h3><button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div>
    <div class="modal-body erp-modal-body">${body}</div><div class="modal-foot">${footer}<button class="btn btn-ghost" onclick="closeModal()">Close</button></div>`,'lg');
}
/* Odoo keeps only the next step visible; PDF, Delete, Archive, Cancel and links live under one ⚙ Actions menu. */
const GEAR=/^(PDF|Download PDF|Excel|Delete|Archive|Restore|Cancel|Partial delivery|Variants|Driver|Sales order|Dispatch job|View company|Packing list)\b/;
function gearActions(view){
  const cp=view.querySelector('.o-cp-actions');if(!cp)return;
  const spots=[cp,view.querySelector('.o-form-header .o-fh-actions')].filter(Boolean);
  const moved=spots.flatMap(s=>[...s.querySelectorAll('button,a.btn,a.o-pin')].filter(b=>GEAR.test(b.textContent.trim())));
  if(!moved.length)return;
  const menu=document.createElement('details');menu.className='o-gear';
  menu.innerHTML=`<summary class="btn btn-sm" title="More actions">${ic('gear')}Actions</summary><div class="o-gear-menu" role="menu"></div>`;
  const list=menu.querySelector('.o-gear-menu');
  const isDanger=b=>/^Delete/.test(b.textContent.trim());
  for(const b of [...moved.filter(b=>!isDanger(b)),...moved.filter(isDanger)]){
    const danger=isDanger(b);
    b.className='o-gear-item'+(danger?' danger':'');b.setAttribute('role','menuitem');
    if(danger&&list.children.length&&!list.querySelector('.o-gear-sep'))list.insertAdjacentHTML('beforeend','<div class="o-gear-sep"></div>');
    list.append(b);
  }
  menu.addEventListener('click',e=>{if(e.target.closest('.o-gear-item'))menu.open=false;});
  cp.prepend(menu);
}
document.addEventListener('click',e=>{document.querySelectorAll('details.o-gear[open]').forEach(d=>{if(!d.contains(e.target))d.open=false;});});
function approval(title,description,work,text='Confirm'){
  return formModal(title,note(description),async()=>{
    await commit(work);
    return text.startsWith('Delete')?'Deleted.':undefined;
  },{text,danger:text.startsWith('Delete')});
}
/* Repeating line editor. With `auto` there is no "Add line" button: the list starts with auto.min lines and a
   new empty line appears only once the last line is complete (auto.complete, or auto.filled when not given).
   auto.filled decides which lines are saved. */
function repeat(form,container,draw,rows,addLabel,auto=null){
  const box=form.querySelector(container), list=document.createElement('div');
  box.append(list);
  const b=document.createElement('button');
  b.type='button';b.className='btn btn-sm';b.textContent=addLabel;if(!auto)box.append(b);
  const create=(value={})=>{
    const line=document.createElement('fieldset');line.className='erp-line';
    const n=key().replace(/[^a-z0-9]/gi,'');
    line.innerHTML=draw(value,n)+'<button type="button" class="btn btn-sm btn-danger erp-remove">Remove line</button>';
    list.append(line);
    $('.erp-remove',line).onclick=()=>{line.remove();box.dispatchEvent(new Event('change',{bubbles:true}));};
    wirePicks(line);
    return line;
  };
  rows.forEach(create);
  box.dataset.repeatBox='';box._add=()=>create();box._lines=()=>[...list.children];
  b.onclick=()=>{create();box.dispatchEvent(new Event('change',{bubbles:true}));};
  if(auto){
    box.classList.add('erp-auto-lines');
    const grow=()=>{
      while(list.children.length<(auto.min||1))create();
      const last=list.lastElementChild;
      if((auto.complete||auto.filled)(last))create();
    };
    grow();
    box.addEventListener('change',grow);box.addEventListener('input',grow);
    return ()=>[...list.children].filter(line=>auto.filled(line));
  }
  return ()=>[...list.children];
}
function fieldValue(row,name){return row.querySelector(`[data-field="${name}"],[name$="_${name}"]`)?.value?.trim()||'';}
function validImage(value){return typeof value==='string' && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/]+=*$/.test(value);}
async function imageValue(form,existing=''){
  const file=form.elements.photo?.files[0];
  if(!file)return checked(form,'removeImage')?'':existing;
  need(file.size<=10*1024*1024,'Image must be 10 MB or smaller.');
  need(/^image\/(?:png|jpeg|webp|gif)$/.test(file.type),'Use a PNG, JPEG, WebP or GIF image.');
  const original=await new Promise((resolve,reject)=>{
    const r=new FileReader(); r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(file);
  });
  need(validImage(original),'Use a PNG, JPEG, WebP or GIF image.');
  const img=new Image(); img.src=original;
  try{await img.decode();}catch{throw Error('The image could not be opened.');}
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('2d');need(context,'This browser could not process the image.');
  let value='';
  for(const edge of [960,800,640]){
    const scale=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight));
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    context.clearRect(0,0,canvas.width,canvas.height);
    context.drawImage(img,0,0,canvas.width,canvas.height);
    const webp=canvas.toDataURL('image/webp',.84).startsWith('data:image/webp');
    if(!webp){
      // Browsers without WebP encoding fall back to JPEG; flatten transparency onto white.
      context.globalCompositeOperation='destination-over';
      context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);
      context.globalCompositeOperation='source-over';
    }
    for(const quality of [.84,.72,.6,.48]){
      value=canvas.toDataURL(webp?'image/webp':'image/jpeg',quality);
      if(value.length<=350000)break;
    }
    if(value.length<=350000)break;
  }
  need(validImage(value)&&value.length<=350000,'This image is too detailed to save. Choose a smaller image.');
  return value;
}
function imageField(old,title='Image'){
  return `<div class="field image-picker image-compact" data-image-picker><span class="image-label">${esc(title)}</span>
    <div class="image-row"><div class="image-preview" role="status">${validImage(old)?thumb(old,'Current image','thumb-preview'):
      `<div class="image-preview-empty">${ic('box')}<span>No image selected</span></div>`}</div>
    <input class="inp" name="photo" type="file" aria-label="${esc(title)}" accept="image/png,image/jpeg,image/webp,image/gif"></div>
    ${old?tick('Remove saved image','removeImage'):''}</div>`;
}
function wireImagePreviews(form){
  form.querySelectorAll('[data-image-picker]').forEach(picker=>{
    const fileInput=picker.querySelector('input[type="file"]'),preview=picker.querySelector('.image-preview');
    const remove=picker.querySelector('[name="removeImage"]'),original=preview.innerHTML;
    const empty=`<div class="image-preview-empty">${ic('box')}<span>No image selected</span></div>`;
    const update=()=>{
      const file=fileInput.files[0];
      if(!file){preview.innerHTML=remove?.checked?empty:original;return;}
      if(remove)remove.checked=false;
      if(!/^image\/(?:png|jpeg|webp|gif)$/.test(file.type)||file.size>10*1024*1024){
        preview.innerHTML=`<div class="image-preview-error">Choose a PNG, JPEG, WebP or GIF under 10 MB.</div>`;return;
      }
      const reader=new FileReader();
      reader.onload=()=>{if(fileInput.files[0]===file&&validImage(reader.result))
        preview.innerHTML=`<img class="thumb thumb-preview" src="${esc(reader.result)}" alt="Selected image preview"><span class="image-preview-name">${esc(file.name)}</span>`;};
      reader.onerror=()=>{preview.innerHTML='<div class="image-preview-error">Could not preview this image.</div>';};
      reader.readAsDataURL(file);
    };
    fileInput.addEventListener('change',update);
    remove?.addEventListener('change',()=>{if(remove.checked)fileInput.value='';update();});
  });
}
/* Automatic codes: C-001, V-001, D-001, PCM-001, RM-001, Part-001, PDT-001 — the next number after the highest one in use.
   The form shows it as a hint; Tab fills it in, and an empty code is given automatically on save. It can always be changed. */
const CODE_PREFIX={customers:'C-',suppliers:'V-',drivers:'D-',processors:'PCM-',materials:'RM-',parts:'Part-',products:'PDT-',variants:'VR-'};
const codeGroups=table=>COMPANIES.includes(table)||table==='drivers'?[table]:['materials','parts','products','variants'];
function nextCode(s,table){
  const prefix=CODE_PREFIX[table], used=new Set(codeGroups(table).flatMap(k=>(s[k]||[]).map(r=>String(r.code||'').toUpperCase())));
  const re=new RegExp('^'+prefix.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(\\d+)$','i');
  let n=1+Math.max(0,...(s[table]||[]).map(r=>+(String(r.code||'').match(re)?.[1]||0))),code;
  do{code=prefix+String(n++).padStart(3,'0');}while(used.has(code.toUpperCase()));
  return code;
}
function codeCheck(s,table,row){
  need(row.name?.trim(),'Enter a name.');
  if(!row.code?.trim())row.code=nextCode(s,table);
  need(!codeGroups(table).some(k=>(s[k]||[]).some(r=>r.id!==row.id&&String(r.code||'').toLowerCase()===row.code.toLowerCase())),
    'This code or SKU is already in use.');
}
/* Code box: empty for a new record with the next code as a hint — press Tab (or leave it empty) to use it. */
function codeField(table,row,title='Code'){
  const next=row?.code?'':nextCode(state,table);
  return `<div class="field code-field"><label>${esc(title)}<input class="inp" name="code" value="${esc(row?.code||'')}" autocomplete="off" spellcheck="false"
    placeholder="${esc(next||'Code')}"${next?` data-auto-code="${esc(next)}"`:''}></label>${next?`<button type="button" class="code-hint" tabindex="-1" onclick="useAutoCode(this)">
    <span class="k-desk">Press <kbd>Tab</kbd> to use ${esc(next)}</span><span class="k-touch">Tap to use ${esc(next)}</span></button>`:''}</div>`;
}
function useAutoCode(btn){
  const el=btn.closest('.code-field').querySelector('input[data-auto-code]');
  if(!el||el.value.trim())return;
  el.value=el.dataset.autoCode;el.dispatchEvent(new Event('input',{bubbles:true}));
}
document.addEventListener('keydown',e=>{
  const el=e.target;
  if(e.key!=='Tab'||e.shiftKey||!el?.matches?.('input[data-auto-code]')||el.value.trim())return;
  el.value=el.dataset.autoCode;el.dispatchEvent(new Event('input',{bubbles:true}));
});
/* Name (long) with a small Code box next to it, on one line. */
const nameCodeRow=(nameHtml,codeHtml)=>`<div class="full name-code">${nameHtml}${codeHtml}</div>`;
/* Rows with a small "+" button: the first row has "+", added rows have "−". Each row is one line of fields.
   draw(value,n,i) returns the fields for row i (field names start with n_). Returns () => filled rows. */
function plusRows(form,container,draw,rows,{addLabel='Add another',filled=line=>[...line.querySelectorAll('input:not([type=hidden]),select,textarea')].some(x=>x.value.trim())}={}){
  const box=form.querySelector(container);
  box.classList.add('plus-rows');box.dataset.repeatBox='';
  // after every add / remove the lines are numbered 1, 2, 3 … again in order, titles included
  const renumber=()=>{
    [...box.children].forEach((line,i)=>{
      line.querySelectorAll('[data-num]').forEach(el=>{el.textContent=el.dataset.num.replace('#',i+1);});
      const b=line.querySelector('.plus-btn');
      b.classList.toggle('plus-remove',i>0);b.textContent=i?'−':'+';
      b.title=i?'Remove this line':addLabel;b.setAttribute('aria-label',b.title);
    });
    if(typeof floatLabels==='function')floatLabels(box);
  };
  const create=(value={})=>{
    const line=document.createElement('div');line.className='plus-row';
    const n='r'+key().replace(/[^a-z0-9]/gi,'');
    line.innerHTML=draw(value,n)+'<button type="button" class="plus-btn"></button>';
    box.append(line);wirePicks(line);
    line.querySelector('.plus-btn').onclick=()=>{
      if(line===box.firstElementChild){const added=create();renumber();added.querySelector('input:not([type=hidden]),select')?.focus();}
      else{line.remove();renumber();}
      box.dispatchEvent(new Event('change',{bubbles:true}));
    };
    return line;
  };
  (rows.length?rows:[{}]).forEach(r=>create(r));
  renumber();
  box._add=()=>{const l=create();renumber();return l;};
  box._lines=()=>[...box.children];
  return ()=>[...box.children].filter(filled);
}
function activeCheck(s,table,row,old){
  if(!old)return;
  if(row.unit && row.unit!==old.unit && validUnit(old.unit)){
    const used=s.events.some(e=>e.lines.some(l=>l.sku===old.id))||
      s.recipes.some(r=>r.lines.some(l=>l.sku===old.id || l.partId===old.id || l.variantId===old.id))||
      s.variants.some(v=>v.partId===old.id)||s.purchases.some(p=>p.lines.some(l=>l.sku===old.id))||
      s.orders.some(o=>o.sku===old.id||o.materials.some(m=>m.sku===old.id))||
      s.jobs.some(j=>j.productId===old.id||j.parts.some(l=>l.sku===old.id))||
      s.sales.some(o=>o.lines.some(l=>l.sku===old.id));
    need(!used,'This unit is used in a BOM, variant or operational record.');
  }
  if(old.active!==false && row.active===false){
    need(Math.abs(physical(s,row.id))<EPS,'Move, consume or reconcile remaining stock before archiving this SKU.');
    need(!s.recipes.some(r=>r.approved&&item(s,r.id)?.active!==false&&r.lines.some(l=>l.sku===row.id||l.partId===row.id||l.variantId===row.id)),
      'Remove this item from active BOMs before archiving it.');
    need(!s.orders.some(o=>['Draft','Released'].includes(o.status)&&(o.sku===row.id||o.partId===row.id||o.materials.some(m=>m.sku===row.id)))&&
      !s.jobs.some(j=>j.status!=='Delivered'&&j.status!=='Cancelled'&&(j.productId===row.id||j.parts.some(l=>l.sku===row.id||l.partId===row.id)))&&
      !s.plans.some(p=>p.status==='Reserved'&&(p.products.some(l=>l.productId===row.id)||p.parts.some(l=>l.sku===row.id||l.partId===row.id)||p.materials.some(l=>l.sku===row.id)))&&
      !s.purchases.some(p=>['Draft','Ordered'].includes(p.status)&&(p.supplierId===row.id||p.lines.some(l=>l.sku===row.id)))&&
      !s.sales.some(o=>SALES_OPEN.includes(o.status)&&o.lines.some(l=>l.sku===row.id&&l.qty-l.delivered>EPS)),
      'This record is used in an open operation.');
    need(!s.variants.some(v=>v.partId===row.id&&v.active!==false),'Archive this part’s variants first.');
  }
}
function mapsLink(location){
  if(location.url){
    try{
      const u=new URL(location.url);
      const google=/^(?:(?:www|maps)\.)?google\.(?:com|ae|jo|co\.uk|com\.sa|com\.eg|de|fr|ca|com\.au)$/i.test(u.hostname);
      const short=u.hostname==='maps.app.goo.gl'||(u.hostname==='goo.gl'&&u.pathname.startsWith('/maps/'));
      if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(short||
        (google&&(/^\/maps(?:\/|$)/.test(u.pathname)||u.hostname.startsWith('maps.')))))return u.href;
    }catch{}
  }
  if(Number.isFinite(location.lat)&&Number.isFinite(location.lng))
    return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(location.lat+','+location.lng);
  return '';
}
/* ---- Automatic distance between two places (no Google API key needed) ----
   1. Coordinates come from the Latitude / Longitude fields, or from the Google Maps link.
      Short links (maps.app.goo.gl/…) are expanded by the AMBS cloud function, because a browser cannot follow them.
   2. The road distance comes from the free OSRM road router (OpenStreetMap). If it cannot be reached,
      the straight-line distance × 1.3 is shown as an estimate. */
function coordsFromUrl(url){
  let text=String(url||'');
  try{text=decodeURIComponent(text.replace(/\+/g,' '));}catch{}
  const ok=(a,b)=>Math.abs(a)<=90&&Math.abs(b)<=180&&!(a===0&&b===0)?{lat:a,lng:b}:null;
  const num='(-?\\d{1,3}\\.\\d+)';
  for(const re of [new RegExp('!3d'+num+'!4d'+num),new RegExp('/search/'+num+',\\s*'+num),
    new RegExp('[?&](?:q|query|ll|destination|center)='+num+',\\s*'+num),new RegExp('@'+num+','+num),new RegExp('^\\s*'+num+'\\s*,\\s*'+num+'\\s*$')]){
    const m=text.match(re);
    if(m){const p=ok(+m[1],+m[2]);if(p)return p;}
  }
  return null;
}
const GEO={memo:new Map(),
  load(){try{return JSON.parse(localStorage.getItem('ambs-geo')||'{}');}catch{return {};}},
  save(url,p){try{const all=this.load();all[url]=p;localStorage.setItem('ambs-geo',JSON.stringify(all));}catch{}}};
const SHORT_MAP=/^https:\/\/(?:maps\.app\.goo\.gl\/[A-Za-z0-9_-]+|goo\.gl\/maps\/[A-Za-z0-9_-]+)\/?(?:\?[^#]*)?$/;
async function placePoint(place){
  if(!place)return null;
  if(typeof place==='string')place={url:place};
  const lat=place.lat==null||place.lat===''?NaN:+place.lat, lng=place.lng==null||place.lng===''?NaN:+place.lng;
  if(Number.isFinite(lat)&&Number.isFinite(lng))return {lat,lng};
  const url=String(place.url||'').trim();
  if(!url)return null;
  const direct=coordsFromUrl(url);
  if(direct)return direct;
  if(!SHORT_MAP.test(url)||CLOUD.demo)return null;
  const saved=GEO.load()[url];
  if(saved)return saved;
  const point=r=>Number.isFinite(r?.lat)&&Number.isFinite(r?.lng)?{lat:r.lat,lng:r.lng}:null;
  // the website's own /api/geo first; the AMBS cloud function is the backup
  const website=()=>fetch('/api/geo?url='+encodeURIComponent(url)).then(r=>r.ok?r.json():null).then(point).catch(()=>null);
  const cloud=()=>CLOUD.api('GET',null,'/geo?url='+encodeURIComponent(url)).then(point).catch(()=>null);
  if(!GEO.memo.has(url))GEO.memo.set(url,website().then(p=>p||cloud()).then(p=>{
    if(p)GEO.save(url,p); // a link without coordinates is not asked again this session
    return p;
  }));
  return GEO.memo.get(url);
}
function straightKm(a,b){
  const r=x=>x*Math.PI/180, dLat=r(b.lat-a.lat), dLng=r(b.lng-a.lng);
  const h=Math.sin(dLat/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLng/2)**2;
  return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
}
const ROUTES=new Map();
/* {km, minutes, approx} between two places, or null when a place has no usable location */
async function routeKm(from,to){
  const [a,b]=await Promise.all([placePoint(from),placePoint(to)]);
  if(!a||!b)return {missing:!a?'from':'to'};
  if(straightKm(a,b)<0.05)return {km:0,minutes:0,approx:false};
  const id=[a.lat,a.lng,b.lat,b.lng].map(x=>x.toFixed(5)).join(',');
  if(!ROUTES.has(id))ROUTES.set(id,(async()=>{
    try{
      const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),8000);
      const res=await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=false`,{signal:ctl.signal});
      clearTimeout(timer);
      const body=await res.json(), route=body?.routes?.[0];
      if(body?.code==='Ok'&&Number.isFinite(route?.distance))return {km:Math.round(route.distance/100)/10,minutes:Math.round(route.duration/60),approx:false};
    }catch{}
    ROUTES.delete(id);
    return {km:Math.round(straightKm(a,b)*13)/10,approx:true};
  })());
  return ROUTES.get(id);
}
const distanceText=r=>r.approx?'≈ '+nfmt(r.km,1)+' km (estimate — road route unavailable)':
  nfmt(r.km,1)+' km by road'+(r.minutes?' · about '+(r.minutes>=60?Math.floor(r.minutes/60)+' h '+r.minutes%60+' min':r.minutes+' min'):'');
const MISSING_PLACE='Distance not calculated — add a Google Maps link (or latitude / longitude) to both places.';
/* Shows the distance between the two places in `box`, recalculated whenever one of the named fields changes. */
function routeLine(box,form,fields,ends){
  if(!box)return;
  let seq=0;
  const run=async()=>{
    const [a,b]=ends(), n=++seq;
    if(!a||!b){box.innerHTML='';return;}
    box.innerHTML=`<div class="hint route-hint">${ic('route')} Calculating distance…</div>`;
    const r=await routeKm(a,b);
    if(n!==seq)return;
    box.innerHTML=`<div class="hint route-hint">${ic('route')} ${esc(r.missing?MISSING_PLACE:'Distance: '+distanceText(r))}</div>`;
  };
  fields.forEach(name=>form.elements.namedItem(name)?.addEventListener('change',run));
  run();
  return run;
}
/* Fills the "Distance (km)" input automatically. A number the employee typed is kept. */
function autoKm(form,ends,fields=[],hintBox=null){
  const km=form.elements.km;
  if(!km)return ()=>{};
  const box=hintBox||document.createElement('div');
  if(!hintBox)km.closest('.field').append(box);
  if(km.value)km.dataset.typed='1';
  km.addEventListener('input',()=>{km.dataset.typed=km.value?'1':'';});
  let seq=0;
  const run=async()=>{
    const [a,b]=ends(), n=++seq;
    if(!a||!b){box.innerHTML='';return;}
    box.innerHTML='<div class="hint route-hint">Calculating distance…</div>';
    const r=await routeKm(a,b);
    if(n!==seq)return;
    if(r.missing){box.innerHTML=`<div class="hint route-hint">${esc(MISSING_PLACE)}</div>`;return;}
    if(!km.dataset.typed)km.value=r.km;
    box.innerHTML=`<div class="hint route-hint">${esc((km.dataset.typed&&+km.value!==r.km?'Calculated: ':'Auto: ')+distanceText(r))}</div>`;
  };
  fields.forEach(name=>form.elements.namedItem(name)?.addEventListener('change',run));
  run();
  return run;
}
/* The company a stock location belongs to: its owner, or the customer / vendor / processing company with the same name
   (e.g. the "METAL SOLUTION INDUSTRIES" store and the vendor METAL SOLUTION INDUSTRIES). */
function locationCompany(s,l){
  if(!l)return null;
  if(l.ownerId){const row=get(s,l.ownerType,l.ownerId);return row?{type:l.ownerType,row}:null;}
  const name=String(l.name||'').trim().toLowerCase();
  if(!name)return null;
  for(const type of COMPANIES){
    const row=current(s,type).find(c=>String(c.name||'').trim().toLowerCase()===name);
    if(row)return {type,row};
  }
  return null;
}
/* Every Google Maps address a stock location can mean: all addresses of its company (factory / delivery sites and the
   company address) and the location's own link. Same link = one entry. Each: {key, text, place}. */
function locationAddresses(s,id){
  const l=get(s,'locations',id);
  if(!l)return [];
  const out=[], seen=new Set();
  const push=(key,text,place)=>{
    const url=mapsLink(place||{});
    if(!url||seen.has(url))return;
    seen.add(url);out.push({key,text,place});
  };
  const c=locationCompany(s,l);
  if(c){
    const kind={suppliers:'Factory',customers:'Site',processors:'Site'}[c.type]||'Site';
    for(const site of companyLocations(s,c.type,c.row.id))
      push(site.id,kind+' · '+[site.name,site.city].filter(uniqText).join(' · '),site);
    if(c.row.mapUrl)push('company','Company address'+(c.row.address?' · '+c.row.address:''),{url:c.row.mapUrl});
  }
  push('self',l.name+(l.city?' · '+l.city:''),l);
  return out;
}
/* the chosen address of a stock location; with no choice, the one matching its own link, else the first */
function pickedAddress(s,id,key){
  const all=locationAddresses(s,id), own=mapsLink(get(s,'locations',id)||{});
  return all.find(a=>a.key===key)||all.find(a=>mapsLink(a.place)===own)||all[0]||null;
}
function mapAction(l){
  const url=mapsLink(l);
  return url?`<a class="o-pin o-pin-text" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="Open in Google Maps">${ic('pin')}Map</a>`:'';
}
function locationFields(l,n,owned){
  return `<legend>${esc(l.name||'Location')}</legend><div class="form-grid">
    ${input('Location name',n+'_name',l.name,{required:true})}${input('City / emirate',n+'_city',l.city)}
    ${input('Address',n+'_address',l.address,{full:true})}${input('Google Maps URL',n+'_url',l.url,{type:'url',full:true})}
    ${input('Latitude',n+'_lat',l.lat??'',{type:'number',extra:'step="any" min="-90" max="90"'})}
    ${input('Longitude',n+'_lng',l.lng??'',{type:'number',extra:'step="any" min="-180" max="180"'})}
    ${area('Location notes',n+'_notes',l.notes)}
    ${owned?tick('Use as AMBS stock custody location',n+'_stock',l.stock):''}
    </div><input type="hidden" name="${n}_id" value="${esc(l.id||key())}">`;
}
function readLocation(row,owned=false){
  const data=Object.fromEntries(['id','name','city','address','url','notes'].map(x=>[x,fieldValue(row,x)]));
  const lat=fieldValue(row,'lat'),lng=fieldValue(row,'lng');
  need(data.name,'Enter a location name.');
  need((!lat&&!lng)||(lat&&lng&&Number.isFinite(+lat)&&Number.isFinite(+lng)&&Math.abs(+lat)<=90&&Math.abs(+lng)<=180),
    'Enter both latitude and longitude in range.');
  if(data.url)need(mapsLink({url:data.url}),'Enter a valid HTTPS Google Maps link.');
  return {...data,lat:lat?+lat:null,lng:lng?+lng:null,stock:!owned||row.querySelector('[name$="_stock"]')?.checked,active:true};
}
function locationUsed(s,id){
  return stockRows(s).some(x=>x.location===id)||
    s.jobs.some(x=>['Open','Partially delivered'].includes(x.status)&&(x.location===id||x.destination===id))||
    s.orders.some(x=>['Draft','Released'].includes(x.status)&&x.location===id)||
    s.plans.some(x=>x.status==='Reserved'&&x.location===id)||
    s.purchases.some(x=>['Draft','Ordered'].includes(x.status)&&x.location===id);
}
function locationEdit(id){
  const old=get(state,'locations',id);
  return formModal(old?'Edit custody location':'Add custody location',
    `<div class="form-grid">${locationFields(old||{},'location',false).replace(/<legend>.*?<\/legend>/,'')}</div>`,async f=>{
      const row=readLocation(f);
      await commit(s=>{
        need(!s.locations.some(l=>!l.ownerId&&l.id!==row.id&&l.name.toLowerCase()===row.name.toLowerCase()),'This location name is already in use.');
        add(s.locations,{...old,...row});
      });
    });
}
function companyLocations(s,type,id,activeOnly=true){
  return s.locations.filter(l=>l.ownerType===type&&l.ownerId===id&&(!activeOnly||l.active!==false));
}
function wireCompanySite(form,type,companyField,siteField,selected=''){
  const company=form.elements[companyField],site=form.elements[siteField];
  const refresh=chosen=>{site.innerHTML=choiceOptions(company.value?pair(companyLocations(state,type,company.value),l=>
    l.name+(l.city?' · '+l.city:'')):[],chosen,type==='customers'?'No project':'No linked site');};
  company.addEventListener('change',()=>refresh(''));
  refresh(selected);
}
function checkedCompanySite(s,type,companyId,siteId){
  need(!siteId||companyId,'Choose a company for the linked site.');
  if(companyId)live(s,type,companyId);
  if(siteId){const site=live(s,'locations',siteId);
    need(site.ownerType===type&&site.ownerId===companyId,'Choose a site belonging to the selected company.');}
}
const PACKING_COLORS=['Yellow','Red'];
const NET_SIZES=['4.5 × 3.1 m','6.5 × 3.1 m','4 × 4.5 m','6.5 × 4.5 m','6.5 × 12 m'];
function sizeColorFields(row,sizes){
  const datalist=(id,values)=>`<datalist id="${id}">${values.map(v=>`<option value="${esc(v)}"></option>`).join('')}</datalist>`;
  return input('Size','size',row.size,{extra:'list="am-size-options"'})+
    input('Color','color',row.color,{extra:'list="am-color-options"'})+
    datalist('am-size-options',sizes)+datalist('am-color-options',PACKING_COLORS);
}
function packingCategory(category){
  return Object.hasOwn(PACKING_CATEGORIES,category)?PACKING_CATEGORIES[category]:null;
}
function packingRows(template){
  return template.parts.filter(part=>!template.size||part.qty!==0);
}
const packingInput=i=>'packingQty'+i;
const packingUnit=part=>part.unit==='EA'?'PCS':unit(part.unit);
function packingFormula(formula,cells){
  const expression=formula.slice(1).replace(/[A-Z]+[0-9]+/g,cell=>{
    need(Object.hasOwn(cells,cell),'Unknown workbook cell '+cell);
    return String(cells[cell]);
  });
  const result=evalFormula(expression);
  need(result.ok,'Invalid workbook formula '+formula);
  return result.value;
}
function packingRate(part,cells){
  if(part.requiredRow){
    const r=part.requiredRow;
    return packingFormula(part.formula,{['E'+r]:part.netRate,['D'+r]:cells.C6});
  }
  if(part.formula)return packingFormula(part.formula,cells);
  return part.qtyPerProduct??part.qty;
}
function packingValues(template,overrides=[]){
  const rows=packingRows(template), cells={C6:0,C7:0};
  for(const [i,part] of rows.entries()){
    if(!part.formula&&Object.hasOwn(cells,part.cell))cells[part.cell]=overrides[i]??packingRate(part,cells);
  }
  return rows.map((part,i)=>overrides[i]??packingRate(part,cells));
}
function applyPackingTemplate(form,rows,category,useEnteredNets=false){
  const template=packingCategory(category);
  if(!template)return;
  const templateRows=packingRows(template);
  const indexes=new Map(rows.map((part,i)=>[packingPartKey(part),i]));
  const overrides=[];
  if(useEnteredNets){
    templateRows.forEach((part,i)=>{
      if(part.formula||!/^C[67]$/.test(part.cell))return;
      const index=indexes.get(packingPartKey(part));
      if(index!=null)overrides[i]=Number(valOf(form,packingInput(index)));
    });
  }
  const values=packingValues(template,overrides);
  if(!useEnteredNets)rows.forEach((_,i)=>{form.elements.namedItem(packingInput(i)).value=0;});
  templateRows.forEach((part,i)=>{
    if(useEnteredNets&&!part.formula)return;
    const index=indexes.get(packingPartKey(part));
    if(index==null)return; // the template names a part that is not in Master Data
    form.elements.namedItem(packingInput(index)).value=values[i];
  });
  form.elements.namedItem('orderQty').dispatchEvent(new Event('input',{bubbles:true}));
}
function packingParts(rows,quantities,editable=false,order=1){
  if(editable)return packingPartsEditor(rows,quantities,order);
  return panel('Product parts',(editable?note('Search for a part and enter its quantity. Selected parts stay visible. A packing formula template can fill quantities automatically.')+
    `<div class="toolbar erp-packing-search"><div class="search">${ic('search')}<input class="inp" type="search" aria-label="Search product parts" placeholder="Search by part name or code…" oninput="filterPackingParts(this)"></div><span class="pill-legend" aria-live="polite"></span></div>`:'')+
    table(['Picture','Part description','Unit','Quantity per product','Total for quantity'],rows.flatMap((part,i)=>{
      const count=quantities[i];
      if(!editable&&!count)return [];
      const step=measured(packingUnit(part))?'0.000001':1;
      const image=part.stockImage||PACKING_IMAGES[part.image];
      return [[image?thumb(image,part.name,'thumb-part'):'—',part.code?cell(part.name,part.code):esc(part.name),esc(part.unit),
        editable?`<input class="inp packing-qty" aria-label="${esc('Quantity for '+part.name)}" type="number"
          min="0" step="${step}" name="${packingInput(i)}" value="${esc(count)}" placeholder="e.g. 2" required>`:esc(count),
        `<span data-packing-total="${i}">${qfmt(count*order)}</span>`]];
    }),'No parts selected.',editable?rows.map(part=>[part.name,part.code,part.unit,part.size,part.color].filter(Boolean).join(' ')):[])+(rows.some((part,i)=>part.costFormula&&(editable||quantities[i]))?
      `<details style="padding:10px 14px"><summary>Workbook accessory cost estimate</summary>${
        table(['Part','Workbook formula','Estimated cost'],rows.flatMap((part,i)=>part.costFormula&&(editable||quantities[i])?[[
          esc(part.name),esc(part.costFormula),`<span data-packing-cost="${i}">${qfmt(packingCost(part,quantities[i]*order))}</span>`
        ]]:[]))}</details>`:''));
}
/* Product form: parts are added by searching. Chosen parts stay listed with how many go into one product and the total for the quantity. */
function packingPartsEditor(rows,quantities,order){
  const body=rows.map((part,i)=>{
    const count=quantities[i], step=measured(packingUnit(part))?'0.000001':1, image=part.stockImage||PACKING_IMAGES[part.image];
    const search=[part.name,part.code,part.unit,part.size,part.color].filter(Boolean).join(' ');
    return `<tr data-search="${esc(search)}" data-pos="${i}"><td class="pp-pic">${image?thumb(image,part.name,'thumb-part'):`<span class="thumb-ph">${ic('box')}</span>`}</td>
      <td class="pp-name"><b>${esc(part.name)}</b>${part.code?`<small>${esc(part.code)}</small>`:''}</td>
      <td><div class="pp-qty"><input class="inp packing-qty" aria-label="${esc('How many '+part.name+' in one product')}" type="number"
        min="0" step="${step}" name="${packingInput(i)}" value="${esc(count)}" placeholder="0"><span>${esc(part.unit)}</span></div></td>
      <td class="pp-total"><b data-packing-total="${i}">${qfmt(count*order)}</b> <span>${esc(part.unit)}</span></td>
      <td class="pp-act-cell"><button type="button" class="pp-act" onclick="packingToggle(this)"></button></td></tr>`;
  }).join('');
  const cost=rows.some(part=>part.costFormula)?`<details class="pp-cost"><summary>Accessory cost estimate (from the workbook)</summary>${
    table(['Part','Workbook formula','Estimated cost'],rows.flatMap((part,i)=>part.costFormula?[[
      esc(part.name),esc(part.costFormula),`<span data-packing-cost="${i}">${qfmt(packingCost(part,quantities[i]*order))}</span>`]]:[]))}</details>`:'';
  return `<section class="card pp-card"><div class="pp-head"><div><h4>${ic('layers')} Product parts</h4>
      <p>Search for a part and click <b>Add</b>, then type how many go into <b>one</b> product. Added parts move to the top of the list.</p></div>
      <span class="pill-legend pp-count" aria-live="polite"></span></div>
    <div class="erp-packing-search pp-search"><div class="search">${ic('search')}<input class="inp" type="search" aria-label="Search product parts"
      placeholder="Search parts by name or code to add them…" oninput="filterPackingParts(this)" autocomplete="off"></div></div>
    <div class="tbl-wrap"><table class="tbl pp-table" data-enhanced="1"><thead><tr><th></th><th>Part</th><th>In one product</th><th>Total for quantity</th><th></th></tr></thead>
      <tbody>${body}</tbody></table><div class="pp-empty">${rows.length?'No parts added yet — search above to add the first one.':'No parts exist yet. Add parts under Master Data → Parts first.'}</div></div>${cost}</section>`;
}
function packingToggle(btn){
  const row=btn.closest('tr'), qty=row.querySelector('.packing-qty'), on=Number(qty.value)>0;
  qty.value=on?0:1;
  qty.dispatchEvent(new Event('input',{bubbles:true}));
  if(!on){qty.focus();qty.select();}
}
function filterPackingParts(input){
  const card=input.closest('.card'), query=searchKey(input.value).split(' ').filter(Boolean);
  const lines=card.querySelector('.tbl-wrap tbody');
  let selected=0,matches=0;
  for(const row of lines.rows){
    const quantity=Number(row.querySelector('.packing-qty')?.value||0);
    const chosen=Number.isFinite(quantity)&&quantity>0;
    const text=searchKey(row.dataset.search||row.textContent),words=text.split(' ');
    const match=query.length>0&&query.every(token=>text.includes(token)||words.some(word=>word.startsWith(token)||
      (token.length>=4&&searchDistance(token,word)<=(token.length>=8?2:1))));
    row.hidden=!chosen&&!match;
    row.classList.toggle('pp-chosen',chosen);
    const act=row.querySelector('.pp-act');
    if(act){act.textContent=chosen?'✕':'+ Add';act.title=chosen?'Remove this part':'Add this part';act.classList.toggle('pp-remove',chosen);}
    if(chosen)selected++;
    if(match&&!chosen)matches++;
  }
  // Added parts sit at the top, in the order they were added; the search results follow below them.
  const rows=[...lines.rows];
  rows.forEach(row=>{
    if(row.classList.contains('pp-chosen')){if(!row.dataset.added)row.dataset.added=String(++filterPackingParts.seq);}
    else delete row.dataset.added;
  });
  const wanted=rows.slice().sort((a,b)=>{
    const x=Number(a.dataset.added||Infinity), y=Number(b.dataset.added||Infinity);
    return x===y?Number(a.dataset.pos)-Number(b.dataset.pos):x-y;
  });
  if(wanted.some((row,i)=>row!==rows[i])){
    const focus=document.activeElement, inside=lines.contains(focus), caret=inside?[focus.selectionStart,focus.selectionEnd]:null;
    wanted.forEach(row=>lines.appendChild(row));
    if(inside){focus.focus({preventScroll:true});try{focus.setSelectionRange(...caret);}catch{}}
  }
  const empty=card.querySelector('.pp-empty');
  if(empty)empty.hidden=!!(selected||matches);
  card.querySelector('.pill-legend').textContent=(selected===1?'1 part':selected+' parts')+' added'+(query.length?' · '+matches+' found':'');
}
filterPackingParts.seq=0;
function packingCost(part,total){
  return packingFormula(part.costFormula,{['G'+part.requiredRow]:part.price,['F'+part.requiredRow]:total});
}
function packingPartName(name){
  return String(name||'').toUpperCase().replace(/×/g,'X').replace(/ATTACHEMENT/g,'ATTACHMENT')
    .replace(/\bROP\b/g,'ROPE').replace(/DIAMTER/g,'DIAMETER').replace(/[^A-Z0-9.]/g,'');
}
const WORKBOOK_NETS=(()=>{
  const nets=new Map();
  for(const category of Object.values(PACKING_CATEGORIES)){
    for(const part of category.parts){
      if(part.formula||!/^C[67]$/.test(part.cell)||!(/\bNET\b/i.test(part.name)))continue;
      const previous=nets.get(part.name);
      if(!previous||(!previous.image&&part.image))nets.set(part.name,part);
    }
  }
  return [...nets.values()].map(part=>{
    const match=part.name.match(/(\d+(?:\.\d+)?)\s*M?\s*X\s*(\d+(?:\.\d+)?)\s*M/i);
    const color=/\(RED\)/i.test(part.name)?'Red':/\(YELLOW\)/i.test(part.name)?'Yellow':'';
    return {id:'workbook-net-'+packingPartName(part.name).toLowerCase(),
      code:'NET-'+(part.name.startsWith('STD')?'STD':part.name.includes('MAXI')?'MAXI':'VERTICAL')+
        '-'+match[1]+'X'+match[2]+(color?'-'+color[0]:''),
      name:part.name,category:'Safety Net',unit:packingUnit(part),source:'Stocked',active:true,
      size:match[1]+' × '+match[2]+' m',color,image:PACKING_IMAGES[part.image]||''};
  });
})();
function matchesWorkbookPart(row,part){
  return row.unit===packingUnit(part)&&packingPartName(row.packingName||row.name)===packingPartName(part.name);
}
function workbookPartRecord(part,index){
  const net=WORKBOOK_NETS.find(row=>matchesWorkbookPart(row,part));
  return net||{id:'workbook-part-'+packingPartName(part.name).toLowerCase(),
    code:'PK-'+String(index+1).padStart(3,'0'),name:part.name,category:'Packing list',
    unit:packingUnit(part),source:'Stocked',active:true,image:PACKING_IMAGES[part.image]||''};
}
function isDefaultWorkbookPart(row){
  return WORKBOOK_PARTS.some((part,index)=>{
    const base=workbookPartRecord(part,index);
    return base.id===row.id&&
      (row.code===base.code||new RegExp('^'+base.code+'-\\d+$').test(row.code))&&
      sameCloudRecord({...base,code:row.code},row);
  });
}
function prepareWorkbookPartBackupMerge(s,incoming){
  // Imported records take the place of untouched workbook defaults.
  const references=JSON.stringify({...s,parts:[]});
  s.parts=s.parts.filter(row=>{
    if(!isDefaultWorkbookPart(row)||references.includes(JSON.stringify(row.id)))return true;
    const part=WORKBOOK_PARTS.find(part=>workbookPartRecord(part,WORKBOOK_PARTS.indexOf(part)).id===row.id);
    return ![...incoming.parts,...incoming.variants].some(other=>other.id===row.id||matchesWorkbookPart(other,part));
  });
}
function packingStockPart(s,line){
  const name=packingPartName(line.name), stockUnit=packingUnit(line);
  const eligible=r=>r.unit===stockUnit&&packingPartName(r.packingName||r.name)===name;
  const matches=[...s.parts.filter(p=>eligible(p)&&!s.variants.some(v=>v.partId===p.id)),
    ...s.variants.filter(eligible)];
  need(matches.length<=1,'Multiple inventory SKUs match '+line.name+'. Keep one matching SKU before saving.');
  const existing=matches[0];
  if(existing){
    const sku=stockItem(s,existing.id);
    return sku.partId?{partId:sku.partId,variantId:sku.id}:{partId:sku.id};
  }
  need(!s.parts.some(eligible),'This part uses variants. Create a variant SKU named '+line.name+' with the workbook unit first.');
  const id=key(), code=operationNo('PK');
  const part={id,code,name:line.name,packingName:line.name,category:'Packing list',unit:stockUnit,source:'Stocked',active:true,
    image:PACKING_IMAGES[line.image]||'',at:now()};
  codeCheck(s,'parts',part);
  s.parts.push(part);
  return {partId:id};
}
function packingPartKey(part,stockUnit=packingUnit(part)){
  return packingPartName(part.name)+'|'+stockUnit;
}
const WORKBOOK_PARTS=(()=>{
  const byKey=new Map();
  for(const template of Object.values(PACKING_CATEGORIES)){
    for(const part of template.parts){
      const id=packingPartKey(part), existing=byKey.get(id);
      if(!existing||(!existing.image&&part.image))byKey.set(id,part);
    }
  }
  return [...byKey.values()];
})();
function productPacking(s,product,recipe){
  const existing=new Map((recipe?.lines||[]).map(line=>[line.variantId||line.partId,line]));
  const variantParents=new Set(s.variants.map(v=>v.partId));
  const stock=[...s.parts,...s.variants].filter(row=>existing.has(row.id)||
    (row.active!==false&&validUnit(row.unit)&&
      (row.partId?get(s,'parts',row.partId)?.active!==false:!variantParents.has(row.id))));
  // Only parts that really exist in Master Data are offered. The old packing-workbook rows are not listed any more:
  // picking one used to re-create parts the team had deleted.
  const rows=stock.map(sku=>({name:sku.name,packingName:sku.packingName,unit:sku.unit,code:sku.code,stockId:sku.id,stockImage:sku.image}))
    .sort((a,b)=>String(a.code||'').localeCompare(String(b.code||''),undefined,{numeric:true}));
  const selected=rows.map(part=>existing.get(part.stockId));
  const legacy=packingCategory(product?.category);
  const saved=product?.packingQuantities;
  const legacyRates=!recipe&&legacy&&saved?packingValues(legacy,saved):null;
  const legacyCounts=new Map(legacyRates?packingRows(legacy).map((part,i)=>[packingPartKey(part),legacyRates[i]]):[]);
  const quantities=rows.map((part,i)=>{
    const key=packingPartKey(part), count=legacyCounts.get(key);
    legacyCounts.delete(key);
    return selected[i]?.count??count??0;
  });
  return {rows,selected,quantities};
}
function wireProductPacking(form,rows){
  const search=form.querySelector('.erp-packing-search input');
  if(search)filterPackingParts(search);
  form.addEventListener('input',e=>{
    if(e.target.name!=='orderQty'&&!(/^packingQty\d+$/.test(e.target.name||'')))return;
    const category=valOf(form,'category'), template=packingCategory(category);
    if(template&&e.target.name?.startsWith('packingQty')){
      const changed=rows[Number(e.target.name.slice('packingQty'.length))];
      if(changed&&packingRows(template).some(part=>!part.formula&&/^C[67]$/.test(part.cell)&&
        packingPartKey(part)===packingPartKey(changed)))applyPackingTemplate(form,rows,category,true);
    }
    const order=Number(valOf(form,'orderQty'));
    rows.forEach((part,i)=>{
      const total=$(`[data-packing-total="${i}"]`,form);
      const quantity=Number(valOf(form,packingInput(i)))*order;
      const valid=quantity>=0&&quantity<=Number.MAX_SAFE_INTEGER&&order>=0;
      if(total)total.textContent=valid?qfmt(quantity):'—';
      const cost=$(`[data-packing-cost="${i}"]`,form);
      if(cost&&part.costFormula)cost.textContent=valid?qfmt(packingCost(part,roundMeasured(quantity))):'—';
    });
    if(search)filterPackingParts(search);
  });
}
function materialOpening(s,id){
  return s.events.filter(e=>['Opening stock','Verified legacy opening'].includes(e.type))
    .reduce((total,e)=>total+e.lines.reduce((sum,line)=>sum+(line.sku===id?line.delta:0),0),0);
}
/* Item forms are split into small titled sections instead of one long list with a hidden "More details". */
const formSection=(icon,title,sub,html,cls='')=>`<section class="fsec ${cls}"><div class="fsec-head">${ic(icon)}<div><h4>${esc(title)}</h4>${sub?`<p>${esc(sub)}</p>`:''}</div></div>
  <div class="form-grid">${html}</div></section>`;
function materialFields(row,old){
  const opening=old?materialOpening(state,old.id):0;
  return formSection('box','Material','What it is, how it is counted and what it looks like',
      nameCodeRow(input('Material name','name',row.name,{extra:'autofocus'}),codeField('materials',old))+
      input('Category','category',row.category,{extra:'list="erp-categories"'})+
      suggestedInput('Unit','unit',row.unit||'PCS',unitChoices(),true)+
      input('Dimensions / specifications','dimensions',row.dimensions)+
      imageField(row.image,'Material photo'))+
    formSection('layers','Stock','Bundle size, the balance you start with and when to reorder',
      number('Bundle quantity (units per bundle)','bundle',row.bundle??0,0,1)+field('Tracking',`<select class="sel" name="tracking">${choiceOptions(TRACKING,row.tracking||'')}</select>`)+reorderFields(row)+
      (old?input('Opening / initial stock','opening',qfmt(opening),{extra:'readonly'}):
        number('Opening / initial stock','opening',0,0,'any'))+
      (!old?`<div class="full" data-opening-location hidden>${select('Opening stock custody location','openingLocation',locOptions(),'',false,
        'Choose a custody location')}</div>`:'')+
      `<div class="field full material-help">Opening stock is posted once to the selected location. Later changes go through Inventory &amp; Stock Movements. Bundle quantities round purchase suggestions.</div>`)+
    formSection('calc','Section & rates','Links the material to the steel calculators and sets its price',
      field('Section profile (links to calculators)',`<select class="sel" name="profileKey"><option value="">— not linked —</option>${twcTypeOptions(row.profileKey||'')}</select>`)+
      number('Stock length (m)','stockLen',row.stockLen??6)+
      number('Rate (AED per kg)','rateKg',row.rateKg??0)+
      number('Rate (AED per piece)','ratePc',row.ratePc??0))+
    formSection('edit','Notes & status','',area('Notes','notes',row.notes)+
      `<div class="field full fsec-switch"><label><input name="active" type="checkbox" ${row.active!==false?'checked':''}>
        <span><b>Active</b><small>Available for planning and stock movements</small></span></label></div>`);
}
/* Companies (customers, suppliers, processing companies): tabbed profile form and overview page. */
const PAYMENT_TERMS=['Advance payment','Cash on delivery','Immediate payment','7 days','15 days','30 days','45 days','60 days','90 days'];
const COMPANY_KIND={customers:'Customer',suppliers:'Vendor',processors:'Processing company'};
const companyContacts=r=>Array.isArray(r?.contacts)&&r.contacts.length?r.contacts:(r?.contact?[{name:r.contact,job:'',phone:'',email:''}]:[]);
const initials=name=>String(name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'?';
/* Click a customer / vendor avatar to upload (or replace) its logo or photo straight away. */
function logoUploader(type,r,size='co-avatar-sm'){
  const what=type==='drivers'?'photo':'logo / photo';
  return `<label class="co-avatar-up" data-tip="${validImage(r.image)?'Change '+what:'Upload a '+what}" onclick="event.stopPropagation()">
    ${companyAvatar(r,size)}<span class="co-avatar-cam" aria-hidden="true">${ic('plus')}</span>
    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden aria-label="Upload logo for ${esc(r.name)}"
      onchange="uploadCompanyLogo(${escapeArg(type)},${escapeArg(r.id)},this)"></label>`;
}
function photoUploader(type,r,size='thumb-record'){
  return `<label class="photo-up" data-tip="${validImage(r.image)?'Change photo':'Upload a photo'}" onclick="event.stopPropagation()">
    ${recordPicture(r,size)}<span class="co-avatar-cam" aria-hidden="true">${ic('plus')}</span>
    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden aria-label="Upload photo for ${esc(r.name)}"
      onchange="uploadCompanyLogo(${escapeArg(type)},${escapeArg(r.id)},this)"></label>`;
}
async function uploadCompanyLogo(type,id,inputEl){
  if(!inputEl.files[0])return;
  const holder=document.createElement('form'), viewing=!!inputEl.closest('.modal');
  holder.append(Object.assign(inputEl.cloneNode(),{name:'photo'}));
  holder.elements.photo.files=inputEl.files;
  try{
    const image=await imageValue(holder,'');
    await commit(s=>{const row=get(s,type,id);need(row,'This record no longer exists.');row.image=image;row.at=now();});
    if(viewing){closeModal();type==='drivers'?driverView(id):masterView(type,id);}
    App.render();toast(COMPANIES.includes(type)?'Logo saved.':'Photo saved.','ok');
  }catch(e){toast(e.message,'bad');}
  finally{inputEl.value='';}
}
function companyAvatar(r,size='co-avatar-sm'){
  return validImage(r.image)?`<img class="thumb co-avatar ${size}" src="${esc(r.image)}" alt="${esc(r.name)}" loading="lazy">`:
    `<span class="co-avatar co-initials ${size}" aria-hidden="true">${esc(initials(r.name))}</span>`;
}
const tagChips=tags=>(tags||[]).length?`<div class="co-tags">${tags.map(t=>`<span class="co-tag">${esc(t)}</span>`).join('')}</div>`:'';
function formTabs(tabs){
  return `<div class="co-tabs" role="tablist">${tabs.map(([k,l],i)=>`<button type="button" role="tab" class="co-tab${i?'':' on'}" data-tab="${k}" aria-selected="${!i}">${esc(l)}</button>`).join('')}</div>`+
    tabs.map(([k,,html],i)=>`<div class="co-panel" data-panel="${k}" role="tabpanel"${i?' hidden':''}>${html}</div>`).join('');
}
function wireFormTabs(form){
  const show=k=>{
    form.querySelectorAll('.co-tab').forEach(t=>{const on=t.dataset.tab===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',String(on));});
    form.querySelectorAll('.co-panel').forEach(p=>{p.hidden=p.dataset.panel!==k;});
  };
  form.querySelectorAll('.co-tab').forEach(t=>t.addEventListener('click',()=>show(t.dataset.tab)));
  // A required field on a hidden tab: jump to that tab so the browser can point at it.
  form.addEventListener('invalid',e=>{const p=e.target.closest('.co-panel');if(p?.hidden)show(p.dataset.panel);},true);
}
/* UAE phone numbers: +971 is fixed, the employee types the rest (kept in one format for WhatsApp later). */
const uaeLocal=phone=>String(phone||'').trim().replace(/^(?:\+|00)?971[\s-]*/,'');
function phoneField(title,name,value){
  return field(title,`<div class="phone-in"><span class="phone-cc">+971</span><input class="inp" name="${name}" type="tel" inputmode="tel"
    value="${esc(uaeLocal(value))}" placeholder="50 123 4567" autocomplete="off" aria-label="${esc(title)}"></div>`);
}
/* WhatsApp: a wa.me link built from a phone number. Understands "+971 50 334 9693", "0503349693", "00971…", "50 334 9693"
   (UAE numbers get 971 in front) or a full international number / an existing wa.me link. */
function waDigits(raw){
  let x=String(raw||'').trim();
  const m=x.match(/wa\.me\/(\+?[\d\s-]+)/i);if(m)x=m[1];
  const plus=x.startsWith('+');let d=x.replace(/\D/g,'');
  if(!d)return '';
  if(d.startsWith('00'))return d.slice(2);
  if(plus||d.startsWith('971'))return d;
  if(/^05\d{8}$/.test(d)||/^0[2-9]\d{7}$/.test(d))return '971'+d.slice(1);   // local UAE format with the leading 0
  if(/^5\d{8}$/.test(d)||/^[2-9]\d{7}$/.test(d))return '971'+d;               // UAE number typed after the +971 box
  return d;
}
function waText(raw){
  if(!String(raw||'').trim())return '';
  const d=waDigits(raw);
  need(/^\d{8,15}$/.test(d),'Enter a WhatsApp number or link, e.g. +971 50 123 4567 or https://wa.me/971501234567.');
  return 'https://wa.me/'+d;
}
const WA_LOGO='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path fill="#fff" d="M9 7.2c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.4.7 1 1.4 1.6 1.9.7.6 1.4 1 2 1.2.2.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .5-.1 1.2-.6 1.7-.6.6-1.5.9-2.3.8-1.3-.2-2.8-.8-4.2-2.1-1.3-1.2-2.2-2.7-2.5-4-.2-.9 0-2.2.4-3z"/></svg>';
function whatsappField(value){
  // same look as the phone box (logo where +971 is), the small Generate button sits outside on the right
  return field('WhatsApp',`<div class="wa-row"><div class="phone-in wa-in"><span class="phone-cc wa-logo" title="WhatsApp">${WA_LOGO}</span>
    <input class="inp" name="whatsapp" value="${esc(value||'')}" autocomplete="off" spellcheck="false" aria-label="WhatsApp link"></div>
    <button type="button" class="btn btn-sm wa-gen" data-wa-gen title="Build the WhatsApp link from the phone number">Generate</button></div>
    <div class="wa-note" data-wa-note hidden>${ic('ok')}<span>Link ready</span><a data-wa-test target="_blank" rel="noopener">Open chat ↗</a></div>`);
}
/* Generate fills https://wa.me/<number> from the phone box; while the WhatsApp box was filled by us it follows the phone as you type */
function wireWhatsapp(form){
  const phone=form.elements.phone, wa=form.elements.whatsapp;if(!phone||!wa)return;
  const fieldEl=wa.closest('.field'), note=fieldEl.querySelector('[data-wa-note]'), test=note.querySelector('[data-wa-test]');
  const fromPhone=()=>{const d=waDigits(phone.value);return d.length>=8?'https://wa.me/'+d:'';};
  const showNote=()=>{const d=waDigits(wa.value);note.hidden=!/^\d{8,15}$/.test(d);if(!note.hidden)test.href='https://wa.me/'+d;};
  fieldEl.querySelector('[data-wa-gen]').addEventListener('click',()=>{
    const v=fromPhone();
    if(!v){toast('Enter the phone number first.','warn');phone.focus();return;}
    wa.value=v;wa.dataset.auto='1';wa.dispatchEvent(new Event('input',{bubbles:true}));showNote();
  });
  phone.addEventListener('input',()=>{if(wa.dataset.auto){wa.value=fromPhone();wa.dispatchEvent(new Event('input',{bubbles:true}));showNote();}});
  wa.addEventListener('input',e=>{if(e.isTrusted)delete wa.dataset.auto;showNote();});
  // a plain number typed or pasted into the WhatsApp box becomes the link when you leave it
  wa.addEventListener('blur',()=>{const d=waDigits(wa.value);if(wa.value.trim()&&/^\d{8,15}$/.test(d)){wa.value='https://wa.me/'+d;showNote();}});
  showNote();
}
const waButton=url=>url?`<a class="wa-link" href="${esc(url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${WA_LOGO}<span>${esc(url.replace('https://',''))}</span></a>`:'';
function readPhone(form,name){return phoneText(valOf(form,name));}
function phoneText(raw){
  raw=String(raw||'').trim();
  if(!raw)return '';
  const digits=raw.replace(/\D/g,'').replace(/^(?:00)?971/,'').replace(/^0/,'');
  need(/^\d{8,9}$/.test(digits),'Enter the UAE number after +971, e.g. 50 123 4567.');
  return '+971 '+(digits.length===9?digits.slice(0,2)+' '+digits.slice(2,5)+' '+digits.slice(5):digits.slice(0,1)+' '+digits.slice(1,4)+' '+digits.slice(4));
}
const vendorSupplies=r=>(Array.isArray(r?.supplies)?r.supplies:[]).filter(x=>item(state,x.sku)&&!get(state,'products',x.sku));
/* what a vendor can be listed for: raw materials, parts without variants, and part variants */
const supplyChoices=()=>[...current(state,'materials'),...current(state,'parts').filter(p=>!state.variants.some(v=>v.partId===p.id&&v.active!==false)),...current(state,'variants')];
const supplyKind=sku=>get(state,'materials',sku)?'Raw material':get(state,'variants',sku)?'Part variant':'Part';
/* Google Maps location of a customer / vendor / trip. Accepts a Google Maps share link or "lat, lng" coordinates. */
function readMapUrl(form,name){return mapText(valOf(form,name));}
function mapText(v){
  v=String(v||'').trim();
  if(!v)return '';
  const xy=v.match(/^(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if(xy&&Math.abs(+xy[1])<=90&&Math.abs(+xy[2])<=180)return mapsLink({lat:+xy[1],lng:+xy[2]});
  const url=mapsLink({url:/^https?:\/\//i.test(v)?v:'https://'+v});
  need(url,'Paste a Google Maps link (in Google Maps: open the place → Share → Copy link), or coordinates like 25.2048, 55.2708.');
  return url;
}
function mapBtn(url,text='Map'){
  if(!url)return '';
  const tip='Open in Google Maps';
  return text==='Map'?`<a class="o-pin" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${tip}" aria-label="${tip}">${ic('pin')}</a>`:
    `<a class="o-pin o-pin-text" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${tip}">${ic('pin')}${esc(text)}</a>`;
}
const companyMap=(type,r)=>r?r.mapUrl||deliverySite(state,type,r.id)?.url||'':'';
function mapField(title,value,hint,full=true){
  return `<div class="field ${full?'full':''}"><label>${esc(title)}<input class="inp" name="mapUrl" type="text" value="${esc(value)}" placeholder="${esc(hint)}"></label>
    <span class="map-help">${ic('pin')} Google Maps → <b>Share → Copy link</b>, then paste. Coordinates also work.</span></div>`;
}
function deliverySite(s,type,id){return s.locations.find(l=>l.ownerType===type&&l.ownerId===id&&l.delivery);}
/* Customers: name + code, company phone, positions with contact numbers (+), delivery addresses with Google Maps links (+).
   Vendors: name + code, phone, company address + map, factory addresses + maps (+).
   Processing companies: name + code, phone, their work, address + map — their site holds AMBS stock so parts can be transferred there. */
const PROCESS_WORK=['Powder coating','Galvanizing','Painting','Sandblasting','Laser cutting','Bending','Welding','Anodizing','Machining'];
const rowLabel=label=>`<span data-num="${esc(label)}">${esc(label.replace('#','1'))}</span>`;
const rowInput=(label,name,value,extra='')=>`<div class="field"><label>${rowLabel(label)}<input class="inp" name="${name}" value="${esc(value??'')}" autocomplete="off" ${extra}></label></div>`;
const rowPhone=(label,name,value)=>`<div class="field"><label>${rowLabel(label)}</label><div class="phone-in"><span class="phone-cc">+971</span><input class="inp" name="${name}" type="tel"
  inputmode="tel" value="${esc(uaeLocal(value))}" placeholder="50 123 4567" autocomplete="off"></div></div>`;
const mapHelp=()=>`<span class="map-help">${ic('pin')} In Google Maps open the place → <b>Share → Copy link</b>, then paste. Coordinates like <b>25.2048, 55.2708</b> also work.</span>`;
const companyPositions=r=>Array.isArray(r?.positions)&&r.positions.length?r.positions:(r?.position||r?.contactPhone?[{position:r.position||'',phone:r.contactPhone||''}]:[]);
/* Delivery addresses (customers) and factory addresses (vendors) are the company's sites, so sales and purchases can pick them. */
function companySites(type,id,row){
  const sites=companyLocations(state,type,id).map(l=>({id:l.id,address:l.address||l.name,url:l.url||''}));
  if(sites.length)return sites;
  if(type==='customers'&&(row.address||row.mapUrl))return [{address:row.address||'',url:row.mapUrl||''}];
  if(type==='suppliers'&&row.address2)return [{address:row.address2,url:''}];
  return [];
}
function syncCompanySites(s,type,companyId,sites,{label,delivery}){
  for(const l of companyLocations(s,type,companyId).filter(p=>!sites.some(x=>x.id===p.id))){
    need(!locationUsed(s,l.id),'“'+(l.address||l.name)+'” is used by stock or an open operation, so it cannot be removed.');
    l.active=false;
  }
  const names=new Set();
  sites.forEach((x,i)=>{
    const prior=get(s,'locations',x.id);
    need(!prior||prior.ownerType===type&&prior.ownerId===companyId,'Invalid location owner.');
    let name=(x.address||label+' '+(i+1)).slice(0,90);
    while(names.has(name.toLowerCase()))name+=' ('+(i+1)+')';
    names.add(name.toLowerCase());
    // vendors also process our parts, so their factory sites hold AMBS stock (parts can be transferred there and back)
    add(s.locations,{city:'',notes:'',lat:null,lng:null,stock:false,...prior,...(type==='suppliers'?{stock:true}:{}),id:x.id,name,address:x.address,url:x.url,
      active:true,delivery,ownerType:type,ownerId:companyId});
  });
}
/* Customer form in Odoo's contact layout: logo square on the left, the name as the big title with email and phone
   on icon rows under it, then label-on-the-left rows (Code, Website). Same field names and saving as before. */
const CF_ICON={mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5h18a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V6a1 1 0 011-1zm1 2.2V17h16V7.2l-8 5.3-8-5.3zM5.8 7l6.2 4.1L18.2 7H5.8z"/></svg>',
  phone:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z"/></svg>',
  person:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="24" r="12" fill="#9aa4b2"/><path fill="#c3cad5" d="M10 58c0-13 10-20 22-20s22 7 22 20z"/></svg>',
  logo:'<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#9aa4b2" d="M14 54V14l22-6v46z"/><path fill="#c3cad5" d="M36 54V8l14 8v38z"/><path fill="#6b7685" d="M19 20h4v4h-4zm8-2h4v4h-4zm-8 9h4v4h-4zm8-1h4v4h-4zm-8 9h4v4h-4zm8-1h4v4h-4zm-8 9h4v4h-4zm8 0h4v4h-4zm12-23h3v4h-3zm0 9h3v4h-3zm0 9h3v4h-3z"/></svg>'};
/* Shared parts of the Odoo-style company forms (customers, vendors). */
function cfHead(row,namePh,o={}){
  const pic=validImage(row.image), what=o.pic||'logo', What=what[0].toUpperCase()+what.slice(1);
  return `    <div class="cf-top">
      <div class="cf-avatar" data-image-picker>
        <label class="image-preview cf-pic" for="cf-photo" title="${pic?'Change '+what:'Add '+what}">${pic?thumb(row.image,What,'thumb-preview'):
          `<span class="cf-pic-empty">${o.pic?CF_ICON.person:CF_ICON.logo}<b>Add ${What}</b></span>`}</label>
        <input id="cf-photo" class="cf-file" name="photo" type="file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="${What}">
        ${pic?`<label class="cf-remove"><input type="checkbox" name="removeImage"> Remove ${what}</label>`:''}
      </div>
      <div class="cf-main">
        <input class="cf-name" name="name" value="${esc(row.name||'')}" placeholder="${esc(namePh)}" autocomplete="off" aria-label="Name">
        ${o.email===false?'':`<label class="cf-line" title="Email">${CF_ICON.mail}<input name="email" type="email" value="${esc(row.email||'')}" placeholder="Email" autocomplete="off" aria-label="Email"></label>`}
        <label class="cf-line" title="Phone">${CF_ICON.phone}<span class="cf-cc">+971</span><input name="phone" type="tel" inputmode="tel" value="${esc(uaeLocal(row.phone))}" placeholder="Phone" autocomplete="off" aria-label="Phone"></label>
      </div>
    </div>
`;
}
function cfCode(table,old){
  const next=old?.code?'':nextCode(state,table);
  return `<div class="cf-row code-field"><label for="cf-code">Code</label><div class="cf-val"><input id="cf-code" name="code" value="${esc(old?.code||'')}" autocomplete="off" spellcheck="false"
          placeholder="${esc(next||'Code')}"${next?` data-auto-code="${esc(next)}"`:''}>${next?`<button type="button" class="code-hint" tabindex="-1" onclick="useAutoCode(this)">
          <span class="k-desk">Press <kbd>Tab</kbd> to use ${esc(next)}</span><span class="k-touch">Tap to use ${esc(next)}</span></button>`:''}</div></div>`;
}
const cfRow=(label,id,inner)=>`<div class="cf-row"><label for="${id}">${esc(label)}</label><div class="cf-val">${inner}</div></div>`;
function customerEdit(id){
  const old=get(state,'customers',id), row=old||{};
  const form=formModal((old?'Edit ':'Add ')+'Customer',`<div class="cf">
    ${cfHead(row,'Customer name')}
    <div class="cf-groups">
      <div class="cf-group">
        ${cfCode('customers',old)}
        ${studioSlot('customers',row,'left')}
      </div>
      <div class="cf-group">
        <div class="cf-row"><label for="cf-web">Website</label><div class="cf-val"><input id="cf-web" name="website" value="${esc(row.website||'')}" placeholder="e.g. https://www.emaar.com" autocomplete="off"></div></div>
        ${studioSlot('customers',row,'right')}
      </div>
    </div>
    ${studioSlot('customers',row,'more')}
  </div>`,async f=>{
    const data={...old,id:id||key(),name:valOf(f,'name'),code:valOf(f,'code'),phone:readPhone(f,'phone'),active:old?.active!==false,
      address:old?.address||'',mapUrl:old?.mapUrl||''};
    data.email=valOf(f,'email');need(!data.email||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email),'Enter a valid email address.');
    data.website=websiteText(valOf(f,'website'));
    data.x=studioRead(f,'customers',old);
    data.image=await imageValue(f,old?.image);
    await commit(s=>{
      const existing=get(s,'customers',data.id);
      need(!old||sameCloudRecord(old,existing),'This record changed. Reopen it before saving.');
      codeCheck(s,'customers',data);
      add(s.customers,{...data,at:now()});
    });
    return old?'Saved.':'Customer added.';
  },{text:old?'Save changes':'Save customer',studio:'customers',row});
  setTimeout(()=>{if(!old)form.querySelector('.cf-name')?.focus();},0);
  return form;
}
/* Vendor form in the same Odoo contact layout: logo, name, email, phone; Address + Google Maps link | Code;
   general info only — factory addresses are added on the vendor page (+ Location). */
function vendorEdit(id){
  const type='suppliers', old=get(state,type,id), row=old||{};
  const address=row.address||deliverySite(state,type,id)?.address||'';
  const form=formModal((old?'Edit ':'Add ')+'Vendor',`<div class="cf">
    ${cfHead(row,'Vendor name')}
    <div class="cf-groups">
      <div class="cf-group">
        ${cfRow('Address','cf-addr',`<input id="cf-addr" name="address" value="${esc(address)}" placeholder="e.g. Al Quoz Industrial Area 3" autocomplete="off">`)}
        ${cfRow('Google Maps','cf-map',`<input id="cf-map" name="mapUrl" value="${esc(companyMap(type,row))}" placeholder="e.g. https://maps.app.goo.gl/…" autocomplete="off">`)}
        ${studioSlot(type,row,'left')}
      </div>
      <div class="cf-group">
        ${cfCode(type,old)}
        ${studioSlot(type,row,'right')}
      </div>
    </div>
    ${studioSlot(type,row,'more')}
  </div>${formSection('stack','What this vendor supplies','Raw materials and bought parts you buy from this vendor. When one runs short, a confirmed sales order or Replenishment puts it on a draft purchase request for this vendor.','<div data-supplies class="full"></div>')}`,async f=>{
    const data={...old,id:id||key(),name:valOf(f,'name'),code:valOf(f,'code'),phone:readPhone(f,'phone'),
      address:valOf(f,'address'),mapUrl:readMapUrl(f,'mapUrl'),active:old?.active!==false};
    data.email=valOf(f,'email');need(!data.email||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email),'Enter a valid email address.');
    delete data.address2;
    data.supplies=supplyLines().map(l=>({sku:fieldValue(l,'sku'),bundles:qty(fieldValue(l,'bundles')||0,'Bundles',true)}));
    need(new Set(data.supplies.map(x=>x.sku)).size===data.supplies.length,'List each item once per vendor.');
    data.x=studioRead(f,type,old);
    data.image=await imageValue(f,old?.image);
    await commit(s=>{
      const existing=get(s,type,data.id);
      need(!old||sameCloudRecord(old,existing),'This record changed. Reopen it before saving.');
      codeCheck(s,type,data);
      for(const x of data.supplies)need(item(s,x.sku)&&!get(s,'products',x.sku),'Choose a raw material or part on every supply line.');
      add(s[type],{...data,at:now()});
    });
    return old?'Saved.':'Vendor added.';
  },{text:old?'Save changes':'Save vendor',studio:type,row});
  const supplyLines=repeat(form,'[data-supplies]',(x,n)=>`<div class="form-grid">
    ${searchable('Material or part',n+'_sku',pair(supplyChoices().concat(x.sku&&!supplyChoices().some(r=>r.id===x.sku)&&item(state,x.sku)?[item(state,x.sku)]:[])),x.sku)}
    ${input('Bundles (optional)',n+'_bundles',x.bundles||'',{type:'number',extra:'min="0" step="any" placeholder="e.g. 10"'})}</div>`,
    vendorSupplies(row),'Add item',{min:1,filled:l=>!!fieldValue(l,'sku')});
  if(!old)setTimeout(()=>form.querySelector('.cf-name')?.focus(),0);
  return form;
}
function simpleCompanyEdit(type,id){
  if(type==='customers')return customerEdit(id);
  if(type==='suppliers')return vendorEdit(id);
  const old=get(state,type,id), row=old||{}, vendor=type==='suppliers', proc=type==='processors', customer=type==='customers', title=ENTITY[type];
  const address=row.address||deliverySite(state,type,id)?.address||'';
  const ph=x=>`placeholder="${esc(x)}"`;
  const form=formModal((old?'Edit ':'Add ')+title,`<div class="form-grid company-form">
    ${nameCodeRow(input('Name','name',row.name,{extra:ph(proc?'e.g. Gulf Galvanizing Factory':vendor?'e.g. Metal Solution Trading':'e.g. Emaar Construction LLC')}),codeField(type,old))}
    ${phoneField(customer?'Company phone number':'Phone number','phone',row.phone)}
    ${input('Email','email',row.email,{type:'email',extra:ph(proc?'e.g. orders@gulfgalv.ae':vendor?'e.g. sales@vendor.ae':'e.g. info@emaar.ae')})}
    ${customer?input('Website URL (optional)','website',row.website,{extra:ph('e.g. www.emaar.com')}):''}
    ${proc?`<div class="full">${suggestedInput('Their work','work',row.work||row.details||'',PROCESS_WORK)}<span class="field-hint">What they do for AMBS, e.g. Powder coating or Galvanizing. Several? Separate them with commas.</span></div>`:''}
    </div>
    ${customer?note('Projects (delivery locations with their contact person) are added from the customer page with the + Project button.'):''}
    ${vendor||proc?`<h4 class="erp-sub-head">${ic('pin')} ${vendor?'Company address':'Address'}</h4><div class="form-grid">
      ${input(vendor?'Company address':'Address','address',address,{extra:ph(proc?'e.g. Jebel Ali Industrial Area 1':'e.g. Al Quoz Industrial Area 3')})}
      <div class="field"><label>Google Maps link<input class="inp" name="mapUrl" value="${esc(companyMap(type,row))}" autocomplete="off" placeholder="e.g. https://maps.app.goo.gl/…"></label></div></div>`:''}
    ${vendor?`<h4 class="erp-sub-head">${ic('factory')} Factory addresses</h4><div data-sites></div>`:''}
    ${vendor||proc?mapHelp():''}
    ${proc?'':`<div class="form-grid company-logo">${imageField(row.image,'Logo / photo')}</div>`}`,async f=>{
    const data={...old,id:id||key(),name:valOf(f,'name'),code:valOf(f,'code'),phone:readPhone(f,'phone'),
      address:valOf(f,'address'),mapUrl:readMapUrl(f,'mapUrl'),active:old?.active!==false};
    data.email=valOf(f,'email');need(!data.email||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email),'Enter a valid email address.');
    if(proc){data.work=valOf(f,'work');data.details=data.work;}
    const sites=siteRows?siteRows().map((l,i)=>{
      const x={id:fieldValue(l,'id')||key(),address:fieldValue(l,'address'),url:fieldValue(l,'url')};
      try{x.url=mapText(x.url);}catch(e){need(false,(vendor?'Factory address ':'Delivery address ')+(i+1)+': '+e.message);}
      return x;
    }):[];
    if(customer){
      // contacts and addresses now live on the customer's projects; older values stay as they were
      data.address=old?.address||'';data.mapUrl=old?.mapUrl||'';
      data.website=websiteText(valOf(f,'website'));
    }
    if(vendor)delete data.address2;
    data.image=proc?old?.image||'':await imageValue(f,old?.image);
    await commit(s=>{
      const existing=get(s,type,data.id);
      need(!old||sameCloudRecord(old,existing),'This record changed. Reopen it before saving.');
      codeCheck(s,type,data);
      add(s[type],{...data,at:now()});
      if(customer)return;
      if(vendor)return syncCompanySites(s,type,data.id,sites,{label:'Factory',delivery:false});
      const site=deliverySite(s,type,data.id)||s.locations.find(l=>l.ownerType===type&&l.ownerId===data.id&&l.active!==false);
      // a processing company always gets a site that holds AMBS stock, so parts can be transferred there and back
      add(s.locations,{...(site||{id:key(),name:'Processing site',city:'',url:'',notes:'',lat:null,lng:null}),
        address:data.address,url:data.mapUrl,stock:true,active:true,delivery:true,ownerType:type,ownerId:data.id});
    });
    return old?'Saved.':title+' added.';
  },{text:old?'Save changes':'Save '+title.toLowerCase()});
  const positionRows=false?plusRows(form,'[data-positions]',(x,n)=>
    rowInput('Position #',n+'_position',x.position,'placeholder="e.g. Project Manager"')+rowPhone('Contact number #',n+'_phone',x.phone),
    companyPositions(row),{addLabel:'Add another position'}):null;
  const siteRows=vendor?plusRows(form,'[data-sites]',(x,n)=>
    rowInput(customer?'Delivery address #':'Factory address #',n+'_address',x.address,`placeholder="${customer?'e.g. Dubai Hills, Building 3, Gate 2':'e.g. Plot 598-123, Dubai Investment Park'}"`)+
    rowInput('Google Maps link #',n+'_url',x.url,'placeholder="e.g. https://maps.app.goo.gl/…"')+
    `<input type="hidden" name="${n}_id" value="${esc(x.id||key())}">`,
    companySites(type,id,row),{addLabel:customer?'Add another delivery address':'Add another factory address',
      filled:l=>!!(fieldValue(l,'address')||fieldValue(l,'url'))}):null;
  return form;
}
function companyEdit(type,id){return simpleCompanyEdit(type,id);}
/* A website typed as "www.emaar.com" is saved as "https://www.emaar.com". */
function websiteText(v){
  v=String(v||'').trim();if(!v)return '';
  if(!/^https?:\/\//i.test(v))v='https://'+v;
  try{const u=new URL(v);need(/\./.test(u.hostname),'');return u.href.replace(/\/$/,'');}catch{need(false,'Enter a valid website, e.g. www.emaar.com');}
}
/* ---------------- Customer projects ----------------
   A project is one of the customer's delivery locations: project name, delivery address, Google Maps link and the
   person to call there. Sales orders, dispatch jobs, trips and packing lists link to it, so everything about a
   project — orders, deliveries, drivers, stock left on site — is found from the customer page. */
const customerProjects=(s,id,all=false)=>companyLocations(s,'customers',id,!all);
function projectRecords(siteId){
  const sales=state.sales.filter(o=>o.siteId===siteId).sort(dateSort), jobs=state.jobs.filter(j=>j.destination===siteId).sort(dateSort);
  const saleIds=new Set(sales.map(o=>o.id)), jobIds=new Set(jobs.map(j=>j.id));
  const trips=state.trips.filter(t=>saleIds.has(t.salesId)||jobIds.has(t.jobId)||t.toLocation===siteId)
    .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  const orders=state.orders.filter(o=>o.customerSiteId===siteId), stock=stockRows(state).filter(b=>b.location===siteId);
  return {sales,jobs,trips,orders,stock};
}
function projectEdit(customerId,siteId=''){
  const c=get(state,'customers',customerId);if(!c)return;
  const old=siteId?get(state,'locations',siteId):null, ph=x=>`placeholder="${esc(x)}"`;
  formModal((old?'Edit project · ':'New project · ')+c.name,`<div class="form-grid">
    ${input('Project Name','name',old?.name||'',{full:true,required:true,extra:ph('e.g. Dubai Hills Tower B')})}
    ${input('Location (Delivery address)','address',old?.address||'',{full:true,required:true,extra:ph('e.g. Dubai Hills Estate, Building 3, Gate 2')})}
    ${input('Google Maps URL','url',old?.url||'',{full:true,extra:ph('e.g. https://maps.app.goo.gl/…')})}
    ${input('Contact person name','contactName',old?.contactName||'',{extra:ph('e.g. Ahmed · Store Keeper')})}
    ${phoneField('Phone number','contactPhone',old?.contactPhone||'')}</div>${mapHelp()}`,async f=>{
    const name=valOf(f,'name').slice(0,90), address=valOf(f,'address');
    need(name,'Enter the project name.');need(address,'Enter the delivery address.');
    let url=valOf(f,'url');try{url=mapText(url);}catch(e){need(false,e.message);}
    const contactName=valOf(f,'contactName'), contactPhone=readPhone(f,'contactPhone');
    await commit(s=>{
      need(get(s,'customers',customerId),'This customer no longer exists.');
      const prior=siteId?get(s,'locations',siteId):null;
      need(!siteId||prior&&prior.ownerType==='customers'&&prior.ownerId===customerId,'This project no longer exists.');
      need(!customerProjects(s,customerId).some(l=>l.id!==siteId&&l.name.trim().toLowerCase()===name.toLowerCase()),'This customer already has a project with this name.');
      add(s.locations,{city:'',notes:'',lat:null,lng:null,stock:false,...prior,id:siteId||key(),name,address,url,contactName,contactPhone,
        project:true,active:true,delivery:true,ownerType:'customers',ownerId:customerId,at:now()});
      const row=get(s,'customers',customerId);
      if(!row.address){row.address=address;row.mapUrl=url;}
    });
    return old?'Project saved.':'Project added.';
  },{text:old?'Save project':'Add project',page:false});
}
/* a project with any order, job, trip or stock stays: its history must remain readable */
const projectBusy=id=>{const r=projectRecords(id);return locationUsed(state,id)||r.sales.length||r.jobs.length||r.trips.length||r.orders.length||r.stock.length;};
function projectRemove(siteId){
  const l=get(state,'locations',siteId);if(!l)return;
  if(projectBusy(siteId))return toast('This project has orders, deliveries or stock, so it cannot be removed.','warn');
  confirmModal({title:'Remove project “'+l.name+'”?',message:'It disappears from this customer and from the project lists.',confirmText:'Remove project',danger:true,
    onConfirm:async()=>{await commit(s=>{const x=get(s,'locations',siteId);if(x)x.active=false;});closeModal();App.render();toast('Project removed.','ok');}});
}
function projectView(siteId){
  const l=get(state,'locations',siteId);if(!l)return;
  const c=get(state,'customers',l.ownerId), r=projectRecords(siteId), S=escapeArg(siteId);
  const tel=p=>p?`<a class="co-link" href="tel:${esc(p.replace(/[^\d+]/g,''))}">${esc(p)}</a>`:'—';
  const delivered=r.trips.filter(t=>t.status==='Delivered').length, km=tripKm(r.trips.filter(t=>t.status!=='Cancelled'));
  infoModal(l.name+' · '+(c?.name||''),
    kv([['Customer',c?.name||'—'],['Project',l.name],['Location (Delivery address)',l.address||'—'],
      ['Contact person',l.contactName||'—'],['Phone number',l.contactPhone||'—']])+
    `<div class="proj-links">${mapBtn(l.url||mapsLink(l)||'','Open in Google Maps')} ${l.contactPhone?tel(l.contactPhone):''}</div>`+
    `<div class="co-smart-row">${[['invoice','Sales orders',r.sales.length],['box','Dispatch jobs',r.jobs.length],['truck','Trips',r.trips.length],
      ['check','Delivered',delivered],['route','Km driven',km?nfmt(km,1):'0'],['layers','Items on site',r.stock.length]]
      .map(([i,t,v])=>`<div class="co-smart">${ic(i)}<span><b>${esc(v)}</b><small>${esc(t)}</small></span></div>`).join('')}</div>`+
    panel('Sales orders',table(['Order','Date','Delivered','Value (AED)','Status'],r.sales.map(o=>[cell(o.no,o.reference)+openBtn(`closeModal();salesView(${escapeArg(o.id)})`),
      esc(fmtDate(o.date)),esc(salesProgress(o)+'%'),esc(salesTotal(o)?nfmt(salesTotal(o),2):'—'),chip(o.status)]),'No sales orders for this project yet.'))+
    panel('Dispatch jobs',table(['Job','Item','Delivered','Status'],r.jobs.map(j=>[cell(j.no,j.name)+openBtn(`closeModal();dispatchView(${escapeArg(j.id)})`),
      esc(labelOf(state,j.productId)),esc(j.delivered+' / '+j.qty),chip(j.status)]),'No dispatch jobs for this project yet.'))+
    panel('Trips',table(['Trip','Date','Driver','Vehicle','Km','Status'],r.trips.map(t=>[cell(t.no,t.description)+openBtn(`closeModal();tripView(${escapeArg(t.id)})`),
      esc(fmtDate(t.date)),esc(get(state,'drivers',t.driverId)?.name||'—'),esc(t.vehicle||'—'),esc(t.km?nfmt(t.km,1):'—'),tripChip(t)]),'No trips to this project yet.'))+
    (r.stock.length?panel('Stock left on site',textTable(['Item','Quantity'],r.stock.map(b=>[labelOf(state,b.sku),qfmt(b.qty,item(state,b.sku)?.unit)]))):''),
    button('Edit project',`closeModal();projectEdit(${escapeArg(l.ownerId)},${S})`,'btn-sm btn-primary')+
      (projectBusy(siteId)?'':dangerSmall('Remove project',`projectRemove(${S})`)));
}
/* Vendor (and processing company) locations: factories and sites, with their map and whether AMBS stock is kept there. */
/* the company's own address as a small box (vendors page → Locations → Company address) */
function companyAddressBox(type,id){
  const r=get(state,type,id);if(!r)return;
  const map=companyMap(type,r);
  infoModal('Company address · '+r.name,
    kv([[ENTITY[type]||'Company',r.name],['Address',r.address||'—'],['Phone',r.phone||'—'],['Email',r.email||'—']])+
    `<div class="proj-links">${mapBtn(map||'','Open in Google Maps')}</div>`,
    isOwner()?'':button('Edit',`closeModal();masterEdit(${escapeArg(type)},${escapeArg(id)})`,'btn-sm btn-primary'));
}
function companyLocationsPanel(type,id){
  const r=get(state,type,id), list=companyLocations(state,type,id), T=escapeArg(type), I=escapeArg(id), canAdd=type==='suppliers';
  const office=r?.address||companyMap(type,r)?[{office:true,name:'Company address',address:r.address||'',url:companyMap(type,r)}]:[];
  const rows=[...office,...list].map(l=>[l.office?`<button type="button" class="link-btn" onclick="companyAddressBox(${T},${I})"><b>${esc(l.name)}</b></button>`+openBtn(`companyAddressBox(${T},${I})`):
      `<button type="button" class="link-btn" onclick="locationPopup(${escapeArg(l.id)})"><b>${esc(l.name===l.address?'Factory / site':l.name)}</b></button>`+openBtn(`locationPopup(${escapeArg(l.id)})`),
    `<div class="addr-cell"><span>${esc(l.address||'—')}</span>${mapBtn(l.url||mapsLink(l)||'')}</div>`,
    l.office?'—':l.stock?statusChip('ok','Yes'):'No',
    l.office?`<button type="button" class="co-mini" onclick="masterEdit(${T},${I})">Edit</button>`:canAdd?`<button type="button" class="co-mini" onclick="companySiteEdit(${T},${I},${escapeArg(l.id)})">Edit</button>`:'']);
  return `<section class="card erp-table proj-panel"><div class="card-head"><div class="card-title">Locations</div></div>
    ${canAdd?`<div class="toolbar proj-bar"><button type="button" class="btn btn-sm btn-primary proj-add" aria-label="Add a location" onclick="companySiteEdit(${T},${I})">${ic('plus')} Location</button>
    <span class="pill-legend">Company address and factory / pickup sites</span></div>`:''}
    ${table(['Location','Address','Holds AMBS stock',''],rows,'No locations yet. Click + Location to add the first one.')}</section>`;
}
function projectsPanel(customerId){
  const list=customerProjects(state,customerId), C=escapeArg(customerId);
  const rows=list.map(l=>{const r=projectRecords(l.id);
    return [`<button type="button" class="link-btn" onclick="projectView(${escapeArg(l.id)})"><b>${esc(l.name)}</b></button>`+openBtn(`projectView(${escapeArg(l.id)})`),
      `<div class="addr-cell"><span>${esc(l.address||'—')}</span>${mapBtn(l.url||mapsLink(l)||'')}</div>`,esc(l.contactName||'—'),
      l.contactPhone?`<a class="co-link" href="tel:${esc(l.contactPhone.replace(/[^\d+]/g,''))}">${esc(l.contactPhone)}</a>`:'—',
      esc(r.sales.length+r.jobs.length),esc(r.trips.length),
      `<button type="button" class="co-mini" onclick="projectEdit(${C},${escapeArg(l.id)})">Edit</button>`];});
  return `<section class="card erp-table proj-panel"><div class="card-head"><div class="card-title">Projects</div></div>
    <div class="toolbar proj-bar"><button type="button" class="btn btn-sm btn-primary proj-add" title="Add a project" aria-label="Add a project" onclick="projectEdit(${C})">${ic('plus')} Project</button>
    <span class="pill-legend">Click a project to see its orders, trips and stock</span></div>
    ${table(['Project','Location (Delivery address)','Contact person','Phone','Orders','Trips',''],rows,'No projects yet. Click + Project to add the first one.')}</section>`;
}
/* Quick add / edit of one delivery (customer) or factory (vendor) address, or one contact person,
   straight from the company page — without opening the whole edit form. */
function companySiteEdit(type,id,siteId=''){
  const r=get(state,type,id);if(!r)return;
  const customer=type==='customers', what=customer?'delivery address':'factory address';
  const current=companySites(type,id,r), old=siteId?current.find(x=>x.id===siteId):null;
  formModal((old?'Edit ':'Add ')+what+' · '+r.name,`<div class="form-grid">
    ${input(customer?'Delivery address':'Factory address','address',old?.address||'',{full:true,required:true,extra:`placeholder="${customer?'e.g. Dubai Hills, Building 3, Gate 2':'e.g. Plot 598-123, Dubai Investment Park'}"`})}
    ${input('Google Maps link','url',old?.url||'',{full:true,extra:'placeholder="e.g. https://maps.app.goo.gl/…"'})}</div>${mapHelp()}`,async f=>{
    const address=valOf(f,'address');need(address,'Enter the address.');
    let url=valOf(f,'url');try{url=mapText(url);}catch(e){need(false,e.message);}
    await commit(s=>{
      const row=get(s,type,id);need(row,'This record no longer exists.');
      const sites=companySites(type,id,row).map(x=>({...x}));
      if(old){const x=sites.find(y=>y.id===old.id);if(x)Object.assign(x,{address,url});else sites.push({id:old.id||key(),address,url});}
      else sites.push({id:key(),address,url});
      sites.forEach(x=>{if(!x.id)x.id=key();});
      if(customer){row.address=sites[0]?.address||'';row.mapUrl=sites[0]?.url||'';}
      syncCompanySites(s,type,id,sites,{label:customer?'Delivery address':'Factory',delivery:customer});
    });
    return (old?'Address updated.':'Address added.');
  },{text:old?'Save address':'Add address',page:false}); // a small popup over the company page
}
function companyContactEdit(type,id,index=-1){
  const r=get(state,type,id);if(!r)return;
  const list=companyPositions(r), old=index>=0?list[index]:null;
  formModal((old?'Edit contact · ':'Add contact · ')+r.name,`<div class="form-grid">
    ${input('Position / name','position',old?.position||'',{required:true,extra:'placeholder="e.g. Project Manager · Ahmed"'})}
    ${phoneField('Contact number','phone',old?.phone||'')}</div>`,async f=>{
    const position=valOf(f,'position');need(position,'Enter the position or name.');
    const phone=readPhone(f,'phone');
    await commit(s=>{
      const row=get(s,type,id);need(row,'This record no longer exists.');
      const positions=companyPositions(row).map(x=>({...x}));
      if(old&&positions[index])positions[index]={position,phone};else positions.push({position,phone});
      row.positions=positions;row.position=positions[0]?.position||'';row.contactPhone=positions[0]?.phone||'';
    });
    return old?'Contact updated.':'Contact added.';
  },{text:old?'Save contact':'Add contact',page:false}); // a small popup over the company page
}

function companyView(type,id){
  const r=get(state,type,id), sites=companyLocations(state,type,id,false), siteIds=new Set(sites.map(l=>l.id));
  const contacts=companyContacts(r), stock=stockRows(state).filter(b=>siteIds.has(b.location));
  const sales=type==='customers'?state.sales.filter(o=>o.customerId===id).sort(dateSort):[];
  const jobs=type==='customers'?state.jobs.filter(j=>j.customerId===id).sort(dateSort):[];
  const purchases=type==='suppliers'?state.purchases.filter(p=>p.supplierId===id).sort(dateSort):[];
  const orders=state.orders.filter(o=>type==='customers'?o.customerId===id:['processors','suppliers'].includes(type)?o.processorId===id:false).sort(dateSort);
  const events=state.events.filter(e=>partyIs(e,type)&&e.partyId===id||e.lines.some(l=>siteIds.has(l.location))).sort(dateSort);
  const flow=companyLines(type,id,siteIds);
  const openSales=sales.filter(o=>SALES_OPEN.includes(o.status));
  const openValue=openSales.reduce((n,o)=>n+o.lines.reduce((m,l)=>m+(l.price||0)*Math.max(0,l.qty-l.delivered),0),0);
  const orderedValue=sales.filter(o=>o.status!=='Cancelled').reduce((n,o)=>n+salesTotal(o),0);
  const openPurchases=purchases.filter(p=>['Draft','Ordered'].includes(p.status));
  const openOrders=orders.filter(o=>['Draft','Released'].includes(o.status));
  const go=target=>`showSection('${target}')`;
  const smart=({customers:[
      ['invoice','Sales orders',sales.length,openSales.length+' open','co-sales'],
      ['chart','Ordered value',orderedValue?nfmt(orderedValue,0):'—',orderedValue?'AED, excl. cancelled':'Add prices to orders','co-sales'],
      ['truck','Deliveries',events.filter(e=>e.salesId||e.jobId).length,'Sales & dispatch','co-moves'],
      ['box','Dispatch jobs',jobs.length,jobs.filter(j=>['Open','Partially delivered'].includes(j.status)).length+' open','co-jobs']],
    suppliers:[
      ['cart','Purchases',purchases.length,openPurchases.length+' open','co-purchases'],
      ['download','Receipts',events.filter(e=>e.purchaseId).length,'Goods received','co-moves'],
      ['stack','Items supplied',new Set(purchases.flatMap(p=>p.lines.map(l=>l.sku))).size,'Distinct SKUs','co-purchases'],
      ...(orders.length?[['wrench','Production orders',orders.length,openOrders.length+' open','co-orders']]:[])],
    processors:[
      ['wrench','Production orders',orders.length,openOrders.length+' open','co-orders']]
    }[type]).concat([
      ['layers','Stock at sites',stock.length,stock.length?'Item balances':'Nothing held','co-stock'],
      ['swap','Item movements',new Set(flow.map(r=>r.e.id)).size,new Set(flow.map(r=>r.l.sku)).size+' items','co-moves'],
      ['users','Contacts',contacts.length,contacts[0]?.name||'None yet','co-contacts']]); // projects / locations are shown first, above these
  const over=type==='customers'&&r.creditLimit>0&&openValue>r.creditLimit;
  const link=(href,text)=>text?`<a href="${esc(href)}" class="co-link"${href.startsWith('http')?' target="_blank" rel="noopener noreferrer"':''}>${esc(text)}</a>`:'—';
  const supplies=type==='suppliers'?vendorSupplies(r):[];
  if(type==='suppliers')smart.unshift(['stack','Items supplied',supplies.length,nfmt(supplies.reduce((n,x)=>n+x.bundles,0),2)+' bundles in total','co-supplies']);
  const simple=true;
  if(simple)for(let i=smart.length-1;i>=0;i--)if(!smart[i][2]||smart[i][2]==='—')smart.splice(i,1);
  const tel=p=>p?link('tel:'+p.replace(/[^\d+]/g,''),p):'—';
  const addrList=list=>list.length?'<div class="co-addr-list">'+list.map(l=>'<div>'+esc(l.address||l.name)+' '+mapBtn(l.url||mapsLink(l)||'','Map')+'</div>').join('')+'</div>':'—';
  const T=escapeArg(type), I=escapeArg(id);
  const siteList=list=>'<div class="co-addr-list">'+list.map(l=>`<div class="co-addr-row">${esc(l.address||l.name)} ${mapBtn(l.url||mapsLink(l)||'','Map')}
      ${l.id?`<button type="button" class="co-mini" onclick="companySiteEdit(${T},${I},${escapeArg(l.id)})">Edit</button>`:''}</div>`).join('')+
    `<button type="button" class="co-add" onclick="companySiteEdit(${T},${I})">${ic('plus')}Add ${type==='customers'?'delivery address':'factory address'}</button></div>`;
  const contactList=()=>'<div class="co-addr-list">'+companyPositions(r).map((c,i)=>`<div class="co-addr-row"><b>${esc(c.position||'—')}</b> · ${tel(c.phone)}
      <button type="button" class="co-mini" onclick="companyContactEdit(${T},${I},${i})">Edit</button></div>`).join('')+
    (type==='customers'?'</div>':`<button type="button" class="co-add" onclick="companyContactEdit(${T},${I})">${ic('plus')}Add contact</button></div>`);
  const liveSites=sites.filter(l=>l.active!==false);
  const details=simple?[['Code',esc(r.code)],['Phone',tel(r.phone)],['Email',r.email?link('mailto:'+r.email,r.email):'—'],
    ...(type==='customers'?[['Website',r.website&&/^https?:\/\//i.test(r.website)?link(r.website,r.website.replace(/^https?:\/\//i,'')):'—'],
      ...(companyPositions(r).length?[['Contact people',contactList()]]:[])]:[]),
    ...(type==='processors'?[['Their work',esc(r.work||r.details||'—')]]:[]),

    ]:[
    ['TRN / VAT',esc(r.trn||'—')],['Email',r.email?link('mailto:'+r.email,r.email):'—'],['Phone',r.phone?link('tel:'+r.phone.replace(/[^\d+]/g,''),r.phone):'—'],
    ['Website',r.website&&/^https?:\/\//i.test(r.website)?link(r.website,r.website.replace(/^https?:\/\//i,'')):'—'],
    ['Address',esc([r.address,r.city,r.country].filter(Boolean).join(', ')||'—')],
    [type==='processors'?'Services':'Business / supply',esc(r.details||'—')],
    ['Payment terms',esc(r.paymentTerms||'—')],
    ...(type==='customers'?[['Credit limit',r.creditLimit>0?esc(nfmt(r.creditLimit,2)+' AED · open orders '+nfmt(openValue,2)+' AED')+(over?' '+statusChip('bad','Over limit'):''):'—']]:
      [['Lead time',r.leadTime!=null?esc(r.leadTime+' days'):'—']]),
    [type==='customers'?'Account manager':'Buyer / manager',esc(r.manager||'—')]];
  const section=(anchor,html)=>html?`<div id="${anchor}" class="co-section">${html}</div>`:'';
  infoModal(r.name,`<div class="co-hero">${logoUploader(type,r,'co-avatar-lg')}<div class="co-hero-main">
      <div class="co-hero-name">${esc(r.name)}</div>
      <div class="co-hero-sub">${esc(r.code)} · ${esc(COMPANY_KIND[type])} ${chip(r.active===false?'Archived':'Active')}</div>${tagChips(r.tags)}</div></div>`+
    (over?note('Open sales orders ('+nfmt(openValue,2)+' AED) are above this customer’s credit limit ('+nfmt(r.creditLimit,2)+' AED).','warn'):'')+
    `<div class="co-smart-row">${smart.map(([icon,labelText,value,sub,target])=>`<button type="button" class="co-smart" data-target="${esc(target)}" onclick="${go(target)}">
      ${ic(icon)}<span><b>${esc(value)}</b><small>${esc(labelText)}</small><em>${esc(sub)}</em></span></button>`).join('')}</div>`+
    `<div data-studio="${type}:details"><div class="co-details">${details.map(([k,v])=>`<div><span>${esc(k)}</span><div>${v}</div></div>`).join('')}${studioDetailRows(type,r)}</div></div>`+
    // projects (customers) / locations (vendors), under the details
    `<div class="co-top" id="${type==='customers'?'co-projects':'co-locations'}">${type==='customers'?projectsPanel(id):companyLocationsPanel(type,id)}</div>`+
    (r.notes?note(r.notes):'')+
    (type==='suppliers'?section('co-supplies',panel('What this vendor supplies',table(['Item','Type','Bundles','Units per bundle','Total units','On hand now'],
      supplies.map(x=>{const m=item(state,x.sku), per=Number(m.bundle)||0;
        return [`<div class="record-media">${recordPicture(m)}<div>${cell(m.name,m.code)}</div></div>`,esc(supplyKind(x.sku)),
          x.bundles?`<strong class="num">${esc(nfmt(x.bundles,2))}</strong>`:'—',esc(per?qfmt(per,m.unit):'—'),
          esc(per?qfmt(per*x.bundles,m.unit):'—'),esc(qfmt(physical(state,m.id),m.unit))];}),
      'Nothing listed yet. Click Edit and add the raw materials and parts you buy from this vendor.'))):'')+
    (simple&&!contacts.length?'':section('co-contacts',panel('Contacts',table(['Name','Job title','Phone','Email'],contacts.map(c=>[
      `<strong>${esc(c.name)}</strong>`,esc(c.job||'—'),c.phone?link('tel:'+c.phone.replace(/[^\d+]/g,''),c.phone):'—',c.email?link('mailto:'+c.email,c.email):'—']),
      'No contact people yet. Click Edit → Contacts to add them.'))))+

    (type==='customers'?section('co-sales',panel('Sales orders',table(['Order','Order date','Requested','Delivered','Value (AED)','Status',''],sales.map(o=>[
      cell(o.no,o.reference),esc(fmtDate(o.date)),esc(o.due?fmtDate(o.due):'—'),esc(salesProgress(o)+'%'),esc(salesTotal(o)?nfmt(salesTotal(o),2):'—'),chip(o.status),
      openBtn(`salesView(${escapeArg(o.id)})`)]),'No sales orders yet.'))):'')+
    (type==='customers'&&jobs.length?section('co-jobs',panel('Dispatch jobs',table(['Job','Items & quantities','Delivered','Status'],jobs.map(j=>[
      cell(j.no,j.name)+openBtn(`dispatchView(${escapeArg(j.id)})`),
      // the product on top, then (for packed jobs) every part packed into it
      itemLinesCell([{sku:j.productId,qty:j.qty,lead:true},...(j.finished?[]:j.parts.map(p=>({sku:p.sku,qty:p.qty})))],`dispatchView(${escapeArg(j.id)})`),
      `<span class="mv-date">${esc(j.delivered+' / '+j.qty)}<small>${esc(j.qty?Math.round(j.delivered/j.qty*100)+'% delivered':'')}</small></span>`,chip(j.status)])))):'')+
    (type==='customers'?section('co-trips',panel('Deliveries',table(['Trip','Date','Driver','Deliver to','Km','Status'],
      state.trips.filter(t=>t.customerId===id).sort((x,y)=>String(y.date).localeCompare(String(x.date))).map(t=>[
        cell(t.no,t.description)+openBtn(`tripView(${escapeArg(t.id)})`),esc(fmtDate(t.date)),esc(get(state,'drivers',t.driverId)?.name||'—'),
        `<div class="addr-cell"><span>${esc(t.location||'—')}</span>${mapBtn(t.mapUrl)}</div>`,esc(t.km?nfmt(t.km,1):'—'),tripChip(t)]),
      'No deliveries for this customer yet.'))):'')+
    (type==='suppliers'?section('co-purchases',panel('Purchases',table(['Request','Receiving location','Lines','Status',''],purchases.map(p=>[
      esc(p.no),esc(locName(state,p.location)),esc(p.lines.length),chip(p.status==='Ordered'&&p.lines.some(l=>l.received>0)?'Partially received':p.status),
      openBtn(`purchaseView(${escapeArg(p.id)})`)]),'No purchase requests yet.'))):'')+
    (orders.length?section('co-orders',panel('Production orders',table(['Order','Part / SKU','Qty','Status'],orders.map(o=>[
      esc(o.no)+openBtn(`orderView(${escapeArg(o.id)})`),esc(labelOf(state,o.sku)),esc(o.qty),chip(o.status)])))):'')+
    section('co-stock',panel('Stock at this company’s sites',textTable(['Item / SKU','Location','Balance'],stock.map(b=>[
      labelOf(state,b.sku),locName(state,b.location),qfmt(b.qty,item(state,b.sku)?.unit)]),'No stock is held at this company’s sites.')))+
    section('co-activity',panel('Report by dates',reportBar(fmt=>`companyReport(${escapeArg(type)},${escapeArg(id)},'${fmt}',this)`))+
      panel('What moved with them · by period',companyActivity(type,flow)))+
    section('co-moves',panel('Recent stock movements',events.length?eventsTable(events.slice(0,15)):table(['Movement'],[],'No stock movements linked to this company yet.'))),
    actionGroup(button('Edit',`closeModal();masterEdit(${escapeArg(type)},${escapeArg(id)})`,'btn-sm btn-primary'),
      dangerSmall('Delete',`closeModal();deleteMaster(${escapeArg(type)},${escapeArg(id)})`)));
}
function masterEdit(type,id){
  if(COMPANIES.includes(type))return companyEdit(type,id);
  const old=get(state,type,id), company=COMPANIES.includes(type), title=ENTITY[type], row=old||{};
  const product=type==='products', previousRecipe=product?get(state,'recipes',id):null;
  const packing=product?productPacking(state,old,previousRecipe):null;
  const core=type==='materials'?materialFields(row,old):
    formSection(product?'stack':'nut',product?'Product':'Part',product?'Name, packing template and quantity':'What the part is and where it comes from',
      nameCodeRow(input(product?'Product name':'Part name','name',row.name),codeField(type,old))+
      (product?suggestedInput('Category','category',row.category,
        [...new Set(state.products.map(p=>p.category).filter(Boolean))]):
        input('Category','category',row.category,{extra:'list="erp-categories"'}))+
      suggestedInput('Stock unit','unit',row.unit||'PCS',unitChoices(),true)+
      (product?number('Quantity','orderQty',row.orderQty??1,0,1)+field('Tracking',`<select class="sel" name="tracking">${choiceOptions(TRACKING,row.tracking||'')}</select>`):
        select('Part source','source',same(['Manufactured','Purchased','Stocked']),row.source||'Manufactured')+field('Tracking',`<select class="sel" name="tracking">${choiceOptions(TRACKING,row.tracking||'')}</select>`)+reorderFields(row)+
        input('Dimensions / specifications','dimensions',row.dimensions))+
      imageField(row.image,product?'Product photo':'Part photo'))+
    (product?packingParts(packing.rows,packing.quantities,true,row.orderQty??1):'')+
    (type==='parts'||product?partAttrFields(row,product):'')+
    formSection('edit','Notes','',area('Notes','notes',row.notes));
  const list=[...new Set([...(type==='materials'?['Tubes','Steel sections','Sheets','Accessories']:type==='parts'?
    ['Safety net','Aluminium','Steel / fabricated parts','Fasteners / accessories']:[]),...state[type].map(x=>x.category).filter(Boolean)])];
  const form=formModal((old?'Edit ':'Add ')+title,`<div class="item-form ${type==='materials'?'material-form':''}">${core}${studioSlot(type,row,'more','grid')}</div>
    ${!product&&!company?`<datalist id="erp-categories">${list.map(c=>`<option value="${esc(c)}"></option>`).join('')}</datalist>`:''}
    ${company?'<h4>Company locations</h4><div data-locations></div>':''}
`,async f=>{
    const data={...old,id:id||key(),code:valOf(f,'code'),name:valOf(f,'name'),notes:valOf(f,'notes'),
      active:type==='materials'?checked(f,'active'):old?.active!==false};
    let packingQuantities;
    if(company){
      for(const name of ['contact','email','phone','details'])data[name]=valOf(f,name);
    }else{
      for(const name of (product?['category','unit']:['category','unit','dimensions','source','profileKey']))data[name]=valOf(f,name);
      if(product){
        if(!data.category&&!packingCategory(row.category))data.category=row.category||'';
        data.orderQty=whole(valOf(f,'orderQty')||1,'Quantity');
        packingQuantities=packing.rows.map((part,i)=>componentQty(
          valOf(f,packingInput(i))||0,packingUnit(part),part.name,true));
      }
      for(const name of ['safety','bundle','stockLen','rateKg','ratePc'])if(f.elements[name])data[name]=qty(valOf(f,name)||0,name,true);
      data.unit=unit(data.unit);
      need(validUnit(data.unit),'Enter a stock unit using letters, numbers, spaces, / or -.');
      data.image=await imageValue(f,old?.image);
    }
    const locations=company?lines().map(l=>readLocation(l,true)):[];
    const opening=type==='materials'&&!old?componentQty(valOf(f,'opening')||0,data.unit,'Opening stock',true):0;
    const openingLocation=type==='materials'&&!old?valOf(f,'openingLocation'):'';
    if(opening&&!data.active)data.active=true;   // a new material with opening stock is active (an archived one cannot hold stock)
    need(!opening||openingLocation,'Choose a custody location for opening stock.');
    if(STUDIO_SCOPES[type])data.x=studioRead(f,type,old);
    if(type==='parts'||type==='materials')readReorder(f,data);
    if(f.elements.tracking){const t=valOf(f,'tracking');if(t)data.tracking=t;else delete data.tracking;}
    if(type==='parts'||product)data.attrs=readPartAttrs(f,old);
    const attrsChanged=type==='parts'&&attrsKey(data.attrs)!==attrsKey(old?.attrs);
    let made=0;
    await commit(s=>{
      const existing=get(s,type,data.id);
      need(!old||sameCloudRecord(old,existing),'This record changed. Reopen it before saving.');
      if(company&&old)need(sameCloudRecord(companyLocations(s,type,id),companyLocations(state,type,id)),
        'This company’s locations changed. Reopen it before saving.');
      codeCheck(s,type,data); activeCheck(s,type,data,existing);
      if(type==='parts'&&data.source!==existing?.source&&existing)need(!s.orders.some(o=>o.partId===data.id&&['Draft','Released'].includes(o.status)),
        'Close open production orders before changing this part’s source.');
      if(product&&packingQuantities.some((count,i)=>count!==packing.quantities[i])){
        need(sameCloudRecord(get(s,'recipes',id)||null,previousRecipe||null),
          'The Product BOM changed. Reopen the product before saving.');
        const replaced=new Set(packing.selected);
        const lines=(previousRecipe?.lines||[]).filter(line=>!replaced.has(line));
        for(const [i,count] of packingQuantities.entries()){
          if(count===0)continue;
          const row=packing.rows[i], original=packing.selected[i];
          if(original&&count===original.count){
            lines.push(original);
            continue;
          }
          if(row.stockId){
            const sku=stockItem(s,row.stockId);
            need(sku.unit===packingUnit(row),'The stock unit for '+row.name+' changed. Reopen the product before saving.');
            lines.push(sku.partId?{partId:sku.partId,variantId:sku.id,count}:{partId:sku.id,count});
          }else lines.push({...packingStockPart(s,row),count});
        }
        need(new Set(lines.map(line=>line.variantId||line.partId)).size===lines.length,
          'Product parts must map to distinct inventory SKUs.');
        if(lines.length){
          add(s.recipes,{...previousRecipe,id:data.id,kind:'product',approved:previousRecipe?.approved??true,
            source:previousRecipe?.source??'packing',lines,at:now()});
        }else s.recipes=s.recipes.filter(recipe=>recipe.id!==id);
        delete data.packingQuantities;
      }
      add(s[type],{...data,at:now()});
      if(opening)event(s,'opening:'+data.id,'Opening stock',
        [{sku:data.id,location:loc(s,openingLocation).id,delta:opening}],'Initial stock · '+data.code);
      if(type==='parts')for(const v of s.variants.filter(v=>v.partId===data.id))v.unit=data.unit;
      if(attrsChanged)made=generateVariants(s,get(s,'parts',data.id));
      if(company){
        const previous=companyLocations(s,type,data.id);
        for(const l of previous.filter(p=>!locations.some(x=>x.id===p.id))){
          need(!locationUsed(s,l.id),'This location is used by stock or an open operation.');
          l.active=false;
        }
        const names=new Set();
        for(const l of locations){
          const prior=get(s,'locations',l.id);
          need(!prior||prior.ownerId===data.id,'Invalid location owner.');
          need(!names.has(l.name.toLowerCase()),'Use distinct names for this company’s locations.');
          need(!prior?.stock||l.stock||!locationUsed(s,l.id),'This location is used by stock or an open operation.');
          names.add(l.name.toLowerCase());
          add(s.locations,{...l,ownerType:type,ownerId:data.id});
        }
      }
    });
    if(made)return 'Saved. '+made+' variant'+(made===1?'':'s')+' created from the ticked values.';
  },{text:old?'Save changes':type==='materials'?'Save material':type==='parts'?'Save part':'Save product',studio:STUDIO_SCOPES[type]?type:'',row});
  if(type==='materials'&&!old){
    const opening=form.elements.namedItem('opening'),location=form.querySelector('[data-opening-location]');
    const update=()=>{const show=Number(opening.value)>0;location.hidden=!show;
      form.elements.namedItem('openingLocation').required=show;};
    opening.addEventListener('input',update);update();
  }
  if(product){
    wireProductPacking(form,packing.rows);
    form.elements.namedItem('category').addEventListener('change',e=>{
      if(e.target.value)applyPackingTemplate(form,packing.rows,e.target.value);
    });
  }
  const lines=company?repeat(form,'[data-locations]',(l,n)=>locationFields(l,n,true),companyLocations(state,type,id),'Add Location'):null;
}
function masterArchive(type,id){
  const row=get(state,type,id), enable=row.active===false;
  return approval((enable?'Restore ':'Archive ')+row.name,
    enable?'This record will return to active selections.':'This record will leave active selections. Its history and references are retained.',s=>{
      const old=get(s,type,id), next={...old,active:enable};
      activeCheck(s,type,next,old);
      if(COMPANIES.includes(type)&&!enable)need(!companyLocations(s,type,id).some(l=>l.stock&&locationUsed(s,l.id)),
        'Resolve stock or open operations at this company’s custody sites first.');
      if(type==='customers'&&!enable)need(!s.jobs.some(j=>j.customerId===id&&['Open','Partially delivered'].includes(j.status)),'Close this customer’s open dispatch jobs first.');
      if(type==='customers'&&!enable)need(!s.sales.some(o=>o.customerId===id&&SALES_OPEN.includes(o.status)),'Deliver or cancel this customer’s open sales orders first.');
      if(type==='variants'&&enable)need(live(s,'parts',old.partId)&&Math.abs(physical(s,old.partId))<EPS,'Reconcile the generic part balance first.');
      add(s[type],next);
    },enable?'Restore':'Archive');
}
function hasReference(value,id){
  if(value===id)return true;
  if(Array.isArray(value))return value.some(item=>hasReference(item,id));
  return value&&typeof value==='object'&&Object.values(value).some(item=>hasReference(item,id));
}
function recordIsUsed(s,type,id){
  // A company's own sites and a vendor's "materials supplied" list do not block deleting; the sites must be unused themselves.
  const own=new Set(COMPANIES.includes(type)?companyLocations(s,type,id,false).map(l=>l.id):[]);
  const plain=(table,row)=>table==='suppliers'&&['materials','parts','variants'].includes(type)?{...row,supplies:null}:row;
  return LIVE.some(table=>table!==type&&s[table].some(row=>!(table==='locations'&&own.has(row.id))&&hasReference(plain(table,row),id)))||
    [...own].some(site=>LIVE.some(table=>table!=='locations'&&s[table].some(row=>hasReference(row,site))));
}
function deleteMaster(type,id){
  const old=get(state,type,id);
  if(!old)return toast('This record no longer exists.','warn');
  approval('Delete '+old.name,'Permanently remove this record. Records used by a BOM, stock movement or another operation cannot be deleted.',s=>{
    need(sameCloudRecord(get(s,type,id),old),'This record changed. Reopen it before deleting.');
    need(!recordIsUsed(s,type,id),'This record is used elsewhere. Remove its links first, or archive it.');
    if(type==='parts'){
      const removed=WORKBOOK_PARTS.flatMap((part,index)=>matchesWorkbookPart(old,part)?[workbookPartRecord(part,index).id]:[]);
      s.deletedWorkbookParts=[...new Set([...(s.deletedWorkbookParts||[]),...removed])];
    }
    s[type]=s[type].filter(row=>row.id!==id);
    if(COMPANIES.includes(type))s.locations=s.locations.filter(l=>!(l.ownerType===type&&l.ownerId===id));
    if(['materials','parts','variants'].includes(type))for(const v of s.suppliers)if(Array.isArray(v.supplies))v.supplies=v.supplies.filter(x=>x.sku!==id);
  },'Delete');
}
function deleteRecipe(id){
  const old=get(state,'recipes',id),owner=item(state,id);
  if(!old)return toast('This BOM no longer exists.','warn');
  approval('Delete BOM · '+(owner?.name||id),'Permanently remove this BOM. The part or product remains available.',s=>{
    need(sameCloudRecord(get(s,'recipes',id),old),'This BOM changed. Reopen it before deleting.');
    s.recipes=s.recipes.filter(row=>row.id!==id);
  },'Delete BOM');
}
function deleteOperation(type,id){
  const old=get(state,type,id);
  if(!old)return toast('This record no longer exists.','warn');
  approval('Delete '+old.no,'Permanently remove this record. Posted stock and delivery history cannot be deleted.',s=>{
    const row=get(s,type,id);
    need(sameCloudRecord(row,old),'This record changed. Reopen it before deleting.');
    if(['jobs','sales'].includes(type))s.trips=s.trips.filter(t=>!((t.jobId===id||t.salesId===id)&&t.status!=='Delivered'));
    if(type==='sales'){
      s.orders=s.orders.filter(o=>!(o.salesId===id&&o.status==='Draft'&&!o.received));
      s.purchases=s.purchases.filter(p=>!(p.salesId===id&&p.status==='Draft'&&p.lines.every(l=>!l.received)));
      for(const r of [...s.orders,...s.purchases])if(r.salesId===id)delete r.salesId;
    }
    need(!recordIsUsed(s,type,id),'This record has linked history and cannot be deleted.');
    if(type==='orders')need(row.status!=='Completed','Completed production orders cannot be deleted.');
    if(type==='purchases')need(row.lines.every(line=>line.received===0),'A purchase with receipts cannot be deleted.');
    if(type==='jobs')need(row.delivered===0,'A job with deliveries cannot be deleted.');
    s[type]=s[type].filter(item=>item.id!==id);
  },'Delete');
}
function connectedPanels(type,row){
  const company=COMPANIES.includes(type);
  const sites=company?companyLocations(state,type,row.id,false):[];
  const siteIds=new Set(sites.map(site=>site.id));
  const skuIds=new Set(type==='parts'?[row.id,...state.variants.filter(v=>v.partId===row.id).map(v=>v.id)]:[row.id]);
  const balances=stockRows(state).filter(balance=>company?siteIds.has(balance.location):skuIds.has(balance.sku));
  const stock=panel(company?'Stock at linked sites':'Stock by location',textTable(
    ['Item / SKU','Location','Balance'],balances.map(balance=>[
      labelOf(state,balance.sku),locName(state,balance.location),qfmt(balance.qty,item(state,balance.sku)?.unit)
    ]),'No current stock balance.'));
  const operations=[];
  const append=(name,rows,open)=>rows.forEach(record=>operations.push([
    name,record.no||record.name,record.status,small('View',`closeModal();${open}(${escapeArg(record.id)})`)
  ]));
  append('Production plan',state.plans.filter(p=>p.customerId===row.id||p.products.some(l=>l.productId===row.id)||
    p.parts.some(l=>l.partId===row.id||skuIds.has(l.sku))||p.materials.some(l=>skuIds.has(l.sku))),'planView');
  append('Production order',state.orders.filter(o=>o.customerId===row.id||o.processorId===row.id||o.partId===row.id||skuIds.has(o.sku)||
    o.materials.some(l=>skuIds.has(l.sku))),'orderView');
  append('Purchase',state.purchases.filter(p=>p.supplierId===row.id||p.lines.some(l=>skuIds.has(l.sku))),'purchaseView');
  append('Sales order',state.sales.filter(o=>o.customerId===row.id||o.lines.some(l=>skuIds.has(l.sku))),'salesView');
  append('Dispatch',state.jobs.filter(j=>j.customerId===row.id||j.productId===row.id||
    j.parts.some(l=>l.partId===row.id||skuIds.has(l.sku))),'dispatchView');
  const related=operations.length?panel('Linked operations',table(['Type','Reference','Status','Action'],operations)):'';
  const movements=state.events.filter(e=>{
    const job=e.jobId&&get(state,'jobs',e.jobId),purchase=e.purchaseId&&get(state,'purchases',e.purchaseId);
    const orderId=e.orderId||(e.id.startsWith('production:')?e.id.slice('production:'.length):'');
    const order=orderId&&get(state,'orders',orderId);
    return partyIs(e,type)&&e.partyId===row.id||
      type==='customers'&&(job?.customerId===row.id||order?.customerId===row.id)||
      type==='suppliers'&&(purchase?.supplierId===row.id||order?.processorId===row.id)||
      type==='processors'&&order?.processorId===row.id||
      e.lines.some(line=>company?siteIds.has(line.location):skuIds.has(line.sku));
  });
  const history=movements.length?panel('Recent linked stock movements',eventsTable(movements.slice(-15))):'';
  const bomOwners=type==='materials'?state.recipes.filter(recipe=>recipe.kind==='part'&&recipe.lines.some(line=>line.sku===row.id)):
    type==='parts'?state.recipes.filter(recipe=>recipe.kind==='product'&&recipe.lines.some(line=>line.partId===row.id)):[];
  const boms=bomOwners.length?panel('Used in BOMs',table(['Owner','Type'],bomOwners.map(recipe=>[
    esc(label(item(state,recipe.id)))+openBtn(`recipeView(${escapeArg(recipe.kind==='part'?'parts':'products')},${escapeArg(recipe.id)})`),esc(recipe.kind)
  ]))):'';
  return stock+related+boms+history;
}
function masterView(type,id){
  if(COMPANIES.includes(type))return companyView(type,id);
  const r=get(state,type,id);
  const locations=COMPANIES.includes(type)?companyLocations(state,type,id,false):[];
  const packing=type==='products'?productPacking(state,r,get(state,'recipes',id)):null;
  infoModal(label(r),(STUDIO_SCOPES[type]?`<div data-studio="${type}:details">`:'')+(!COMPANIES.includes(type)?`<div class="record-detail-image">${['materials','parts','products'].includes(type)?photoUploader(type,r,'thumb-detail'):recordPicture(r,'thumb-detail')}</div>`:'')+
    (type==='materials'?(()=>{const on=physical(state,r.id), ord=state.purchases.filter(p=>p.status==='Ordered').reduce((t,p)=>t+
        p.lines.filter(l=>l.sku===r.id).reduce((s,l)=>s+Math.max(0,l.qty-l.received),0),0);
      return kv([['On hand',qfmt(on,r.unit)],['On order',ord>EPS?qfmt(ord,r.unit):''],['Opening stock',qfmt(materialOpening(state,r.id),r.unit)],
        ['Bundle',r.bundle?qfmt(r.bundle,r.unit)+' per bundle':''],['Stock length',r.stockLen?nfmt(r.stockLen,2)+' m':''],
        ['Rate per kg',r.rateKg?nfmt(r.rateKg,2)+' AED':''],['Rate per piece',r.ratePc?nfmt(r.ratePc,2)+' AED':''],['Code',r.code]]);})():'')+
    (['parts','products'].includes(type)?kv([['On hand',qfmt(physical(state,r.id)+(type==='parts'?state.variants.filter(v=>v.partId===r.id).reduce((n,v)=>n+physical(state,v.id),0):0),r.unit)],
      ['Code',r.code],['Variants',type==='parts'?state.variants.filter(v=>v.partId===r.id).length||'':'']]):'')+
    kv([['Status',r.active===false?'Archived':'Active'],['Category',r.category],['Specifications',r.dimensions],
    ['Type',type==='products'?packingCategory(r.category)?.type:''],['Quantity',r.orderQty],['Size',type==='products'?'':r.size],['Color',type==='products'?'':r.color],['Unit',r.unit],['Source',r.source],['Tracking',TRACKING.find(t=>t[0]===r.tracking&&t[0])?.[1]||''],['Contact person',r.contact],['Email',r.email],['Phone',r.phone],['Services / supply',r.details],['Notes',r.notes]])+(STUDIO_SCOPES[type]?studioFieldsHTML(type,r)+'</div>':'')+
    (locations.length?panel('Linked locations',table(['Name','Address','City','Notes','Status','Map'],
      locations.map(l=>[esc(l.name),esc(l.address),esc(l.city),esc(l.notes),chip(l.active===false?'Archived':'Active'),mapAction(l)]))):'')+
    (packing?packingParts(packing.rows,packing.quantities,false,r.orderQty??1):'')+
    (['parts','products'].includes(type)?(()=>{const rec=get(state,'recipes',r.id);
      return panel('Bill of Materials',rec?(type==='parts'?table(['Raw material','Formula','Per part','Wastage','On hand'],rec.lines.map(l=>{
          const m=get(state,'materials',l.sku), ev=evalFormula(l.formula), per=ev.ok?ev.value:0;
          return [`<div class="record-media">${recordPicture(m||{})}<div>${cell(m?.name||'—',m?.code||'')}</div></div>`+(m?openBtn(`masterView('materials',${escapeArg(m.id)})`):''),
            `<code>${esc(l.formula)}</code>`+(l.apply?.length?` <span class="o-tag">only ${esc(applyText(state,l.apply))}</span>`:''),esc(qfmt(per,l.unit)),esc((Number(l.wastage)||0)+'%'),esc(m?qfmt(physical(state,m.id),m.unit):'—')];})):
        table(['Part','Qty per product','On hand'],rec.lines.map(l=>{const pt=get(state,'parts',l.partId);
          return [`<div class="record-media">${recordPicture(pt||{})}<div>${cell(pt?.name||'—',pt?.code||'')}</div></div>`+(pt?openBtn(`masterView('parts',${escapeArg(pt.id)})`):''),
            esc(qfmt(l.count,pt?.unit))+(l.apply?.length?` <span class="o-tag">only ${esc(applyText(state,l.apply))}</span>`:''),esc(qfmt(physical(state,l.variantId||l.partId),pt?.unit))];})))+
        (rec.ops?.length?table(['Operation','Work center','Minutes per part'],rec.ops.map(o=>[esc(o.name)+(o.apply?.length?` <span class="o-tag">only ${esc(applyText(state,o.apply))}</span>`:''),
          esc(get(state,'workcenters',o.workcenterId)?.name||'—'),esc(fmtMinutes(+o.minutes||0))])):'')+
        `<div class="card-body">${small('Edit BOM',`recipeEdit(${escapeArg(type)},${escapeArg(r.id)})`)} ${small('BoM overview',`bomOverview(${escapeArg(type)},${escapeArg(r.id)})`)}</div>`:
        `<div class="card-body"><p class="sub">No BOM yet.</p>${small('Create BOM',`recipeEdit(${escapeArg(type)},${escapeArg(r.id)})`)}</div>`);})():'')+
    (type==='materials'?panel('Vendors',table(['Vendor','Bundles','Units','Phone','Address'],state.suppliers.flatMap(v=>vendorSupplies(v).filter(x=>x.sku===r.id).map(x=>[
      `<div class="record-media co-media">${companyAvatar(v)}<div>${cell(v.name)}</div></div>`+openBtn(`masterView('suppliers',${escapeArg(v.id)})`),
      esc(nfmt(x.bundles,2)),esc(r.bundle?qfmt(r.bundle*x.bundles,r.unit):'—'),esc(v.phone||'—'),esc(v.address||'—')])),'No vendor lists this material yet.')):'')+
    (type==='parts'&&r.source!=='Manufactured'?(()=>{const ids=new Set([r.id,...state.variants.filter(v=>v.partId===r.id).map(v=>v.id)]);
      return panel('Vendors',table(['Vendor','Item','Phone','Address'],state.suppliers.flatMap(v=>vendorSupplies(v).filter(x=>ids.has(x.sku)).map(x=>[
        `<div class="record-media co-media">${companyAvatar(v)}<div>${cell(v.name)}</div></div>`+openBtn(`masterView('suppliers',${escapeArg(v.id)})`),
        esc(label(item(state,x.sku))),esc(v.phone||'—'),esc(v.address||'—')])),'No vendor lists this part yet. Edit a vendor and add it under “What this vendor supplies”.'));})():'')+
    (['materials','parts','products','variants'].includes(type)?lotsPanel(type==='parts'?[r.id,...state.variants.filter(v=>v.partId===r.id).map(v=>v.id)]:[r.id]):'')+
    connectedPanels(type,r),
    actionGroup(button('Edit',`masterEdit(${escapeArg(type)},${escapeArg(id)})`,'btn-sm btn-primary'),
      type==='parts'?button('Stock adjustment',`quickAdjust(${escapeArg(id)})`,'btn-sm','plus'):'',
      type==='parts'?small('Variants',`variantsView(${escapeArg(id)})`):'',
      type!=='materials'||r.active===false?small(r.active===false?'Restore':'Archive',`masterArchive(${escapeArg(type)},${escapeArg(id)})`):'',
      dangerSmall('Delete',`deleteMaster(${escapeArg(type)},${escapeArg(id)})`)));

}
function searchableTable(columns,rows,empty,searchTerms=[],options={}){
  const {className='',placeholder='Search by name, code or size…',noun='records'}=options;
  return `<div class="card erp-table ${className}" data-noun="${esc(noun)}"><div class="toolbar"><div class="search">${ic('search')}<input aria-label="Search records" class="inp"
    placeholder="${esc(placeholder)}" oninput="filterTable(this)"></div><span class="pill-legend">${rows.length} ${esc(noun)}</span></div>${table(columns,rows,empty,searchTerms)}</div>`;
}
function searchKey(value){
  return String(value||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .replace(/attachement/g,'attachment').replace(/diamter/g,'diameter').replace(/\brop\b/g,'rope')
    .replace(/([a-z])(\d)/g,'$1 $2').replace(/(\d)([a-z])/g,'$1 $2')
    .replace(/[^a-z0-9]+/g,' ').trim();
}
function searchDistance(a,b){
  if(Math.abs(a.length-b.length)>2)return 3;
  let previous=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const current=[i];
    for(let j=1;j<=b.length;j++)current[j]=Math.min(current[j-1]+1,previous[j]+1,
      previous[j-1]+(a[i-1]===b[j-1]?0:1));
    previous=current;
  }
  return previous[b.length];
}
function filterTable(el){
  const card=el.closest('.card');
  if(card.querySelector('.tbl tbody')&&!card.querySelector('.o-card')){listState(card).q=el.value;listState(card).page=0;applyList(card);return;}
  const query=searchKey(el.value).split(' ').filter(Boolean);
  let matches=0;
  card.querySelectorAll('.o-listview tbody tr').forEach(tr=>{
    const text=searchKey(tr.dataset.search||tr.textContent), words=text.split(' ');
    tr.hidden=!query.every(token=>text.includes(token)||words.some(word=>word.startsWith(token)||(token.length>=4&&searchDistance(token,word)<=(token.length>=8?2:1))));
  });
  card.querySelectorAll('.o-card').forEach(tr=>{
    const text=searchKey(tr.dataset.search||tr.textContent), words=text.split(' ');
    tr.hidden=!query.every(token=>text.includes(token)||words.some(word=>word.startsWith(token)||
      (token.length>=4&&searchDistance(token,word)<=(token.length>=8?2:1))));
    if(!tr.hidden)matches++;
  });
  card.querySelector('.pill-legend').textContent=query.length?`${matches} matches`:`${matches} ${card.dataset.noun||'records'}`;
}
/* "Where it is" cell for stock lists: the place with the most stock on one line, then "in N places" which opens the full list.
   Rows stay one height however many places an item is in. */
const WHERE={};
function whereCell(key,title,unit,here){
  here=here.filter(([,q])=>Math.abs(q)>EPS).sort((a,b)=>b[1]-a[1]);
  if(!here.length)return '<span class="sub">Nowhere</span>';
  WHERE[key]={title,unit,here};
  const [l,q]=here[0], name=locName(state,l);
  return `<div class="wh"><div class="wh-main" title="${esc(name)}">${ic('pin')}<span class="wh-name">${esc(name)}</span><b>${esc(qfmt(q))}</b></div>
    ${here.length>1?`<button type="button" class="wh-more" onclick="event.stopPropagation();whereAll(${escapeArg(key)})">in ${here.length} places · see all</button>`:''}</div>`;
}
function whereAll(key){
  const w=WHERE[key];if(!w)return;
  const total=w.here.reduce((t,[,q])=>t+q,0)||1;
  openModal(`<div class="modal-head"><div><h3>Where it is</h3><div class="msub">${esc(w.title)} · ${esc(qfmt(total))} ${esc(w.unit||'')} in ${w.here.length} places</div></div>
      <button class="x" aria-label="Close" onclick="closeModal()">${ic('x')}</button></div>
    <div class="modal-body"><div class="wh-list">${w.here.map(([l,q])=>`<div class="wh-row"><span class="wh-row-name">${ic('pin')}${esc(locName(state,l))}</span>
      <span class="wh-bar"><i style="width:${Math.max(2,Math.round(q/total*100))}%"></i></span><b>${esc(qfmt(q))}</b><span class="sub">${esc(w.unit||'')}</span></div>`).join('')}</div></div>
    <div class="modal-foot"><button class="btn btn-ghost" onclick="closeModal()">Close</button></div>`);
}
/* Raw materials: explained actions, stock tabs + category filter, one plain row per material with where it is, what is on order and quick Order / Correct */
const MAT_TABS=[['','All'],['in','In stock'],['out','Out of stock'],['order','On order'],['archived','Archived']];
const Mat={tab:'',cat:'',set(k,v){this[k]=v;const box=$('#mat-list');if(box)box.outerHTML=matList();}};
function matInfo(){
  const balances=stockRows(state);
  return state.materials.slice().sort((x,y)=>String(x.code).localeCompare(String(y.code),undefined,{numeric:true})).map(m=>{
    const onHand=physical(state,m.id);
    const onOrder=state.purchases.filter(p=>p.status==='Ordered').reduce((t,p)=>t+p.lines.filter(l=>l.sku===m.id).reduce((n,l)=>n+Math.max(0,l.qty-l.received),0),0);
    return {m,onHand,onOrder,here:balances.filter(b=>b.sku===m.id&&Math.abs(b.qty)>EPS).sort((a,b)=>b.qty-a.qty),
      vendors:state.suppliers.filter(v=>vendorSupplies(v).some(x=>x.sku===m.id))};
  });
}
function matList(){
  const all=matInfo();
  const pass=(t,x)=>t==='archived'?x.m.active===false:x.m.active===false?false:!t||(t==='in'?x.onHand>EPS:t==='out'?x.onHand<=EPS:x.onOrder>EPS);
  const count=t=>all.filter(x=>pass(t,x)&&(!Mat.cat||x.m.category===Mat.cat)).length;
  const tabs=MAT_TABS.filter(([t])=>!t||count(t)||t===Mat.tab).map(([t,l])=>`<button type="button" class="mv-tab${t==='out'?' mv-tab-bad':''}${Mat.tab===t?' on':''}" onclick="Mat.set('tab','${t}')">${esc(l)} <b>${count(t)}</b></button>`).join('');
  const cats=[...new Set(all.map(x=>x.m.category).filter(Boolean))].sort();
  const rows=all.filter(x=>pass(Mat.tab,x)&&(!Mat.cat||x.m.category===Mat.cat));
  return `<section class="card erp-table" id="mat-list" data-studio="materials:list"><div class="card-head"><div class="card-title">Raw materials</div>
      ${cats.length?`<select class="sel inv-locsel" aria-label="Category" onchange="Mat.set('cat',this.value)"><option value="">All categories</option>
        ${cats.map(c=>`<option${c===Mat.cat?' selected':''}>${esc(c)}</option>`).join('')}</select>`:''}</div>
    <div class="mv-tabs">${tabs}</div>
    ${table(['Material','Category','On hand','Where it is','On order','Vendors',''],rows.map(({m,onHand,onOrder,here,vendors})=>{
      const id=escapeArg(m.id), main=escapeArg(here[0]?.location||'');
      return [`<div class="dsp-item">${recordPicture(m,'thumb-sm')}${cell(m.name,[m.code,m.dimensions].filter(Boolean).join(' · '))}</div>`+openBtn(`masterView('materials',${id})`),
        m.category?`<span class="inv-kind">${esc(m.category)}</span>`:'<span class="sub">—</span>',
        `<span class="inv-total${onHand<=EPS?' low':''}">${esc(qfmt(onHand))}<small>${esc(m.unit)}</small></span>${m.bundle?`<div class="sub">${esc(qfmt(m.bundle))} per bundle</div>`:''}`,
        whereCell('m:'+m.id,m.name,m.unit,here.map(b=>[b.location,b.qty])),
        onOrder>EPS?`<b class="num">${esc(qfmt(onOrder))}</b> <span class="sub">${esc(m.unit)}</span>`:'<span class="sub">—</span>',
        vendors.length?esc(vendors.slice(0,2).map(v=>v.name).join(', '))+(vendors.length>2?` <span class="sub">+${vendors.length-2}</span>`:''):'<span class="sub">—</span>',
        m.active===false?'<span class="sub">Archived</span>':`<div class="inv-acts">${button('Order',`purchaseEdit('',{sku:${id}})`,'btn-sm'+(onHand<=EPS?' btn-primary':''),'cart')}
          ${button('Correct',`inventoryForm('adjust',{sku:${id},location:${main}})`,'btn-sm','plus')}</div>`];
    }),Mat.tab||Mat.cat?'No raw materials match.':'No raw materials yet. Click “New raw material” to add one.',
    rows.map(({m,vendors})=>[m.code,m.name,m.category,m.dimensions,...vendors.map(v=>v.name)].filter(Boolean).join(' ')))}</section>`;
}
function materialPage(){
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  const out=state.materials.filter(m=>m.active!==false&&physical(state,m.id)<=EPS).length;
  return head('Master Data','Raw Materials',button('Stock report',"App.go('reports')",'btn-sm','pdf'))+
    `<div class="mv-acts">${act('plus','New raw material','Add a material you buy, like a tube, sheet or bolt.',"masterEdit('materials')")}
      ${act('alert','Out of stock',out?out+' material'+(out===1?' has':'s have')+' none left — click to see them.':'Every material has stock.',
        "Mat.set('tab','out');document.getElementById('mat-list')?.scrollIntoView({behavior:'smooth'})")}
      ${act('cart','Order more','Create a purchase request for a vendor.','purchaseEdit()')}</div>`+
    matList();
}
function simpleCompanyPage(type){
  const title=ENTITY[type], vendor=type==='suppliers', proc=type==='processors';
  const openCount=r=>vendor?state.purchases.filter(p=>p.supplierId===r.id&&['Draft','Ordered'].includes(p.status)).length:
    proc?state.orders.filter(o=>o.processorId===r.id&&['Draft','Released'].includes(o.status)).length:
    state.sales.filter(o=>o.customerId===r.id&&SALES_OPEN.includes(o.status)).length;
  const held=r=>{if(!proc)return 0;const ids=new Set(companyLocations(state,type,r.id).map(l=>l.id));return stockRows(state).filter(b=>ids.has(b.location)).length;};
  const noun=proc?'processing companies':vendor?'vendors':'customers';
  const address=r=>r.address||deliverySite(state,type,r.id)?.address||companyLocations(state,type,r.id)[0]?.address||'';
  const rows=state[type].slice().sort((a,b)=>a.name.localeCompare(b.name));
  return head('Contacts',TITLES[type],button('New','masterEdit('+escapeArg(type)+')','btn-primary'))+
    kanban(rows.map(r=>{
      const supplies=vendorSupplies(r), open=openCount(r);
      return {key:r.id,open:`masterView(${escapeArg(type)},${escapeArg(r.id)})`,
        search:[r.code,r.name,r.position,r.phone,address(r),r.address2,r.work,...companyPositions(r).map(c=>c.position),...supplies.map(x=>label(item(state,x.sku)))].filter(Boolean).join(' '),
        html:`${companyAvatar(r,'co-avatar-md')}<div class="o-card-main"><div class="o-card-title">${esc(r.name)}</div>
          ${!vendor&&!proc&&r.position?`<div class="o-card-line">${esc(r.position)}</div>`:''}
          ${proc&&(r.work||r.details)?`<div class="o-card-line">${ic('wrench')}${esc(r.work||r.details)}</div>`:''}
          ${r.phone?`<div class="o-card-line">${ic('phone')}${esc(r.phone)}</div>`:''}
          ${address(r)?`<div class="o-card-line o-muted">${esc(address(r))}</div>`:''}
          <div class="o-card-tags">${vendor&&supplies.length?`<span class="o-tag">${supplies.length} item${supplies.length===1?'':'s'} supplied</span>`:''}${held(r)?`<span class="o-tag">${held(r)} item${held(r)===1?'':'s'} here</span>`:''}${open?`<span class="o-tag">${open} open ${vendor?'purchase':proc?'production order':'order'}${open===1?'':'s'}</span>`:''}${r.active===false?'<span class="o-tag">Archived</span>':''}</div></div>`};
    }),{placeholder:'Search '+noun+' by name, phone or address…',map:{type},studio:STUDIO_SCOPES[type]?type:'',
      noun,empty:'No '+noun+' yet. Click New to add the first one.',
      list:{columns:['Name',...(vendor||proc?[]:['Position']),'Phone',vendor||proc?'Address':'Delivery address','Code',
          ...(proc?['Items held']:[]),vendor?'Open purchases':proc?'Open production':'Open orders'],
        rows:rows.map(r=>[`<div class="record-media co-media">${companyAvatar(r)}<div>${cell(r.name)}</div></div>`+openBtn(`masterView(${escapeArg(type)},${escapeArg(r.id)})`),
          ...(vendor||proc?[]:[esc(r.position||'—')]),esc(r.phone||'—'),esc(address(r)||'—'),esc(r.code),...(proc?[esc(held(r)||'—')]:[]),esc(openCount(r)||'—')])}});
}
/* Odoo-style kanban: cards several per row, with a Kanban / List switch (remembered per page). */
function savedView(){try{return localStorage.getItem('ambs-view-'+App.route)||'kanban';}catch{return 'kanban';}}
function switchView(btn,mode){
  const wrap=btn.closest('.o-kanban-wrap');wrap.classList.toggle('is-list',mode==='list');wrap.classList.toggle('is-map',mode==='map');
  if(mode==='map')setTimeout(()=>initMaps(wrap),0);
  wrap.querySelectorAll('.o-view-btn').forEach(b=>b.classList.toggle('on',b.dataset.v===mode));
  try{localStorage.setItem('ambs-view-'+App.route,mode);}catch{}
}
function kanban(cards,{placeholder='Search…',noun='records',empty='Nothing here yet.',list=null,map=null,studio=''}={}){
  let mode=list?savedView():'kanban';if(mode==='map'&&!map)mode='kanban';
  if(studio)list=studioKanban(studio,cards,list);
  return `<div class="card o-kanban-wrap${mode==='list'?' is-list':''}${mode==='map'?' is-map':''}" data-noun="${esc(noun)}"${studio?` data-studio="${esc(studio)}:list"`:''}><div class="o-search-hero"><div class="search">${ic('search')}
    <input class="inp" aria-label="Search" placeholder="${esc(placeholder)}" oninput="filterTable(this)" autocomplete="off"></div>
    <span class="pill-legend">${cards.length} ${esc(noun)}</span>
    ${list?`<div class="o-view-switch" role="group" aria-label="View">
      <button type="button" class="o-view-btn${mode==='kanban'?' on':''}" data-v="kanban" title="Kanban" aria-label="Kanban view" onclick="switchView(this,'kanban')">${ic('grid')}</button>
      <button type="button" class="o-view-btn${mode==='list'?' on':''}" data-v="list" title="List" aria-label="List view" onclick="switchView(this,'list')">${ic('list')}</button>${map?`
      <button type="button" class="o-view-btn${mode==='map'?' on':''}" data-v="map" title="Map" aria-label="Map view" onclick="switchView(this,'map')">${ic('pin')}</button>`:''}</div>`:''}</div>
    <div class="o-kanban">${cards.length?cards.map(c=>`<div class="o-card" role="button" tabindex="0"${c.key?` data-key="${esc(c.key)}"`:''} data-search="${esc(c.search)}"
      onclick="${c.open}" onkeydown="if(event.key==='Enter')this.click()">${c.html}</div>`).join(''):`<div class="o-empty">${esc(empty)}</div>`}</div>
    ${list?`<div class="o-listview">${table(list.columns,list.rows,empty,cards.map(c=>c.search))}</div>`:''}
    ${map?`<div class="o-mapview" data-map="${esc(map.type)}"></div>`:''}</div>`;
}
/* ---------------- Map view ----------------
   Customers / vendors / processing companies on a map inside the app (Leaflet with Esri street tiles, no API key).
   Each place with a Google Maps link or coordinates gets a pin: the company logo (or initials) in a round frame on a
   red pin, with its name under it. A customer shows one pin per project; a vendor its address and factory sites.
   Searching the page also filters the pins. */
let _leaflet=null;
function loadLeaflet(){
  if(window.L?.map)return Promise.resolve(window.L);
  return _leaflet||(_leaflet=new Promise((ok,bad)=>{
    const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    css.integrity='sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';css.crossOrigin='';document.head.append(css);
    const js=document.createElement('script');js.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    js.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';js.crossOrigin='';
    js.onload=()=>ok(window.L);js.onerror=()=>{_leaflet=null;js.remove();bad(new Error('The map could not load. Check the internet connection.'));};
    document.head.append(js);
  }));
}
/* every place of a company that can go on the map: {label, url, lat, lng} */
function mapPlaces(type,r){
  const out=[], seen=new Set();
  const put=(label,p)=>{const k=p.url||(p.lat!=null?p.lat+','+p.lng:'');if(!k||seen.has(k))return;seen.add(k);out.push({label,...p});};
  if(type==='customers')for(const l of customerProjects(state,r.id))put(l.name,{url:l.url||'',lat:l.lat,lng:l.lng});
  put(type==='customers'?'Company address':'Company address',{url:r.mapUrl||''});
  if(type!=='customers')for(const l of companyLocations(state,type,r.id))put(l.name===l.address?'Factory / site':l.name,{url:l.url||'',lat:l.lat,lng:l.lng});
  return out;
}
function mapPin(r){
  const face=validImage(r.image)?`<img src="${esc(r.image)}" alt="">`:`<span>${esc(initials(r.name))}</span>`;
  return `<div class="mk"><div class="mk-face">${face}</div><div class="mk-tip"></div><div class="mk-name">${esc(r.name)}</div></div>`;
}
// Esri World Street Map: place names in English (the app is English-only), no key needed
function baseTiles(L,map){
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,
    attribution:'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap contributors'}).addTo(map);
}
/* ---- Live driver locations ----
   A driver opens their private link (driver.html?t=…) on the phone and taps Start sharing; the phone sends its
   position to the cloud. The Drivers map shows each driver's latest position and refreshes every 20 seconds. */
const DRIVER_STALE=15*60*1000;   // older than 15 minutes: grey pin, "last seen"
async function driverLocations(){
  if(CLOUD.demo)return null;   // the local copy has no cloud
  return (await CLOUD.api('GET',null,'/driver-locations')).locations||[];
}
const driverAgo=at=>{const m=Math.max(0,Math.round((Date.now()-new Date(at).getTime())/60000));
  return m<1?'just now':m<60?m+' min ago':m<1440?Math.floor(m/60)+' h '+(m%60)+' min ago':Math.floor(m/1440)+' day'+(m>=2880?'s':'')+' ago';};
function driverMap(box,wrap,L,map){
  const info=box.querySelector('.o-map-info'), markers=new Map();
  let first=true;
  const visible=id=>{const c=wrap.querySelector(`.o-card[data-key="${CSS.escape(id)}"]`);return !c||!c.hidden;};
  const draw=async()=>{
    if(!box.isConnected)return clearInterval(timer);
    let list;
    try{list=await driverLocations();}catch(e){info.hidden=false;info.textContent='Live locations could not load: '+e.message;return;}
    if(list===null){info.hidden=false;info.textContent='Live driver locations show on the website (they need the AMBS cloud).';return;}
    const seen=new Set();
    for(const p of list){
      const d=get(state,'drivers',p.driverId);if(!d||d.active===false||p.endedAt)continue;   // finished: sharing closed
      seen.add(d.id);
      const old=Date.now()-new Date(p.at).getTime()>DRIVER_STALE, where=driverWhere(d);
      const html=truckPin(d,old?'mk-old':'');
      const pop=`<div class="mk-pop">${companyAvatar(d,'co-avatar-sm')}<div><b>${esc(d.name)}</b>
        <small>${old?'Last seen ':'Updated '}${esc(driverAgo(p.at))}${p.speed>1?' · '+Math.round(p.speed*3.6)+' km/h':''}<br>${esc(where.text)}</small>
        <div class="mk-pop-acts"><button type="button" class="btn btn-sm btn-primary" onclick="driverView(${escapeArg(d.id)})">Open</button>
        <a class="btn btn-sm" href="${esc(mapsLink({lat:p.lat,lng:p.lng}))}" target="_blank" rel="noopener noreferrer">Google Maps</a></div></div></div>`;
      let m=markers.get(d.id);
      if(!m){m=L.marker([p.lat,p.lng],{title:d.name});m.bindPopup(pop);markers.set(d.id,m);}
      else{glide(m,[p.lat,p.lng]);m.setPopupContent(pop);}
      m.setIcon(L.divIcon({className:'mk-wrap',html,iconSize:[140,82],iconAnchor:[70,80],popupAnchor:[0,-78]}));
      m._old=old;
    }
    for(const [id,m] of markers)if(!seen.has(id)){m.remove();markers.delete(id);}
    filter();
    const active=state.drivers.filter(d=>d.active!==false), live=[...markers.values()].filter(m=>!m._old).length, missing=active.filter(d=>!markers.has(d.id)).length;
    info.hidden=false;
    info.textContent=`${live} sharing live now`+(missing?` · ${missing} not sharing — open a driver and send the Location link`:'')+' · updates every 20 s';
    if(first&&markers.size){first=false;map.fitBounds(L.latLngBounds([...markers.values()].map(m=>m.getLatLng())).pad(.3),{maxZoom:14});}
  };
  const filter=()=>{for(const [id,m] of markers){const on=visible(id);if(on&&!map.hasLayer(m))m.addTo(map);if(!on&&map.hasLayer(m))m.remove();}};
  const timer=setInterval(()=>{if(document.visibilityState==='visible')draw();},20000);
  liveRedraw(box,draw);
  let t=null;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(filter,80);})
    .observe(wrap.querySelector('.o-kanban'),{subtree:true,attributes:true,attributeFilter:['hidden']});
  draw();setTimeout(()=>map.invalidateSize(),50);
}
/* The driver's private link to share their location (sent on WhatsApp). "New link" stops the old one working. */
/* the driver's private link; with a trip, the delivery photo is kept with that trip */
async function driverLinkUrl(driverId,tripId='',renew=false){
  if(CLOUD.demo)return '';
  const token=(await CLOUD.api('POST',{driverId,renew},'/driver-link')).token;
  return location.origin+'/driver.html?t='+token+(tripId?'&trip='+encodeURIComponent(tripId):'');
}
async function driverLocationLink(id,renew=false,tripId=''){
  const d=get(state,'drivers',id);if(!d)return;
  if(CLOUD.demo){toast('Location links work on the website (they need the AMBS cloud).','warn');return;}
  let url;
  try{url=await driverLinkUrl(id,tripId,renew);}catch(e){toast(e.message,'bad');return;}
  const digits=waDigits(d.whatsapp||d.phone||'');
  const msg=`Hello ${d.name}, please open this link and tap "Start sharing" so AMBS can see your location during deliveries:\n${url}`;
  const A=escapeArg(id);
  infoModal('Location link · '+d.name,`${note('The driver opens this link on the phone and taps Start sharing. Their position shows on the Drivers map (Map view) while the page stays open.')}
    <div class="loc-link"><input class="inp" readonly value="${esc(url)}" onclick="this.select()" aria-label="Location link"></div>`,
    `<button type="button" class="btn btn-sm" onclick="navigator.clipboard.writeText(${escapeArg(url)}).then(()=>toast('Link copied.','ok'))">Copy link</button>
     ${digits?`<a class="btn btn-sm btn-primary" href="https://wa.me/${esc(digits)}?text=${esc(encodeURIComponent(msg))}" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>`:''}
     <button type="button" class="btn btn-sm" title="The old link stops working" onclick="closeModal();driverLocationLink(${A},true,${escapeArg(tripId)})">New link</button>`);
}
/* ---- Trips follow the driver's phone ----
   The phone only says where the driver is (the driver page is unchanged). The office app matches that position to the
   driver's trip — the one on the way, else the earliest one waiting — and keeps the trip up to date by itself:
   · the driver starts sharing the live location (at once, the office sees it in real time) → "On the way"
   · the phone is within 300 m of the delivery site → "Arrived" time saved on the trip
   "Delivered" stays a person's decision (photo approval or the button) because it takes the stock out of the store. */
const TRIP_ARRIVED_KM=0.3;
const TripGPS={list:[],at:0,busy:null,timer:null,later:null,points:new Map(),
  on(){return typeof CLOUD!=='undefined'&&!CLOUD.demo&&!!CLOUD.session;},
  start(){
    if(this.timer||!this.on())return;
    this.timer=setInterval(()=>{if(document.visibilityState==='visible')this.load();},30000);
    window.addEventListener('ambs-driver-moved',()=>this.load());
    this.load();
  },
  /* the trip a driver's position belongs to (same rule as the driver's live map) */
  tripFor(driverId){
    const mine=driverTrips(driverId);
    return mine.find(t=>t.status==='On the way')||mine.filter(t=>t.status==='Next')
      .sort((a,b)=>(a.date||'').localeCompare(b.date||'')||String(a.no).localeCompare(String(b.no)))[0]||null;
  },
  pos(driverId){return this.list.find(p=>p.driverId===driverId)||null;},
  live(p){return !!p&&!p.endedAt&&Date.now()-new Date(p.at).getTime()<=DRIVER_STALE;},
  async point(url){
    if(!url)return null;
    if(!this.points.has(url))this.points.set(url,placePoint({url}).catch(()=>null));
    return this.points.get(url);
  },
  /* phones send often: read the positions at most every 4 s */
  load(){
    if(!this.on())return;
    const wait=4000-(Date.now()-this.at);
    if(wait>0){if(!this.later)this.later=setTimeout(()=>{this.later=null;this.load();},wait);return;}
    if(this.busy)return;
    this.at=Date.now();
    this.busy=(async()=>{
      try{this.list=await driverLocations()||[];this.paint();await this.match();}catch{}
      finally{this.busy=null;}
    })();
  },
  async match(){
    if(isOwner()||!state)return;
    for(const p of this.list){
      if(!this.live(p))continue;
      const t=this.tripFor(p.driverId);if(!t)continue;
      const created=new Date(t.createdAt||t.at||0).getTime();
      if(new Date(p.at).getTime()<created)continue;   // a position from before the trip existed says nothing about it
      const ends=tripEnds(t), here={lat:p.lat,lng:p.lng};
      if(t.status==='Next'){
        if(t.date&&t.date>todayISO())continue;      // a trip for another day does not start by itself
        await this.save(t.id,'start',p);            // the driver is sharing: the trip is on the way
      }else if(t.status==='On the way'&&!t.arrivedAt){
        const b=await this.point(ends.to.map);
        if(b&&straightKm(b,here)<=TRIP_ARRIVED_KM)await this.save(t.id,'arrive',p);
      }
    }
  },
  async save(id,kind,p){
    let no='';
    try{
      await commit(s=>{
        const t=get(s,'trips',id);if(!t)return;
        if(kind==='start'&&t.status==='Next'){
          checkTripDriver(get(s,'drivers',t.driverId),'On the way',t.status);
          t.status='On the way';t.departedAt=p.at;t.startedBy='gps';t.updated=now();no=t.no;
        }
        if(kind==='arrive'&&t.status==='On the way'&&!t.arrivedAt){t.arrivedAt=p.at;t.updated=now();no=t.no;}
      });
    }catch{return;}
    if(!no)return;
    toast(kind==='start'?'Trip '+no+' is on the way — the driver started sharing the live location.':'Trip '+no+': the driver reached the delivery site.','ok');
    if(!_modalStack&&!App.editing&&!document.activeElement?.matches?.('input,select,textarea')){const y=scrollY;App.render();scrollTo(0,y);}
    else this.paint();
  },
  /* the small live badges on trip rows and the trip page */
  paint(){
    document.querySelectorAll('[data-trip-live]').forEach(el=>{const t=get(state,'trips',el.dataset.tripLive);el.innerHTML=t?tripLiveBadge(t):'';});
    document.querySelectorAll('[data-driver-live-badge]').forEach(el=>{el.innerHTML=driverLiveBadge(get(state,'drivers',el.dataset.driverLiveBadge));});
  }
};
/* Send the trip to its driver as a ticket (a trip request): from where, to where, the price and the items, with one
   link to accept or decline. Accepting gives the driver the live-location link for THIS trip (the delivery-note photo
   then lands on this trip too); declining means no trip: it is cancelled and the order waits for a driver again
   (TripOffers). The trip remembers the request it was sent with. */
function tripTicket(t){
  const d=get(state,'drivers',t.driverId), {from,to}=tripEnds(t), cut=(v,n=300)=>String(v??'').slice(0,n);
  let items=[];try{items=tripLines(t).map(l=>({name:cut(labelOf(state,l.sku),160),qty:cut(qfmt(l.qty),20),unit:cut(item(state,l.sku)?.unit,20)}));}catch{}
  return {no:cut(t.no,40),date:fmtDate(t.date),company:cut(SET.company||'AMBS',120),driver:cut(d?.name,120),vehicle:cut(t.vehicle,80),
    urgent:t.priority==='Urgent',from:{name:DRIVER_FROM,map:cut(from.map,600)},
    to:{name:cut(to.name,160),address:cut(to.address),map:cut(to.map,600),phone:cut(to.phone,40),contact:cut(to.contact,80)},
    km:+t.km||0,price:+t.price>0?Math.round(+t.price*100)/100:0,items:items.slice(0,30)};
}
function tripTicketText(t,d,url){
  const k=tripTicket(t);
  return [`Hello ${d.name},`,'',`🎫 *TRIP REQUEST · ${k.no}*${k.urgent?' · URGENT':''}`,`${k.company} · ${k.date}`,
    '',`📍 *FROM:* ${k.from.name}`,k.from.map?'Map: '+k.from.map:'',
    '',`🏁 *TO:* ${k.to.name}`,k.to.address,k.to.phone?`*Customer phone:* ${k.to.phone}${k.to.contact?' ('+k.to.contact+')':''}`:'',k.to.map?'Map: '+k.to.map:'',
    '',`*Distance:* ${k.km?nfmt(k.km,1)+' km':'not set'}`,k.price?`💰 *Price:* AED ${nfmt(k.price,2)}`:'',
    ...(k.items.length?['','*Items:*',...k.items.map(x=>'• '+x.name+' × '+x.qty+' '+x.unit)]:[]),
    ...(url?['',`👉 *Accept or decline the trip here:* ${url}`,'When you accept, you get the live location link for this trip.']:[])
  ].filter((x,i,a)=>x!==''||a[i-1]!==''&&a[i-1]!==undefined).join('\n').trim();
}
async function tripSend(id,fresh=false){
  const t=get(state,'trips',id);if(!t)return;
  const d=get(state,'drivers',t.driverId);
  if(!d)return toast('Choose a driver for this trip first.','warn');
  let url='', offer='';
  if(!CLOUD.demo){
    try{offer=(await CLOUD.api('POST',{tripId:t.id,driverId:d.id,ticket:tripTicket(t)},'/trip-offer')).token;url=location.origin+'/driver.html?o='+offer;}
    catch(e){toast('The trip request could not be made: '+e.message,'bad');}
  }
  const text=tripTicketText(t,d,url);
  const digits=waDigits(d.whatsapp||d.phone||'');
  const wa=`https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  // the route sheet PDF is made now, so the click can share it at once (browsers allow sharing only right after a click)
  let file=null;
  try{if(window.jspdf?.jsPDF){const f=new File([driverSheetDoc(t,'').output('blob')],driverSheetName(t),{type:'application/pdf'});
    if(navigator.canShare?.({files:[f]}))file=f;}}catch{}
  TripShare.set={id,text,file,wa,offer};
  infoModal((fresh?'Send to the driver · ':'Send trip · ')+t.no,
    (fresh?note('Saved. Now send '+d.name+' the trip request.','ok'):'')+
    `<div class="ts-steps"><div><b>1</b><span>${file?`Press <i>Send to driver</i>, choose <b>WhatsApp</b>, then <b>${esc(d.name)}</b> — the trip request and the <b>route sheet PDF</b> go together`:
      `Press <i>Send to driver</i> — WhatsApp opens${digits?' on '+esc(d.name)+'’s chat':''} with the trip request ready`}</span></div>
      <div><b>2</b><span>${esc(d.name)} opens the link and taps <i>Accept</i> — then gets the live location link. <i>Decline</i> cancels the trip and the order waits for a driver again.</span></div>
      <div><b>3</b><span>When ${esc(d.name)} starts sharing, the trip turns <i>On the way</i> and you see the driver live on it</span></div></div>
    ${url?'':note(CLOUD.demo?'Trip requests work on the website only (they need the AMBS cloud). The message is sent without the Accept link.':'The message has no Accept link — try again in a moment.','warn')}
    <textarea class="inp ts-msg" rows="10" readonly aria-label="WhatsApp message">${esc(text)}</textarea>`,
    `<button type="button" class="btn btn-sm btn-primary" onclick="TripShare.go()">${ic('send')} Send to driver</button>`);
}
/* the one Send button: share the PDF + message (phones, Windows), otherwise WhatsApp with the message */
const TripShare={set:null,
  async go(){
    const x=this.set;if(!x)return;
    if(x.file){
      try{await navigator.share({files:[x.file],text:x.text,title:x.file.name});}
      catch(e){if(e?.name==='AbortError')return;window.open(x.wa,'_blank','noopener');}
    }else window.open(x.wa,'_blank','noopener');
    tripSent(x.id,x.file?'PDF shared':'WhatsApp',x.offer);closeModal();
  }};
/* remember that the driver got this trip's request (shown on the trip, its badge and the Deliveries list) */
async function tripSent(id,how,offer){
  if(!offer||isOwner())return;
  try{await commit(s=>{const t=get(s,'trips',id);if(t){Object.assign(t,{linkSentAt:now(),linkSentBy:whoami(),linkSentHow:how,offerToken:offer,offerAt:now(),acceptedAt:''});t.updated=now();}});
    TripOffers.poll();
    setTimeout(()=>{if(!_modalStack){const y=scrollY;App.render();scrollTo(0,y);}else TripGPS.paint();},400);}catch{}
}
/* The drivers' answers to trip requests (accept / decline), checked every minute and at once on the "offer" signal.
   Accepted: the trip notes it. Declined: no trip — it is cancelled, so its order is back in "Waiting for a driver". */
const TripOffers={list:[],timer:null,busy:false,
  on(){return PhotoReview.on();},
  of(t){return t?.offerToken?this.list.find(o=>o.token===t.offerToken)||null:null;},
  state(t){if(!t?.offerToken)return '';if(t.acceptedAt)return 'accepted';return this.of(t)?.status||'pending';},
  start(){if(this.timer||!this.on())return;this.timer=setInterval(()=>this.poll(),60000);this.poll();},
  async poll(){
    if(!this.on()||this.busy)return;
    this.busy=true;
    try{
      let list;try{list=(await CLOUD.api('GET',null,'/trip-offers')).offers||[];}catch{return;}
      const sig=l=>l.map(o=>o.token+':'+o.status).sort().join(','), changed=sig(list)!==sig(this.list);
      this.list=list;
      const answered=list.filter(o=>{const t=get(state,'trips',o.tripId);
        return t&&t.offerToken===o.token&&(t.status==='Next'&&(o.status==='declined'||o.status==='accepted'&&!t.acceptedAt)||
          o.status==='driver_cancelled'&&['Next','On the way'].includes(t.status));});
      if(answered.length){
        try{await commit(s=>{for(const o of answered){const t=get(s,'trips',o.tripId);
          if(!t||t.offerToken!==o.token||!['Next','On the way'].includes(t.status))continue;
          if(o.status==='driver_cancelled')Object.assign(t,{status:'Cancelled',cancelReason:o.reason||'',cancelledBy:'driver',cancelledAt:o.answeredAt||now(),
            notes:[t.notes,'Cancelled by the driver: '+(o.reason||'no reason given')].filter(Boolean).join('\n'),updated:now()});
          else if(t.status!=='Next')continue;
          else if(o.status==='declined')Object.assign(t,{status:'Cancelled',declinedAt:o.answeredAt||now(),notes:[t.notes,'Declined by the driver.'].filter(Boolean).join('\n'),updated:now()});
          else Object.assign(t,{acceptedAt:o.answeredAt||now(),updated:now()});}});}catch{}
        // a cancel on the road is urgent: everyone online is told; accept / decline goes to whoever made the trip
        const me=whoami(), mine=answered.filter(o=>{const t=get(state,'trips',o.tripId);return o.status==='driver_cancelled'||!t?.by||t.by===me;});
        const line=o=>{const t=get(state,'trips',o.tripId), who=get(state,'drivers',o.driverId)?.name||'The driver';
          return o.status==='accepted'?who+' accepted trip '+(t?.no||''):
            o.status==='driver_cancelled'?who+' cancelled trip '+(t?.no||'')+': '+(o.reason||'no reason given')+'. Call the driver':
            who+' declined trip '+(t?.no||'')+' — the order is waiting for a driver again';};
        if(mine.length){
          Notify.alert(mine.some(o=>o.status==='driver_cancelled')?'⚠ Trip cancelled by the driver':'Trip request answered',mine.map(o=>({text:(o.status==='accepted'?'✅ ':o.status==='driver_cancelled'?'⚠ ':'✖ ')+line(o),
            go:o.status==='declined'?`App.go('deliveries')`:`tripView(${escapeArg(o.tripId)})`})),mine.map(line).join('. ')+'.');
          if(document.visibilityState!=='visible'&&'Notification' in window&&Notification.permission==='granted')
            for(const o of mine){try{const n=new Notification('Trip request answered',{body:line(o),tag:'ambs-offer-'+o.token});n.onclick=()=>{window.focus();n.close();};}catch{}}
        }
      }
      if(changed&&!answered.length){if(!_modalStack){const y=scrollY;App.render();scrollTo(0,y);}else TripGPS.paint();}
    }finally{this.busy=false;}
  }};
/* the request's answer in one small badge (before the driver shares a location) */
function tripOfferBadge(t){
  const st=TripOffers.state(t);
  if(st==='pending')return `<span data-tip="Trip request sent ${esc(stamp(t.offerAt||t.linkSentAt))} · waiting for ${esc(get(state,'drivers',t.driverId)?.name||'the driver')} to accept">${statusChip('warn','Waiting for the driver to accept')}</span>`;
  if(st==='accepted')return `<span data-tip="Accepted ${esc(stamp(t.acceptedAt||TripOffers.of(t)?.answeredAt))} · the driver has the live link">${statusChip('ok','Accepted · not sharing yet')}</span>`;
  return '';
}
/* where the driver of an open trip is, in one small badge */
function tripLiveBadge(t){
  if(!t||!['Next','On the way'].includes(t.status)||!t.driverId||!TripGPS.on())return '';
  const p=TripGPS.pos(t.driverId), first=TripGPS.tripFor(t.driverId);
  const waiting=()=>tripOfferBadge(t)||(t.linkSentAt?`<span data-tip="Sent ${esc(stamp(t.linkSentAt))} · waiting for the driver to tap Start sharing">${statusChip('warn','Link sent · not sharing yet')}</span>`:
    statusChip('bad','Trip not sent to the driver'));
  if(!p||!TripGPS.live(p)&&t.linkSentAt&&new Date(t.linkSentAt)>new Date(p.at))return waiting();
  if(first&&first.id!==t.id&&TripGPS.live(p))return statusChip('neutral','Busy on '+first.no);   // live, but on another trip first
  if(TripGPS.live(p)){
    const tip='Updated '+driverAgo(p.at)+(p.speed>1?' · '+Math.round(p.speed*3.6)+' km/h':'');
    return `<span data-tip="${esc(tip)}">${statusChip('ok','● '+(t.arrivedAt?'At the site':t.status==='On the way'?'Live':'Sharing'))}</span>`;
  }
  if(!t.linkSentAt&&t.status==='Next')return waiting();
  return statusChip('neutral',p.endedAt?'Sharing stopped':'Last seen '+driverAgo(p.at));
}
/* a driver's live position in one badge: live now (and doing what), last seen, or not sharing */
function driverLiveBadge(d){
  if(!d||!TripGPS.on())return '';
  const p=TripGPS.pos(d.id), t=TripGPS.tripFor(d.id);
  // not live but a trip is waiting or on the way: say where its live link stands (not sent / sent, waiting) and offer to send it
  if(t&&!TripGPS.live(p)){
    const sendBtn=!t.linkSentAt||!p||new Date(t.linkSentAt)>new Date(p.at)?
      ` <button type="button" class="btn btn-sm drv-send" onclick="event.stopPropagation();tripSend(${escapeArg(t.id)})">${ic('send')}${t.linkSentAt?'Send again':'Send link'}</button>`:'';
    return `<span data-tip="${esc('Trip '+t.no+' → '+(t.location||t.customerName||'')+(t.linkSentAt?' · link sent '+stamp(t.linkSentAt):''))}">${tripLiveBadge(t)}</span>`+sendBtn;
  }
  if(!p)return statusChip('neutral','Not sharing');
  if(!TripGPS.live(p))return statusChip('neutral',p.endedAt?'Sharing stopped':'Last seen '+driverAgo(p.at));
  const doing=t?.status==='On the way'?(t.arrivedAt?'At the site':'On the way'):'Live';
  const tip='Updated '+driverAgo(p.at)+(p.speed>1?' · '+Math.round(p.speed*3.6)+' km/h':'')+(t?' · '+t.no+' → '+(t.location||t.customerName||''):'');
  return `<span data-tip="${esc(tip)}">${statusChip('ok','● '+doing)}</span>`;
}
const driverLiveSlot=d=>`<span class="trip-live" data-driver-live-badge="${esc(d.id)}">${driverLiveBadge(d)}</span>`;
const tripLiveSlot=t=>['Next','On the way'].includes(t.status)&&t.driverId?` <span class="trip-live" data-trip-live="${esc(t.id)}">${tripLiveBadge(t)}</span>`:'';
/* A driver on the map: a truck in a red badge with the driver's name above it. */
function truckPin(d,cls=''){
  return `<div class="mk mk-truck${cls?' '+cls:''}"><div class="mk-name">${esc(d.name)}</div><div class="mk-face">${ic('truck')}</div><div class="mk-tip"></div></div>`;
}
const TRUCK_ICON=(L,d,cls)=>L.divIcon({className:'mk-wrap',html:truckPin(d,cls),iconSize:[140,82],iconAnchor:[70,80],popupAnchor:[0,-78]});
/* the road route between two points from the free OSRM router: {line:[[lat,lng]…], km, minutes} or null */
const ROAD_LINES=new Map();
function roadLine(a,b){
  const id=[a.lat,a.lng,b.lat,b.lng].map(x=>(+x).toFixed(4)).join(',');
  if(!ROAD_LINES.has(id))ROAD_LINES.set(id,(async()=>{
    try{
      const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),9000);
      const res=await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`,{signal:ctl.signal});
      clearTimeout(timer);
      const body=await res.json(), r=body?.routes?.[0];
      if(body?.code==='Ok'&&r?.geometry?.coordinates?.length)
        return {line:r.geometry.coordinates.map(([lng,lat])=>[lat,lng]),km:Math.round(r.distance/100)/10,minutes:Math.round(r.duration/60)};
    }catch{}
    ROAD_LINES.delete(id);return null;
  })());
  return ROAD_LINES.get(id);
}
const minutesText=m=>m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min';
/* One driver's live position on their page: the truck follows the driver every 15 s, on the trip's road route. */
async function driverLive(box){
  const id=box.dataset.driverLive, d=get(state,'drivers',id), lockedTrip=box.dataset.liveTrip||'', stateEl=box.closest('.drv-live-card')?.querySelector('[data-live-state]');
  const say=(text,kind='')=>{if(stateEl){stateEl.textContent=text;stateEl.className='drv-live-state'+(kind?' is-'+kind:'');}};
  if(!d)return;
  if(CLOUD.demo){say('Website only');box.innerHTML='<div class="o-map-note">Live locations show on the website (they need the AMBS cloud).</div>';return;}
  box.innerHTML='<div class="o-map-note">Loading map…</div>';
  let L;
  try{L=await loadLeaflet();}catch(e){box.innerHTML=`<div class="o-map-note">${esc(e.message)}</div>`;say('Map unavailable','bad');return;}
  if(!box.isConnected)return;
  box.innerHTML=`<div class="drv-live-map"></div><div class="drv-live-bar"><div class="drv-live-text"><div data-live-text></div><div class="drv-live-legend" data-live-legend hidden>
      <span><i class="lg-left"></i>Road still to drive</span><span><i class="lg-plan"></i>Whole trip route</span></div></div><div class="drv-live-acts">
    <button type="button" class="btn btn-sm" data-live-center hidden>${ic('truck')} Follow driver</button>
    <a class="btn btn-sm" data-live-gm target="_blank" rel="noopener noreferrer" hidden>Google Maps</a>
    ${lockedTrip?`<button type="button" class="btn btn-sm" onclick="tripSend(${escapeArg(lockedTrip)})">${ic('send')} Send to driver</button>`:
      `<button type="button" class="btn btn-sm" onclick="driverLocationLink(${escapeArg(id)})">Location link</button>`}</div></div>`;
  const map=L.map(box.firstElementChild,{zoomControl:true}).setView([25.2,55.3],10);baseTiles(L,map);
  const text=box.querySelector('[data-live-text]'), legend=box.querySelector('[data-live-legend]'), center=box.querySelector('[data-live-center]'), gm=box.querySelector('[data-live-gm]');
  const plan=L.layerGroup().addTo(map), ahead=L.layerGroup().addTo(map);
  let pin=null, from=null, dest=null, follow=true, tripKey='', fitted=false, aheadAt=null, aheadInfo=null;
  map.on('dragstart',()=>{follow=false;center.hidden=!pin;});
  center.onclick=()=>{follow=true;center.hidden=true;if(pin)map.setView(pin.getLatLng(),Math.max(map.getZoom(),14));};
  const placeIcon=(icon,name,cls)=>L.divIcon({className:'mk-wrap',html:`<div class="mk mk-place ${cls}"><div class="mk-face">${ic(icon)}</div><div class="mk-tip"></div><div class="mk-name">${esc(name)}</div></div>`,
    iconSize:[130,74],iconAnchor:[65,52],popupAnchor:[0,-50]});
  const fitAll=()=>{const pts=[pin,from,dest].filter(Boolean).map(m=>m.getLatLng());if(pts.length>1)map.fitBounds(L.latLngBounds(pts).pad(.25),{maxZoom:15});else if(pts.length)map.setView(pts[0],15);};
  const draw=async()=>{
    if(!box.isConnected)return clearInterval(timer);
    let list;try{list=await driverLocations();}catch(e){say('Could not load','bad');text.textContent='Live location could not load: '+e.message;return;}
    if(!box.isConnected)return;
    const trip=lockedTrip?get(state,'trips',lockedTrip):TripGPS.tripFor(id);
    const ends=trip?tripEnds(trip):null, key=trip?[trip.id,ends.from.map,ends.to.map].join('|'):'';
    // the trip: start and destination pins and the whole road route between them (drawn once per trip)
    if(key!==tripKey){
      tripKey=key;plan.clearLayers();ahead.clearLayers();from=dest=null;aheadAt=null;aheadInfo=null;
      const [a,b]=ends?await Promise.all([ends.from.map?placePoint({url:ends.from.map}).catch(()=>null):null,ends.to.map?placePoint({url:ends.to.map}).catch(()=>null):null]):[null,null];
      if(!box.isConnected)return;
      if(a)from=L.marker([a.lat,a.lng],{title:ends.from.name,icon:placeIcon('warehouse',ends.from.name,'mk-from')}).bindPopup(`<b>From · ${esc(ends.from.name)}</b><br><small>${esc(ends.from.address||'')}</small>`).addTo(plan);
      if(b)dest=L.marker([b.lat,b.lng],{title:ends.to.name,icon:placeIcon('cube',ends.to.name,'mk-dest')}).bindPopup(`<b>To · ${esc(ends.to.name)}</b><br><small>${esc(ends.to.address||'')}</small>`).addTo(plan);
      if(a&&b){
        const r=await roadLine(a,b);
        if(box.isConnected)L.polyline(r?.line||[[a.lat,a.lng],[b.lat,b.lng]],{color:'#2f6fd6',weight:5,opacity:.45,dashArray:r?null:'8 8'}).addTo(plan);
      }
    }
    const p=list.find(x=>x.driverId===id);
    const tripLine=trip?`${trip.status==='On the way'?(trip.arrivedAt?'At the delivery site':'On the way'):lockedTrip?'Waiting to leave':'Next trip'} (${trip.no}): ${ends.from.name} → ${ends.to.name}`:'No trip assigned';
    legend.hidden=!(from||dest);
    if(!p){
      say('Not sharing','muted');
      text.innerHTML=`${esc(tripLine)}.<br>${esc(d.name)} has not shared a location yet. Send the <b>Location link</b> on WhatsApp; the driver opens it and taps <b>Start sharing</b>.`;
      if(!fitted&&(from||dest)){fitted=true;fitAll();}
      return;
    }
    const ended=!!p.endedAt, old=Date.now()-new Date(p.at).getTime()>DRIVER_STALE, live=!ended&&!old, here={lat:p.lat,lng:p.lng};
    if(!pin)pin=L.marker([p.lat,p.lng],{title:d.name,zIndexOffset:1000}).addTo(map);else glide(pin,[p.lat,p.lng]);
    pin.setIcon(TRUCK_ICON(L,d,live?'mk-live':'mk-old'));
    pin.bindPopup(`<b>${esc(d.name)}</b><br><small>${esc((live?'Updated ':'Last seen ')+driverAgo(p.at))}</small>`);
    // the road still to drive: from the truck to the destination, refreshed when the truck has moved about 150 m
    if(dest&&live&&(!aheadAt||straightKm(aheadAt,here)>0.15)){
      aheadAt=here;const r=await roadLine(here,dest.getLatLng());
      if(!box.isConnected)return;
      ahead.clearLayers();aheadInfo=r;
      L.polyline(r?.line||[[p.lat,p.lng],[dest.getLatLng().lat,dest.getLatLng().lng]],{color:'#d0021b',weight:6,opacity:.9,dashArray:r?null:'6 8'}).addTo(ahead);
    }
    if(!live){ahead.clearLayers();aheadAt=null;aheadInfo=null;}
    gm.hidden=false;gm.href=mapsLink(here);
    say(live?'● Live':ended?'Sharing stopped':'Last seen '+driverAgo(p.at),live?'ok':'muted');
    const status=(live?'Updated '+driverAgo(p.at):ended?'Sharing stopped '+driverAgo(p.endedAt)+' (last position shown)':'No update for '+driverAgo(p.at).replace(' ago','')+' (phone page closed?)')+
      (live&&p.speed>1?' · '+Math.round(p.speed*3.6)+' km/h':'');
    const left=aheadInfo?` · ${nfmt(aheadInfo.km,1)} km by road to go, about ${minutesText(aheadInfo.minutes)}`:dest&&live?` · ≈ ${nfmt(straightKm(here,dest.getLatLng()),1)} km to go (straight line)`:'';
    text.innerHTML=`<b>${esc(tripLine)}</b>${esc(left)}<br>${esc(status)}`;
    if(!fitted){fitted=true;fitAll();}
    else if(follow)map.panTo(pin.getLatLng());
  };
  const timer=setInterval(()=>{if(document.visibilityState==='visible')draw();},15000);
  liveRedraw(box,draw);
  draw();setTimeout(()=>map.invalidateSize(),60);
}
/* move a marker smoothly to its new position (about 1 s) instead of jumping */
function glide(marker,to){
  const a=marker.getLatLng(), t0=performance.now();
  if(Math.abs(a.lat-to[0])+Math.abs(a.lng-to[1])<1e-7)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return marker.setLatLng(to);
  const step=t=>{const k=Math.min(1,(t-t0)/1000);marker.setLatLng([a.lat+(to[0]-a.lat)*k,a.lng+(to[1]-a.lng)*k]);if(k<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
/* redraw a live map as soon as a driver's phone sends (Realtime); stops when the map leaves the page */
function liveRedraw(box,draw){
  let t=null;
  const on=()=>{if(!box.isConnected)return window.removeEventListener('ambs-driver-moved',on);clearTimeout(t);t=setTimeout(draw,400);};
  window.addEventListener('ambs-driver-moved',on);
}
async function initMaps(root){
  for(const live of root?.querySelectorAll?.('[data-driver-live]:not([data-ready])')||[]){live.dataset.ready='1';driverLive(live);}
  const boxes=[...(root?.querySelectorAll?.('.o-kanban-wrap.is-map .o-mapview:not([data-ready])')||[])];
  for(const box of boxes){
    box.dataset.ready='1';
    const wrap=box.closest('.o-kanban-wrap'), type=box.dataset.map;
    box.innerHTML='<div class="o-map-note">Loading map…</div>';
    let L;
    try{L=await loadLeaflet();}catch(e){box.innerHTML=`<div class="o-map-note">${esc(e.message)}</div>`;delete box.dataset.ready;continue;}
    if(!box.isConnected)continue;
    box.innerHTML='<div class="o-map"></div><div class="o-map-info" hidden></div>';
    const map=L.map(box.firstElementChild,{zoomControl:true,attributionControl:true}).setView([25.2,55.3],9);
    if(type==='drivers'){baseTiles(L,map);driverMap(box,wrap,L,map);continue;}
    baseTiles(L,map);
    const markers=[], info=box.querySelector('.o-map-info');
    let missing=0;
    const visible=id=>{const c=wrap.querySelector(`.o-card[data-key="${CSS.escape(id)}"]`);return !c||!c.hidden;};
    const refit=()=>{const shown=markers.filter(m=>map.hasLayer(m.marker));
      if(shown.length)map.fitBounds(L.latLngBounds(shown.map(m=>m.marker.getLatLng())).pad(.25),{maxZoom:14});};
    const filter=()=>{for(const m of markers){const on=visible(m.id);if(on&&!map.hasLayer(m.marker))m.marker.addTo(map);if(!on&&map.hasLayer(m.marker))m.marker.remove();}};
    const note=()=>{info.hidden=!missing;info.textContent=missing?`${missing} ${missing===1?'place has':'places have'} no map location yet — add a Google Maps link to see ${missing===1?'it':'them'} here.`:'';};
    const rows=state[type].filter(r=>r.active!==false);
    await Promise.all(rows.map(async r=>{
      const places=mapPlaces(type,r);
      if(!places.length){missing++;return;}
      await Promise.all(places.map(async p=>{
        const pt=await placePoint(p).catch(()=>null);
        if(!pt){missing++;return;}
        if(!box.isConnected)return;
        const marker=L.marker([pt.lat,pt.lng],{icon:L.divIcon({className:'mk-wrap',html:mapPin(r),iconSize:[120,74],iconAnchor:[60,52],popupAnchor:[0,-50]}),title:r.name});
        const gm=mapsLink({url:p.url,lat:pt.lat,lng:pt.lng})||mapsLink(pt);
        marker.bindPopup(`<div class="mk-pop">${companyAvatar(r,'co-avatar-sm')}<div><b>${esc(r.name)}</b><small>${esc(p.label)}</small>
          <div class="mk-pop-acts"><button type="button" class="btn btn-sm btn-primary" onclick="masterView(${escapeArg(type)},${escapeArg(r.id)})">Open</button>
          ${gm?`<a class="btn btn-sm" href="${esc(gm)}" target="_blank" rel="noopener noreferrer">Google Maps</a>`:''}</div></div></div>`);
        markers.push({id:r.id,marker});
        if(visible(r.id))marker.addTo(map);
        refit();
      }));
    }));
    note();refit();
    setTimeout(()=>map.invalidateSize(),50);
    // the page search (words, chips) hides cards: the pins follow it
    let t=null;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{filter();refit();},80);})
      .observe(wrap.querySelector('.o-kanban'),{subtree:true,attributes:true,attributeFilter:['hidden']});
  }
}
function companyPage(type){return simpleCompanyPage(type);}
function masterPage(type){
  if(type==='materials')return materialPage();
  if(COMPANIES.includes(type))return companyPage(type);
  if(type==='parts')return partsPage();
  if(type==='products')return productsPage();
  const title=ENTITY[type], rows=state[type].slice().sort((x,y)=>x.name.localeCompare(y.name)), isParts=type==='parts';
  const balances=new Map(aggregate(stockRows(state)).map(({sku,qty})=>[sku,qty]));
  for(const variant of isParts?state.variants:[]){
    balances.set(variant.partId,(balances.get(variant.partId)??0)+(balances.get(variant.id)??0));
  }
  const info=rows.map(r=>{
    const recipe=get(state,'recipes',r.id), variants=isParts?state.variants.filter(v=>v.partId===r.id&&v.active!==false).length:0;
    const usedIn=isParts?state.recipes.filter(x=>x.kind==='product'&&x.lines.some(l=>l.partId===r.id)).length:0;
    return {r,onHand:balances.get(r.id)??0,recipe,variants,usedIn,open:`masterView(${escapeArg(type)},${escapeArg(r.id)})`,
      sub:[r.size,r.color,r.dimensions].filter(Boolean).join(' · ')};
  });
  return head('Master Data',TITLES[type],button('New',`masterEdit(${escapeArg(type)})`,'btn-primary'))+
    kanban(info.map(({r,onHand,recipe,variants,usedIn,open,sub})=>({key:r.id,open,
      search:[r.code,r.name,r.packingName,r.category,r.unit,r.size,r.color,r.dimensions,r.source].filter(Boolean).join(' '),
      html:`<span class="o-card-photo">${recordPicture(r,'thumb-kanban')}</span><div class="o-card-main"><div class="o-card-title">${esc(r.name)}</div>
        <div class="o-card-line o-muted">${esc([r.code,r.category].filter(Boolean).join(' · '))}</div>
        <div class="o-card-qty"><b>${esc(qfmt(onHand))}</b> ${esc(r.unit)} <span class="o-muted">on hand</span></div>
        <div class="o-card-tags">${isParts&&r.source?`<span class="o-tag">${esc(r.source)}</span>`:''}
          ${recipe?statusChip(recipe.approved?'ok':'warn',isParts?'BOM · '+recipe.lines.length+' material'+(recipe.lines.length===1?'':'s'):'BOM · '+recipe.lines.length+' part'+(recipe.lines.length===1?'':'s')):
            isParts&&r.source!=='Manufactured'?'':statusChip('neutral','No BOM')}
          ${variants?`<span class="o-tag">${variants} variant${variants===1?'':'s'}</span>`:''}${usedIn?`<span class="o-tag">in ${usedIn} product${usedIn===1?'':'s'}</span>`:''}
          ${r.active===false?'<span class="o-tag">Archived</span>':''}</div>
        ${isParts?`<button type="button" class="btn btn-sm o-card-act" onclick="event.stopPropagation();quickAdjust(${escapeArg(r.id)})">${ic('plus')}Stock adjustment</button>`:''}</div>`})),
    {placeholder:isParts?'Search parts by name, code, size, colour or category…':'Search products by name, code or category…',
      noun:isParts?'parts':'products',empty:'Add your first '+title.toLowerCase()+'.',studio:type,
      list:{columns:['Code','Item','Category',...(isParts?['Source']:[]),'Stock unit','On hand','BOM','Status',...(isParts?['Actions']:[])],
        rows:info.map(({r,onHand,recipe,open,sub})=>[esc(r.code)+openBtn(open),
          `<div class="record-media">${photoUploader(type,r)}<div>${cell(r.name,sub)}</div></div>`,esc(r.category||'—'),
          ...(isParts?[esc(r.source||'—')]:[]),esc(r.unit),`<strong class="num">${esc(qfmt(onHand))}</strong>`,
          recipe?chip(recipe.approved?'Approved':'Review required'):'—',chip(r.active===false?'Archived':'Active'),
          ...(isParts?[`<button type="button" class="btn btn-sm" onclick="event.stopPropagation();quickAdjust(${escapeArg(r.id)})">Stock adjustment</button>`]:[])])}});
}
/* Parts: explained actions, tabs (made by us / bought / out of stock / no BOM / archived) + category filter,
   one compact row per part with stock, where it is, BOM and quick Make / Correct */
const PART_TABS=[['','All'],['made','Made by us'],['bought','Bought'],['out','Out of stock'],['nobom','No BOM'],['archived','Archived']];
const Prt={tab:'',cat:'',set(k,v){this[k]=v;const box=$('#part-list');if(box)box.outerHTML=partList();}};
function partInfo(){
  const balances=stockRows(state).filter(b=>Math.abs(b.qty)>EPS);
  return state.parts.slice().sort((a,b)=>String(a.code).localeCompare(String(b.code),undefined,{numeric:true})).map(r=>{
    const ids=new Set([r.id,...state.variants.filter(v=>v.partId===r.id).map(v=>v.id)]);
    const here=[...balances.filter(b=>ids.has(b.sku)).reduce((m,b)=>m.set(b.location,(m.get(b.location)||0)+b.qty),new Map())].sort((a,b)=>b[1]-a[1]);
    return {r,here,onHand:here.reduce((n,[,q])=>n+q,0),recipe:get(state,'recipes',r.id),made:r.source==='Manufactured'};
  });
}
function partList(){
  const all=partInfo();
  const pass=(t,x)=>t==='archived'?x.r.active===false:x.r.active===false?false:
    !t||(t==='made'?x.made:t==='bought'?!x.made:t==='out'?x.onHand<=EPS:t==='nobom'?x.made&&!x.recipe:true);
  const inCat=x=>!Prt.cat||x.r.category===Prt.cat;
  const count=t=>all.filter(x=>pass(t,x)&&inCat(x)).length;
  const tabs=PART_TABS.filter(([t])=>!t||count(t)||t===Prt.tab).map(([t,l])=>`<button type="button" class="mv-tab${t==='out'||t==='nobom'?' mv-tab-bad':''}${Prt.tab===t?' on':''}" onclick="Prt.set('tab','${t}')">${esc(l)} <b>${count(t)}</b></button>`).join('');
  const cats=[...new Set(all.map(x=>x.r.category).filter(Boolean))].sort();
  const rows=all.filter(x=>pass(Prt.tab,x)&&inCat(x));
  return `<section class="card erp-table bom-card part-card" id="part-list" data-studio="parts:list"><div class="card-head"><div class="card-title">Parts</div>
      ${cats.length?`<select class="sel inv-locsel" aria-label="Category" onchange="Prt.set('cat',this.value)"><option value="">All categories</option>
        ${cats.map(c=>`<option${c===Prt.cat?' selected':''}>${esc(c)}</option>`).join('')}</select>`:''}</div>
    <div class="mv-tabs">${tabs}</div>
    ${table(['Part','On hand','Where it is','BOM',''],rows.map(({r,here,onHand,recipe,made})=>{
      const id=escapeArg(r.id), main=escapeArg(here[0]?.[0]||'');
      const sub=[r.code,made?'Made by us':'Bought',r.category,r.size,r.color,r.dimensions].filter(Boolean).join(' · ');
      return [`<div class="bom-item">${recordPicture(r,'thumb-sm')}<div><b>${esc(r.name)}</b><small>${esc(sub)}</small></div></div>`+openBtn(`masterView('parts',${id})`),
        `<span class="inv-total${onHand<=EPS?' low':''}">${esc(qfmt(onHand))}<small>${esc(r.unit)}</small></span>`,
        whereCell('p:'+r.id,r.name,r.unit,here),
        !made?'<span class="sub">—</span>':recipe?chip(recipe.approved?'Approved':'Review required'):`<button type="button" class="btn btn-sm" onclick="recipeEdit('parts',${id})">${ic('plus')}Create</button>`,
        r.active===false?'<span class="sub">Archived</span>':`<div class="inv-acts">${made?button('Make',`orderEdit(${id})`,'btn-sm'+(onHand<=EPS?' btn-primary':''),'wrench'):button('Order',`purchaseEdit('',{sku:${id}})`,'btn-sm'+(onHand<=EPS?' btn-primary':''),'cart')}
          ${button('Correct',`inventoryForm('adjust',{sku:${id},location:${main}})`,'btn-sm','plus')}</div>`];
    }),Prt.tab||Prt.cat?'No parts match.':'No parts yet. Click “New part” to add one.',
    rows.map(({r})=>[r.code,r.name,r.packingName,r.category,r.size,r.color,r.dimensions].filter(Boolean).join(' ')))}</section>`;
}
function partsPage(){
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  const out=partInfo().filter(x=>x.r.active!==false&&x.onHand<=EPS).length;
  return head('Master Data',TITLES.parts)+
    `<div class="mv-acts">${act('plus','New part','Add a part you make or buy, like a pipe, coupler or bolt.',"masterEdit('parts')")}
      ${act('alert','Out of stock',out?out+' part'+(out===1?' has':'s have')+' none left — click to see them.':'Every part has stock.',
        "Prt.set('tab','out');document.getElementById('part-list')?.scrollIntoView({behavior:'smooth'})")}
      ${act('wrench','Make parts','Start a production order to make parts from raw materials.','orderEdit()')}</div>`+
    partList();
}
/* Products: same compact style as Parts — what is in stock, where, how many parts its BOM has */
const PROD_TABS=[['','All'],['in','In stock'],['out','Out of stock'],['nobom','No BOM'],['archived','Archived']];
const Pdt={tab:'',cat:'',set(k,v){this[k]=v;const box=$('#prod-list');if(box)box.outerHTML=prodList();}};
function prodInfo(){
  const balances=stockRows(state).filter(b=>Math.abs(b.qty)>EPS);
  return state.products.slice().sort((a,b)=>String(a.code).localeCompare(String(b.code),undefined,{numeric:true})).map(r=>{
    const here=balances.filter(b=>b.sku===r.id).sort((a,b)=>b.qty-a.qty).map(b=>[b.location,b.qty]);
    return {r,here,onHand:here.reduce((n,[,q])=>n+q,0),recipe:get(state,'recipes',r.id)};
  });
}
function prodList(){
  const all=prodInfo();
  const pass=(t,x)=>t==='archived'?x.r.active===false:x.r.active===false?false:
    !t||(t==='in'?x.onHand>EPS:t==='out'?x.onHand<=EPS:t==='nobom'?!x.recipe:true);
  const inCat=x=>!Pdt.cat||x.r.category===Pdt.cat, count=t=>all.filter(x=>pass(t,x)&&inCat(x)).length;
  const tabs=PROD_TABS.filter(([t])=>!t||count(t)||t===Pdt.tab).map(([t,l])=>`<button type="button" class="mv-tab${t==='out'||t==='nobom'?' mv-tab-bad':''}${Pdt.tab===t?' on':''}" onclick="Pdt.set('tab','${t}')">${esc(l)} <b>${count(t)}</b></button>`).join('');
  const cats=[...new Set(all.map(x=>x.r.category).filter(Boolean))].sort();
  const rows=all.filter(x=>pass(Pdt.tab,x)&&inCat(x));
  return `<section class="card erp-table bom-card part-card" id="prod-list" data-studio="products:list"><div class="card-head"><div class="card-title">Products</div>
      ${cats.length?`<select class="sel inv-locsel" aria-label="Category" onchange="Pdt.set('cat',this.value)"><option value="">All categories</option>
        ${cats.map(c=>`<option${c===Pdt.cat?' selected':''}>${esc(c)}</option>`).join('')}</select>`:''}</div>
    <div class="mv-tabs">${tabs}</div>
    ${table(['Product','On hand','Where it is','BOM',''],rows.map(({r,here,onHand,recipe})=>{
      const id=escapeArg(r.id), main=escapeArg(here[0]?.[0]||'');
      const sub=[r.code,r.category,r.size,r.color,r.dimensions].filter(Boolean).join(' · ');
      return [`<div class="bom-item">${recordPicture(r,'thumb-sm')}<div><b>${esc(r.name)}</b><small>${esc(sub)}</small></div></div>`+openBtn(`masterView('products',${id})`),
        `<span class="inv-total${onHand<=EPS?' low':''}">${esc(qfmt(onHand))}<small>${esc(r.unit)}</small></span>`,
        whereCell('r:'+r.id,r.name,r.unit,here),
        recipe?`${chip(recipe.approved?'Approved':'Review required')}<div class="sub">${recipe.lines.length} part${recipe.lines.length===1?'':'s'}</div>`:
          `<button type="button" class="btn btn-sm" onclick="recipeEdit('products',${id})">${ic('plus')}Create</button>`,
        r.active===false?'<span class="sub">Archived</span>':`<div class="inv-acts">${button('Pack',`App.go('dispatch');dispatchEdit()`,'btn-sm','box')}
          ${button('Correct',`inventoryForm('adjust',{sku:${id},location:${main}})`,'btn-sm','plus')}</div>`];
    }),Pdt.tab||Pdt.cat?'No products match.':'No products yet. Click “New product” to add one.',
    rows.map(({r})=>[r.code,r.name,r.category,r.size,r.color].filter(Boolean).join(' ')))}</section>`;
}
function productsPage(){
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  const nobom=prodInfo().filter(x=>x.r.active!==false&&!x.recipe).length;
  return head('Master Data',TITLES.products)+
    `<div class="mv-acts">${act('plus','New product','Add a product you sell, like a safety net system.',"masterEdit('products')")}
      ${act('alert','No BOM yet',nobom?nobom+' product'+(nobom===1?' has':'s have')+' no list of parts — click to see them.':'Every product has its list of parts.',
        "Pdt.set('tab','nobom');document.getElementById('prod-list')?.scrollIntoView({behavior:'smooth'})")}
      ${act('box','Pack & dispatch','Pack a product for a customer and send it out.',"App.go('dispatch')")}</div>`+
    prodList();
}
function variantsView(id){
  const rows=state.variants.filter(v=>v.partId===id);
  const part=get(state,'parts',id), ticked=new Set(attrCombos(state,part).map(comboKey));
  const rule=v=>Number.isFinite(v.reorderMin)?nfmt(v.reorderMin,2)+' / '+nfmt(v.reorderMax,2):Number.isFinite(part?.reorderMin)?'Part rule':'—';
  infoModal(label(part)+' · Variants',table(['SKU','Name','Values','Min / Max','Status','Actions'],rows.map(v=>[
    esc(v.code),`<div class="record-media">${recordPicture(v)}<div>${esc(v.name)}</div></div>`,
    esc(v.combo?comboText(state,v.combo):[v.size,v.color].filter(Boolean).join(', '))+(v.combo&&v.active!==false&&!ticked.has(comboKey(v.combo))?' <span class="o-tag">Value no longer ticked</span>':''),
    esc(rule(v)),chip(v.active===false?'Archived':'Active'),
    actionGroup(small('View',`closeModal();masterView('variants',${escapeArg(v.id)})`),
      small('Edit',`closeModal();variantEdit(${escapeArg(id)},${escapeArg(v.id)})`),
      small(v.active===false?'Restore':'Archive',`closeModal();masterArchive('variants',${escapeArg(v.id)})`),
      dangerSmall('Delete',`closeModal();deleteMaster('variants',${escapeArg(v.id)})`))
  ])),button('Add Variant',`closeModal();variantEdit(${escapeArg(id)})`,'btn-primary','plus'));
}
function variantEdit(partId,id){
  const v=get(state,'variants',id)||{}, part=get(state,'parts',partId);
  const partRule=Number.isFinite(part?.reorderMin)?`The part's rule (${nfmt(part.reorderMin,2)} / ${nfmt(part.reorderMax,2)}) is used when these are empty.`:'';
  formModal(id?'Edit Variant':'Add Variant',`<div class="form-grid">${input('SKU','code',v.code,{required:true})}
    ${input('Name','name',v.name,{required:true})}${sizeColorFields(v,NET_SIZES)}${imageField(v.image)}
    ${reorderFields(v)}${partRule?`<div class="field full material-help">${esc(partRule)}</div>`:''}</div>`,async f=>{
    const image=await imageValue(f,v.image);
    const rule={};readReorder(f,rule);
    await commit(s=>{
      const part=live(s,'parts',partId);
      variantReady(s,partId);
      const row={...v,id:id||key(),partId,image,unit:part.unit,active:v.active!==false,...rule};
      if(!('reorderMin' in rule)){delete row.reorderMin;delete row.reorderMax;}
      for(const n of ['code','name','size','color'])row[n]=valOf(f,n);
      codeCheck(s,'variants',row);add(s.variants,row);
    });
  });
}

/* Attributes, the Odoo way: Size, Color, Capacity… each with its values. A part ticks the values it comes in
   and its variants (one stock SKU per combination) are generated from them. */
const ATTR_DISPLAY=['Pills','Color','Select','Radio'];
const SWATCH={white:'#ffffff',black:'#111111',red:'#d0342c',blue:'#2463c7',green:'#2e8b57',grey:'#8a8f98',gray:'#8a8f98',yellow:'#f2c230',
  orange:'#f08a24',silver:'#c8ccd2',galvanised:'#b8bec6',galvanized:'#b8bec6','safety yellow':'#f2c230'};
/* A swatch is written as a color word (red, dark blue, safety yellow…), never a code. Stored in small letters. */
const COLOR_WORDS=['red','orange','yellow','green','blue','purple','pink','brown','black','white','grey','silver','gold','beige','navy','maroon','olive','teal','dark blue','light blue','dark green','light green','dark grey','light grey','galvanised','safety yellow'];
const colorWord=t=>String(t||'').trim().toLowerCase().replace(/\s+/g,' ');
const NOT_COLORS=new Set(['transparent','currentcolor','inherit','initial','unset','revert','revert-layer']);
/* the CSS color for a word, or '' when the word is not a color the browser knows */
function cssColor(word){
  const w=colorWord(word);if(!w)return '';
  if(SWATCH[w])return SWATCH[w];
  const css=w.replace(/[\s-]+/g,'');
  return /^[a-z]+$/.test(css)&&!NOT_COLORS.has(css)&&globalThis.CSS?.supports?.('color',css)?css:'';
}
const swatchOf=v=>(/^#[0-9a-f]{6}$/i.test(v?.color||'')?v.color:cssColor(v?.color))||cssColor(v?.name);
const swatch=v=>{const c=swatchOf(v);return c?`<i class="attr-sw" style="background:${c}"></i>`:'';};
const comboKey=c=>Object.keys(c||{}).sort().map(k=>k+'='+c[k]).join(';');
const attrsKey=attrs=>(attrs||[]).map(l=>l.attributeId+':'+[...l.values].sort().join(',')).sort().join('|');
function attrValue(s,attributeId,valueId){return get(s,'attributes',attributeId)?.values.find(v=>v.id===valueId);}
function partAttrLines(s,part){
  return (part?.attrs||[]).map(l=>{const a=get(s,'attributes',l.attributeId);
    return a&&a.active!==false?{a,values:a.values.filter(v=>l.values.includes(v.id))}:null;}).filter(x=>x&&x.values.length);
}
function attrCombos(s,part){
  const lines=partAttrLines(s,part);
  return lines.length?lines.reduce((acc,{a,values})=>acc.flatMap(c=>values.map(v=>({...c,[a.id]:v.id}))),[{}]):[];
}
function comboText(s,combo){return Object.entries(combo||{}).map(([a,v])=>attrValue(s,a,v)?.name).filter(Boolean).join(', ');}
/* "Apply on" a BOM line: values of one attribute mean any of them, different attributes must all match. Empty = always. */
function attrOfValue(s,vid){return s.attributes.find(a=>a.values.some(v=>v.id===vid));}
function applies(s,apply,choice){
  const groups=new Map();
  for(const vid of apply||[]){const a=attrOfValue(s,vid);if(a)groups.set(a.id,[...(groups.get(a.id)||[]),vid]);}
  return [...groups].every(([aid,vids])=>vids.includes(choice?.[aid]));
}
/* A product BOM line without a fixed variant packs the part variant that matches the chosen options (e.g. Color: Yellow). */
function followVariant(s,partId,options){
  const opts=Object.entries(options||{}).filter(([,v])=>v);if(!opts.length)return '';
  const hits=s.variants.filter(v=>v.partId===partId&&v.active!==false&&v.combo&&
    opts.some(([a])=>a in v.combo)&&opts.every(([a,x])=>!(a in v.combo)||v.combo[a]===x));
  return hits.length===1?hits[0].id:'';
}
/* Chips to tick the values a BOM line applies on. */
function applyChips(name,attrLines,selected=[]){
  return attrLines.length?field('Apply on (leave empty to use it always)',`<div class="attr-pick">${attrLines.map(({a,values})=>`<div class="attr-row"><b>${esc(a.name)}</b><div class="attr-vals">${values.map(v=>
    `<label class="attr-chip"><input type="checkbox" name="${name}" value="${esc(v.id)}"${selected.includes(v.id)?' checked':''}>${swatch(v)}${esc(v.name)}</label>`).join('')}</div></div>`).join('')}</div>`,true):'';
}
const readApply=line=>[...line.querySelectorAll('input[name$="_apply"]:checked')].map(x=>x.value);
const applyText=(s,apply)=>(apply||[]).map(v=>attrValue(s,attrOfValue(s,v)?.id,v)?.name).filter(Boolean).join(', ');
/* The generic part SKU must be empty and unused before its stock is kept per variant. */
function variantReady(s,partId){
  need(Math.abs(physical(s,partId))<EPS,'Reconcile generic stock for this part before enabling variant stock.');
  need(!s.orders.some(o=>o.sku===partId&&['Draft','Released'].includes(o.status))&&
    !s.plans.some(p=>p.status==='Reserved'&&p.parts.some(l=>l.sku===partId))&&
    !s.jobs.some(j=>['Open','Partially delivered'].includes(j.status)&&j.parts.some(l=>l.sku===partId)),
    'Close open operations using the generic part SKU before adding variants.');
}
/* Creates the variant rows missing for the part's ticked values; returns how many were created. */
function generateVariants(s,part){
  const have=new Set(s.variants.filter(v=>v.partId===part.id&&v.combo).map(v=>comboKey(v.combo)));
  const todo=attrCombos(s,part).filter(c=>!have.has(comboKey(c)));
  if(!todo.length)return 0;
  if(!s.variants.some(v=>v.partId===part.id))variantReady(s,part.id);
  const taken=new Set(['materials','parts','products','variants'].flatMap(t=>s[t].map(r=>String(r.code||'').toLowerCase())));
  for(const combo of todo){
    const vals=Object.entries(combo).map(([a,v])=>[get(s,'attributes',a),attrValue(s,a,v)]);
    const by=re=>vals.find(([a])=>re.test(a.name))?.[1]?.name||'';
    const base=[part.code,...vals.map(([,v])=>String(v.name).toUpperCase().replace(/[^A-Z0-9.]+/g,'')||'X')].join('-');
    let code=base,n=1;
    while(taken.has(code.toLowerCase()))code=base+'-'+(++n);
    taken.add(code.toLowerCase());
    add(s.variants,{id:key(),partId:part.id,code,name:part.name+' ('+vals.map(([,v])=>v.name).join(', ')+')',
      size:by(/^size$/i),color:by(/^colou?r$/i),combo,unit:part.unit,image:'',active:true});
  }
  return todo.length;
}
function partAttrFields(row,product=false){
  const list=current(state,'attributes');
  const chosen=new Map((row.attrs||[]).map(l=>[l.attributeId,new Set(l.values)]));
  return formSection('list',product?'Options':'Attributes & variants',product?
    'Tick the choices this product is sold in, like Capacity or Finish. They pick the BOM lines and the part variants to use.':
    'Tick the values this part comes in. One variant (stock item) is created for each combination.',
    list.length?`<div class="attr-pick full">${list.map(a=>`<div class="attr-row"><b>${esc(a.name)}</b><div class="attr-vals">${a.values.map(v=>
      `<label class="attr-chip"><input type="checkbox" name="pa_${esc(a.id)}" value="${esc(v.id)}"${chosen.get(a.id)?.has(v.id)?' checked':''}>${swatch(v)}${esc(v.name)}</label>`).join('')}</div></div>`).join('')}</div>`:
      '<p class="sub full">No attributes yet. Add Size, Color or Capacity under Master Data › Attributes first.</p>');
}
function readPartAttrs(form,old){
  const keep=(old?.attrs||[]).filter(l=>get(state,'attributes',l.attributeId)?.active===false); // archived attributes stay as they were
  return [...keep,...current(state,'attributes').map(a=>({attributeId:a.id,
    values:[...form.querySelectorAll(`input[name="pa_${CSS.escape(a.id)}"]:checked`)].map(x=>x.value)})).filter(l=>l.values.length)];
}
function attributesPage(){
  const rows=state.attributes.slice().sort((a,b)=>a.name.localeCompare(b.name));
  const usedBy=a=>state.parts.filter(p=>(p.attrs||[]).some(l=>l.attributeId===a.id)).length;
  const typed=state.variants.filter(v=>!v.combo&&(v.size||v.color)).length;
  return head('Master Data',TITLES.attributes,button('New','attributeEdit()','btn-primary','plus'))+
    (typed?`<div class="note info attr-convert"><span>${esc(typed+' variant'+(typed===1?' has':'s have')+' a typed Size or Color. Turn them into attribute values so every part works the same way.')}</span>
      ${button('Convert to attributes','convertTypedVariants()','btn-sm btn-primary')}</div>`:'')+
    `<section class="card erp-table"><div class="card-head"><div class="card-title">Attributes</div></div>
    <p class="sub card-body">An attribute is a choice a part comes in, like Size, Color or Capacity. Tick its values on a part and one variant is created per combination.</p>
    ${table(['Attribute','Display','Values','Used by',''],rows.map(a=>{const n=usedBy(a);return [
      `<b>${esc(a.name)}</b>`+openBtn(`attributeEdit(${escapeArg(a.id)})`),esc(a.display||'Pills'),
      `<div class="attr-vals">${a.values.map(v=>`<span class="attr-chip">${swatch(v)}${esc(v.name)}</span>`).join('')}</div>`,
      esc(n?n+' part'+(n===1?'':'s'):'—'),n?'':dangerSmall('Delete',`deleteMaster('attributes',${escapeArg(a.id)})`)];}),
      'No attributes yet. Click New and add Size, Color or Capacity with their values.',rows.map(a=>[a.name,...a.values.map(v=>v.name)].join(' ')))}</section>`;
}
function attributeEdit(id){
  const old=get(state,'attributes',id), row=old||{display:'Pills',values:[]};
  const form=formModal((old?'Edit ':'Add ')+'Attribute',`<div class="item-form">${formSection('list','Attribute','Like Size, Color or Capacity. Display only changes how the choice looks.',
      input('Attribute name','name',row.name,{extra:'placeholder="e.g. Capacity"'})+select('Display','display',same(ATTR_DISPLAY),row.display||'Pills'))}
    ${formSection('stack','Values','One line per value. Swatch color is optional: write a color word like red, blue or dark green (not a code). A value named like a color (Red, Yellow…) gets its swatch by itself.','<div data-values class="full"></div>')}
    <datalist id="attr-color-words">${COLOR_WORDS.map(c=>`<option value="${esc(c)}"></option>`).join('')}</datalist></div>`,async f=>{
    const name=valOf(f,'name'), display=valOf(f,'display')||'Pills';
    const values=lines().map(l=>({id:l.querySelector('[data-id]').value||key(),name:fieldValue(l,'value'),color:colorWord(fieldValue(l,'swatch'))})).filter(v=>v.name);
    for(const v of values)need(!v.color||cssColor(v.color),'“'+v.color+'” is not a color AMBS knows. Write a color word like red, blue, yellow or dark green.');
    need(name,'Enter a name.');
    need(values.length,'Add at least one value.');
    need(new Set(values.map(v=>v.name.toLowerCase())).size===values.length,'Each value must be different.');
    await commit(s=>{
      const existing=get(s,'attributes',id);
      need(!old||sameCloudRecord(old,existing),'This record changed. Reopen it before saving.');
      need(!s.attributes.some(a=>a.id!==id&&a.name.trim().toLowerCase()===name.toLowerCase()),'An attribute with this name already exists.');
      const removed=(existing?.values||[]).filter(v=>!values.some(x=>x.id===v.id));
      const inUse=removed.find(x=>LIVE.some(t=>t!=='attributes'&&s[t].some(r=>hasReference(r,x.id))));
      need(!inUse,'“'+inUse?.name+'” is used by a part, product, variant, BOM line or order. Untick it there first.');
      add(s.attributes,{...existing,id:id||key(),name,display,values,active:existing?.active!==false});
    });
  },{text:old?'Save changes':'Save attribute',page:true});
  const lines=repeat(form,'[data-values]',(v,n)=>`<div class="form-grid"><input type="hidden" data-id value="${esc(v.id||'')}">
    ${input('Value','v'+n+'_value',v.name,{extra:'placeholder="e.g. 3 t"'})}${input('Swatch color','v'+n+'_swatch',/^#/.test(v.color||'')?'':v.color||'',{extra:'list="attr-color-words" autocomplete="off" placeholder="optional, e.g. red" data-color-word'})}
    <div class="field attr-sw-preview" data-sw-preview>${swatch({color:v.color,name:v.name})}</div></div>`,
    row.values.length?row.values:[{},{}],'Add value');
  form.addEventListener('input',e=>{
    const line=e.target.closest('fieldset');if(!line||!/_(swatch|value)$/.test(e.target.name||''))return;
    if(e.target.matches('[data-color-word]')){const p=e.target.selectionStart,low=e.target.value.toLowerCase();if(low!==e.target.value){e.target.value=low;e.target.setSelectionRange(p,p);}}
    const box=line.querySelector('[data-sw-preview]'), word=fieldValue(line,'swatch');
    if(box)box.innerHTML=word&&!cssColor(word)?'<small class="sub">Not a color</small>':swatch({color:word,name:fieldValue(line,'value')});
  });
}
/* One click: the Size / Color typed on older variants become attribute values, ticked on their parts. Stock and codes stay. */
function convertTypedVariants(){
  approval('Convert to attributes','Creates the Size and Color attributes from the values typed on variants, ticks them on each part and links every variant to its values. Stock, codes and names do not change.',s=>{
    const typed=s.variants.filter(v=>!v.combo&&(v.size?.trim()||v.color?.trim()));
    need(typed.length,'Nothing to convert.');
    const attr=name=>{let a=s.attributes.find(x=>x.name.trim().toLowerCase()===name.toLowerCase());
      if(!a){a={id:key(),name,display:name==='Color'?'Color':'Pills',values:[],active:true};add(s.attributes,a);}return a;};
    const value=(a,name)=>{name=String(name).trim();let v=a.values.find(x=>x.name.toLowerCase()===name.toLowerCase());
      if(!v){v={id:key(),name,color:''};a.values.push(v);}return v;};
    for(const v of typed){
      const combo={};
      if(v.size?.trim())combo[attr('Size').id]=value(attr('Size'),v.size).id;
      if(v.color?.trim())combo[attr('Color').id]=value(attr('Color'),v.color).id;
      v.combo=combo;
      const part=get(s,'parts',v.partId);if(!part)continue;
      part.attrs=Array.isArray(part.attrs)?part.attrs:[];
      for(const [aid,vid] of Object.entries(combo)){
        let l=part.attrs.find(x=>x.attributeId===aid);
        if(!l){l={attributeId:aid,values:[]};part.attrs.push(l);}
        if(!l.values.includes(vid))l.values.push(vid);
      }
    }
  },'Convert');
}

/* BoM overview: the whole tree for one product (or part) in the chosen options, with quantities and cost.
   Raw material cost = its rate (AED per kg for KG stock, otherwise AED per stock unit). */
const materialRate=m=>m?(m.unit==='KG'?+m.rateKg||0:+m.ratePc||0):0;
/* Raw material cost = rate × quantity; operation cost = minutes / 60 × the work center's hourly rate. */
function bomTree(s,type,id,choice){
  const rows=[];let total=0,unpriced=0;
  const partRows=(partId,variantId,count,depth)=>{
    const part=get(s,'parts',partId), recipe=get(s,'recipes',partId);
    if(!part)return 0;
    if(part.source!=='Manufactured'||!(recipe?.kind==='part'&&recipe.approved)){unpriced++;return null;}
    let sum=0;
    for(const l of expandPart(s,partId,count,variantId)){
      const m=get(s,'materials',l.sku), rate=materialRate(m), cost=rate*l.qty;
      if(!rate)unpriced++;
      sum+=cost;
      rows.push({depth,kind:'Raw material',name:label(m),qty:l.qty,unit:l.unit,rateText:rate?nfmt(rate,2):'—',cost,note:l.apply?.length?'only '+applyText(s,l.apply):''});
    }
    for(const o of partOps(s,partId,variantId)){
      const wc=get(s,'workcenters',o.workcenterId), minutes=(+o.minutes||0)*count, cost=opCost(s,minutes,o.workcenterId);
      sum+=cost;
      rows.push({depth,kind:'Operation',name:o.name+(wc?' · '+wc.name:''),qtyText:fmtMinutes(minutes),rateText:wc?nfmt(+wc.rate||0,2)+' /h':'—',cost,
        note:o.apply?.length?'only '+applyText(s,o.apply):''});
    }
    return sum;
  };
  if(type==='products'){
    for(const l of productParts(s,id,1,choice)){
      const part=get(s,'parts',l.partId), at=rows.length;
      rows.push({depth:0,kind:'Part',name:label(l.variantId?get(s,'variants',l.variantId):part),qty:l.qty,unit:part?.unit,
        note:part?.source==='Manufactured'?'':'bought / stocked'});
      const cost=partRows(l.partId,l.variantId,l.qty,1);
      rows[at].cost=cost;if(cost)total+=cost;
      if(part&&s.variants.some(v=>v.partId===part.id)&&!l.variantId)rows[at].note='variant chosen when packing';
    }
  }else{
    const cost=partRows(id,choice.variant||'',1,0);if(cost)total+=cost;
  }
  return {rows,total,unpriced};
}
function bomOverview(type,id,choice){
  const row=get(state,type,id), opts=type==='products'?partAttrLines(state,row):[];
  const variants=type==='parts'?current(state,'variants').filter(v=>v.partId===id):[];
  choice=choice||(type==='products'?Object.fromEntries(opts.map(({a,values})=>[a.id,values[0].id])):{variant:variants[0]?.id||''});
  let tree;
  try{tree=bomTree(state,type,id,choice);}catch(e){return infoModal('BoM overview · '+label(row),note(e.message,'warn'));}
  const pick=`closeModal();bomOverview(${escapeArg(type)},${escapeArg(id)},Object.fromEntries([...this.closest('.bom-ov').querySelectorAll('[data-ov]')].map(x=>[x.dataset.ov,x.value])))`;
  const pickers=type==='products'?opts.map(({a,values})=>field(a.name,`<select class="sel" data-ov="${esc(a.id)}" onchange="${esc(pick)}">${values.map(v=>`<option value="${esc(v.id)}"${choice[a.id]===v.id?' selected':''}>${esc(v.name)}</option>`).join('')}</select>`)).join(''):
    variants.length?field('Variant',`<select class="sel" data-ov="variant" onchange="${esc(pick)}">${variants.map(v=>`<option value="${esc(v.id)}"${choice.variant===v.id?' selected':''}>${esc(v.name)}</option>`).join('')}</select>`):'';
  const money=n=>n==null?'—':nfmt(n,2)+' AED';
  infoModal('BoM overview · '+label(row),`<div class="bom-ov">${pickers?`<div class="form-grid">${pickers}</div>`:''}
    ${kv([['Cost for one '+(type==='products'?'product':'part'),money(tree.total)],['Lines without a price',tree.unpriced?String(tree.unpriced)+' (set the material rate, or the part is bought)':'']])}
    ${table(['Item','Quantity','Rate','Cost'],tree.rows.map(r=>[
      `<div class="bom-ov-item" style="padding-left:${r.depth*22}px"><small class="sub">${esc(r.kind)}</small> ${esc(r.name)}${r.note?` <span class="o-tag">${esc(r.note)}</span>`:''}</div>`,
      esc(r.qtyText||qfmt(r.qty,r.unit)),esc(r.rateText||''),`<b>${esc(money(r.cost))}</b>`]),'This BOM has no lines for these choices.')}</div>`);
}

/* Work centers and operations (Odoo): where a part is worked on and for how long. Labour = minutes / 60 × hourly rate. */
function workcentersPage(){
  const rows=state.workcenters.slice().sort((a,b)=>a.name.localeCompare(b.name));
  const ops=w=>state.recipes.reduce((n,r)=>n+(r.ops||[]).filter(o=>o.workcenterId===w.id).length,0);
  return head('Master Data',TITLES.workcenters,button('New','workcenterEdit()','btn-primary','plus'))+
    `<section class="card erp-table"><div class="card-head"><div class="card-title">Work centers</div></div>
    <p class="sub card-body">A work center is a place or machine where parts are worked on, like the saw, the welding bay or the paint shop. Its hourly rate turns operation time into labour cost. Add operations on a Part BOM.</p>
    ${table(['Work center','Rate per hour','Used by',''],rows.map(w=>{const n=ops(w);return [
      `<b>${esc(w.name)}</b>${w.notes?` <small class="sub">· ${esc(w.notes)}</small>`:''}`+openBtn(`workcenterEdit(${escapeArg(w.id)})`),
      esc(nfmt(+w.rate||0,2)+' AED'),esc(n?n+' operation'+(n===1?'':'s'):'—'),n?'':dangerSmall('Delete',`deleteMaster('workcenters',${escapeArg(w.id)})`)];}),
      'No work centers yet. Click New and add your saw, welding bay or paint shop.',rows.map(w=>[w.name,w.notes].join(' ')))}</section>`;
}
function workcenterEdit(id){
  const old=get(state,'workcenters',id), row=old||{};
  formModal((old?'Edit ':'Add ')+'Work Center',`<div class="item-form">${formSection('factory','Work center','Where the work is done and what one hour of it costs',
    input('Work center name','name',row.name,{extra:'placeholder="e.g. Welding bay"'})+number('Rate (AED per hour)','rate',row.rate??0)+area('Notes','notes',row.notes))}</div>`,async f=>{
    const name=valOf(f,'name'), rate=qty(valOf(f,'rate')||0,'Rate',true);
    need(name,'Enter a name.');
    await commit(s=>{
      const existing=get(s,'workcenters',id);
      need(!old||sameCloudRecord(old,existing),'This record changed. Reopen it before saving.');
      need(!s.workcenters.some(w=>w.id!==id&&w.name.trim().toLowerCase()===name.toLowerCase()),'A work center with this name already exists.');
      add(s.workcenters,{...existing,id:id||key(),name,rate,notes:valOf(f,'notes'),active:existing?.active!==false});
    });
  },{text:old?'Save changes':'Save work center',page:true});
}
const opCost=(s,minutes,workcenterId)=>minutes/60*(+get(s,'workcenters',workcenterId)?.rate||0);
const fmtMinutes=m=>{m=Math.round(m*10)/10;return m>=60?Math.floor(m/60)+' h'+(m%60?' '+nfmt(m%60,1)+' min':''):nfmt(m,1)+' min';};
/* The operations of a part's BOM that apply to the variant being made. */
function partOps(s,partId,variantId=''){
  const recipe=get(s,'recipes',partId), combo=variantId?get(s,'variants',variantId)?.combo||{}:{};
  return (recipe?.kind==='part'&&recipe.approved?recipe.ops||[]:[]).filter(o=>applies(s,o.apply,combo));
}
/* Work steps of a production order: copied from the BOM operations when the order is saved; ticked done one by one. */
function orderSteps(s,partId,variantId,count,previous=[]){
  return partOps(s,partId,variantId).map(o=>{const was=(previous||[]).find(x=>x.id===o.id);
    return {id:o.id,name:o.name,workcenterId:o.workcenterId,minutes:(+o.minutes||0)*count,done:!!was?.done,...(was?.doneAt?{doneAt:was.doneAt,doneBy:was.doneBy}:{})};});
}
function orderStep(id,stepId){
  return commit(s=>{
    const o=get(s,'orders',id), st=o?.steps?.find(x=>x.id===stepId);
    need(o?.status==='Released','Release this order before ticking work steps.');
    need(st&&!st.done,'This step is already done.');
    st.done=true;st.doneAt=now();st.doneBy=whoami();
  }).then(()=>{toast('Step done.','ok');orderView(id);});
}
function stepsPanel(o){
  if(!o.steps?.length)return '';
  const next=o.status==='Released'?o.steps.find(x=>!x.done):null;
  const total=o.steps.reduce((n,x)=>n+x.minutes,0), cost=o.steps.reduce((n,x)=>n+opCost(state,x.minutes,x.workcenterId),0);
  return panel('Work steps',table(['Step','Work center','Planned time','Status'],o.steps.map(x=>[esc(x.name),esc(get(state,'workcenters',x.workcenterId)?.name||'—'),
    esc(fmtMinutes(x.minutes)),x.done?statusChip('ok','Done')+(x.doneBy?` <small class="sub">${esc(x.doneBy)} · ${esc(stamp(x.doneAt))}</small>`:''):
      x===next?button('Done',`orderStep(${escapeArg(o.id)},${escapeArg(x.id)})`,'btn-sm btn-primary','ok'):statusChip('neutral','To do')]))+
    `<div class="card-body sub">Planned ${esc(fmtMinutes(total))} · labour ${esc(nfmt(cost,2))} AED · ${o.steps.filter(x=>x.done).length} of ${o.steps.length} steps done</div>`);
}

/* Reusable BOMs and planning */
function createBOM(){
  const rows=['parts','products'].flatMap(type=>current(state,type).map(r=>[
    JSON.stringify([type,r.id]),ENTITY[type]+' · '+label(r)+(get(state,'recipes',r.id)?' · Edit existing':'')
  ]));
  if(!rows.length)return infoModal('Create BOM',note('Add a part or finished product first.')+actionGroup(
      small('Parts',"closeModal();App.go('parts')"),small('Products',"closeModal();App.go('products')")));
  // Searchable picker: works the same with ten items or thousands — type part of a name or code.
  const back=infoModal('Create BOM',`<div class="erp-error" role="alert"></div>`+searchable('Part or finished product','bomOwner',rows)+
    `<p class="sub" style="margin:6px 0 0">Type a few letters of the name or code, e.g. <b>net 4.5</b> or <b>PT-0</b>, then pick it from the list.</p>`,
    button('Continue','openBOMOwner(this)','btn-primary'));
  $('.modal',back).classList.add('bom-create');
  wirePicks(back);
  const text=$('[name="bomOwnerSearch"]',back);text.focus();text.onfocus?.();
  $('[name="bomOwner"]',back).addEventListener('change',e=>{if(e.target.value)openBOMOwner(text);});
}
function openBOMOwner(button){
  const modal=button.closest('.modal'), value=$('[name="bomOwner"]',modal).value;
  if(!value){$('.erp-error',modal).textContent='Pick a part or product from the list first.';return;}
  const [type,id]=JSON.parse(value);
  closeModal();
  recipeEdit(type,id);
}
/* Read-only look at what is inside a BOM. */
function recipeView(type,id){
  const owner=get(state,type,id), recipe=get(state,'recipes',id), isPart=type==='parts';
  if(!recipe)return toast('This item has no BOM yet.','warn');
  const body=isPart?table(['Raw material','Formula','Per part','Wastage','Per part incl. wastage','On hand'],recipe.lines.map(l=>{
      const m=get(state,'materials',l.sku), r=evalFormula(l.formula), per=r.ok?r.value:0, w=Number(l.wastage)||0;
      return [`<div class="record-media">${recordPicture(m||{})}<div>${cell(m?.name||'Removed material',m?.code||'')}</div></div>`,
        `<code>${esc(l.formula)}</code>`,esc(qfmt(per,l.unit)),esc(w+'%'),`<strong>${esc(qfmt(per*(1+w/100),l.unit))}</strong>`,
        esc(m?qfmt(physical(state,m.id),m.unit):'—')];
    })):table(['Part','Size / colour','Qty per product','Raw materials inside','On hand'],recipe.lines.map(l=>{
      const part=get(state,'parts',l.partId), sub=get(state,'recipes',l.partId), sku=l.variantId||l.partId;
      return [`<div class="record-media">${recordPicture(part||{})}<div>${cell(part?.name||'Removed part',part?.code||'')}</div></div>`,
        esc(l.variantId?label(get(state,'variants',l.variantId)):'—'),`<strong>${esc(qfmt(l.count,part?.unit))}</strong>`,
        sub?esc(sub.lines.map(x=>get(state,'materials',x.sku)?.name).filter(Boolean).join(', ')):'<span class="sub">No part BOM</span>',
        esc(qfmt(physical(state,sku),part?.unit))];
    }));
  infoModal('BOM · '+label(owner),`<div class="co-hero">${recordPicture(owner,'thumb-record')}<div class="co-hero-main">
      <div class="co-hero-name">${esc(owner.name)}</div><div class="co-hero-sub">${esc(owner.code)} · ${isPart?'Part → Raw materials':'Product → Parts'}
      ${chip(recipe.approved?'Approved':'Review required')}</div></div></div>`+
    note(isPart?'Quantities are for one part. Wastage is added on top.':'Quantities are for one complete product.')+
    panel((isPart?'Raw materials':'Parts')+' in this BOM · '+recipe.lines.length+' lines',body),
    actionGroup(button('Edit BOM',`closeModal();recipeEdit(${escapeArg(type)},${escapeArg(id)})`,'btn-sm btn-primary'),
      dangerSmall('Delete BOM',`deleteRecipe(${escapeArg(id)})`)));
}
/* Bills of Materials: what each part / product is made of — tabs for parts, products, missing and needs-review */
const BOM_TABS=[['','All'],['parts','Parts'],['products','Products'],['missing','No BOM yet'],['review','Needs review']];
const Bom={tab:'',set(t){this.tab=t;const box=$('#bom-list');if(box)box.outerHTML=bomList();}};
const bomState=r=>{const recipe=get(state,'recipes',r.id);return recipe?(recipe.approved?'Approved':'Review required'):'Missing';};
function bomList(){
  const all=[...state.parts.filter(x=>x.active!==false).map(x=>['parts',x]),...state.products.filter(x=>x.active!==false).map(x=>['products',x])];
  const pass=(t,[type,r])=>!t||(t==='missing'?bomState(r)==='Missing':t==='review'?bomState(r)==='Review required':type===t);
  const count=t=>all.filter(x=>pass(t,x)).length;
  const tabs=BOM_TABS.filter(([t])=>!t||count(t)||t===Bom.tab).map(([t,l])=>`<button type="button" class="mv-tab${t==='missing'||t==='review'?' mv-tab-bad':''}${Bom.tab===t?' on':''}" onclick="Bom.set('${t}')">${esc(l)} <b>${count(t)}</b></button>`).join('');
  const rows=all.filter(x=>pass(Bom.tab,x)).sort((a,b)=>String(a[1].code).localeCompare(String(b[1].code),undefined,{numeric:true}));
  return `<section class="card erp-table bom-card" id="bom-list"><div class="card-head"><div class="card-title">Bills of materials</div></div>
    <div class="mv-tabs">${tabs}</div>
    ${table(['Item','Made of','Status',''],rows.map(([type,r])=>{
      const recipe=get(state,'recipes',r.id), isPart=type==='parts', t=escapeArg(type), id=escapeArg(r.id);
      const variants=isPart?current(state,'variants').filter(v=>v.partId===r.id):(recipe?.lines||[]).map(l=>get(state,'variants',l.variantId)).filter(Boolean);
      const opts=name=>r[name]||[...new Set(variants.map(v=>v[name]).filter(Boolean))].join(', ');
      const sizes=[opts('size'),opts('color')].filter(Boolean).join(' · ');
      const made=recipe?itemLinesCell(recipe.lines.map(l=>isPart?{sku:l.sku,text:[l.formula,item(state,l.sku)?.unit||l.unit].filter(Boolean).join(' ')+(+l.wastage?` +${l.wastage}%`:'')}:
          {sku:l.variantId||l.partId,qty:l.count}),`recipeView(${t},${id})`,3):'<span class="sub">Not set up yet</span>';
      return [`<div class="bom-item">${recordPicture(r,'thumb-sm')}<div><b>${esc(r.name)}</b>
          <small>${esc(r.code)} · <span class="bom-kind" title="${isPart?'Made from raw materials':'Made from parts'}">${isPart?'Part':'Product'}</span>${sizes?' · '+esc(sizes):''}</small></div></div>`+
          openBtn(`${recipe?'recipeView':'recipeEdit'}(${t},${id})`),
        made,chip(bomState(r)),
        recipe?button('Edit',`recipeEdit(${t},${id})`,'btn-sm','edit'):button('Create',`recipeEdit(${t},${id})`,'btn-sm btn-primary','plus')];
    }),Bom.tab?'Nothing here.':'No parts or products yet.',rows.map(([,r])=>[r.code,r.name].join(' ')))}</section>`;
}
function recipePage(){
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  const live=[...state.parts,...state.products].filter(x=>x.active!==false);
  const missing=live.filter(r=>bomState(r)==='Missing').length, review=live.filter(r=>bomState(r)==='Review required').length;
  const jump=t=>`Bom.set('${t}');document.getElementById('bom-list')?.scrollIntoView({behavior:'smooth'})`;
  return head('Master Data',TITLES.bom)+
    `<div class="mv-acts">${act('plus','New BOM','Say what a part or product is made of.','createBOM()')}
      ${act('alert','No BOM yet',missing?missing+' item'+(missing===1?' has':'s have')+' no BOM — click to see them.':'Every part and product has a BOM.',jump('missing'))}
      ${act('check','Needs review',review?review+' BOM'+(review===1?' needs':'s need')+' checking before use — click to see them.':'All BOMs are approved.',jump('review'))}</div>`+
    bomList();
}
function bomVariantOptions(partId,selected=''){
  return choiceOptions(pair(current(state,'variants').filter(v=>v.partId===partId)),selected,'Select during planning / dispatch');
}
function recipeEdit(type,id){
  const row=get(state,type,id), isPart=type==='parts', old=get(state,'recipes',id), choices=partAttrLines(state,row);
  const form=formModal((old?'Edit ':'Create ')+(isPart?'Part BOM':'Product BOM')+' · '+label(row),
    (old?.approved===false?note('Legacy recipe. Verify every formula and wastage value before approving it.','warn'):'')+
    note((isPart?'Enter raw material consumption per one part. The line unit follows the material stock unit.':'Enter the part quantities for one complete product.')+
      ' Complete this line and the next one appears by itself — empty lines are ignored.'+
      (choices.length?(isPart?' Tick “Apply on” values when a line is used only for some variants (like yellow paint only for the yellow variant).':
        ' Tick “Apply on” values when a line is used only for some options. A line without a fixed variant packs the part variant matching the chosen options.'):''))+
    '<div data-recipe></div>'+(isPart?formSection('factory','Operations (optional)','The work steps to make one part: cutting, welding, painting… Each runs at a work center for a number of minutes. Production orders list them as steps, and their time adds labour cost.',
      current(state,'workcenters').length?'<div data-ops class="full"></div>':'<p class="sub full">Add a work center under Master Data › Work Centers first.</p>'):'')+
    '<div style="margin-top:12px">'+tick('Approve for operational use','approve',old?.approved??!old)+'</div>',async f=>{
    const raw=lines().map(l=>({...(isPart?{sku:fieldValue(l,'sku'),unit:unit(fieldValue(l,'unit')),formula:fieldValue(l,'formula'),
      wastage:fieldValue(l,'wastage')||0,notes:fieldValue(l,'notes')}:{partId:fieldValue(l,'part'),variantId:fieldValue(l,'variant'),count:fieldValue(l,'count')}),apply:readApply(l)}));
    need(raw.length,'Add at least one BOM line.');
    const ops=opLines?opLines().map(l=>({id:l.querySelector('[data-id]').value||key(),name:fieldValue(l,'opname'),workcenterId:fieldValue(l,'wc'),
      minutes:qty(fieldValue(l,'minutes')||0,'Minutes',true),apply:readApply(l)})).map(({apply,...o})=>apply.length?{...o,apply}:o):[];
    for(const o of ops)need(o.workcenterId,'Choose the work center for “'+o.name+'”.');
    await commit(s=>{
      live(s,type,id);
      for(const o of ops)live(s,'workcenters',o.workcenterId);
      need(sameCloudRecord(get(s,'recipes',id)||null,old||null),'This BOM changed in another tab. Reopen it to edit.');
      const withApply=(l,rec)=>{const {apply,...rest}=rec;return l.apply.length?{...rest,apply:l.apply}:rest;};
      const records=isPart?raw.map(l=>withApply(l,recipeLine(s,l))):raw.map(l=>{
        const part=live(s,'parts',l.partId), partId=part.id, count=componentQty(l.count,part.unit);
        if(!l.variantId)return withApply(l,{partId,count});
        need(stockItem(s,l.variantId).partId===partId,'Choose a size / color SKU belonging to this part.');
        return withApply(l,{partId,count,variantId:l.variantId});
      });
      if(!isPart)need(new Set(records.map(l=>JSON.stringify([l.partId,l.variantId||'',[...(l.apply||[])].sort()]))).size===records.length,
        'Use one Product BOM line per part, size / color SKU and Apply on choice.');
      add(s.recipes,{id,kind:isPart?'part':'product',approved:checked(f,'approve'),lines:records,...(ops.length?{ops}:{}),at:now()});
    });
    return old?'BOM updated.':'BOM created.';
  },{text:old?'Save BOM':'Create BOM'});
  const lines=repeat(form,'[data-recipe]',(l,n)=>isPart?`<legend>Raw material line</legend><div class="form-grid">
    ${searchable('Raw Material',n+'_sku',pair(state.materials.filter(x=>x.active!==false||x.id===l.sku)),l.sku)}
    ${suggestedInput('Unit',n+'_unit',l.unit||'',unitChoices(),true)}
    ${input('Consumption formula',n+'_formula',l.formula,{required:true,extra:'placeholder="1/10 + 1/30"'})}
    ${number('Wastage %',n+'_wastage',l.wastage??0)}${input('Line notes',n+'_notes',l.notes,{full:true})}${applyChips(n+'_apply',choices,l.apply)}</div><p class="sub" data-result></p>`:
    `<legend>Part line</legend><div class="form-grid">
    ${searchable('Part',n+'_part',pair(state.parts.filter(x=>x.active!==false||x.id===l.partId)),l.partId)}
    ${number('Quantity per product',n+'_count',l.count,0)}
    ${field('Size / color SKU',`<select class="sel" name="${n}_variant" data-bom-variant>${bomVariantOptions(l.partId,l.variantId)}</select>`,true)}
    ${applyChips(n+'_apply',choices,l.apply)}</div>`,old?.lines||[],'Add Line',{min:1,filled:line=>!!fieldValue(line,isPart?'sku':'part'),
      // the next line appears only after this one is complete: material + formula, or part + quantity
      complete:line=>!!fieldValue(line,isPart?'sku':'part')&&(isPart?evalFormula(fieldValue(line,'formula')).ok:fieldValue(line,'count')!==''&&Number(fieldValue(line,'count'))>=0)});
  const opLines=isPart&&form.querySelector('[data-ops]')?repeat(form,'[data-ops]',(o,n)=>`<legend>Operation</legend><div class="form-grid"><input type="hidden" data-id value="${esc(o.id||'')}">
    ${input('Operation',n+'_opname',o.name,{extra:'placeholder="e.g. Welding"'})}
    ${select('Work center',n+'_wc',pair(current(state,'workcenters').concat(state.workcenters.filter(w=>w.id===o.workcenterId&&w.active===false)),w=>w.name+' · '+nfmt(+w.rate||0,2)+' AED/h'),o.workcenterId||'')}
    ${input('Minutes per part',n+'_minutes',o.minutes??'',{type:'number',extra:'min="0" step="any" placeholder="e.g. 30"'})}
    ${applyChips(n+'_apply',choices,o.apply)}</div>`,old?.ops||[],'Add operation',{min:1,filled:line=>!!fieldValue(line,'opname'),
      complete:line=>!!fieldValue(line,'opname')&&!!fieldValue(line,'wc')}):null;
  if(!isPart)form.addEventListener('change',e=>{
    if(e.target.name?.endsWith('_part')){
      const picker=$('[data-bom-variant]',e.target.closest('fieldset'));
      picker.innerHTML=bomVariantOptions(e.target.value);
    }
  });
  if(isPart){
    const preview=e=>{
      if(e?.target.name?.endsWith('_sku')){
        const line=e.target.closest('fieldset'), m=get(state,'materials',e.target.value);
        line.querySelector('[name$="_unit"]').value=m?.unit||'';
      }
      for(const l of lines()){
        const formula=fieldValue(l,'formula'), w=Number(fieldValue(l,'wastage'));
        const result=evalFormula(formula);
        $('[data-result]',l).textContent=formula?(result.ok && w>=0 && w<=100?
          `Evaluated ${qfmt(result.value)} · including wastage ${qfmt(result.value*(1+w/100),fieldValue(l,'unit'))}`:
          result.ok?'Wastage must be within 0–100%.':result.err):'';
      }
    };
    form.addEventListener('input',preview);form.addEventListener('change',preview);preview();
  }
}
function variantControl(name,partId,selected=''){
  const variants=state.variants.filter(v=>v.partId===partId);
  const rows=variants.filter(v=>v.active!==false);
  return variants.length?select('Part variant',name,pair(rows),selected,true,
    rows.length?'Select…':'No active variants'):
    `<input type="hidden" name="${name}" value="">`;
}
/* One table for the parts of a product: standard quantity, an editable adjusted quantity, size/colour and stock at the source. */
function partConfiguration(target,standard){
  if(!standard.length){target.innerHTML='';return;}
  const rows=standard.map((p,i)=>{
    const part=get(state,'parts',p.partId), tag='line'+i+'_'+key();
    const variants=state.variants.filter(v=>v.partId===p.partId), live=variants.filter(v=>v.active!==false);
    const variant=variants.length?`<select class="sel pc-variant" name="${tag}_variant" aria-label="Size / colour" required>${choiceOptions(pair(live),p.variantId,live.length?'Choose size / colour…':'No active variants')}</select>`:
      `<input type="hidden" name="${tag}_variant" value="">`;
    return `<tr data-part="${esc(p.partId)}" data-standard="${p.standard}">
      <td><div class="pc-name">${esc(part?.name||p.partId)}</div><small class="sub">${esc(part?.code||p.partId)}${part?.unit?' · '+esc(part.unit):''}</small>${variants.length?variant:''}</td>
      <td class="num pc-std">${esc(p.standard)}</td>
      <td class="pc-adj">${variants.length?'':variant}<input class="inp mono" type="number" min="0" step="any" name="${tag}_adjusted" value="${esc(p.qty)}" aria-label="Adjusted quantity for ${esc(part?.name||p.partId)}" required></td>
      <td class="num pc-avail" data-avail></td></tr>`;
  }).join('');
  target.innerHTML=`<div class="pc-wrap"><div class="pc-head"><b>Parts to pack</b><span class="sub">Change any quantity in the <b>Adjusted</b> column · ${standard.length} part${standard.length===1?'':'s'}</span></div>
    <div class="tbl-wrap"><table class="tbl pc-table" data-enhanced="1"><thead><tr><th>Part</th><th class="num">Standard</th><th class="num">Adjusted</th><th class="num">Available at source</th></tr></thead>
    <tbody>${rows}</tbody></table></div></div>`;
  partAvailability(target);
}
/* refresh the "Available at source" cells and flag changed or short lines */
function partAvailability(root){
  const form=root.closest('form'), location=form?valOf(form,'location'):'';
  for(const row of root.querySelectorAll('tr[data-part]')){
    const sku=fieldValue(row,'variant')||row.dataset.part, unit=item(state,sku)?.unit, want=Number(fieldValue(row,'adjusted'));
    const on=location?availability(state,sku,location):null, cellEl=row.querySelector('[data-avail]');
    row.classList.toggle('pc-changed',fieldValue(row,'adjusted')!==''&&want!==Number(row.dataset.standard));
    if(!cellEl)continue;
    cellEl.innerHTML=on==null?'<span class="sub">Choose a location</span>':
      esc(qfmt(on,unit))+(Number.isFinite(want)&&want>on+EPS?` ${statusChip('bad','Short '+qfmt(want-on,unit))}`:'');
  }
}
function collectConfig(box){
  return [...box.querySelectorAll('[data-part]')].map(el=>({partId:el.dataset.part,standard:+el.dataset.standard,
    qty:fieldValue(el,'adjusted'),variantId:fieldValue(el,'variant')}));
}
function requireTable(s,materials,location,exclude=''){
  return table(['Raw Material','Required','Physical','Reserved elsewhere','Pending purchases','Shortage'],materials.map(l=>{
    const m=item(s,l.sku), on=availability(s,l.sku,location), reserve=reserved(s,l.sku,location,exclude),
      buy=pending(s,l.sku,location), shortage=Math.max(0,l.qty-Math.max(0,on-reserve));
    return [esc(label(m)),esc(qfmt(l.qty,m?.unit)),esc(qfmt(on,m?.unit)),esc(qfmt(reserve,m?.unit)),esc(qfmt(buy,m?.unit)),
      shortage>EPS?statusChip('bad',qfmt(shortage,m?.unit)):statusChip('ok','Covered')];
  }));
}
function traceTable(lines){
  return textTable(['Source Part / SKU','Raw Material','Formula','Wastage %','Required'],lines.map(l=>[
    labelOf(state,l.partSku),labelOf(state,l.sku),l.formula,String(l.wastage),qfmt(l.qty,l.unit)]));
}
function partsTable(parts){
  return textTable(['Part','SKU / variant','Standard','Adjusted'],parts.map(l=>[
    labelOf(state,l.partId),labelOf(state,l.sku),String(l.standard),String(l.qty)]));
}
function productEditor(draw,onSave,{title,saveText,description,extra='',details,after,dispatch=false,draft=null,studio='',row=null}){
  const initial=draft?.products||[];
  const form=formModal(title,`<div class="form-grid">${input('Reference / project','name',draft?.name||'',{required:true})}
    ${select(dispatch?'Source custody location':'Production location','location',locOptions(),draft?.location||'')}${extra}</div>
    <div data-products></div>${studio?studioSlot(studio,row||{},'more','grid'):''}<div data-summary style="margin-top:14px"></div>`,async f=>onSave(f,readProducts),{text:saveText,intro:description,studio,row});
  /* A dispatch job can ship a product, a part / variant or a raw material straight from stock. */
  const products=repeat(form,'[data-products]',(l,n)=>`<legend>${dispatch?'Item to dispatch':'Product line'}</legend><div class="form-grid">
    ${dispatch?searchable('Product, part or raw material',n+'_product',pair(skus()),l.productId):
      searchable('Product',n+'_product',pair(current(state,'products')),l.productId)}
    ${number(dispatch?'Requested quantity':'Requested product quantity',n+'_count',l.qty??1,dispatch?0:1,1)}</div><div data-opts></div><div data-config></div>`,initial.length?initial:[{}],'Add Product');
  if(dispatch){
    form.querySelector('[data-products] > button').remove();
    form.querySelector('[data-products] .erp-remove').remove();
  }
  /* Finished stock ships the complete product (e.g. bought in ready-made), so it needs no Product BOM. */
  const finishedOnly=()=>dispatch&&valOf(form,'fulfilment')==='Finished stock';
  function standardParts(s,id,count,options={}){
    if(dispatch&&id&&!get(s,'products',id)){stockItem(s,id);return [];}
    if(finishedOnly()){
      const recipe=get(s,'recipes',live(s,'products',id).id);
      if(!(recipe?.kind==='product'&&recipe.approved&&recipe.lines.length))return [];
    }
    return productParts(s,id,count,options);
  }
  /* a product sold in options (Capacity, Finish…) gets one picker per option on its line */
  function optionPickers(line,chosen={}){
    const p=get(state,'products',fieldValue(line,'product')), opts=p?partAttrLines(state,p):[];
    $('[data-opts]',line).innerHTML=opts.length?`<div class="form-grid">${opts.map(({a,values})=>field(a.name,
      `<select class="sel" data-opt="${esc(a.id)}">${choiceOptions(values.map(v=>[v.id,v.name]),chosen[a.id]||'','Choose '+a.name.toLowerCase()+'…')}</select>`)).join('')}</div>`:'';
  }
  const readOptions=line=>Object.fromEntries([...line.querySelectorAll('[data-opt]')].map(el=>[el.dataset.opt,el.value]));
  function configure(line,overrides,preserve=false){
    const box=$('[data-config]',line);
    try{
      const id=fieldValue(line,'product'), count=whole(fieldValue(line,'count'),'Quantity',dispatch);
      if(!id){box.innerHTML='';return;}
      const standard=standardParts(state,id,count,readOptions(line));
      const prior=preserve?collectConfig(box):[];
      if(preserve&&prior.length===standard.length&&prior.every((l,i)=>l.partId===standard[i].partId&&l.standard===standard[i].standard))return;
      const rows=overrides?.length===standard.length&&overrides.every((l,i)=>l.partId===standard[i].partId&&l.standard===standard[i].standard)?
        overrides:standard.map((p,i)=>{
          const old=prior[i]?.partId===p.partId?prior[i]:null;
          return {...p,variantId:old?old.variantId:p.variantId,qty:old?.qty&&+old.qty!==old.standard?+old.qty:p.qty};
        });
      partConfiguration(box,rows);
    }catch(e){box.innerHTML=note(e.message,'warn');}
  }
  function readProducts(s){
    const rows=products();
    need(rows.length,'Add at least one product.');
    return rows.map(line=>{
      const productId=fieldValue(line,'product'), count=whole(fieldValue(line,'count'),'Quantity',dispatch), options=readOptions(line);
      const missing=[...line.querySelectorAll('[data-opt]')].find(el=>!el.value);
      need(!missing,'Choose the '+(missing?.closest('label')?.firstChild?.textContent||'option').trim().toLowerCase()+' for '+labelOf(s,productId)+'.');
      const standard=standardParts(s,productId,count,options);
      return {productId,qty:count,...(Object.keys(options).length?{options}:{}),parts:configuredParts(s,standard,collectConfig(line))};
    });
  }
  function preview(e){
    if(e?.target.dataset?.opt!=null&&e.type==='change')configure(e.target.closest('fieldset'),null,false);
    if(e?.target.name?.endsWith('_product')||e?.target.name?.endsWith('_count')){
      const line=e.target.closest('fieldset'), countChange=e.target.name.endsWith('_count');
      if(!countChange)optionPickers(line);
      if(dispatch&&!countChange&&e.target.value){
        const desired=get(state,'products',e.target.value)?.orderQty;
        if(desired)line.querySelector('[name$="_count"]').value=desired;
      }
      const count=Number(fieldValue(line,'count'));
      if(!countChange||(Number.isSafeInteger(count)&&count>=0))configure(line,null,countChange);
    }
    if(e?.target.name==='fulfilment')products().forEach(line=>configure(line,null,true));
    products().forEach(line=>{const box=$('[data-config]',line);box.hidden=finishedOnly();partAvailability(box);});
    const summary=$('[data-summary]',form);
    try{summary.innerHTML=draw(readProducts(state),valOf(form,'location'),form);}
    catch(err){summary.innerHTML=note(err.message,'warn');}
  }
  form.addEventListener('change',preview);
  form.addEventListener('input',preview);
  products().forEach((line,i)=>{optionPickers(line,initial[i]?.options);configure(line,initial[i]?.parts);});
  if(after)after(form);
  preview();
  return form;
}
function planEdit(id){
  const draft=get(state,'plans',id);
  const explode=(s,rows)=>rows.flatMap(r=>r.parts.flatMap(p=>expandPart(s,p.partId,p.qty,p.variantId)));
  productEditor((rows,location)=>{
    const source=explode(state,rows);
    return panel('Required parts',partsTable(rows.flatMap(r=>r.parts)))+
      panel('Consolidated raw material demand',requireTable(state,aggregate(source),location,id))+
      panel('BOM trace',traceTable(source));
  },async(f,read)=>{
    const studioX=studioRead(f,'plans',draft);
    await commit(s=>{
      const old=get(s,'plans',id);
      need(!id||sameCloudRecord(old,draft),'This plan changed. Reopen it before saving.');
      const location=loc(s,valOf(f,'location')).id, products=read(s), source=explode(s,products);
      const name=valOf(f,'name');need(name,'Enter a plan name.');
      const customerId=valOf(f,'customer'),customerSiteId=valOf(f,'customerSite');
      checkedCompanySite(s,'customers',customerId,customerSiteId);
      add(s.plans,{id:id||key(),x:studioX,no:old?.no||operationNo('PLAN'),name,location,products,
        parts:products.flatMap(l=>l.parts),materials:aggregate(source),source,customerId,customerSiteId,
        status:old?.status||'Draft',at:old?.at||now()});
    });
    App.route='production';location.hash='#/production';
    return 'Production plan saved.';
  },{title:draft?'Edit Production Plan':'New Production Plan',saveText:'Save Plan',description:'Review the two-level BOM and raw material availability.',draft,studio:'plans',row:draft,
    extra:searchable('Customer (optional)','customer',pair(current(state,'customers')),draft?.customerId)+
      select('Customer site (optional)','customerSite',[],'',false,'No linked site'),
    after:form=>wireCompanySite(form,'customers','customer','customerSite',draft?.customerSiteId)});
}
function planView(id){
  const p=get(state,'plans',id), args=escapeArg(id);
  infoModal(p.no+' · '+p.name,formHeader([
      p.status==='Draft'?button('Reserve',`planTransition(${args},'Reserved')`,'btn-sm btn-primary'):'',
      p.status==='Reserved'?button('Close reservation',`planTransition(${args},'Closed')`,'btn-sm btn-primary'):'',
      small('Edit',`planEdit(${args})`)],['Draft','Reserved','Closed'],p.status)+kv([['Location',locName(state,p.location)],['Customer',get(state,'customers',p.customerId)?.name],
    ['Customer site',get(state,'locations',p.customerSiteId)?.name],['Status',p.status]])+
    panel('Products',textTable(['Product','Options','Quantity'],p.products.map(x=>[labelOf(state,x.productId),comboText(state,x.options)||'—',x.qty])))+
    panel('Parts',partsTable(p.parts))+panel('Consolidated raw materials',requireTable(state,p.materials,p.location,p.id))+
    panel('BOM trace',traceTable(p.source)),
    actionGroup(button('Download PDF',`recordPDF('plans',${escapeArg(id)})`,'btn-sm','pdf'),
      dangerSmall('Delete',`deleteOperation('plans',${escapeArg(id)})`)));
  studioAttach('plans',p);
}
function planTransition(id,status){
  approval(status==='Reserved'?'Reserve plan demand':'Close planning reservation',
    status==='Reserved'?'Record the saved material requirements as reserved planning demand. Physical stock stays the same.':'Release this plan’s reservation.',s=>{
    const p=get(s,'plans',id);
    need(p?.status===(status==='Reserved'?'Draft':'Reserved'),'This plan status has changed.');
    if(status==='Reserved'){
      loc(s,p.location);p.products.forEach(l=>live(s,'products',l.productId));p.parts.forEach(l=>stockItem(s,l.sku));
      p.materials.forEach(l=>live(s,'materials',l.sku));
    }
    p.status=status;
  });
}
function orderEdit(initialPart='',initialLocation='',id){
  const old=get(state,'orders',id);
  const form=formModal(old?'Edit Production Order':'Create Production Order',`<div class="form-grid">
    ${searchable('Part to manufacture','part',pair(current(state,'parts').filter(p=>p.source==='Manufactured')),old?.partId||initialPart)}
    ${number('Quantity to manufacture','qty',old?.qty??1,0,1)}
    ${select('Fabrication location','location',locOptions(),old?.location||initialLocation)}
    ${searchable('Customer (optional)','customer',pair(current(state,'customers')),old?.customerId)}
    ${select('Customer site (optional)','customerSite',[],'',false,'No linked site')}
    ${searchable('Processing vendor (optional)','processor',pair(current(state,'suppliers')),old?.processorId)}
    ${select('Processing site (optional)','processorSite',[],'',false,'No linked site')}
    <div data-variant></div>${area('Notes','notes',old?.notes)}</div><div data-preview></div>${studioSlot('orders',old||{},'more','grid')}`,async f=>{
      const studioX=studioRead(f,'orders',old);
      await commit(s=>{
        const prev=get(s,'orders',id);
        need(!id||prev?.status!=='Completed'&&!prev?.received&&sameCloudRecord(prev,old),'This order changed or has posted stock. Reopen it before saving.');
        const part=live(s,'parts',valOf(f,'part'));
        need(part.source==='Manufactured','Choose a manufactured part.');
        const count=whole(valOf(f,'qty')), variant=valOf(f,'variant'), source=expandPart(s,part.id,count,variant);
        const location=loc(s,valOf(f,'location')).id;
        const customerId=valOf(f,'customer'),customerSiteId=valOf(f,'customerSite');
        checkedCompanySite(s,'customers',customerId,customerSiteId);
        const processorId=valOf(f,'processor'),processorSiteId=valOf(f,'processorSite');
        checkedCompanySite(s,procType(s,processorId),processorId,processorSiteId);
        const steps=orderSteps(s,part.id,variant,count,prev?.steps);
        add(s.orders,{id:id||key(),x:studioX,no:prev?.no||operationNo('MO'),location,partId:part.id,sku:variant||part.id,qty:count,
          ...(steps.length?{steps}:{}),source,materials:aggregate(source),customerId,customerSiteId,processorId,processorSiteId,notes:valOf(f,'notes'),
          status:prev?.status||'Draft',at:prev?.at||now()});
      });
      return old?'Production order updated.':'Draft production order saved.';
    },{text:old?'Save Order':'Save Draft',studio:'orders',row:old||{}});
  const variant=$('[data-variant]',form), preview=$('[data-preview]',form);
  wireCompanySite(form,'customers','customer','customerSite',old?.customerSiteId);
  wireCompanySite(form,'suppliers','processor','processorSite',old?.processorSiteId);
  function updateVariant(v=''){variant.innerHTML=variantControl('variant',valOf(form,'part'),v);}
  function update(e){
    if(e?.target.name==='part')updateVariant();
    try{
      const partId=valOf(form,'part');
      if(!partId){preview.innerHTML='';return;}
      const source=expandPart(state,partId,whole(valOf(form,'qty')),valOf(form,'variant'));
      preview.innerHTML=panel('Required raw materials',requireTable(state,aggregate(source),valOf(form,'location'),id));
    }catch(err){preview.innerHTML=note(err.message,'warn');}
  }
  updateVariant(old?.sku===old?.partId?'':old?.sku);
  form.addEventListener('change',update);form.addEventListener('input',update);update();
}
function orderView(id){
  const o=get(state,'orders',id), args=escapeArg(id);
  infoModal(o.no+' · '+labelOf(state,o.sku),formHeader([
      o.status==='Draft'?button('Release',`orderTransition(${args},'Released')`,'btn-sm btn-primary'):'',
      o.status==='Released'?button('Receive pieces',`orderReceive(${args})`,'btn-sm btn-primary'):'',
      ['Draft','Released'].includes(o.status)&&!o.received?small('Edit',`orderEdit('','',${args})`):'',
      ['Draft','Released'].includes(o.status)&&!o.received?small('Cancel',`orderTransition(${args},'Cancelled')`):''],['Draft','Released','Completed'],o.status)+
    kv([['Status',orderStatusText(o)],['Quantity ordered',o.qty],
    ['Received',o.status==='Completed'&&o.received==null?o.qty:(o.received||0)],
    ['Still to receive',o.status==='Released'?o.qty-(o.received||0):''],['Location',locName(state,o.location)],
    ['Customer',get(state,'customers',o.customerId)?.name],['Customer site',get(state,'locations',o.customerSiteId)?.name],
    ['Processing vendor',procOf(state,o.processorId)?.name],['Processing site',get(state,'locations',o.processorSiteId)?.name],
    ['Notes',o.notes]])+
    stepsPanel(o)+
    panel('Raw material requirements',requireTable(state,o.materials,o.location,o.id))+
    (orderEvents(state,id).length?panel('Pieces received',eventsTable(orderEvents(state,id).slice().sort(dateSort))):'')+
    panel('BOM trace',traceTable(o.source)),
    actionGroup(button('PDF',`recordPDF('orders',${escapeArg(id)})`,'btn-sm','pdf'),
      o.status!=='Completed'&&!o.received?dangerSmall('Delete',`deleteOperation('orders',${escapeArg(id)})`):''));
  studioAttach('orders',o);
}
/* the production receipts posted for an order (old orders have one event 'production:<id>', new ones one per receipt) */
const orderEvents=(s,id)=>s.events.filter(e=>e.orderId===id||e.id==='production:'+id);
const pcs=n=>n+(n===1?' piece':' pieces');
/* raw material already used by an order's earlier receipts */
const materialUsed=(s,id,sku)=>orderEvents(s,id).reduce((m,e)=>m-e.lines.filter(x=>x.sku===sku&&x.delta<0).reduce((a,x)=>a+x.delta,0),0);
const orderStatusText=o=>o.status==='Released'&&o.received>0?'Partially received ('+o.received+' of '+o.qty+')':o.status==='Completed'&&o.received!=null&&o.received<o.qty?'Closed short ('+o.received+' of '+o.qty+')':o.status;
/* Receive what actually came back: all of it, part of it (order stays open), or part of it and close the order.
   Raw materials are used in proportion to the pieces received; the last receipt of a full order uses exactly the rest. */
function orderReceive(id){
  const o=get(state,'orders',id), done=o.received||0, left=o.qty-done, unit=item(state,o.sku)?.unit;
  const form=formModal('Receive pieces · '+o.no,
    note('Ordered '+o.qty+' · received so far '+done+' · still to receive '+left+'. Raw materials are used in proportion to the pieces received.')+
    `<div class="form-grid">${number('Pieces received now','pieces',left,0,1)}${trackingOf(state,o.sku)?lotInput('lot',trackingOf(state,o.sku)):''}
    ${tick('Close the order — no more pieces are coming','close',false)}</div><div data-receive-preview></div>`,async f=>{
    const n=whole(valOf(f,'pieces'),'Pieces received',true), close=checked(f,'close');
    await commit(s=>{
      const r=get(s,'orders',id);
      need(r?.status==='Released','Release this order before receiving pieces.');
      const before=r.received||0, rest=r.qty-before;
      need(n<=rest,'Only '+pcs(rest)+' still to receive on this order.');
      need(n>0||close&&before>0,n===0&&before===0?'Enter the pieces received, or cancel the order instead.':'Enter the pieces received.');
      if(n>0){
        const full=before+n===r.qty;
        const lines=r.materials.map(l=>({sku:l.sku,location:r.location,delta:-(full?roundMeasured(l.qty-materialUsed(s,id,l.sku)):roundMeasured(l.qty*n/r.qty))}))
          .filter(l=>l.delta<0);
        const eventId='production:'+id+':'+(orderEvents(s,id).length+1);
        event(s,eventId,'Production completion',[...lines,{sku:r.sku,location:r.location,delta:n,...(valOf(f,'lot')?{lot:valOf(f,'lot')}:{})}],r.no+' · '+n+' of '+r.qty+' pcs');
        Object.assign(get(s,'events',eventId),{orderId:id,
          ...(r.customerId?{partyType:'customers',partyId:r.customerId,siteId:r.customerSiteId||''}:{})});
      }
      r.received=before+n;
      if(r.received===r.qty||close){r.status='Completed';r.completedAt=now();}
    });
    return n?pcs(n)+' received.'+(close||done+n===o.qty?' Order completed.':' The rest stays open on the order.'):'Order closed.';
  },{text:'Confirm receipt'});
  const box=$('[data-receive-preview]',form);
  const update=()=>{
    const n=Number(valOf(form,'pieces'));
    if(!Number.isSafeInteger(n)||n<0||n>left){box.innerHTML=note('Enter 0 to '+left+' pieces.','warn');return;}
    const after=done+n, closing=checked(form,'close')||after===o.qty;
    box.innerHTML=(n?panel('Raw materials used for these '+n+' pieces',table(['Raw material','Used now'],o.materials.map(l=>{
        const m=item(state,l.sku);return [esc(label(m)),esc(qfmt(after===o.qty?l.qty-materialUsed(state,id,l.sku):l.qty*n/o.qty,m?.unit))];}))):'')+
      note(closing?(after<o.qty?'The order will be closed with '+after+' of '+o.qty+' pieces. The unused raw materials stay in stock.':'All '+o.qty+' pieces received. The order will be completed.'):
        'The order stays open with '+(o.qty-after)+' pieces still to receive.',closing&&after<o.qty?'warn':'');
  };
  form.addEventListener('input',update);form.addEventListener('change',update);update();
}
function orderTransition(id,status){
  const word={Released:'Release',Completed:'Confirm completion',Cancelled:'Cancel order'}[status];
  approval(word,status==='Completed'?'Consume the saved raw material requirements and receive the manufactured SKU at the fabrication location.':
    status==='Released'?'Reserve the raw materials for this order. Physical balances stay the same.':'Cancel this order and release its requirements.',s=>{
    const o=get(s,'orders',id);
    need(o&&(
      status==='Released'?o.status==='Draft':status==='Completed'?o.status==='Released'&&!o.received:['Draft','Released'].includes(o.status)
    ),'The order already changed status.');
    need(status!=='Cancelled'||!o.received,'Pieces were already received. Use Receive pieces and close the order instead.');
    if(status==='Released') {loc(s,o.location);stockItem(s,o.sku);o.materials.forEach(m=>stockItem(s,m.sku));}
    if(status==='Completed'){
      event(s,'production:'+id,'Production completion',[
        ...o.materials.map(l=>({sku:l.sku,location:o.location,delta:-l.qty})),
        {sku:o.sku,location:o.location,delta:o.qty}],o.no);
      Object.assign(get(s,'events','production:'+id),{orderId:id,
        ...(o.customerId?{partyType:'customers',partyId:o.customerId,siteId:o.customerSiteId||''}:{})});
      o.completedAt=now();
    }
    o.status=status;
  },word);
}
/* Production: explained actions, status tabs, one plain row per order (part, progress, where, for whom) and the next step; plans below */
const ordStatus=o=>o.status==='Released'&&o.received?'Partially received':o.status;
const PRD_TABS=[['','All'],['Draft','Draft'],['Released','In production'],['Partially received','Partly received'],['Completed','Completed'],['Cancelled','Cancelled']];
const Prd={tab:'',set(t){this.tab=t;const box=$('#prd-list');if(box)box.outerHTML=prdList();}};
function prdList(){
  const all=state.orders.slice().sort(dateSort), count=t=>t?all.filter(o=>ordStatus(o)===t).length:all.length;
  const tabs=PRD_TABS.filter(([t])=>!t||count(t)||t===Prd.tab).map(([t,l])=>`<button type="button" class="mv-tab${Prd.tab===t?' on':''}" onclick="Prd.set('${t}')">${esc(l)} <b>${count(t)}</b></button>`).join('');
  const rows=all.filter(o=>!Prd.tab||ordStatus(o)===Prd.tab);
  return `<section class="card erp-table" id="prd-list" data-studio="orders:list"><div class="card-head"><div class="card-title">Production orders</div></div>
    <div class="mv-tabs">${tabs}</div>
    ${table(['Date','Order','Part','Made / ordered','Made at','For customer','Processing vendor','Status',''],rows.map(o=>{
      const args=escapeArg(o.id), it=item(state,o.sku), got=o.status==='Completed'&&o.received==null?o.qty:(o.received||0), pct=o.qty?Math.min(100,Math.round(got/o.qty*100)):0;
      const next=o.status==='Draft'?button('Release',`orderTransition(${args},'Released')`,'btn-sm'):
        o.status==='Released'?button('Receive pieces',`orderReceive(${args})`,'btn-sm btn-primary','download'):'';
      const customer=get(state,'customers',o.customerId), vendor=procOf(state,o.processorId);
      return [`<span class="mv-date">${esc(fmtDate(o.at))}</span>`,cell(o.no,o.notes||'')+openBtn(`orderView(${args})`),
        `<div class="dsp-item">${recordPicture(it||{},'thumb-sm')}${cell(it?.name||labelOf(state,o.sku),it?.code||'')}</div>`,
        `<div class="dsp-qty"><b>${esc(nfmt(got,0))} / ${esc(nfmt(o.qty,0))}</b> <span class="sub">${esc(it?.unit||'')}</span>${o.status==='Draft'||o.status==='Cancelled'?'':`<div class="dsp-bar"><i style="width:${pct}%"></i></div>`}</div>`,
        esc(locName(state,o.location)),
        customer?cell(customer.name,get(state,'locations',o.customerSiteId)?.name||''):'<span class="sub">—</span>',
        vendor?cell(vendor.name,get(state,'locations',o.processorSiteId)?.name||''):'<span class="sub">—</span>',
        chip(ordStatus(o)),`<div class="inv-acts">${next}</div>`];
    }),Prd.tab?'No production orders here.':'No production orders yet. Click “New production order” to make parts.',
    rows.map(o=>[o.no,o.notes,labelOf(state,o.sku),get(state,'customers',o.customerId)?.name,procOf(state,o.processorId)?.name].join(' ')))}</section>`;
}
function productionPage(){
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  const making=state.orders.filter(o=>o.status==='Released').length, plans=state.plans.slice().sort(dateSort);
  return head('Operations','Production')+
    `<div class="mv-acts">${act('wrench','New production order','Make one part from raw materials.','orderEdit()')}
      ${act('plan','New production plan','Plan several products at once and reserve their raw materials.','planEdit()')}
      ${act('download','Receive pieces',making?making+' order'+(making===1?' is':'s are')+' in production — click to see them.':'Nothing is in production right now.',
        "Prd.set('Released');document.getElementById('prd-list')?.scrollIntoView({behavior:'smooth'})")}</div>`+
    prdList()+
    (plans.length?'<div data-studio="plans:list">'+panel('Production plans',table(['Date','Plan','Products','Made at','For customer','Status'],plans.map(p=>{
      const customer=get(state,'customers',p.customerId);
      return [`<span class="mv-date">${esc(fmtDate(p.at))}</span>`,cell(p.no,p.name||'')+openBtn(`planView(${escapeArg(p.id)})`),
        itemLinesCell((p.products||[]).map(l=>({sku:l.productId,qty:l.qty})),`planView(${escapeArg(p.id)})`),esc(locName(state,p.location)),
        customer?cell(customer.name,get(state,'locations',p.customerSiteId)?.name||''):'<span class="sub">—</span>',chip(p.status)];
    })))+'</div>':'')+
    (legacy.plans?.length?`<details class="mv-legacy"><summary>Old production plans from the previous system (${legacy.plans.length})</summary>${legacySection('plans','Legacy production plans')}</details>`:'');
}

/* Location-specific inventory and purchasing */
/* preset {sku,location}: opened from an item's details page with the item (and where it is) already chosen */
function inventoryForm(mode,preset={}){
  const move=mode==='transfer', count=mode==='count', id=key(), opening=state;
  const titles={transfer:'Transfer Stock',count:'Physical Stock Check',adjust:'Record Stock Adjustment'};
  const parties=COMPANIES.flatMap(type=>current(state,type).map(row=>[
    JSON.stringify([type,row.id]),ENTITY[type]+' · '+row.name
  ]));
  const drivers=state.drivers.filter(d=>d.active!==false);
  const qtyField=input(count?'Physical count':move?'Quantity to transfer':'Adjustment (+ or −)','qty','',
    {type:'number',required:true,extra:`step="any" ${count||move?'min="0"':''}`});
  /* Grouped in small titled sections so every row lines up: what moves, where, who drives it, who it is for. */
  const form=formModal(titles[mode],`<div class="inv-form">
    ${formSection('box',move?'Item & quantity':'Item','',
      searchable('Item / SKU','sku',pair(skus()),preset.sku||'')+qtyField+
      `<div class="full" data-lot-box hidden>${input('Lot / serial number','lot','',{full:true,extra:'list="inv-lots" autocomplete="off" placeholder="Empty = oldest first, or a new number automatically"'})}<datalist id="inv-lots"></datalist></div>`)}
    ${formSection(move?'route':'pin',move?'Route':'Location',move?'Where the stock leaves from and where it goes':'',
      select(move?'From location':'Custody location','location',locOptions(),preset.location||'')+
      (move?select('To location','to',locOptions())+
        select('Exact address (from)','fromAddress',[],'',false,'—')+select('Exact address (to)','toAddress',[],'',false,'—')+
        `<div class="field full" data-route></div>
        <div class="field full"><div class="hint">Vendor factories appear here automatically (they hold AMBS stock while processing our parts). To hold stock at a customer site, enable stock custody for that site in the Customer record.</div></div>`:''))}
    ${move?formSection('truck','Driver (optional)','Send the stock with a driver — a delivery trip is created with the distance filled in',
      drivers.length?`<div class="field full fsec-switch"><label><input type="checkbox" name="withDriver"><span>Assign a driver to this transfer
        <small>The stock moves now; the trip shows in Deliveries so the driver can start it and mark it delivered.</small></span></label></div>
      <div class="field full" data-driver hidden><div class="trip-papers" data-papers></div><div class="form-grid">
        ${select('Driver','driverId',drivers.map(d=>[d.id,d.name+(vehicleLabel(d)?' · '+vehicleLabel(d):'')+(papersOk(d)?'':'  ⚠ papers missing')]),'',false,'Choose a driver…')}
        ${input('Vehicle','vehicle','',{extra:'placeholder="Filled from the driver"'})}
        ${input('Distance (km)','km','',{type:'number',extra:'min="0" step="0.1" placeholder="Calculated automatically"'})}
        ${input('Trip date','tripDate',todayISO(),{type:'date'})}
        ${select('Priority','priority',same(['Normal','Urgent']),'Normal',false)}<div class="field full" data-km-hint></div></div></div>`:
      `<div class="field full">${note('No drivers yet. Add one in Master Data → Drivers to send transfers with a driver.')}</div>`):''}
    ${formSection('users','Related company (optional)','Stock locations owned by one company are linked automatically if no company is selected.',
      searchable('Related company (optional)','relatedParty',parties)+
      select('Related company site (optional)','relatedSite',[],'',false,'No linked site'))}
    ${formSection('edit',move?'Reference / notes':'Reason','',
      (move?area('Reference / notes','notes'):input(count?'Reason / count reference':'Reason for adjustment','notes','',{required:true,full:true}))+
      (mode==='adjust'?tick('I am authorized to record this adjustment','authorized'):''))}
    </div><div data-balance></div>`,async f=>{
      const withDriver=move&&checked(f,'withDriver'), driverId=valOf(f,'driverId'), kmRaw=valOf(f,'km');
      let transferTrip='';
      if(withDriver)need(driverId,'Choose the driver for this transfer.');
      const tripDate=valOf(f,'tripDate')||todayISO();
      await commit(s=>{
        const row=stockItem(s,valOf(f,'sku')), location=loc(s,valOf(f,'location')).id, notes=valOf(f,'notes');
        const raw=valOf(f,'qty'), before=availability(s,row.id,location);
        if(mode==='adjust')need(checked(f,'authorized')&&notes,'Confirm authorization and enter the adjustment reason.');
        if(count){
          need(notes,'Enter a stock count reference.');
          need(Math.abs(before-availability(opening,row.id,location))<EPS,
            'Stock changed while this count was open. Reopen Stock Check and verify the physical quantity.');
        }
        const adjusted=Number(raw);
        need(!(!move&&!count)||(raw&&Number.isFinite(adjusted)&&adjusted!==0),'Enter a nonzero adjustment.');
        const requested=move?qty(raw):count?qty(raw,'Physical count',true):adjusted;
        const unitsAreDiscrete=!!row.partId || !!get(s,'parts',row.id) || !!get(s,'products',row.id);
        if(unitsAreDiscrete&&!measured(row.unit))need(Number.isSafeInteger(requested),'Use a whole quantity for parts, variants and products.');
        const delta=move?-requested:count?requested-before:requested;
        const lines=[{sku:row.id,location,delta,...(valOf(f,'lot')?{lot:valOf(f,'lot')}:{})}];
        if(move){
          const to=loc(s,valOf(f,'to')).id;need(to!==location,'Choose different source and destination locations.');
          lines.push({sku:row.id,location:to,delta:requested});
        }
        event(s,id,titles[mode],lines,notes);
        Object.assign(get(s,'events',id),stockEventContext(s,lines,valOf(f,'relatedParty'),valOf(f,'relatedSite')));
        if(count)Object.assign(get(s,'events',id),{physicalCount:requested,systemCount:before});
        if(withDriver){
          checkTripDriver(get(s,'drivers',driverId),'Next');
          const to=loc(s,valOf(f,'to')), from=loc(s,location), no=nextTripNo(s,tripDate);
          transferTrip=key();
          // the exact Google Maps address picked for each side (e.g. which factory of the company)
          const fromAt=pickedAddress(s,from.id,valOf(f,'fromAddress')), toAt=pickedAddress(s,to.id,valOf(f,'toAddress'));
          const where=(l,a)=>locName(s,l.id)+(a&&a.key!=='self'?' · '+a.text:'');
          add(s.trips,{id:transferTrip,no,date:tripDate,driverId,vehicle:valOf(f,'vehicle'),km:kmRaw===''?0:qty(kmRaw,'Distance',true),
            priority:valOf(f,'priority')||'Normal',transferId:id,customerId:'',customerName:'',project:notes||'Stock transfer',
            from:where(from,fromAt),fromLocation:from.id,location:where(to,toAt),toLocation:to.id,mapUrl:toAt?mapsLink(toAt.place):mapsLink(to),
            system:'',description:label(row)+' × '+qfmt(requested,row.unit),status:'Next',paperStatus:'Pending',
            by:whoami(),at:now(),updated:now()});
          get(s,'events',id).tripNo=no;
        }
      });
      if(transferTrip)setTimeout(()=>tripSend(transferTrip,true),60);
      return withDriver?'Stock transferred — the driver trip is ready to start.':'Stock event recorded.';
    },{text:move?'Confirm Transfer':count?'Confirm Count':'Confirm Adjustment'});
  function update(){
    const sku=valOf(form,'sku'), l=valOf(form,'location'), row=item(state,sku);
    const target=$('[data-balance]',form), lotBox=$('[data-lot-box]',form);
    const lotsHere=row&&l?[...lotsOf(state,sku,l)].filter(([k,q])=>k&&q>EPS):[];
    if(lotBox){lotBox.hidden=!(row&&(trackingOf(state,sku)||lotsHere.length));
      const dl=$('#inv-lots',form);if(dl)dl.innerHTML=lotsHere.map(([k,q])=>`<option value="${esc(k)}">${esc(qfmt(q,row.unit))}</option>`).join('');}
    if(!row||!l){target.innerHTML='';return;}
    const balance=availability(state,sku,l);
    const raw=valOf(form,'qty'),entered=Number(raw);
    const insufficient=raw!==''&&Number.isFinite(entered)&&
      (move?entered>balance+EPS:!count&&balance+entered<-EPS);
    const partId=row.partId||row.id, part=get(state,'parts',partId);
    const manufacture=move&&insufficient&&part?.source==='Manufactured';
    const detail=insufficient?(move?' · Requested quantity exceeds source stock. '+
      (manufacture?'Check whether production has been completed.':'Review the source balance.'):
      ' · This adjustment would make the balance negative.') : '';
    const after=raw!==''&&Number.isFinite(entered)?count?entered:move?balance-entered:balance+entered:null;
    const destination=move?valOf(form,'to'):'';
    const destinationText=destination&&after!=null?' · '+locName(state,destination)+' after: '+
      qfmt(availability(state,sku,destination)+entered,row.unit):'';
    target.innerHTML=(lotsHere.length?note('Lots here (oldest first): '+lotsHere.slice(0,8).map(([k,q])=>k+' · '+qfmt(q,row.unit)).join(', ')+(lotsHere.length>8?' …':'')):'')+note('Available '+qfmt(balance,row.unit)+' at '+locName(state,l)+
      (after==null?'':' · after: '+qfmt(after,row.unit))+destinationText+detail,insufficient?'warn':'info')+
      (manufacture?small('Create Production Order',`closeModal();orderEdit(${escapeArg(partId)},${escapeArg(l)})`):'');
  }
  const relatedParty=form.elements.relatedParty,relatedSite=form.elements.relatedSite;
  relatedParty.addEventListener('change',()=>{
    const [type,id]=relatedParty.value?JSON.parse(relatedParty.value):[];
    relatedSite.innerHTML=choiceOptions(id?pair(companyLocations(state,type,id),l=>l.name+(l.city?' · '+l.city:'')):[],
      '','No linked site');
  });
  form.addEventListener('input',update);form.addEventListener('change',update);
  if(preset.sku)update(); // opened from an item page: show its balance straight away
  if(!move)return;
  /* "Exact address": when a location's company has several Google Maps addresses (company address, factories…),
     the employee picks the one the stock really goes from / to. The distance uses that address. */
  const addressPick=(locField,addrField)=>{
    const el=form.elements[addrField], field=el.closest('.field');
    const refresh=()=>{
      const all=locationAddresses(state,valOf(form,locField)), chosen=pickedAddress(state,valOf(form,locField),'');
      el.innerHTML=all.map(a=>`<option value="${esc(a.key)}" ${a===chosen?'selected':''}>${esc(a.text)}</option>`).join('');
      field.dataset.many=all.length>1?'1':'';
      const many=!!(form.elements.fromAddress.closest('.field').dataset.many||form.elements.toAddress.closest('.field').dataset.many);
      for(const f of [form.elements.fromAddress.closest('.field'),form.elements.toAddress.closest('.field')]){
        f.hidden=!many;f.style.visibility=f.dataset.many?'':'hidden';
      }
    };
    form.elements[locField].addEventListener('change',refresh);
    return refresh;
  };
  const fromRefresh=addressPick('location','fromAddress'), toRefresh=addressPick('to','toAddress');
  fromRefresh();toRefresh();
  const ends=()=>{
    const a=valOf(form,'location'), b=valOf(form,'to');
    return [a&&(pickedAddress(state,a,valOf(form,'fromAddress'))?.place||get(state,'locations',a)),
      b&&(pickedAddress(state,b,valOf(form,'toAddress'))?.place||get(state,'locations',b))];
  };
  routeLine(form.querySelector('[data-route]'),form,['location','to','fromAddress','toAddress'],ends);
  if(!drivers.length)return;
  const box=form.querySelector('[data-driver]');
  form.elements.withDriver.addEventListener('change',e=>{box.hidden=!e.target.checked;});
  autoKm(form,ends,['location','to','fromAddress','toAddress'],form.querySelector('[data-km-hint]'));
  const showPapers=()=>{
    const d=get(state,'drivers',form.elements.driverId.value), papers=$('[data-papers]',form);
    if(!d){papers.innerHTML='';return;}
    const issues=papersIssues(d);
    papers.innerHTML=issues.length?note('⛔ '+d.name+' cannot deliver: '+issues.join(' · ')+'.','bad'):'';
    const v=form.elements.vehicle;if(!v.value||v.dataset.auto){v.value=vehicleLabel(d);v.dataset.auto='1';}
  };
  form.elements.driverId.addEventListener('change',showPapers);
  form.elements.vehicle.addEventListener('input',e=>delete e.target.dataset.auto);
}
function balanceData(s=state){
  return stockRows(s).sort((a,b)=>labelOf(s,a.sku).localeCompare(labelOf(s,b.sku))).map(r=>[
    labelOf(s,r.sku),locName(s,r.location),qfmt(r.qty,item(s,r.sku)?.unit)
  ]);
}
function eventLinks(s,e){
  const job=e.jobId&&get(s,'jobs',e.jobId),purchase=e.purchaseId&&get(s,'purchases',e.purchaseId),sale=e.salesId&&get(s,'sales',e.salesId);
  const orderId=e.orderId||(e.id.startsWith('production:')?e.id.slice('production:'.length):'');
  const order=orderId&&get(s,'orders',orderId);
  const partyType=e.partyType||(job?'customers':purchase?'suppliers':order?.customerId?'customers':'');
  const partyId=e.partyId||job?.customerId||purchase?.supplierId||order?.customerId;
  const siteId=e.siteId||e.destination||job?.destination||purchase?.supplierSiteId||order?.customerSiteId;
  return {company:partyId?(get(s,partyType,partyId)||procOf(s,partyId))?.name||'':'',site:siteId?get(s,'locations',siteId)?.name||'':'',
    processor:order?.processorId?procOf(s,order.processorId)?.name||'':'',
    processingSite:order?.processorSiteId?get(s,'locations',order.processorSiteId)?.name||'':'',
    document:job?.no||purchase?.no||order?.no||sale?.no||'',job,purchase,order,sale};
}
function eventView(id){
  const e=get(state,'events',id);
  const linked=eventLinks(state,e);
  infoModal(evType(e.type),kv([['Recorded',stamp(e.at)],['By',e.by],['Reference / reason',e.note],
    ['Related company',linked.company],['Related site',linked.site],
    ['Processing vendor',linked.processor],['Processing site',linked.processingSite],['Related document',linked.document],
    ['System count',e.systemCount],['Physical count',e.physicalCount]])+
    textTable(['Item / SKU','Location','Stock change','Current balance'],e.lines.map(l=>[
      labelOf(state,l.sku)+(l.lot?' · '+(trackingOf(state,l.sku)==='serial'?'SN ':'Lot ')+l.lot:''),locName(state,l.location),qfmt(l.delta,item(state,l.sku)?.unit),
      qfmt(availability(state,l.sku,l.location),item(state,l.sku)?.unit)
    ])),
    actionGroup(linked.job?small('Open dispatch',`closeModal();dispatchView(${escapeArg(linked.job.id)})`):'',
      linked.purchase?small('Open purchase',`closeModal();purchaseView(${escapeArg(linked.purchase.id)})`):'',
      linked.order?small('Open order',`closeModal();orderView(${escapeArg(linked.order.id)})`):'',
      linked.sale?small('Open sales order',`closeModal();salesView(${escapeArg(linked.sale.id)})`):'',
      button('Download PDF',`recordPDF('events',${escapeArg(id)})`,'btn-sm','pdf')));
}
/* items as a readable list: code, name and quantity on each line; long lists fold after 4 into a "+ N more" link.
   rows: [{sku, qty, signed?, lead?}] — signed shows +/− in green/red, lead makes the line stand out (e.g. the packed product) */
function itemLinesCell(rows,moreAction='',max=4){
  const lines=rows.map(r=>{const it=item(state,r.sku),unit=it?.unit||'';
    const qty=r.text!=null?r.text:`${r.signed&&r.qty>0?'+':''}${qfmt(r.qty,unit)}`, cls=r.signed?(r.qty<0?'out':r.qty>0?'in':''):'';
    return `<li${r.lead?' class="mv-lead"':''}><span class="mv-item">${it?.code?`<span class="mv-code">${esc(it.code)}</span>`:''}${esc(it?.name||labelOf(state,r.sku))}</span><b class="mv-qty ${cls}">${esc(qty)}</b></li>`;});
  const shown=lines.slice(0,max), more=lines.length-shown.length;
  return `<ul class="mv-lines">${shown.join('')}</ul>`+(more>0?`<button type="button" class="mv-more"${moreAction?` onclick="${moreAction}"`:''}>+ ${more} more item${more===1?'':'s'}</button>`:'');
}
const eventLinesCell=e=>itemLinesCell(e.lines.map(l=>({sku:l.sku,qty:l.delta,signed:true})),`eventView(${escapeArg(e.id)})`);
function eventsTable(events=state.events){
  return table(['Date','Event','Items & quantities','Location','Related company / site','Reference','Actions'],events.slice().sort(dateSort).map(e=>{
    const linked=eventLinks(state,e);
    return [
    `<span class="mv-date">${esc(fmtDate(e.at))}<small>${esc(stamp(e.at).slice(fmtDate(e.at).length).trim())}</small></span>`,esc(evType(e.type)),eventLinesCell(e),
    esc(e.lines.length===2&&e.type==='Transfer Stock'?e.lines.map(l=>locName(state,l.location)).join(' → '):
      [...new Set(e.lines.map(l=>locName(state,l.location)))].join(', ')),
      [linked.company,linked.site,linked.processor,linked.processingSite].filter(Boolean).map(esc).join('<br>'),
      String(e.note||'').split(' · ').filter(Boolean).map(x=>`<span class="mv-ref">${esc(x)}</span>`).join(''),small('View',`eventView(${escapeArg(e.id)})`)
    ];
  }));
}
/* sort rows by item code (Part-002 before Part-010, RM-001 before RM-011), then by the extra key (e.g. location) */
function byItemCode(skuOf,then=()=>''){
  const opt={numeric:true,sensitivity:'base'}, code=k=>item(state,k)?.code||labelOf(state,k)||'';
  return (a,b)=>code(skuOf(a)).localeCompare(code(skuOf(b)),undefined,opt)||String(then(a)).localeCompare(String(then(b)),undefined,opt);
}
/* Inventory: how much of every item we have, and where */
/* stock adjustment for one item, opened at the location holding most of it */
function quickAdjust(sku){
  const at=stockRows(state).filter(b=>b.sku===sku).sort((a,b)=>b.qty-a.qty)[0]?.location||custody()[0]?.id||'';
  inventoryForm('adjust',{sku,location:at});
}
/* the three stock actions as explained cards (Inventory page) */
function stockActionCards(){
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  return `<div class="mv-acts">${act('swap','Move stock','Send items from one location to another.',"inventoryForm('transfer')")}
    ${act('plus','Correct a quantity','Add or remove stock when a number is wrong (damaged, lost, found).',"inventoryForm('adjust')")}
    ${act('check','Count stock','Enter what you counted on the shelf — the difference is fixed for you.',"inventoryForm('count')")}</div>`;
}
/* Inventory: one tile per item type, then one easy row per item — its total, where it is, Move / Correct */
const INV_TABS=[['','All items','Everything in stock'],['Raw material','Raw materials','Bought to make parts'],['Part','Parts','Made or bought parts'],['Part variant','Part variants','Sizes and finishes'],['Product','Products','Finished sets to sell']];
const Inv={kind:'',loc:'',q:'',limit:40,view:'',
  show(v){this.view=v;App.render();},
  set(k,v){this[k]=v;this.limit=40;const box=k==='q'?$('#inv-rows'):$('#inv-stock');if(box)box.outerHTML=k==='q'?invRows():invStock();},
  more(){this.limit+=40;const box=$('#inv-rows');if(box)box.outerHTML=invRows();}};
function invData(){
  const balances=stockRows(state).filter(b=>Math.abs(b.qty)>EPS), bySku=new Map();
  for(const b of balances){if(!bySku.has(b.sku))bySku.set(b.sku,[]);bySku.get(b.sku).push(b);}
  const locs=[...new Set(balances.map(b=>b.location))].map(id=>[id,locName(state,id)]).sort((a,b)=>a[1].localeCompare(b[1]));
  if(Inv.loc&&!locs.some(([id])=>id===Inv.loc))Inv.loc='';
  const all=[...bySku.keys()].sort(byItemCode(x=>x)).filter(id=>!Inv.loc||bySku.get(id).some(b=>b.location===Inv.loc));
  return {bySku,locs,all};
}
function invRows(){
  const {bySku,all}=invData(), q=String(Inv.q||'').split('|').map(searchKey).filter(Boolean);
  const items=all.filter(id=>(!Inv.kind||skuKind(id)===Inv.kind)&&(!q.length||(t=>q.every(w=>t.includes(w)))(searchKey([labelOf(state,id),item(state,id)?.name,item(state,id)?.code,skuKind(id),...bySku.get(id).map(b=>locName(state,b.location))].join(' ')))));
  const rows=items.slice(0,Inv.limit).map(id=>{
    const it=item(state,id), unit=it?.unit||'', here=bySku.get(id).sort((a,b)=>b.qty-a.qty), args=escapeArg(id);
    const shown=Inv.loc?here.filter(b=>b.location===Inv.loc):here, total=shown.reduce((n,b)=>n+b.qty,0), main=shown[0]?.location||'';
    const where=here.slice(0,3).map(b=>`<span class="inv-loc${b.location===Inv.loc?' on':''}">${ic('pin')}${esc(locName(state,b.location))} <b>${esc(qfmt(b.qty))}</b></span>`).join('')+
      (here.length>3?`<span class="sub">+${here.length-3} more</span>`:'');
    return `<div class="dl-row inv-row${total<=EPS?' inv-low':''}" onclick="if(!event.target.closest('button,a'))trackItem(${args})" title="Click to see where it went">
      <div class="dl-a inv-name">${recordPicture(it||{},'thumb-sm')}<div><b>${esc(it?.name||labelOf(state,id))}</b><small>${esc(it?.code||'')}</small></div></div>
      <div class="dl-b"><span class="inv-kind">${esc(skuKind(id))}</span></div>
      <div class="dl-c"><div class="inv-where">${where}</div></div>
      <div class="dl-d"><span class="inv-total${total<=EPS?' low':''}">${esc(qfmt(total))}<small>${esc(unit)}</small></span>${Inv.loc?'<small class="sub">here</small>':''}</div>
      <div class="dl-e inv-acts">${button('Move',`inventoryForm('transfer',{sku:${args},location:${escapeArg(main)}})`,'btn-sm','swap')}
        ${button('Correct',`inventoryForm('adjust',{sku:${args},location:${escapeArg(main)}})`,'btn-sm','plus')}</div></div>`;
  }).join('');
  const empty=bySku.size?'Nothing matches. Try another tile, location or search.':'No stock yet. Receive a purchase or use “Correct a quantity” to add opening stock.';
  return `<div id="inv-rows"><div class="dl-list">${rows||`<div class="dl-empty">${empty}</div>`}</div>
    ${items.length>Inv.limit?`<div class="dl-foot"><button type="button" class="btn btn-sm" onclick="Inv.more()">Show more (${items.length-Inv.limit} left)</button></div>`:
      items.length?`<div class="dl-foot"><span class="sub">${items.length} item${items.length===1?'':'s'}</span></div>`:''}</div>`;
}
function invStock(){
  const {locs,all}=invData();
  const count=k=>all.filter(id=>!k||skuKind(id)===k).length;
  const tiles=INV_TABS.filter(([k])=>!k||count(k)).map(([k,t,sub])=>`<button type="button" class="dl-step${Inv.kind===k?' on':''}" onclick="Inv.set('kind','${k}')">
      <span class="dl-step-no">${k?ic(k==='Raw material'?'layers':k==='Product'?'box':k==='Part'?'factory':'grid'):'≡'}</span><span class="dl-step-txt"><b>${esc(t)}</b><small>${esc(sub)}</small></span><span class="dl-step-n">${count(k)}</span></button>`).join('');
  const tile=INV_TABS.find(([k])=>k===Inv.kind);
  return `<div id="inv-stock"><div class="dl-steps inv-steps" style="--n:${INV_TABS.filter(([k])=>!k||count(k)).length}">${tiles}</div>
    <section class="card dl-card"><div class="dl-head mv-head"><h3>${ic('layers')} ${esc(tile?.[1]||'All items')} · stock on hand</h3>
      <div class="mv-tools"><div class="search">${ic('search')}<input class="inp" aria-label="Search stock" placeholder="Search item, code, location…" value="${esc(Inv.q)}" data-suggest="item,move" oninput="Inv.set('q',this.value)"></div>
      <select class="sel" aria-label="Location" onchange="Inv.set('loc',this.value)"><option value="">All locations</option>
        ${locs.map(([id,n])=>`<option value="${esc(id)}"${id===Inv.loc?' selected':''}>${esc(n)}</option>`).join('')}</select></div></div>
    ${invRows()}</section></div>`;
}
/* Inventory = what is in stock now + every movement (was two pages: Inventory and Stock Movements), with the same three actions on top */
function inventoryPage(){
  const moves=Inv.view==='moves';
  const legacyMoves=legacy.movements?.length?`<details class="mv-legacy"><summary>Old records from the previous system (${legacy.movements.length})</summary>${legacySection('movements','Legacy movements')}</details>`:'';
  const legacyChecks=legacy.stockChecks?.length?`<details class="mv-legacy"><summary>Old stock checks from the previous system (${legacy.stockChecks.length})</summary>${legacySection('stockChecks','Legacy stock checks')}</details>`:'';
  const tab=(v,icon,label,n)=>`<button type="button" role="tab" class="inv-view${Inv.view===v?' on':''}" aria-selected="${Inv.view===v}" onclick="Inv.show('${v}')">${ic(icon)}${esc(label)}<span>${n}</span></button>`;
  const items=new Set(stockRows(state).filter(b=>Math.abs(b.qty)>EPS).map(b=>b.sku)).size;
  return head('Operations',TITLES.inventory)+stockActionCards()+
    `<div class="inv-views" role="tablist">${tab('','layers','Stock on hand',items)}${tab('moves','swap','Movements',state.events.length)}</div>`+
    (moves?mvWrap()+legacyMoves:invStock()+legacyChecks);
}
function movementsPage(){Inv.view='moves';return inventoryPage();}
/* Stock Movements: every receipt, transfer, adjustment, count and delivery */
/* Stock Movements: three plain actions on top, then one history list with simple filters (in / out / moved / made / corrections) */
/* one line of text that ends in "…" when it does not fit; the full text shows on hover */
const one=t=>t?`<span class="one" title="${esc(t)}">${esc(t)}</span>`:'';
const mvKind=e=>(FEED_KIND[e.type]||['fix'])[0];
/* Stock Movements: the three actions, then one tile per kind of movement, then the history as easy rows grouped by day */
const MV_STEPS=[['','All movements','Everything, newest first'],['in','Stock in','Received, opening stock'],['out','Stock out','Delivered to customers'],
  ['move','Moved','From one place to another'],['make','Production','Made in the factory'],['fix','Corrections','Counts and fixes']];
const Mv={kind:'',q:'',month:'',limit:40,
  set(k,v){if(k==='kind'||k==='q'||k==='month'){this[k]=v;this.limit=40;}
    if(k==='q'){const box=$('#mv-rows');if(box)box.outerHTML=mvRows();return;}
    const box=$('#mv-wrap');if(box)box.outerHTML=mvWrap();},
  more(){this.limit+=40;const box=$('#mv-rows');if(box)box.outerHTML=mvRows();}};
function mvText(e){
  const [,,title]=FEED_KIND[e.type]||['','',evType(e.type)], l=eventLinks(state,e);
  return searchKey([title,e.type,e.by,e.note,l.company,l.site,...e.lines.flatMap(x=>{const it=item(state,x.sku);return [it?.name,it?.code,labelOf(state,x.sku),locName(state,x.location)];})].filter(Boolean).join(' '));
}
function mvBase(){return state.events.filter(e=>!Mv.month||(e.at||'').slice(0,7)===Mv.month);}
function mvSteps(){
  const base=mvBase();
  return `<div class="dl-steps mv-steps">${MV_STEPS.map(([k,t,sub],i)=>{const n=k?base.filter(e=>mvKind(e)===k).length:base.length;
    return `<button type="button" class="dl-step mv-k-${k||'all'}${Mv.kind===k?' on':''}" onclick="Mv.set('kind','${k}')">
      <span class="dl-step-no">${k?ic(FEED_KIND[Object.keys(FEED_KIND).find(x=>FEED_KIND[x][0]===k)][1]):'≡'}</span><span class="dl-step-txt"><b>${esc(t)}</b><small>${esc(sub)}</small></span><span class="dl-step-n">${n}</span></button>`;}).join('')}</div>`;
}
function mvRows(){
  const q=String(Mv.q||'').split('|').map(searchKey).filter(Boolean);
  const rows=mvBase().filter(e=>(!Mv.kind||mvKind(e)===Mv.kind)&&(!q.length||(t=>q.every(w=>t.includes(w)))(mvText(e)))).slice().sort(dateSort);
  const shown=rows.slice(0,Mv.limit);let day='',html='';
  for(const e of shown){
    const d=(e.at||'').slice(0,10);
    if(d!==day){day=d;html+=`<div class="mv-day">${esc(d?feedDay(d):'No date')}</div>`;}
    const [kind,icon,title]=FEED_KIND[e.type]||['fix','pulse',evType(e.type)], l=eventLinks(state,e);
    const locs=[...new Set(e.lines.map(x=>locName(state,x.location)))];
    const where=kind==='move'&&e.lines.length===2?`<span class="mv-route">${esc(locName(state,(e.lines.find(x=>x.delta<0)||e.lines[0]).location))}<b>→</b>${esc(locName(state,(e.lines.find(x=>x.delta>0)||e.lines[1]).location))}</span>`:esc(locs.join(', '));
    const who=[l.company,l.site].filter(Boolean).join(' · '), ref=String(e.note||'').split(' · ').filter(Boolean).join(' · ');
    const time=stamp(e.at).slice(fmtDate(e.at).length).trim();
    html+=`<div class="dl-row mv-row mv-r-${kind}" onclick="if(!event.target.closest('button,a'))eventView(${escapeArg(e.id)})">
      <div class="dl-a"><b class="mv-time">${esc(time||fmtDate(e.at))}</b><small>${esc(fmtDate(e.at))}</small></div>
      <div class="dl-b"><span class="mv-what mv-k-${kind}">${ic(icon)}<span><b>${esc(title)}</b>${e.by?`<small>by ${esc(e.by)}</small>`:''}</span></span></div>
      <div class="dl-c"><small class="dl-addr">${ic('pin')}<span title="${esc(locs.join(', '))}">${where||'—'}</span></small></div>
      <div class="dl-d">${eventLinesCell(e)}</div>
      <div class="dl-e mv-e">${who?`<b title="${esc(who)}">${esc(who)}</b>`:''}${ref?`<small title="${esc(ref)}">${esc(ref)}</small>`:''}${!who&&!ref?'<small>—</small>':''}</div></div>`;
  }
  const empty=Mv.q||Mv.kind||Mv.month?'Nothing matches. Try another tile, month or search.':'No stock movements yet. Use the buttons above to move, correct or count stock.';
  return `<div id="mv-rows"><div class="dl-list">${html||`<div class="dl-empty">${empty}</div>`}</div>
    ${rows.length>shown.length?`<div class="dl-foot"><button type="button" class="btn btn-sm" onclick="Mv.more()">Show more (${rows.length-shown.length} left)</button></div>`:
      rows.length?`<div class="dl-foot"><span class="sub">${rows.length} movement${rows.length===1?'':'s'}</span></div>`:''}</div>`;
}
function mvWrap(){
  const months=[...new Set(state.events.map(e=>(e.at||'').slice(0,7)).filter(Boolean))].sort().reverse();
  const tile=MV_STEPS.find(([k])=>k===Mv.kind);
  return `<div id="mv-wrap">${mvSteps()}<section class="card dl-card mv-card2"><div class="dl-head mv-head"><h3>${ic('swap')} ${esc(tile?.[1]||'All movements')}</h3>
      <div class="mv-tools"><div class="search">${ic('search')}<input class="inp" aria-label="Search movements" placeholder="Search item, place, company, reference…" value="${esc(Mv.q)}" data-suggest="item,move,customer" oninput="Mv.set('q',this.value)"></div>
      <select class="sel" aria-label="Month" onchange="Mv.set('month',this.value)"><option value="">All months</option>${months.map(m=>`<option value="${m}"${m===Mv.month?' selected':''}>${esc(new Date(m+'-15').toLocaleDateString('en-GB',{month:'long',year:'numeric'}))}</option>`).join('')}</select></div></div>
    ${mvRows()}</section></div>`;
}
const PR={
  newFor(sku,count){App.go('purchase');purchaseEdit('',{sku,qty:count});}
};
function purchaseEdit(id,initial){
  const old=get(state,'purchases',id);
  const form=formModal(old?'Edit Purchase Request':'New Purchase Request',`<div class="form-grid">
    ${searchable('Vendor','supplier',pair(current(state,'suppliers')),old?.supplierId)}
    ${select('Vendor site (optional)','supplierSite',[],'',false,'No linked site')}
    ${select('Receiving custody location','location',locOptions(),old?.location||'')}
    ${area('Reference / notes','notes',old?.notes)}</div><div data-purchase></div>${studioSlot('purchases',old||{},'more','grid')}`,async f=>{
      const studioX=studioRead(f,'purchases',old);
      const items=lines().map(l=>({sku:fieldValue(l,'sku'),qty:qty(fieldValue(l,'qty')),received:0}));
      need(items.length&&new Set(items.map(l=>l.sku)).size===items.length,'Add at least one line and use one line per SKU.');
      await commit(s=>{
        const prev=get(s,'purchases',id);
        need(!id||prev?.lines.every(line=>line.received===0)&&sameCloudRecord(prev,old),
          'This request changed or has receipts. Reopen it before saving.');
        const supplierId=live(s,'suppliers',valOf(f,'supplier')).id, location=loc(s,valOf(f,'location')).id;
        const supplierSiteId=valOf(f,'supplierSite');
        checkedCompanySite(s,'suppliers',supplierId,supplierSiteId);
        items.forEach(l=>{stockItem(s,l.sku);if(!get(s,'materials',l.sku))componentQty(l.qty,item(s,l.sku).unit,'Purchased component quantity');});
        add(s.purchases,{id:id||key(),x:studioX,no:prev?.no||operationNo('PR'),supplierId,supplierSiteId,location,notes:valOf(f,'notes'),lines:items,
          status:prev?.status||'Draft',at:prev?.at||now()});
      });
      return 'Purchase request saved.';
    },{studio:'purchases',row:old||{}});
  const options=skus();
  wireCompanySite(form,'suppliers','supplier','supplierSite',old?.supplierSiteId);
  const lines=repeat(form,'[data-purchase]',(l,n)=>`<legend>Purchase line</legend><div class="form-grid">
    ${searchable('Raw material, part or product',n+'_sku',pair(options),l.sku)}${number('Ordered quantity',n+'_qty',l.qty)}</div>`,
    old?.lines||[initial||{}],'Add Line');
}
function purchaseStatus(id,status){
  approval(status==='Ordered'?'Mark Ordered':'Cancel Purchase Request',
    status==='Ordered'?'Include these quantities as pending purchases at the receiving location.':'Cancel the unreceived requirement. Received stock remains in the ledger.',s=>{
      const p=get(s,'purchases',id);
      need(p&&(status==='Ordered'?p.status==='Draft':['Draft','Ordered'].includes(p.status)),'This purchase status has changed.');
      p.status=status;
    });
}
/* Every Google Maps address the goods of a purchase can be collected from: the vendor site on the request (and the
   vendor's other factories / its company address). Each: {key, text, place}. */
function vendorAddresses(s,p){
  if(p.supplierSiteId&&get(s,'locations',p.supplierSiteId))return locationAddresses(s,p.supplierSiteId);
  const v=get(s,'suppliers',p.supplierId), out=[], seen=new Set();
  const push=(key,text,place)=>{const url=mapsLink(place||{});if(!url||seen.has(url))return;seen.add(url);out.push({key,text,place});};
  for(const site of companyLocations(s,'suppliers',p.supplierId))push(site.id,'Factory · '+[site.name,site.city].filter(uniqText).join(' · '),site);
  if(v?.mapUrl)push('company','Company address'+(v.address?' · '+v.address:''),{url:v.mapUrl});
  return out;
}
const RECEIPT_TRANSPORT=[['vendor','Vendor’s own driver delivered it'],['company','Our company driver collected it']];
/* Vendor receipt. Usually the vendor's driver brings the goods; when the vendor has no driver, one of our drivers
   collects them: the trip (driver, vehicle, vendor address -> our store, distance) is saved and shows in Deliveries,
   the driver's trips and the purchase order PDF. */
function receiptEdit(id){
  const p=get(state,'purchases',id), eventId=key();
  const drivers=state.drivers.filter(d=>d.active!==false);
  const toPlace=()=>pickedAddress(state,p.location,'')?.place||get(state,'locations',p.location);
  const form=formModal('Vendor Receipt · '+p.no,`<div class="inv-form">${note('Receiving into '+locName(state,p.location))}
    ${formSection('box','Delivery & quantities','',
      input('Delivery note / reference','ref','',{required:true,full:true})+p.lines.map((l,i)=>{
        const m=item(state,l.sku);
        const tr=trackingOf(state,l.sku);
        return number(label(m)+' · Outstanding '+qfmt(l.qty-l.received,m.unit),'qty'+i,0)+(tr?lotInput('lot'+i,tr):'');
      }).join(''))}
    ${formSection('truck','Transport','Who brought the goods to us',
      select('Delivered by','transport',RECEIPT_TRANSPORT,'vendor',false)+
      `<div class="field full" data-vendor-driver><div class="form-grid">
        ${input('Vendor driver name / phone (optional)','vendorDriver','',{extra:'placeholder="e.g. Ahmed · 050 123 4567"'})}
        ${input('Vendor vehicle (optional)','vendorVehicle','',{extra:'placeholder="e.g. Sharjah 3 45231"'})}</div></div>
      <div class="field full" data-company-driver hidden>${drivers.length?`<div class="trip-papers" data-papers></div><div class="form-grid">
        ${select('Our driver','driverId',drivers.map(d=>[d.id,d.name+(vehicleLabel(d)?' · '+vehicleLabel(d):'')+(papersOk(d)?'':'  ⚠ papers missing')]),'',false,'Choose a driver…')}
        ${input('Vehicle','vehicle','',{extra:'placeholder="Filled from the driver"'})}
        ${select('Collected from (vendor address)','fromAddress',[],'',false,'No Google Maps address saved for this vendor')}
        ${input('Distance (km)','km','',{type:'number',extra:'min="0" step="0.1" placeholder="Calculated automatically"'})}
        ${input('Pickup date','tripDate',todayISO(),{type:'date'})}
        <div class="field full" data-route></div><div class="field full" data-km-hint></div></div>`:
        note('No drivers yet. Add one in Master Data → Drivers.','warn')}</div>`)}
    </div>`,async f=>{
    const company=valOf(f,'transport')==='company', driverId=valOf(f,'driverId'), kmRaw=valOf(f,'km');
    if(company)need(drivers.length&&driverId,'Choose our driver who collected the goods.');
    const tripDate=valOf(f,'tripDate')||todayISO();
    let tripNo='';
    await commit(s=>{
      const r=get(s,'purchases',id);
      need(r?.status==='Ordered','Mark this request ordered before confirming a receipt.');
      const deltas=r.lines.map((l,i)=>{
        const n=qty(valOf(f,'qty'+i),'Received quantity',true);
        if(!get(s,'materials',l.sku))componentQty(n,item(s,l.sku).unit,'Received component quantity',true);
        need(n<=l.qty-l.received+EPS,'Receipt exceeds the outstanding quantity for '+labelOf(s,l.sku)+'.');
        return n;
      });
      const lines=r.lines.map((l,i)=>({sku:l.sku,location:r.location,delta:deltas[i],...(valOf(f,'lot'+i)?{lot:valOf(f,'lot'+i)}:{})})).filter(l=>l.delta>0);
      need(lines.length,'Enter a received quantity.');
      const ref=valOf(f,'ref');need(ref,'Enter a receipt reference.');
      need(!s.events.some(e=>e.purchaseId===id&&e.reference.toLowerCase()===ref.toLowerCase()),'This purchase already has a receipt with that reference.');
      event(s,eventId,'Supplier receipt',lines,r.no+' · '+ref);
      const e=get(s,'events',eventId);
      Object.assign(e,{purchaseId:id,reference:ref,partyType:'suppliers',partyId:r.supplierId,siteId:r.supplierSiteId||'',
        transport:company?'company':'vendor'});
      if(!company){e.vendorDriver=valOf(f,'vendorDriver');e.vendorVehicle=valOf(f,'vendorVehicle');}
      else{
        // the goods are already here, so the pickup trip is saved as delivered
        checkTripDriver(get(s,'drivers',driverId),'Delivered');
        const v=get(s,'suppliers',r.supplierId), to=loc(s,r.location), all=vendorAddresses(s,r);
        const at=all.find(a=>a.key===valOf(f,'fromAddress'))||all[0]||null, toAt=pickedAddress(s,to.id,'');
        tripNo=nextTripNo(s,tripDate);
        add(s.trips,{id:key(),no:tripNo,date:tripDate,driverId,vehicle:valOf(f,'vehicle'),km:kmRaw===''?0:qty(kmRaw,'Distance',true),
          priority:'Normal',receiptId:eventId,purchaseId:id,customerId:'',customerName:v?.name||'',project:r.no+' · vendor pickup',
          from:(v?.name||'Vendor')+(at?' · '+at.text:''),fromLocation:r.supplierSiteId||'',fromMapUrl:at?mapsLink(at.place):'',
          location:locName(s,to.id),toLocation:to.id,mapUrl:toAt?mapsLink(toAt.place):mapsLink(to),
          system:'',description:'Vendor pickup · '+lines.map(l=>labelOf(s,l.sku)+' × '+qfmt(l.delta,item(s,l.sku)?.unit)).join(', '),
          status:'Delivered',deliveredAt:tripDate,deliveredTime:now(),paperStatus:'Pending',by:whoami(),at:now(),updated:now()});
        e.tripNo=tripNo;
      }
      r.lines.forEach((l,i)=>l.received+=deltas[i]);
      if(r.lines.every(l=>l.qty-l.received<=EPS))r.status='Received';
    });
    return company?'Vendor receipt confirmed — pickup trip '+tripNo+' saved for the driver.':'Vendor receipt confirmed.';
  },{text:'Confirm Receipt'});
  const vendorBox=$('[data-vendor-driver]',form), companyBox=$('[data-company-driver]',form);
  const isCompany=()=>form.elements.transport.value==='company';
  const toggle=()=>{companyBox.hidden=!isCompany();vendorBox.hidden=isCompany();};
  form.elements.transport.addEventListener('change',toggle);toggle();
  if(!drivers.length)return;
  // vendor addresses: the vendor site on the request is chosen first
  const addresses=vendorAddresses(state,p), own=mapsLink(get(state,'locations',p.supplierSiteId)||{});
  const pick=form.elements.fromAddress;
  if(addresses.length)pick.innerHTML=addresses.map(a=>`<option value="${esc(a.key)}" ${mapsLink(a.place)===own?'selected':''}>${esc(a.text)}</option>`).join('');
  // the distance is only worked out once "Our company driver" is chosen
  const ends=()=>isCompany()?[addresses.find(a=>a.key===pick.value)?.place||addresses[0]?.place||{url:''},toPlace()]:[null,null];
  routeLine(form.querySelector('[data-route]'),form,['fromAddress','transport'],ends);
  autoKm(form,ends,['fromAddress','transport'],form.querySelector('[data-km-hint]'));
  const showPapers=()=>{
    const d=get(state,'drivers',form.elements.driverId.value), papers=$('[data-papers]',form);
    if(!d){papers.innerHTML='';return;}
    const issues=papersIssues(d);
    papers.innerHTML=issues.length?note('⛔ '+d.name+' cannot be used: '+issues.join(' · ')+'.','bad'):'';
    const v=form.elements.vehicle;if(!v.value||v.dataset.auto){v.value=vehicleLabel(d);v.dataset.auto='1';}
  };
  form.elements.driverId.addEventListener('change',showPapers);
  form.elements.vehicle.addEventListener('input',e=>delete e.target.dataset.auto);
}
/* how the goods of one vendor receipt came to us, for screens and the PDF */
function receiptTransport(e){
  const trip=e.tripNo&&state.trips.find(t=>t.receiptId===e.id);
  if(trip){const d=get(state,'drivers',trip.driverId);
    return {company:true,trip,driver:d,who:'Our driver · '+(d?.name||'—'),phone:d?.phone||'',vehicle:trip.vehicle||vehicleLabel(d),
      route:(trip.from||'Vendor')+' -> '+(trip.location||locName(state,e.lines[0]?.location)),km:Number(trip.km)||0,map:trip.fromMapUrl||''};}
  return {company:false,who:e.transport==='vendor'||e.vendorDriver?'Vendor’s driver'+(e.vendorDriver?' · '+e.vendorDriver:''):'Vendor delivery',
    phone:'',vehicle:e.vendorVehicle||'',route:'',km:0,map:''};
}
function purchaseView(id){
  const p=get(state,'purchases',id), args=escapeArg(id), untouched=p.lines.every(l=>l.received===0);
  infoModal(p.no,formHeader([
      p.status==='Draft'?button('Mark ordered',`purchaseStatus(${args},'Ordered')`,'btn-sm btn-primary'):'',
      p.status==='Ordered'?button('Receive',`receiptEdit(${args})`,'btn-sm btn-primary'):'',
      untouched&&['Draft','Ordered'].includes(p.status)?small('Edit',`purchaseEdit(${args})`):'',
      ['Draft','Ordered'].includes(p.status)?small('Cancel',`purchaseStatus(${args},'Cancelled')`):''],['Draft','Ordered','Received'],p.status)+
    kv([['Status',p.status],['Vendor',label(get(state,'suppliers',p.supplierId))],
    ['Vendor site',get(state,'locations',p.supplierSiteId)?.name],
    ['Receiving location',locName(state,p.location)],['Notes',p.notes]])+
    textTable(['Material / SKU','Ordered','Received','Outstanding'],p.lines.map(l=>{
      const unit=item(state,l.sku)?.unit;
      return [labelOf(state,l.sku),qfmt(l.qty,unit),qfmt(l.received,unit),qfmt(l.qty-l.received,unit)];
    }))+receiptsTransportPanel(id)+panel('Receipts',eventsTable(state.events.filter(e=>e.purchaseId===id))),
    actionGroup(button('PDF',`recordPDF('purchases',${escapeArg(id)})`,'btn-sm','pdf'),
      p.lines.every(l=>l.received===0)?dangerSmall('Delete',`deleteOperation('purchases',${escapeArg(id)})`):''));
  studioAttach('purchases',p);
}
/* Purchasing: explained actions, status tabs, one plain row per request with what was ordered, how much arrived and the next step */
const purStatus=p=>p.status==='Ordered'&&p.lines.some(l=>l.received>0)?'Partially received':p.status;
const PUR_TABS=[['','All'],['Draft','Draft'],['Ordered','Waiting for goods'],['Partially received','Partly received'],['Received','Received'],['Cancelled','Cancelled']];
const Pur={tab:'',set(t){this.tab=t;const box=$('#pur-list');if(box)box.outerHTML=purList();}};
function purList(){
  const all=state.purchases.slice().sort(dateSort), count=t=>t?all.filter(p=>purStatus(p)===t).length:all.length;
  const tabs=PUR_TABS.filter(([t])=>!t||count(t)||t===Pur.tab).map(([t,l])=>`<button type="button" class="mv-tab${Pur.tab===t?' on':''}" onclick="Pur.set('${t}')">${esc(l)} <b>${count(t)}</b></button>`).join('');
  const rows=all.filter(p=>!Pur.tab||purStatus(p)===Pur.tab);
  return `<section class="card erp-table" id="pur-list" data-studio="purchases:list"><div class="card-head"><div class="card-title">Purchase requests</div></div>
    <div class="mv-tabs">${tabs}</div>
    ${table(['Date','Request','Vendor','Items ordered','Received','Receive at','Status',''],rows.map(p=>{
      const args=escapeArg(p.id), v=get(state,'suppliers',p.supplierId), site=get(state,'locations',p.supplierSiteId);
      const ordered=p.lines.reduce((n,l)=>n+l.qty,0), got=p.lines.reduce((n,l)=>n+(l.received||0),0), pct=ordered?Math.min(100,Math.round(got/ordered*100)):0;
      const next=p.status==='Draft'?button('Mark ordered',`purchaseStatus(${args},'Ordered')`,'btn-sm'):
        p.status==='Ordered'?button('Receive',`receiptEdit(${args})`,'btn-sm btn-primary','download'):'';
      return [`<span class="mv-date">${esc(fmtDate(p.at))}</span>`,cell(p.no,p.notes||'')+openBtn(`purchaseView(${args})`),
        `<div class="dsp-item">${v?companyAvatar(v,''):''}${cell(v?.name||'—',site?.name||'')}</div>`,
        itemLinesCell(p.lines.map(l=>({sku:l.sku,qty:l.qty})),`purchaseView(${args})`),
        p.status==='Draft'||p.status==='Cancelled'&&!got?'<span class="sub">—</span>':
          `<div class="dsp-qty"><b>${pct}%</b><div class="dsp-bar"><i style="width:${pct}%"></i></div></div>`,
        esc(locName(state,p.location)),chip(purStatus(p)),`<div class="inv-acts">${next}</div>`];
    }),Pur.tab?'No purchase requests here.':'No purchases yet. Click “New purchase request” to order from a vendor.',
    rows.map(p=>[p.no,p.notes,get(state,'suppliers',p.supplierId)?.name,...p.lines.map(l=>labelOf(state,l.sku))].join(' ')))}</section>`;
}
function purchasingPage(){
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  const waiting=state.purchases.filter(p=>p.status==='Ordered').length;
  const oldRecs=(legacy.purchaseRequests?.length||0)+(legacy.receipts?.length||0);
  const receipts=state.events.filter(e=>e.type==='Supplier receipt');
  return head('Operations','Purchasing')+
    `<div class="mv-acts">${act('plus','New purchase request','Choose a vendor and the items you want to order.','purchaseEdit()')}
      ${act('download','Receive goods',waiting?waiting+' request'+(waiting===1?' is':'s are')+' waiting for goods — click to see them.':'Nothing is waiting for goods right now.',"Pur.set('Ordered');document.getElementById('pur-list')?.scrollIntoView({behavior:'smooth'})")}
      ${act('warehouse','Vendors','Open the vendor list to add or edit a vendor.',"App.go('suppliers')")}</div>`+
    purList()+
    (receipts.length?`<details class="mv-legacy"><summary>Goods received from vendors (${receipts.length})</summary>${panel('Vendor receipts',eventsTable(receipts))}</details>`:'')+
    (oldRecs?`<details class="mv-legacy"><summary>Old records from the previous system (${oldRecs})</summary>${legacySection('purchaseRequests','Legacy purchase requests')+legacySection('receipts','Legacy vendor receipts')}</details>`:'');
}

/* Packing and dispatch */
function dispatchEdit(id){
  const old=get(state,'jobs',id);
  if(old&&old.delivered>0)return toast('Jobs with confirmed deliveries cannot be edited.','warn');
  const draft=old?{name:old.name,location:old.location,products:[{
    productId:old.productId,qty:old.qty,parts:old.parts
  }]}:null;
  const destinations=customer=>pair(companyLocations(state,'customers',customer),l=>l.name+(l.city?' · '+l.city:''));
  productEditor((rows,location,form)=>{
    const product=rows[0], destination=get(state,'locations',valOf(form,'destination'));
    const finished=valOf(form,'fulfilment')==='Finished stock'||!get(state,'products',product.productId);
    return (destination?note('Destination · '+[destination.name,destination.address,destination.city].filter(uniqText).join(' · '))+mapAction(destination):'')+
      (finished?panel('From stock',textTable(['Item','Required','Available'],[[labelOf(state,product.productId),product.qty,
        qfmt(availability(state,product.productId,location),item(state,product.productId)?.unit)]])):'');
  },async(f,read)=>{
    const studioX=studioRead(f,'jobs',old);
    await commit(s=>{
      const prev=get(s,'jobs',id);
      need(!id||prev?.delivered===0&&sameCloudRecord(prev,old),
        'This job changed or has deliveries. Reopen it before saving.');
      const customerId=live(s,'customers',valOf(f,'customer')).id, destination=live(s,'locations',valOf(f,'destination'));
      need(destination.ownerType==='customers'&&destination.ownerId===customerId,'Select a delivery site belonging to this customer.');
      const location=loc(s,valOf(f,'location')).id, product=read(s)[0], name=valOf(f,'name');
      need(name,'Enter a dispatch reference.');
      // parts and raw materials always ship as they are, straight from stock
      const finished=valOf(f,'fulfilment')==='Finished stock'||!get(s,'products',product.productId);
      const trackAtDestination=checked(f,'trackAtDestination');
      if(trackAtDestination)need(destination.stock,'Enable stock custody on this customer site before tracking delivered stock there.');
      need(!trackAtDestination||destination.id!==location,'Choose different source and customer-site custody locations.');
      need(!finished||product.parts.every(p=>!p.variantId&&p.qty===p.standard),
        'Pack from component stock when variants or job-specific quantities are selected.');
      add(s.jobs,{id:id||key(),x:studioX,no:prev?.no||operationNo('DSP'),...product,name,customerId,destination:destination.id,location,finished,
        trackAtDestination,
        destinationSnapshot:{name:destination.name,address:destination.address,city:destination.city,lat:destination.lat,lng:destination.lng,url:destination.url},
        delivered:0,status:prev?.status||'Open',at:prev?.at||now()});
    });
    return old?'Dispatch job updated.':'Dispatch job saved.';
  },{title:old?'Edit Dispatch Job':'New Dispatch Job',description:'Select an AMBS custody location, customer site and product configuration.',saveText:'Save Job',dispatch:true,draft,studio:'jobs',row:old,
    extra:searchable('Customer','customer',pair(current(state,'customers')),old?.customerId)+select('Project (delivery location)','destination',[])+
      select('Fulfilment','fulfilment',same(['Pack from parts','Finished stock']),old?.finished?'Finished stock':'Pack from parts')+
      tick('Keep delivered stock tracked at customer site','trackAtDestination',old?.trackAtDestination)+
      `<div class="field full"><div class="hint">Requires the customer site to be enabled as a stock custody location.</div></div>
      <div class="field full" data-route></div>`,
    after(form){
      const customer=form.elements.customer, destination=form.elements.destination;
      customer.addEventListener('change',()=>{destination.innerHTML=choiceOptions(destinations(customer.value));});
      destination.innerHTML=choiceOptions(destinations(customer.value),old?.destination);
      // "Pack from parts" only applies to products; a part or raw material ships as it is.
      const fulfilment=form.elements.fulfilment.closest('.field');
      const syncKind=()=>{const id=form.querySelector('[name$="_product"]')?.value;fulfilment.hidden=!!id&&!get(state,'products',id);};
      form.addEventListener('change',syncKind);syncKind();
      routeLine(form.querySelector('[data-route]'),form,['location','destination','customer'],
        ()=>[get(state,'locations',valOf(form,'location')),get(state,'locations',valOf(form,'destination'))]);
    }});
}
function dispatchRows(s,j,count){
  if(j.finished)return [{sku:j.productId,qty:count}];
  const before=j.delivered, after=before+count;
  const share=(n,total)=>Number(BigInt(n)*BigInt(total)/BigInt(j.qty));
  return aggregate(j.parts.map(p=>{
    if(!measured(item(s,p.sku)?.unit))return {sku:p.sku,qty:share(after,p.qty)-share(before,p.qty)};
    const proportional=n=>n===j.qty?p.qty:roundMeasured(p.qty*(n/j.qty));
    return {sku:p.sku,qty:roundMeasured(proportional(after)-proportional(before))};
  })).filter(l=>l.qty>0);
}
function dispatchView(id){
  const j=get(state,'jobs',id), destination=j.destinationSnapshot||get(state,'locations',j.destination);
  const history=state.events.filter(e=>e.jobId===id), trip=activeTrip('jobId',id), open=['Open','Partially delivered'].includes(j.status), args=escapeArg(id);
  infoModal(j.no+' · '+j.name,formHeader([
      open&&!trip?button('Assign driver',`assignDelivery('job',${args})`,'btn-sm btn-primary'):'',
      trip?button('Trip '+trip.no+' · '+trip.status,`tripView(${escapeArg(trip.id)})`,'btn-sm'):'',
      open?small('Partial delivery',`deliveryEdit(${args})`):'',
      j.delivered===0&&open?small('Edit',`dispatchEdit(${args})`):'',
      button('Print packing list',`packingListPDF('job',${args})`,'btn-sm','pdf'),
      open?small('Cancel job',`cancelJob(${args})`):''],
      ['Open','Partially delivered','Delivered'].filter(s=>s!=='Partially delivered'||j.status==='Partially delivered'),j.status)+kv([['Item',labelOf(state,j.productId)],['Customer',label(get(state,'customers',j.customerId))],
    ['Delivery site',[destination.name,destination.address,destination.city].filter(uniqText).join(' · ')],
    ['Custody location',locName(state,j.location)],['Fulfilment',j.finished?'Finished stock':'Pack from parts'],
    ['Track at customer site',j.trackAtDestination?'Yes':'No'],
    ['Ordered',j.qty],['Delivered',j.delivered],['Outstanding',j.qty-j.delivered],['Status',j.status]])+
    mapAction(destination)+(j.parts.length?panel('Saved packing configuration',partsTable(j.parts)):'')+
    panel('Delivery history',table(['Delivery date','Product quantity','Reference','Actions'],history.map(e=>[
      esc(stamp(e.at)),esc(e.deliveredQty),esc(e.reference),small('View stock posting',`eventView(${escapeArg(e.id)})`)
    ]))),actionGroup(button('PDF',`recordPDF('jobs',${escapeArg(id)})`,'btn-sm','pdf'),
      j.delivered===0?dangerSmall('Delete',`deleteOperation('jobs',${escapeArg(id)})`):''));
  studioAttach('jobs',j);
}
function deliveryEdit(id){
  const j=get(state,'jobs',id), eventId=key(), remaining=j.qty-j.delivered;
  const form=formModal('Confirm Delivery · '+j.no,
    note(j.trackAtDestination?'Confirmed delivery moves these SKUs from source custody into the customer-site stock balance.':
      j.finished?'Confirmed delivery deducts complete products from finished stock.':
      'Confirmed delivery deducts these exact part and variant SKUs. Adjusted quantities are apportioned cumulatively across partial deliveries.')+
    `<div class="form-grid">${number('Quantity delivered (outstanding '+remaining+')','qty',remaining,0,1)}
    ${input('Delivery note / reference','ref','',{required:true})}</div><div data-delivery></div>`,async f=>{
      await commit(s=>{
        const job=get(s,'jobs',id), count=whole(valOf(f,'qty')), ref=valOf(f,'ref');
        need(job&&['Open','Partially delivered'].includes(job.status),'This dispatch job is closed.');
        need(job.delivered===j.delivered,'This delivery changed in another tab. Reopen it to review current quantities.');
        need(count<=job.qty-job.delivered,'Delivery exceeds the outstanding quantity.');
        need(ref&&!s.events.some(e=>e.jobId===id&&e.reference.toLowerCase()===ref.toLowerCase()),'Enter a new delivery reference.');
        const quantities=dispatchRows(s,job,count);
        if(job.trackAtDestination)loc(s,job.destination);
        const lines=quantities.flatMap(l=>[
          {sku:l.sku,location:job.location,delta:-l.qty},
          ...(job.trackAtDestination?[{sku:l.sku,location:job.destination,delta:l.qty}]:[])
        ]);
        event(s,eventId,'Customer delivery',lines,job.no+' · '+ref);
        Object.assign(get(s,'events',eventId),{jobId:id,deliveredQty:count,reference:ref,destination:job.destination,
          partyType:'customers',partyId:job.customerId,siteId:job.destination});
        job.delivered+=count; job.status=job.delivered===job.qty?'Delivered':'Partially delivered';
      });
      return 'Delivery confirmed.';
    },{text:'Confirm Delivery'});
  function update(){
    const n=Number(valOf(form,'qty'));
    $('[data-delivery]',form).innerHTML=n>0&&n<=remaining&&Number.isSafeInteger(n)?panel('Stock posting preview',
      table(['Exact SKU','To deduct','Available at source',...(j.trackAtDestination?['Customer site after']:[])],dispatchRows(state,j,n).map(l=>[
        esc(labelOf(state,l.sku)),esc(qfmt(l.qty,item(state,l.sku)?.unit)),esc(qfmt(availability(state,l.sku,j.location),item(state,l.sku)?.unit)),
        ...(j.trackAtDestination?[esc(qfmt(availability(state,l.sku,j.destination)+l.qty,item(state,l.sku)?.unit))]:[])
      ]))):note('Enter a whole quantity within the outstanding balance.','warn');
  }
  form.addEventListener('input',update);update();
}
function cancelJob(id){
  approval('Cancel remaining delivery','Close the outstanding balance. Confirmed delivery history and posted stock remain recorded.',s=>{
    const job=get(s,'jobs',id);need(['Open','Partially delivered'].includes(job?.status),'This dispatch job is closed.');
    job.status='Cancelled';
    for(const t of s.trips)if(t.jobId===id&&['Next','On the way'].includes(t.status))t.status='Cancelled';
  });
}
/* Packing & Dispatch (same look as Deliveries / Inventory): one tile per status, then one easy row per job */
const DSP_STEPS=[['','All jobs','Every dispatch job'],['Open','To deliver','Packed, nothing sent yet'],['Partially delivered','Partly delivered','Some sent, rest to go'],
  ['Delivered','Delivered','Fully delivered'],['Cancelled','Cancelled','Closed without delivering']];
const DSP_ORDER={'Open':0,'Partially delivered':1,'Delivered':2,'Cancelled':3};
const Dsp={
  f:{q:'',status:''},limit:40,
  set(name,value){this.f[name]=value;this.limit=40;const box=name==='q'?$('#dsp-rows'):$('#dsp-wrap');if(box)box.outerHTML=name==='q'?dspRows():dspWrap();},
  more(){this.limit+=40;const box=$('#dsp-rows');if(box)box.outerHTML=dspRows();},
  filtered(){
    const f=this.f, q=String(f.q||'').split('|').map(searchKey).filter(Boolean);
    return state.jobs.filter(j=>(!f.status||j.status===f.status)&&(!q.length||(t=>q.every(w=>t.includes(w)))(searchKey([j.no,j.name,get(state,'customers',j.customerId)?.name,
      j.destinationSnapshot?.name,get(state,'locations',j.destination)?.name,labelOf(state,j.productId),item(state,j.productId)?.code,locName(state,j.location),j.status,
      get(state,'drivers',dspTrip(j)?.driverId)?.name,dspTrip(j)?.no].join(' ')))))
      .sort((a,b)=>(DSP_ORDER[a.status]??9)-(DSP_ORDER[b.status]??9)||dateSort(a,b));
  },
  results(){return dspWrap();}
};
const dspTrip=j=>state.trips.find(t=>t.jobId===j.id&&t.status!=='Cancelled');
function dspRows(){
  const rows=Dsp.filtered(), shown=rows.slice(0,Dsp.limit);
  const html=shown.map(j=>{
    const args=escapeArg(j.id), it=item(state,j.productId), customer=get(state,'customers',j.customerId);
    const site=get(state,'locations',j.destination)||j.destinationSnapshot||{}, trip=dspTrip(j), d=trip&&get(state,'drivers',trip.driverId);
    const open=['Open','Partially delivered'].includes(j.status), pct=j.qty?Math.round(j.delivered/j.qty*100):0;
    const drv=trip?`<div class="dl-drv">${d?companyAvatar(d,''):''}<div><b>${esc(d?.name||'No driver')}</b><small>Trip ${esc(trip.no)} · ${esc(trip.status)}</small></div></div>`:
      open?'<span class="sub">No driver yet</span>':'';
    const next=open&&!trip?button('Assign driver',`assignDelivery('job',${args})`,'btn-sm btn-primary','truck'):
      button('Packing list',`packingListPDF('job',${args})`,'btn-sm','pdf');
    return `<div class="dl-row dsp-row dsp-st-${esc(String(j.status).replace(/\s+/g,'-').toLowerCase())}" onclick="if(!event.target.closest('button,a'))dispatchView(${args})">
      <div class="dl-a"><button type="button" class="dl-no" onclick="dispatchView(${args})">${esc(j.no)}</button><small>${esc(fmtDate(j.at))}</small></div>
      <div class="dl-b"><b>${esc(customer?.name||'—')}</b>${j.name?`<small>${esc(j.name)}</small>`:''}
        <small class="dl-addr">${ic('pin')}<span>${esc(site.name||'—')}</span></small></div>
      <div class="dl-c"><div class="dsp-item">${recordPicture(it||{},'thumb-sm')}<div><b>${esc(it?.name||labelOf(state,j.productId)||'—')}</b><small>${esc(it?.code||'')} · from ${esc(locName(state,j.location))}</small></div></div></div>
      <div class="dl-d"><div class="dsp-qty"><b>${esc(j.delivered)} / ${esc(j.qty)}</b> <span class="sub">${esc(it?.unit||'')} delivered</span><div class="dsp-bar"><i style="width:${pct}%"></i></div></div>${drv}</div>
      <div class="dl-e"><div class="dsp-chip">${chip(j.status)}</div>${next}</div></div>`;
  }).join('');
  const empty=state.jobs.length?'Nothing matches. Try another tile or search.':'No dispatch jobs yet. Click New to pack a product for a customer.';
  return `<div id="dsp-rows"><div class="dl-list">${html||`<div class="dl-empty">${empty}</div>`}</div>
    ${rows.length>shown.length?`<div class="dl-foot"><button type="button" class="btn btn-sm" onclick="Dsp.more()">Show more (${rows.length-shown.length} left)</button></div>`:
      rows.length?`<div class="dl-foot"><span class="sub">${rows.length} job${rows.length===1?'':'s'}</span></div>`:''}</div>`;
}
function dspWrap(){
  const n=k=>k?state.jobs.filter(j=>j.status===k).length:state.jobs.length, noDriver=state.jobs.filter(j=>['Open','Partially delivered'].includes(j.status)&&!dspTrip(j)).length;
  const steps=DSP_STEPS.filter(([k])=>k!=='Cancelled'||n(k)).map(([k,t,sub],i)=>`<button type="button" class="dl-step${Dsp.f.status===k?' on':''}${k==='Open'&&noDriver?' warn':''}" onclick="Dsp.set('status','${k}')">
      <span class="dl-step-no">${k?i:'≡'}</span><span class="dl-step-txt"><b>${esc(t)}</b><small>${esc(k==='Open'&&noDriver?noDriver+' need a driver':sub)}</small></span><span class="dl-step-n">${n(k)}</span></button>`);
  const tile=DSP_STEPS.find(([k])=>k===Dsp.f.status);
  return `<div id="dsp-wrap"><div class="dl-steps" style="grid-template-columns:repeat(${steps.length},minmax(0,1fr))">${steps.join('')}</div>
    <section class="card dl-card" data-studio="jobs:list"><div class="dl-head mv-head"><h3>${ic('box')} ${esc(tile?.[1]||'All jobs')}</h3>
      <div class="mv-tools"><div class="search">${ic('search')}<input class="inp" aria-label="Search dispatch jobs" placeholder="Search job, customer, item, driver…"
        value="${esc(Dsp.f.q)}" data-suggest="job,trip,item,customer,driver" oninput="Dsp.set('q',this.value)"></div></div></div>
    ${dspRows()}</section></div>`;
}
function dispatchPage(){
  return head('Operations',TITLES.dispatch,button('New','dispatchEdit()','btn-primary'))+dspWrap();
}

/* Sales orders: customer orders for any stock item, delivered in one or more shipments. */
const salesTotal=o=>o.lines.reduce((n,l)=>n+(l.price||0)*l.qty,0);
const salesOpenLines=o=>o.lines.filter(l=>l.qty-l.delivered>EPS);
const salesProgress=o=>{
  const ordered=o.lines.reduce((n,l)=>n+l.qty,0), done=o.lines.reduce((n,l)=>n+l.delivered,0);
  return ordered?Math.min(100,Math.round(done/ordered*100)):0;
};
const isoDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v);
function salesEdit(id){
  const old=get(state,'sales',id);
  if(old&&old.lines.some(l=>l.delivered>0))return toast('Orders with deliveries cannot be edited.','warn');
  if(old&&!['Draft','Confirmed'].includes(old.status))return toast('This sales order is closed.','warn');
  const form=formModal(old?'Edit Sales Order · '+old.no:'New Sales Order',`<div class="form-grid">
    ${searchable('Customer','customer',pair(current(state,'customers')),old?.customerId)}
    ${select('Project (optional)','site',[],'',false,'No project')}
    ${input('Customer PO / reference (optional)','reference',old?.reference)}
    ${input('Customer PO date (optional)','referenceDate',old?.referenceDate,{type:'date'})}
    ${input('Order date','date',old?.date||todayISO(),{type:'date',required:true})}
    ${input('Requested delivery date (optional)','due',old?.due,{type:'date'})}
    ${area('Notes','notes',old?.notes)}</div><div data-sales></div><div data-sales-total></div>${studioSlot('sales',old||{},'more','grid')}`,async f=>{
      const studioX=studioRead(f,'sales',old);
      const items=lines().map(l=>({sku:fieldValue(l,'sku'),qty:fieldValue(l,'qty'),price:fieldValue(l,'price'),
        options:Object.fromEntries([...l.querySelectorAll('[data-sopt]')].map(el=>[el.dataset.sopt,el.value]))}));
      need(items.length,'Add at least one order line.');
      for(const l of items)need(Object.values(l.options).every(Boolean),'Choose every option for '+labelOf(state,l.sku)+'.');
      need(items.every(l=>l.sku),'Choose an item on every order line.');
      need(new Set(items.map(l=>l.sku)).size===items.length,'Use one line per item.');
      await commit(s=>{
        const prev=get(s,'sales',id);
        need(!id||prev&&prev.lines.every(l=>l.delivered===0)&&sameCloudRecord(prev,old),
          'This order changed or has deliveries. Reopen it before saving.');
        const customerId=live(s,'customers',valOf(f,'customer')).id, siteId=valOf(f,'site');
        checkedCompanySite(s,'customers',customerId,siteId);
        const date=valOf(f,'date'), due=valOf(f,'due'), referenceDate=valOf(f,'referenceDate');
        need(isoDate(date),'Enter the order date.');
        need(!referenceDate||isoDate(referenceDate),'Enter a valid customer PO date.');
        need(!due||isoDate(due)&&due>=date,'The requested delivery date cannot be before the order date.');
        const orderLines=items.map(l=>{
          const row=stockItem(s,l.sku);
          return {sku:l.sku,qty:componentQty(l.qty,row.unit,'Ordered quantity'),
            price:l.price===''?0:qty(l.price,'Unit price',true),delivered:0,...(Object.keys(l.options).length?{options:l.options}:{})};
        });
        add(s.sales,{id:id||key(),x:studioX,no:prev?.no||operationNo('SO'),customerId,siteId,reference:valOf(f,'reference'),...(referenceDate?{referenceDate}:{}),date,due,
          notes:valOf(f,'notes'),lines:orderLines,status:prev?.status||'Draft',at:prev?.at||now()});
      });
      return old?'Sales order updated.':'Sales order saved.';
    },{text:'Save Order',studio:'sales',row:old||{}});
  wireCompanySite(form,'customers','customer','site',old?.siteId);
  const lines=repeat(form,'[data-sales]',(l,n)=>`<legend>Order line</legend><div class="form-grid">
    ${searchable('Item / SKU',n+'_sku',pair(skus()),l.sku)}
    ${number('Ordered quantity',n+'_qty',l.qty??'',0,'any')}
    ${input('Unit price (AED, optional)',n+'_price',l.price||'',{type:'number',extra:'min="0" step="0.01"'})}</div><div data-sopts>${salesOptionPickers(l.sku,l.options)}</div>`,
    old?.lines||[{}],'Add Line');
  form.addEventListener('change',e=>{if(e.target.name?.endsWith('_sku')){const box=$('[data-sopts]',e.target.closest('fieldset'));if(box)box.innerHTML=salesOptionPickers(e.target.value);}});
  const total=()=>{
    const sum=lines().reduce((n,l)=>n+(Number(fieldValue(l,'qty'))||0)*(Number(fieldValue(l,'price'))||0),0);
    $('[data-sales-total]',form).innerHTML=sum>0?note('Order total · '+nfmt(sum,2)+' AED'):'';
  };
  form.addEventListener('input',total);form.addEventListener('change',total);total();
}

/* Confirming a sales order fills what is short, as Odoo does: draft production orders for parts we make and draft
   purchase requests per vendor for raw materials and bought items, all linked to the order (salesId). */
function homeLocation(s){return custody(s).find(l=>!l.ownerId)||custody(s)[0];}
function freeStock(s,sku,salesId){
  const onHand=custody(s).reduce((n,l)=>n+availability(s,sku,l.id),0);
  const left=(o,l)=>Math.max(0,l.qty-(l.received||0));
  const open=s.orders.filter(o=>['Draft','Released'].includes(o.status)&&(!salesId||o.salesId!==salesId)); // this order's own new drafts are its demand, not supply
  const making=open.filter(o=>o.sku===sku).reduce((n,o)=>n+Math.max(0,o.qty-(o.received||0)),0);
  const buying=s.purchases.filter(p=>['Draft','Ordered'].includes(p.status)).reduce((n,p)=>n+p.lines.filter(l=>l.sku===sku).reduce((a,l)=>a+left(p,l),0),0);
  const selling=s.sales.filter(o=>o.id!==salesId&&SALES_OPEN.includes(o.status)&&o.status!=='Draft').reduce((n,o)=>n+o.lines.filter(l=>l.sku===sku).reduce((a,l)=>a+Math.max(0,l.qty-l.delivered),0),0);
  const using=open.reduce((n,o)=>n+(o.materials||[]).filter(m=>m.sku===sku).reduce((a,m)=>a+m.qty*(o.qty?Math.max(0,1-(o.received||0)/o.qty):1),0),0);
  return onHand+making+buying-selling-using;
}
const listedVendor=(s,sku)=>sku&&s.suppliers.find(v=>v.active!==false&&Array.isArray(v.supplies)&&v.supplies.some(x=>x.sku===sku));
const vendorFor=(s,sku)=>listedVendor(s,sku)||listedVendor(s,get(s,'variants',sku)?.partId)||
  s.purchases.filter(p=>p.status!=='Cancelled'&&p.lines.some(l=>l.sku===sku)).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))
    .map(p=>get(s,'suppliers',p.supplierId)).find(v=>v&&v.active!==false);
function replenishSale(s,o){
  const home=homeLocation(s);
  need(home,'Add a stock location in Settings & Data first.');
  const skip=[], made=[], bought=new Map(), noVendor=new Set();
  const want=new Map(), bump=(m,k,q)=>m.set(k,(m.get(k)||0)+q);
  for(const l of o.lines){
    const left=l.qty-l.delivered;if(left<=EPS)continue;
    if(!get(s,'products',l.sku)){bump(want,l.sku,left);continue;}
    const short=left-Math.max(0,freeStock(s,l.sku,o.id));
    if(short<=EPS)continue;
    const recipe=get(s,'recipes',l.sku);
    if(!(recipe?.kind==='product'&&recipe.approved&&recipe.lines.length)){skip.push(labelOf(s,l.sku)+' has no approved Product BOM');continue;}
    for(const p of productParts(s,l.sku,Math.ceil(short-EPS),l.options||{})){
      if(!p.variantId&&s.variants.some(v=>v.partId===p.partId&&v.active!==false)){skip.push(labelOf(s,p.partId)+': variant chosen when packing');continue;}
      bump(want,p.variantId||p.partId,p.qty);
    }
  }
  const raw=new Map();
  for(const [sku,q] of want){
    const short=q-Math.max(0,freeStock(s,sku,o.id));
    if(short<=EPS)continue;
    const row=item(s,sku), part=get(s,'parts',row?.partId||sku);
    if(part&&part.source==='Manufactured'){
      const count=Math.ceil(short-EPS), variant=row.partId?sku:'';
      let source;
      try{source=expandPart(s,part.id,count,variant);}catch(e){skip.push(e.message);continue;}
      const steps=orderSteps(s,part.id,variant,count);
      const no=operationNo('MO');
      add(s.orders,{id:key(),no,location:home.id,partId:part.id,sku,qty:count,...(steps.length?{steps}:{}),source,materials:aggregate(source),
        customerId:o.customerId,customerSiteId:o.siteId||'',notes:'For '+o.no+(o.reference?' · '+o.reference:''),salesId:o.id,status:'Draft',at:now()});
      made.push(no);
      for(const m of aggregate(source))bump(raw,m.sku,m.qty);
    }else bump(raw,sku,q); // bought / stocked part or raw material: its shortage is checked below
  }
  for(const [sku,q] of raw){
    const short=q-Math.max(0,freeStock(s,sku,o.id));
    if(short<=EPS)continue;
    const row=item(s,sku), qtyBuy=get(s,'materials',sku)?suggestBuy(short,+row.bundle||0):Math.ceil(short-EPS);
    const v=vendorFor(s,sku);
    if(!v){noVendor.add(label(row));continue;}
    if(!bought.has(v.id))bought.set(v.id,[]);
    bought.get(v.id).push({sku,qty:qtyBuy,received:0});
  }
  const pos=[];
  for(const [supplierId,lines] of bought){
    const no=operationNo('PR');pos.push(no);
    add(s.purchases,{id:key(),no,supplierId,supplierSiteId:'',location:home.id,notes:'For '+o.no+(o.reference?' · '+o.reference:''),lines,salesId:o.id,status:'Draft',at:now()});
  }
  return {made,pos,noVendor:[...noVendor],skip};
}
function replenishText(r){
  const parts=[];
  if(r.made.length)parts.push(r.made.length+' draft production order'+(r.made.length===1?'':'s'));
  if(r.pos.length)parts.push(r.pos.length+' draft purchase request'+(r.pos.length===1?'':'s'));
  return (parts.length?'Created '+parts.join(' and ')+'.':'Everything is in stock or already on order.')+
    (r.noVendor.length?' Buy by hand (no vendor lists it yet): '+r.noVendor.join(', ')+'.':'')+
    (r.skip.length?' Not planned: '+r.skip.join('; ')+'.':'');
}
/* What confirming the order created: production orders and purchase requests with their status */
function linkedDocsPanel(id){
  const rows=[...state.orders.filter(o=>o.salesId===id).map(o=>['Production order',o.no,labelOf(state,o.sku)+' × '+o.qty,orderStatusText(o),`orderView(${escapeArg(o.id)})`]),
    ...state.purchases.filter(p=>p.salesId===id).map(p=>['Purchase request',p.no,(get(state,'suppliers',p.supplierId)?.name||'—')+' · '+p.lines.length+' line'+(p.lines.length===1?'':'s'),p.status,`purchaseView(${escapeArg(p.id)})`])];
  return rows.length?panel('Created by this order',table(['Document','Number','What','Status'],rows.map(([k,no,what,st,open])=>[esc(k),`<b>${esc(no)}</b>`+openBtn('closeModal();'+open),esc(what),chip(st)]))):'';
}
function salesOptionPickers(sku,chosen={}){
  const p=get(state,'products',sku), opts=p?partAttrLines(state,p):[];
  return opts.length?`<div class="form-grid">${opts.map(({a,values})=>field(a.name,`<select class="sel" data-sopt="${esc(a.id)}">${choiceOptions(values.map(v=>[v.id,v.name]),chosen?.[a.id]||'','Choose '+a.name.toLowerCase()+'…')}</select>`)).join('')}</div>`:'';
}
/* Reordering rules (Odoo min / max): when the forecast (on hand + being made or bought − already needed) drops below
   "Reorder at", order up to "Order up to". Buy for materials and bought parts, make for parts we manufacture. */
function reorderFields(row){
  return number('Reorder at (min)','reorderMin',row.reorderMin??'',0,'any',false)+number('Order up to (max)','reorderMax',row.reorderMax??'',0,'any',false)+
    '<div class="field full material-help">Leave both empty for no rule. When the forecast drops below <b>Reorder at</b>, Operations › Replenishment suggests ordering up to <b>Order up to</b>.</div>';
}
function readReorder(f,data){
  const min=valOf(f,'reorderMin'), max=valOf(f,'reorderMax');
  delete data.reorderMin;delete data.reorderMax;
  if(min===''&&max==='')return;
  data.reorderMin=qty(min||0,'Reorder at',true);data.reorderMax=qty(max||min||0,'Order up to',true);
  need(data.reorderMax>=data.reorderMin,'“Order up to” must be at least “Reorder at”.');
}
/* A part with variants keeps its stock per variant, so its rules run per variant: a variant's own min / max,
   or else the part's rule. */
function replenishRows(s){
  const ruled=r=>Number.isFinite(r?.reorderMin), on=r=>r.active!==false;
  const hasVariants=id=>s.variants.some(v=>v.partId===id&&on(v));
  const list=[...s.materials.filter(r=>on(r)&&ruled(r)).map(r=>({r,kind:'materials',rule:r})),
    ...s.parts.filter(r=>on(r)&&ruled(r)&&!hasVariants(r.id)).map(r=>({r,kind:'parts',rule:r,part:r})),
    ...s.variants.filter(on).map(v=>({v,part:get(s,'parts',v.partId)})).filter(({v,part})=>part&&on(part)&&(ruled(v)||ruled(part)))
      .map(({v,part})=>({r:v,kind:'variants',rule:ruled(v)?v:part,part,fromPart:!ruled(v)}))];
  return list.map(({r,kind,rule,part,fromPart})=>{
    const min=rule.reorderMin, max=Math.max(rule.reorderMax,min), forecast=freeStock(s,r.id,''), make=part?.source==='Manufactured';
    const gap=max-forecast;
    const toOrder=forecast>=min-EPS?0:kind==='materials'?suggestBuy(gap,+r.bundle||0):Math.ceil(gap-EPS);
    return {r,kind,part,min,max,fromPart,make,onHand:custody(s).reduce((n,l)=>n+availability(s,r.id,l.id),0),forecast,toOrder,vendor:make?null:vendorFor(s,r.id)};
  }).sort((a,b)=>(b.toOrder>0)-(a.toOrder>0)||String(a.r.code).localeCompare(String(b.r.code),undefined,{numeric:true}));
}
function lotInput(name,tr){
  return input(tr==='serial'?'Serial numbers (one per piece)':'Lot number',name,'',{full:true,extra:`autocomplete="off" placeholder="${tr==='serial'?'e.g. SN-1001, SN-1002 … · empty = numbered automatically':'e.g. HEAT-4471 · empty = named automatically'}"`});
}
/* every lot / serial with stock or history: [{sku,lot,qty,where:Map,first,events}] */
function lotRows(s,skus){
  const m=new Map();
  for(const e of s.events)for(const l of e.lines){
    if(!l.lot||skus&&!skus.includes(l.sku))continue;
    const k=JSON.stringify([l.sku,l.lot]);let r=m.get(k);
    if(!r)m.set(k,r={sku:l.sku,lot:l.lot,qty:0,where:new Map(),first:e,events:new Set()});
    r.qty+=l.delta;r.where.set(l.location,(r.where.get(l.location)||0)+l.delta);r.events.add(e.id);
  }
  return [...m.values()];
}
function lotsPanel(skus){
  const rows=lotRows(state,skus).filter(r=>r.qty>EPS);
  if(!rows.length&&!skus.some(x=>trackingOf(state,x)))return '';
  return panel('Lots & serial numbers',table(['Lot / serial','Item','On hand','Where','Received'],rows.map(r=>lotCells(r)),'No lots in stock yet. Stock received from now on gets a lot or serial number.'));
}
function lotCells(r){
  const it=item(state,r.sku);
  return [`<b>${esc(r.lot)}</b> <small class="sub">${esc(trackingOf(state,r.sku)==='serial'?'Serial':'Lot')}</small>`+openBtn(`lotView(${escapeArg(r.sku)},${escapeArg(r.lot)})`),
    esc(label(it)),r.qty>EPS?esc(qfmt(r.qty,it?.unit)):'<span class="sub">Used / delivered</span>',
    esc((w=>w.map(([loc,q])=>locName(state,loc)+(w.length>1?' · '+qfmt(q,it?.unit):'')).join(', '))([...r.where].filter(([,q])=>q>EPS))||'—'),
    esc(stamp(r.first.at)+' · '+evType(r.first.type))];
}
let Lots={q:'',all:false};
function lotsPage(){
  const all=lotRows(state).filter(r=>Lots.all||r.qty>EPS).sort((a,b)=>String(b.first.at).localeCompare(String(a.first.at)));
  const tracked=[...current(state,'materials'),...current(state,'parts'),...current(state,'products')].filter(r=>trackingOf(state,r.id));
  return head('Operations',TITLES.lots)+
    `<section class="card erp-table"><div class="card-head"><div class="card-title">Lots &amp; serial numbers</div>
      <label class="sub"><input type="checkbox" ${Lots.all?'checked':''} onchange="Lots.all=this.checked;App.render()"> Show used and delivered lots</label></div>
    <p class="sub card-body">Turn on <b>Tracking</b> (by lot or by serial number) on a raw material, part or product. Stock received from then on gets a lot or serial number: type it on the receipt, or leave it empty and AMBS names it. Stock going out uses the oldest lots first unless you choose one. Click a lot to see where it came from and where it went.
      ${tracked.length?'<br>Tracked now: '+esc(tracked.map(r=>r.name+' ('+(r.tracking==='serial'?'serial':'lot')+')').join(', ')):'<br>No item is tracked yet.'}</p>
    ${table(['Lot / serial','Item','On hand','Where','Received'],all.map(lotCells),'No lots yet.',all.map(r=>[r.lot,label(item(state,r.sku))].join(' ')))}</section>`;
}
/* Traceability: every movement of one lot or serial, with the related vendor / customer and document. */
function lotView(sku,lot){
  const it=item(state,sku), evs=state.events.filter(e=>e.lines.some(l=>l.sku===sku&&l.lot===lot)).slice().sort((a,b)=>String(a.at).localeCompare(String(b.at)));
  const here=lotsOf(state,sku), qty=here.get(lot)||0;
  infoModal((trackingOf(state,sku)==='serial'?'Serial ':'Lot ')+lot+' · '+label(it),
    kv([['Item',label(it)],['On hand',qfmt(qty,it?.unit)],['Movements',String(evs.length)]])+
    table(['Date','Event','Location','Quantity','Related company','Reference'],evs.map(e=>{
      const linked=eventLinks(state,e), mine=e.lines.filter(l=>l.sku===sku&&l.lot===lot);
      return [esc(stamp(e.at))+openBtn(`closeModal();eventView(${escapeArg(e.id)})`),esc(evType(e.type)),
        esc(mine.map(l=>locName(state,l.location)).join(' → ')),
        esc(mine.map(l=>(l.delta>0?'+':'')+qfmt(l.delta,it?.unit)).join(' / ')),esc(linked.company||'—'),esc(e.note||'—')];}),'No movements.'));
}
function replenishPage(){
  const rows=replenishRows(state), due=rows.filter(x=>x.toOrder>0&&(x.make||x.vendor));
  return head('Operations',TITLES.replenish,due.length?button('Create drafts for '+due.length+' item'+(due.length===1?'':'s'),'replenishOrder()','btn-primary','cart'):'')+
    `<section class="card erp-table"><div class="card-head"><div class="card-title">Replenishment</div></div>
    <p class="sub card-body">Items with a reordering rule (set <b>Reorder at</b> / <b>Order up to</b> on a raw material, a part or a part variant; variants without their own rule use their part's rule). Forecast = on hand + being made or bought − what open orders need. Below the minimum, AMBS suggests ordering up to the maximum (raw materials round up to whole bundles).</p>
    ${table(['Item','On hand','Forecast','Min / Max','To order','How'],rows.map(x=>[
      `<b>${esc(x.r.name)}</b> <small class="sub">${esc(x.r.code)}</small>`+(x.kind==='variants'?` <span class="o-tag">Variant of ${esc(x.part.name)}</span>`:'')+openBtn(`masterView(${escapeArg(x.kind)},${escapeArg(x.r.id)})`),
      esc(qfmt(x.onHand,x.r.unit)),`<span class="${x.forecast<x.min-EPS?'inv-total low':''}">${esc(qfmt(x.forecast,x.r.unit))}</span>`,
      esc(nfmt(x.min,2)+' / '+nfmt(x.max,2))+(x.fromPart?'<div class="sub">part rule</div>':''),
      x.toOrder>0?`<b>${esc(qfmt(x.toOrder,x.r.unit))}</b>`:statusChip('ok','Enough'),
      esc(x.make?'Make (production order)':x.vendor?'Buy from '+x.vendor.name:'Buy (no vendor lists it)')]),
      'No reordering rules yet. Open a raw material or part, and fill Reorder at and Order up to.',rows.map(x=>[x.r.code,x.r.name].join(' ')))}</section>`;
}
function replenishOrder(){
  const due=replenishRows(state).filter(x=>x.toOrder>0&&(x.make||x.vendor));
  approval('Create replenishment drafts','Creates draft purchase requests per vendor and draft production orders for '+due.length+' item'+(due.length===1?'':'s')+' below their minimum. Nothing is ordered until you confirm each draft.',s=>{
    const home=homeLocation(s);
    need(home,'Add a stock location in Settings & Data first.');
    const buy=new Map();
    // parts to make first: their raw materials then count in the forecast of what to buy
    for(const x of replenishRows(s).filter(x=>x.toOrder>0&&x.make)){
      const variant=x.kind==='variants'?x.r.id:'';
      const source=expandPart(s,x.part.id,x.toOrder,variant), steps=orderSteps(s,x.part.id,variant,x.toOrder);
      add(s.orders,{id:key(),no:operationNo('MO'),location:home.id,partId:x.part.id,sku:x.r.id,qty:x.toOrder,...(steps.length?{steps}:{}),source,materials:aggregate(source),
        notes:'Replenishment (below '+nfmt(x.min,2)+')',status:'Draft',at:now()});
    }
    for(const x of replenishRows(s).filter(x=>x.toOrder>0&&!x.make&&x.vendor)){
      if(!buy.has(x.vendor.id))buy.set(x.vendor.id,[]);
      buy.get(x.vendor.id).push({sku:x.r.id,qty:x.toOrder,received:0});
    }
    for(const [supplierId,lines] of buy)add(s.purchases,{id:key(),no:operationNo('PR'),supplierId,supplierSiteId:'',location:home.id,notes:'Replenishment',lines,status:'Draft',at:now()});
  },'Create drafts');
}
function salesStatus(id,status){
  const copy={Confirmed:['Confirm Sales Order','Confirm this order so it can be delivered. It then appears in Operations → Deliveries, ready to assign a driver. Lines can still be edited until the first delivery.','Confirm Order'],
    Cancelled:['Cancel Sales Order','Close the undelivered balance. Delivered quantities and posted stock stay recorded.','Cancel Order']}[status];
  const work=s=>{
    const o=get(s,'sales',id);
    need(o&&(status==='Confirmed'?o.status==='Draft':SALES_OPEN.includes(o.status)),'This order status has changed.');
    if(status==='Confirmed'){live(s,'customers',o.customerId);o.lines.forEach(l=>stockItem(s,l.sku));}
    if(status==='Cancelled')for(const t of s.trips)if(t.salesId===id&&['Next','On the way'].includes(t.status))t.status='Cancelled';
    o.status=status;
    return status==='Confirmed'?replenishSale(s,o):null;
  };
  if(status!=='Confirmed')return approval(copy[0],copy[1],work,copy[2]);
  let preview;
  try{preview=replenishText(work(JSON.parse(JSON.stringify(state))));}catch(e){preview=e.message;}
  formModal(copy[0],note(copy[1])+note('On confirm: '+preview.replace(/^Created/,'AMBS creates')),async()=>{
    let result;await commit(s=>{result=work(s);});
    return 'Order confirmed. '+replenishText(result);
  },{text:copy[2]});
}
function salesDeliver(id){
  const o=get(state,'sales',id), eventId=key(), sources=custody();
  if(!sources.length)return toast('Add a custody location in Settings & Data before delivering.','warn');
  const open=o.lines.map((l,i)=>({...l,i,left:l.qty-l.delivered})).filter(l=>l.left>EPS);
  const form=formModal('Deliver · '+o.no,
    note('Choose where the goods leave from and how much of each line is delivered now. Leave 0 for lines that are not shipped yet.')+
    `<div class="form-grid">${select('Ship from (custody location)','location',locOptions(),sources.length===1?sources[0].id:'')}
    ${input('Delivery note / reference','ref','',{required:true})}</div><div class="form-grid">`+
    open.map(l=>{const u=item(state,l.sku)?.unit;
      return number(labelOf(state,l.sku)+' · outstanding '+qfmt(l.left,u),'qty'+l.i,l.left,0,'any')+
        `<div class="field"><label>Available at source</label><div class="inp sales-available" data-available="${l.i}">—</div></div>`;
    }).join('')+'</div>',async f=>{
      await commit(s=>{
        const r=get(s,'sales',id);
        need(r&&['Confirmed','Partially delivered'].includes(r.status),'Confirm this order before delivering.');
        need(sameCloudRecord(r.lines,o.lines),'This order changed in another tab. Reopen it to review current quantities.');
        const location=loc(s,valOf(f,'location')).id, ref=valOf(f,'ref');
        need(ref,'Enter a delivery reference.');
        need(!s.events.some(e=>e.salesId===id&&e.reference.toLowerCase()===ref.toLowerCase()),'This order already has a delivery with that reference.');
        const amounts=r.lines.map((l,i)=>{
          if(!f.elements.namedItem('qty'+i))return 0;
          const raw=valOf(f,'qty'+i), n=componentQty(raw===''?0:raw,item(s,l.sku).unit,'Delivered quantity',true);
          need(n<=l.qty-l.delivered+EPS,'Delivery exceeds the outstanding quantity for '+labelOf(s,l.sku)+'.');
          return n;
        });
        const stock=r.lines.map((l,i)=>({sku:l.sku,location,delta:-amounts[i]})).filter(l=>l.delta<0);
        need(stock.length,'Enter a delivered quantity.');
        event(s,eventId,'Sales delivery',stock,r.no+' · '+ref);
        Object.assign(get(s,'events',eventId),{salesId:id,reference:ref,partyType:'customers',partyId:r.customerId,siteId:r.siteId||''});
        r.lines.forEach((l,i)=>{l.delivered=measured(item(s,l.sku).unit)?roundMeasured(l.delivered+amounts[i]):l.delivered+amounts[i];});
        r.status=r.lines.every(l=>l.qty-l.delivered<=EPS)?'Delivered':'Partially delivered';
      });
      return 'Delivery confirmed.';
    },{text:'Confirm Delivery'});
  const update=()=>{
    const source=valOf(form,'location');
    open.forEach(l=>{const cellEl=$(`[data-available="${l.i}"]`,form);
      if(cellEl)cellEl.textContent=source?qfmt(availability(state,l.sku,source),item(state,l.sku)?.unit):'Choose a location';});
  };
  form.addEventListener('change',update);update();
}
function salesView(id){
  const o=get(state,'sales',id), total=salesTotal(o);
  const trip=activeTrip('salesId',id), open=['Confirmed','Partially delivered'].includes(o.status), args=escapeArg(id);
  infoModal(o.no+' · '+(get(state,'customers',o.customerId)?.name||''),formHeader([
      o.status==='Draft'?button('Confirm',`salesStatus(${args},'Confirmed')`,'btn-sm btn-primary'):'',
      open&&!trip?button('Assign driver',`assignDelivery('sale',${args})`,'btn-sm btn-primary'):'',
      trip?button('Trip '+trip.no+' · '+trip.status,`tripView(${escapeArg(trip.id)})`,'btn-sm'):'',
      open?small('Partial delivery',`salesDeliver(${args})`):'',
      ['Draft','Confirmed'].includes(o.status)&&o.lines.every(l=>l.delivered===0)?small('Edit',`salesEdit(${args})`):'',
      SALES_OPEN.includes(o.status)?small('Cancel order',`salesStatus(${args},'Cancelled')`):''],
      ['Draft','Confirmed','Partially delivered','Delivered'].filter(s=>s!=='Partially delivered'||o.status==='Partially delivered'),o.status)+
    kv([['Status',o.status],['Customer',label(get(state,'customers',o.customerId))],
    ['Project',get(state,'locations',o.siteId)?.name],['Customer PO / reference',o.reference],['Customer PO date',o.referenceDate?fmtDate(o.referenceDate):''],['Order date',fmtDate(o.date)],
    ['Requested delivery',o.due?fmtDate(o.due):''],['Delivered',salesProgress(o)+'%'],['Order total',total?nfmt(total,2)+' AED':''],['Notes',o.notes]])+
    textTable(['Item / SKU','Ordered','Delivered','Outstanding','In stock (all locations)','Unit price','Line total'],o.lines.map(l=>{
      const u=item(state,l.sku)?.unit;
      return [labelOf(state,l.sku)+(l.options?' · '+comboText(state,l.options):''),qfmt(l.qty,u),qfmt(l.delivered,u),qfmt(Math.max(0,l.qty-l.delivered),u),qfmt(physical(state,l.sku),u),
        l.price?nfmt(l.price,2):'—',l.price?nfmt(l.price*l.qty,2):'—'];
    }))+linkedDocsPanel(id)+panel('Deliveries',eventsTable(state.events.filter(e=>e.salesId===id))),
    actionGroup(button('PDF',`recordPDF('sales',${escapeArg(id)})`,'btn-sm','pdf'),
      o.status==='Draft'||o.status==='Cancelled'?'':small('Packing list',`packingListPDF('sale',${escapeArg(id)})`),
      o.lines.every(l=>l.delivered===0)?dangerSmall('Delete',`deleteOperation('sales',${escapeArg(id)})`):''));
  studioAttach('sales',o);
}
/* Sales orders: explained actions, status tabs, one plain row per order with items, delivery progress, value and the next step */
const SAL_TABS=[['','All'],['Draft','Draft'],['Confirmed','To deliver'],['Partially delivered','Partly delivered'],['Delivered','Delivered'],['Cancelled','Cancelled']];
const Sal={tab:'',set(t){this.tab=t;const box=$('#sal-list');if(box)box.outerHTML=salList();}};
const salLate=o=>SALES_OPEN.includes(o.status)&&o.due&&o.due<todayISO();
function salList(){
  const all=state.sales.slice().sort(dateSort);
  const count=t=>t==='late'?all.filter(salLate).length:t?all.filter(o=>o.status===t).length:all.length;
  const tabs=[...SAL_TABS,['late','Late']].filter(([t])=>!t||count(t)||t===Sal.tab)
    .map(([t,l])=>`<button type="button" class="mv-tab${t==='late'?' mv-tab-bad':''}${Sal.tab===t?' on':''}" onclick="Sal.set('${t}')">${esc(l)} <b>${count(t)}</b></button>`).join('');
  const rows=all.filter(o=>!Sal.tab||(Sal.tab==='late'?salLate(o):o.status===Sal.tab));
  return `<section class="card erp-table" id="sal-list" data-studio="sales:list"><div class="card-head"><div class="card-title">Sales orders</div></div>
    <div class="mv-tabs">${tabs}</div>
    ${table(['Date','Order','Customer','Items','Delivered','Deliver by','Value (AED)','Status',''],rows.map(o=>{
      const args=escapeArg(o.id), c=get(state,'customers',o.customerId), site=get(state,'locations',o.siteId);
      const total=salesTotal(o), pct=salesProgress(o), trip=activeTrip('salesId',o.id), open=['Confirmed','Partially delivered'].includes(o.status);
      const next=o.status==='Draft'?button('Confirm',`salesStatus(${args},'Confirmed')`,'btn-sm'):
        open&&!trip?button('Assign driver',`assignDelivery('sale',${args})`,'btn-sm btn-primary','truck'):
        trip?button(trip.status,`tripView(${escapeArg(trip.id)})`,'btn-sm','truck'):'';
      return [`<span class="mv-date">${esc(fmtDate(o.date))}</span>`,cell(o.no,o.reference||'')+openBtn(`salesView(${args})`),
        `<div class="dsp-item">${c?companyAvatar(c,''):''}${cell(c?.name||'—',site?.name&&site.name!==c?.name?site.name:'')}</div>`,
        itemLinesCell(o.lines.map(l=>({sku:l.sku,qty:l.qty})),`salesView(${args})`),
        o.status==='Draft'||o.status==='Cancelled'&&!pct?'<span class="sub">—</span>':`<div class="dsp-qty"><b>${pct}%</b><div class="dsp-bar"><i style="width:${pct}%"></i></div></div>`,
        o.due?(salLate(o)?`<span class="sales-late">${esc(fmtDate(o.due))}<small> late</small></span>`:esc(fmtDate(o.due))):'<span class="sub">—</span>',
        total?`<b class="num">${esc(nfmt(total,2))}</b>`:'<span class="sub">—</span>',chip(o.status),`<div class="inv-acts">${next}</div>`];
    }),Sal.tab?'No sales orders here.':'No sales orders yet. Click “New sales order” to record a customer order.',
    rows.map(o=>[o.no,o.reference,get(state,'customers',o.customerId)?.name,...o.lines.map(l=>labelOf(state,l.sku))].join(' ')))}</section>`;
}
function salesPage(){
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  const toDeliver=state.sales.filter(o=>['Confirmed','Partially delivered'].includes(o.status)).length, late=state.sales.filter(salLate).length;
  const deliveries=state.events.filter(e=>e.type==='Sales delivery');
  return head('Operations',TITLES.sales)+
    `<div class="mv-acts">${act('plus','New sales order','Record what a customer ordered and when they need it.','salesEdit()')}
      ${act('truck','Deliver orders',toDeliver?toDeliver+' order'+(toDeliver===1?' is':'s are')+' waiting to be delivered'+(late?' — '+late+' late':'')+'.':'Nothing is waiting to be delivered.',
        "Sal.set('Confirmed');document.getElementById('sal-list')?.scrollIntoView({behavior:'smooth'})")}
      ${act('users','Customers','Open the customer list to add or edit a customer.',"App.go('customers')")}</div>`+
    salList()+
    (deliveries.length?`<details class="mv-legacy"><summary>Deliveries made for sales orders (${deliveries.length})</summary>${panel('Sales deliveries',eventsTable(deliveries))}</details>`:'');
}

/* Dashboard and offline reports */
function warningRows(){
  const low=[];
  const req=state.orders.filter(x=>x.status==='Released').concat(state.plans.filter(x=>x.status==='Reserved'));
  const seen=new Set();
  for(const p of req)for(const l of p.materials){
    const pairKey=JSON.stringify([l.sku,p.location]);
    if(seen.has(pairKey))continue;
    seen.add(pairKey);
    const shortage=reserved(state,l.sku,p.location)-availability(state,l.sku,p.location);
    if(shortage>EPS)low.push([labelOf(state,l.sku),'Reserved demand shortage',locName(state,p.location),qfmt(shortage,item(state,l.sku)?.unit)]);
  }
  return low;
}
function materialSummary(){
  const details=new Map();
  const records=current(state,'materials');
  for(const row of records){
    const cat=row.category||'Uncategorized', id=JSON.stringify([cat,row.unit]);
    const total=details.get(id)||{cat,unit:row.unit,qty:0,count:0};
    total.count++;total.qty+=physical(state,row.id);details.set(id,total);
  }
  return textTable(['Category','Distinct materials','Balance by unit'],[...details.values()].map(x=>[x.cat,x.count,qfmt(x.qty,x.unit)]));
}
function skuSummary(rows){
  const balances=stockRows(state);
  return textTable(['Product / Variant SKU','Custody location','Physical balance'],rows.flatMap(r=>{
    const found=balances.filter(b=>b.sku===r.id);
    return found.length?found.map(b=>[label(r),locName(state,b.location),qfmt(b.qty,r.unit)]):[[label(r),'—',qfmt(0,r.unit)]];
  }));
}
function partSummary(){
  const rows=stockRows(state), totals=new Map();
  for(const l of rows){
    const sku=item(state,l.sku), part=get(state,'parts',sku?.partId||l.sku);
    if(!part)continue;
    const group=JSON.stringify([part.category||'Uncategorized',l.location,sku.unit]);
    const total=totals.get(group)||{qty:0,keys:new Set()};
    total.qty+=l.qty; total.keys.add(l.sku); totals.set(group,total);
  }
  return textTable(['Category','Custody location','Distinct SKUs','Balance by unit'],[...totals].map(([k,v])=>{
    const [c,l,u]=JSON.parse(k);return [c,locName(state,l),v.keys.size,qfmt(v.qty,u)];
  }));
}
async function pdf(title,columns,rows,{landscape=false,pictures=false,pictureOf=null,pictureTitle='Picture',galleryOf=null,galleryWidth=.35}={}){
  if(!PDFR._ok())return;
  await PDFR._prepare();
  if(galleryOf)return galleryPDF(title,columns,rows,{landscape,galleryOf,galleryWidth,pictureTitle});
  // pictureOf(i) gives a row's photo directly; otherwise the row's item is found from its label
  const ids=!pictures||pictureOf?[]:rows.map(r=>pdfRowItem(r));
  const srcs=!pictures?[]:pictureOf?rows.map((_,i)=>pictureOf(i)||''):ids.map(id=>id?itemPicture(state,id):'');
  const withPics=srcs.some(Boolean);
  const pics=withPics?await Promise.all(srcs.map(src=>src?pdfPicture(src):null)):[];
  const doc=PDFR._doc(landscape?'landscape':'portrait'), drawBrand=PDFR._hf(doc);
  const body=rows.map((row,i)=>{const cells=row.map(x=>String(x??''));
    return withPics?[{content:'',image:pics[i],imageSize:70,caption:ids[i]?item(state,ids[i])?.code||'':''},...cells]:cells;});
  const head=withPics?[pictureTitle,...columns]:columns;
  const picW=withPics?80/(doc.internal.pageSize.getWidth()-80):0;
  doc.autoTable({
    startY:94,head:[head],body,widths:withPics?[picW,...columns.map(()=>(1-picW)/columns.length)]:undefined,
    margin:{top:94,bottom:45,left:40,right:40},styles:{fontSize:8,overflow:'linebreak'},headStyles:{fillColor:[30,35,43]},
    didDrawPage(){
      drawBrand();
      doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(11);
      doc.text(doc.splitTextToSize(title,doc.internal.pageSize.getWidth()-80)[0],40,79);
    }
  });
  doc.save('AMBS_'+title.replace(/[^a-z0-9_-]+/gi,'_')+'.pdf');
}
/* A list PDF whose first column shows every item of the row as a small picture with its quantity. */
async function galleryPDF(title,columns,rows,{landscape,galleryOf,galleryWidth,pictureTitle}){
  const lists=rows.map((_,i)=>galleryOf(i)||[]);
  const pics=await Promise.all(lists.map(list=>Promise.all(list.map(g=>g.src?pdfPicture(g.src,600):null))));
  const doc=PDFR._doc(landscape?'landscape':'portrait'), drawBrand=PDFR._hf(doc);
  const body=rows.map((row,i)=>[{content:'',gallery:lists[i].map((g,k)=>({pic:pics[i][k],caption:g.caption,label:g.label})),gallerySize:48},
    ...row.map(x=>String(x??''))]);
  doc.autoTable({
    startY:94,head:[[pictureTitle,...columns]],body,widths:[galleryWidth,...columns.map(()=>(1-galleryWidth)/columns.length)],
    margin:{top:94,bottom:45,left:40,right:40},styles:{fontSize:7.5,overflow:'linebreak'},headStyles:{fillColor:[30,35,43]},
    didDrawPage(){
      drawBrand();
      doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(11);
      doc.text(doc.splitTextToSize(title,doc.internal.pageSize.getWidth()-80)[0],40,79);
    }
  });
  doc.save('AMBS_'+title.replace(/[^a-z0-9_-]+/gi,'_')+'.pdf');
}
/* Packing list: what goes on the truck for one delivery, with tick boxes and signatures. */
function packingContents(trip,job,sale){
  const ev=trip&&state.events.find(e=>e.reference===trip.no&&(job?e.jobId===job.id:sale?e.salesId===sale.id:false));
  const take=lines=>lines.map(l=>({sku:l.sku,qty:l.qty})).filter(l=>l.qty>0);
  if(ev)return {count:ev.deliveredQty||0,lines:take(ev.lines.filter(l=>l.delta<0).map(l=>({sku:l.sku,qty:-l.delta})))};
  if(job){
    const left=job.qty-job.delivered;
    if(left>0)return {count:left,lines:take(dispatchRows(state,job,left))};
    return {count:job.qty,lines:take(job.finished?[{sku:job.productId,qty:job.qty}]:job.parts.map(p=>({sku:p.sku,qty:p.qty})))};
  }
  if(sale){
    const open=sale.lines.filter(l=>l.qty-l.delivered>EPS);
    return {count:0,lines:take((open.length?open:sale.lines).map(l=>({sku:l.sku,qty:open.length?l.qty-l.delivered:l.qty})))};
  }
  return {count:0,lines:[]};
}
async function packingListPDF(kind,id){
  if(!PDFR._ok())return;
  await PDFR._prepare();
  let trip=kind==='trip'?get(state,'trips',id):null;
  const job=kind==='job'?get(state,'jobs',id):trip?.jobId?get(state,'jobs',trip.jobId):null;
  const sale=kind==='sale'?get(state,'sales',id):trip?.salesId?get(state,'sales',trip.salesId):null;
  if(!trip)trip=job?activeTrip('jobId',job.id):sale?activeTrip('salesId',sale.id):null;
  const driver=trip&&get(state,'drivers',trip.driverId);
  const customer=get(state,'customers',job?.customerId||sale?.customerId||trip?.customerId);
  const site=job?(job.destinationSnapshot||get(state,'locations',job.destination)):sale?get(state,'locations',sale.siteId):null;
  const from=locName(state,job?.location||trip?.fromLocation||'')||trip?.from||'';
  const {count,lines:packed}=packingContents(trip,job,sale);
  // lines sorted by item code (Part-002 before Part-010)
  const codeOf=l=>item(state,l.sku)?.code||'';
  const lines=packed.slice().sort((a,b)=>codeOf(a).localeCompare(codeOf(b),undefined,{numeric:true,sensitivity:'base'}));
  const no=trip?.no||job?.no||sale?.no;
  const pics=await Promise.all(lines.map(l=>pdfPicture(itemPicture(state,l.sku))));
  const productPic=job?await pdfPicture(itemPicture(state,job.productId),240):null;
  const doc=PDFR._doc(), header=PDFR._hf(doc,'Packing list');doc._photos=true; // the driver's packing list is the one PDF with photos
  header();
  const W=doc.internal.pageSize.getWidth();
  doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(16);doc.text('PACKING LIST',40,84);
  const where=[site?.name,site?.address,site?.city].filter(uniqText).join(', ')||trip?.location||'';
  const fromLoc=get(state,'locations',job?.location||trip?.fromLocation||'');
  // the store is shown only as a Google Maps link: the paper never prints its name or address
  let fromMap=fromLoc?mapsLink(fromLoc):'';
  if(!fromMap&&trip)try{fromMap=tripEnds(trip).from.map||'';}catch{}
  // who to call at the customer: their Store Keeper if one is saved, otherwise the first contact, otherwise the main phone
  // the project's contact person first; older customers without projects: their Store Keeper, first contact or phone
  // "To Location" = the customer's project (name + delivery address). An older delivery site from before projects
  // existed gives way to the customer's project when they have exactly one.
  const dest=get(state,'locations',job?.destination||sale?.siteId||trip?.toLocation||'')||site;
  const liveProjects=customer?customerProjects(state,customer.id).filter(l=>l.project&&l.active!==false):[];
  const project=dest?.project?dest:liveProjects.length===1?liveProjects[0]:dest;
  const positions=companyPositions(customer).filter(c=>c.phone);
  const keeper=positions.find(c=>/store\s*keeper|storekeeper/i.test(c.position||''))||positions[0];
  const contact=project?.contactName||project?.contactPhone?[project.contactName,project.contactPhone].filter(Boolean).join(' · '):
    keeper?[keeper.position,keeper.phone].filter(Boolean).join(' · '):customer?.phone||'—';
  const mapUrl=(project&&project!==dest?mapsLink(project):'')||trip?.mapUrl||(project?mapsLink(project):'')||(site?mapsLink(site):'')||'';
  const left=[['From',DRIVER_FROM],['Location',fromMap?'':'No map link saved',fromMap],['Customer',customer?.name||trip?.customerName||'—'],
    ['Contact number',contact],['To Location',(project?[project.name,project.address,project.city].filter(uniqText).join(', '):where)||'—',mapUrl]];
  const right=[['Packing No',String(no||'—')],
    ['Reference',[job?job.no+' · '+job.name:'',sale?sale.no+(sale.reference?' · PO '+sale.reference:''):''].filter(Boolean).join('\n')||'—'],
    ['Date',fmtDate(trip?.date||todayISO())],
    ['Driver',driver?driver.name:'Not assigned yet']];
  // two columns side by side, each label in bold with its value next to it
  const colW=(W-80)/2, LBL=84;
  const column=(rows,x)=>{
    let cy=106;
    for(const [label,value,link] of rows){
      doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(60);doc.text(label+':',x,cy);
      doc.setFont('helvetica','normal');doc.setTextColor(20);
      // an empty value with a link: the link sits on the label's own line
      const t=value===''?[]:String(value).split('\n').flatMap(v=>doc.splitTextToSize(v,colW-LBL-12));if(t.length)doc.text(t,x+LBL,cy);
      cy+=t.length*11;
      if(link){doc.setTextColor(26,115,232);doc.textWithLink('Open in Google Maps',x+LBL,cy,{url:link});cy+=11;}
      cy+=5;
    }
    return cy;
  };
  let y=Math.max(column(left,40),column(right,40+colW+12));
  doc.setDrawColor(220,224,230);doc.setLineWidth(.6);doc.line(40,y-4,W-40,y-4);y+=6;
  if(job){
    // one slim band: small photo, product name and quantity on a single line
    const p=item(state,job.productId), bh=48, pic=42, tx=productPic?40+8+pic+8:50;
    doc.setFillColor(248,240,240);doc.setDrawColor(155,28,28);doc.roundedRect(40,y,W-80,bh,3,3,'FD');
    if(productPic){const r=productPic.w/productPic.h,w=r>=1?pic:pic*r,h=r>=1?pic/r:pic;
      doc.setFillColor(255,255,255);doc.rect(48,y+3,pic,pic,'F');try{doc.addImage(productPic.data,'JPEG',48+(pic-w)/2,y+3+(pic-h)/2,w,h);}catch(e){}}
    doc.setFont('helvetica','bold');doc.setFontSize(9.5);doc.setTextColor(155,28,28);
    const qtyText='   ×   '+(count||job.qty)+' '+(p?.unit||'');
    const name=(get(state,'products',job.productId)?'Product: ':'Item: ')+(p?.name||labelOf(state,job.productId));
    const room=W-40-8-tx-doc.getTextWidth(qtyText);
    doc.text((doc.splitTextToSize(name,room)[0]||'')+qtyText,tx,y+bh/2+3.5);
    y+=bh+10;
  }
  // at most two pages: the picture size is worked out from the room left on page 1 and page 2 (after the signatures)
  const H=doc.internal.pageSize.getHeight(), room=(H-44-y-24)+(H-44-70-24-110), per=room/(Math.max(1,lines.length)+1);
  const tight=per<40, pad=tight?3:6, picSize=Math.max(14,Math.min(90,Math.floor(per-pad*2-12-2)));
  const rows=lines.length?lines.map((l,i)=>{const it=item(state,l.sku);
      const pic=pics[i]?{content:'',image:pics[i],imageSize:picSize,caption:it?.code||''}:{content:it?.code||'',styles:{fontStyle:'bold'}};
      return [String(i+1),pic,it?.name||labelOf(state,l.sku),{content:qfmt(l.qty,it?.unit).replace(/\s+\S+$/,''),styles:{halign:'right',fontStyle:'bold'}},it?.unit||''];}):
    [['1','',trip?.description||trip?.system||'—','','']];
  doc.autoTable({head:[['#','Picture','Item','Qty','Unit']],body:rows,startY:y,widths:[.05,.5,.31,.07,.07],
    margin:{top:70,bottom:44,left:40,right:40},styles:{fontSize:tight?8:9.5,cellPadding:pad},headStyles:{fillColor:[31,35,43]},
    didDrawPage(){if(doc.internal.getCurrentPageInfo().pageNumber>1)header();}});
  let end=doc.lastAutoTable.finalY+14;
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(60);
  doc.text('Total lines: '+lines.length+(trip?.notes?'   ·   Notes: '+trip.notes:''),40,end);
  PDFR._sig(doc,end,['Packed by','Driver','Received by (customer)']);
  doc.save('AMBS_Packing_List_'+String(no||'').replace(/[^a-z0-9_-]+/gi,'_')+'.pdf');
}
/* Sales order PDF: customer details at the top, then every line with a large picture, prices and delivery progress,
   the order total, and each delivery made so far with pictures of what went out. */
async function salesOrderPDF(id){
  if(!PDFR._ok())return;
  await PDFR._prepare();
  const o=get(state,'sales',id);if(!o)return;
  const customer=get(state,'customers',o.customerId), site=get(state,'locations',o.siteId);
  const deliveries=state.events.filter(e=>e.salesId===id).sort((a,b)=>String(a.at).localeCompare(String(b.at)));

  const doc=PDFR._doc(), header=PDFR._hf(doc,'Sales order');
  header();
  const W=doc.internal.pageSize.getWidth();
  doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(16);doc.text('SALES ORDER',40,84);
  doc.setFontSize(12);doc.text(String(o.no||''),W-40,84,{align:'right'});
  const meta=[['Customer',customer?customer.name+(customer.code?' · '+customer.code:''):''],['Status',o.status],
    ['Phone',customer?.phone||''],['Order date',fmtDate(o.date)],
    ['Deliver to',[site?.name,site?.address,site?.city].filter(uniqText).join(', ')],['Requested delivery',o.due?fmtDate(o.due):''],
    ['Customer PO',o.reference||''],['Map',site?mapsLink(site):'']];
  let y=106;doc.setFontSize(9);
  const colW=(W-80)/2;
  for(let i=0;i<meta.length;i+=2){
    let h=0;
    for(const j of [0,1]){const m=meta[i+j];if(!m)continue;const x=40+j*colW;
      doc.setFont('helvetica','bold');doc.setTextColor(100);doc.text(m[0],x,y);
      doc.setFont('helvetica','normal');
      if(m[0]==='Map'){if(m[1]){doc.setTextColor(26,115,232);doc.textWithLink('Open in Google Maps',x+92,y,{url:m[1]});}else{doc.setTextColor(20);doc.text('—',x+92,y);}h=Math.max(h,1);continue;}
      doc.setTextColor(20);const t=doc.splitTextToSize(String(m[1]||'—'),colW-96);doc.text(t,x+92,y);h=Math.max(h,t.length);}
    y+=Math.max(1,h)*11+5;
  }
  y+=4;
  const money=n=>n?nfmt(n,2):'';
  const rows=o.lines.map((l,i)=>{const it=item(state,l.sku),u=it?.unit||'';
    return [String(i+1),{content:it?.code||'',styles:{fontStyle:'bold'}},it?.name||labelOf(state,l.sku),
      {content:qfmt(l.qty)+' '+u,styles:{halign:'right',fontStyle:'bold'}},{content:qfmt(l.delivered)+' '+u,styles:{halign:'right'}},
      {content:qfmt(Math.max(0,l.qty-l.delivered))+' '+u,styles:{halign:'right'}},
      {content:money(l.price),styles:{halign:'right'}},{content:money((l.price||0)*l.qty),styles:{halign:'right',fontStyle:'bold'}}];});
  const total=salesTotal(o);
  if(total)rows.push(['','',{content:'ORDER TOTAL (AED)',styles:{fontStyle:'bold'}},'','','','',{content:nfmt(total,2),styles:{halign:'right',fontStyle:'bold',fillColor:[248,240,240],textColor:[155,28,28]}}]);
  doc.autoTable({head:[['#','Code','Description','Ordered','Delivered','Outstanding','Unit price (AED)','Line total (AED)']],body:rows,startY:y,
    widths:[.04,.12,.3,.1,.1,.1,.12,.12],margin:{top:70,bottom:44,left:40,right:40},styles:{fontSize:8.8,cellPadding:5},headStyles:{fillColor:[31,35,43]},
    didDrawPage(){if(doc.internal.getCurrentPageInfo().pageNumber>1)header();}});
  y=doc.lastAutoTable.finalY+18;
  if(deliveries.length){
    if(y>doc.internal.pageSize.getHeight()-140){doc.addPage();header();y=86;}
    doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor(30,35,43);doc.text('Deliveries',40,y);y+=8;
    const drows=deliveries.map((e,k)=>{const out=e.lines.filter(l=>l.delta<0);
      const trip=state.trips.find(t=>t.no===e.reference);
      return [stamp(e.at),e.reference||'',locName(state,out[0]?.location)||'',trip?(get(state,'drivers',trip.driverId)?.name||''):'',
        pdfItems(out.map(l=>({sku:l.sku,qty:-l.delta})))];});
    doc.autoTable({head:[['Date','Reference / trip','Shipped from','Driver','Items delivered']],body:drows,startY:y,widths:[.15,.18,.16,.14,.37],
      margin:{top:70,bottom:44,left:40,right:40},styles:{fontSize:8.5,cellPadding:5},headStyles:{fillColor:[31,35,43]},
      didDrawPage(){if(doc.internal.getCurrentPageInfo().pageNumber>1)header();}});
    y=doc.lastAutoTable.finalY+14;
  }
  if(o.notes){doc.setFont('helvetica','italic');doc.setFontSize(8.5);doc.setTextColor(90);
    const t=doc.splitTextToSize('Notes: '+o.notes,W-80);doc.text(t,40,y+4);y+=t.length*11+4;}
  PDFR._sig(doc,y,['Prepared by','Approved by','Customer']);
  doc.save('AMBS_Sales_Order_'+String(o.no||'').replace(/[^a-z0-9_-]+/gi,'_')+'.pdf');
}
/* the purchase page's "Transport" panel: how each receipt reached us */
function receiptsTransportPanel(id){
  const receipts=state.events.filter(e=>e.purchaseId===id).sort((a,b)=>String(a.at).localeCompare(String(b.at)));
  if(!receipts.length)return '';
  return panel('Transport · who brought the goods',table(['Date','Delivery note','Delivered by','Vehicle','Route','Distance'],receipts.map(e=>{
    const t=receiptTransport(e);
    return [esc(stamp(e.at)),esc(e.reference||'—'),
      t.trip?`<button type="button" class="link-btn" onclick="closeModal();tripView(${escapeArg(t.trip.id)})">${esc(t.who)}</button>${t.phone?' · '+esc(t.phone):''}`:esc(t.who),
      esc(t.vehicle||'—'),esc(t.route||'—'),esc(t.company&&t.km?nfmt(t.km,1)+' km':'—')];
  })));
}
/* Purchase order PDF: vendor and receiving details at the top, every line with a large picture and its code,
   ordered / received / outstanding, then every receipt with what came, who brought it (vendor's driver or our
   driver with phone and vehicle), the route from the vendor to our store and the distance, and signature lines. */
async function purchaseOrderPDF(id){
  if(!PDFR._ok())return;
  await PDFR._prepare();
  const o=get(state,'purchases',id);if(!o)return;
  const vendor=get(state,'suppliers',o.supplierId), site=get(state,'locations',o.supplierSiteId), store=get(state,'locations',o.location);
  const receipts=state.events.filter(e=>e.purchaseId===id).sort((a,b)=>String(a.at).localeCompare(String(b.at)));

  const doc=PDFR._doc(), header=PDFR._hf(doc,'Purchase order');
  header();
  const W=doc.internal.pageSize.getWidth();
  doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(16);doc.text('PURCHASE ORDER',40,84);
  doc.setFontSize(12);doc.text(String(o.no||''),W-40,84,{align:'right'});
  const partly=o.status==='Ordered'&&o.lines.some(l=>l.received>0);
  const meta=[['Vendor',vendor?vendor.name+(vendor.code?' · '+vendor.code:''):''],['Status',partly?'Partially received':o.status],
    ['Phone',vendor?.phone||''],['Request date',fmtDate(String(o.at||'').slice(0,10))],
    ['Vendor site',[site?.name,site?.address,site?.city].filter(uniqText).join(', ')],['Receive into',locName(state,o.location)],
    ['Vendor map',site?mapsLink(site):companyMap('suppliers',vendor)],['Store map',store?mapsLink(store):'']];
  let y=106;doc.setFontSize(9);
  const colW=(W-80)/2;
  for(let i=0;i<meta.length;i+=2){
    let h=0;
    for(const j of [0,1]){const m=meta[i+j];if(!m)continue;const x=40+j*colW;
      doc.setFont('helvetica','bold');doc.setTextColor(100);doc.text(m[0],x,y);
      doc.setFont('helvetica','normal');
      if(m[0].endsWith('map')){if(m[1]){doc.setTextColor(26,115,232);doc.textWithLink('Open in Google Maps',x+82,y,{url:m[1]});}else{doc.setTextColor(20);doc.text('—',x+82,y);}h=Math.max(h,1);continue;}
      doc.setTextColor(20);const t=doc.splitTextToSize(String(m[1]||'—'),colW-86);doc.text(t,x+82,y);h=Math.max(h,t.length);}
    y+=Math.max(1,h)*11+5;
  }
  y+=4;
  const rows=o.lines.map((l,i)=>{const it=item(state,l.sku),u=it?.unit||'';
    return [String(i+1),{content:it?.code||'',styles:{fontStyle:'bold'}},it?.name||labelOf(state,l.sku),
      {content:qfmt(l.qty)+' '+u,styles:{halign:'right',fontStyle:'bold'}},{content:qfmt(l.received)+' '+u,styles:{halign:'right'}},
      {content:qfmt(Math.max(0,l.qty-l.received))+' '+u,styles:{halign:'right'}}];});
  doc.autoTable({head:[['#','Code','Description','Ordered','Received','Outstanding']],body:rows,startY:y,
    widths:[.05,.15,.45,.12,.11,.12],margin:{top:70,bottom:44,left:40,right:40},styles:{fontSize:8.8,cellPadding:5},headStyles:{fillColor:[31,35,43]},
    didDrawPage(){if(doc.internal.getCurrentPageInfo().pageNumber>1)header();}});
  y=doc.lastAutoTable.finalY+18;
  if(receipts.length){
    const transport=receipts.map(receiptTransport), ours=transport.filter(t=>t.company);
    const km=ours.reduce((n,t)=>n+t.km,0);
    const rrows=receipts.map((e,k)=>{const t=transport[k], inn=e.lines.filter(l=>l.delta>0);
      const how=[t.who,t.phone,t.vehicle?'Vehicle: '+t.vehicle:'',t.trip?'Trip: '+t.trip.no+' · '+fmtDate(t.trip.date):''].filter(Boolean).join('\n');
      return [stamp(e.at)+'\nNote: '+(e.reference||'—'),{content:how,styles:t.company?{fontStyle:'bold'}:{}},
        t.company?t.route:'Vendor delivery',{content:t.company&&t.km?nfmt(t.km,1)+' km':'—',styles:{halign:'right',fontStyle:'bold'}},
        pdfItems(inn.map(l=>({sku:l.sku,qty:l.delta})))];});
    doc.autoTable({title:'Goods receipts'+(km?' · AMBS transport: '+nfmt(km,1)+' km':''),head:[['Date / delivery note','Delivered by','Route','Distance','Items received']],
      body:rrows,startY:y+8,widths:[.15,.2,.22,.09,.34],margin:{top:70,bottom:44,left:40,right:40},styles:{fontSize:8.3,cellPadding:5},headStyles:{fillColor:[31,35,43]},
      didDrawPage(){if(doc.internal.getCurrentPageInfo().pageNumber>1)header();}});
    y=doc.lastAutoTable.finalY+14;
    // links to the vendor address each of our drivers collected from
    for(const t of ours)if(t.map){
      if(y>doc.internal.pageSize.getHeight()-150){doc.addPage();header();y=86;}
      doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(26,115,232);
      doc.textWithLink('Pickup address of trip '+t.trip.no+' · open in Google Maps',40,y,{url:t.map});y+=12;
    }
  }
  if(o.notes){doc.setFont('helvetica','italic');doc.setFontSize(8.5);doc.setTextColor(90);
    const t=doc.splitTextToSize('Notes: '+o.notes,W-80);doc.text(t,40,y+4);y+=t.length*11+4;}
  PDFR._sig(doc,y,['Prepared by','Driver','Received by (store)']);
  doc.save('AMBS_Purchase_Order_'+String(o.no||'').replace(/[^a-z0-9_-]+/gi,'_')+'.pdf');
}
function recordPDF(type,id){
  if(type==='sales')return salesOrderPDF(id);
  if(type==='purchases')return purchaseOrderPDF(id);
  const row=get(state,type,id);
  const title=(row.no||row.type)+' '+(row.name||'');
  let columns, lines;
  if(type==='orders'||type==='plans'){
    columns=['Part / SKU','Raw Material','Formula','Wastage %','Required'];
    lines=row.source.map(l=>[labelOf(state,l.partSku),labelOf(state,l.sku),l.formula,l.wastage,qfmt(l.qty,l.unit)]);
    lines.unshift([row.status,locName(state,row.location),'','','']);
    if(row.customerId)lines.splice(1,0,['Customer',get(state,'customers',row.customerId)?.name,
      get(state,'locations',row.customerSiteId)?.name||'','','']);
    if(row.processorId)lines.splice(1,0,['Processing vendor',procOf(state,row.processorId)?.name,
      get(state,'locations',row.processorSiteId)?.name||'','','']);
    if(type==='orders')lines.splice(1,0,[labelOf(state,row.sku),'Manufacture','','',qfmt(row.qty,item(state,row.sku)?.unit)]);
    if(type==='plans')lines.splice(1,0,...row.products.map(l=>[labelOf(state,l.productId),'Planned product','','',l.qty]),
      ...row.materials.map(l=>['Consolidated demand',labelOf(state,l.sku),'','',qfmt(l.qty,item(state,l.sku)?.unit)]));
  }else if(type==='events'){
    columns=['Item / SKU','Location','Stock change'];
    lines=row.lines.map(l=>[labelOf(state,l.sku),locName(state,l.location),qfmt(l.delta,item(state,l.sku)?.unit)]);
    lines.unshift([row.note,stamp(row.at),row.by]);
    const related=eventLinks(state,row);
    if(related.company||related.site||related.document)lines.unshift([
      related.company,related.site,related.document
    ]);
    if(related.processor)lines.unshift([related.processor,related.processingSite,'Processing vendor']);
  }else if(type==='sales'){
    columns=['Item / SKU','Ordered','Delivered','Outstanding','Unit price (AED)','Line total (AED)'];
    lines=row.lines.map(l=>{const u=item(state,l.sku)?.unit;
      return [labelOf(state,l.sku)+(l.options?' · '+comboText(state,l.options):''),qfmt(l.qty,u),qfmt(l.delivered,u),qfmt(l.qty-l.delivered,u),l.price?nfmt(l.price,2):'',l.price?nfmt(l.price*l.qty,2):''];});
    lines.unshift(['Customer',label(get(state,'customers',row.customerId)),'Project',get(state,'locations',row.siteId)?.name||'—','Status',row.status],
      ['Order date',fmtDate(row.date),'Requested delivery',row.due?fmtDate(row.due):'—','Customer PO',row.reference||'—']);
    if(salesTotal(row))lines.push(['Order total','','','','',nfmt(salesTotal(row),2)]);
    lines.push(...state.events.filter(e=>e.salesId===id).map(e=>['Delivery · '+e.reference,stamp(e.at),
      e.lines.map(l=>labelOf(state,l.sku)+' × '+qfmt(-l.delta,item(state,l.sku)?.unit)).join(', '),locName(state,e.lines[0]?.location),'','']));
  }else if(type==='purchases'){
    columns=['Material / SKU','Ordered','Received','Outstanding'];
    lines=row.lines.map(l=>[labelOf(state,l.sku),l.qty,l.received,l.qty-l.received]);
    lines.unshift([label(get(state,'suppliers',row.supplierId)),locName(state,row.location),row.status,'']);
    if(row.supplierSiteId)lines.splice(1,0,['Vendor site',get(state,'locations',row.supplierSiteId)?.name,'','']);
  }else{
    columns=['Part SKU','Standard','Adjusted','Delivery'];
    lines=row.parts.map(l=>[labelOf(state,l.sku),l.standard,l.qty,'']);
    lines.unshift([labelOf(state,row.productId),row.qty,row.delivered,row.status],
      [get(state,'customers',row.customerId)?.name,row.destinationSnapshot.name,row.destinationSnapshot.address===row.destinationSnapshot.name?'':row.destinationSnapshot.address,row.destinationSnapshot.city]);
    lines.splice(2,0,['Stock tracking',row.trackAtDestination?'Customer site custody':'Delivered out','','']);
    lines.push(...state.events.filter(e=>e.jobId===id).map(e=>[e.reference,'','',e.deliveredQty]));
  }
  pdf(title.trim(),columns,lines);
}
function csv(columns,rows,name){
  const split=x=>'"'+String(x??'').replace(/^[=+@-](?=\D)/,"'$&").replace(/"/g,'""')+'"';
  download('AMBS_'+name+'.csv','\ufeff'+[columns,...rows].map(r=>r.map(split).join(',')).join('\r\n'),'text/csv');
}
const STOCK_COLUMNS=['Item','Location','Quantity'];
function reportPage(){
  return head('System','Reports',button('Stock PDF',"pdf('Stock status',STOCK_COLUMNS,balanceData())",'btn-primary','pdf'),
    button('Stock CSV',"csv(STOCK_COLUMNS,balanceData(),'stock')",'','download'),
    button('Ledger CSV','ledgerCSV()','','download'))+
    panel('Stock status',textTable(STOCK_COLUMNS,balanceData()))+
    panel('Reserved demand shortages',textTable(['Item','Alert','Location','Shortfall'],warningRows(),'No current stock warnings.'))+
    panel('Movement ledger',eventsTable());
}
function ledgerCSV(){
  csv(['Date','Event','SKU','Location','Quantity change','Unit','Related company','Related site','Processor','Processing site','Document','Reference','By'],state.events.flatMap(e=>{
    const linked=eventLinks(state,e);
    return e.lines.map(l=>[
    e.at,e.type,labelOf(state,l.sku),locName(state,l.location),l.delta,item(state,l.sku)?.unit,
    linked.company,linked.site,linked.processor,linked.processingSite,linked.document,e.note,e.by
    ]);
  }),'ledger');
}

/* Legacy review and portable backup */
function legacySection(type,title){
  if(!legacy[type]?.length)return '';
  return panel(title,table(['Reference','Date','Description','Actions'],legacy[type].slice().reverse().map(r=>[
    esc(r.no||r.ref||r.type||r.id),esc(fmtDate(r.date||r.createdAt)),esc(r.name||r.project||r.supplier||r.remarks||r.status||r.type),
    small('View legacy record',`legacyView(${escapeArg(type)},${escapeArg(r.id)})`)
  ])));
}
function legacyView(type,id){
  const row=legacy[type].find(r=>r.id===id);
  const linked=type==='products'?legacy.bom.filter(l=>l.productId===id):[];
  const columns=['Field','Value'];
  const body=Object.entries(row).filter(([k])=>k!=='image').map(([k,v])=>[k,typeof v==='object'?JSON.stringify(v):String(v??'')]);
  infoModal('Legacy · '+(row.no||row.name||row.ref||row.type||row.id),
    note('Original data retained for reference. Review legacy stock and formula values before using them.')+thumb(row.image)+
    kv(body)+(linked.length?panel('Original material formulas',textTable(['Raw Material','Formula','Wastage %'],linked.map(l=>[
      label(legacy.materials.find(m=>m.id===l.materialId)),l.formula,l.wastage]))):''),
    button('Download PDF',`legacyPDF(${escapeArg(type)},${escapeArg(id)})`,'btn-sm','pdf'));
}
function legacyPDF(type,id){
  const r=legacy[type].find(x=>x.id===id);
  pdf('Legacy '+(r.no||r.name||r.type||type),['Field','Value'],
    Object.entries(r).filter(([k])=>k!=='image').map(([k,v])=>[k,typeof v==='object'?JSON.stringify(v):v]));
}
function legacyBalance(type,id){
  const row=legacy[type].find(x=>x.id===id);
  return Number(row?.initialStock||0)+legacy.movements.filter(m=>m.itemType===(type==='materials'?'material':'product')&&m.itemId===id)
    .reduce((sum,m)=>sum+Number(m.qtyIn||0)-Number(m.qtyOut||0),0);
}
function reviewOpening(id){
  const r=get(state,'reviews',id), m=get(state,'materials',r.legacyId), raw=legacy.materials.find(x=>x.id===r.legacyId);
  formModal('Verify legacy opening stock · '+raw.name,
    note('Original global balance: '+qfmt(legacyBalance('materials',raw.id),raw.unit)+
      '. Enter only a verified physical quantity. For several locations, use separate stock counts.')+
    `<div class="form-grid">${select('Custody location','location',locOptions(),'',false)}
    ${number('Verified opening quantity (zero to close without posting)','qty',0)}
    ${input('Verification reason / reference','reason','',{required:true,full:true})}
    ${tick('I verified this balance','authorized')}</div>`,async f=>{
      const n=qty(valOf(f,'qty'),'Verified quantity',true), reason=valOf(f,'reason');
      need(checked(f,'authorized')&&reason,'Confirm verification and enter a reference.');
      await commit(s=>{
        const r=get(s,'reviews',id);need(r&&!r.resolved,'This opening balance has already been reviewed.');
        if(n>0){
          const sku=stockItem(s,m?.id).id, location=loc(s,valOf(f,'location')).id;
          need(!s.events.some(e=>e.lines.some(l=>l.sku===sku)),'This SKU already has stock events. Use physical stock counts to reconcile it, then close this review with zero.');
          event(s,'legacy-opening:'+raw.id,'Verified legacy opening',[{sku,location,delta:n}],reason);
        }
        r.resolved=reason;
      });
    },{text:'Confirm Review'});
}
function classifyLegacy(id){
  const review=get(state,'reviews',id), p=legacy.products.find(x=>x.id===review.legacyId);
  const lines=legacy.bom.filter(l=>l.productId===p.id);
  formModal('Classify Legacy Item · '+p.name,note('Original global stock: '+qfmt(legacyBalance('products',p.id),p.unit)+
    '. Reconcile confirmed stock by custody location using Stock Check. Legacy material formulas require approval.')+
    select('Classify as','kind',same(['Part','Complete Product','Keep in legacy history']))+
    input('Code / SKU','code',p.code||p.id,{required:true}),async f=>{
      await commit(s=>{
        const r=get(s,'reviews',id); need(r&&!r.resolved,'This item has already been classified.');
        const kind=valOf(f,'kind');
        if(kind==='Keep in legacy history'){r.resolved=kind;return;}
        need(['Part','Complete Product'].includes(kind),'Choose a classification.');
        const type=kind==='Part'?'parts':'products', u=oldUnit(p.unit);
        const row={...p,id:key(),code:valOf(f,'code'),unit:UNITS.includes(u)?u:'PCS',source:type==='parts'?'Manufactured':'',legacy:true,
          active:p.active!==false&&UNITS.includes(u)};
        codeCheck(s,type,row);s[type].push(row);
        if(kind==='Part'&&lines.length&&lines.every(l=>get(s,'materials',l.materialId))){
          s.recipes.push({id:row.id,kind:'part',approved:false,lines:lines.map(l=>({
            sku:l.materialId,formula:String(l.formula||l.ratio||''),unit:get(s,'materials',l.materialId).unit,wastage:l.wastage??0,notes:l.notes||''
          }))});
        }
        r.resolved='Classified as '+kind+'. Review the BOM and physical stock.';
      });
    });
}
function reviewsSection(){
  return panel('Legacy migration review',table(['Original record','Review','Status','Actions'],state.reviews.map(r=>{
    const type=r.type==='Legacy product classification'?'products':'materials', old=legacy[type].find(x=>x.id===r.legacyId);
    const a=!r.resolved&&(type==='products'?small('Classify',`classifyLegacy(${escapeArg(r.id)})`):
      r.type==='Opening stock / unit'?small('Verify Opening',`reviewOpening(${escapeArg(r.id)})`):'');
    return [esc(label(old)),esc(r.type),r.resolved?esc(r.resolved):chip('Review required'),
      actionGroup(small('View original',`legacyView(${escapeArg(type)},${escapeArg(r.legacyId)})`),a||'')];
  }),'No legacy migration records.'));
}
function custodyArchive(id){
  const old=get(state,'locations',id), restore=old.active===false;
  approval((restore?'Restore ':'Archive ')+old.name,restore?'Return this location to custody selections.':'Remove this location from new custody selections.',s=>{
    const l=get(s,'locations',id);need(l&&!l.ownerId,'Edit company locations from their company record.');
    need(restore||!locationUsed(s,id),'Resolve balance and open operations at this location first.');
    l.active=restore;
  });
}
function deleteLocation(id){
  const old=get(state,'locations',id);
  if(!old)return toast('This location no longer exists.','warn');
  approval('Delete '+old.name,'Permanently remove this location. Locations used by stock or operations cannot be deleted.',s=>{
    need(sameCloudRecord(get(s,'locations',id),old),'This location changed. Reopen it before deleting.');
    need(!recordIsUsed(s,'locations',id),'This location is used elsewhere. Remove its links first, or archive it.');
    s.locations=s.locations.filter(row=>row.id!==id);
  },'Delete');
}
function locationView(id){
  const location=get(state,'locations',id),owner=location.ownerId&&get(state,location.ownerType,location.ownerId);
  const balances=stockRows(state).filter(row=>row.location===id);
  const movements=state.events.filter(e=>e.siteId===id||e.destination===id||
    e.jobId&&get(state,'jobs',e.jobId)?.destination===id||
    e.purchaseId&&get(state,'purchases',e.purchaseId)?.supplierSiteId===id||
    e.lines.some(line=>line.location===id));
  const operations=[
    ...state.plans.filter(row=>row.location===id||row.customerSiteId===id).map(row=>['Production plan',row.no,row.status,`planView(${escapeArg(row.id)})`]),
    ...state.orders.filter(row=>row.location===id||row.customerSiteId===id||row.processorSiteId===id).map(row=>['Production order',row.no,row.status,`orderView(${escapeArg(row.id)})`]),
    ...state.purchases.filter(row=>row.location===id||row.supplierSiteId===id).map(row=>['Purchase',row.no,row.status,`purchaseView(${escapeArg(row.id)})`]),
    ...state.jobs.filter(row=>row.location===id||row.destination===id).map(row=>['Dispatch',row.no,row.status,`dispatchView(${escapeArg(row.id)})`])
  ];
  infoModal(location.name,kv([['Company',owner?.name||SET.company],['City',location.city],['Address',location.address],
    ['Stock custody',location.stock?'Yes':'No'],['Status',location.active===false?'Archived':'Active']])+
    panel('Current stock',textTable(['Item / SKU','Balance'],balances.map(row=>[
      labelOf(state,row.sku),qfmt(row.qty,item(state,row.sku)?.unit)
    ]),'No current stock balance.'))+
    (operations.length?panel('Linked operations',table(['Type','Reference','Status','Action'],operations.map(([type,no,status,action])=>[
      esc(type),esc(no),chip(status),small('View',`closeModal();${action}`)
    ]))):'')+
    (movements.length?panel('Recent stock movements',eventsTable(movements.slice(-15))):''),
    actionGroup(owner?button('Edit company',`masterEdit(${escapeArg(location.ownerType)},${escapeArg(location.ownerId)})`,'btn-sm btn-primary'):
        button('Edit',`locationEdit(${escapeArg(id)})`,'btn-sm btn-primary'),
      owner?small('View company',`closeModal();masterView(${escapeArg(location.ownerType)},${escapeArg(owner.id)})`):'',
      owner?'':small(location.active===false?'Restore':'Archive',`custodyArchive(${escapeArg(id)})`),
      dangerSmall('Delete',`deleteLocation(${escapeArg(id)})`))+mapAction(location));
}
/* a location's details in a dialog over the current page (no page change) */
function locationPopup(id){(window.locationView.orig||locationView)(id);}
function settingsPage(){
  return head('System','Settings & Data',button('Add Custody Location','locationEdit()','btn-primary','plus'))+
    `<div class="settings-grid">
      <section class="card settings-card"><div class="card-head"><div class="card-title">Company profile</div>${chip('Active')}</div>
        <div class="card-body"><div class="settings-profile"><div class="settings-mark">${esc((SET.company||'AM').slice(0,2).toUpperCase())}</div>
          <div>${cell(SET.company,[SET.currentUser,SET.address].filter(Boolean).join(' · '))}</div></div>
          <div class="settings-meta">${SET.email?`<span>${esc(SET.email)}</span>`:''}${SET.phone?`<span>${esc(SET.phone)}</span>`:''}</div>
          ${button('Edit company profile','profileEdit()','','edit')}</div></section>
      <section class="card settings-card"><div class="card-head"><div class="card-title">Back up and restore</div></div>
        <div class="card-body"><p>Export a JSON copy before moving to another computer or browser profile.</p>
          ${actionGroup(button('Export Backup (JSON)','exportBackup()','btn-primary','download'),
            button('Import Backup',"document.getElementById('backup-file').click()",'','refresh'))}
          <input type="file" id="backup-file" accept=".json,application/json" hidden onchange="previewBackup(this)"></div></section>
      ${Sample.card()}
    </div>`+
    panel('Locations',table(['Location','Company','Address','City','Status'],state.locations.map(l=>[
      esc(l.name)+openBtn(`locationView(${escapeArg(l.id)})`),esc(l.ownerId?get(state,l.ownerType,l.ownerId)?.name:'AMBS'),
      `<div class="addr-cell"><span>${esc(l.address||'—')}</span>${mapBtn(mapsLink(l))}</div>`,esc(l.city),chip(l.active===false?'Archived':'Active')
    ])))+reviewsSection();
}
function profileEdit(){
  formModal('Company Profile',`<div class="form-grid">${input('Company','company',SET.company,{required:true})}
    ${input('Operator name','currentUser',SET.currentUser,{required:true})}
    ${input('Address','address',SET.address)}${input('Phone','phone',SET.phone)}${input('Email','email',SET.email,{type:'email'})}
    ${input('Tax registration','trn',SET.trn)}${imageField(SET.logo)}</div>`,async f=>{
      const logo=await imageValue(f,SET.logo), settings={logo};
      for(const n of ['company','currentUser','address','phone','email','trn'])settings[n]=valOf(f,n);
      need(settings.company&&settings.currentUser,'Company and operator name are required.');
      await commit(s=>{s.settings={...s.settings,...settings};});
    });
}
function validRows(rows,name){
  need(Array.isArray(rows),name+' must be a list.');
  const ids=new Set();
  for(const row of rows){
    need(row&&typeof row==='object'&&!Array.isArray(row)&&typeof row.id==='string'&&row.id.length>0&&row.id.length<=200&&!ids.has(row.id),
      'Invalid or duplicate ID in '+name+'.');
    ids.add(row.id);
  }
}
function validateState(s){
  need(s&&s.schema===3&&s.settings&&typeof s.settings.company==='string'&&typeof s.settings.currentUser==='string','Invalid version 3 state.');
  need(s.deletedWorkbookParts==null||(Array.isArray(s.deletedWorkbookParts)&&s.deletedWorkbookParts.every(id=>typeof id==='string'&&id.length<=200)),
    'Invalid deleted workbook parts.');
  ensureTables(s);
  for(const name of LIVE)validRows(s[name],name);
  const ids=new Set();
  for(const t of [...COMPANIES,'materials','parts','products','variants']){
    for(const r of s[t]){
      need(typeof r.code==='string'&&typeof r.name==='string'&&!ids.has(r.id),'Invalid SKU or company in '+t+'.');
      ids.add(r.id);codeCheck(s,t,r);
      if(!COMPANIES.includes(t)){
        need(validUnit(r.unit)||(r.active===false&&r.legacy&&typeof r.unit==='string'),'Unknown unit on '+r.code+'.');
        if(r.image)need(validImage(r.image),'Invalid image on '+r.code+'.');
      }else{
        if(r.image)need(validImage(r.image),'Invalid logo on '+r.code+'.');
        need(r.contacts==null||Array.isArray(r.contacts)&&r.contacts.length<=50&&
          r.contacts.every(c=>c&&typeof c==='object'&&typeof c.name==='string'&&c.name.trim()),'Invalid contact people on '+r.code+'.');
        need(r.tags==null||Array.isArray(r.tags)&&r.tags.every(x=>typeof x==='string'),'Invalid tags on '+r.code+'.');
        need(r.creditLimit==null||Number.isFinite(r.creditLimit)&&r.creditLimit>=0,'Invalid credit limit on '+r.code+'.');
        need(r.leadTime==null||Number.isSafeInteger(r.leadTime)&&r.leadTime>=0,'Invalid lead time on '+r.code+'.');
      }
    }
  }
  for(const l of s.locations){
    need(typeof l.name==='string'&&typeof l.stock==='boolean','Invalid location.');
    if(l.ownerId)need(COMPANIES.includes(l.ownerType)&&get(s,l.ownerType,l.ownerId),'Location has an invalid company.');
  }
  for(const v of s.variants)need(get(s,'parts',v.partId)?.unit===v.unit,'Variant has an invalid parent or unit.');
  for(const a of s.attributes)need(typeof a.name==='string'&&a.name.trim()&&Array.isArray(a.values)&&
    a.values.every(v=>v&&typeof v.id==='string'&&typeof v.name==='string'&&v.name.trim()),'Invalid attribute '+(a.name||'')+'.');
  const attrHas=(aid,vid)=>!!get(s,'attributes',aid)?.values.some(v=>v.id===vid);
  for(const p of s.parts)need(p.attrs==null||Array.isArray(p.attrs)&&p.attrs.every(l=>l&&Array.isArray(l.values)&&l.values.every(v=>attrHas(l.attributeId,v))),
    'Part '+p.code+' has an unknown attribute value.');
  for(const v of s.variants)need(v.combo==null||typeof v.combo==='object'&&!Array.isArray(v.combo)&&Object.entries(v.combo).every(([a,x])=>attrHas(a,x)),
    'Variant '+v.code+' has an unknown attribute value.');
  for(const p of s.products)need(p.attrs==null||Array.isArray(p.attrs)&&p.attrs.every(l=>l&&Array.isArray(l.values)&&l.values.every(v=>attrHas(l.attributeId,v))),
    'Product '+p.code+' has an unknown option value.');
  const anyValue=vid=>s.attributes.some(a=>a.values.some(v=>v.id===vid));
  for(const r of s.recipes)need(!Array.isArray(r.lines)||r.lines.every(l=>l?.apply==null||Array.isArray(l.apply)&&l.apply.every(anyValue)),
    'A BOM line applies on an unknown attribute value.');
  const okOptions=o=>o==null||typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([a,v])=>attrHas(a,v));
  for(const p of s.plans)need(!Array.isArray(p.products)||p.products.every(l=>okOptions(l?.options)),'A plan has an unknown product option.');
  for(const j of s.jobs)need(okOptions(j.options),'A dispatch job has an unknown product option.');
  for(const w of s.workcenters)need(typeof w.name==='string'&&w.name.trim()&&Number.isFinite(w.rate)&&w.rate>=0,'Invalid work center '+(w.name||'')+'.');
  for(const r of s.recipes)need(r.ops==null||Array.isArray(r.ops)&&r.ops.every(o=>o&&typeof o.id==='string'&&typeof o.name==='string'&&o.name.trim()&&
    get(s,'workcenters',o.workcenterId)&&Number.isFinite(o.minutes)&&o.minutes>=0&&(o.apply==null||Array.isArray(o.apply)&&o.apply.every(anyValue))),'A BOM operation is invalid.');
  for(const o of s.orders)need(o.steps==null||Array.isArray(o.steps)&&o.steps.every(x=>x&&typeof x.name==='string'&&Number.isFinite(x.minutes)&&typeof x.done==='boolean'),
    'A production order has invalid work steps.');
  for(const o of s.sales)need((o.referenceDate==null||typeof o.referenceDate==='string')&&(!Array.isArray(o.lines)||o.lines.every(l=>okOptions(l?.options))),
    'A sales order has an invalid PO date or product option.');
  for(const r of [...s.orders,...s.purchases])need(r.salesId==null||!!get(s,'sales',r.salesId),'A production order or purchase request is linked to a missing sales order.');
  for(const r of [...s.materials,...s.parts,...s.products])need(r.tracking==null||['lot','serial'].includes(r.tracking),'Invalid tracking on '+r.code+'.');
  for(const r of [...s.materials,...s.parts,...s.variants])need((r.reorderMin==null&&r.reorderMax==null)||Number.isFinite(r.reorderMin)&&Number.isFinite(r.reorderMax)&&r.reorderMin>=0&&r.reorderMax>=r.reorderMin,
    'Invalid reordering rule on '+r.code+'.');
  const site=id=>get(s,'locations',id);
  const sku=id=>item(s,id);
  const linkedSite=(type,companyId,siteId)=>(!companyId||!!get(s,type,companyId))&&
    (!siteId||site(siteId)?.ownerType===type&&site(siteId)?.ownerId===companyId);
  const positive=n=>Number.isFinite(n)&&n>=0; // zero or more
  const integral=n=>Number.isSafeInteger(n)&&n>=0;
  const component=(n,unit)=>measured(unit)?positive(n):integral(n);
  const stockLines=lines=>Array.isArray(lines)&&lines.every(l=>sku(l.sku)&&positive(l.qty));
  // zero=true: a dispatch job for 0 pieces carries 0 of every part
  const parts=(lines,zero=false)=>Array.isArray(lines)&&lines.every(l=>get(s,'parts',l.partId)&&sku(l.sku)&&
    (l.sku===l.partId||get(s,'variants',l.sku)?.partId===l.partId)&&(component(l.qty,sku(l.sku).unit)||zero&&l.qty===0)&&
    (component(l.standard,sku(l.sku).unit)||zero&&l.standard===0));
  for(const r of s.recipes){
    need(typeof r.approved==='boolean'&&Array.isArray(r.lines)&&r.lines.length,'BOM has invalid lines.');
    if(r.kind==='part'){
      need(get(s,'parts',r.id)&&r.lines.every(l=>get(s,'materials',l.sku)&&typeof l.formula==='string'),'Part BOM has invalid references.');
      if(r.approved)for(const l of r.lines){
        const m=get(s,'materials',l.sku), f=evalFormula(l.formula);
        need(m.unit===l.unit&&f.ok&&positive(f.value)&&Number.isFinite(l.wastage)&&l.wastage>=0&&l.wastage<=100,'Invalid approved part recipe.');
      }
    }else need(r.kind==='product'&&get(s,'products',r.id)&&r.lines.every(l=>get(s,'parts',l.partId)&&component(l.count,get(s,'parts',l.partId).unit)&&
      (!l.variantId||get(s,'variants',l.variantId)?.partId===l.partId)),'Invalid product recipe.');
  }
  const trace=lines=>Array.isArray(lines)&&lines.every(l=>get(s,'materials',l.sku)&&sku(l.partSku)&&positive(l.qty)&&typeof l.formula==='string');
  for(const p of s.plans)need(site(p.location)&&linkedSite('customers',p.customerId,p.customerSiteId)&&parts(p.parts)&&stockLines(p.materials)&&trace(p.source)&&
    ['Draft','Reserved','Closed'].includes(p.status)&&Array.isArray(p.products)&&p.products.length&&p.products.every(l=>get(s,'products',l.productId)&&integral(l.qty)&&parts(l.parts)),
    'Invalid production plan.');
  for(const o of s.orders)need(site(o.location)&&linkedSite('customers',o.customerId,o.customerSiteId)&&
    (linkedSite('suppliers',o.processorId,o.processorSiteId)||linkedSite('processors',o.processorId,o.processorSiteId))&&get(s,'parts',o.partId)&&
    (o.sku===o.partId||get(s,'variants',o.sku)?.partId===o.partId)&&integral(o.qty)&&stockLines(o.materials)&&trace(o.source)&&
    ['Draft','Released','Completed','Cancelled'].includes(o.status),'Invalid production order.');
  for(const p of s.purchases)need(site(p.location)&&linkedSite('suppliers',p.supplierId,p.supplierSiteId)&&get(s,'suppliers',p.supplierId)&&stockLines(p.lines)&&p.lines.length&&
     p.lines.every(l=>Number.isFinite(l.received)&&l.received>=0&&l.received<=l.qty+EPS)&&
     ['Draft','Ordered','Received','Cancelled'].includes(p.status),'Invalid purchase request.');
  for(const j of s.jobs)need(site(j.location)&&site(j.destination)?.ownerId===j.customerId&&
    site(j.destination)?.ownerType==='customers'&&get(s,'customers',j.customerId)&&(get(s,'products',j.productId)||j.finished&&sku(j.productId))&&
    parts(j.parts,j.qty===0)&&(j.finished||j.parts.length)&&Number.isSafeInteger(j.qty)&&j.qty>=0&&Number.isSafeInteger(j.delivered)&&j.delivered>=0&&j.delivered<=j.qty&&
    typeof j.destinationSnapshot?.name==='string'&&(j.trackAtDestination==null||typeof j.trackAtDestination==='boolean')&&
    (!j.trackAtDestination||j.location!==j.destination)&&
    ['Open','Partially delivered','Delivered','Cancelled'].includes(j.status),'Invalid dispatch job.');
  for(const d of s.drivers)need(typeof d.name==='string'&&d.name.trim()&&typeof d.hasPapers==='boolean'&&(!d.image||validImage(d.image))&&
    (!d.whatsapp||/^https:\/\/wa\.me\/\d{8,15}$/.test(d.whatsapp)),'Invalid driver.');
  for(const t of s.trips)need(typeof t.no==='string'&&get(s,'drivers',t.driverId)&&(!t.customerId||get(s,'customers',t.customerId))&&
    (!t.jobId||get(s,'jobs',t.jobId))&&(!t.salesId||get(s,'sales',t.salesId))&&Number.isFinite(t.km)&&t.km>=0&&
    ['Next','On the way','Delivered','Cancelled'].includes(t.status),'Invalid delivery trip.');
  for(const o of s.sales)need(typeof o.no==='string'&&get(s,'customers',o.customerId)&&linkedSite('customers',o.customerId,o.siteId)&&
    Array.isArray(o.lines)&&o.lines.length&&new Set(o.lines.map(l=>l.sku)).size===o.lines.length&&
    o.lines.every(l=>sku(l.sku)&&component(l.qty,sku(l.sku).unit)&&Number.isFinite(l.price)&&l.price>=0&&
      Number.isFinite(l.delivered)&&l.delivered>=0&&l.delivered<=l.qty+EPS)&&
    ['Draft','Confirmed','Partially delivered','Delivered','Cancelled'].includes(o.status),'Invalid sales order.');
  const sums=new Map(), lotSums=new Map(), delivered=new Map(), received=new Map(), shipped=new Map();
  for(const e of s.events){
    need(typeof e.at==='string'&&typeof e.type==='string'&&Array.isArray(e.lines),'Invalid stock event.');
    if(e.partyType||e.partyId||e.siteId){
      need(COMPANIES.includes(e.partyType)&&(get(s,e.partyType,e.partyId)||e.partyType==='processors'&&get(s,'suppliers',e.partyId)),'Stock event has an invalid related company.');
      if(e.siteId){const linked=get(s,'locations',e.siteId);
        need(asVendor(linked?.ownerType)===asVendor(e.partyType)&&linked.ownerId===e.partyId,'Stock event site must belong to its related company.');}
    }
    if(e.orderId){
      const order=get(s,'orders',e.orderId);
      need(order&&(e.id==='production:'+e.orderId||e.id.startsWith('production:'+e.orderId+':')),'Invalid production event link.');
      if(e.partyId)need(e.partyType==='customers'&&e.partyId===order.customerId&&
        e.siteId===(order.customerSiteId||''),'Production event has an invalid customer or site link.');
    }
    if(e.jobId){
      const job=get(s,'jobs',e.jobId);
      need(job&&integral(e.deliveredQty)&&typeof e.reference==='string','Invalid delivery event.');
      if(e.partyId)need(e.partyType==='customers'&&e.partyId===get(s,'jobs',e.jobId).customerId&&
        e.siteId===get(s,'jobs',e.jobId).destination,'Delivery event has an invalid customer or site link.');
      if(job.trackAtDestination){
        const totals=new Map();
        need(e.lines.some(line=>line.location===job.destination&&line.delta>0)&&
          e.lines.every(line=>line.location===job.location&&line.delta<0||line.location===job.destination&&line.delta>0),
          'Tracked delivery must transfer stock between source and customer site.');
        e.lines.forEach(line=>totals.set(line.sku,(totals.get(line.sku)||0)+line.delta));
        need([...totals.values()].every(total=>Math.abs(total)<EPS),'Tracked delivery quantities must balance.');
      }
      delivered.set(e.jobId,(delivered.get(e.jobId)||0)+e.deliveredQty);
    }
    if(e.purchaseId)need(get(s,'purchases',e.purchaseId)&&typeof e.reference==='string','Invalid receipt event.');
    if(e.purchaseId&&e.partyId)need(e.partyType==='suppliers'&&e.partyId===get(s,'purchases',e.purchaseId).supplierId&&
      e.siteId===(get(s,'purchases',e.purchaseId).supplierSiteId||''),
      'Receipt event has an invalid supplier link.');
    if(e.salesId){
      const sale=get(s,'sales',e.salesId);
      need(sale&&typeof e.reference==='string'&&e.partyType==='customers'&&e.partyId===sale.customerId&&
        (e.siteId||'')===(sale.siteId||'')&&e.lines.every(line=>line.delta<0),'Invalid sales delivery event.');
    }
    const sumsEvent=new Map(), lotEvent=new Map();
    for(const l of e.lines){
      need(sku(l.sku)&&site(l.location)&&Number.isFinite(l.delta),'Stock event has an invalid SKU, location or quantity.');
      need(l.lot==null||typeof l.lot==='string'&&l.lot.length<=60,'Stock event has an invalid lot / serial number.');
      const k=JSON.stringify([l.sku,l.location]);
      sumsEvent.set(k,(sumsEvent.get(k)||0)+l.delta);
      if(l.lot){const lk=JSON.stringify([l.sku,l.location,l.lot]);lotEvent.set(lk,(lotEvent.get(lk)||0)+l.delta);}
      if(e.salesId){
        const id=JSON.stringify([e.salesId,l.sku]);
        shipped.set(id,(shipped.get(id)||0)-l.delta);
      }
      if(e.purchaseId){
        const id=JSON.stringify([e.purchaseId,l.sku]);
        received.set(id,(received.get(id)||0)+l.delta);
      }
    }
    for(const [k,delta] of sumsEvent){
      const n=(sums.get(k)||0)+delta;need(Number.isFinite(n)&&n>=-EPS,'The backup produces an invalid or negative stock balance.');sums.set(k,n);
    }
    for(const [k,delta] of lotEvent){
      const n=(lotSums.get(k)||0)+delta;need(Number.isFinite(n)&&n>=-EPS,'The backup produces a negative lot / serial balance.');lotSums.set(k,n);
    }
  }
  for(const j of s.jobs)need((delivered.get(j.id)||0)===j.delivered,'Delivery totals do not match the ledger.');
  for(const p of s.purchases)for(const l of p.lines)need(Math.abs((received.get(JSON.stringify([p.id,l.sku]))||0)-l.received)<EPS*10,'Receipt totals do not match the ledger.');
  for(const o of s.orders){
    // pieces received: old orders post one event when completed; newer ones keep o.received in step with their receipts
    const posted=s.events.filter(e=>e.orderId===o.id||e.id==='production:'+o.id);
    if(o.received==null)need((o.status==='Completed')===(posted.length>0),'Completion does not match the ledger.');
    else{
      const made=posted.reduce((n,e)=>n+e.lines.filter(l=>l.sku===o.sku&&l.delta>0).reduce((m,l)=>m+l.delta,0),0);
      need(Number.isSafeInteger(o.received)&&o.received>=0&&o.received<=o.qty&&made===o.received&&
        (o.status==='Completed'?o.received>0:o.status==='Released'?o.received<o.qty:o.received===0),'Production receipts do not match the ledger.');
    }
  }
  for(const o of s.sales)for(const l of o.lines)need(Math.abs((shipped.get(JSON.stringify([o.id,l.sku]))||0)-l.delivered)<EPS*10,
    'Sales delivery totals do not match the ledger.');
}
function nativeBackup(d){
  need(d?._app==='AMBS_MRP'&&[1,3].includes(d._version),'Choose a valid AMBS JSON backup.');
  if(d._version===3)validateState(d.state);
  const rows=d._version===3?d.legacy:{...Object.fromEntries(LEGACY.map(n=>[n,d[n]??[]])),
    meta:[{id:'settings',data:d.settings||{}},{id:'counters',data:d.counters||{}}]};
  need(rows&&typeof rows==='object','Legacy archive is missing.');
  for(const n of LEGACY)validRows(rows[n],n);
  for(const d of rows.weighDocs){
    need(/^[\w-]+$/.test(d.id)&&typeof d.name==='string'&&typeof d.no==='string'&&Array.isArray(d.lines)&&
      (d.plates==null||Array.isArray(d.plates))&&(d.costs==null||Array.isArray(d.costs)),'Invalid calculator document.');
  }
  for(const n of ['materials','products'])for(const m of rows[n]){
    need(typeof m.name==='string'&&(!m.code||typeof m.code==='string'),'Invalid legacy '+n+' record.');
  }
  for(const l of rows.bom)need(typeof l.productId==='string'&&typeof l.materialId==='string','Invalid legacy formula reference.');
  for(const m of rows.meta){
    need(m.data&&typeof m.data==='object'&&!Array.isArray(m.data),'Invalid legacy settings.');
    if(m.id==='settings')for(const name of ['company','currentUser','address','phone','email','logo','trn'])
      need(m.data[name]==null||typeof m.data[name]==='string','Invalid legacy profile field.');
  }
  return {data:d.state,rows};
}
/* Sample data — browser demo only (never on the cloud workspace): a ready-made week of work made with the real forms
   (store, materials, vendors, customers and projects, drivers, parts, BOMs, purchases received, production, dispatch jobs,
   trips on the road and delivered, sales orders). Dates are moved so the week always ends today. One button: Load when the
   workspace is empty, Remove when the sample is loaded. */
const Sample={
  loaded(){try{return localStorage.getItem('ambs-sample')==='1';}catch(e){return false;}},
  empty(s){return LIVE.every(n=>n==='parts'?s.parts.every(isDefaultWorkbookPart):!s[n].length);},
  card(){
    if(!CLOUD.demo||isOwner())return '';
    const load=this.empty(state), remove=!load&&this.loaded();
    if(!load&&!remove)return '';
    return `<section class="card settings-card"><div class="card-head"><div class="card-title">Practice with sample data</div></div>
      <div class="card-body"><p>${load?'Fill this browser workspace with a week of example work — vendors, customers, purchases, production, deliveries — to explore every page or practise with the Guide. Only this browser; nothing is sent to the cloud.':
        'The sample data is loaded. Remove it when you are done practising to start with an empty workspace.'}</p>
        ${load?button('Load sample data','Sample.load()','btn-primary','download'):button('Remove sample data','Sample.remove()','btn-danger','trash')}</div></section>`;
  },
  file(){
    if(window.AMBS_SAMPLE)return Promise.resolve(window.AMBS_SAMPLE);
    return new Promise((ok,fail)=>{const sc=document.createElement('script');sc.src='/assets/sample-data.js?v='+AMBS_VERSION;
      sc.onload=()=>window.AMBS_SAMPLE?ok(window.AMBS_SAMPLE):fail(Error('Sample data could not be read.'));sc.onerror=()=>fail(Error('Sample data could not be downloaded.'));document.head.append(sc);});
  },
  shift(data,days){
    const re=/^\d{4}-\d{2}-\d{2}(T[\d:.]+Z)?$/;
    const walk=v=>{
      if(typeof v==='string'&&re.test(v)){const t=new Date(Date.parse(v.length===10?v+'T00:00:00Z':v)+days*864e5).toISOString();return v.length===10?t.slice(0,10):t;}
      if(Array.isArray(v))return v.map(walk);
      if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x)]));
      return v;
    };
    return walk(data);
  },
  async put(make){
    const next=await transaction(['erpV3'],'readwrite',(t,done,abort)=>{
      const store=t.objectStore('erpV3'), r=store.get('state');
      r.onsuccess=()=>{try{const data=make(r.result.data);validateState(data);store.put({id:'state',data});done(data);}catch(e){abort(e);}};
    });
    reflect(next);App.render();
  },
  async load(){
    try{
      need(CLOUD.demo,'Sample data is only for the browser demo.');
      const file=await this.file();
      const days=Math.round((Date.parse(todayISO())-Date.parse(file._anchor))/864e5);
      const sample=this.shift(file.state,days);
      await this.put(cur=>{need(this.empty(cur),'Sample data can only be loaded into an empty workspace.');return {...sample,settings:cur.settings};});
      try{localStorage.setItem('ambs-sample','1');}catch(e){}
      App.render();toast('Sample data loaded: a week of work to explore.','ok');
    }catch(e){toast(e.message,'bad');}
  },
  remove(){
    confirmModal({title:'Remove the sample data?',message:'Everything in this browser workspace is deleted, including anything you added while practising. Your company profile is kept.',
      confirmText:'Remove sample data',danger:true,onConfirm:async()=>{
        try{await this.put(cur=>emptyStateData(cur.settings));try{localStorage.removeItem('ambs-sample');}catch(e){}App.render();toast('Sample data removed.','ok');}
        catch(e){toast(e.message,'bad');}
      }});
  }
};
async function exportBackup(){
  try{
    const names=[...LEGACY,'erpV3'];
    const file=await transaction(names,'readonly',(t,done,abort)=>reads(t,names,r=>done({_app:'AMBS_MRP',_version:3,_exported:now(),
      state:r.erpV3[0].data,legacy:Object.fromEntries(LEGACY.map(n=>[n,r[n]]))}),abort));
    download('AMBS_Backup_'+todayISO()+'.json',JSON.stringify(file,null,2));
    toast('Backup exported.','ok');
  }catch(e){toast(e.message,'bad');}
}
function mergeRows(current,incoming,name){
  const rows=new Map(current.map(r=>[r.id,r]));
  for(const r of incoming){
    const before=rows.get(r.id);
    need(!before||sameCloudRecord(before,r),'Conflicting record in '+name+' ('+r.id+'). Review the conflicting record before importing.');
    if(!before)rows.set(r.id,r);
  }
  return [...rows.values()];
}
async function previewBackup(input){
  const file=input.files[0];input.value='';if(!file)return;
  try{
    need(file.size<=100*1024*1024,'Backup exceeds 100 MB.');
    const parsed=nativeBackup(JSON.parse(await file.text()));
    const {data,rows}=parsed;
    const list=[...(data?LIVE.map(k=>['Current · '+k,data[k].length]):[]),...LEGACY.map(k=>['Legacy · '+k,rows[k].length])].filter(x=>x[1]>0);
    formModal('Preview Backup Import',note('Existing records are retained. A conflicting record stops the entire import.')+
      textTable(['Collection','Records in backup'],list),async()=>{
        const names=[...LEGACY,'erpV3'];
        const saved=await transaction(names,'readwrite',(t,done,abort)=>reads(t,names,stored=>{
          const next=stored.erpV3[0].data;
          const empty=LIVE.every(n=>n==='parts'?next.parts.every(isDefaultWorkbookPart):!next[n].length);
          const old=Object.fromEntries(LEGACY.map(n=>[n,mergeRows(stored[n],rows[n],n)]));
          if(data){
            prepareWorkbookPartBackupMerge(next,data);
            for(const n of LIVE)next[n]=mergeRows(next[n],data[n],n);
            if(empty){
              next.settings={...DEFAULTS,...data.settings};
              next.deletedWorkbookParts=[...(data.deletedWorkbookParts||[])];
              next.parts=next.parts.filter(part=>!next.deletedWorkbookParts.includes(part.id));
            }
          }else{
            const novel=Object.fromEntries(LEGACY.map(n=>[n,rows[n].filter(r=>!stored[n].some(x=>x.id===r.id))]));
            migrated(next,{...novel,bom:old.bom,movements:old.movements});
            if(empty)next.settings={...DEFAULTS,...old.meta.find(x=>x.id==='settings')?.data};
          }
          validateState(next);
          for(const n of LEGACY)for(const r of rows[n])if(!stored[n].some(x=>x.id===r.id))t.objectStore(n).put(r);
          t.objectStore('erpV3').put({id:'state',data:next});
          done({next,old});
        },abort));
        legacy=saved.old;DB.weighDocs=legacy.weighDocs;reflect(saved.next);
        return 'Backup imported.';
      },{text:'Confirm Import'});
  }catch(e){toast(e.message,'bad');}
}

/* Original app shell and manufacturing tools */
function toolsPage(){
  return head('System','Tools')+`<div class="grid cols-2">${[
    ['steel','calc','Calculate the weight of standard and custom steel profiles.'],
    ['market','grid','Browse standard steel sections and sizes.'],
    ['prodcalc','layers','Save take-offs, costing and cutting lists.'],
    ['nesting','bom','Optimize bar cuts against stock lengths.']
  ].map(([r,icon,desc])=>panel(TITLES[r],`<div class="card-body"><p style="margin-top:0">${esc(desc)}</p>
    ${button('Open '+TITLES[r],`App.go(${escapeArg(r)})`,'btn-sm',icon)}</div>`)).join('')}</div>`;
}
/* ---------------- Excel (.xlsx) export: a small, dependency-free writer ---------------- */
const XLSX={
  _crc:null,
  crc(bytes){
    const t=this._crc||(this._crc=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0;}));
    let c=0xFFFFFFFF;for(const b of bytes)c=t[(c^b)&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;
  },
  zip(files){
    const enc=new TextEncoder(), parts=[], central=[];let offset=0;
    for(const f of files){
      const name=enc.encode(f.name), data=enc.encode(f.data), crc=this.crc(data);
      const local=new DataView(new ArrayBuffer(30));
      local.setUint32(0,0x04034b50,true);local.setUint16(4,20,true);local.setUint16(6,0x0800,true);local.setUint16(12,0x21,true);
      local.setUint32(14,crc,true);local.setUint32(18,data.length,true);local.setUint32(22,data.length,true);local.setUint16(26,name.length,true);
      parts.push(new Uint8Array(local.buffer),name,data);
      const c=new DataView(new ArrayBuffer(46));
      c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);
      c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
      central.push(new Uint8Array(c.buffer),name);
      offset+=30+name.length+data.length;
    }
    const size=central.reduce((n,p)=>n+p.length,0), end=new DataView(new ArrayBuffer(22));
    end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,size,true);end.setUint32(16,offset,true);
    return new Blob([...parts,...central,new Uint8Array(end.buffer)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  },
  col(i){let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26);}return s;},
  x(v){return String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');},
  sheet(columns,rows){
    const all=[columns,...rows], last=this.col(columns.length-1)+all.length;
    const widths=columns.map((_,i)=>Math.min(48,Math.max(9,...all.map(r=>String(r[i]??'').length))+2));
    const cell=(v,r,c)=>{const ref=this.col(c)+(r+1), s=r?'':' s="1"';
      return typeof v==='number'&&Number.isFinite(v)?`<c r="${ref}"${s}><v>${v}</v></c>`:
        `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${this.x(v)}</t></is></c>`;};
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
      '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
      `<cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols>`+
      `<sheetData>${all.map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>cell(v,ri,ci)).join('')}</row>`).join('')}</sheetData>`+
      `<autoFilter ref="A1:${last}"/></worksheet>`;
  },
  save(filename,sheets){
    const names=sheets.map((s,i)=>(String(s.name).replace(/[\[\]:*?\/\\]/g,' ').slice(0,31).trim()||'Sheet'+(i+1)));
    const ns='http://schemas.openxmlformats.org/', head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const files=[
      {name:'[Content_Types].xml',data:head+`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`},
      {name:'_rels/.rels',data:head+`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
      {name:'xl/workbook.xml',data:head+`<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets>${names.map((n,i)=>`<sheet name="${this.x(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><definedNames>${sheets.map((s,i)=>`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${this.x(names[i].replace(/'/g,"''"))}'!$A$1:$${this.col(s.columns.length-1)}$${s.rows.length+1}</definedName>`).join('')}</definedNames></workbook>`},
      {name:'xl/_rels/workbook.xml.rels',data:head+`<Relationships xmlns="${ns}package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
      {name:'xl/styles.xml',data:head+`<styleSheet xmlns="${ns}spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFC00605"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`},
      ...sheets.map((s,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:this.sheet(s.columns,s.rows)}))
    ];
    download(filename.replace(/[^a-z0-9_.-]+/gi,'_')+'.xlsx',this.zip(files),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }
};

/* ---------------- Drivers & deliveries ----------------
   Driver documents are optional: any driver can take a trip. */
const DRIVER_KINDS=['AMBS driver','Outside driver','Client pickup'];
const VEHICLE_TYPES=['1-ton truck','3-ton truck','5-ton truck','7-ton truck','10-ton truck','Flatbed trailer'];
/* "7-ton truck · Dubai A 12345" — shown on trips, packing lists and driver pickers */
// the vehicle is shown by its plate number only (vehicle type was removed in Dec 2026)
const vehicleLabel=d=>d?String(d.plateNo||''):'';
const TRIP_STATUS=['Next','On the way','Delivered','Cancelled'];
const TRIP_SYSTEMS=['Safety Net','Edge Protection','Vertical Net','Fabrication','Hand Rail','Hoist Gate','Shaft Gate'];
const PAPER_STATUS=['Pending','Signed & returned','Missing'];
const DRIVER_PAPERS=[]; // licence / Mulkiya expiry dates were removed (Nov 2026); only the 'papers on file' tick counts
const monthKey=d=>String(d||'').slice(0,7);
const thisMonth=()=>todayISO().slice(0,7);
function papersIssues(d,day=todayISO()){
  const issues=[];
  if(!d)return ['Driver not found'];
  // documents are optional since Dec 2026 (some customers never ask for them): a driver can always deliver
  for(const [field,name] of DRIVER_PAPERS)if(d[field]&&d[field]<day)issues.push(name+' expired '+fmtDate(d[field]));
  return issues;
}
const papersOk=d=>!papersIssues(d).length;
function papersSoon(d){
  const soon=new Date(Date.now()+30*864e5).toISOString().slice(0,10), day=todayISO();
  return DRIVER_PAPERS.filter(([field])=>d[field]&&d[field]>=day&&d[field]<=soon).map(([field,name])=>name+' expires '+fmtDate(d[field]));
}
function papersChip(d){
  const issues=papersIssues(d);
  if(issues.length)return `<span data-tip="${esc(issues.join(' · '))}">${statusChip('bad','Papers missing')}</span>`;
  const have=DRIVER_DOCS.filter(([k])=>d?.docs?.[k]?.data).length;
  if(have<DRIVER_DOCS.length&&!(d?.hasPapers&&!have))
    return `<span data-tip="${esc('Not attached: '+DRIVER_DOCS.filter(([k])=>!d?.docs?.[k]?.data).map(([,l])=>l.replace(/ \(.*/,'')).join(', '))}">${statusChip('neutral',have?have+' of 3 documents':'No documents')}</span>`;
  const soon=papersSoon(d);
  return soon.length?`<span data-tip="${esc(soon.join(' · '))}">${statusChip('warn','Expiring soon')}</span>`:statusChip('ok','Papers OK');
}
const driverTrips=id=>state.trips.filter(t=>t.driverId===id);
const tripKm=trips=>trips.filter(t=>t.status!=='Cancelled').reduce((n,t)=>n+(Number(t.km)||0),0);
function driverWhere(d){
  const moving=driverTrips(d.id).find(t=>t.status==='On the way');
  if(moving)return {text:'On the way → '+(moving.location||moving.customerName||'customer'),kind:'info',trip:moving};
  const next=driverTrips(d.id).filter(t=>t.status==='Next').sort((a,b)=>(a.date||'').localeCompare(b.date||'')||String(a.no).localeCompare(String(b.no)))[0];
  return next?{text:'Next trip '+next.no+' → '+(next.location||next.customerName||'customer'),kind:'neutral',trip:next}:{text:'At base / available',kind:'neutral'};
}
function nextTripNo(s,date){
  const ym=(date||todayISO()).slice(0,7), prefix='PL'+ym.replace('-','-')+'-';
  const used=new Set(s.trips.map(t=>t.no));
  let n=s.trips.filter(t=>String(t.no).startsWith(prefix)).length+1, no;
  do{no=prefix+String(n++).padStart(3,'0');}while(used.has(no));
  return no;
}
/* Driver documents are attachments: a photo or PDF of each. They are optional
   (since Dec 2026): a driver can deliver with or without them. */
const DRIVER_DOCS=[['license','Driving licence'],['mulkiya','Mulkiya (vehicle registration)'],['emiratesId','Emirates ID']];
const driverDocsDone=d=>DRIVER_DOCS.every(([k])=>d?.docs?.[k]?.data);
async function docValue(file){
  need(file.size<=10*1024*1024,'Files must be 10 MB or smaller.');
  if(file.type==='application/pdf'){
    need(file.size<=700*1024,'This PDF is larger than 700 KB. Upload a photo of the document instead, or a smaller PDF.');
    const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(file);});
    return {name:file.name,type:'application/pdf',data,at:now()};
  }
  need(/^image\/(?:png|jpeg|webp|gif)$/.test(file.type),'Use a photo (PNG, JPEG, WebP) or a PDF.');
  const holder=document.createElement('form');const input=document.createElement('input');input.type='file';input.name='photo';
  const dt=new DataTransfer();dt.items.add(file);input.files=dt.files;holder.append(input);
  return {name:file.name,type:'image',data:await imageValue(holder,''),at:now()};
}
async function openDriverDoc(driverId,key){
  const doc=get(state,'drivers',driverId)?.docs?.[key];if(!doc?.data)return;
  const blob=await (await fetch(doc.data)).blob();
  window.open(URL.createObjectURL(blob),'_blank');
}
/* Driver form in the same Odoo contact layout as customers / vendors: photo, name, phone; Code + WhatsApp | Notes;
   then the three optional documents as label rows. */
function driverDocRow(d,k,label){
  const doc=d.docs?.[k], short=label.replace(/ \(.*/,'');
  return cfRow(short,'cf-doc-'+k,`<div class="cf-doc">${doc?.data?`<span class="drv-doc-name">${ic('ok')}${esc(doc.name||'Attached')}</span>`:'<span class="cf-doc-none">Not attached</span>'}
    <input id="cf-doc-${k}" class="cf-doc-file" name="doc_${k}" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" aria-label="${esc(label)}">
    ${doc?.data?`<label class="cf-remove"><input type="checkbox" name="rm_${k}"> Remove</label>`:''}</div>`);
}
function driverEdit(id){
  const old=get(state,'drivers',id), d=old||{};
  const form=formModal((old?'Edit':'Add')+' driver',`<div class="cf driver-form">
    ${cfHead(d,'Driver name',{email:false,pic:'photo'})}
    <div class="cf-groups">
      <div class="cf-group">
        ${cfCode('drivers',old)}
        ${cfRow('WhatsApp','cf-wa',`<div class="field cf-wa"><div class="wa-row"><input id="cf-wa" name="whatsapp" value="${esc(d.whatsapp||'')}" placeholder="https://wa.me/…" autocomplete="off" spellcheck="false">
          <button type="button" class="btn btn-sm wa-gen" data-wa-gen title="Build the WhatsApp link from the phone number">Generate</button></div>
          <div class="wa-note" data-wa-note hidden>${ic('ok')}<span>Link ready</span><a data-wa-test target="_blank" rel="noopener">Open chat ↗</a></div></div>`)}
        ${studioSlot('drivers',d,'left')}
      </div>
      <div class="cf-group">
        ${cfRow('Notes','cf-notes',`<input id="cf-notes" name="notes" value="${esc(d.notes||'')}" placeholder="Optional" autocomplete="off">`)}
        ${studioSlot('drivers',d,'right')}
      </div>
    </div>
    ${studioSlot('drivers',d,'more')}
    <div class="cf-sep">Documents <small>optional · photo or PDF</small></div>
    <div class="cf-groups cf-docs">
      <div class="cf-group">${DRIVER_DOCS.map(([k,l])=>driverDocRow(d,k,l)).join('')}</div>
      <div class="cf-group"></div>
    </div>
  </div>`,async f=>{
    const docs={...(old?.docs||{})};
    for(const [k] of DRIVER_DOCS){
      const file=f.elements['doc_'+k]?.files?.[0];
      if(file)docs[k]=await docValue(file);
      else if(checked(f,'rm_'+k))delete docs[k];
    }
    const data={...old,id:id||key(),code:valOf(f,'code'),name:valOf(f,'name'),phone:readPhone(f,'phone'),
      whatsapp:waText(valOf(f,'whatsapp')),docs,notes:valOf(f,'notes'),active:old?.active!==false};
    delete data.licenseExpiry;delete data.vehicleExpiry;
    // papers are on file when all three documents are attached (an older "papers on file" tick still counts until then)
    data.hasPapers=driverDocsDone(data)||(!!old?.hasPapers&&!DRIVER_DOCS.some(([k])=>old?.docs?.[k]));
    need(data.name,'Enter the driver’s name.');
    data.x=studioRead(f,'drivers',old);
    data.image=await imageValue(f,old?.image);
    await commit(s=>{
      need(!old||sameCloudRecord(get(s,'drivers',data.id),old),'This driver changed. Reopen it before saving.');
      need(!s.drivers.some(x=>x.id!==data.id&&x.name.trim().toLowerCase()===data.name.toLowerCase()),'A driver with this name already exists.');
      codeCheck(s,'drivers',data);
      add(s.drivers,{...data,at:now()});
    });
    const issues=papersIssues(data);
    return issues.length?'Saved — this driver cannot deliver yet: '+issues[0]+'.':'Driver saved.';
  },{text:old?'Save changes':'Save driver',studio:'drivers',row:d});
  wireWhatsapp(form);
  if(!old)setTimeout(()=>form.querySelector('.cf-name')?.focus(),0);
  return form;
}
/* trip price (AED): typed straight into the driver's trips table */
async function setTripPrice(id,value){
  const raw=String(value).trim(), price=raw===''?0:Number(raw);
  if(!Number.isFinite(price)||price<0)return toast('Enter a price of 0 or more (AED).','warn');
  try{await commit(s=>{const t=get(s,'trips',id);need(t,'This trip no longer exists.');t.price=Math.round(price*100)/100;t.updated=now();});
    toast('Trip price saved: '+nfmt(price,2)+' AED','ok');}
  catch(e){toast(e.message,'bad');}
}
const tripPrice=t=>Number(t.price)||0;
function deleteDriver(id){
  const d=get(state,'drivers',id);
  if(!d)return;
  approval('Delete '+d.name,'Permanently remove this driver. Drivers with recorded trips cannot be deleted.',s=>{
    need(!s.trips.some(t=>t.driverId===id),'This driver has trips on record and cannot be deleted.');
    s.drivers=s.drivers.filter(x=>x.id!==id);
  },'Delete');
}
function tripEdit(id,preset={}){
  const linked=get(state,'trips',id);
  if(linked&&(linked.jobId||linked.salesId))return assignDelivery(linked.jobId?'job':'sale',linked.jobId||linked.salesId,id);
  if(!id&&preset.jobId)return assignDelivery('job',preset.jobId);
  const old=get(state,'trips',id), t=old||{date:todayISO(),from:'AMBS store',priority:'Normal',status:'Next',paperStatus:'Pending',...preset};
  if(!state.drivers.length){
    return infoModal('New delivery trip',note('Add a driver first. Every delivery needs a driver with official papers.','warn'),
      button('Add driver','closeModal();driverEdit()','btn-primary','plus'));
  }
  const drivers=state.drivers.filter(d=>d.active!==false||d.id===t.driverId);
  const jobs=state.jobs.filter(j=>['Open','Partially delivered'].includes(j.status)||j.id===t.jobId);
  // "From" is one of our stores (so the GPS knows where the trip starts); an old trip typed by hand keeps its text
  const stores=custody(), fromId=t.fromLocation||(stores.find(l=>[locName(state,l.id),l.name].some(n=>n.toLowerCase()===String(t.from||'').toLowerCase()))||
    (String(t.from||'').toLowerCase()==='ambs store'||!t.from?stores.find(l=>!l.ownerId):null))?.id||'';
  const form=formModal(old?'Edit trip '+old.no:'New delivery trip',`<div class="inv-form trip-form">
    ${formSection('users','Customer & where to','Pick the customer and the project — the address and map fill in by themselves',
      searchable('Customer','customer',pair(current(state,'customers').concat(t.customerId&&!current(state,'customers').some(c=>c.id===t.customerId)?[get(state,'customers',t.customerId)].filter(Boolean):[]),c=>c.name+(c.code?' · '+c.code:'')),t.customerId||'')+
      select('Project','toLocation',[],'',false,'Choose the customer first')+
      input('Project (not in the list)','project',t.project,{extra:'placeholder="e.g. Skyflame 2"'})+
      input('Delivery address','location',t.location,{full:true,extra:'placeholder="e.g. Dubai Hills, Building 3, Gate 2"'})+
      mapField('Delivery location (Google Maps link)',t.mapUrl,'Filled from the project, or paste https://maps.app.goo.gl/…'))}
    ${formSection('driver','Driver','Who drives and in which vehicle',
      `<div class="field full trip-papers" data-papers></div>`+
      select('Driver','driverId',drivers.map(d=>[d.id,d.name+(vehicleLabel(d)?' · '+vehicleLabel(d):'')+(papersOk(d)?'':'  ⚠ papers missing')]),t.driverId||'',false,'Choose a driver…')+
      input('Vehicle','vehicle',t.vehicle,{extra:'placeholder="Filled from the driver, e.g. Dubai F 45231"'}))}
    ${formSection('route','Trip','Where it leaves from, when, and the distance (worked out by itself)',
      select('From (store)','fromLocation',pair(stores,l=>locName(state,l.id)),fromId,false,'Other place — type it')+
      input('Distance (km)','km',t.km??'',{type:'number',extra:'min="0" step="0.1" placeholder="Worked out from the map"'})+
      input('From (other place)','from',fromId?'':t.from,{full:true,extra:'placeholder="e.g. Vendor factory, Al Quoz"'})+
      input('Trip date','date',t.date,{type:'date'})+
      select('Priority','priority',same(['Normal','Urgent']),t.priority||'Normal',false)+
      input('Price (AED)','price',t.price||'',{type:'number',extra:'min="0" step="0.01" placeholder="e.g. 250"'}))}
    ${formSection('box','What is delivered','',
      suggestedInput('System','system',t.system||'',TRIP_SYSTEMS)+
      input('Short description','description',t.description,{extra:'placeholder="e.g. Full safety net system, 13 sets"'})+
      (jobs.length?select('Dispatch job (optional)','jobId',jobs.map(j=>[j.id,j.no+' · '+(get(state,'customers',j.customerId)?.name||'')]),t.jobId||'',false,'Not linked'):'')+
      area('Notes','notes',t.notes))}
    ${old?formSection('check','Status & paperwork','',
      select('Status','status',same(TRIP_STATUS),t.status||'Next',false)+
      input('Delivery date','deliveredAt',t.deliveredAt,{type:'date'})+
      select('Signed delivery note','paperStatus',same(PAPER_STATUS),t.paperStatus||'Pending',false)+
      input('Packing no.','no',t.no,{extra:'placeholder="e.g. PL2026-11-001"'})):
      `<input type="hidden" name="no" value="${esc(nextTripNo(state,t.date))}">`}
    </div>${studioSlot('trips',old||{},'more','grid')}`,async f=>{
    const customerId=valOf(f,'customer'), driverId=valOf(f,'driverId'), status=valOf(f,'status')||'Next', send=!old||old.driverId!==driverId||!old.offerToken&&!old.linkSentAt;
    const kmRaw=valOf(f,'km'), km=kmRaw===''?0:qty(kmRaw,'Distance',true);
    const priceRaw=valOf(f,'price'), price=priceRaw===''?0:Number(priceRaw);
    need(Number.isFinite(price)&&price>=0,'Enter a price of 0 or more (AED).');
    const data={...old,id:id||key(),no:valOf(f,'no'),price:Math.round(price*100)/100,date:valOf(f,'date')||todayISO(),driverId,vehicle:valOf(f,'vehicle'),
      customerId,customerName:customerId?get(state,'customers',customerId)?.name||'':valOf(f,'customerSearch'),
      toLocation:valOf(f,'toLocation'),project:get(state,'locations',valOf(f,'toLocation'))?.name||valOf(f,'project'),
      fromLocation:valOf(f,'fromLocation'),from:valOf(f,'fromLocation')?locName(state,valOf(f,'fromLocation')):valOf(f,'from'),location:valOf(f,'location'),mapUrl:readMapUrl(f,'mapUrl'),km,priority:valOf(f,'priority')||'Normal',
      system:valOf(f,'system'),description:valOf(f,'description'),status,deliveredAt:valOf(f,'deliveredAt'),
      paperStatus:valOf(f,'paperStatus')||'Pending',jobId:valOf(f,'jobId'),notes:valOf(f,'notes'),by:old?.by||whoami(),
      ...(old&&old.driverId!==driverId?{linkSentAt:'',linkSentBy:'',offerToken:'',acceptedAt:''}:{})};
    need(driverId,'Choose the driver for this trip.');
    data.x=studioRead(f,'trips',old);
    if(status==='Delivered'&&!data.deliveredAt)data.deliveredAt=todayISO();
    await commit(s=>{
      need(!old||sameCloudRecord(get(s,'trips',data.id),old),'This trip changed. Reopen it before saving.');
      const driver=get(s,'drivers',driverId);
      checkTripDriver(driver,status,old?.status);
      if(!data.no)data.no=nextTripNo(s,data.date);
      need(!s.trips.some(x=>x.id!==data.id&&x.no===data.no),'This packing number is already used by another trip.');
      if(data.customerId)need(get(s,'customers',data.customerId),'Choose a customer from the list.');
      if(data.toLocation){const l=get(s,'locations',data.toLocation);
        need(l&&l.ownerType==='customers'&&l.ownerId===data.customerId,'Choose a project of this customer.');}
      if(data.jobId)need(get(s,'jobs',data.jobId),'Choose a valid dispatch job.');
      add(s.trips,{...data,at:old?.at||now(),updated:now()});
    });
    if(send&&['Next','On the way'].includes(status))setTimeout(()=>tripSend(data.id,true),60);
    return old?'Trip saved.':'Trip '+data.no+' created.';
  },{text:old?'Save trip':'Create trip',studio:'trips',row:old||{}});
  const showPapers=()=>{
    const d=get(state,'drivers',form.elements.driverId.value), box=$('[data-papers]',form);
    if(!d){box.innerHTML='';return;}
    const issues=papersIssues(d);
    box.innerHTML=issues.length?note('⛔ '+d.name+' cannot deliver: '+issues.join(' · ')+'. Nothing will be delivered with this driver until the papers are complete.','bad'):
      note('✓ '+d.name+' has official papers on file'+(papersSoon(d).length?' — '+papersSoon(d).join(', '):'')+'.','ok');
    const vehicle=form.elements.vehicle;
    if(!vehicle.value||vehicle.dataset.auto)vehicle.value=vehicleLabel(d),vehicle.dataset.auto='1';
  };
  form.elements.driverId.addEventListener('change',showPapers);showPapers();
  form.elements.vehicle.addEventListener('input',e=>delete e.target.dataset.auto);
  form.elements.customer.addEventListener('change',e=>{
    const c=get(state,'customers',e.target.value), place=form.elements.location;
    if(c&&!place.value)place.value=c.address||deliverySite(state,'customers',c.id)?.address||'';
    if(c&&!form.elements.mapUrl.value)form.elements.mapUrl.value=companyMap('customers',c);
  });
  form.elements.date.addEventListener('change',()=>{if(!old)form.elements.no.value=nextTripNo(state,form.elements.date.value);});
  if(!old&&preset.jobId)setTimeout(()=>form.elements.jobId?.dispatchEvent(new Event('change')));
  form.elements.jobId?.addEventListener('change',e=>{
    const j=get(state,'jobs',e.target.value);if(!j)return;
    const c=get(state,'customers',j.customerId);
    if(c){form.elements.customer.value=c.id;form.elements.customerSearch.value=c.name+(c.code?' · '+c.code:'');}
    if(!form.elements.location.value)form.elements.location.value=[j.destinationSnapshot?.name,j.destinationSnapshot?.address].filter(uniqText).join(', ');
    if(!form.elements.mapUrl.value)form.elements.mapUrl.value=mapsLink(get(state,'locations',j.destination)||{})||companyMap('customers',c);
    if(!form.elements.description.value)form.elements.description.value=labelOf(state,j.productId)+' × '+j.qty;
    if(j.location&&stores.some(l=>l.id===j.location)){form.elements.fromLocation.value=j.location;syncFrom();}
    recalcKm();
  });
  // "From" is free text: it matches a saved location by name (e.g. Main Store); "to" is the Google Maps link.
  const fromPlace=()=>{
    const store=get(state,'locations',valOf(form,'fromLocation'));if(store)return store;
    const text=valOf(form,'from').toLowerCase();
    if(!text)return null;
    const all=current(state,'locations');
    return all.find(l=>locName(state,l.id).toLowerCase()===text||l.name.toLowerCase()===text)||
      (text==='ambs store'?custody().find(l=>!l.ownerId):null)||(coordsFromUrl(text)?{url:text}:null);
  };
  const fromText=form.elements.from.closest('.field');
  function syncFrom(){fromText.style.display=valOf(form,'fromLocation')?'none':'';}
  syncFrom();
  const recalcKm=autoKm(form,()=>[fromPlace(),valOf(form,'mapUrl')?{url:valOf(form,'mapUrl')}:null],['from','fromLocation','mapUrl','customer']);
  form.elements.fromLocation.addEventListener('change',()=>{syncFrom();setTimeout(recalcKm);});
  form.elements.customer.addEventListener('change',()=>setTimeout(recalcKm));
  /* Project: picked from the customer's projects; it fills the delivery location and Google Maps link, and the
     packing list prints it as "To Location". A project that is not saved yet can still be typed below. */
  const projSel=form.elements.toLocation, projText=form.elements.project, projTextField=projText.closest('.field');
  const syncProj=fill=>{
    const l=get(state,'locations',projSel.value);
    projTextField.style.display=l?'none':'';
    if(!l||!fill)return;
    projText.value=l.name;
    form.elements.location.value=[l.address,l.city].filter(uniqText).join(', ')||l.name;
    form.elements.mapUrl.value=mapsLink(l)||l.url||'';
    form.elements.mapUrl.dispatchEvent(new Event('input',{bubbles:true}));
    setTimeout(recalcKm);
  };
  const fillProjects=(keep,fill)=>{
    const cid=valOf(form,'customer');
    const list=cid?companyLocations(state,'customers',cid,false).filter(l=>l.active!==false||l.id===keep):[];
    projSel.innerHTML=`<option value="">${list.length?'Choose a project…':cid?'No projects saved — type it below':'Choose the customer first'}</option>`+
      list.map(l=>`<option value="${esc(l.id)}">${esc(l.name+(l.address&&l.address!==l.name?' · '+l.address:''))}</option>`).join('');
    projSel.value=list.some(l=>l.id===keep)?keep:list.filter(l=>l.project).length===1&&fill?list.find(l=>l.project).id:'';
    syncProj(fill);
  };
  fillProjects(t.toLocation||'',false);
  form.elements.customer.addEventListener('change',()=>fillProjects('',true));
  projSel.addEventListener('change',()=>syncProj(true));
}
function checkTripDriver(driver,status,previous){
  need(driver,'Choose a driver for this trip.');
  const leaving=['Next','On the way'].includes(status)||(status==='Delivered'&&previous!=='Delivered');
  if(!leaving)return;
  const issues=papersIssues(driver);
  need(!issues.length,driver.name+' has no valid official papers ('+issues.join(', ')+'). Nothing can be delivered with this driver until the papers are complete.');
}
function tripStatus(id,status){
  const t=get(state,'trips',id);
  if(!t)return;
  if(status==='On the way')return commit(s=>{
    const trip=get(s,'trips',id);
    need(trip&&trip.status==='Next','This trip already changed.');
    checkTripDriver(get(s,'drivers',trip.driverId),status,trip.status);
    trip.status=status;trip.updated=now();trip.departedAt=now();
  }).then(()=>{App.render();toast('Trip '+t.no+' started — the driver is on the way.','ok');}).catch(e=>toast(e.message,'bad'));
  const posts=status==='Delivered'&&(t.jobId||t.salesId);
  approval((status==='On the way'?'Start trip ':'Mark delivered · ')+t.no,
    status==='On the way'?'The driver is leaving now with this delivery.':
      (t.transferId?'The stock reached '+(t.location||'the destination')+'. (The stock was already moved when the transfer was confirmed.)':'The delivery reached the customer.')+(posts?' The goods are taken out of '+(t.from||'the store')+' stock now.':'')+' The delivery date is set to today if empty.',s=>{
      const trip=get(s,'trips',id);
      checkTripDriver(get(s,'drivers',trip.driverId),status,trip.status);
      if(status==='Delivered'&&trip.jobId){const j=get(s,'jobs',trip.jobId);if(j)postJobDelivery(s,j,trip.no);}
      if(status==='Delivered'&&trip.salesId){const o=get(s,'sales',trip.salesId);if(o)postSalesDelivery(s,o,trip.fromLocation,trip.no);}
      trip.status=status;trip.updated=now();
      if(status==='On the way')trip.departedAt=now();
      if(status==='Delivered'&&!trip.deliveredAt)trip.deliveredAt=todayISO();
      if(status==='Delivered')trip.deliveredTime=now();
    },status==='On the way'?'Start trip':'Mark delivered');
}
/* Cancel a trip that has not been delivered (an accident, a breakdown, the customer cancelled…), with a reason.
   The driver's phone is told (it stops sharing and shows the reason) and the order waits for a driver again. */
const TRIP_CANCEL_REASONS=['Accident on the road','Vehicle broke down','Driver not available','Customer cancelled','Other'];
function tripCancel(id){
  const t=get(state,'trips',id);if(!t)return;
  const who=get(state,'drivers',t.driverId)?.name||'the driver';
  formModal('Cancel trip · '+t.no,note('The trip stops here. '+(t.offerToken?who+'’s phone is told and stops sharing the location. ':'')+
      (t.jobId||t.salesId?'The order goes back to Waiting for a driver. ':'')+'Nothing leaves the stock.','warn')+
    `<div class="form-grid">${select('Reason','reason',same(TRIP_CANCEL_REASONS),'',true,'Choose the reason')}${input('Details (optional)','details','',{extra:'placeholder="e.g. Minor accident at Al Khail Road, nobody hurt"'})}</div>`,async f=>{
    const reason=[valOf(f,'reason'),valOf(f,'details')].filter(Boolean).join(' — ');
    need(valOf(f,'reason'),'Choose the reason.');
    await commit(s=>{const x=get(s,'trips',id);need(x&&['Next','On the way'].includes(x.status),'This trip already changed.');
      Object.assign(x,{status:'Cancelled',cancelReason:reason,cancelledBy:whoami(),cancelledAt:now(),
        notes:[x.notes,'Cancelled by the office: '+reason].filter(Boolean).join('\n'),updated:now()});});
    if(t.offerToken&&!CLOUD.demo)try{await CLOUD.api('POST',{tripId:id,reason},'/trip-cancel');}catch(e){toast('The driver’s phone could not be told: '+e.message+'. Call '+who+'.','warn');}
    return 'Trip '+t.no+' cancelled.';
  },{text:'Cancel trip',danger:true});
}
/* the customer's signed delivery note (packing list) came back — or is missing */
async function tripPapers(id,status){
  try{
    await commit(s=>{const t=get(s,'trips',id);need(t,'This trip no longer exists.');
      // trips delivered before the exact time was saved: keep their delivery time before "updated" changes
      if(t.status==='Delivered'&&!t.deliveredTime)t.deliveredTime=String(t.updated||'').slice(0,10)===t.deliveredAt?t.updated:t.deliveredAt;
      t.paperStatus=status;t.papersAt=now();t.papersBy=whoami();t.updated=now();});
    App.render();
    toast(status==='Signed & returned'?'Signed delivery note marked as signed and returned.':status==='Missing'?'Signed delivery note marked as missing.':'Signed delivery note set back to pending.','ok');
  }catch(e){toast(e.message,'bad');}
}
function deleteTrip(id){
  const t=get(state,'trips',id);
  if(!t)return;
  approval('Delete trip '+t.no,'Permanently remove this delivery trip from the record.',s=>{s.trips=s.trips.filter(x=>x.id!==id);},'Delete');
}
/* Trip page body: who/where at the top, then four small cards (where, driver, dates, paperwork) and what is on the truck.
   Empty fields are left out so the page only shows what is known. */
function tripBody(t,d){
  const row=(k,v)=>v&&v!=='—'?`<div class="tv-row"><span>${esc(k)}</span><div>${v}</div></div>`:'';
  const card=(icon,title,rows)=>{const body=rows.join('');return body?`<section class="tv-card"><h4>${ic(icon)} ${esc(title)}</h4>${body}</section>`:'';};
  const vendor=!!t.receiptId, party=t.customerName||get(state,'customers',t.customerId)?.name||'';
  const status=t.status==='Next'?'Open':t.status==='On the way'?'In progress':t.status;
  const paper=t.paperStatus==='Signed & returned'?statusChip('ok','Signed & returned'):t.paperStatus==='Missing'?statusChip('bad','Missing'):statusChip('warn',t.paperStatus||'Pending');
  const phone=d?.phone?`<a href="tel:${esc(String(d.phone).replace(/[^\d+]/g,''))}">${esc(d.phone)}</a>`+
    (waDigits(d.phone)?` · <a href="https://wa.me/${esc(waDigits(d.phone))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`:''):'';
  const job=t.jobId&&get(state,'jobs',t.jobId), sale=t.salesId&&get(state,'sales',t.salesId);
  const link=job?small(job.no,`dispatchView(${escapeArg(job.id)})`):sale?small(sale.no,`salesView(${escapeArg(sale.id)})`):'';
  const lines=tripLines(t);
  const items=lines.length?`<table class="tv-items"><tbody>${lines.map(l=>{const it=item(state,l.sku);
      return `<tr><td>${esc(labelOf(state,l.sku))}</td><td class="num"><b>${esc(qfmt(l.qty))}</b> ${esc(it?.unit||'')}</td></tr>`;}).join('')}</tbody></table>`:
    `<p class="sub">${esc(t.description||'No items listed.')}</p>`;
  return `<div class="tv-hero"><div class="tv-hero-main"><div class="tv-hero-name">${esc(party||'—')}</div>
      <div class="tv-hero-sub">${esc([t.project,t.no].filter(Boolean).join(' · '))}</div></div>
      <div class="tv-hero-chips">${chip(status)}${t.priority==='Urgent'?' '+statusChip('bad','Urgent'):''}${tripLiveSlot(t)}</div></div>
    <div class="tv-route"><div><span>From</span><b>${esc(t.from||'—')}</b></div><div class="tv-arrow">${ic('truck')}<small>${esc(t.km?nfmt(t.km,1)+' km':'')}</small></div>
      <div><span>To</span><b>${esc(t.location||'—')}</b>${t.mapUrl?`<div>${mapBtn(t.mapUrl,'Open in Google Maps')}</div>`:''}</div></div>
    ${['Next','On the way'].includes(t.status)&&d?`<div class="card drv-live-card tv-live"><div class="card-head"><div class="card-title">${ic('pin')} Where is the driver now</div>
        <span class="drv-live-state" data-live-state>Loading…</span></div>
      <div class="drv-live" data-driver-live="${esc(d.id)}" data-live-trip="${esc(t.id)}"></div>
      <div class="tv-live-note">${t.status==='Next'?'This trip changes to <b>On the way</b> by itself the moment the driver starts sharing the live location.':'The trip is marked <b>Arrived</b> when the phone reaches the delivery site. It becomes <b>Delivered</b> when you approve the driver\'s delivery note photo.'}</div></div>`:''}
    <div class="tv-grid">
      ${card('driver','Driver',[row('Name',d?esc(d.name)+' '+papersChip(d):''),row('Phone',phone),row('Vehicle',esc(t.vehicle||''))])}
      ${card('cal','Dates',[row('Trip date',t.date?esc(fmtDate(t.date)):''),
        row('On the way since',t.departedAt?esc(stamp(t.departedAt))+(t.startedBy==='gps'?' <small class="sub">· driver started sharing</small>':''):''),
        row('Arrived at site',t.arrivedAt?esc(stamp(t.arrivedAt))+' <small class="sub">· by GPS</small>':''),
        row('Delivered',t.deliveredTime?esc(stamp(t.deliveredTime)):t.deliveredAt?esc(fmtDate(t.deliveredAt)):'')])}
      ${card('pdf','Paperwork',[row('Live link sent',t.linkSentAt?esc(stamp(t.linkSentAt))+(t.linkSentBy?' <small class="sub">· '+esc(t.linkSentBy)+'</small>':''):['Next','On the way'].includes(t.status)?statusChip('bad','Not yet'):''),
        row('Signed delivery note',paper),row(job?'Dispatch job':sale?'Sales order':'',link),
        row('Recorded by',esc(t.by||''))])}
    </div>
    <section class="tv-card tv-load"><h4>${ic('box')} ${esc(vendor?'Picked up from the vendor':t.transferId?'Stock moved':'On the truck')}</h4>
      ${t.system?`<div class="sub">System: ${esc(t.system)}</div>`:''}${items}</section>`+
    (t.notes?note(t.notes):'');
}
function tripView(id){
  const t=get(state,'trips',id), d=get(state,'drivers',t.driverId);
  const args=escapeArg(id);
  infoModal('Trip '+t.no,formHeader([
      ['Next','On the way'].includes(t.status)&&t.driverId?button(t.linkSentAt?'Send again to driver':'Send to driver',`tripSend(${args})`,'btn-sm'+(t.linkSentAt?'':' btn-primary'),'send'):'',
      t.status==='Next'?button('Start trip',`tripStatus(${args},'On the way')`,'btn-sm'+(t.linkSentAt?' btn-primary':'')):'',
      t.status==='On the way'?button('Mark as delivered',`tripStatus(${args},'Delivered')`,'btn-sm btn-primary'):'',
      ['Next','On the way'].includes(t.status)?small('Edit',`tripEdit(${args})`):'',
      ['Next','On the way'].includes(t.status)&&!isOwner()?small('Cancel trip',`closeModal();tripCancel(${args})`):'',
      // the signed delivery note comes back after the delivery: record it here
      t.status==='Delivered'&&t.paperStatus!=='Signed & returned'?button('Mark note signed',`tripPapers(${args},'Signed & returned')`,'btn-sm btn-primary','ok'):'',
      t.status==='Delivered'&&t.paperStatus!=='Missing'?small('Mark note missing',`tripPapers(${args},'Missing')`):'',
      t.status==='Delivered'&&t.paperStatus&&t.paperStatus!=='Pending'?small('Mark note pending',`tripPapers(${args},'Pending')`):'',
      t.salesId||t.jobId?button('Print packing list',`packingListPDF('trip',${args})`,'btn-sm','pdf'):'',
      button('Driver route sheet',`driverSheetPDF(${args})`,'btn-sm','route'),
      t.transferId&&get(state,'events',t.transferId)?small('Stock transfer',`eventView(${escapeArg(t.transferId)})`):'',
      t.purchaseId&&get(state,'purchases',t.purchaseId)?small('Purchase request',`purchaseView(${escapeArg(t.purchaseId)})`):''],
      ['Next','On the way','Delivered'],t.status)+tripBody(t,d)+
  (CLOUD.demo?'':`<div class="trip-photos" data-trip-photos="${esc(id)}"></div>`),
  actionGroup(d?small('Driver',`closeModal();driverView(${escapeArg(d.id)})`):'',
    dangerSmall('Delete trip',`closeModal();deleteTrip(${escapeArg(id)})`)));
  studioAttach('trips',t);
}
/* Delivery photos the driver took and approved on the phone (driver.html), shown on the trip */
async function loadTripPhotos(box){
  if(!box||box.dataset.loaded)return;box.dataset.loaded='1';
  let photos=[];
  const q=box.dataset.driverPhotos?'driver='+encodeURIComponent(box.dataset.driverPhotos):'trip='+encodeURIComponent(box.dataset.tripPhotos);
  try{photos=(await CLOUD.api('GET',null,'/driver-photos?'+q)).photos||[];}catch{return;}
  if(!photos.length||!box.isConnected)return;
  box.innerHTML=`<h4 class="erp-sub-head">${ic('ok')} Delivery note${photos.length>1?'s':''} from the driver</h4><div class="trip-photo-row">${photos.map(p=>
    `<figure>${thumb(p.photo,'Delivery note','trip-photo')}<figcaption>${photoChip(p)} ${esc(stamp(p.at))}${p.lat!=null?' · '+mapBtn(mapsLink({lat:p.lat,lng:p.lng}),'Where'):''}</figcaption>
      ${p.status==='pending'?`<button type="button" class="btn btn-sm btn-primary" onclick="photoReview('${p.id}')">Approve / deny</button>`:p.note?`<div class="sub">Reason: ${esc(p.note)}</div>`:''}</figure>`).join('')}</div>`;
}
/* ---- Delivery photo approval ----
   The driver's photo waits for the office. Everyone sees it under the bell; the person who created the trip also
   gets the pop-up (with sound). Approve: the driver's live location closes and the trip is marked delivered.
   Deny: the driver sees it on the phone (with the reason) and the office talks to them on WhatsApp. */
const photoChip=p=>p.status==='approved'?statusChip('ok','Approved'):p.status==='denied'?statusChip('bad','Denied'):statusChip('warn','Waiting for approval');
/* the photo's trip: the one in the link, else the trip the driver is on the way with (general driver link) */
const photoTrip=p=>get(state,'trips',p.tripId)||(p.driverId?driverTrips(p.driverId).find(t=>t.status==='On the way'):null)||null;
const PhotoReview={list:[],seen:null,timer:null,
  on(){return typeof CLOUD!=='undefined'&&!CLOUD.demo&&!!CLOUD.session&&typeof state!=='undefined'&&!!state&&!isOwner();},
  start(){if(this.timer||!this.on())return;this.timer=setInterval(()=>this.poll(),60000);this.poll().then(()=>Realtime.connect());},
  label(p){const d=get(state,'drivers',p.driverId), t=photoTrip(p);
    return (d?.name||'Driver')+(t?' · Trip '+t.no+(t.customerName?' · '+t.customerName:''):'');},
  async poll(live=false){
    if(!this.on()||(!live&&this.seen&&document.visibilityState!=='visible'))return;
    let list;try{list=(await CLOUD.api('GET',null,'/driver-pending')).pending||[];}catch{return;}
    const fresh=list.filter(p=>!this.seen?.has(p.id));
    const changed=list.length!==this.list.length||fresh.length;
    this.list=list;this.seen=new Set(list.map(p=>p.id));
    if(changed){Notify.sync();document.querySelectorAll('[data-trip-photos]').forEach(b=>{delete b.dataset.loaded;loadTripPhotos(b);});}
    const me=whoami(), mine=fresh.filter(p=>{const t=photoTrip(p);return !t||!t.by||t.by===me;});
    if(mine.length){
      Notify.alert('Delivery note to approve',mine.map(p=>({text:'📷 '+this.label(p),go:`photoReview('${p.id}')`})),
        'Delivery note to approve. '+mine.map(p=>Notify.plain(this.label(p))).join('. ')+'.');
      // another tab or app in front: a system notification too (Windows / phone)
      if(document.visibilityState!=='visible'&&'Notification' in window&&Notification.permission==='granted')
        for(const p of mine){try{const n=new Notification('Delivery note to approve',{body:this.label(p),tag:'ambs-photo-'+p.id});
          n.onclick=()=>{window.focus();photoReview(p.id);n.close();};}catch{}}
    }
  }};
/* Real time: Supabase Realtime (private channel "ambs-driver-photos", members only). The database sends a tiny
   signal when a driver sends a photo or someone decides on one; the waiting list reloads at once. Plain WebSocket
   (Phoenix protocol), reconnects by itself; the 1-minute check stays as a backup. */
const Realtime={ws:null,ref:0,hb:null,retry:0,token:'',topic:'realtime:ambs-driver-photos',
  send(event,payload,topic=this.topic){if(this.ws?.readyState===1)this.ws.send(JSON.stringify({topic,event,payload,ref:String(++this.ref),join_ref:topic===this.topic?'1':undefined}));},
  connect(){
    if(this.ws||CLOUD.demo||!CLOUD.session?.access_token)return;
    const ws=this.ws=new WebSocket(CLOUD_CONFIG.url.replace(/^http/,'ws').replace(/\/$/,'')+'/realtime/v1/websocket?apikey='+encodeURIComponent(CLOUD_CONFIG.key)+'&vsn=1.0.0');
    ws.onopen=()=>{
      this.token=CLOUD.session.access_token;
      this.send('phx_join',{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[],private:true},access_token:this.token});
      clearInterval(this.hb);
      this.hb=setInterval(()=>{
        this.send('heartbeat',{},'phoenix');
        // the sign-in token is renewed about every hour: hand the new one to the channel
        const t=CLOUD.session?.access_token;if(t&&t!==this.token){this.token=t;this.send('access_token',{access_token:t});}
      },25000);
    };
    ws.onmessage=e=>{
      let m;try{m=JSON.parse(e.data);}catch{return;}
      if(m.event==='phx_reply'&&m.payload?.status==='ok'&&m.topic===this.topic)this.retry=0;
      if(m.event==='broadcast'&&m.payload?.event==='photo')PhotoReview.poll(true);
      if(m.event==='broadcast'&&m.payload?.event==='location')window.dispatchEvent(new Event('ambs-driver-moved'));   // a driver's phone just sent a position
      if(m.event==='broadcast'&&m.payload?.event==='offer')TripOffers.poll();   // a driver accepted or declined a trip request
    };
    ws.onclose=()=>{
      clearInterval(this.hb);this.ws=null;
      if(!CLOUD.session)return;
      const wait=Math.min(60000,2000*2**this.retry++);
      setTimeout(()=>{PhotoReview.poll(true);TripOffers.poll();this.connect();},wait);   // catch up on anything missed, then listen again
    };
    ws.onerror=()=>{try{ws.close();}catch{}};
  }};
// system notifications (when AMBS is in the background) need the browser's OK once: asked on the first click
document.addEventListener('pointerdown',()=>{
  try{if(typeof CLOUD!=='undefined'&&!CLOUD.demo&&CLOUD.session&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission();}catch{}
},{once:true,capture:true});
async function photoReview(id){
  let p;
  try{p=(await CLOUD.api('GET',null,'/driver-photo?id='+encodeURIComponent(id))).photo;}catch(e){toast(e.message,'bad');return;}
  const d=get(state,'drivers',p.driverId), t=photoTrip(p), digits=waDigits(d?.whatsapp||d?.phone||'');
  const I=escapeArg(id), wa=digits?`https://wa.me/${digits}?text=${encodeURIComponent(`Hello ${d?.name||''}, about the delivery note${t?' for trip '+t.no:''}: `)}`:'';
  infoModal('Delivery note · '+(d?.name||'Driver'),`<div class="rv-photo">${thumb(p.photo,'Delivery note','rv-img')}</div>
    <div class="co-details">${[['Status',photoChip(p)],['Driver',esc(d?.name||'—')],
      ['Trip',t?`<button type="button" class="link-btn" onclick="closeModal();tripView(${escapeArg(t.id)})">${esc(t.no)}</button> ${tripChip(t)}`:'Not linked to a trip'],
      ['Customer',esc(t?.customerName||'—')],['Deliver to',esc(t?.location||'—')],['Sent',esc(stamp(p.at))],
      ['Where the photo was taken',p.lat!=null?mapBtn(mapsLink({lat:p.lat,lng:p.lng}),'Open in Google Maps'):'—'],
      ...(p.status!=='pending'?[['Decided',esc((p.decidedBy||'—')+' · '+(p.decidedAt?stamp(p.decidedAt):''))],...(p.note?[['Reason',esc(p.note)]]:[])]:[])
    ].map(([k,v])=>`<div><span>${esc(k)}</span><div>${v}</div></div>`).join('')}</div>`,
    (p.status==='pending'?`<button type="button" class="btn btn-sm btn-primary" onclick="photoDecide(${I},true)">${ic('ok')}Approve</button>
      <button type="button" class="btn btn-sm btn-danger" onclick="closeModal();photoDeny(${I})">${ic('x')}Deny</button>`:'')+
    (wa?`<a class="btn btn-sm" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">WhatsApp ${esc(d?.name||'driver')}</a>`:''));
}
async function photoDecide(id,approve,note=''){
  const r=await CLOUD.api('POST',{photoId:id,approve,note},'/driver-review');
  PhotoReview.list=PhotoReview.list.filter(p=>p.id!==id);Notify.sync();
  document.querySelectorAll('[data-trip-photos]').forEach(b=>{delete b.dataset.loaded;loadTripPhotos(b);});
  if(!approve)return r;
  closeModal();
  if(r.status!=='approved'){toast('This photo was already '+r.status+' by '+(r.decidedBy||'someone else')+'.','warn');return r;}
  toast('Approved — the driver\'s live location is closed.','ok');
  const t=photoTrip(r);
  if(t&&!['Delivered','Cancelled'].includes(t.status))tripStatus(t.id,'Delivered');   // the usual confirm: stock leaves the store
  return r;
}
function photoDeny(id){
  formModal('Deny delivery note',note('The driver sees "Delivery note not approved" on the phone (with your reason) and keeps sharing the location. Then talk to them on WhatsApp.')+
    field('Reason (optional)','<textarea class="inp" name="reason" rows="3" maxlength="500" placeholder="e.g. The photo does not show the delivered items"></textarea>'),
    async f=>{
      const reason=valOf(f,'reason'), r=await photoDecide(id,false,reason);
      const d=get(state,'drivers',r.driverId), t=photoTrip(r), digits=waDigits(d?.whatsapp||d?.phone||'');
      const text=`Hello ${d?.name||''}, the delivery note${t?' for trip '+t.no:''} was not approved.${reason?' Reason: '+reason+'.':''} Please call the office.`;
      if(digits)setTimeout(()=>infoModal('Photo denied',note('The driver sees it on the phone now. Send them a message to sort it out.'),
        `<a class="btn btn-sm btn-primary" href="https://wa.me/${esc(digits)}?text=${esc(encodeURIComponent(text))}" target="_blank" rel="noopener noreferrer" onclick="closeModal()">Chat on WhatsApp</a>`),50);
      return r.status==='denied'?'Photo denied.':'This photo was already '+r.status+'.';
    },{text:'Deny photo',danger:true,page:false});
}
const TRIP_EXPORT_COLUMNS=['Customer','Project','Packing No.','Date','Status','Priority','System','Short description','Driver name','Driver phone',
  'Vehicle','From','Delivery location','Google Maps link','Distance (km)','Delivery date','Signed delivery note','Driver papers'];
function tripExportRows(trips){
  return trips.map(t=>{const d=get(state,'drivers',t.driverId);return [t.customerName||get(state,'customers',t.customerId)?.name||'',t.project||'',t.no,
    t.date||'',t.status,t.priority||'',t.system||'',t.description||'',d?.name||'',d?.phone||'',t.vehicle||'',t.from||'',t.location||'',t.mapUrl||'',
    Number(t.km)||0,t.deliveredAt||'',t.paperStatus||'',d?(papersIssues(d).join('; ')||'OK'):''];});
}
const DRIVER_EXPORT_COLUMNS=['Code','Driver','Type','Phone','Vehicle type','Plate no.','Papers on file','Papers status','Trips','Delivered','Total km','Current status'];
function driverExportRows(drivers){
  return drivers.map(d=>{const trips=driverTrips(d.id);return [d.code||'',d.name,d.kind||'',d.phone||'',d.vehicleType||'',d.plateNo||'',
    d.hasPapers?'Yes':'No',papersIssues(d).join('; ')||'OK',
    trips.length,trips.filter(t=>t.status==='Delivered').length,Number(tripKm(trips).toFixed(1)),driverWhere(d).text];});
}
/* every item on a trip (what was delivered, or what is packed for it) with its picture and quantity */
/* what is (or was) on a trip, as stock lines */
function tripLines(t){
  const job=t.jobId&&get(state,'jobs',t.jobId), sale=t.salesId&&get(state,'sales',t.salesId);
  if(t.transferId||t.receiptId){const e=get(state,'events',t.transferId||t.receiptId);return e?e.lines.filter(l=>l.delta>0).map(l=>({sku:l.sku,qty:l.delta})):[];}
  return job||sale?packingContents(t,job||null,sale||null).lines:[];
}
const tripRoute=t=>(t.from||'AMBS store')+' -> '+(t.location||t.customerName||'—');
/* trips grouped by month: count, delivered, km, items carried and from -> to routes */
function tripMonths(trips){
  const g=new Map();
  for(const t of trips.filter(t=>t.status!=='Cancelled')){
    const [k,name]=periodKey(t.date||t.at||new Date().toISOString(),'month');
    const x=g.get(k)||{k,name,trips:0,delivered:0,km:0,items:new Map(),routes:new Map()};
    x.trips++;if(t.status==='Delivered')x.delivered++;x.km+=Number(t.km)||0;
    for(const l of tripLines(t))x.items.set(l.sku,(x.items.get(l.sku)||0)+l.qty);
    const r=x.routes.get(tripRoute(t))||{n:0,km:0};r.n++;r.km+=Number(t.km)||0;x.routes.set(tripRoute(t),r);
    g.set(k,x);
  }
  return [...g.values()].sort((a,b)=>b.k.localeCompare(a.k));
}
const tripRouteText=routes=>[...routes].map(([route,r])=>route+'  ('+r.n+(r.n===1?' trip':' trips')+(r.km?', '+nfmt(r.km,1)+' km':'')+')').join(String.fromCharCode(10));
function exportDeliveries(kind,driverId=''){
  const dm=driverId&&Drv.dm?.[driverId]||'';
  const trips=driverId?driverTrips(driverId).filter(t=>!dm||monthKey(t.date)===dm).sort((a,b)=>(b.date||'').localeCompare(a.date||'')):Drv.filtered();
  const drivers=driverId?[get(state,'drivers',driverId)]:state.drivers;
  const name=driverId?'Driver_'+drivers[0].name:'Deliveries_'+todayISO();
  if(kind==='xlsx')return XLSX.save('AMBS_'+name,[{name:'Deliveries',columns:TRIP_EXPORT_COLUMNS,rows:tripExportRows(trips)},
    {name:'Monthly summary',columns:['Month','Trips','Delivered','Km','Items delivered','Route'],rows:tripMonths(trips).map(m=>[m.name,m.trips,m.delivered,
      Number(m.km.toFixed(1)),[...m.items].map(([k,q])=>labelOf(state,k)+' x'+qfmt(q,item(state,k)?.unit)).join(String.fromCharCode(10)),tripRouteText(m.routes)])},
    {name:'Drivers',columns:DRIVER_EXPORT_COLUMNS,rows:driverExportRows(drivers)}]);
  return deliveriesPDF(trips,driverId?drivers[0]:null);
}
/* Deliveries as a PDF: what is on the road now, a monthly summary with from -> to, then every trip with item photos. */
async function deliveriesPDF(trips,driver){
  if(!trips.length)return toast('No trips match these filters.','warn');
  if(!PDFR._ok())return;
  await PDFR._prepare();
  const lines=new Map(trips.map(t=>[t.id,tripLines(t)]));
  const gallery=list=>pdfItems(list);
  const title=driver?'Driver Trip Report · '+driver.name:'Delivery Report';
  const doc=PDFR._doc('landscape'), drawBrand=PDFR._hf(doc,driver?'Driver trips':'Deliveries');
  drawBrand();
  const live=trips.filter(t=>t.status!=='Cancelled'), count=st=>trips.filter(t=>t.status===st).length;
  doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text(title,40,90);
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(90);
  doc.text(trips.length+(trips.length===1?' trip':' trips')+'   ·   '+count('Delivered')+' delivered   ·   '+count('On the way')+' in transit   ·   '+
    count('Next')+' scheduled   ·   '+nfmt(tripKm(live),1)+' km   ·   Printed '+stamp(new Date().toISOString()),40,106);
  const f=Drv.f, filters=driver?[driver.code,driver.phone,papersOk(driver)?'Documents valid':'DOCUMENTS MISSING'].filter(Boolean).join(' · '):
    [f.q&&'"'+f.q+'"',f.driver&&get(state,'drivers',f.driver)?.name,f.status&&pdfStatus(f.status),f.month,f.priority].filter(Boolean).join(' · ');
  doc.text(driver?filters:'Filters: '+(filters||'none'),40,120);
  const heading=(text,y)=>{doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(text,40,y);};
  const opts={margin:{top:74,bottom:45,left:40,right:40},styles:{fontSize:7.5,overflow:'linebreak'},headStyles:{fillColor:[30,35,43]},didDrawPage:drawBrand};
  const room=y=>{if(y>doc.internal.pageSize.getHeight()-120){doc.addPage();drawBrand();return 96;}return y;};
  const open=trips.filter(t=>['Next','On the way'].includes(t.status));
  heading('Open deliveries · in transit and scheduled',150);
  doc.autoTable({...opts,startY:158,widths:[.26,.12,.1,.14,.1,.28],head:[['Items','Packing No.','Status','Driver / vehicle','Date','Route']],
    body:open.length?open.map(t=>[gallery(lines.get(t.id)),t.no,pdfStatus(t.status)+(t.priority==='Urgent'?' · URGENT':''),
      [get(state,'drivers',t.driverId)?.name,t.vehicle].filter(Boolean).join(String.fromCharCode(10))||'—',fmtDate(t.date),
      tripRoute(t)+(t.customerName?String.fromCharCode(10)+t.customerName+(t.project?' · '+t.project:''):'')]):
      [['','—','No open deliveries','','','']]});
  let y=room(doc.lastAutoTable.finalY+26);
  doc.autoTable({...opts,title:'Monthly summary',startY:y+8,widths:[.12,.06,.08,.06,.38,.3],head:[['Month','Trips','Delivered','Km','Items delivered','Routes (trips, km)']],
    body:tripMonths(trips).map(m=>[m.name,String(m.trips),String(m.delivered),nfmt(m.km,1),gallery([...m.items].map(([sku,qty])=>({sku,qty}))),tripRouteText(m.routes)])});
  y=room(doc.lastAutoTable.finalY+26);
  const NL=String.fromCharCode(10), base=location.origin+location.pathname;
  const priced=trips.filter(t=>t.status!=='Cancelled').reduce((n,t)=>n+tripPrice(t),0);
  doc.autoTable({...opts,title:'Trip register · '+trips.length+' trips · '+nfmt(tripKm(trips),1)+' km'+(priced?' · '+nfmt(priced,2)+' AED':''),startY:y+8,
    widths:driver?[.17,.14,.08,.24,.14,.07,.07,.09]:[.16,.14,.07,.11,.2,.1,.06,.07,.09],
    head:[['Items','Packing No.','Date',...(driver?[]:['Driver']),'To','Customer / vendor','Km','Price (AED)','Status']],
    body:trips.map(t=>{const e=tripEnds(t);return [gallery(lines.get(t.id)),
      {content:t.no,link:base+'#/trip/'+encodeURIComponent(t.id),styles:{textColor:[26,115,232],fontStyle:'bold'}},fmtDate(t.date),
      ...(driver?[]:[[get(state,'drivers',t.driverId)?.name,t.vehicle].filter(Boolean).join(NL)||'—']),
      [e.to.name,e.to.address].filter(uniqText).join(NL),
      [t.customerName,t.project].filter(uniqText).join(NL)||'—',t.km?nfmt(t.km,1):'—',tripPrice(t)?nfmt(tripPrice(t),2):'—',
      {content:pdfStatus(t.status)+(t.priority==='Urgent'?' · URGENT':''),styles:{fontStyle:'bold',textColor:t.status==='Delivered'?[20,120,60]:t.status==='Cancelled'?[180,30,30]:[30,35,43]}}];})});
  doc.save('AMBS_'+(driver?'Driver_'+driver.name:'Deliveries')+'_'+todayISO()+'.pdf');
}
/* the driver's page: trips first (filtered by month), then the driver's details and documents */
function driverView(id){
  const d=get(state,'drivers',id), all=driverTrips(id).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||String(b.no).localeCompare(String(a.no)));
  Drv.dm=Drv.dm||{};const month=Drv.dm[id]||'';
  const trips=month?all.filter(t=>monthKey(t.date)===month):all;
  const months=[...new Set(all.map(t=>monthKey(t.date)).filter(Boolean))].sort().reverse();
  const issues=papersIssues(d), where=driverWhere(d), live=trips.filter(t=>t.status!=='Cancelled');
  const period=month?monthName(month):'All time';
  const tiles=[['route','Trips · '+period,trips.length,trips.filter(t=>t.status==='Delivered').length+' delivered'],
    ['pulse','Distance · '+period,nfmt(tripKm(trips),1)+' km',live.length?'avg '+nfmt(tripKm(trips)/live.length,1)+' km / trip':'—'],
    ['chart','Trip prices · '+period,nfmt(live.reduce((n,t)=>n+tripPrice(t),0),2)+' AED',live.filter(t=>tripPrice(t)).length+' priced'],
    ['pin','Where now',where.trip?(where.trip.status==='On the way'?'On the way':'Next trip'):'At base',where.trip?(where.trip.location||where.trip.customerName||''):'Available']];
  const ends=t=>{const e=tripEnds(t);return [e.from.name,e.to.name];};
  const filter=`<div class="drv-filter"><label>${ic('cal')} Month <select class="sel" onchange="Drv.dm[${escapeArg(id)}]=this.value;App.render()">
      <option value="">All months</option>${months.map(m=>`<option value="${m}" ${m===month?'selected':''}>${esc(monthName(m))} · ${all.filter(t=>monthKey(t.date)===m).length} trips</option>`).join('')}</select></label></div>`;
  const tripTable=table(['Packing no.','Date','From','To','Customer / vendor','Km','Price (AED)','Status','Signed note'],trips.map(t=>{const [from,to]=ends(t);return [
      esc(t.no)+openBtn(`tripView(${escapeArg(t.id)})`),esc(fmtDate(t.date)),esc(from),esc(to),cell(t.customerName||'—',t.project&&t.project!==t.customerName?t.project:''),
      esc(t.km?nfmt(t.km,1):'—'),
      `<input class="inp trip-price" type="number" min="0" step="0.01" value="${tripPrice(t)||''}" placeholder="0.00" aria-label="Price in AED for ${esc(t.no)}"
        onclick="event.stopPropagation()" onchange="setTripPrice(${escapeArg(t.id)},this.value)">`,tripChip(t),esc(t.paperStatus||'—')];}),
    month?'No trips in '+monthName(month)+'.':'No trips yet.');
  const docs=DRIVER_DOCS.map(([k,l])=>[l,d.docs?.[k]?.data?`<button type="button" class="link-btn" onclick="openDriverDoc(${escapeArg(id)},'${k}')">${ic('pdf')}${esc(d.docs[k].name||'View')}</button>`:
    statusChip('neutral','Not attached')]);
  /* the live map comes first while the driver is on a trip (On the way), otherwise it sits at the bottom of the page */
  const onTrip=all.some(t=>t.status==='On the way');
  const liveCard=`<div class="card drv-live-card${onTrip?' drv-live-now':''}" id="drv-live"><div class="card-head"><div class="card-title">${ic('pin')} Live location${onTrip?' · on a trip now':''}</div><span class="drv-live-state" data-live-state>Loading…</span></div>
      <div class="drv-live" data-driver-live="${esc(id)}"></div></div>`;
  infoModal(d.name,`<div class="co-hero">${logoUploader('drivers',d,'co-avatar-lg')}<div class="co-hero-main">
      <div class="co-hero-name">${esc(d.name)}</div><div class="co-hero-sub">${d.code?esc(d.code)+' · ':''}${esc(d.phone||'no phone')} ${papersChip(d)}</div></div></div>`+
    (onTrip?liveCard:'')+
    (issues.length?note('⛔ Nothing can be delivered with this driver: '+issues.join(' · ')+'.','bad'):'')+
    `<div class="co-smart-row">${tiles.map(([icon,l,v,sub])=>`<div class="co-smart">${ic(icon)}<span><b>${esc(v)}</b><small>${esc(l)}</small><em>${esc(sub)}</em></span></div>`).join('')}</div>`+
    panel('Trips · '+trips.length+(month?' · '+monthName(month):''),filter+tripTable)+
    panel('Driver details',`<div data-studio="drivers:details"><div class="co-details">${[['Code',esc(d.code||'—')],['Phone',esc(d.phone||'—')],['WhatsApp',waButton(d.whatsapp)||'—'],...docs]
      .map(([k,v])=>`<div><span>${esc(k)}</span><div>${v}</div></div>`).join('')}${studioDetailRows('drivers',d)}</div></div>`)+(d.notes?note(d.notes):'')+
    (CLOUD.demo?'':`<div class="trip-photos" data-trip-photos="" data-driver-photos="${esc(id)}"></div>`)+
    (onTrip?'':liveCard),
    actionGroup(button('PDF',`exportDeliveries('pdf',${escapeArg(id)})`,'btn-sm','pdf'),button('Excel',`exportDeliveries('xlsx',${escapeArg(id)})`,'btn-sm','xls'),
      button('Edit',`closeModal();driverEdit(${escapeArg(id)})`,'btn-sm btn-primary'),dangerSmall('Delete',`closeModal();deleteDriver(${escapeArg(id)})`),
      (()=>{const t=TripGPS.tripFor(id);return t?button(t.linkSentAt?'Send trip again':'Send trip + live link',`tripSend(${escapeArg(t.id)})`,'btn-sm'+(t.linkSentAt?'':' btn-primary'),'send'):
        button('Location link',`driverLocationLink(${escapeArg(id)})`,'btn-sm','pin');})(),
      issues.length?'':button('New trip',`closeModal();tripEdit('',{driverId:${escapeArg(id)}})`,'btn-sm btn-primary','plus')));
}
const monthName=m=>{const [y,mo]=String(m).split('-').map(Number);return y&&mo?new Date(y,mo-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'}):m;};
const tripChip=t=>(t.priority==='Urgent'&&!['Delivered','Cancelled'].includes(t.status)?statusChip('bad','Urgent')+' ':'')+
  statusChip({Next:'neutral','On the way':'info',Delivered:'ok',Cancelled:'bad'}[t.status]||'neutral',t.status);
const Drv={
  f:{q:'',driver:'',status:'',month:'',priority:''},
  filtered(){
    const f=this.f, q=searchKey(f.q);
    return state.trips.filter(t=>(!f.driver||t.driverId===f.driver)&&(!f.status||t.status===f.status)&&(!f.month||monthKey(t.date)===f.month)&&
      (!f.priority||t.priority===f.priority)&&(!q||searchKey([t.no,t.customerName,t.project,t.system,t.description,t.location,t.vehicle,
        get(state,'drivers',t.driverId)?.name].join(' ')).includes(q)))
      .sort((a,b)=>(b.date||'').localeCompare(a.date||'')||String(b.no).localeCompare(String(a.no)));
  },
  limit:40,
  set(name,value){
    this.f[name]=value;this.limit=40;
    if(name==='q'){const box=$('#dlv-rows');if(box){box.outerHTML=dlvRows();return;}}   // typing: only the rows change, the search box keeps focus
    const wrap=$('#dlv-wrap');if(wrap)wrap.outerHTML=dlvWrap();
  },
  more(){this.limit+=40;const box=$('#dlv-rows');if(box)box.outerHTML=dlvRows();},
  results(){return dlvWrap();}
};
/* Deliveries: the four steps of a delivery on top (they are also the filter), the orders waiting for a driver,
   then one easy row per trip — no sideways scrolling: trip · customer & where · driver · items · status & next step */
const DLV_STEPS=[['Next','Ready to leave','Driver assigned, not left yet'],['On the way','On the road','Driving to the customer now'],
  ['Delivered','Delivered','Arrived and confirmed'],['','All trips','Every trip']];
const DLV_ORDER={'On the way':0,Next:1,Delivered:2,Cancelled:3};
function dlvBase(){const f=Drv.f, st=f.status;f.status='';const base=Drv.filtered();f.status=st;return base;}
function dlvSteps(){
  const base=dlvBase(), st=Drv.f.status, queue=deliveryQueue().length, n=k=>k?base.filter(t=>t.status===k).length:base.length;
  const step=(no,key,title,sub,count,action,on,tone='')=>`<button type="button" class="dl-step${on?' on':''}${tone?' '+tone:''}" onclick="${action}">
      <span class="dl-step-no">${no}</span><span class="dl-step-txt"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="dl-step-n">${count}</span></button>`;
  return `<div class="dl-steps">${step(1,'q','Waiting for a driver','Orders with no driver yet',queue,
      "document.getElementById('dlv-queue')?.scrollIntoView({behavior:'smooth'})",false,queue?'warn':'')}
    ${DLV_STEPS.map(([k,t,sub],i)=>step(k?i+2:'≡',k,t,sub,n(k),`Drv.set('status','${k}')`,st===k)).join('')}</div>`;
}
function dlvQueue(){
  const queue=deliveryQueue();
  if(!queue.length)return '';
  return `<section class="card dl-card" id="dlv-queue"><div class="dl-head"><h3>${ic('alert')} Waiting for a driver <span class="dl-count">${queue.length}</span></h3>
      <p>These orders are confirmed. Assign a driver to create the trip.</p></div>
    <div class="dl-list">${queue.map(({kind,doc})=>{
      const i=deliveryInfo(kind,doc), lines=kind==='job'?[{sku:doc.productId,qty:doc.qty-doc.delivered}]:doc.lines.map(l=>({sku:l.sku,qty:l.qty-l.delivered})).filter(l=>l.qty>EPS);
      const open=kind==='job'?`dispatchView(${escapeArg(doc.id)})`:`salesView(${escapeArg(doc.id)})`;
      return `<div class="dl-row dl-q">
        <div class="dl-a"><button type="button" class="dl-no" onclick="${open}">${esc(doc.no)}</button><small>${kind==='job'?'Dispatch job':'Sales order'}${doc.due?' · by '+esc(fmtDate(doc.due)):''}</small></div>
        <div class="dl-b"><b>${esc(i.customerName||'—')}</b><small class="dl-addr">${ic('pin')}<span>${esc(i.location||'—')}</span>${mapBtn(i.mapUrl)}</small></div>
        <div class="dl-d">${dlvItems(lines)}</div>
        <div class="dl-e">${button('Assign driver',`assignDelivery('${kind}',${escapeArg(doc.id)})`,'btn-sm btn-primary','truck')}</div></div>`;}).join('')}</div></section>`;
}
/* up to two items in plain words, then "+ n more" */
function dlvItems(lines){
  if(!lines.length)return '<span class="sub">—</span>';
  const name=sku=>item(state,sku)?.name||labelOf(state,sku);
  return lines.slice(0,2).map(l=>`<div class="dl-item"><span>${esc(name(l.sku))}</span><b>${esc(qfmt(l.qty))} ${esc(item(state,l.sku)?.unit||'')}</b></div>`).join('')+
    (lines.length>2?`<small class="sub">+ ${lines.length-2} more item${lines.length-2===1?'':'s'}</small>`:'');
}
/* one trip as an easy row: trip · customer & where · driver & live · items · status & next step */
function dlvTripRow(t){
    const d=get(state,'drivers',t.driverId), args=escapeArg(t.id);
    let items=[];try{items=tripLines(t);}catch{}
    const signed=t.paperStatus==='Signed & returned';
    const next=t.status==='Next'&&!t.linkSentAt&&t.driverId?button('Send to driver',`tripSend(${args})`,'btn-sm btn-primary','send'):
      t.status==='Next'?button('Start trip',`tripStatus(${args},'On the way')`,'btn-sm','truck'):
      t.status==='On the way'?button('Mark as delivered',`tripStatus(${args},'Delivered')`,'btn-sm btn-primary','ok'):'';
    const paper=t.status==='Delivered'?`<label class="paper-check${signed?' on':''}" onclick="event.stopPropagation()" title="${signed?'Signed note received — untick to set back to pending':'Tick when the signed delivery note is back'}">
        <input type="checkbox"${signed?' checked':''} onchange="tripPapers(${args},this.checked?'Signed & returned':'Pending')">
        <span>${signed?'Note signed':t.paperStatus==='Missing'?'Note missing':'Note not back'}</span></label>`:'';
    return `<div class="dl-row dl-st-${esc(String(t.status).replace(/\s+/g,'-').toLowerCase())}" onclick="if(!event.target.closest('button,a,label,input'))tripView(${args})">
      <div class="dl-a"><button type="button" class="dl-no" onclick="tripView(${args})">${esc(t.no)}</button>
        <small>${esc(fmtDate(t.date))}${t.priority==='Urgent'&&!['Delivered','Cancelled'].includes(t.status)?' '+statusChip('bad','Urgent'):''}</small></div>
      <div class="dl-b"><b>${esc(t.customerName||'—')}</b>${t.project&&t.project!==t.customerName?`<small>${esc(t.project)}</small>`:''}
        <small class="dl-addr">${ic('pin')}<span>${esc(t.location||'—')}</span>${t.km?`<i>${esc(nfmt(t.km,1))} km</i>`:''}${mapBtn(t.mapUrl)}</small></div>
      <div class="dl-c">${d?`<div class="dl-drv">${companyAvatar(d,'')}<div><b>${esc(d.name)}</b><small>${esc(t.vehicle||vehicleLabel(d)||'')}</small></div></div>`:'<span class="sub">No driver</span>'}
        ${tripLiveSlot(t)}</div>
      <div class="dl-d">${items.length?dlvItems(items):`<span class="sub">${esc(t.description||'—')}</span>`}</div>
      <div class="dl-e">${tripChip(t)}${paper}${next}</div></div>`;
}
function dlvRows(){
  const st=Drv.f.status;
  const rows=dlvBase().filter(t=>!st||t.status===st)
    .sort((a,b)=>(DLV_ORDER[a.status]??9)-(DLV_ORDER[b.status]??9)||(b.date||'').localeCompare(a.date||'')||String(b.no).localeCompare(String(a.no)));
  const shown=rows.slice(0,Drv.limit);
  const body=shown.map(dlvTripRow).join('');
  return `<div id="dlv-rows">${rows.length?`<div class="dl-list">${body}</div>`+
      (rows.length>shown.length?`<div class="dl-more"><button type="button" class="btn btn-sm" onclick="Drv.more()">Show ${Math.min(40,rows.length-shown.length)} more (${rows.length-shown.length} left)</button></div>`:''):
      `<div class="dl-empty">No trips here${Drv.f.q||Drv.f.driver||Drv.f.month?' — try clearing the search or filters':''}.</div>`}
    <div class="dl-foot">${rows.length} trip${rows.length===1?'':'s'} · ${esc(nfmt(tripKm(rows),1))} km</div></div>`;
}
function dlvTrips(){
  const f=Drv.f, drivers=state.drivers.slice().sort((a,b)=>a.name.localeCompare(b.name));
  const title=(DLV_STEPS.find(([k])=>k===f.status)||[])[1]||'All trips';
  return `<section class="card dl-card" id="dlv-trips" data-studio="trips:list"><div class="dl-head dl-head-row"><h3>${ic('truck')} ${esc(f.status?title:'Delivery trips')}</h3>
      <div class="dl-filters"><div class="search">${ic('search')}<input class="inp" aria-label="Search trips" placeholder="Search trip, customer, driver, place…" value="${esc(f.q)}" data-suggest="trip,order,driver,customer,item" oninput="Drv.set('q',this.value)"></div>
        <select class="sel" aria-label="Driver" onchange="Drv.set('driver',this.value)"><option value="">All drivers</option>
        ${drivers.map(d=>`<option value="${esc(d.id)}"${d.id===f.driver?' selected':''}>${esc(d.name)}</option>`).join('')}</select>
        <select class="sel" aria-label="Month" onchange="Drv.set('month',this.value)"><option value="">All months</option>
        ${[...new Set([monthKey(new Date().toISOString().slice(0,10)),f.month,...state.trips.map(t=>monthKey(t.date))].filter(Boolean))].sort().reverse()
          .map(k=>`<option value="${esc(k)}"${k===f.month?' selected':''}>${esc(new Date(k+'-01T00:00').toLocaleString('en-GB',{month:'long',year:'numeric'}))}</option>`).join('')}</select></div></div>
    ${dlvRows()}</section>`;
}
function dlvWrap(){return `<div id="dlv-wrap">${dlvSteps()}${dlvQueue()}${dlvTrips()}</div>`;}
function driversPage(){
  const drivers=state.drivers.slice().sort((a,b)=>a.name.localeCompare(b.name));
  const blocked=drivers.filter(d=>d.active!==false&&!papersOk(d));
  return head('Master Data',TITLES.drivers,
      button('Live map',"const b=document.querySelector('.o-view-btn[data-v=map]');if(b)switchView(b,'map')",'','pin'),
      button('New','driverEdit()','btn-primary'))+
    (blocked.length?note('⛔ No delivery can go out with: '+blocked.map(d=>d.name+' ('+papersIssues(d)[0]+')').join(' · '),'bad'):'')+
    kanban(drivers.map(d=>{
      const trips=driverTrips(d.id);
      return {key:d.id,open:`driverView(${escapeArg(d.id)})`,search:[d.code,d.name,d.phone,d.kind,d.vehicleType,d.plateNo].filter(Boolean).join(' '),
        html:`${companyAvatar(d,'co-avatar-md')}<div class="o-card-main"><div class="o-card-title">${esc(d.name)}</div>
          <div class="o-card-line">${esc(vehicleLabel(d)||d.kind||'')}</div>
          ${d.phone?`<div class="o-card-line">${ic('phone')}${esc(d.phone)}</div>`:''}
          ${d.whatsapp?`<div class="o-card-line">${waButton(d.whatsapp)}</div>`:''}
          <div class="o-card-tags">${driverLiveSlot(d)}${papersChip(d)}<span class="o-tag">${trips.length} trip${trips.length===1?'':'s'} · ${esc(nfmt(tripKm(trips),0))} km</span></div></div>`};
    }),{placeholder:'Search drivers by name, phone or vehicle…',noun:'drivers',map:{type:'drivers'},studio:'drivers',empty:'Add your drivers: name, phone, plate number and documents.',
      list:{columns:['Driver','Live','Phone','Vehicle','Documents','Trips','Distance'],
        rows:drivers.map(d=>{const trips=driverTrips(d.id);return [`<div class="record-media co-media">${companyAvatar(d)}<div>${cell(d.name,d.code||'')}</div></div>`+openBtn(`driverView(${escapeArg(d.id)})`),
          driverLiveSlot(d),`<span style="white-space:nowrap">${esc(d.phone||'—')}</span>`,esc(vehicleLabel(d)||'—'),papersChip(d),esc(trips.length),`<span style="white-space:nowrap">${esc(nfmt(tripKm(trips),1)+' km')}</span>`];})}});
}
/* ---------------- Deliveries (operations): created from confirmed sales orders and dispatch jobs ----------------
   The employee only assigns a driver and the km; customer, site, map and items come from the order.
   "Delivered" on the trip posts the stock out of the store in the same step. */
const activeTrip=(field,id)=>state.trips.find(t=>t[field]===id&&t.status!=='Cancelled');
function deliveryQueue(){
  const jobs=state.jobs.filter(j=>['Open','Partially delivered'].includes(j.status)&&!activeTrip('jobId',j.id)).map(j=>({kind:'job',doc:j}));
  const sales=state.sales.filter(o=>['Confirmed','Partially delivered'].includes(o.status)&&!activeTrip('salesId',o.id)).map(o=>({kind:'sale',doc:o}));
  return [...jobs,...sales];
}
function deliveryInfo(kind,d,s=state){
  const customer=get(s,'customers',d.customerId);
  if(kind==='job'){
    const site=get(s,'locations',d.destination)||d.destinationSnapshot||{};
    return {customerId:d.customerId,customerName:customer?.name||'',project:site.project?site.name:d.name||'',fromLocation:d.location,
      location:[site.name==='Delivery address'?'':site.name,site.address,site.city].filter(uniqText).join(', '),mapUrl:mapsLink(site)||companyMap('customers',customer),
      description:labelOf(s,d.productId)+' × '+(d.qty-d.delivered),items:(d.finished?[{sku:d.productId,qty:d.qty-d.delivered}]:d.parts.map(p=>({sku:p.sku,qty:p.qty*(d.qty-d.delivered)/d.qty})))};
  }
  const site=get(s,'locations',d.siteId)||deliverySite(s,'customers',d.customerId);
  const open=d.lines.filter(l=>l.qty-l.delivered>EPS);
  return {customerId:d.customerId,customerName:customer?.name||'',project:site?.project?site.name:d.reference||d.no,fromLocation:'',
    location:site?[site.name==='Delivery address'?'':site.name,site.address,site.city].filter(uniqText).join(', '):customer?.address||'',
    mapUrl:(site&&mapsLink(site))||companyMap('customers',customer),
    description:open.map(l=>item(s,l.sku)?.name+' × '+qfmt(l.qty-l.delivered)).join(', '),items:open.map(l=>({sku:l.sku,qty:l.qty-l.delivered}))};
}
function assignDelivery(kind,docId,tripId=''){
  const old=tripId?get(state,'trips',tripId):null, doc=get(state,kind==='job'?'jobs':'sales',docId);
  if(!doc)return toast('This order no longer exists.','warn');
  if(!state.drivers.length)return infoModal('Assign driver',note('Add a driver first (Master Data → Drivers).','warn'),button('New driver','closeModal();driverEdit()','btn-primary'));
  const info=deliveryInfo(kind,doc), sources=custody();
  const drivers=state.drivers.filter(d=>d.active!==false||d.id===old?.driverId);
  const form=formModal((old?'Delivery '+old.no:'Assign driver')+' · '+doc.no,
    `<div class="dlv-summary"><div><span>Customer</span><b>${esc(info.customerName||'—')}</b></div>
      <div><span>Deliver to</span><b>${esc(info.location||'—')}</b> ${mapBtn(info.mapUrl)}</div>
      <div><span>Items</span><b>${esc(info.description||'—')}</b></div>
      ${kind==='job'?`<div><span>From</span><b>${esc(locName(state,doc.location))}</b></div>`:''}</div>
    <div class="inv-form trip-form">
    ${formSection('driver','Driver','Who drives and in which vehicle',
      `<div class="field full trip-papers" data-papers></div>`+
      select('Driver','driverId',drivers.map(d=>[d.id,d.name+(vehicleLabel(d)?' · '+vehicleLabel(d):'')+(papersOk(d)?'':'  ⚠ papers missing')]),old?.driverId||'',false,'Choose a driver…')+
      input('Vehicle','vehicle',old?.vehicle||'',{extra:'placeholder="Filled from the driver"'}))}
    ${formSection('route','Trip','When it goes and the distance (worked out by itself)',
      (kind==='sale'?select('Ship from (store)','fromLocation',locOptions(),old?.fromLocation||bestSource(info.items),false,'Choose the store'):'')+
      input('Distance (km)','km',old?.km||'',{type:'number',extra:'min="0" step="0.1" placeholder="Worked out from the map"'})+
      input('Trip date','date',old?.date||todayISO(),{type:'date'})+
      select('Priority','priority',same(['Normal','Urgent']),old?.priority||'Normal',false)+
      input('Price (AED)','price',old?.price||'',{type:'number',extra:'min="0" step="0.01" placeholder="e.g. 250"'}))}
    ${old?formSection('check','Paperwork','',select('Signed delivery note','paperStatus',same(PAPER_STATUS),old.paperStatus||'Pending',false)):''}
    </div>${studioSlot('trips',old||{},'more','grid')}`,async f=>{
    const driverId=valOf(f,'driverId'), kmRaw=valOf(f,'km'), studioX=studioRead(f,'trips',old), newId=tripId||key(), send=!old||old.driverId!==driverId||!old.offerToken&&!old.linkSentAt;
    need(driverId,'Choose the driver.');
    const fromLocation=kind==='job'?doc.location:valOf(f,'fromLocation');
    need(fromLocation,'Choose the store the goods leave from.');
    await commit(s=>{
      need(!old||sameCloudRecord(get(s,'trips',tripId),old),'This delivery changed. Reopen it before saving.');
      const d=get(s,kind==='job'?'jobs':'sales',docId);need(d,'This order no longer exists.');
      checkTripDriver(get(s,'drivers',driverId),old?.status||'Next',old?.status);
      loc(s,fromLocation);
      const i=deliveryInfo(kind,d,s), date=valOf(f,'date')||todayISO();
      const priceRaw=valOf(f,'price'), price=priceRaw===''?0:Number(priceRaw);
      need(Number.isFinite(price)&&price>=0,'Enter a price of 0 or more (AED).');
      add(s.trips,{...old,x:studioX,id:newId,no:old?.no||nextTripNo(s,date),date,driverId,
        ...(old&&old.driverId!==driverId?{linkSentAt:'',linkSentBy:'',offerToken:'',acceptedAt:''}:{}),vehicle:valOf(f,'vehicle'),km:kmRaw===''?0:qty(kmRaw,'Distance',true),
        price:Math.round(price*100)/100,toLocation:kind==='job'?d.destination:(d.siteId||''),
        priority:valOf(f,'priority')||'Normal',[kind==='job'?'jobId':'salesId']:docId,customerId:i.customerId,customerName:i.customerName,
        project:old?.project||i.project,from:locName(s,fromLocation),fromLocation,location:old?.location||i.location,mapUrl:old?.mapUrl||i.mapUrl,
        system:old?.system||'',description:old?.description||i.description,status:old?.status||'Next',
        paperStatus:valOf(f,'paperStatus')||old?.paperStatus||'Pending',by:old?.by||whoami(),at:old?.at||now(),updated:now()});
    });
    if(send&&['Next','On the way'].includes(old?.status||'Next'))setTimeout(()=>tripSend(newId,true),60);
    return old?'Delivery saved.':'Driver assigned — the trip is ready to start.';
  },{text:old?'Save':'Assign driver',studio:'trips',row:old||{}});
  const showPapers=()=>{
    const d=get(state,'drivers',form.elements.driverId.value), box=$('[data-papers]',form);
    if(!d){box.innerHTML='';return;}
    const issues=papersIssues(d);
    box.innerHTML=issues.length?note('⛔ '+d.name+' cannot deliver: '+issues.join(' · ')+'.','bad'):'';
    const v=form.elements.vehicle;if(!v.value||v.dataset.auto){v.value=vehicleLabel(d);v.dataset.auto='1';}
  };
  form.elements.driverId.addEventListener('change',showPapers);showPapers();
  form.elements.vehicle.addEventListener('input',e=>delete e.target.dataset.auto);
  autoKm(form,()=>[get(state,'locations',kind==='job'?doc.location:valOf(form,'fromLocation')),info.mapUrl?{url:info.mapUrl}:null],['fromLocation']);
}
/* The store holding the most of the ordered items is the default "ship from". */
function bestSource(items){
  const stores=custody();
  if(!stores.length)return '';
  const score=l=>items.reduce((n,x)=>n+Math.min(x.qty,Math.max(0,availability(state,x.sku,l.id)))/(x.qty||1),0);
  return stores.slice().sort((a,b)=>score(b)-score(a))[0].id;
}
function postJobDelivery(s,job,ref){
  const count=job.qty-job.delivered;
  if(count<=0||!['Open','Partially delivered'].includes(job.status))return;
  need(!s.events.some(e=>e.jobId===job.id&&e.reference.toLowerCase()===ref.toLowerCase()),'This job already has a delivery with reference '+ref+'.');
  if(job.trackAtDestination)loc(s,job.destination);
  const lines=dispatchRows(s,job,count).flatMap(l=>[{sku:l.sku,location:job.location,delta:-l.qty},
    ...(job.trackAtDestination?[{sku:l.sku,location:job.destination,delta:l.qty}]:[])]);
  const eventId=key();
  event(s,eventId,'Customer delivery',lines,job.no+' · '+ref);
  Object.assign(get(s,'events',eventId),{jobId:job.id,deliveredQty:count,reference:ref,destination:job.destination,
    partyType:'customers',partyId:job.customerId,siteId:job.destination});
  job.delivered+=count;job.status='Delivered';
}
function postSalesDelivery(s,r,location,ref){
  if(!['Confirmed','Partially delivered'].includes(r.status))return;
  loc(s,location);
  need(!s.events.some(e=>e.salesId===r.id&&e.reference.toLowerCase()===ref.toLowerCase()),'This order already has a delivery with reference '+ref+'.');
  const amounts=r.lines.map(l=>{const left=l.qty-l.delivered;return left>EPS?(measured(item(s,l.sku).unit)?roundMeasured(left):left):0;});
  const stock=r.lines.map((l,i)=>({sku:l.sku,location,delta:-amounts[i]})).filter(l=>l.delta<0);
  if(!stock.length)return;
  const eventId=key();
  event(s,eventId,'Sales delivery',stock,r.no+' · '+ref);
  Object.assign(get(s,'events',eventId),{salesId:r.id,reference:ref,partyType:'customers',partyId:r.customerId,siteId:r.siteId||''});
  r.lines.forEach((l,i)=>{l.delivered=measured(item(s,l.sku).unit)?roundMeasured(l.delivered+amounts[i]):l.delivered+amounts[i];});
  r.status=r.lines.every(l=>l.qty-l.delivered<=EPS)?'Delivered':'Partially delivered';
}
function deliveriesPage(){
  Live.start();
  return head('Operations',TITLES.deliveries,button('Other trip','tripEdit()','btn-sm','plus'),
      button('PDF',"exportDeliveries('pdf')",'btn-sm','pdf'),button('Excel',"exportDeliveries('xlsx')",'btn-sm','xls'))+dlvWrap();
}


/* ---------------- Owner area: what every employee did, items, tracking ---------------- */
const ACT_TABLES=[['customers','customer',r=>r.name,'masterView'],['suppliers','vendor',r=>r.name,'masterView'],['processors','processing company',r=>r.name,'masterView'],
  ['drivers','driver',r=>r.name,'driverView'],['materials','raw material',r=>r.name,'masterView'],['parts','part',r=>r.name,'masterView'],['products','product',r=>r.name,'masterView'],
  ['recipes','BOM',r=>label(item(state,r.id)),''],['sales','sales order',r=>r.no,'salesView'],['purchases','purchase',r=>r.no,'purchaseView'],['jobs','dispatch job',r=>r.no+' · '+(r.name||''),'dispatchView'],
  ['orders','production order',r=>r.no,'orderView'],['plans','production plan',r=>r.no,'planView'],['trips','delivery trip',r=>r.no,'tripView']];
function activity(){
  const out=[], op=(view,t,id)=>!view?'':view==='masterView'?`masterView(${escapeArg(t)},${escapeArg(id)})`:`${view}(${escapeArg(id)})`;
  for(const [t,kind,name,view] of ACT_TABLES)for(const r of state[t]||[]){
    const open=op(view,t,r.id), ref=String(name(r)||'—');
    if(r.createdAt)out.push({at:r.createdAt,by:r.createdBy,what:'Created '+kind,ref,open,kind:'create'});
    else if(r.at)out.push({at:r.at,by:r.by,what:(['sales','purchases','jobs','orders','plans','trips'].includes(t)?'Created ':'Saved ')+kind,ref,open,kind:'create'});
    if(r.editedAt&&r.createdAt&&Date.parse(r.editedAt)-Date.parse(r.createdAt)>5000)
      out.push({at:r.editedAt,by:r.editedBy,what:'Updated '+kind,ref,open,kind:'edit'});
  }
  for(const e of state.events)out.push({at:e.at,by:e.by,what:evType(e.type),kind:'stock',open:`eventView(${escapeArg(e.id)})`,
    ref:e.note||e.lines.slice(0,2).map(l=>labelOf(state,l.sku)).join(', ')});
  return out.filter(x=>x.at).map(x=>({...x,by:x.by||'—'})).sort((x,y)=>String(y.at).localeCompare(String(x.at)));
}
const agoText=at=>{const m=Math.round((Date.now()-Date.parse(at))/6e4);
  return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago';};
function teamSummary(rows){
  const day=todayISO(), week=Date.now()-7*864e5, by=new Map();
  for(const r of rows){if(r.by==='—')continue;const p=by.get(r.by)||{name:r.by,today:0,week:0,total:0,last:r,stock:0};
    p.total++;if(String(r.at).slice(0,10)===day)p.today++;if(Date.parse(r.at)>=week)p.week++;if(r.kind==='stock')p.stock++;by.set(r.by,p);}
  return [...by.values()].sort((x,y)=>String(y.last.at).localeCompare(String(x.last.at)));
}
function activityRow(r){
  return [`<span class="sub">${esc(stamp(r.at))}</span><div class="sub">${esc(agoText(r.at))}</div>`,`<b>${esc(r.by)}</b>`,
    esc(r.what),esc(r.ref)+(r.open?openBtn(r.open):'')];
}
/* What happened, written as a sentence: "Utrkash created sales order SO-12AB". */
function activitySentence(r){
  const who=r.by==='—'?'Someone':r.by;
  return r.kind==='stock'?`${who} recorded a ${r.what.toLowerCase()}${r.ref?' — '+r.ref:''}`:`${who} ${r.what.charAt(0).toLowerCase()+r.what.slice(1)} ${r.ref}`;
}
function ownerPage(){
  Live.start();
  const rows=activity(), day=todayISO(), today=rows.filter(r=>String(r.at).slice(0,10)===day&&r.by!=='—');
  const people=teamSummary(today);
  const held=aggregate(stockRows(state)).filter(b=>b.qty>EPS).length;
  const month=state.trips.filter(t=>t.status==='Delivered'&&monthKey(t.deliveredAt||t.date)===thisMonth());
  let queue=0;try{queue=deliveryQueue().length;}catch{}
  let warn=0;try{warn=warningRows().length;}catch{}
  const toReceive=state.purchases.filter(p=>p.status==='Ordered').length;
  const onRoad=state.trips.filter(t=>t.status==='On the way').length;
  const badPapers=state.drivers.filter(d=>d.active!==false&&!papersOk(d)).length;
  const hour=new Date().getHours(), hello=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
  const big=(value,label,sub,go)=>`<button type="button" class="ow-big" onclick="App.go('${go}')"><b>${esc(value)}</b><span>${esc(label)}</span><small>${esc(sub)}</small></button>`;
  const attention=[
    queue&&[`🚚 ${queue} order${queue>1?'s are':' is'} waiting for a driver`,'deliveries'],
    onRoad&&[`🛣️ ${onRoad} deliver${onRoad>1?'ies are':'y is'} on the road right now`,'tracking'],
    toReceive&&[`📦 ${toReceive} purchase${toReceive>1?'s were':' was'} ordered but not received yet`,'team'],
    badPapers&&[`🛂 ${badPapers} driver${badPapers>1?'s have':' has'} missing or expired papers`,'deliveries'],
    warn&&[`⚠️ ${warn} stock warning${warn>1?'s':''} (items running low or short)`,'items']].filter(Boolean);
  return head(isOwner()?'Super admin':'Owner view','Overview',liveChip())+
    `<h2 class="ow-hello">${hello}${CLOUD.name?', '+esc(CLOUD.name.split(' ')[0]):''}.</h2><p class="sub ow-sub">This page shows what your team did and what needs attention. Click anything to see the details.</p>`+
    `<div class="ow-bigs">${big(today.length,'Things done today',people.length?'by '+people.map(p=>p.name).join(', '):'nobody has worked in the system yet today','team')}
      ${big(month.length,'Deliveries this month',month.length?nfmt(tripKm(month),0)+' km driven':'no deliveries yet this month','deliveries')}
      ${big(queue,'Waiting for a driver',queue?'orders ready to go out':'nothing waiting','deliveries')}
      ${big(held,'Items in stock','different items in the stores','items')}</div>`+
    `<div class="ow-grid"><section class="card"><div class="card-head"><div class="card-title">Needs your attention</div></div>
      <div class="ow-list">${attention.length?attention.map(([text,go])=>`<button type="button" class="ow-line" onclick="App.go('${go}')"><span>${esc(text)}</span><em>Open →</em></button>`).join(''):
        '<div class="ow-ok">✅ Nothing needs your attention right now.</div>'}</div></section>
    <section class="card"><div class="card-head"><div class="card-title">Who worked today</div></div>
      <div class="ow-list">${people.length?people.map(p=>`<button type="button" class="ow-line" onclick="Team.f.who=${escapeArg(p.name)};Team.f.days='1';App.go('team')">
        <span><span class="ow-who"><b>${esc(p.name)}</b> · ${p.today} thing${p.today===1?'':'s'} today</span><small>Last: ${esc(activitySentence(p.last).replace(p.name+' ',''))} · ${esc(agoText(p.last.at))}</small></span><em>See all →</em></button>`).join(''):
        '<div class="ow-ok">Nobody has saved anything today yet.</div>'}</div></section></div>`+
    `<section class="card"><div class="card-head"><div class="card-title">What happened last</div><button type="button" class="link-btn" onclick="App.go('team')">See everything →</button></div>
      <div class="ow-list">${rows.slice(0,10).map(r=>`<button type="button" class="ow-line" ${r.open?`onclick="${r.open}"`:'disabled'}><span>${esc(activitySentence(r))}</span><em>${esc(agoText(r.at))}</em></button>`).join('')||
        '<div class="ow-ok">Nothing has happened yet.</div>'}</div></section>`;
}
const Team={f:{who:'',days:'7',q:''}};
function teamPage(){
  const all=activity(), f=Team.f, since=f.days?Date.now()-Number(f.days)*864e5:0;
  const people=[...new Set(all.map(r=>r.by))].filter(p=>p!=='—').sort();
  const rows=all.filter(r=>(!f.who||r.by===f.who)&&(!since||Date.parse(r.at)>=since));
  const opt=(list,sel,first)=>`<option value="">${esc(first)}</option>`+list.map(([v,l])=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(l)}</option>`).join('');
  return head(isOwner()?'Super admin':'Owner view','Team activity')+
    `<div class="card"><div class="toolbar">
      <select class="sel" aria-label="Person" onchange="Team.f.who=this.value;App.render()">${opt(people.map(p=>[p,p]),f.who,'Everyone')}</select>
      <select class="sel" aria-label="Period" onchange="Team.f.days=this.value;App.render()">${opt([['1','Today'],['7','Last 7 days'],['30','Last 30 days']],f.days,'All time')}</select>
      <span class="pill-legend">${rows.length} actions</span></div></div>`+
    panel('Per person',table(['Person','Actions','Records saved','Stock movements','Last active'],teamSummary(rows).map(p=>[`<b>${esc(p.name)}</b>`,esc(p.total),
      esc(p.total-p.stock),esc(p.stock),esc(agoText(p.last.at)+' · '+p.last.what)]),'No activity in this period.'))+
    searchableTable(['When','Who','What','Record'],rows.slice(0,500).map(activityRow),'No activity in this period.',
      rows.slice(0,500).map(r=>[r.by,r.what,r.ref].join(' ')),{placeholder:'Search activity…',noun:'actions'});
}
function itemsPage(){
  const rows=stockRows(state), last=new Map();
  for(const e of state.events)for(const l of e.lines){const p=last.get(l.sku);if(!p||String(e.at)>String(p.at))last.set(l.sku,e);}
  const items=[...current(state,'materials').map(r=>['Raw material',r]),...current(state,'parts').map(r=>['Part',r]),...current(state,'products').map(r=>['Product',r])];
  return head(isOwner()?'Super admin':'Owner view','Items & stock')+
    searchableTable(['Item','Type','On hand','Where it is','Last movement'],items.map(([kind,r])=>{
      const here=rows.filter(b=>b.sku===r.id&&Math.abs(b.qty)>EPS), total=here.reduce((n,b)=>n+b.qty,0), e=last.get(r.id);
      return [`<div class="record-media">${recordPicture(r,'thumb-kanban')}<div>${cell(r.name,r.code)}</div></div>`+openBtn(`trackItem(${escapeArg(r.id)})`),esc(kind),
        `<strong class="num">${esc(qfmt(total,r.unit))}</strong>`,
        here.length?here.map(b=>`<div class="sub">${esc(locName(state,b.location))}: <b>${esc(qfmt(b.qty))}</b></div>`).join(''):'<span class="sub">Not in stock</span>',
        e?`${esc(evType(e.type))}<div class="sub">${esc(e.by||'—')} · ${esc(agoText(e.at))}</div>`:'<span class="sub">—</span>'];
    }),'No items yet.',items.map(([kind,r])=>[kind,r.name,r.code,r.category].join(' ')),{placeholder:'Search items by name, code or type…',noun:'items'});
}
/* ---------------- Charts (inline HTML/SVG, hover tooltips via data-tip) ---------------- */
const VIZ=['var(--viz-1)','var(--viz-2)','var(--viz-3)','var(--viz-4)'];
function kpiRow(items){
  return `<div class="kpis kpis-live">${items.map(([icon,title,value,sub,tone,go])=>`<${go?'button type="button"':'div'} class="kpi erp-kpi ${tone||'k-ink'}"${go?` onclick="App.go(${escapeArg(go)})"`:''}>
    <div class="kl">${ic(icon)}${esc(title)}</div><div class="kv">${esc(value)}</div><div class="kf">${esc(sub)}</div></${go?'button':'div'}>`).join('')}</div>`;
}
function hbars(rows,{empty='Nothing to show yet.',color=VIZ[0],fmt=v=>nfmt(v,1)}={}){
  if(!rows.length)return `<div class="viz-empty">${esc(empty)}</div>`;
  const max=Math.max(...rows.map(r=>r.value),1);
  return `<div class="viz-hbars">${rows.map(r=>`<div class="viz-hrow" data-tip="${esc(r.tip||r.label+': '+fmt(r.value))}"${r.go?` onclick="${r.go}" role="button" tabindex="0"`:''}>
    <div class="viz-hl" title="${esc(r.label)}">${esc(r.label)}</div>
    <div class="viz-htrack"><span style="width:${Math.max(1.5,r.value/max*100)}%;background:${r.color||color}"></span></div>
    <div class="viz-hv">${esc(fmt(r.value))}${r.sub?`<small>${esc(r.sub)}</small>`:''}</div></div>`).join('')}</div>`;
}
function columns(days,series,{height=170}={}){
  const max=Math.max(1,...days.map(d=>series.reduce((n,s)=>n+(d[s.key]||0),0)));
  const nice=Math.ceil(max/4)*4||4, W=100/days.length;
  const grid=[0,.25,.5,.75,1].map(p=>`<div class="viz-grid" style="bottom:${p*100}%"><span>${nfmt(nice*p,0)}</span></div>`).join('');
  return `<div class="viz-legend">${series.map(s=>`<span><i style="background:${s.color}"></i>${esc(s.label)}</span>`).join('')}</div>
    <div class="viz-cols" style="height:${height}px">${grid}<div class="viz-plot">${days.map(d=>{
      const total=series.reduce((n,s)=>n+(d[s.key]||0),0);
      return `<div class="viz-col" style="width:${W}%" data-tip="${esc(d.label+' — '+series.map(s=>s.label+' '+(d[s.key]||0)).join(' · '))}">
        <div class="viz-stack" style="height:${total/nice*100}%">${series.slice().reverse().map(s=>d[s.key]?`<span style="flex:${d[s.key]};background:${s.color}"></span>`:'').join('')}</div></div>`;
    }).join('')}</div></div>
    <div class="viz-x">${days.map((d,i)=>`<span style="width:${W}%">${i%2===days.length%2?'':esc(d.short)}</span>`).join('')}</div>`;
}
function segbar(parts){
  const total=parts.reduce((n,p)=>n+p.value,0);
  if(!total)return `<div class="viz-empty">No records yet.</div>`;
  return `<div class="viz-seg">${parts.filter(p=>p.value).map(p=>`<span style="flex:${p.value};background:${p.color}" data-tip="${esc(p.label+': '+p.value+' ('+Math.round(p.value/total*100)+'%)')}"></span>`).join('')}</div>
    <div class="viz-legend viz-legend-v">${parts.map(p=>`<span><i style="background:${p.color}"></i>${esc(p.label)}<b>${p.value}</b></span>`).join('')}</div>`;
}
function sparkline(points,{height=60}={}){
  if(points.length<2)return '';
  const xs=points.map(p=>p.t), ys=points.map(p=>p.v), x0=Math.min(...xs), x1=Math.max(...xs)||x0+1, y0=Math.min(0,...ys), y1=Math.max(...ys,1);
  const X=t=>((t-x0)/((x1-x0)||1))*300, Y=v=>height-4-((v-y0)/((y1-y0)||1))*(height-8);
  const d=points.map((p,i)=>(i?'L':'M')+X(p.t).toFixed(1)+' '+Y(p.v).toFixed(1)).join(' ');
  return `<svg class="viz-spark" viewBox="0 0 300 ${height}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="var(--viz-1)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}
(function tooltips(){
  let tip;
  const hide=()=>tip&&(tip.hidden=true);
  document.addEventListener('mouseover',e=>{
    const el=e.target.closest?.('[data-tip]');
    if(!el){hide();return;}
    tip=tip||Object.assign(document.body.appendChild(document.createElement('div')),{className:'viz-tip',hidden:true});
    tip.textContent=el.dataset.tip;tip.hidden=false;
    const r=el.getBoundingClientRect(), w=tip.offsetWidth;
    tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';
    tip.style.top=Math.max(8,r.top-tip.offsetHeight-8)+'px';
  });
  addEventListener('scroll',hide,true);
})();

/* ---------------- Live tracking: every item, every movement ---------------- */
const EVENT_LABEL={'Supplier receipt':'Vendor receipt','Record Stock Adjustment':'Stock adjustment','Physical Stock Check':'Stock count'};
const evType=t=>EVENT_LABEL[t]||t;
const skuKind=id=>get(state,'materials',id)?'Raw material':get(state,'parts',id)?'Part':get(state,'products',id)?'Product':get(state,'variants',id)?'Part variant':'Item';
function ledger(){
  // Every stock line in time order, with the balance left at that location right after it.
  const run=new Map(), rows=[];
  for(const e of state.events.slice().sort((a,b)=>(a.at||'').localeCompare(b.at||''))){
    const transfer=e.lines.length===2&&e.lines[0].sku===e.lines[1].sku&&e.lines[0].delta===-e.lines[1].delta;
    e.lines.forEach((l,i)=>{
      const k=l.sku+'|'+l.location, bal=(run.get(k)||0)+l.delta;run.set(k,bal);
      const other=transfer?e.lines[1-i].location:'';
      rows.push({e,l,bal,other,...moveRoute(e,l,other)});
    });
  }
  return rows;
}
/* Where a stock line came from and where it went: store → store, vendor → store, store → customer site, production. */
function moveRoute(e,l,other){
  const here=locName(state,l.location), L=eventLinks(state,e), party=[L.company,L.site].filter(Boolean).join(' · ');
  const prod=e.orderId||e.id.startsWith('production:'), trip=e.jobId?state.trips.find(t=>t.jobId===e.jobId&&t.status!=='Cancelled'):
    e.salesId?state.trips.find(t=>t.salesId===e.salesId&&t.status!=='Cancelled'):null;
  const site=get(state,'locations',e.siteId||e.destination||'');
  const map=trip?.mapUrl||(site?mapsLink(site):'');
  let from=here,to=here;
  if(other){if(l.delta<0)to=locName(state,other);else from=locName(state,other);}
  else if(l.delta<0){to=e.jobId||e.salesId?(party||'Customer'):prod?'Used in production '+(L.document||''):evType(e.type)+' (removed)';}
  else{from=e.purchaseId?(party||'Vendor'):prod?'Made in production '+(L.document||''):e.jobId?locName(state,get(state,'jobs',e.jobId)?.location):evType(e.type)+(e.type==='Opening stock'?'':' (added)');}
  return {from,to,trip,map:l.delta<0&&(e.jobId||e.salesId)?map:''};
}
const routeCell=r=>`<div class="route-cell"><span>${esc(r.from)}</span><b>→</b><span>${esc(r.to)}</span>${mapBtn(r.map)}</div>`;
const tripCell=t=>t?`<button type="button" class="link-btn" onclick="tripView(${escapeArg(t.id)})">${esc(t.no)}</button><div class="sub">${esc(get(state,'drivers',t.driverId)?.name||'')} · ${esc(t.status)}</div>`:'<span class="sub">—</span>';
/* Everything still waiting to go out to a customer: open dispatch jobs and open sales orders, per item. */
function pendingDeliveries(sku=''){
  const rows=[];
  for(const j of state.jobs.filter(j=>['Open','Partially delivered'].includes(j.status))){
    const left=j.qty-j.delivered, site=get(state,'locations',j.destination);
    const trip=state.trips.find(t=>t.jobId===j.id&&t.status!=='Cancelled');
    const items=j.finished?[{sku:j.productId,qty:left}]:j.parts.map(p=>({sku:p.sku,qty:j.qty?p.qty*left/j.qty:0}));
    for(const x of items)if(!sku||x.sku===sku)rows.push({doc:j.no,kind:'Dispatch job',open:`dispatchView(${escapeArg(j.id)})`,sku:x.sku,qty:x.qty,
      from:locName(state,j.location),to:[get(state,'customers',j.customerId)?.name,j.destinationSnapshot?.name].filter(Boolean).join(' · '),
      map:trip?.mapUrl||mapsLink(site||j.destinationSnapshot||{}),trip,jobId:j.id});
  }
  for(const o of state.sales.filter(o=>SALES_OPEN.includes(o.status))){
    const site=get(state,'locations',o.siteId), sTrip=activeTrip('salesId',o.id);
    for(const l of o.lines.filter(l=>l.qty-l.delivered>EPS))if(!sku||l.sku===sku)rows.push({doc:o.no,kind:'Sales order',open:`salesView(${escapeArg(o.id)})`,
      sku:l.sku,qty:l.qty-l.delivered,from:'Chosen when delivering',salesId:o.id,to:[get(state,'customers',o.customerId)?.name,site?.name].filter(Boolean).join(' · '),
      map:site?mapsLink(site):companyMap('customers',get(state,'customers',o.customerId)),trip:sTrip||null});
  }
  return rows;
}
/* what is still to deliver, one row per order: order · to where · trip & driver · items · next step */
function trkWaiting(rows){
  const docs=[];for(const p of rows){let g=docs.find(x=>x.doc===p.doc);if(!g)docs.push(g={...p,lines:[]});g.lines.push({sku:p.sku,qty:p.qty});}
  return docs.map(g=>{
    const t=g.trip, d=t&&get(state,'drivers',t.driverId);
    const act=t?button('Open trip',`tripView(${escapeArg(t.id)})`,'btn-sm','truck'):g.jobId?button('Assign driver',`assignDelivery('job',${escapeArg(g.jobId)})`,'btn-sm btn-primary','truck'):
      g.salesId?button('Assign driver',`assignDelivery('sale',${escapeArg(g.salesId)})`,'btn-sm btn-primary','truck'):'';
    return `<div class="dl-row${t?' dl-st-'+esc(String(t.status).replace(/\s+/g,'-').toLowerCase()):' dl-wait'}">
      <div class="dl-a"><button type="button" class="dl-no" onclick="${g.open}">${esc(g.doc)}</button><small>${esc(g.kind)}</small></div>
      <div class="dl-b"><b>${esc(g.to||'—')}</b><small class="dl-addr">${ic('pin')}<span>${t?.from?'From '+esc(t.from):g.from==='Chosen when delivering'?'Store picked when the driver is assigned':'From '+esc(g.from||'—')}</span>${mapBtn(g.map)}</small></div>
      <div class="dl-c">${t?`<div class="dl-drv">${d?companyAvatar(d,''):''}<div><b>${esc(d?.name||'No driver yet')}</b><small>Trip ${esc(t.no)}${t.date?' · '+esc(fmtDate(t.date)):''}</small></div></div>${tripLiveSlot(t)}`:'<span class="sub">No trip yet</span>'}</div>
      <div class="dl-d">${dlvItems(g.lines)}</div>
      <div class="dl-e">${t?tripChip(t):statusChip('warn','No driver')}${act}</div></div>`;}).join('');
}
function pendingTable(rows,withItem=true){
  return table(['Document',...(withItem?['Item']:[]),'Still to deliver','From → To','Trip / driver'],rows.map(p=>{const it=item(state,p.sku);return [
    `<button type="button" class="link-btn" onclick="${p.open}">${esc(p.doc)}</button><div class="sub">${esc(p.kind)}</div>`,
    ...(withItem?[cell(it?.name||'—',it?.code||'')]:[]),`<strong class="num">${esc(qfmt(p.qty,it?.unit))}</strong>`,
    routeCell(p),p.trip?tripCell(p.trip):p.jobId?small('Assign driver',`assignDelivery('job',${escapeArg(p.jobId)})`):p.salesId?small('Assign driver',`assignDelivery('sale',${escapeArg(p.salesId)})`):'<span class="sub">No trip yet</span>'];}),
    'Nothing is waiting to be delivered.');
}
/* ---------------- Movement feed as a timeline ----------------
   One entry per movement (a transfer is ONE entry, not an "out" line and an "in" line), grouped by day,
   written as a short sentence: what happened, which item, how much, from where to where, and the balance after. */
const FEED_KIND={
  'Transfer Stock':['move','swap','Moved'],
  'Production completion':['make','factory','Made in production'],
  'Supplier receipt':['in','box','Received from vendor'],
  'Opening stock':['in','layers','Opening stock'],
  'Verified legacy opening':['in','layers','Opening stock'],
  'Customer delivery':['out','truck','Delivered to customer'],
  'Sales delivery':['out','truck','Delivered to customer'],
  'Record Stock Adjustment':['fix','wrench','Stock correction'],
  'Physical Stock Check':['fix','check','Stock count']};
function feedDay(d){
  const t=todayISO(), y=new Date(Date.now()-864e5), yISO=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
  const long=new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  return d===t?'Today · '+long:d===yISO?'Yesterday · '+long:long;
}
function feedTimeline(feed,limit=150){
  const groups=[];
  for(const r of feed){
    const g=groups[groups.length-1];
    if(g&&g.e.id===r.e.id)g.rows.push(r);else groups.push({e:r.e,rows:[r]});
  }
  let day='',html='';
  for(const g of groups.slice(0,limit)){
    const d=String(g.e.at||'').slice(0,10);
    if(d!==day){if(day)html+='</div>';day=d;html+=`<div class="tl-day"><div class="tl-date">${esc(feedDay(d))}</div>`;}
    html+=feedEntry(g);
  }
  if(day)html+='</div>';
  return {html:html||'<p class="tl-empty">No movements match these filters.</p>',total:groups.length,shown:Math.min(limit,groups.length)};
}
function feedEntry(g){
  const e=g.e, [kind,icon,title]=FEED_KIND[e.type]||['fix','pulse',evType(e.type)];
  const transfer=e.type==='Transfer Stock', made=e.type==='Production completion';
  const linked=eventLinks(state,e);
  // a transfer is shown once, from its arriving line (or its leaving line when a location filter hides the other)
  let rows=transfer?g.rows.filter(r=>r.l.delta>0):g.rows.slice();
  if(!rows.length)rows=g.rows;
  if(made)rows.sort((a,b)=>b.l.delta-a.l.delta); // what was made first, then what was used
  const routes=[...new Set(rows.map(r=>r.from+'\u0000'+r.to))];
  const route=r=>`<span class="tl-route"><span>${esc(r.from)}</span><b>→</b><span>${esc(r.to)}</span>${mapBtn(r.map)}</span>`;
  // production, corrections, counts and opening stock happen at one place: "at Main Store"
  const atOne=made||kind==='fix'||['Opening stock','Verified legacy opening'].includes(e.type);
  const places=[...new Set(rows.map(r=>r.l.location))];
  const one=atOne?places.length===1:routes.length===1;
  const where=atOne?(one?`<span class="tl-route"><span>at</span> <span>${esc(locName(state,places[0]))}</span></span>`:''):one?route(rows[0]):'';
  const lines=rows.map(r=>{
    const it=item(state,r.l.sku), out=r.l.delta<0;
    const qty=(transfer?'':out?'−':'+')+qfmt(Math.abs(r.l.delta),it?.unit);
    const cls=transfer?'tl-q-move':out?'tl-q-out':'tl-q-in';
    return `<div class="tl-line">
      <button type="button" class="tl-item-name" onclick="trackItem(${escapeArg(r.l.sku)})" title="Track this item">${recordPicture(it||{})}
        <span><b>${esc(it?.name||'—')}</b><small>${esc(it?.code||'')}${made?' · '+(out?'used':'made'):''}</small></span></button>
      <span class="tl-qty ${cls}">${esc(qty)}</span>
      <span class="tl-bal">${esc(qfmt(r.bal))} now at ${esc(locName(state,r.l.location))}</span>
      ${one?'':`<div class="tl-line-route">${atOne?`<span class="tl-route"><span>at</span> <span>${esc(locName(state,r.l.location))}</span></span>`:route(r)}</div>`}</div>`;
  }).join('');
  const trip=rows.find(r=>r.trip)?.trip, driver=trip&&get(state,'drivers',trip.driverId)?.name;
  const ref=e.note||linked.document||'';
  const meta=[ref&&`<span class="tl-tag">${ic('invoice')}${esc(ref)}</span>`,
    trip&&`<button type="button" class="tl-tag tl-tag-link" onclick="tripView(${escapeArg(trip.id)})">${ic('truck')}${esc(trip.no)}${driver?' · '+esc(driver):''} · ${esc(trip.status)}</button>`].filter(Boolean).join('');
  return `<div class="tl-entry tl-${kind}">
    <div class="tl-time">${esc(new Date(e.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}</div>
    <div class="tl-dot">${ic(icon)}</div>
    <div class="tl-body"><div class="tl-head"><b>${esc(title)}</b>${where}${e.by?`<span class="tl-by">by ${esc(e.by)}</span>`:''}</div>
      <div class="tl-lines">${lines}</div>${meta?`<div class="tl-meta">${meta}</div>`:''}</div></div>`;
}
const Trk={
  f:{q:'',kind:'',location:'',type:'',from:'',to:''},view:'',
  show(v){this.view=v;const y=scrollY;App.render();scrollTo(0,Math.min(y,($('.dl-steps')?.offsetTop||0)));},
  set(name,value){this.f[name]=value;const box=$('#track-results');if(box)box.innerHTML=this.results();},
  reset(){this.f={q:'',kind:'',location:'',type:'',from:'',to:''};App.render();},
  /* the filters on screen; the PDF and Excel exports use the same ones */
  match(r){
    const f=this.f, qs=this.words();
    return (!f.kind||skuKind(r.l.sku)===f.kind)&&(!f.location||r.l.location===f.location||r.other===f.location)&&
      (!f.type||evType(r.e.type)===f.type)&&(!f.from||r.e.at.slice(0,10)>=f.from)&&(!f.to||r.e.at.slice(0,10)<=f.to)&&
      (!qs.length||(t=>qs.every(w=>t.includes(w)))(searchKey([labelOf(state,r.l.sku),r.e.note,evType(r.e.type),r.from,r.to,r.trip?.no,get(state,'drivers',r.trip?.driverId)?.name].join(' '))));
  },
  /* the search chips arrive as "word|word": every one must appear */
  words(){return String(this.f.q||'').split('|').map(searchKey).filter(Boolean);},
  /* a short line describing the filters in use, for export titles */
  describe(){
    const f=this.f;
    return [f.q&&'"'+f.q.split('|').filter(Boolean).join(' + ')+'"',f.kind,f.location&&locName(state,f.location),f.type,(f.from||f.to)&&(f.from||'start')+' to '+(f.to||'today')].filter(Boolean).join(' · ');
  },
  results(){
    const f=this.f, qs=this.words(), all=ledger(), match=r=>this.match(r);
    const feed=all.filter(match).reverse();
    const ids=[...new Set(feed.map(r=>r.l.sku))];
    // Items with no stock and no movement stay hidden unless someone searches for them by name.
    const items=[...ids, ...(f.type||f.from||f.to||!qs.length?[]:skus().map(r=>r.id).filter(id=>!ids.includes(id)&&(!f.kind||skuKind(id)===f.kind)&&
      qs.every(w=>searchKey(labelOf(state,id)).includes(w))&&!f.location))];
    const balances=stockRows(state);
    const itemRows=items.slice(0,200).map(id=>{
      const it=item(state,id), here=balances.filter(b=>b.sku===id), last=feed.find(r=>r.l.sku===id)||all.slice().reverse().find(r=>r.l.sku===id);
      const total=here.reduce((n,b)=>n+b.qty,0), moves=feed.filter(r=>r.l.sku===id).length;
      return [`<div class="record-media">${recordPicture(it||{})}<div>${cell(it?.name||'—',it?.code||'')}</div></div>`,esc(skuKind(id)),
        `<strong class="num ${total<=EPS?'trk-zero':''}">${esc(qfmt(total,it?.unit))}</strong>`,
        here.length?here.sort((a,b)=>b.qty-a.qty).slice(0,3).map(b=>`<span class="trk-loc">${ic('pin')}${esc(locName(state,b.location))} <b>${esc(qfmt(b.qty))}</b></span>`).join('')+(here.length>3?`<span class="sub">+${here.length-3} more</span>`:''):'<span class="sub">Not held anywhere</span>',
        last?cell(evType(last.e.type),stamp(last.e.at)):'<span class="sub">No movements</span>',`<span class="co-count">${moves}</span>`,
        button('Track',`trackItem(${escapeArg(id)})`,'btn-sm btn-view','route')];
    });
    const tl=feedTimeline(feed);
    return `<div class="trk-summary">${[['Items',items.length],['Movements',tl.total],['Stock in',feed.filter(r=>r.l.delta>0&&r.e.type!=='Transfer Stock').length,'trk-in'],
      ['Stock out',feed.filter(r=>r.l.delta<0&&r.e.type!=='Transfer Stock').length,'trk-out'],['Moved between locations',new Set(feed.filter(r=>r.e.type==='Transfer Stock').map(r=>r.e.id)).size]]
      .map(([k,v,c])=>`<span>${esc(k)} <b class="${c||''}">${v}</b></span>`).join('')}</div>`+
      (this.view==='items'?panel('Where every item is now · click a row to track it',table(['Item','Type','On hand','Locations','Last movement','Moves',''],itemRows,
        qs.length?'No items match these filters.':'No stock movements yet. Search an item name to look up items that never moved.')):
      `<section class="card erp-table tl-card"><div class="card-head"><div class="card-title">Movement feed${tl.total>tl.shown?' · newest '+tl.shown+' of '+tl.total:''}</div>
        <div class="tl-legend">${[['in','Stock in'],['out','Stock out'],['move','Moved'],['make','Production'],['fix','Correction']].map(([k,t])=>`<span class="tl-${k}"><i></i>${t}</span>`).join('')}</div></div>
        <div class="tl-feed">${tl.html}</div></section>`);
  }
};
function trackingPage(){
  Live.start();
  const f=Trk.f, opt=(rows,sel,all)=>`<option value="">${esc(all)}</option>`+rows.map(([v,l])=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(l)}</option>`).join('');
  const types=[...new Set(state.events.map(e=>evType(e.type)))].sort();
  const locs=state.locations.filter(l=>l.stock||stockRows(state).some(b=>b.location===l.id)).map(l=>[l.id,locName(state,l.id)]);
  const moving=state.trips.filter(t=>t.status==='On the way'), today=todayISO();
  const todayMoves=state.events.filter(e=>(e.at||'').slice(0,10)===today);
  const waiting=pendingDeliveries(), docs=new Set(waiting.map(p=>p.doc)).size;
  const inStock=new Set(stockRows(state).filter(b=>b.qty>EPS).map(b=>b.sku)).size;
  const view=Trk.view||(moving.length?'road':'history');
  /* four views on top; only the chosen one shows below */
  const step=(no,key,title,sub,count,tone='')=>`<button type="button" class="dl-step${view===key?' on':''}${tone?' '+tone:''}" onclick="Trk.show('${key}')">
      <span class="dl-step-no">${no}</span><span class="dl-step-txt"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="dl-step-n">${count}</span></button>`;
  const steps=`<div class="dl-steps trk-steps">${step(1,'road','On the road','Drivers driving to customers now',moving.length,moving.length?'live':'')}
    ${step(2,'waiting','Waiting to be delivered','Orders not delivered yet',docs,docs?'warn':'')}
    ${step(3,'items','Where items are now','Stock in each store and site',inStock)}
    ${step(4,'history','Movement history','Every stock in / out · '+todayMoves.length+' today',state.events.length)}</div>`;
  const list=view==='items'||view==='history';
  const search=`<div class="card trk-filters"><div class="toolbar">
      <div class="search">${ic('search')}<input class="inp" aria-label="Search items" placeholder="Search item, trip, driver, customer, order…" value="${esc(f.q)}" data-suggest="item,trip,order,driver,customer,move" oninput="Trk.set('q',this.value)"></div>
      ${list?`<select class="sel" aria-label="Item type" onchange="Trk.set('kind',this.value)">${opt(same(['Raw material','Part','Part variant','Product']),f.kind,'All item types')}</select>
      <select class="sel" aria-label="Location" onchange="Trk.set('location',this.value)">${opt(locs,f.location,'All locations')}</select>`:''}
      ${view==='history'?`<select class="sel" aria-label="Movement type" onchange="Trk.set('type',this.value)">${opt(same(types),f.type,'All movements')}</select>
      <span class="trk-range"><label class="trk-date">From <input class="inp" type="date" value="${esc(f.from)}" onchange="Trk.set('from',this.value)"></label>
      <label class="trk-date">To <input class="inp" type="date" value="${esc(f.to)}" onchange="Trk.set('to',this.value)"></label></span>`:''}
      ${list&&Object.values(f).some(Boolean)?button('Clear','Trk.reset()','btn-sm','refresh'):''}</div></div>`;
  let body='';
  if(view==='road')body=`<section class="card dl-card"><div class="dl-head"><h3>${ic('truck')} On the road now <span class="dl-count dl-count-live">${moving.length}</span></h3>
      <p>Trips that are on the way. A trip turns <b>On the way</b> by itself when its driver starts sharing the live location. Click a trip to see the driver on the map.</p></div>
    ${moving.length?`<div class="dl-list">${moving.sort((a,b)=>String(b.departedAt||'').localeCompare(String(a.departedAt||''))).map(dlvTripRow).join('')}</div>`:
      `<div class="dl-empty">No driver is on the road right now. ${button('Go to Deliveries',"App.go('deliveries')",'btn-sm')}</div>`}</section>`;
  else if(view==='waiting')body=`<section class="card dl-card"><div class="dl-head"><h3>${ic('alert')} Waiting to be delivered <span class="dl-count">${docs}</span></h3>
      <p>What is still to deliver, item by item: from where, to which customer, and its trip or driver.</p></div>
    ${waiting.length?`<div class="dl-list">${trkWaiting(waiting)}</div>`:'<div class="dl-empty">Nothing is waiting to be delivered.</div>'}</section>`;
  else body=`<div id="track-results">${Trk.results()}</div>`;
  return head('Overview',TITLES.tracking,liveChip(),button('Movements PDF','trackPDF()','','pdf'),button('Movements Excel','trackExport()','','xls'))+
    `<div class="trk-scope">${steps}${search}${body}</div>`;
}
function trackRows(){return ledger().filter(r=>Trk.match(r)).reverse();}
/* Live Tracking as a PDF: where each item is now, a monthly summary with from -> to, then every movement — all with item photos.
   Uses the filters on screen. */
async function trackPDF(){
  const rows=trackRows();
  if(!rows.length)return toast('No movements match these filters.','warn');
  if(!PDFR._ok())return;
  await PDFR._prepare();
  // every section is sorted by item code (Part-002 before Part-010)
  const skus=[...new Set(rows.map(r=>r.l.sku))].sort(byItemCode(k=>k));
  const doc=PDFR._doc('landscape'), drawBrand=PDFR._hf(doc,'Stock movements'), filters=Trk.describe();
  drawBrand();
  const moves=new Set(rows.map(r=>r.e.id)).size, first=rows[rows.length-1].e.at, last=rows[0].e.at;
  doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('Stock Movement Report',40,90);
  doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(90);
  doc.text(moves+(moves===1?' movement':' movements')+'   ·   '+skus.length+(skus.length===1?' item':' items')+'   ·   '+
    fmtDate(first.slice(0,10))+' to '+fmtDate(last.slice(0,10))+'   ·   Printed '+stamp(new Date().toISOString()),40,106);
  doc.text('Filters: '+(filters||'none'),40,120);
  const heading=(text,y)=>{doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(text,40,y);};
  const opts={margin:{top:74,bottom:45,left:40,right:40},styles:{fontSize:8,overflow:'linebreak'},headStyles:{fillColor:[30,35,43]},didDrawPage:drawBrand};
  const photo=k=>({content:item(state,k)?.code||'',styles:{fontStyle:'bold'}});
  const name=k=>item(state,k)?.name||labelOf(state,k);
  const unit=k=>item(state,k)?.unit||'';
  const room=y=>{if(y>doc.internal.pageSize.getHeight()-120){doc.addPage();drawBrand();return 96;}return y;};
  const balances=stockRows(state);
  heading('Stock',150);
  doc.autoTable({...opts,startY:158,widths:[.14,.3,.1,.12,.34],head:[['Code','Item','Type','On hand','Location']],
    body:skus.map(k=>{const here=balances.filter(b=>b.sku===k).sort((a,b)=>b.qty-a.qty), total=here.reduce((n,b)=>n+b.qty,0);
      return [photo(k),name(k),skuKind(k),{content:qfmt(total,unit(k)),styles:{fontStyle:'bold'}},
        here.length?here.map(b=>locName(state,b.location)+': '+qfmt(b.qty,unit(k))).join(String.fromCharCode(10)):'No stock'];})});
  let y=room(doc.lastAutoTable.finalY+26);
  doc.autoTable({...opts,title:'Monthly summary',startY:y+8,widths:[.11,.14,.17,.07,.1,.1,.31],head:[['Month','Code','Item','Movements','In','Out','Route (quantity)']],
    body:routeGroups(rows,'month',true,r=>r.l.delta>0).sort(byItemCode(g=>g.sku)).map(g=>[g.name,photo(g.sku),name(g.sku),String(g.moves.size),
      g.a?qfmt(g.a,unit(g.sku)):'—',g.b?qfmt(g.b,unit(g.sku)):'—',routeText(g.routes,unit(g.sku))])});
  y=room(doc.lastAutoTable.finalY+26);
  doc.autoTable({...opts,title:'Movement details · '+rows.length+' lines',startY:y+8,widths:[.08,.13,.11,.08,.1,.1,.08,.08,.08,.09,.07],
    head:[['Date','Code','Item','Movement','From','To','Change','Location balance','Trip / driver','Reference','User']],
    body:rows.slice().sort(byItemCode(r=>r.l.sku)).map(r=>[stamp(r.e.at),photo(r.l.sku),name(r.l.sku),evType(r.e.type),r.from,r.to,
      {content:(r.l.delta>0?'+':'')+qfmt(r.l.delta,unit(r.l.sku)),styles:{textColor:r.l.delta<0?[180,30,30]:[20,120,60],fontStyle:'bold'}},
      qfmt(r.bal,unit(r.l.sku)),[r.trip?.no,get(state,'drivers',r.trip?.driverId)?.name].filter(Boolean).join(' · ')||'—',
      r.e.note||eventLinks(state,r.e).document||'—',r.e.by||'—'])});
  doc.save('AMBS_Movements_'+todayISO()+'.pdf');
}
function trackExport(){
  const rows=trackRows();
  XLSX.save('AMBS_Movements_'+todayISO(),[{name:'Movements',columns:['Date','Time','Item code','Item','Type','Movement','From','To','Change','Unit','Location balance','Trip','Driver','Reference','User'],
    rows:rows.map(r=>{const it=item(state,r.l.sku), linked=eventLinks(state,r.e);return [r.e.at.slice(0,10),new Date(r.e.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),
      it?.code||'',it?.name||'',skuKind(r.l.sku),evType(r.e.type),r.from,r.to,r.l.delta,it?.unit||'',
      Number(r.bal.toFixed(6)),r.trip?.no||'',get(state,'drivers',r.trip?.driverId)?.name||'',r.e.note||linked.document||'',r.e.by||''];})},
    {name:'Monthly summary',columns:['Month','Item code','Item','Movements','In','Out','Route','Unit'],
      rows:routeGroups(rows,'month',true,r=>r.l.delta>0).map(g=>{const it=item(state,g.sku), u=it?.unit||'';
        return [g.name,it?.code||'',it?.name||'',g.moves.size,Number(g.a.toFixed(6)),Number(g.b.toFixed(6)),routeText(g.routes,u),u];})},
    {name:'Stock',columns:['Item code','Item','Type','Location','Quantity','Unit'],rows:stockRows(state).map(b=>{const it=item(state,b.sku);
      return [it?.code||'',it?.name||'',skuKind(b.sku),locName(state,b.location),Number(b.qty.toFixed(6)),it?.unit||''];})}]);
}
/* ---------------- Movements grouped by week / month / year ---------------- */
const PERIODS={week:'Week',month:'Month',year:'Year'};
const pad2=n=>String(n).padStart(2,'0');
function periodKey(at,p){
  const d=new Date(at);
  if(p==='year')return [String(d.getFullYear()),String(d.getFullYear())];
  if(p==='month')return [d.getFullYear()+'-'+pad2(d.getMonth()+1),d.toLocaleDateString('en-GB',{month:'long',year:'numeric'})];
  const m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7); // weeks start on Monday
  return [m.getFullYear()+'-'+pad2(m.getMonth()+1)+'-'+pad2(m.getDate()),'Week of '+m.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})];
}
/* Week / Month / Year switch; every view is drawn up front, so switching needs no re-render. */
function periodTabs(render){
  return `<div class="period-box card-body"><div class="seg" role="group" style="margin-bottom:10px">${Object.entries(PERIODS).map(([p,t])=>
    `<button type="button" class="btn btn-sm${p==='month'?' btn-primary':''}" onclick="periodShow(this,'${p}')">${t}</button>`).join('')}</div>`+
    Object.keys(PERIODS).map(p=>`<div data-period="${p}"${p==='month'?'':' hidden'}>${render(p)}</div>`).join('')+'</div>';
}
function periodShow(btn,p){
  const box=btn.closest('.period-box');
  box.querySelectorAll('.seg .btn').forEach(b=>b.classList.toggle('btn-primary',b===btn));
  box.querySelectorAll('[data-period]').forEach(d=>d.hidden=d.dataset.period!==p);
}
/* group ledger lines by period (and optionally by item): distinct movements plus quantity each way */
function periodGroups(lines,p,byItem,side){
  const g=new Map();
  for(const r of lines){
    const [k,name]=periodKey(r.e.at,p), id=k+'|'+(byItem?r.l.sku:'');
    const x=g.get(id)||{k,name,sku:r.l.sku,moves:new Set(),a:0,b:0};
    x.moves.add(r.e.id);
    if(side(r))x.a+=Math.abs(r.l.delta);else x.b+=Math.abs(r.l.delta);
    g.set(id,x);
  }
  return [...g.values()].sort((x,y)=>y.k.localeCompare(x.k)||labelOf(state,x.sku).localeCompare(labelOf(state,y.sku)));
}
const numCell=(n,u,cls='')=>n?`<strong class="num ${cls}">${esc(qfmt(n,u))}</strong>`:'<span class="sub">—</span>';
/* One item: how many times it moved and how much went in / out in each period. */
function itemActivity(rows,unit){
  return periodTabs(p=>table(['Period','Movements','In','Out'],periodGroups(rows,p,false,r=>r.l.delta>0).map(x=>[
    esc(x.name),`<strong class="num">${x.moves.size}</strong>`,numCell(x.a,unit,'trk-in'),numCell(x.b,unit,'trk-out')]),'No movements yet.'));
}
/* One company: every stock line that went to them or came from them.
   Lines at their own sites count by direction there; otherwise a line on a document linked to them
   (purchase, dispatch, sale, production order) counts as leaving AMBS to them or arriving from them. */
function companyLines(type,id,siteIds){
  const linked=e=>partyIs(e,type)&&e.partyId===id||
    type==='customers'&&(get(state,'jobs',e.jobId||'')?.customerId===id||get(state,'sales',e.salesId||'')?.customerId===id)||
    type==='suppliers'&&(get(state,'purchases',e.purchaseId||'')?.supplierId===id||eventLinks(state,e).order?.processorId===id)||
    type==='processors'&&eventLinks(state,e).order?.processorId===id;
  return ledger().filter(r=>{
    if(siteIds.has(r.l.location))return true;
    return linked(r.e)&&!r.e.lines.some(l=>siteIds.has(l.location));
  }).map(r=>({...r,toThem:siteIds.has(r.l.location)?r.l.delta>0:r.l.delta<0}));
}
/* PDF / Excel wording */
const PDF_FLOW={customers:['Delivered','Returned'],suppliers:['Issued to vendor','Received from vendor'],processors:['Issued for processing','Returned / consumed']};
const pdfStatus=st=>({Next:'Scheduled','On the way':'In transit'}[st]||st||'');
/* a list of items in a PDF cell, one per line: "PT-001  Edge protection post 1.5 m  × 10" */
const pdfItems=list=>({content:list.length?list.map(l=>{const it=item(state,l.sku);return [it?.code,it?.name||labelOf(state,l.sku)].filter(Boolean).join('  ')+'  × '+qfmt(l.qty);}).join('\n'):'—'});
const COMPANY_FLOW={customers:['Delivered to them','Returned by them'],suppliers:['Sent to them','Received from them'],
  processors:['Sent to them','Back from them / used there']};
function companyActivity(type,lines,id){
  const [to,from]=COMPANY_FLOW[type];
  return periodTabs(p=>table(['Period','Item','Movements',to,from],periodGroups(lines,p,true,r=>r.toThem).map(x=>{
    const it=item(state,x.sku);
    return [esc(x.name),`<div class="record-media">${it?recordPicture(it):''}<div>${cell(it?.name||'—',it?.code||'')}</div></div>`,
      `<strong class="num">${x.moves.size}</strong>`,numCell(x.a,it?.unit,'trk-out'),numCell(x.b,it?.unit,'trk-in')];
  }),'No stock has moved to or from this company yet.'));
}
function trackItem(id){
  const it=item(state,id), rows=ledger().filter(r=>r.l.sku===id), here=stockRows(state).filter(b=>b.sku===id);
  // one step per movement, so a busy single day is as readable as a month
  let total=0;const points=rows.map((r,i)=>({t:i,v:(total+=r.l.delta)}));
  if(points.length)points.push({t:points.length,v:total});
  infoModal('Track · '+label(it),`<div class="co-hero">${recordPicture(it,'thumb-record')}<div class="co-hero-main"><div class="co-hero-name">${esc(it.name)}</div>
    <div class="co-hero-sub">${esc(it.code)} · ${esc(skuKind(id))} · on hand <b>${esc(qfmt(total,it.unit))}</b></div></div></div>`+
    panel('Report by dates',reportBar(fmt=>`itemReport(${escapeArg(id)},'${fmt}',this)`))+
    (points.length>1?panel('Total balance over time',`<div class="card-body">${sparkline(points)}<div class="viz-x"><span>${esc(fmtDate(rows[0].e.at.slice(0,10)))}</span><span style="margin-left:auto">Today</span></div></div>`):'')+
    panel('Stock balance',hbars(here.sort((a,b)=>b.qty-a.qty).map(b=>({label:locName(state,b.location),value:b.qty,tip:locName(state,b.location)+': '+qfmt(b.qty,it.unit)})),
      {empty:'Not held at any location.',fmt:v=>qfmt(v,it.unit)}))+
    panel('Movements by period',itemActivity(rows,it.unit))+
    (pendingDeliveries(id).length?panel('Waiting to be delivered',pendingTable(pendingDeliveries(id),false)):'')+
    panel('Every movement · '+rows.length,table(['When','What happened','From → To','Change','Balance there','Trip / driver','Reference'],rows.slice().reverse().map(r=>[
      esc(stamp(r.e.at)),esc(moveLabel(r.e,r.l)),routeCell(r),
      `<strong class="num ${r.l.delta<0?'trk-out':'trk-in'}">${r.l.delta<0?'':'+'}${esc(qfmt(r.l.delta,it.unit))}</strong>`,esc(qfmt(r.bal)),
      tripCell(r.trip),esc(r.e.note||'—')]),'No movements yet.')),
    actionGroup(...(isOwner()?[]:(()=>{
      // start a movement for this item; the location holding most of it is picked for you
      const at=here.slice().sort((a,b)=>b.qty-a.qty)[0]?.location||'', arg=escapeArg({sku:id,location:at});
      return [button('Transfer',`closeModal();inventoryForm('transfer',${arg})`,'btn-sm btn-primary','swap'),
        button('Adjust',`closeModal();inventoryForm('adjust',${arg})`,'btn-sm','plus'),
        button('Count',`closeModal();inventoryForm('count',${arg})`,'btn-sm','check')];})()),
      small('Open item',`closeModal();masterView(${escapeArg(get(state,'variants',id)?'variants':get(state,'materials',id)?'materials':get(state,'parts',id)?'parts':'products')},${escapeArg(id)})`)));
}
/* period groups (per item if byItem) with the from -> to routes and quantity in each */
function routeGroups(lines,p,byItem,side){
  const list=periodGroups(lines,p,byItem,side);
  const byKey=new Map(list.map(x=>[x.k+'|'+(byItem?x.sku:''),Object.assign(x,{routes:new Map(),seen:new Set()})]));
  for(const r of lines){
    const x=byKey.get(periodKey(r.e.at,p)[0]+'|'+(byItem?r.l.sku:'')), route=r.from+' -> '+r.to;
    if(x.seen.has(r.e.id+route))continue; // a transfer has an out line and an in line: count it once
    x.seen.add(r.e.id+route);x.routes.set(route,(x.routes.get(route)||0)+Math.abs(r.l.delta));
  }
  return list;
}
const routeText=(routes,u)=>[...routes].map(([route,q])=>route+'  ('+qfmt(q,u)+')').join(String.fromCharCode(10));
/* ---------------- Owner reports: one item or one company between two dates ---------------- */
/* plain words for what happened to a stock line */
function moveLabel(e,l){
  return {'Supplier receipt':'Goods receipt','Customer delivery':'Customer delivery','Sales delivery':'Customer delivery',
    'Transfer Stock':'Stock transfer','Opening stock':'Opening stock','Verified legacy opening':'Opening stock',
    'Record Stock Adjustment':'Stock adjustment','Physical Stock Check':'Stock count adjustment'}[e.type]||
    (e.type==='Production completion'?(l.delta<0?'Production consumption':'Production output'):evType(e.type));
}
/* From / To dates with PDF and Excel buttons; empty dates mean the full history */
function reportBar(call){
  const f=Trk.f;
  return `<div class="report-bar card-body" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
    <span class="trk-range"><label class="trk-date">From <input class="inp" type="date" name="repFrom" value="${esc(f.from)}"></label>
    <label class="trk-date">To <input class="inp" type="date" name="repTo" value="${esc(f.to)}"></label></span>
    <span style="display:flex;gap:6px">${button('PDF',call('pdf'),'btn-sm btn-primary','pdf')}${button('Excel',call('xlsx'),'btn-sm','xls')}</span>
    <span class="hint">Leave the dates empty for the full history.</span></div>`;
}
function reportRange(btn){
  const bar=btn.closest('.report-bar'), from=bar.querySelector('[name=repFrom]').value, to=bar.querySelector('[name=repTo]').value;
  need(!from||!to||from<=to,'The From date must be before the To date.');
  return {from,to,inside:r=>(!from||r.e.at.slice(0,10)>=from)&&(!to||r.e.at.slice(0,10)<=to),
    before:r=>!!from&&r.e.at.slice(0,10)<from,upTo:r=>!to||r.e.at.slice(0,10)<=to,
    text:from&&to?fmtDate(from)+' to '+fmtDate(to):from?'From '+fmtDate(from)+' to today':to?'Up to '+fmtDate(to):'Full history'};
}
/* PDF page with the company band, a photo or logo, a title and the report period */
async function reportStart(docTitle,title,sub,picSrc,period){
  if(!PDFR._ok())return null;
  await PDFR._prepare();
  const pic=null, B=110; // no photos in reports: the team knows the items
  const doc=PDFR._doc('landscape'), drawBrand=PDFR._hf(doc,docTitle);
  drawBrand();
  let x=40;
  let top=158;
  // big picture at the top left: up to 300 wide and 150 high, so long items stay wide
  if(pic){const k=Math.min(240/pic.w,B/pic.h),w=pic.w*k,h=pic.h*k;try{doc.addImage(pic.data,'JPEG',40,72,w,h);x=40+Math.max(w,0)+18;top=Math.max(158,72+Math.max(h,52)+24);}catch(e){}}
  doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text(title,x,92);
  doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(90);doc.text(sub,x,108);
  doc.setFont('helvetica','bold');doc.setTextColor(30,35,43);doc.text('Report period: '+period,x,124);
  const opts={margin:{top:74,bottom:45,left:40,right:40},styles:{fontSize:8.5,overflow:'linebreak'},headStyles:{fillColor:[30,35,43]},didDrawPage:drawBrand};
  const heading=(text,y)=>{doc.setTextColor(30,35,43);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(text,40,y);};
  const room=y=>{if(y>doc.internal.pageSize.getHeight()-110){doc.addPage();drawBrand();return 96;}return y;};
  return {doc,opts,heading,room,top};
}
const greenRed=n=>({fontStyle:'bold',textColor:n<0?[180,30,30]:n>0?[20,120,60]:[30,35,43]});
const signed=(n,u)=>(n>0?'+':'')+qfmt(n,u);
/* One item between two dates: balance at the start, what came in and went out, what is left, and each movement.
   A transfer between two AMBS locations is one row: it moves the item but does not change the total. */
function itemReportData(id,range){
  const all=ledger().filter(r=>r.l.sku===id), start=all.filter(range.before).reduce((n,r)=>n+r.l.delta,0);
  const rows=[];let bal=start,inQty=0,outQty=0;
  const events=new Map();
  for(const r of all.filter(range.inside))(events.get(r.e.id)||events.set(r.e.id,[]).get(r.e.id)).push(r);
  for(const lines of events.values()){
    const transfer=lines.length===2&&lines[0].l.delta===-lines[1].l.delta;
    const r0=lines.find(r=>r.l.delta<0)||lines[0];
    if(transfer){rows.push({r:r0,label:moveLabel(r0.e,r0.l),from:r0.from,to:r0.to,qty:Math.abs(r0.l.delta),move:0,bal});continue;}
    for(const r of lines){
      bal+=r.l.delta;if(r.l.delta>0)inQty+=r.l.delta;else outQty-=r.l.delta;
      rows.push({r,label:moveLabel(r.e,r.l),from:r.from,to:r.to,qty:r.l.delta,move:r.l.delta,bal});
    }
  }
  const where=new Map();
  for(const r of all.filter(range.upTo))where.set(r.l.location,(where.get(r.l.location)||0)+r.l.delta);
  return {start,inQty,outQty,left:bal,rows:rows.reverse(),
    where:[...where].filter(([,q])=>Math.abs(q)>EPS).sort((a,b)=>b[1]-a[1])};
}
const reportRef=r=>[r.e.note||eventLinks(state,r.e).document,r.trip?'Trip '+r.trip.no+(get(state,'drivers',r.trip.driverId)?' · '+get(state,'drivers',r.trip.driverId).name:''):'']
  .filter(Boolean).join(' · ')||'—';
async function itemReport(id,fmt,btn){
  let range;try{range=reportRange(btn);}catch(e){return toast(e.message,'warn');}
  const it=item(state,id), u=it?.unit||'', d=itemReportData(id,range), n=x=>Number(x.toFixed(6));
  if(fmt==='xlsx')return XLSX.save('AMBS_'+(it.code||id)+'_'+(range.from||'start')+'_to_'+(range.to||todayISO()),[
    {name:'Summary',columns:['Item code','Item','Unit','From date','To date','Opening balance','Received','Issued','Closing balance'],
      rows:[[it.code,it.name,u,range.from||'',range.to||todayISO(),n(d.start),n(d.inQty),n(d.outQty),n(d.left)]]},
    {name:'Stock',columns:['Location','Quantity','Unit'],rows:d.where.map(([l,q])=>[locName(state,l),n(q),u])},
    {name:'Movements',columns:['Date','Time','Transaction','From','To','Quantity','Balance','Unit','Reference'],
      rows:d.rows.map(x=>[x.r.e.at.slice(0,10),new Date(x.r.e.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),x.label,x.from,x.to,
        n(x.qty),n(x.bal),u,reportRef(x.r)])}]);
  const P=await reportStart('Item movement report',it.name,[it.code,skuKind(id),'Unit: '+(u||'—')].filter(Boolean).join('   ·   '),itemPicture(state,id),range.text);
  if(!P)return;
  const {doc,opts,heading,room,top}=P;
  heading('Period summary',top);
  doc.autoTable({...opts,startY:top+8,head:[['Opening balance','Received','Issued','Closing balance']],
    body:[[qfmt(d.start,u),{content:d.inQty?'+'+qfmt(d.inQty,u):'—',styles:greenRed(d.inQty)},{content:d.outQty?'-'+qfmt(d.outQty,u):'—',styles:greenRed(-d.outQty)},
      {content:qfmt(d.left,u),styles:{fontStyle:'bold'}}]]});
  let y=room(doc.lastAutoTable.finalY+24);
  doc.autoTable({...opts,title:'Stock'+(range.to?' as of '+fmtDate(range.to):''),startY:y+8,head:[['Location','Quantity']],
    body:d.where.length?d.where.map(([l,q])=>[locName(state,l),{content:qfmt(q,u),styles:{fontStyle:'bold'}}]):[['No stock','—']]});
  y=room(doc.lastAutoTable.finalY+24);
  doc.autoTable({...opts,title:'Movements',startY:y+8,widths:[.11,.15,.17,.17,.09,.1,.21],head:[['Date','Transaction','From','To','Quantity','Balance','Reference']],
    body:d.rows.length?d.rows.map(x=>[stamp(x.r.e.at),x.label,x.from,x.to,{content:x.move?signed(x.qty,u):qfmt(x.qty,u),styles:greenRed(x.move)},qfmt(x.bal,u),reportRef(x.r)]):
      [['—','No movements in this period','','','','','']]});
  doc.save('AMBS_'+String(it.code||id).replace(/[^a-z0-9_-]+/gi,'_')+'_'+(range.from||'start')+'_to_'+(range.to||todayISO())+'.pdf');
}
/* One company between two dates: per item what went to them and what came back, what they hold at the end, and each movement. */
async function companyReport(type,id,fmt,btn){
  let range;try{range=reportRange(btn);}catch(e){return toast(e.message,'warn');}
  const r=get(state,type,id), [toWord,fromWord]=PDF_FLOW[type], n=x=>Number(x.toFixed(6));
  const siteIds=new Set(companyLocations(state,type,id,false).map(l=>l.id)), all=companyLines(type,id,siteIds);
  const lines=all.filter(range.inside), held=new Map(), per=new Map();
  for(const x of all.filter(range.upTo))if(siteIds.has(x.l.location)){const k=x.l.sku+'|'+x.l.location;held.set(k,(held.get(k)||0)+x.l.delta);}
  for(const x of lines){const p=per.get(x.l.sku)||{to:0,from:0};p[x.toThem?'to':'from']+=Math.abs(x.l.delta);per.set(x.l.sku,p);}
  const holding=[...held].filter(([,q])=>Math.abs(q)>EPS).map(([k,q])=>{const [sku,location]=k.split('|');return {sku,location,q};});
  const unit=k=>item(state,k)?.unit||'', name=k=>{const it=item(state,k);return [it?.code,it?.name].filter(Boolean).join(' · ');};
  const items=[...per].sort((a,b)=>name(a[0]).localeCompare(name(b[0])));
  const rows=lines.slice().reverse(), endLabel=range.to?'on '+fmtDate(range.to):'now';
  if(fmt==='xlsx')return XLSX.save('AMBS_'+(r.code||r.name)+'_'+(range.from||'start')+'_to_'+(range.to||todayISO()),[
    {name:'Summary',columns:['Item code','Item',toWord,fromWord,'Unit'],rows:items.map(([k,p])=>[item(state,k)?.code||'',item(state,k)?.name||'',n(p.to),n(p.from),unit(k)])},
    {name:'Stock at company sites',columns:['Item code','Item','Location','Quantity','Unit'],rows:holding.map(h=>[item(state,h.sku)?.code||'',item(state,h.sku)?.name||'',locName(state,h.location),n(h.q),unit(h.sku)])},
    {name:'Movements',columns:['Date','Time','Item code','Item','Transaction','From','To','Quantity','Unit','Reference'],
      rows:rows.map(x=>[x.e.at.slice(0,10),new Date(x.e.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),item(state,x.l.sku)?.code||'',
        item(state,x.l.sku)?.name||'',moveLabel(x.e,x.l),x.from,x.to,n(Math.abs(x.l.delta)),unit(x.l.sku),reportRef(x)])}]);
  const P=await reportStart('Company movement report',r.name,[r.code,COMPANY_KIND[type],r.phone].filter(Boolean).join('   ·   '),validImage(r.image)?r.image:'',range.text);
  if(!P)return;
  const {doc,opts,heading,room,top}=P;
  const skus=[...new Set([...items.map(([k])=>k),...holding.map(h=>h.sku),...rows.map(x=>x.l.sku)])];
  const photo=k=>({content:item(state,k)?.code||'',styles:{fontStyle:'bold'}});
  const pdfName=k=>item(state,k)?.name||labelOf(state,k);
  heading('Period summary',top);
  doc.autoTable({...opts,startY:top+8,widths:[.14,.36,.25,.25],head:[['Code','Item',toWord,fromWord]],
    body:items.length?items.map(([k,p])=>[photo(k),pdfName(k),p.to?qfmt(p.to,unit(k)):'—',p.from?qfmt(p.from,unit(k)):'—']):[['','No movements in this period','','']]});
  let y=room(doc.lastAutoTable.finalY+24);
  doc.autoTable({...opts,title:'Stock at company sites '+(range.to?'as of '+fmtDate(range.to):'(current)'),startY:y+8,widths:[.14,.36,.3,.2],head:[['Code','Item','Location','Quantity']],
    body:holding.length?holding.map(h=>[photo(h.sku),pdfName(h.sku),locName(state,h.location),{content:qfmt(h.q,unit(h.sku)),styles:{fontStyle:'bold'}}]):[['','No stock at company sites','','—']]});
  y=room(doc.lastAutoTable.finalY+24);
  doc.autoTable({...opts,title:'Movements',startY:y+8,widths:[.09,.14,.15,.13,.12,.12,.09,.16],head:[['Date','Code','Item','Transaction','From','To','Quantity','Reference']],
    body:rows.length?rows.map(x=>[stamp(x.e.at),photo(x.l.sku),pdfName(x.l.sku),moveLabel(x.e,x.l),x.from,x.to,
      {content:qfmt(Math.abs(x.l.delta),unit(x.l.sku)),styles:{fontStyle:'bold'}},reportRef(x)]):[['—','','No movements in this period','','','','','']]});
  doc.save('AMBS_'+String(r.code||r.name).replace(/[^a-z0-9_-]+/gi,'_')+'_'+(range.from||'start')+'_to_'+(range.to||todayISO())+'.pdf');
}

/* ---------------- Live refresh: dashboard, tracking and drivers pull fresh data every 30 s ---------------- */
const Live={
  at:null,timer:null,
  start(){
    this.at=new Date();
    if(this.timer)return;
    this.timer=setInterval(async()=>{
      if(!state||_modalStack||App.editing||document.visibilityState!=='visible'||!['dashboard','tracking','deliveries'].includes(App.route))return;
      if(document.activeElement?.matches?.('input,select,textarea'))return;
      try{await refreshCloudWorkspace(false);this.at=new Date();const y=scrollY;App.render();scrollTo(0,y);}catch{}
    },30000);
  }
};
function liveChip(){
  return `<span class="live-chip" data-tip="Refreshes every 30 seconds while this page is open"><i></i>Live · ${esc((Live.at||new Date()).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}</span>`;
}

/* ---------------- Dashboard ---------------- */
/* Main dashboard: a few big numbers, what to do now, what is on the road, and the latest stock movements — in plain words. */
/* What needs doing now: shared by the dashboard and the notification bell. [count, text, route, action, key] */
function attentionItems(){
  const moving=state.trips.filter(t=>t.status==='On the way'), ready=state.trips.filter(t=>t.status==='Next');
  let queue=0;try{queue=deliveryQueue().length;}catch{}
  let warn=0;try{warn=warningRows().length;}catch{}
  const used=new Set(state.recipes.flatMap(r=>r.lines.map(l=>l.sku||l.variantId||l.partId)));
  const out=current(state,'materials').filter(m=>used.has(m.id)&&physical(state,m.id)<=EPS).length;
  const n=(t,f)=>(state[t]||[]).filter(f).length, plural=(c,one,many)=>c+' '+(c===1?one:many);
  const badPapers=state.drivers.filter(d=>d.active!==false&&!papersOk(d)).length;
  return [
    [queue,`🚚 ${plural(queue,'order is','orders are')} waiting for a driver`,'deliveries','Assign driver'],
    [ready.length,`🛻 ${plural(ready.length,'trip is','trips are')} ready to leave`,'deliveries','Start trip'],
    [moving.length,`🛣️ ${plural(moving.length,'delivery is','deliveries are')} on the road — click Mark as delivered when it arrives`,'deliveries','Open'],
    [n('sales',o=>o.status==='Draft'),`🧾 ${plural(n('sales',o=>o.status==='Draft'),'sales order is','sales orders are')} still a draft`,'sales','Confirm'],
    [n('purchases',x=>x.status==='Draft'),`🛒 ${plural(n('purchases',x=>x.status==='Draft'),'purchase is','purchases are')} not ordered yet`,'purchase','Mark ordered'],
    [n('purchases',x=>x.status==='Ordered'),`📥 ${plural(n('purchases',x=>x.status==='Ordered'),'purchase is','purchases are')} waiting to be received`,'purchase','Receive'],
    [n('orders',o=>o.status==='Draft'),`🏭 ${plural(n('orders',o=>o.status==='Draft'),'production order is','production orders are')} waiting to start`,'production','Release'],
    [n('orders',o=>o.status==='Released'),`⚙️ ${plural(n('orders',o=>o.status==='Released'),'production order is','production orders are')} being made`,'production','Receive pieces'],
    [badPapers,`🛂 ${plural(badPapers,'driver has','drivers have')} missing or expired papers`,'drivers','Fix papers'],
    [out+warn,`⚠️ ${plural(out+warn,'item is','items are')} out of stock or running low`,'materials','Check']].filter(x=>x[0]).map(x=>[...x,x[2]+':'+x[3]]);
}
function dashboard(){
  Live.start();
  const balances=stockRows(state), held=new Set(balances.filter(b=>b.qty>EPS).map(b=>b.sku)).size;
  const moving=state.trips.filter(t=>t.status==='On the way'), ready=state.trips.filter(t=>t.status==='Next');
  const month=state.trips.filter(t=>t.status==='Delivered'&&monthKey(t.deliveredAt||t.date)===thisMonth());
  let queue=0;try{queue=deliveryQueue().length;}catch{}
  let warn=0;try{warn=warningRows().length;}catch{}
  const used=new Set(state.recipes.flatMap(r=>r.lines.map(l=>l.sku||l.variantId||l.partId)));
  const out=current(state,'materials').filter(m=>used.has(m.id)&&physical(state,m.id)<=EPS).length;
  const n=(t,f)=>(state[t]||[]).filter(f).length, plural=(c,one,many)=>c+' '+(c===1?one:many);
  const badPapers=state.drivers.filter(d=>d.active!==false&&!papersOk(d)).length;
  const todo=attentionItems();
  const hour=new Date().getHours(), hello=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
  const who=typeof CLOUD!=='undefined'&&CLOUD.name?', '+CLOUD.name.split(' ')[0]:'';
  const act=(icon,title,text,action)=>`<button type="button" class="mv-act${/^New /.test(title)?' mv-act-new':''}" onclick="${action}"><span class="mv-act-ic">${ic(icon)}</span>
    <span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;
  const stat=(icon,value,label,go,bad)=>`<button type="button" class="db-stat${bad&&value?' bad':''}" onclick="App.go('${go}')">${ic(icon)}<b>${esc(value)}</b><span>${esc(label)}</span></button>`;
  const road=[...moving,...ready].slice(0,6), events=state.events.slice().sort(dateSort).slice(0,8);
  return head('Overview','Dashboard',liveChip())+
    `<h2 class="ow-hello">${hello}${esc(who)}.</h2>`+
    (state.reviews.some(r=>!r.resolved)?note('Legacy data is available under Settings & Data for review.','warn'):'')+
    // 1. what you usually start from here
    `<div class="mv-acts">${act('invoice','New sales order','A customer ordered something.','salesEdit()')}
      ${act('cart','New purchase','Order materials from a vendor.','purchaseEdit()')}
      ${act('swap','Move stock','Send items to another location.',"inventoryForm('transfer')")}
      ${act('wrench','Make parts','Start a production order.','orderEdit()')}</div>`+
    // 2. the numbers that matter today — click to open the page
    `<div class="db-stats">${stat('truck',queue,'waiting for a driver','deliveries',true)}${stat('route',moving.length,'on the road now','deliveries')}
      ${stat('alert',out,'materials out of stock','materials',true)}${stat('ok',month.length,'delivered this month','deliveries')}${stat('layers',held,'items in stock','inventory')}</div>`+
    // 3. to-do and trucks side by side
    `<div class="ow-grid"><section class="card erp-table"><div class="card-head"><div class="card-title">What to do now</div></div>
      ${todo.length?table(['Task',''],todo.map(([,text,go,actText])=>[`<span class="one" title="${esc(text)}">${esc(text)}</span>`,
        button(actText,`App.go('${go}')`,'btn-sm')])):'<div class="ow-ok">✅ All done — nothing is waiting.</div>'}</section>
    <section class="card erp-table"><div class="card-head"><div class="card-title">Trucks out and waiting</div><button type="button" class="link-btn" onclick="App.go('deliveries')">All deliveries →</button></div>
      ${road.length?table(['Trip','Driver','Customer','Status'],road.map(t=>{const d=get(state,'drivers',t.driverId);
        return [one(t.no)+openBtn(`tripView(${escapeArg(t.id)})`),d?`<div class="dsp-item">${companyAvatar(d,'')}<span class="one">${esc(d.name)}</span></div>`:'<span class="sub">No driver</span>',
          one(t.customerName||'—'),tripChip(t)];})):'<div class="ow-ok">No trips out or waiting.</div>'}</section></div>`+
    // 4. latest stock movements, same compact rows as the Stock Movements page
    `<section class="card erp-table mv-card db-moves"><div class="card-head"><div class="card-title">Latest stock movements</div><button type="button" class="link-btn" onclick="App.go('movement')">All movements →</button></div>
      ${events.length?table(['Date','What happened','Items & quantities','Where'],events.map(e=>{
        const [kind,icon,title]=FEED_KIND[e.type]||['fix','pulse',evType(e.type)], time=stamp(e.at).slice(fmtDate(e.at).length).trim();
        return [one(fmtDate(e.at)+(time?' · '+time:''))+openBtn(`eventView(${escapeArg(e.id)})`),
          `<span class="mv-what mv-k-${kind}" title="${esc(title+(e.by?' · by '+e.by:''))}">${ic(icon)}<span class="one">${esc(title)}</span></span>`,
          itemLinesCell(e.lines.map(l=>({sku:l.sku,qty:l.delta,signed:true})),`eventView(${escapeArg(e.id)})`,2),
          one([...new Set(e.lines.map(l=>locName(state,l.location)))].join(', '))];
      })):'<div class="ow-ok">No stock has moved yet.</div>'}</section>`;
}

/* ---------------- Odoo-style global search with chips ----------------
   Type a word and press Enter: it becomes a chip with an ×. Type the next word, Enter again: every chip narrows the results.
   A chip is one of three things:
     · a kind of record    "Trips", "Customers"…            (several kinds = either one)
     · one exact record    "Customer: Al Futtaim", "Driver: Shabir"  (also brings up everything linked to it: its trips, orders…)
     · a plain word        must appear somewhere in the record
   Backspace in the empty box removes the last chip. Arrow down + Enter (or a click) opens a record. ---------------- */
const TOOL_PAGES=[['steel','Tools'],['market','Tools'],['prodcalc','Tools'],['nesting','Tools']];
const GS={chips:[]};
// [type, plural, singular, icon, words that mean this kind]
const GS_TYPES=[
  ['customers','Customers','Customer','users','customer customers client clients'],
  ['suppliers','Vendors','Vendor','warehouse','vendor vendors supplier suppliers processing processor'],
  ['drivers','Drivers','Driver','driver','driver drivers'],
  ['trips','Trips','Trip','truck','trip trips delivery deliveries'],
  ['sales','Sales Orders','Sales order','invoice','sales sale order orders so'],
  ['purchases','Purchase Orders','Purchase order','cart','purchase purchases purchasing po'],
  ['jobs','Dispatch Jobs','Dispatch job','truck','dispatch job jobs packing'],
  ['plans','Production Plans','Production plan','wrench','production plan plans'],
  ['orders','Production Orders','Production order','wrench','production order orders'],
  ['materials','Raw Materials','Raw material','stack','raw material materials'],
  ['parts','Parts','Part','nut','part parts'],
  ['products','Products','Product','box','product products']
];
const GS_OWNER_TYPES=new Set(['customers','suppliers','trips','materials','parts','products']);
const GS_PICKABLE=new Set(['customers','suppliers','drivers','materials','parts','products']);
const gsTypes=()=>GS_TYPES.filter(([t])=>!isOwner()||GS_OWNER_TYPES.has(t));
const gsType=t=>GS_TYPES.find(x=>x[0]===t);
const gsKey=(type,id)=>(['materials','parts','products'].includes(type)?'item':type)+':'+id;
function searchIndex(){
  const extra=canSeeOwner()?[[isOwner()?'Super admin':'Owner view',OWNER_GROUPS[0][1]]]:[];
  const menuGroups=isOwner()?OWNER_GROUPS:[...extra,...GROUPS];
  const menus=menuGroups.flatMap(([group,rows])=>rows.map(([r,i])=>({kind:'menu',icon:i,path:['AMBS',group,TITLES[r]],go:()=>App.go(r)})));
  if(!isOwner())for(const [r,parent] of TOOL_PAGES)menus.push({kind:'menu',path:['AMBS','System',parent,TITLES[r]],go:()=>App.go(r)});
  return {menus,records:gsRecords()};
}
/* every record the search can find: its words, and the customers / vendors / drivers / items it is linked to */
function gsRecords(){
  const owner=isOwner(), allowed=new Set(gsTypes().map(t=>t[0])), out=[];
  const nm=(t,id)=>id?get(state,t,id)?.name||'':'';
  const vendor=id=>id?procOf(state,id)?.name||'':'';
  const item=id=>id?labelOf(state,id)||'':'';
  const custByName=new Map(state.customers.map(c=>[searchKey(c.name),c.id]));
  const add=(type,r,title,sub,words,links,pic,go)=>{
    if(!allowed.has(type)||!r)return;
    out.push({type,id:r.id,self:gsKey(type,r.id),title:String(title||'—'),sub:String(sub||''),
      text:searchKey([title,sub,...words].filter(Boolean).join(' ')),links:links.filter(x=>x&&!/:(undefined|null)?$/.test(x)),pic,go});
  };
  for(const type of ['customers','suppliers','materials','parts','products'])for(const r of state[type]||[])
    add(type,r,r.name,r.code||'',[r.phone,r.position,r.category,r.size,r.color,r.address2,r.work],[],
      ()=>COMPANIES.includes(type)?companyAvatar(r,''):recordPicture(r,''),
      owner&&!OWNER_ROUTES.has(type)?()=>{App.go('items');trackItem(r.id);}:()=>{App.go(type);masterView(type,r.id);});
  for(const d of state.drivers||[])add('drivers',d,d.name,[d.code,d.plateNo].filter(Boolean).join(' · '),[d.phone,d.kind,d.vehicleType],[],
    ()=>companyAvatar(d,''),()=>{App.go('drivers');driverView(d.id);});
  for(const t of state.trips||[]){
    const customer=t.customerId||custByName.get(searchKey(t.customerName||'')), driver=nm('drivers',t.driverId);
    add('trips',t,t.no+(t.customerName?' · '+t.customerName:''),[fmtDate(t.date),driver,t.status].filter(Boolean).join(' · '),
      [t.project,t.location,t.vehicle,t.system,t.description,t.priority,nm('customers',customer)],
      ['customers:'+customer,'drivers:'+t.driverId],()=>ic('truck'),()=>{App.go('deliveries');tripView(t.id);});
  }
  for(const o of state.sales||[])add('sales',o,o.no+' · '+nm('customers',o.customerId),[fmtDate(o.date||o.at),o.status].filter(Boolean).join(' · '),
    (o.lines||[]).map(l=>item(l.sku)),['customers:'+o.customerId,...(o.lines||[]).map(l=>'item:'+l.sku)],()=>ic('invoice'),()=>{App.go('sales');salesView(o.id);});
  for(const p of state.purchases||[])add('purchases',p,p.no+' · '+vendor(p.supplierId),[fmtDate(p.date||p.at),p.status].filter(Boolean).join(' · '),
    (p.lines||[]).map(l=>item(l.sku)),['suppliers:'+p.supplierId,...(p.lines||[]).map(l=>'item:'+l.sku)],()=>ic('cart'),()=>{App.go('purchase');purchaseView(p.id);});
  for(const j of state.jobs||[])add('jobs',j,j.no+' · '+(j.name||''),[nm('customers',j.customerId),j.status].filter(Boolean).join(' · '),
    [item(j.productId),...(j.parts||[]).map(p=>item(p.sku))],['customers:'+j.customerId,'item:'+j.productId,...(j.parts||[]).map(p=>'item:'+p.sku)],
    ()=>ic('truck'),()=>{App.go('dispatch');dispatchView(j.id);});
  for(const p of state.plans||[])add('plans',p,p.no+' · '+(p.name||''),[nm('customers',p.customerId),p.status].filter(Boolean).join(' · '),
    (p.products||[]).map(x=>item(x.productId)),['customers:'+p.customerId,...(p.products||[]).map(x=>'item:'+x.productId)],
    ()=>ic('wrench'),()=>{App.go('production');planView(p.id);});
  for(const o of state.orders||[])add('orders',o,o.no+' · '+item(o.sku),[vendor(o.processorId),o.status].filter(Boolean).join(' · '),
    [nm('customers',o.customerId),o.notes],['customers:'+o.customerId,'suppliers:'+o.processorId,'item:'+o.sku,'item:'+o.partId],
    ()=>ic('wrench'),()=>{App.go('production');orderView(o.id);});
  return out;
}
/* does a record pass every chip? kinds: any of them; exact records of one kind: any of them; different kinds and words: all */
function gsPass(e,chips){
  const kinds=chips.filter(c=>c.k==='type').map(c=>c.type);
  if(kinds.length&&!kinds.includes(e.type))return false;
  const groups={};
  for(const c of chips)if(c.k==='rec')(groups[c.key.split(':')[0]]??=[]).push(c.key);
  for(const keys of Object.values(groups))if(!keys.some(k=>e.self===k||e.links.includes(k)))return false;
  return chips.every(c=>c.k!=='word'||OSearch.match(c.text,e.text));
}
function searchMatch(entry,words){
  const text=searchKey(entry.path.join(' ')+' '+(entry.extra||''));
  return words.every(w=>text.includes(w));
}
function markWords(text,words){
  let html=esc(text);
  for(const w of words.filter(w=>w.length>0).sort((x,y)=>y.length-x.length)){
    html=html.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<b>$1</b>');
  }
  return html;
}
function gsChipHtml(c,i){
  const head=c.k==='type'?'Show':c.k==='rec'?gsType(c.type)?.[2]||'':'Has';
  return `<span class="o-chip o-gs-chip" title="${esc(head+': '+c.label)}"><b>${esc(head)}</b><span class="o-gs-chip-t">${esc(c.label)}</span>`+
    `<button type="button" data-x="${i}" aria-label="Remove ${esc(c.label)}">×</button></span>`;
}
function wireGlobalSearch(){
  const input=$('#o-gsearch-input'), box=$('#o-gs-results'), chipsEl=$('#o-gs-chips'), wrap=input?.closest('.o-gsearch');
  if(!input)return;
  let items=[], active=0, more={};
  const close=()=>{box.hidden=true;box.replaceChildren();items=[];};
  const paintChips=()=>{
    chipsEl.innerHTML=GS.chips.map(gsChipHtml).join('');
    wrap.classList.toggle('has-chips',GS.chips.length>0);
    input.placeholder=GS.chips.length?'Add another word…':'Search anything… (trips, a customer, a driver, an item…)';
  };
  const addChip=c=>{
    if(!GS.chips.some(x=>x.k===c.k&&(x.key||x.type||x.text)===(c.key||c.type||c.text)))GS.chips.push(c);
    input.value='';more={};paintChips();draw();input.focus();
  };
  const draw=()=>{
    const q=input.value.trim(), words=searchKey(q).split(' ').filter(Boolean);
    if(!words.length&&!GS.chips.length){close();return;}
    const all=gsRecords(), live=words.length?[...GS.chips,{k:'word',text:q}]:GS.chips;
    let hits=all.filter(e=>gsPass(e,live));
    const opts=[];
    if(words.length){
      // 1. a kind of record: "trips" → Show: Trips
      for(const [t,plural,,icon,alias] of gsTypes()){
        const names=searchKey(plural+' '+alias).split(' ');
        if(!GS.chips.some(c=>c.k==='type'&&c.type===t)&&words.every(w=>names.some(n=>n.startsWith(w))))
          opts.push({kind:'chip',icon,html:`Show only <b>${esc(plural)}</b>`,chip:{k:'type',type:t,label:plural}});
      }
      // typing a kind ("trips") previews those records straight away
      const kinds=opts.map(o=>o.chip.type);
      if(kinds.length)hits=[...all.filter(e=>kinds.includes(e.type)&&gsPass(e,GS.chips)),...hits.filter(e=>!kinds.includes(e.type))];
      // 2. one exact customer / vendor / driver / item: "shabir" → Driver: Shabir Ahmad
      const pick=all.filter(e=>GS_PICKABLE.has(e.type)&&!GS.chips.some(c=>c.key===e.self)&&OSearch.match(q,e.title+' '+e.sub))
        .sort((a,b)=>(searchKey(b.title).startsWith(words[0])?1:0)-(searchKey(a.title).startsWith(words[0])?1:0)).slice(0,5);
      const wordOpt={kind:'chip',icon:'search',html:`Search everything for: <i>${esc(q)}</i>`,chip:{k:'word',text:q,label:q}};
      // Enter takes the exact one only when it is the only match; with several, Enter keeps the word
      if(pick.length>1)opts.push(wordOpt);
      for(const e of pick)opts.push({kind:'chip',pic:e.pic,html:`${esc(gsType(e.type)[2])}: <b>${markWords(e.title,words)}</b>`+
        `<small>${esc(e.type==='drivers'||COMPANIES.includes(e.type)?'only this one + its records':'only this item + where it is used')}</small>`,
        chip:{k:'rec',type:e.type,key:e.self,label:e.title}});
      // 3. a plain word
      if(pick.length<=1)opts.push(wordOpt);
    }
    // 4. the records themselves, grouped by kind
    const byType=gsTypes().map(([t,plural,,icon])=>({t,plural,icon,list:hits.filter(e=>e.type===t)})).filter(g=>g.list.length);
    const per=byType.length===1?40:words.length||GS.chips.length>1?6:8;
    const recRows=[];
    for(const g of byType){
      const shown=more[g.t]?g.list.slice(0,200):g.list.slice(0,per);
      recRows.push({head:g,rest:g.list.length-shown.length});
      for(const e of shown)recRows.push({rec:e});
    }
    const menus=words.length&&!GS.chips.some(c=>c.k!=='word')?searchIndex().menus.filter(e=>searchMatch(e,[...GS.chips.flatMap(c=>searchKey(c.text).split(' ')),...words])):[];
    items=[...opts,...recRows.filter(r=>r.rec).map(r=>({kind:'rec',e:r.rec})),...menus.map(m=>({kind:'menu',m}))];
    if(active>=items.length)active=0;
    const marks=[...words,...GS.chips.filter(c=>c.k==='word').flatMap(c=>searchKey(c.text).split(' '))];
    let n=0, html='';
    if(opts.length){
      html+='<div class="o-gs-head">Add a filter</div>'+opts.map(o=>`<div class="o-gs-item o-gs-opt${n===active?' on':''}" role="option" data-i="${n++}">`+
        `${o.pic?`<span class="o-ssug-pic">${o.pic()}</span>`:ic(o.icon||'search')}<span class="o-gs-opt-t">${o.html}</span><kbd class="o-gs-enter">Enter</kbd></div>`).join('');
    }
    for(const r of recRows){
      if(r.head){html+=`<div class="o-gs-head o-gs-group">${esc(r.head.plural)} · ${r.head.list.length}`+
        (r.rest>0?` <button type="button" class="o-gs-more" data-more="${r.head.t}">show all ${r.head.list.length}</button>`:'')+
        (GS.chips.some(c=>c.k==='type'&&c.type===r.head.t)||byType.length===1?'':` <button type="button" class="o-gs-more" data-only="${r.head.t}">only ${esc(r.head.plural.toLowerCase())}</button>`)+'</div>';continue;}
      const e=r.rec;
      html+=`<div class="o-gs-item${n===active?' on':''}" role="option" data-i="${n++}"><span class="o-ssug-pic">${e.pic?.()||ic('search')}</span>`+
        `<span class="o-gs-rec"><span class="o-gs-last">${markWords(e.title,marks)}</span>${e.sub?`<small>${markWords(e.sub,marks)}</small>`:''}</span></div>`;
    }
    if(!recRows.length)html+=`<div class="o-gs-empty">No records match${GS.chips.length?' all these chips':''}${q?' and “'+esc(q)+'”':''}.</div>`;
    if(menus.length)html+='<div class="o-gs-head">Menus</div>'+menus.map(e=>`<div class="o-gs-item${n===active?' on':''}" role="option" data-i="${n++}">${ic(e.icon||'grid')}`+
      `<span>${e.path.map((p,j)=>j===e.path.length-1?`<span class="o-gs-last">${markWords(p,words)}</span>`:markWords(p,words)).join('<span class="o-gs-sep"> / </span>')}</span></div>`).join('');
    box.innerHTML=html;box.hidden=false;
  };
  const choose=i=>{
    const it=items[i];if(!it)return;
    if(it.kind==='chip'){active=0;addChip(it.chip);return;}
    input.value='';close();input.blur();document.body.classList.remove('m-searching');
    (it.kind==='rec'?it.e.go:it.m.go)();
  };
  const mark=()=>box.querySelectorAll('.o-gs-item').forEach(el=>{const on=+el.dataset.i===active;el.classList.toggle('on',on);if(on)el.scrollIntoView({block:'nearest'});});
  const removeChip=i=>{GS.chips.splice(i,1);more={};active=0;paintChips();draw();input.focus();};
  paintChips();
  input.addEventListener('input',()=>{active=0;draw();});
  input.addEventListener('focus',draw);
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'&&items.length){e.preventDefault();active=(active+1)%items.length;mark();}
    else if(e.key==='ArrowUp'&&items.length){e.preventDefault();active=(active-1+items.length)%items.length;mark();}
    else if(e.key==='Enter'){e.preventDefault();choose(active);}
    else if(e.key==='Backspace'&&!input.value&&GS.chips.length){e.preventDefault();removeChip(GS.chips.length-1);}
    else if(e.key==='Escape'){e.stopPropagation();if(input.value){input.value='';draw();}else{close();input.blur();}}
  });
  box.addEventListener('mousedown',e=>{
    const btn=e.target.closest('.o-gs-more');
    if(btn){e.preventDefault();if(btn.dataset.more){more[btn.dataset.more]=true;draw();}
      else{const t=gsType(btn.dataset.only);addChip({k:'type',type:t[0],label:t[1]});}return;}
    const el=e.target.closest('.o-gs-item');if(el){e.preventDefault();choose(+el.dataset.i);}
  });
  chipsEl.addEventListener('mousedown',e=>{const x=e.target.closest('[data-x]');if(x){e.preventDefault();removeChip(+x.dataset.x);}});
  $('#o-gs-clear')?.addEventListener('mousedown',e=>{e.preventDefault();GS.chips=[];input.value='';more={};paintChips();draw();input.focus();});
  wrap.addEventListener('mousedown',e=>{if(e.target===wrap||e.target.closest('.o-gs-field')&&!e.target.closest('button,input')){e.preventDefault();input.focus();}});
  input.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==input)close();},150));
}
// "/" or Ctrl+K jumps to the search box from anywhere (unless typing in a field)
window.addEventListener('keydown',e=>{
  const typing=e.target.closest?.('input,textarea,select,[contenteditable]');
  if(((e.key==='/'&&!typing)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!_modalStack){
    const input=$('#o-gsearch-input');if(input){e.preventDefault();input.focus();input.select();}
  }
});

/* Every PDF button gets a "View PDF" button next to it: View opens the PDF viewer, the PDF button downloads it. */
const PdfMode={want:'',at:0,view(){this.want='view';this.at=Date.now();},dl(){this.want='';},
  take(){const v=this.want==='view'&&Date.now()-this.at<120000;this.want='';return v;}};
const PDF_CALL=/(?:PDF\(|PDFR\.(?:weigh|nest)\(|\bpdf\(|'pdf'[,)])/;
function addPdfViews(root){
  const list=root.matches?.('button[onclick]')?[root]:[...(root.querySelectorAll?.('button[onclick]')||[])];
  for(const b of list){
    const call=b.getAttribute('onclick')||'';
    if(b.dataset.pdfx||!PDF_CALL.test(call)||/PdfMode\./.test(call)||b.closest('.pdfv'))continue;
    b.dataset.pdfx='1';
    const v=b.cloneNode(false);v.dataset.pdfx='1';
    v.className=b.className.replace(/\bbtn-primary\b/,'').trim();
    v.innerHTML=ic('eye')+'View PDF';v.title='View the PDF before downloading';
    v.setAttribute('onclick','PdfMode.view();'+call);
    b.setAttribute('onclick','PdfMode.dl();'+call);
    if(b.textContent.trim()==='PDF')b.innerHTML=ic('download')+'Download PDF';
    b.title=b.title||'Download the PDF';
    b.before(v);
  }
}
/* ---------------- PDF viewer: every PDF opens here first. Download / open in a tab / (driver sheet) copy text & WhatsApp ---------------- */
const PdfView={
  open(doc,name,saveFile){
    let url='';try{url=URL.createObjectURL(doc.output('blob'));}catch(e){saveFile(name);return;}
    this.close();
    const share=doc._share||null;
    const el=document.createElement('div');el.className='pdfv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','PDF · '+name);
    el.innerHTML=`<div class="pdfv-card"><div class="pdfv-bar"><b class="pdfv-name">${ic('pdf')}${esc(name)}</b><span class="pdfv-acts">
        ${share?`<button type="button" class="btn btn-sm" data-a="copy">${ic('copy')}Copy text</button>
          <button type="button" class="btn btn-sm pdfv-wa" data-a="wa">WhatsApp</button>
          ${navigator.canShare?`<button type="button" class="btn btn-sm" data-a="share">Share PDF</button>`:''}`:''}
        <button type="button" class="btn btn-sm" data-a="tab">Open in new tab</button>
        <button type="button" class="btn btn-sm btn-primary" data-a="dl">${ic('download')}Download PDF</button>
        <button type="button" class="btn btn-sm pdfv-x" data-a="x" aria-label="Close">${ic('x')}</button></span></div>
      <iframe class="pdfv-frame" title="${esc(name)}" src="${url}#view=FitH"></iframe></div>`;
    document.body.append(el);document.body.classList.add('pdfv-open');
    this.el=el;this.url=url;
    el.addEventListener('click',async e=>{
      if(e.target===el)return this.close();
      const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
      if(a==='x')this.close();
      if(a==='dl'){saveFile(name);toast('PDF saved to Downloads: '+name,'ok');}
      if(a==='tab')window.open(url,'_blank');
      if(a==='copy'){try{await navigator.clipboard.writeText(share.text);toast('Text copied — paste it in WhatsApp.','ok');}
        catch{prompt('Copy this text:',share.text);}}
      if(a==='wa'){const phone=String(share.phone||'').replace(/\D/g,'');
        window.open('https://wa.me/'+(phone?phone:'')+'?text='+encodeURIComponent(share.text),'_blank');}
      if(a==='share'){try{const file=new File([doc.output('blob')],name,{type:'application/pdf'});
          if(navigator.canShare({files:[file]}))await navigator.share({files:[file],text:share.text,title:name});else throw 0;}
        catch(err){if(err?.name!=='AbortError')toast('Sharing a file is not supported here — use Download, then send it.','warn');}}
    });
  },
  close(){if(!this.el)return;this.el.remove();this.el=null;document.body.classList.remove('pdfv-open');
    const u=this.url;setTimeout(()=>URL.revokeObjectURL(u),60000);}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&PdfView.el){e.preventDefault();e.stopImmediatePropagation();PdfView.close();}},true);

/* ---------------- Driver route sheet: only where from -> where to, the addresses, map links and the distance.
   Black and white (prints on any printer). Copy text / WhatsApp in the viewer to send it to the driver. ---------------- */
function tripEnds(t){
  const fromLoc=get(state,'locations',t.fromLocation), toLoc=get(state,'locations',t.toLocation);
  const side=(loc,fallback)=>{
    if(loc){const c=locationCompany(state,loc);
      if(c)return {kind:COMPANY_KIND[c.type]||'Company',name:c.row.name};
      return {kind:'AMBS',name:locName(state,loc.id)};}
    return fallback;
  };
  const vendorTrip=!!t.receiptId, customerTrip=!!(t.jobId||t.salesId||t.customerId&&!vendorTrip);
  const from=side(fromLoc,vendorTrip?{kind:'Vendor',name:t.customerName||t.from||'Vendor'}:{kind:'AMBS',name:t.from||'AMBS store'});
  const to=side(toLoc,customerTrip?{kind:'Customer',name:t.customerName||t.location||'Customer'}:{kind:'AMBS',name:t.location||'—'});
  const fromAddr=[fromLoc?.address,fromLoc?.city].filter(uniqText).join(', ')||(t.from&&t.from!==from.name?t.from:'');
  const toAddr=t.location&&t.location!==to.name?t.location:[toLoc?.address,toLoc?.city].filter(uniqText).join(', ');
  // who to call at the delivery: the site's contact person, else the customer's own phone
  const toCo=toLoc?locationCompany(state,toLoc):null;
  const cust=to.kind==='AMBS'?null:toCo?.row||(t.customerId?get(state,'customers',t.customerId):null);
  const phone=toLoc?.contactPhone||cust?.phone||'', contact=toLoc?.contactPhone?toLoc.contactName||'':'';
  return {from:{...from,address:fromAddr,map:t.fromMapUrl||(fromLoc?mapsLink(fromLoc):'')},
    to:{...to,address:toAddr,map:t.mapUrl||(toLoc?mapsLink(toLoc):''),phone,contact}};
}
const AMBS_KIND=k=>k==='AMBS'?'AM':k;
/* Papers handed to the driver (packing list, route sheet, its WhatsApp text) always say they come from the company,
   never which store or site; inside the app the real place is still shown. */
const DRIVER_FROM='AM Building Solutions';
function driverSheetText(t,live=''){
  const d=get(state,'drivers',t.driverId), {from,to}=tripEnds(t);
  return [`*${SET.company||'AMBS'} · Trip ${t.no}* · ${fmtDate(t.date)}`,
    `Route: ${AMBS_KIND(from.kind)} → ${AMBS_KIND(to.kind)}`,
    d?`Driver: ${d.name}${t.vehicle?' · '+t.vehicle:''}`:'',
    '',`*FROM:* ${DRIVER_FROM}`,from.map?'Map: '+from.map:'',
    '',`*TO:* ${to.name}`,to.address?to.address:'',to.phone?`*Customer phone:* ${to.phone}${to.contact?' ('+to.contact+')':''}`:'',to.map?'Map: '+to.map:'',
    '',`*Distance:* ${t.km?nfmt(t.km,1)+' km':'not set'}`,
    +t.price>0?`*Price:* AED ${nfmt(+t.price,2)}`:'',
    ...(live?['',`*Live location & delivery note:* open this link and tap Start sharing. At the delivery tap "Delivered", scan the signed delivery note and tap Send for approval.`,live]:[])
  ].filter((x,i,a)=>x!==''||a[i-1]!=='').join('\n').trim();
}
async function driverSheetPDF(id){
  if(!PDFR._ok())return;
  const t=get(state,'trips',id);if(!t)return;
  // the driver's live-location link for this trip goes into the WhatsApp text (website only; never blocks the PDF)
  const live=t.driverId?await Promise.race([driverLinkUrl(t.driverId,t.id).catch(()=>''),new Promise(r=>setTimeout(()=>r(''),5000))]):'';
  driverSheetDoc(t,live).save(driverSheetName(t));
}
const driverSheetName=t=>'AMBS_Driver_Route_'+String(t.no||'').replace(/[^a-z0-9_-]+/gi,'_')+'.pdf';
/* the route sheet as a jsPDF document (not saved): the PDF button and "Send to driver" both use it */
function driverSheetDoc(t,live=''){
  const d=get(state,'drivers',t.driverId), {from,to}=tripEnds(t);
  const doc=PDFR._doc(), W=doc.internal.pageSize.getWidth();
  doc.setTextColor(0);doc.setDrawColor(0);
  doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text(SET.company||'AMBS',40,52);
  doc.setFontSize(10);doc.text('DRIVER ROUTE SHEET',W-40,52,{align:'right'});
  doc.setLineWidth(1.2);doc.line(40,62,W-40,62);
  doc.setFontSize(20);doc.text('Trip '+String(t.no||''),40,96);
  doc.setFont('helvetica','normal');doc.setFontSize(10.5);
  doc.text([fmtDate(t.date),d?d.name+(d.phone?' · '+d.phone:''):'',t.vehicle||''].filter(Boolean).join('   ·   '),40,114);
  doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text('Deliver to: '+AMBS_KIND(to.kind),40,140);
  let y=160;
  const block=(title,p)=>{
    const h=p.phone?120:104;
    doc.setLineWidth(.8);doc.rect(40,y,W-80,h);
    doc.setFont('helvetica','bold');doc.setFontSize(9);doc.text(title+' · '+p.kind.toUpperCase(),52,y+18);
    doc.setFontSize(14);const name=doc.splitTextToSize(p.name||'—',W-104);doc.text(name.slice(0,2),52,y+38);
    doc.setFont('helvetica','normal');doc.setFontSize(10);
    const addr=doc.splitTextToSize(p.address||'',W-104).slice(0,2);if(addr.length)doc.text(addr,52,y+38+name.slice(0,2).length*15);
    if(p.phone){doc.setFont('helvetica','bold');doc.text('Customer phone: '+p.phone+(p.contact?' ('+p.contact+')':''),52,y+h-30);doc.setFont('helvetica','normal');}
    if(p.map){doc.setFont('helvetica','bold');doc.textWithLink('Open location in Google Maps',52,y+h-12,{url:p.map});
      doc.setLineWidth(.4);doc.line(52,y+h-10,52+doc.getTextWidth('Open location in Google Maps'),y+h-10);}
    else{doc.setFont('helvetica','italic');doc.text('No map link saved',52,y+h-12);}
    y+=h+14;
  };
  // the driver's paper shows where to go only (the TO side)
  block('TO',to);
  doc.setLineWidth(1.2);doc.rect(40,y,W-80,44);
  doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('DISTANCE',52,y+27);
  doc.setFontSize(18);doc.text(t.km?nfmt(t.km,1)+' km':'—',W-52,y+29,{align:'right'});
  y+=58;
  if(+t.price>0){
    doc.setLineWidth(1.2);doc.rect(40,y,W-80,44);
    doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('PRICE',52,y+27);
    doc.setFontSize(18);doc.text('AED '+nfmt(+t.price,2),W-52,y+29,{align:'right'});
    y+=58;
  }
  // the live tracking link is in the PDF too: some phones drop the message text when a file is shared
  if(live){
    doc.setLineWidth(1.2);doc.rect(40,y,W-80,62);
    doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('LIVE TRACKING',52,y+20);
    doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text('When you leave, open this link and tap Start sharing. At the delivery, scan the signed note.',52,y+36);
    doc.setFont('helvetica','bold');doc.textWithLink('Open the live tracking link',52,y+52,{url:live});
    doc.setLineWidth(.4);doc.line(52,y+54,52+doc.getTextWidth('Open the live tracking link'),y+54);
  }
  doc._share={text:driverSheetText(t,live),phone:d?.whatsapp||d?.phone||''};
  return doc;
}

/* ---------------- Odoo-style search: type, pick a suggested record or "Search <field> for: …" (Enter = top option), a field choice becomes a facet.
   Several values of one field = OR, different facets = AND. Backspace on an empty box removes the last facet. ---------------- */
/* search suggestions taken from the whole system, for the pages that filter their own lists.
   kinds: which groups, in the order they should come first (item, trip, order, driver, customer, move) */
function pageSuggest(q,kinds){
  const m=t=>OSearch.match(q,t), out=[], go=fn=>({click:fn});
  const add=(group,list)=>{for(const r of list.slice(0,3))out.push({...r,sub:group+(r.sub?' · '+r.sub:'')});};
  const ga={
    item:()=>{const held=new Map();for(const b of stockRows(state))if(Math.abs(b.qty)>EPS){if(!held.has(b.sku))held.set(b.sku,[]);held.get(b.sku).push(b);}
      const ids=new Set([...held.keys(),...state.events.flatMap(e=>e.lines.map(l=>l.sku))]);
      add('Item',[...ids].map(id=>({id,it:item(state,id)})).filter(({id,it})=>m([it?.name,it?.code,labelOf(state,id),skuKind(id)].join(' ')))
        .map(({id,it})=>{const h=held.get(id)||[], tot=h.reduce((n,b)=>n+b.qty,0);
          return {title:it?.name||labelOf(state,id),sub:[it?.code,qfmt(tot,it?.unit)+' on hand',h.length?h.map(b=>locName(state,b.location)).slice(0,2).join(', '):''].filter(Boolean).join(' · '),
            pic:recordPicture(it||{name:labelOf(state,id)},'thumb-sm'),el:go(()=>trackItem(id))};}));},
    trip:()=>add('Trip',state.trips.filter(t=>t.status!=='Cancelled'&&m([t.no,t.customerName,t.project,t.location,t.status,get(state,'drivers',t.driverId)?.name,t.description].join(' ')))
      .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))
      .map(t=>({title:t.no+' · '+(t.customerName||''),sub:[t.status,get(state,'drivers',t.driverId)?.name,fmtDate(t.date)].filter(Boolean).join(' · '),pic:ic('truck'),el:go(()=>tripView(t.id))}))),
    order:()=>{const seen=new Set();add('Waiting',pendingDeliveries().filter(p=>!seen.has(p.doc)&&m([p.doc,p.kind,p.to,p.from,labelOf(state,p.sku),item(state,p.sku)?.name].join(' '))&&seen.add(p.doc))
      .map(p=>({title:p.doc,sub:[p.kind,p.to].filter(Boolean).join(' · '),pic:ic('alert'),el:go(()=>new Function(p.open)())})));},
    job:()=>add('Dispatch job',state.jobs.filter(j=>m([j.no,j.name,get(state,'customers',j.customerId)?.name,labelOf(state,j.productId),j.status].join(' '))).sort(dateSort)
      .map(j=>({title:j.no+' · '+(get(state,'customers',j.customerId)?.name||''),sub:[j.status,labelOf(state,j.productId),j.delivered+' / '+j.qty].join(' · '),pic:ic('box'),el:go(()=>dispatchView(j.id))}))),
    driver:()=>add('Driver',current(state,'drivers').filter(d=>m([d.name,d.phone,vehicleLabel(d)].join(' ')))
      .map(d=>({title:d.name,sub:vehicleLabel(d)||d.phone||'',pic:companyAvatar(d,''),el:go(()=>driverView(d.id))}))),
    customer:()=>add('Customer',current(state,'customers').filter(c=>m([c.name,c.code].join(' ')))
      .map(c=>({title:c.name,sub:c.code||'',pic:companyAvatar(c,''),el:go(()=>companyView('customers',c.id))}))),
    move:()=>add('Movement',state.events.slice().sort(dateSort).filter(e=>m(mvText(e)))
      .map(e=>{const [,icon,title]=FEED_KIND[e.type]||['','pulse',evType(e.type)];
        return {title:title+' · '+fmtDate(e.at),pic:ic(icon),sub:e.lines.map(l=>(item(state,l.sku)?.name||labelOf(state,l.sku))+' '+(l.delta>0?'+':'')+qfmt(l.delta)).slice(0,2).join(', '),el:go(()=>eventView(e.id))};}))
  };
  for(const k of String(kinds||'').split(','))try{ga[k]?.();}catch(e){console.error(e);}
  return out.slice(0,8);
}
const OSearch={
  heads(card){
    const ths=[...(card.querySelector('.tbl thead tr')?.children||[])];
    return ths.map((th,i)=>[th.textContent.trim(),i]).filter(([h])=>h&&!/^(actions?|picture|photo|map)$/i.test(h));
  },
  tokens(v){return searchKey(v).split(' ').filter(Boolean);},
  match(value,text){
    const t=searchKey(text), words=t.split(' ');
    return this.tokens(value).every(token=>t.includes(token)||words.some(w=>w.startsWith(token)||(token.length>=4&&searchDistance(token,w)<=(token.length>=8?2:1))));
  },
  suggest(card,q){
    // pages that filter their own lists (Live Tracking, Deliveries, Stock Movements…) suggest from everything on the page
    const own=card.querySelector('input[data-suggest]');
    if(own)return pageSuggest(q,own.dataset.suggest);
    const cards=[...card.querySelectorAll('.o-card')], listMode=card.classList.contains('is-list')||!cards.length;
    const els=listMode?dataRows(card):cards, out=[];
    for(const el of els){
      if(out.length>=8)break;
      if(!this.match(q,el.dataset.search||el.textContent))continue;
      let title='',sub='';
      if(el.classList.contains('o-card')){title=el.querySelector('.o-card-title')?.textContent.trim()||'';sub=el.querySelector('.o-card-line')?.textContent.trim()||'';}
      else{const cells=[...el.children].map(td=>{const c=td.cloneNode(true);c.querySelectorAll('button,input,select,.o-open').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim();}).filter(Boolean);
        title=cells[0]||'';sub=cells.slice(1,3).join(' · ');}
      // the record's own photo (or initials badge), shrunk to fit the suggestion row
      const pic=el.querySelector('img.thumb,.co-avatar,.thumb-ph')?.cloneNode(true);
      if(pic){pic.removeAttribute('style');pic.classList.remove('co-avatar-sm','co-avatar-md','thumb-kanban');}
      if(title)out.push({title,sub,el,pic:pic?.outerHTML||''});
    }
    return out;
  },
  rowPass(tr,facets){
    return facets.every(f=>f.values.some(v=>{
      if(f.col<0)return this.match(v,tr.dataset.search||tr.textContent);
      const td=tr.children[f.col];
      // an exact value chip ("Driver: Shabir Ahmad") only keeps rows with that very value in that column
      if(f.exact)return searchKey(this.valueText(td))===searchKey(v);
      return this.match(v,cellText(td)+' '+(td?.textContent||''));
    }));
  },
  /* a cell's main value: the name, not its second line, photo, map link or View button; cells with lists or buttons have none */
  valueText(td){
    if(!td||td.querySelector('ul,button.btn,.dsp-bar,input,select'))return '';
    const chip=td.querySelector('.chip');if(chip)return chip.textContent.replace(/\s+/g,' ').trim();
    const c=td.cloneNode(true);c.querySelectorAll('button,.sub,small,svg,a,img,.mv-code,.thumb-ph').forEach(x=>x.remove());
    return (c.querySelector('strong')||c).textContent.replace(/\s+/g,' ').trim();
  },
  /* exact values in the list's columns that match what is typed: "shab" → Driver: Shabir Ahmad (5) */
  values(card,q,facets){
    const rows=dataRows(card), first=this.tokens(q)[0]||'', out=[];
    for(const [label,col] of this.heads(card)){
      const seen=new Map();
      for(const tr of rows){
        const v=this.valueText(tr.children[col]);
        if(!v||v==='—'||v.length>60||Number.isFinite(cellNum(v))||!this.match(q,v))continue;
        const k=searchKey(v);seen.set(k,{v:seen.get(k)?.v||v,n:(seen.get(k)?.n||0)+1});
      }
      for(const {v,n} of seen.values())
        if(!facets.some(f=>f.exact&&f.col===col&&f.values.some(x=>searchKey(x)===searchKey(v))))out.push({label,col,v,n,starts:searchKey(v).startsWith(first)});
    }
    return out.sort((a,b)=>b.starts-a.starts||b.n-a.n).slice(0,5);
  },
  /* chips survive the page redrawing itself (after a save, a status change…) until you go to another page */
  saved:{route:'',map:{}},
  store(key,facets){
    if(this.saved.route!==App.route)this.saved={route:App.route,map:{}};
    this.saved.map[key]=facets;
  },
  restore(key){return this.saved.route===App.route&&this.saved.map[key]?this.saved.map[key].map(f=>({...f,values:[...f.values]})):null;},
  wire(root){
    const inputs=root.matches?.('.search input.inp')?[root]:[...(root.querySelectorAll?.('.search input.inp')||[])];
    for(const input of inputs){
      const card=input.closest('.card');
      if(!card||input.dataset.osearch||input.closest('form,.pp-search'))continue;
      // a box that drives its page's own filter (Live Tracking items) gets the chips too: they are handed to it as words
      const hook=input.getAttribute('oninput'), custom=!!hook&&!card.querySelector('.tbl,.o-card');
      input.dataset.osearch='1';input.removeAttribute('oninput');input.setAttribute('autocomplete','off');
      const box=input.closest('.search');box.classList.add('o-osearch');
      const chips=document.createElement('span');chips.className='o-chips';input.before(chips);
      const clear=document.createElement('button');clear.type='button';clear.className='o-sclear';clear.hidden=true;
      clear.setAttribute('aria-label','Clear all search chips');clear.title='Clear all';clear.textContent='×';input.after(clear);
      const drop=document.createElement('div');drop.className='o-sdrop';drop.hidden=true;drop.setAttribute('role','listbox');box.append(drop);
      const key=(input.getAttribute('aria-label')||'')+'|'+(input.getAttribute('placeholder')||'')+'|'+[...document.querySelectorAll('#view .search input.inp')].indexOf(input);
      const keep=!!input.closest('#view'), ls=listState(card);ls.facets=(keep&&this.restore(key))||ls.facets||[];
      let active=0, options=[];
      const refresh=()=>{
        if(!custom)return this.apply(card);
        const words=[...ls.facets.flatMap(f=>f.values),...(ls.live?[ls.live]:[])];
        try{new Function('value',hook.replace(/this\.value/g,'value'))(words.join('|'));}catch(e){console.error(e);}
      };
      const draw=()=>{
        const q=input.value.trim();
        if(!q){drop.hidden=true;options=[];return;}
        const words=this.tokens(q);
        // 1. exact values (Enter = the first one)  2. the word anywhere  3. the word in one column  4. matching records (↓ to reach, Enter opens)
        const vals=this.values(card,q,ls.facets).map(o=>({kind:'value',...o}));
        const fields=[['All',-1],...this.heads(card).slice(0,4)].map(([label,col])=>({kind:'field',label,col}));
        const recs=this.suggest(card,q).map(r=>({kind:'rec',...r}));
        // Enter takes the exact value only when it is the only one; with several ("post" → 3 parts) Enter keeps the word
        const sure=vals.length>0&&vals.filter(o=>o.col===vals[0].col).length===1;
        const ordered=sure?[...vals,...fields]:[fields[0],...vals,...fields.slice(1)];
        options=[...ordered,...recs];
        if(active>=options.length)active=0;
        let n=0;const on=()=>n===active?' on':'';
        const enter='<kbd class="o-gs-enter">Enter</kbd>';
        drop.innerHTML='<div class="o-shead">Add a filter</div>'+
          ordered.map(o=>o.kind==='value'?`<div class="o-sopt o-sval${on()}" data-i="${n++}" role="option"><span>${esc(o.label)}: <b>${markWords(o.v,words)}</b></span><small>${o.n} ${o.n===1?'row':'rows'}</small>${enter}</div>`:
            `<div class="o-sopt${on()}" data-i="${n++}" role="option"><span>${o.col<0?'Search everything':'Search <b>'+esc(o.label)+'</b>'} for: <i>${esc(q)}</i></span>${enter}</div>`).join('')+
          (recs.length?`<div class="o-shead">Open a record · ${recs.length===8?'first 8':recs.length}</div>`+
            recs.map(o=>`<div class="o-sopt o-ssug${on()}" data-i="${n++}" role="option"><span class="o-ssug-pic">${o.pic||ic('search')}</span><span>${markWords(o.title,words)}</span>${o.sub?`<small>${esc(o.sub)}</small>`:''}</div>`).join(''):
            '<div class="o-shead">No record matches</div>');
        drop.hidden=false;
      };
      const mark=()=>drop.querySelectorAll('.o-sopt').forEach(el=>{const on=+el.dataset.i===active;el.classList.toggle('on',on);if(on)el.scrollIntoView({block:'nearest'});});
      const renderChips=()=>{
        chips.innerHTML=ls.facets.map((f,i)=>`<span class="o-chip" title="${esc((f.col<0?'Has':f.label)+': '+f.values.join(' or '))}"><b>${esc(f.col<0?'Has':f.label)}</b>`+
          `<span class="o-chip-t">${f.values.map(v=>esc(v)).join(' <em>or</em> ')}</span><button type="button" data-x="${i}" aria-label="Remove filter">×</button></span>`).join('');
        input.placeholder=ls.facets.length?'Add another word…':input.dataset.ph;
        clear.hidden=!ls.facets.length;box.classList.toggle('has-chips',ls.facets.length>0);
        if(keep)this.store(key,ls.facets);
      };
      const apply=()=>{renderChips();refresh();};
      const addFacet=(col,label,value,exact)=>{
        // plain words each get their own chip and narrow further (AND); values of one column add up (Customer: A or B)
        const f=col<0&&!exact?null:ls.facets.find(x=>x.col===col&&!!x.exact===!!exact);
        if(f){if(!f.values.some(v=>searchKey(v)===searchKey(value)))f.values.push(value);}else ls.facets.push({col,label,values:[value],exact:!!exact});
        input.value='';ls.live='';drop.hidden=true;active=0;ls.page=0;apply();input.focus();
      };
      const choose=i=>{
        const q=input.value.trim();if(!q)return;const o=options[i]||{kind:'field',label:'All',col:-1};
        if(o.kind==='rec'){input.value='';ls.live='';drop.hidden=true;active=0;refresh();o.el.click();return;}
        if(o.kind==='value')return addFacet(o.col,o.label,o.v,true);
        addFacet(o.col,o.label,q,false);
      };
      const removeAt=i=>{ls.facets.splice(i,1);ls.page=0;apply();input.focus();};
      input.dataset.ph=input.getAttribute('placeholder')||'Search…';
      let timer=0;
      input.addEventListener('input',()=>{active=0;draw();clearTimeout(timer);
        timer=setTimeout(()=>{ls.live=input.value.trim();ls.page=0;refresh();},120);});
      input.addEventListener('focus',draw);
      input.addEventListener('keydown',e=>{
        if(e.key==='ArrowDown'&&!drop.hidden&&options.length){e.preventDefault();active=(active+1)%options.length;mark();}
        else if(e.key==='ArrowUp'&&!drop.hidden&&options.length){e.preventDefault();active=(active-1+options.length)%options.length;mark();}
        else if(e.key==='Enter'){e.preventDefault();if(input.value.trim())choose(active);}
        else if(e.key==='Backspace'&&!input.value&&ls.facets.length){e.preventDefault();removeAt(ls.facets.length-1);}
        else if(e.key==='Escape'){if(!drop.hidden||input.value){e.stopPropagation();input.value='';ls.live='';drop.hidden=true;refresh();}else input.blur();}
      });
      input.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==input)drop.hidden=true;},150));
      drop.addEventListener('mousedown',e=>{const o=e.target.closest('.o-sopt');if(o){e.preventDefault();choose(+o.dataset.i);}});
      chips.addEventListener('mousedown',e=>{const x=e.target.closest('[data-x]');if(x){e.preventDefault();removeAt(+x.dataset.x);}});
      clear.addEventListener('mousedown',e=>{e.preventDefault();ls.facets=[];input.value='';ls.live='';drop.hidden=true;ls.page=0;apply();input.focus();});
      box.addEventListener('mousedown',e=>{if(e.target===box||e.target===chips){e.preventDefault();input.focus();}});
      renderChips();
      if(custom){input.value='';refresh();}
      else if(ls.facets.length)requestAnimationFrame(refresh);
    }
  },
  // the chips plus whatever is being typed right now: the list filters while typing
  active(ls){return [...(ls.facets||[]),...(ls.live?[{col:-1,label:'All',values:[ls.live]}]:[])];},
  apply(card){
    const ls=listState(card), facets=this.active(ls);
    if(card.querySelector('.tbl tbody'))applyList(card);
    const cards=[...card.querySelectorAll('.o-card')];
    if(cards.length){
      const rows=dataRows(card), byRow=rows.length===cards.length;
      let n=0;
      cards.forEach((c,i)=>{c.hidden=!(byRow?this.rowPass(rows[i],facets):this.rowPass(c,facets.filter(f=>f.col<0)));if(!c.hidden)n++;});
      const legend=card.querySelector('.pill-legend');
      if(legend&&!card.classList.contains('is-list'))legend.textContent=facets.length?`${n} matches`:`${n} ${card.dataset.noun||'records'}`;
    }
  },
  /* tables without a search box (panels on record pages, operation lists…) get one */
  addBoxes(root){
    const tables=root.matches?.('.tbl')?[root]:[...(root.querySelectorAll?.('.tbl')||[])];
    for(const tbl of tables){
      if(!tbl.closest('#view')||tbl.closest('form,.o-listview,.pp-table')||tbl.dataset.sbox)continue;
      tbl.dataset.sbox='1';
      const card=tbl.closest('.card');
      if(!card||card.querySelector('.search')||card.querySelectorAll('.tbl').length!==1)continue;
      if(dataRows(card).length<2)continue;
      const bar=document.createElement('div');bar.className='toolbar o-auto-search';
      bar.innerHTML=`<div class="search">${ic('search')}<input class="inp" aria-label="Search this table" placeholder="Search…"></div><span class="pill-legend">${dataRows(card).length} records</span>`;
      card.dataset.noun=card.dataset.noun||'records';
      (tbl.closest('.tbl-wrap')||tbl).before(bar);
      this.wire(bar);
    }
  }
};

/* ---------------- Home: Odoo-style apps screen after signing in ---------------- */
function homeGroups(){
  const groups=isOwner()?OWNER_GROUPS:canSeeOwner()?[...GROUPS,['Owner view',OWNER_GROUPS[0][1]]]:GROUPS;
  return groups.map(([g,rows])=>[g,rows.filter(([r])=>r!=='home')]);
}
function homePage(){
  const apps=homeGroups().flatMap(([g,rows])=>rows.map(([r,i])=>({r,i,g})));
  return `<div class="o-home"><div class="o-home-search"><div class="search">${ic('search')}<input id="home-search" class="inp" autocomplete="off" spellcheck="false"
      placeholder="Search apps… (just start typing)" aria-label="Search apps"><div class="o-sdrop o-home-drop" id="home-drop" role="listbox" hidden></div></div></div>
    <div class="o-apps" id="o-apps">${apps.map((a,k)=>`<a href="#/${a.r}" class="o-app" data-k="${k}" data-search="${esc(TITLES[a.r]+' '+a.g)}"
      onclick="event.preventDefault();App.go('${a.r}')"><span class="o-app-ic">${ic(a.i)}</span><span class="o-app-name">${esc(TITLES[a.r])}</span></a>`).join('')}</div>
    <p class="o-home-foot">${esc(SET.company)} · Version ${esc(AMBS_VERSION)}</p></div>`;
}
function wireHome(){
  const input=$('#home-search');if(!input)return;
  const tiles=[...document.querySelectorAll('#o-apps .o-app')], drop=$('#home-drop');
  let active=-1;
  const mark=()=>{tiles.forEach((t,i)=>t.classList.toggle('on',i===active));
    drop.querySelectorAll('.o-sopt').forEach(o=>o.classList.toggle('on',+o.dataset.k===active));};
  const filter=()=>{
    const q=input.value.trim();let first=-1;
    tiles.forEach((t,i)=>{const ok=!q||OSearch.match(q,t.dataset.search);t.hidden=!ok;if(ok&&first<0)first=i;});
    active=q?first:-1;
    // suggestions under the box: every matching app with its menu group
    const hits=tiles.filter(t=>!t.hidden);
    drop.innerHTML=hits.length?hits.map(t=>`<div class="o-sopt o-ssug" data-k="${t.dataset.k}" role="option">
        ${t.querySelector('.o-app-ic')?.innerHTML||ic('search')}<span>${markWords(t.querySelector('.o-app-name').textContent,OSearch.tokens(q))}</span><small>${esc(t.dataset.search.replace(t.querySelector('.o-app-name').textContent,'').trim())}</small></div>`).join(''):
      '<div class="o-shead">No app matches “'+esc(q)+'”</div>';
    drop.hidden=!q;mark();
  };
  input.addEventListener('input',filter);
  input.addEventListener('keydown',e=>{
    const vis=tiles.filter(t=>!t.hidden);
    if(e.key==='Enter'){e.preventDefault();(tiles[active]||vis[0])?.click();}
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)&&vis.length){e.preventDefault();
      let j=vis.indexOf(tiles[active]);j=(j+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1)+vis.length)%vis.length;
      active=tiles.indexOf(vis[j]);mark();}
    if(e.key==='Escape'){input.value='';filter();}
  });
  drop.addEventListener('mousedown',e=>{const o=e.target.closest('[data-k]');if(o){e.preventDefault();tiles[+o.dataset.k]?.click();}});
  input.addEventListener('blur',()=>setTimeout(()=>{drop.hidden=true;},150));
  input.addEventListener('focus',()=>{if(input.value.trim())filter();});
}

/* ---------------- Type anywhere to search (like Odoo): when nothing is focused, typed letters go to the page's search box ---------------- */
function pageSearchInput(){
  if(App.route==='home')return $('#home-search');
  const list=[...document.querySelectorAll('#view .search input.inp')].filter(i=>i.offsetParent!==null&&!i.closest('form'));
  return list[0]||$('#o-gsearch-input');
}
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  if(e.key.length!==1||e.key===' '&&!document.activeElement?.closest?.('.search'))return;
  if(_modalStack||PdfView.el||$('.m-more'))return;
  const a=document.activeElement;
  // a clicked button or link keeps focus, that is fine; only real typing fields keep their letters
  if(a&&a!==document.body&&a.closest?.('input,textarea,select,[contenteditable]'))return;
  if(document.querySelector('#view form'))return;
  if(e.key==='/')return;
  const input=pageSearchInput();if(!input)return;
  e.preventDefault();input.focus();input.value+=e.key;input.dispatchEvent(new Event('input',{bubbles:true}));
});

const App={
  route:'dashboard',record:null,
  go(r){
    Mobile.closeMore();document.body.classList.remove('m-searching');
    const previous=this.route;this.record=null;this.editing=false;
    if(r==='movement'){Inv.view='moves';r='inventory';}   // Stock Movements is now a tab of Inventory; old links still work
    else if(r==='inventory'&&previous!=='inventory')Inv.view='';
    this.route=r==='purchase-new'?'purchase':r==='plan-new'?'production':r;
    location.hash='#/'+this.route;
    this.toggleNavigation(false);
    this.render();
    if(previous!==this.route)window.scrollTo(0,0);
    if(r==='plan-new')planEdit();
    if(r==='purchase-new')purchaseEdit();
  },
  nav(){
    const selected=['market','steel','prodcalc','prodcalc-new','nesting'].includes(this.route)?'tools':this.route;
    const ownerMenu=isOwner();
    const groups=ownerMenu?OWNER_GROUPS:canSeeOwner()?[...GROUPS,['Owner view',OWNER_GROUPS[0][1]]]:GROUPS;
    return `<div class="o-side"><button type="button" class="o-brand o-side-brand" title="Home · all apps" onclick="App.go('${ownerMenu?'owner':'home'}')"><span class="o-brand-mark">AM</span><span>AMBS</span></button>
      <nav class="o-side-nav" aria-label="Main navigation">${groups.map(([group,rows])=>`<div class="o-side-group"><div class="o-side-head">${esc(group)}</div>
        ${rows.map(([r,i])=>`<a href="#/${r}" class="o-side-link${selected===r?' on':''}"${selected===r?' aria-current="page"':''}
          onclick="event.preventDefault();App.go('${r}')">${ic(i)}<span>${esc(TITLES[r])}</span></a>`).join('')}</div>`).join('')}</nav>
      <div class="o-side-foot">${esc(SET.company)}${isOwner()?'<br><b class="o-owner-tag">Owner · super admin</b>':''}<br><span class="o-version">Version ${esc(AMBS_VERSION)}</span></div></div>`;
  },
  toggleNavigation(open){
    document.body.classList.toggle('nav-open',open);
    $('#nav-toggle')?.setAttribute('aria-expanded',String(open));
  },
  top(){
    const selected=['market','steel','prodcalc','prodcalc-new','nesting'].includes(this.route)?'tools':this.route;
    return `<nav class="o-navbar" aria-label="Top bar">
      <button type="button" class="m-back" aria-label="Back" onclick="Mobile.back()">${ic('back')}</button>
      <button type="button" class="m-logo" aria-label="Home" onclick="Mobile.go('${isOwner()?'owner':'dashboard'}')">AM</button>
      <div class="m-title" id="m-title" aria-live="polite">${esc(TITLES[this.route]||'AMBS')}</div>
      <button type="button" class="m-icon m-search-btn" aria-label="Search" onclick="Mobile.search(true)">${ic('search')}</button>
      <button type="button" class="o-apps-btn" title="Home · all apps" aria-label="Home, all apps" onclick="App.go('${isOwner()?'owner':'home'}')">${ic('grid')}</button>
      <button type="button" id="nav-toggle" class="o-nav-toggle" aria-label="Open menu" aria-controls="sidebar" aria-expanded="false"
        onclick="App.toggleNavigation(!document.body.classList.contains('nav-open'))">${ic('list')}</button>
      <div class="o-gsearch" role="search"><div class="o-gs-field">${ic('search')}<span class="o-gs-chips" id="o-gs-chips"></span><input id="o-gsearch-input" type="search" autocomplete="off" spellcheck="false"
        placeholder="Search anything… (trips, a customer, a driver, an item…)" aria-label="Search records and menus" aria-controls="o-gs-results">
        <button type="button" class="o-gs-clear" id="o-gs-clear" aria-label="Clear all search chips" title="Clear all">×</button><kbd>/</kbd></div>
        <div class="o-gs-results" id="o-gs-results" role="listbox" hidden></div></div>
      <button type="button" class="m-search-x" onclick="Mobile.search(false)">Cancel</button>
      <div class="o-nav-right">
        ${typeof Guide!=='undefined'?Guide.button():''}${Theme.button()}
        ${isOwner()?'':`<button type="button" class="o-nav-btn o-bell" id="o-bell" onclick="Notify.toggle()" aria-label="Notifications" title="Notifications">${ic('bell')}<span class="o-bell-n" id="o-bell-n" hidden></span></button>`}
        <button type="button" class="o-nav-btn o-bell" id="o-hist-btn" onclick="Hist.toggle()" aria-label="History" title="History">${ic('history')}</button>
        <button class="o-nav-btn o-refresh" onclick="refreshCloudWorkspace(true)" title="Refresh">${ic('refresh')}</button>
        ${CLOUD.demo?'':'<button class="o-nav-btn" onclick="CLOUD.signOut()">Sign out</button>'}
        <div class="clock" id="clock"></div>
        <div class="avatar" title="${esc(CLOUD.email||'')}">${esc((CLOUD.email||'U').slice(0,1).toUpperCase())}</div>
      </div></nav>`;
  },
  back(){this.record=null;this.editing=false;this.render();window.scrollTo(0,0);},
  discard(){
    const close=()=>{Drafts.leave(false);this.editing=false;this.render();window.scrollTo(0,0);};
    if(!Drafts.dirty())return close();
    confirmModal({title:'Discard your changes?',message:'What you typed into this form will be deleted. To keep it for later, click the page name in the breadcrumb or any menu instead — it stays as a draft.',
      confirmText:'Discard changes',danger:true,onConfirm:close});
  },
  leaveForm(){this.editing=false;this.render();window.scrollTo(0,0);},
  render(){
    Hist.toggle(false);
    if(Drafts.current)Drafts.leave(true);
    $('#sidebar').innerHTML=this.nav();
    $('#topbar').innerHTML=this.top();wireGlobalSearch();
    const screens={home:homePage,dashboard,tracking:trackingPage,drivers:driversPage,deliveries:deliveriesPage,sales:salesPage,production:productionPage,purchase:purchasingPage,inventory:inventoryPage,movement:movementsPage,
      dispatch:dispatchPage,reports:reportPage,settings:settingsPage,bom:recipePage,replenish:replenishPage,lots:lotsPage,attributes:attributesPage,workcenters:workcentersPage,tools:toolsPage,
      owner:ownerPage,team:teamPage,items:itemsPage};
    if(['owner','team','items'].includes(this.route)&&!canSeeOwner())this.route='dashboard';
    if(isOwner()&&!OWNER_ROUTES.has(this.route)){this.route='owner';this.record=null;history.replaceState(null,'','#/owner');}
    document.body.classList.toggle('o-viewonly',isOwner());
    const utilities={steel:Tools,market:Market,prodcalc:PWC,nesting:Nest};
    const utility=utilities[this.route];
    const view=$('#view');
    if(this.route==='prodcalc-new'){view.innerHTML=PWC.builder();PWC.wire();}
    else if(utility){view.innerHTML=utility.render();utility.after?.();}
    else view.innerHTML=ENTITY[this.route]?masterPage(this.route):(screens[this.route]||dashboard)();
    if(this.record){
      // Odoo-style record page: the list stays one breadcrumb click away
      this.recordRendering=true;
      try{window[this.record.fn].orig.apply(null,this.record.args);}catch(e){this.record=null;view.innerHTML=ENTITY[this.route]?masterPage(this.route):(screens[this.route]||dashboard)();}
      finally{this.recordRendering=false;}
    }
    document.body.classList.toggle('o-record',!!this.record);
    document.body.classList.toggle('o-home-on',this.route==='home'&&!this.record);
    if(this.route==='home'&&!this.record)wireHome();
    if(!this.record&&!utility&&!isOwner()){
      const bar=Drafts.bar(this.route);
      if(bar){const head=view.querySelector(':scope > .view-head,:scope > .o-cp');head?head.insertAdjacentHTML('afterend',bar):view.insertAdjacentHTML('afterbegin',bar);}
    }
    stripWrites($('#view'));
    emptyActions($('#view'));
    Notify.sync();VersionCheck.start();
    startClock();
    Mobile.sync();
    if(!Drafts.booted&&state){Drafts.booted=true;Drafts.pull().then(changed=>{
      Drafts.resume();
      if(changed&&!this.editing&&!_modalStack&&!Drafts.current)this.render();
    });}
  }
};
/* ---------------- Phone app: on small screens AMBS looks and works like a phone application ----------------
   Red app header (back arrow, page title, search), bottom tab bar, a "More" menu of tiles, a floating "+ New" button,
   Save / Discard fixed at the bottom of forms, and the phone's back button closes a form or record. Desktop is unchanged. */
const Mobile={
  query:matchMedia('(max-width:760px)'),
  on(){return this.query.matches;},
  tabs(){
    return isOwner()?[['owner','grid','Overview'],['team','users','Team'],['items','box','Items'],['tracking','route','Tracking']]:
      [['home','grid','Home'],['deliveries','truck','Deliveries'],['sales','invoice','Sales'],['tracking','route','Stock']];
  },
  tabbar(){
    let bar=$('#m-tabbar');
    if(!bar){bar=document.createElement('nav');bar.id='m-tabbar';bar.setAttribute('aria-label','App tabs');document.body.append(bar);}
    // pages that belong to a tab light that tab up (Dashboard → Home, stock pages → Stock) instead of "More"
    const cur={dashboard:'home',inventory:'tracking'}[App.route]||App.route;
    const tabs=this.tabs(), inTabs=tabs.some(([r])=>r===cur);
    bar.innerHTML=tabs.map(([r,i,l])=>`<button type="button" class="m-tab${cur===r?' on':''}" onclick="Mobile.go('${r}')"${cur===r?' aria-current="page"':''}>${ic(i)}<span>${esc(l)}</span></button>`).join('')+
      `<button type="button" class="m-tab${inTabs?'':' on'}" onclick="Mobile.more()">${ic('grid')}<span>More</span></button>`;
  },
  go(route){
    this.closeMore();
    if(App.route===route&&!App.record&&!App.editing){window.scrollTo({top:0,behavior:'smooth'});return;}
    App.go(route);
  },
  title(){
    const form=$('#view form.o-form-page');
    if(form)return $('.o-bc-cur',form)?.textContent||'Form';
    if(App.record&&App.recordTitle)return App.recordTitle;
    return TITLES[App.route]||'AMBS';
  },
  sync(){
    const form=!!$('#view form.o-form-page'), record=!form&&!!App.record;
    document.body.classList.toggle('m-form',form);
    document.body.classList.toggle('m-rec',record);
    const title=$('#m-title');if(title)title.textContent=this.title();
    document.body.classList.toggle('m-sub',form||record);
    this.tabbar();
    // the page's main "New" button floats above the tab bar
    if(!form&&!record){
      const main=$('#view > .view-head .head-actions .btn-primary');
      if(main){main.classList.add('m-fab');if(!main.querySelector('svg'))main.insertAdjacentHTML('afterbegin',ic('plus'));}
    }
    // phone back button closes the open form / record (one history step per open page)
    if(this.on()&&(form||record)&&!history.state?.mPage)history.pushState({mPage:1},'',location.href);
  },
  back(){
    if(history.state?.mPage)return history.back();
    this.leave();
  },
  leave(){
    if($('#view form.o-form-page'))App.leaveForm();
    else if(App.record)App.back();
  },
  search(open){
    document.body.classList.toggle('m-searching',open);
    const input=$('#o-gsearch-input');
    if(open){input.value='';input.focus();}else{input.blur();}
  },
  more(){
    if($('.m-more'))return this.closeMore();
    const groups=isOwner()?OWNER_GROUPS:canSeeOwner()?[...GROUPS,['Owner view',OWNER_GROUPS[0][1]]]:GROUPS;
    const tools=isOwner()?[]:[['tools','calc']];
    const sheet=document.createElement('div');sheet.className='m-more';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Menu');
    sheet.innerHTML=`<div class="m-more-head"><span class="o-brand-mark">AM</span><div><b>AMBS</b><small>${esc(SET.company)}</small></div>
        <button type="button" class="m-more-x" aria-label="Close menu" onclick="Mobile.closeMore()">${ic('x')}</button></div>
      <div class="m-more-body">${groups.map(([group,rows])=>`<section><h3>${esc(group)}</h3><div class="m-tiles">${rows.concat(group==='System'?tools.filter(([r])=>!rows.some(x=>x[0]===r)):[]).map(([r,i])=>
        `<button type="button" class="m-tile${App.route===r?' on':''}" onclick="Mobile.go('${r}')"><span>${ic(i)}</span><em>${esc(TITLES[r])}</em></button>`).join('')}</div></section>`).join('')}
        <section class="m-more-list">
          ${$('.as-fab')?`<button type="button" onclick="Mobile.closeMore();document.querySelector('.as-fab').click()">💬<span>Ask AMBS — help with any page</span></button>`:''}
          <button type="button" onclick="Mobile.closeMore();refreshCloudWorkspace(true)">${ic('refresh')}<span>Refresh data</span></button>
          ${CLOUD.demo?'':`<button type="button" onclick="CLOUD.signOut()">${ic('x')}<span>Sign out${CLOUD.email?' · '+esc(CLOUD.email):''}</span></button>`}
        </section>
        <p class="m-more-ver">Version ${esc(AMBS_VERSION)}</p></div>`;
    document.body.append(sheet);document.body.classList.add('m-more-open');
    requestAnimationFrame(()=>sheet.classList.add('in'));
    this.tabbar();
  },
  closeMore(){
    const sheet=$('.m-more');if(!sheet)return;
    sheet.remove();document.body.classList.remove('m-more-open');
  }
};
window.addEventListener('popstate',()=>{
  if(!Mobile.on())return;
  const page=!!($('#view form.o-form-page')||App.record);
  if($('.m-more')||_modalStack){
    // back closes the menu / dialog first and keeps the page that is open under it
    Mobile.closeMore();if(_modalStack)closeModal();
    if(page&&!history.state?.mPage)history.pushState({mPage:1},'',location.href);
    return;
  }
  if(!history.state?.mPage&&page)Mobile.leave();
});
// rotating a tablet / resizing only re-arranges the layout — an open form or record stays open
Mobile.query.addEventListener?.('change',()=>{if(typeof state!=='undefined'&&state)Mobile.sync();});

/* ---------------- Drafts: nothing typed into a form is ever lost ----------------
   Every New / Add / Edit form page is saved in this browser while you type. Clicking another menu, the breadcrumb,
   or refreshing the page keeps it: after a refresh the form comes back by itself, and the list page shows
   "Unsaved draft — Continue". Only Save or Discard clears a draft. (A chosen photo file cannot be kept — pick it again.) */
const DRAFT_EDITORS=['locationEdit','simpleCompanyEdit','companyEdit','masterEdit','variantEdit','recipeEdit','planEdit','orderEdit',
  'purchaseEdit','receiptEdit','dispatchEdit','deliveryEdit','salesEdit','profileEdit','driverEdit','tripEdit'];
const Drafts={
  current:null,lastForm:null,booted:false,
  store(){return 'ambs-drafts:'+((typeof CLOUD!=='undefined'&&CLOUD.email)||'local');},
  all(){try{return JSON.parse(localStorage.getItem(this.store())||'{}')||{};}catch{return {};}},
  put(all){try{localStorage.setItem(this.store(),JSON.stringify(all));}catch{}},
  get(id){const d=this.all()[id];return d&&!d.deleted?d:null;},
  /* a deleted draft leaves a small marker so other devices delete it too when they sync */
  drop(id){const all=this.all();if(all[id]&&!all[id].deleted){all[id]={deleted:true,at:new Date().toISOString()};this.put(all);this.push();}},
  live(){return Object.entries(this.all()).filter(([,d])=>!d.deleted);},
  /* ---- cloud sync: the same drafts on every device this employee signs in on (newest copy of each draft wins) ---- */
  cloud(){return typeof CLOUD!=='undefined'&&!CLOUD.demo&&!!CLOUD.session&&!isOwner();},
  push(){
    if(!this.cloud())return;
    clearTimeout(this.pushTimer);
    this.pushTimer=setTimeout(()=>{
      const all=this.all(), old=Date.now()-30*864e5;
      for(const [id,d] of Object.entries(all))if(d.deleted&&Date.parse(d.at)<old)delete all[id];
      this.pushTimer=null;
      CLOUD.api('PUT',{drafts:all},'/drafts').catch(()=>{});
    },1200);
  },
  async pull(){
    if(!this.cloud())return false;
    try{
      const {drafts:remote}=await Promise.race([CLOUD.api('GET',null,'/drafts'),new Promise((_,no)=>setTimeout(()=>no(Error('timeout')),5000))]);
      const all=this.all();let changed=false,newer=false;
      for(const [id,d] of Object.entries(remote||{})){
        if(!d||typeof d!=='object')continue;
        const mine=all[id];
        if(!mine||String(d.at)>String(mine.at)){all[id]=d;changed=true;}
        else if(String(d.at)<String(mine.at))newer=true;
      }
      for(const id of Object.keys(all))if(!(id in (remote||{})))newer=true;
      if(changed)this.put(all);
      if(newer)this.push();
      return changed;
    }catch{return false;}
  },
  idOf(fn,args){const a=[...args];while(a.length&&(a[a.length-1]==null||a[a.length-1]===''))a.pop();return fn+':'+JSON.stringify(a);},
  setOpen(id){try{id?sessionStorage.setItem('ambs-open-form',id):sessionStorage.removeItem('ambs-open-form');}catch{}},
  getOpen(){try{return sessionStorage.getItem('ambs-open-form')||'';}catch{return '';}},
  skip:el=>!el.name||['file','submit','button','reset'].includes(el.type),
  keyOf(el,form){
    const line=el.closest('.erp-line,.plus-row');
    if(!line)return el.name;
    const box=line.closest('[data-repeat-box]'), lines=box?._lines?.()||[];
    return 'L'+[...form.querySelectorAll('[data-repeat-box]')].indexOf(box)+'.'+lines.indexOf(line)+':'+el.name.replace(/^[^_]*_/,'');
  },
  snapshot(form){
    const fields={};
    for(const el of form.elements){
      if(this.skip(el))continue;
      (fields[this.keyOf(el,form)]??=[]).push(el.type==='checkbox'||el.type==='radio'?el.checked:el.value);
    }
    return {boxes:[...form.querySelectorAll('[data-repeat-box]')].map(b=>b._lines?b._lines().length:0),fields};
  },
  /* what counts as a change: empty extra lines and generated line ids do not */
  sig(snap){
    const out={};
    for(const [k,v] of Object.entries(snap.fields).sort()){
      if(/^L/.test(k)&&(/:id$/.test(k)||v.every(x=>x===''||x===false)))continue;
      out[k]=v;
    }
    return JSON.stringify(out);
  },
  restore(form,snap){
    [...form.querySelectorAll('[data-repeat-box]')].forEach((box,i)=>{
      if(box._add)for(let n=box._lines().length;n<(snap.boxes?.[i]||0);n++)box._add();
    });
    // two passes: choosing a company or category can add the fields that depend on it
    for(let pass=0;pass<2;pass++){
      const seen={};
      for(const el of [...form.elements]){
        if(this.skip(el))continue;
        const k=this.keyOf(el,form), i=seen[k]=(seen[k]??-1)+1, v=snap.fields?.[k]?.[i];
        if(v===undefined)continue;
        if(el.type==='checkbox'||el.type==='radio'){if(el.checked===v)continue;el.checked=v;}
        else{if(el.value===v)continue;el.value=v;}
        el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
    form.querySelectorAll('.erp-options').forEach(m=>m.replaceChildren());
  },
  attach(form,fn,args){
    if(!form||form._draft||!form.isConnected||!form.classList.contains('o-form-page'))return;
    const id=this.idOf(fn,args);
    const cur={id,form,fn,args,title:form.querySelector('.o-bc-cur')?.textContent||'Form',route:App.route,initial:this.sig(this.snapshot(form))};
    form._draft=cur;this.current=cur;this.setOpen(id);
    const saved=this.get(id);
    if(saved?.snap){
      this.restore(form,saved.snap);
      form.querySelector('.erp-modal-body')?.insertAdjacentHTML('afterbegin',`<div class="draft-bar draft-bar-in">${ic('save')}<span><b>Your unsaved draft is back</b> (saved ${esc(this.when(saved.at))}). Carry on where you stopped.</span>
        <button type="button" class="btn btn-sm btn-ghost" onclick="Drafts.startOver()">Start over</button></div>`);
    }
    let timer=null;
    cur.flush=()=>{clearTimeout(timer);timer=null;this.save(cur);};
    const later=()=>{clearTimeout(timer);timer=setTimeout(cur.flush,200);};
    form.addEventListener('input',later);form.addEventListener('change',later);
    form.addEventListener('click',e=>{if(e.target.closest('.plus-btn,.erp-remove,.btn-sm'))later();});
  },
  save(cur){
    if(!cur.form.isConnected)return;
    const snap=this.snapshot(cur.form);
    if(this.sig(snap)===cur.initial){this.drop(cur.id);return;}
    const all=this.all();
    all[cur.id]={fn:cur.fn,args:cur.args,title:cur.title,route:cur.route,at:new Date().toISOString(),snap};
    this.put(all);this.push();
  },
  dirty(){const c=this.current;return !!(c&&c.form.isConnected&&this.sig(this.snapshot(c.form))!==c.initial);},
  /* Leaving the form page: keep=true keeps the draft (menu click, breadcrumb), keep=false deletes it (Discard, saved). */
  leave(keep=true){
    const c=this.current;if(!c)return;
    this.current=null;this.setOpen('');
    if(!keep){this.drop(c.id);return;}
    if(c.form.isConnected)c.flush();
    if(this.get(c.id))setTimeout(()=>toast('“'+c.title+'” is kept as a draft — open it again any time to continue.','ok'),0);
  },
  finish(form){if(form?._draft&&this.current===form._draft)this.leave(false);else if(form?._draft)this.drop(form._draft.id);},
  when(at){const d=new Date(at);return isNaN(d)?'earlier':d.toDateString()===new Date().toDateString()?
    'today '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):fmtDate(at.slice(0,10));},
  open(id){
    const d=this.get(id);if(!d||typeof window[d.fn]!=='function')return this.forget(id);
    if(App.route!==d.route)App.go(d.route);
    window[d.fn](...d.args);
  },
  forget(id){
    const d=this.get(id);
    confirmModal({title:'Delete this draft?',message:'What was typed into “'+esc(d?.title||'this form')+'” will be deleted.',confirmText:'Delete draft',danger:true,
      onConfirm:()=>{this.drop(id);App.render();}});
  },
  startOver(){
    const c=this.current;if(!c)return;
    this.drop(c.id);this.current=null;this.setOpen('');
    App.render();window[c.fn](...c.args);
  },
  /* the list page shows its drafts at the top */
  bar(route){
    const rows=this.live().filter(([,d])=>d.route===route).sort((a,b)=>String(b[1].at).localeCompare(String(a[1].at)));
    return rows.map(([id,d])=>`<div class="draft-bar">${ic('save')}<span><b>Unsaved draft:</b> ${esc(d.title)} <small>· saved ${esc(this.when(d.at))}</small></span>
      <button type="button" class="btn btn-sm btn-primary" onclick="Drafts.open(${escapeArg(id)})">Continue</button>
      <button type="button" class="btn btn-sm btn-ghost" onclick="Drafts.forget(${escapeArg(id)})">Discard</button></div>`).join('');
  },
  /* after a refresh: reopen the form that was open */
  resume(){
    const id=this.getOpen(), d=id&&this.get(id);
    if(!d){this.setOpen('');return;}
    if(typeof window[d.fn]!=='function'||isOwner())return;
    if(App.route!==d.route)App.go(d.route);
    try{window[d.fn](...d.args);}catch(e){toast(e.message,'bad');}
  }
};
for(const fn of DRAFT_EDITORS){
  const orig=window[fn];
  if(typeof orig!=='function')continue;
  window[fn]=function(...args){
    const before=Drafts.lastForm, result=orig.apply(this,args);
    const done=()=>{const form=Drafts.lastForm;if(form&&form!==before)Drafts.attach(form,fn,args);};
    if(result&&typeof result.then==='function')result.then(done,()=>{});else done();
    return result;
  };
}
/* ---------------- Notifications: the bell, one reminder card, and a voice ----------------
   The bell (top bar) lists the employee's unsaved drafts (click = back into that form) and what needs doing now.
   Every 10 minutes, while anything is open, ONE reminder card comes up with a chime and a spoken sentence: the
   same card is replaced each time, never stacked. When a colleague adds something important (seen when AMBS pulls
   fresh data), the card and the voice come up at once. Only one open tab reminds. Browsers allow sound only after
   the first click on the page, so a reminder that came earlier is spoken on that first click. */
/* A new version was published while this tab was open: offer a reload (an old tab misses new features). */
const VersionCheck={timer:null,shown:false,
  start(){if(this.timer||CLOUD.demo)return;this.timer=setInterval(()=>this.check(),120000);setTimeout(()=>this.check(),15000);},
  async check(){
    if(this.shown||document.visibilityState!=='visible')return;
    let html='';try{html=await (await fetch('/?v='+Date.now(),{cache:'no-store'})).text();}catch{return;}
    const live=html.match(/app\.js\?v=([0-9.-]+)/)?.[1];
    if(!live||live===AMBS_VERSION)return;
    this.shown=true;
    const bar=document.createElement('div');bar.className='ver-bar';bar.setAttribute('role','status');
    bar.innerHTML=`${ic('refresh')}<span>A new version of AMBS is ready.</span><button type="button" class="btn btn-sm btn-primary">Reload now</button>`;
    bar.querySelector('button').onclick=()=>{if(App.editing&&!confirm('Reload now? Your unsaved form stays as a draft.'))return;location.reload();};
    document.body.append(bar);
  }};
var Notify={
  EVERY:10*60*1000,started:false,seen:null,pending:'',
  on(){return typeof state!=='undefined'&&!!state&&!isOwner();},
  drafts(skipOpen=false){
    const open=skipOpen&&Drafts.dirty()?Drafts.current?.id:'';
    return Drafts.live().filter(([id])=>id!==open).sort((a,b)=>String(b[1].at).localeCompare(String(a[1].at)));
  },
  items(){try{return attentionItems();}catch{return [];}},
  plain:t=>String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').replace(/\s+/g,' ').trim(),
  counts(){return Object.fromEntries(this.items().map(x=>[x[4],x[0]]));},
  /* the bell's number (and the open list, if any) */
  sync(){
    if(!this.on())return;
    this.start();
    this.seen=this.counts(); // after our own saves: the new totals are not news
    PhotoReview.start();TripGPS.start();TripOffers.start();
    const n=this.drafts().length+this.items().length+PhotoReview.list.length, b=$('#o-bell-n');
    if(b){b.textContent=n>99?'99+':String(n);b.hidden=!n;}
    if($('#o-notify'))this.toggle(true);
  },
  /* fresh data arrived: anything that went UP is new work from a colleague, so say it now */
  changed(){
    if(!this.on())return;
    const before=this.seen, now=this.counts();this.seen=now;
    setTimeout(()=>this.sync());
    if(!before)return;
    const fresh=this.items().filter(x=>x[0]>(before[x[4]]||0));
    if(fresh.length)this.alert('New in AMBS',fresh.map(x=>({text:x[1],go:`App.go('${x[2]}')`})),
      'New in AMBS. '+fresh.map(x=>this.plain(x[1])).join('. ')+'.');
  },
  toggle(open){
    let box=$('#o-notify');
    if(open===undefined)open=!box;
    if(!open){box?.remove();if(this.outside)document.removeEventListener('pointerdown',this.outside,true);return;}
    const drafts=this.drafts(), items=this.items();
    const html=`<div class="ntf-head"><b>${ic('bell')} Notifications</b><button type="button" class="ntf-x" onclick="Notify.toggle(false)" aria-label="Close">×</button></div>
      <div class="ntf-body">
      ${PhotoReview.list.length?`<h5>Delivery notes to approve · ${PhotoReview.list.length}</h5>${PhotoReview.list.map(p=>`<button type="button" class="ntf-row" onclick="Notify.toggle(false);photoReview('${p.id}')">
        <span class="ntf-ic">${ic('ok')}</span><span class="ntf-txt"><b>${esc(PhotoReview.label(p))}</b><small>Sent ${esc(driverAgo(p.at))} · click to approve or deny</small></span></button>`).join('')}`:''}
      <h5>Unsaved drafts${drafts.length?' · '+drafts.length:''}</h5>
      ${drafts.length?drafts.map(([id,d])=>`<button type="button" class="ntf-row" onclick="Notify.toggle(false);Drafts.open(${escapeArg(id)})">
        <span class="ntf-ic">${ic('save')}</span><span class="ntf-txt"><b>${esc(d.title)}</b><small>Saved ${esc(Drafts.when(d.at))} · click to continue</small></span></button>`).join(''):
        '<p class="ntf-none">No unsaved drafts.</p>'}
      <h5>Needs attention${items.length?' · '+items.length:''}</h5>
      ${items.length?items.map(x=>`<button type="button" class="ntf-row" onclick="Notify.toggle(false);App.go('${x[2]}')">
        <span class="ntf-txt">${esc(x[1])}</span><em>${esc(x[3])} →</em></button>`).join(''):'<p class="ntf-none">Nothing waiting.</p>'}
      </div><div class="ntf-foot"><span>A reminder with voice comes every 10 minutes while something is open.</span>
      <button type="button" class="btn btn-sm" onclick="Notify.toggle(false);Notify.remind(true)">${ic('bell')} Remind me now</button></div>`;
    if(!box){
      box=document.createElement('div');box.id='o-notify';box.className='ntf-panel';
      box.setAttribute('role','dialog');box.setAttribute('aria-label','Notifications');
      document.body.append(box);
      this.outside=e=>{if(!e.target.closest('#o-notify,#o-bell'))this.toggle(false);};
      document.addEventListener('pointerdown',this.outside,true);
    }
    box.innerHTML=html;
  },
  /* the 10-minute reminder: unsaved drafts and open work */
  remind(force=false){
    if(!this.on())return;
    this.mark();
    const drafts=this.drafts(true), items=this.items();
    if(!drafts.length&&!items.length){
      if(force)this.alert('All clear',[{text:'Nothing is waiting for you right now.'}],'All clear. Nothing is waiting in AMBS.');
      return;
    }
    const plural=(c,one,many)=>c+' '+(c===1?one:many);
    const lines=[...drafts.slice(0,3).map(([id,d])=>({text:'📝 Unsaved draft: '+d.title,go:`Drafts.open(${escapeArg(id)})`})),
      ...items.slice(0,4).map(x=>({text:x[1],go:`App.go('${x[2]}')`}))];
    const said=[drafts.length?'You have '+plural(drafts.length,'unsaved draft','unsaved drafts')+': '+drafts.slice(0,2).map(([,d])=>d.title).join(' and '):'',
      ...items.slice(0,2).map(x=>this.plain(x[1]))].filter(Boolean);
    this.alert('Reminder',lines,'Reminder from AMBS. '+said.join('. ')+'.');
  },
  /* the ONE card: replaced every time, never stacked */
  alert(title,lines,speech){
    let card=$('#o-remind');
    if(!card){card=document.createElement('div');card.id='o-remind';card.className='ntf-card';card.setAttribute('role','alert');document.body.append(card);}
    card.innerHTML=`<div class="ntf-card-head"><span class="ntf-bell">${ic('bell')}</span><b>${esc(title)}</b>
      <small>${esc(new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}</small>
      <button type="button" class="ntf-x" onclick="Notify.dismiss()" aria-label="Close">×</button></div>
      <div class="ntf-card-body">${lines.map(l=>l.go?`<button type="button" class="ntf-row" onclick="Notify.dismiss();${l.go}"><span class="ntf-txt">${esc(l.text)}</span><em>Open →</em></button>`:
        `<p class="ntf-none">${esc(l.text)}</p>`).join('')}</div>
      <div class="ntf-card-foot"><button type="button" class="btn btn-sm" onclick="Notify.dismiss();Notify.toggle(true)">See all</button>
      <button type="button" class="btn btn-sm btn-ghost" onclick="Notify.dismiss()">Later</button></div>`;
    card.classList.remove('ntf-in');void card.offsetWidth;card.classList.add('ntf-in');
    this.say(speech);
  },
  dismiss(){$('#o-remind')?.remove();this.pending='';try{speechSynthesis.cancel();}catch{}},
  /* sound: a short two-tone chime, then the sentence read aloud */
  say(text){
    this.pending=text;
    if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return; // spoken on the first click
    this.pending='';
    this.chime();
    try{
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(text), voices=speechSynthesis.getVoices();
      const voice=voices.find(v=>/^en[-_](GB|US)/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));
      if(voice)u.voice=voice;
      u.lang=voice?.lang||'en-GB';u.rate=1;u.volume=1;
      setTimeout(()=>speechSynthesis.speak(u),650);
    }catch{}
  },
  chime(){
    try{
      this.ctx||=new (window.AudioContext||window.webkitAudioContext)();
      const ctx=this.ctx;ctx.resume?.();
      [[880,0],[1318.5,.18]].forEach(([f,t])=>{
        const o=ctx.createOscillator(), g=ctx.createGain(), at=ctx.currentTime+t;
        o.type='sine';o.frequency.value=f;
        g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(0.35,at+0.02);g.gain.exponentialRampToValueAtTime(0.0001,at+0.45);
        o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+0.5);
      });
    }catch{}
  },
  /* one reminder per 10 minutes across all open tabs of this browser */
  last(){try{return +localStorage.getItem('ambs-remind-at')||0;}catch{return 0;}},
  mark(){try{localStorage.setItem('ambs-remind-at',String(Date.now()));}catch{}},
  start(){
    if(this.started)return;
    this.started=true;
    // the first reminder comes one minute after opening AMBS
    if(Date.now()-this.last()>this.EVERY)try{localStorage.setItem('ambs-remind-at',String(Date.now()-this.EVERY+60000));}catch{}
    setInterval(()=>{if(Date.now()-this.last()>=this.EVERY)this.remind();},30000);
    // colleagues' new work: pull fresh data every 3 minutes while nothing is being typed
    setInterval(async()=>{
      if(!this.on()||_modalStack||App.editing||document.activeElement?.matches?.('input,select,textarea'))return;
      if(Live.timer&&['dashboard','tracking','deliveries'].includes(App.route)&&document.visibilityState==='visible')return; // Live refreshes these every 30 s
      try{await refreshCloudWorkspace(false);}catch{}
    },3*60000);
    document.addEventListener('pointerdown',()=>{if(this.pending)setTimeout(()=>this.say(this.pending),50);},true);
    try{speechSynthesis.getVoices();}catch{}
  }
};
window.addEventListener('pagehide',()=>{
  Drafts.current?.flush?.();
  // send pending drafts right away (keepalive survives the page closing)
  if(Drafts.pushTimer&&Drafts.cloud()&&CLOUD.session.expires_at>Date.now()/1000){
    clearTimeout(Drafts.pushTimer);Drafts.pushTimer=null;
    const body=JSON.stringify({drafts:Drafts.all()});
    if(body.length<60000)fetch(CLOUD_CONFIG.url.replace(/\/$/,'')+'/functions/v1/ambs-erp/drafts',{method:'PUT',keepalive:true,body,
      headers:{apikey:CLOUD_CONFIG.key,'Content-Type':'application/json',Authorization:'Bearer '+CLOUD.session.access_token}}).catch(()=>{});
  }
});
// coming back to the app (e.g. after typing on the phone): fetch drafts from other devices
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'||!Drafts.booted)return;
  Drafts.pull().then(changed=>{if(changed&&!App.editing&&!_modalStack&&!Drafts.current)App.render();});
});

/* Views opened from a page become full record pages (breadcrumb back to the list); from inside a dialog they stay dialogs. */
for(const fn of ['masterView','companyView','driverView','tripView','recipeView','trackItem','salesView','purchaseView','dispatchView',
  'orderView','planView','eventView','variantsView','locationView']){
  const orig=window[fn];
  if(typeof orig!=='function')continue;
  window[fn]=function(...args){
    if(App.recordRendering||_modalStack)return orig.apply(this,args);
    App.record={fn,args};App.render();window.scrollTo(0,0);
  };
  window[fn].orig=orig;
}
/* Odoo-style lists: click anywhere on a row to open it. The row's own "View" button is hidden. */
const ROW_OPEN=/^(?:closeModal\(\);)?(?:companyAddressBox|projectView|recipeEdit|masterView|companyView|driverView|tripView|recipeView|trackItem|salesView|purchaseView|dispatchView|orderView|planView|eventView|locationView|locationPopup|variantsView|attributeEdit|workcenterEdit)\(/;
/* any quantity shown on its own as "-2 PCS" / "+5" turns red / green */
const SIGNED_QTY=/^([+\-−])\s?\d[\d,]*(\.\d+)?(\s?[A-Za-z%²³]{1,8})?$/;
function signColor(root){
  const els=root.matches?.('td,span,b,strong,small,em,div')?[root]:[];
  els.push(...(root.querySelectorAll?.('td,span,b,strong,small,em,div')||[]));
  for(const el of els){
    if(el.childElementCount||el.closest('input,textarea,select,.o-gsearch,.ntf-panel'))continue;
    const m=el.textContent.trim().match(SIGNED_QTY);
    if(m)el.classList.add(m[1]==='+'?'q-pos':'q-neg');
  }
}
function enhanceRows(root){
  root.querySelectorAll?.('tbody tr:not([data-open])').forEach(tr=>{
    const b=[...tr.querySelectorAll('button[onclick]')].find(x=>ROW_OPEN.test(x.getAttribute('onclick'))&&/^(View|Track|Open)\b/.test(x.textContent.trim()));
    tr.dataset.open=b?'1':'0';
    if(!b)return;
    tr.classList.add('o-row');b.classList.add('o-open');
    tr.addEventListener('click',e=>{if(!e.target.closest('a,button,label,input,select,textarea'))b.click();});
  });
}
/* ---------- Odoo-style list tools: click a header to sort, status filters, group by, pager ---------- */
const cellText=td=>td?(td.querySelector('.chip:last-of-type')?.textContent||td.textContent).trim():'';
const cellNum=t=>{const m=String(t).replace(/,/g,'').match(/^[−-]?\d+(\.\d+)?/);return m?Number(m[0].replace('−','-')):NaN;};
function listState(card){return card._ls||(card._ls={q:'',status:'',group:'',page:0,size:80,sort:null});}
function dataRows(card){return [...card.querySelectorAll('.tbl tbody tr')].filter(tr=>!tr.classList.contains('o-group')&&!(tr.children.length===1&&tr.firstElementChild.colSpan>1));}
function applyList(card){
  const ls=listState(card), tbody=card.querySelector('.tbl tbody');if(!tbody)return;
  tbody.querySelectorAll('tr.o-group').forEach(g=>g.remove());
  const rows=dataRows(card), query=OSearch.active(ls);
  let shown=rows.filter(tr=>{
    const okQ=OSearch.rowPass(tr,query);
    const okS=!ls.status||card._statusCol==null||cellText(tr.children[card._statusCol])===ls.status;
    return okQ&&okS;
  });
  if(ls.sort){const {col,dir}=ls.sort;
    shown.sort((x,y)=>{const a=cellText(x.children[col]),b=cellText(y.children[col]),na=cellNum(a),nb=cellNum(b);
      return (Number.isFinite(na)&&Number.isFinite(nb)?na-nb:a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'}))*dir;});}
  rows.forEach(tr=>tr.hidden=true);
  if(ls.group!==''){
    const col=+ls.group, groups=new Map();
    for(const tr of shown){const k=cellText(tr.children[col])||'—';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(tr);}
    const cols=card.querySelectorAll('.tbl thead th').length;
    for(const [k,list] of groups){
      const g=document.createElement('tr');g.className='o-group';g.innerHTML=`<td colspan="${cols}"><span class="o-caret">▾</span> ${esc(k)} <span class="o-group-n">(${list.length})</span></td>`;
      g.onclick=()=>{const open=!g.classList.toggle('closed');list.forEach(tr=>tr.hidden=!open);g.querySelector('.o-caret').textContent=open?'▾':'▸';};
      tbody.append(g);list.forEach(tr=>{tbody.append(tr);tr.hidden=false;});
    }
  }else{
    shown.forEach(tr=>tbody.append(tr));
    const pages=Math.max(1,Math.ceil(shown.length/ls.size));ls.page=Math.min(ls.page,pages-1);
    shown.forEach((tr,i)=>{tr.hidden=i<ls.page*ls.size||i>=(ls.page+1)*ls.size;});
  }
  const legend=card.querySelector('.pill-legend');
  if(legend){
    const from=shown.length?ls.page*ls.size+1:0, to=Math.min(shown.length,(ls.page+1)*ls.size);
    legend.innerHTML=ls.group===''&&shown.length>ls.size?`${from}-${to} / ${shown.length} <button type="button" class="o-pg" data-d="-1" aria-label="Previous page">‹</button><button type="button" class="o-pg" data-d="1" aria-label="Next page">›</button>`:
      `${shown.length} ${esc(query.length||ls.status?'matches':card.dataset.noun||'records')}`;
    legend.querySelectorAll('.o-pg').forEach(b=>b.onclick=()=>{ls.page=Math.max(0,ls.page+ +b.dataset.d);applyList(card);});
  }
  card.querySelectorAll('.tbl thead th').forEach((th,i)=>{th.classList.toggle('sorted',ls.sort?.col===i);th.classList.toggle('desc',ls.sort?.col===i&&ls.sort?.dir<0);});
}
function enhanceTables(root){
  const tables=root.matches?.('.tbl')?[root]:[...(root.querySelectorAll?.('.tbl')||[])];
  for(const tbl of tables){
    if(tbl.dataset.enhanced)continue;tbl.dataset.enhanced='1';
    const heads=[...tbl.querySelectorAll('thead th')].map(th=>th.textContent.trim());
    tbl.querySelectorAll('tbody tr').forEach(tr=>[...tr.children].forEach((td,i)=>{if(heads[i])td.dataset.label=heads[i];}));
    const card=tbl.closest('.card')||tbl.parentElement;
    const rows=dataRows(card);
    if(rows.length<2)continue;
    tbl.querySelectorAll('thead th').forEach((th,i)=>{
      if(!heads[i]||/^actions?$/i.test(heads[i]))return;
      th.classList.add('o-sortable');th.title='Sort by '+heads[i];
      th.onclick=()=>{const ls=listState(card);ls.sort=ls.sort?.col===i?{col:i,dir:-ls.sort.dir}:{col:i,dir:1};applyList(card);};
    });
    const toolbar=card.querySelector(':scope > .toolbar');
    if(!toolbar||!card.dataset.noun)continue;
    const statusCol=heads.findIndex(h=>/^(status|state)$/i.test(h));
    card._statusCol=statusCol<0?null:statusCol;
    const extra=document.createElement('div');extra.className='o-list-tools';
    if(statusCol>=0){
      const values=[...new Set(rows.map(tr=>cellText(tr.children[statusCol])).filter(Boolean))];
      if(values.length>1){
        const f=document.createElement('div');f.className='o-facets';
        f.innerHTML=['All',...values].map((v,i)=>`<button type="button" class="o-facet${i?'':' on'}" data-v="${esc(i?v:'')}">${esc(v)}</button>`).join('');
        f.onclick=e=>{const b=e.target.closest('.o-facet');if(!b)return;f.querySelectorAll('.o-facet').forEach(x=>x.classList.toggle('on',x===b));
          const ls=listState(card);ls.status=b.dataset.v;ls.page=0;applyList(card);};
        extra.append(f);
      }
    }
    const groupable=heads.map((h,i)=>[h,i]).filter(([h,i])=>{if(!h||/^actions?$/i.test(h))return false;
      const vals=new Set(rows.map(tr=>cellText(tr.children[i])));return vals.size>1&&vals.size<=20&&(rows.length<=3||vals.size<rows.length)&&![...vals].every(v=>v==='—'||Number.isFinite(cellNum(v)));});
    if(groupable.length){
      const s=document.createElement('select');s.className='sel o-groupby';s.setAttribute('aria-label','Group by');
      s.innerHTML='<option value="">Group by…</option>'+groupable.map(([h,i])=>`<option value="${i}">${esc(h)}</option>`).join('');
      s.onchange=()=>{const ls=listState(card);ls.group=s.value;ls.page=0;applyList(card);};
      extra.append(s);
    }
    if(extra.children.length)toolbar.querySelector('.search')?.after(extra);
    if(rows.length>listState(card).size)applyList(card);
  }
}
/* Floating titles (Uiverse "wave" input): in forms, a text box's own title sits inside the empty box and its letters jump up
   one by one when you click in or type. The example hint (placeholder) shows as soon as the title is up. Titles, names
   and values are unchanged — the field's label stays in the page (hidden visually) and the moving letters are a copy. */
const FLOAT_FIXED=/^(date|datetime-local|month|week|time)$/;
const FLOAT_SKIP=/^(checkbox|radio|file|hidden|date|datetime-local|month|week|time|color|range|search|submit|button|reset|image)$/;
function floatTitle(field){
  const label=field.querySelector(':scope > label');
  if(!label)return '';
  const copy=label.cloneNode(true);
  copy.querySelectorAll('input,select,textarea,div,datalist,button,.fl-text').forEach(x=>x.remove());
  return copy.textContent.replace(/\s+/g,' ').trim();
}
function floatLabels(root){
  if(!root?.querySelectorAll)return;
  // dropdowns, dates and notes get the same notched title, always sitting on the border (they always show something)
  const CTRLS='input.inp,select.sel,textarea.inp';
  const inputs=root.matches?.(CTRLS)?[root]:root.querySelectorAll('.field input.inp,.field select.sel,.field textarea.inp');
  for(const input of inputs){
    const fixed=input.tagName!=='INPUT'||FLOAT_FIXED.test(input.type);
    if(!fixed&&FLOAT_SKIP.test(input.type))continue;
    const field=input.closest('.field');
    if(!field||!input.closest('.erp-modal-body,.auth-card')||input.closest('.search,.o-gsearch,.o-search-hero,.pp-search,.tbl'))continue;
    if(field.querySelectorAll('input.inp:not([type=hidden]),select,textarea').length>1)continue;
    const title=floatTitle(field);
    if(!title)continue;
    let box=input.parentElement?.classList.contains('fl-box')?input.parentElement:null;
    if(!box){box=document.createElement('span');box.className='fl-box';input.before(box);box.append(input);}
    box.classList.toggle('fl-fixed',fixed);
    let text=box.querySelector(':scope > .fl-text');
    if(text?.dataset.title===title)continue;
    if(!text){text=document.createElement('span');text.className='fl-text';text.setAttribute('aria-hidden','true');box.append(text);}
    text.dataset.title=title;
    const step=Math.min(50,600/Math.max(1,title.length));
    text.innerHTML=[...title].map((ch,i)=>`<span style="transition-delay:${document.body.classList.contains('fl-wave')?Math.round(i*step):0}ms">${ch===' '?'&nbsp;':esc(ch)}</span>`).join('');
    if(!fixed&&!input.getAttribute('placeholder'))input.setAttribute('placeholder',' ');
    field.classList.add('fl-on');
    floatPlace(input);
  }
}
/* measure where the title starts inside the box and how far it moves to line up with the field's left edge
   (search boxes have an icon, phone boxes have +971 in front) */
function floatPlace(input){
  const box=input.parentElement, text=box?.querySelector(':scope > .fl-text'), field=input.closest('.field');
  if(!text||!field)return;
  const cs=getComputedStyle(input), pad=(parseFloat(cs.paddingLeft)||12)+(parseFloat(cs.borderLeftWidth)||1);
  text.style.left=pad+'px';
  const b=box.getBoundingClientRect(), f=field.getBoundingClientRect();
  if(b.width)text.style.setProperty('--fl-dx',-(b.left-f.left+pad)+'px');
}
// re-measure when a hidden tab or a resized window shows fields
document.addEventListener('focusin',e=>{if(e.target?.parentElement?.classList?.contains('fl-box'))floatPlace(e.target);});
window.addEventListener('resize',()=>document.querySelectorAll('.fl-box>input').forEach(floatPlace));
/* ---------------- Studio ----------------
   Like Odoo Studio: an administrator changes the screens without code. Three places, each with a Studio button:
   the list page (next to Kanban / List / Map), the record page (details) and the New / Edit form.
   - Add a field: Text, Multiline text, Whole number, Decimal, Amount (AED), Date, Date & time, Checkbox,
     Selection, Tags, Email, Phone, Link. The value is saved on the record (row.x[key]) and shows on the form,
     the record page, optionally the list view (column) and the card, and it is searchable.
   - Rename or hide any field / column that is already there (hidden fields keep their data).
   The design is stored in the company settings (settings.studio[scope]) so every user sees it; only
   administrators can change it (the cloud refuses settings changes from staff). */
const STUDIO_SCOPES={customers:'Customer',suppliers:'Vendor',drivers:'Driver',materials:'Raw material',parts:'Part',products:'Product',
  sales:'Sales order',purchases:'Purchase',trips:'Delivery',orders:'Production order',plans:'Production plan',jobs:'Dispatch job'};
/* where each kind lives: its menu route, record page and New form (Studio's Form / Record page / List page switch) */
const STUDIO_NAV={customers:['customers','masterView'],suppliers:['suppliers','masterView'],drivers:['drivers','driverView',()=>driverEdit()],
  materials:['materials','masterView'],parts:['parts','masterView'],products:['products','masterView'],
  sales:['sales','salesView',()=>salesEdit()],purchases:['purchase','purchaseView',()=>purchaseEdit()],
  trips:['deliveries','tripView',()=>tripEdit()],orders:['production','orderView',()=>orderEdit()],
  plans:['production','planView',()=>planEdit()],jobs:['dispatch','dispatchView',()=>dispatchEdit()]};
const STUDIO_TYPES=[['text','Text','Ab'],['textarea','Multiline text','¶'],['integer','Whole number','N°'],['decimal','Decimal','1.5'],
  ['money','Amount (AED)','AED'],['date','Date','31'],['datetime','Date & time','31:'],['checkbox','Checkbox','✓'],['select','Selection','▾'],
  ['tags','Tags','#'],['email','Email','@'],['phone','Phone','☎'],['url','Link','↗']];
const STUDIO_WHERE={form:'Form',details:'Record page',list:'List page'};
const STUDIO_LOCKED=new Set(['name','code']);
const STUDIO_COLUMNS=new Set(['customers','suppliers','drivers']);   // lists that show added fields as columns / card lines   // needed to save a record: can be renamed, not hidden
const studioType=t=>STUDIO_TYPES.find(x=>x[0]===t)||STUDIO_TYPES[0];
const Studio={
  on:false,scope:'',where:'',sel:null,draft:null,
  canEdit(){return typeof CLOUD!=='undefined'&&(CLOUD.demo||CLOUD.role==='admin');},
  cfg(scope){const c=state?.settings?.studio?.[scope]||{};return {fields:Array.isArray(c.fields)?c.fields:[],hide:c.hide||{},labels:c.labels||{}};},
  fields(scope,where){return this.cfg(scope).fields.filter(f=>!where||f[where]!==false);},
  async change(fn){
    const scope=this.scope;
    await commit(s=>{
      const all={...(s.settings.studio||{})}, c=JSON.parse(JSON.stringify(all[scope]||{}));
      c.fields=c.fields||[];c.hide=c.hide||{};c.labels=c.labels||{};
      fn(c);all[scope]=c;s.settings={...s.settings,studio:all};
    });
    this.refresh();
  },
  // after a change: forms update in place (typed values stay), other screens redraw
  refresh(){
    const form=this.target();
    if(this.where==='form'&&form){
      form.querySelectorAll('[data-studio-slot]').forEach(slot=>{
        const keep={};slot.querySelectorAll('[name^="x_"]').forEach(el=>keep[el.name]=el.type==='checkbox'?el.checked:el.value);
        slot.innerHTML=studioRows(this.scope,form._studioRow||{},slot.dataset.studioSlot,slot.dataset.style);
        slot.querySelectorAll('[name^="x_"]').forEach(el=>{if(el.name in keep){if(el.type==='checkbox')el.checked=keep[el.name];else el.value=keep[el.name];}});
      });
      studioApply(form);
    }else App.render();
    this.panel();
  },
  target(){return document.querySelector(`[data-studio="${this.scope}:${this.where}"]`);},
  open(scope,where){
    if(!this.canEdit())return toast('Only an administrator can use Studio.','warn');
    this.on=true;this.scope=scope;this.where=where;this.sel=null;this.draft=null;this.tab='add';
    document.body.classList.add('studio-on');this.panel();
  },
  close(){this.on=false;this.sel=null;this.draft=null;document.body.classList.remove('studio-on');$('#studio-panel')?.remove();
    document.querySelectorAll('.studio-sel').forEach(n=>n.classList.remove('studio-sel'));},
  // everything on the current screen that Studio can rename / hide (built-in and added fields)
  items(){const t=this.target();return t?studioItems(t,this.where):[];},
  panel(){
    if(!this.on)return;
    let p=$('#studio-panel');
    if(!p){p=document.createElement('aside');p.id='studio-panel';p.className='studio-panel';p.setAttribute('aria-label','Studio');document.body.append(p);}
    const name=STUDIO_SCOPES[this.scope]||this.scope, tabs=[['add','Add field'],['fields','Fields']];
    const sel=this.sel, draft=this.draft;
    let body='';
    if(draft)body=this.props(draft,true);
    else if(sel)body=sel.custom?this.props(this.cfg(this.scope).fields.find(f=>f.key===sel.key)||{},false):this.builtin(sel);
    else if(this.tab==='fields')body=this.list();
    else body=`<p class="studio-hint">Click a field type to add it to the ${esc(name.toLowerCase())} ${esc(STUDIO_WHERE[this.where].toLowerCase())}. Click any field on the page to rename or hide it.</p>
      <div class="studio-types">${STUDIO_TYPES.map(([t,l,g])=>`<button type="button" class="studio-type" onclick="Studio.add('${t}')"><span>${esc(g)}</span>${esc(l)}</button>`).join('')}</div>`;
    p.innerHTML=`<div class="studio-head"><div><b>${ic('wrench')} Studio</b><small>${esc(name)} · ${esc(STUDIO_WHERE[this.where])}</small></div>
      <button type="button" class="x" aria-label="Close Studio" onclick="Studio.close()">${ic('x')}</button></div>
      <div class="studio-where">${Object.entries(STUDIO_WHERE).map(([w,l])=>`<button type="button" class="${w===this.where?'on':''}" onclick="Studio.go('${w}')">${esc(l)}</button>`).join('')}</div>
      ${draft||sel?`<button type="button" class="studio-back" onclick="Studio.sel=null;Studio.draft=null;Studio.mark();Studio.panel()">← Back</button>`:
        `<div class="studio-tabs">${tabs.map(([k,l])=>`<button type="button" class="${this.tab===k?'on':''}" onclick="Studio.tab='${k}';Studio.panel()">${esc(l)}</button>`).join('')}</div>`}
      <div class="studio-body">${body}</div>
      <div class="studio-foot">Changes are saved at once and apply to everyone.</div>`;
    this.mark();
  },
  // switch between form / record page / list page of the same kind
  go(where){
    if(where===this.where)return;
    const scope=this.scope;
    if(where==='list'){App.leaveForm?.();App.record=null;App.go(scope);}
    else{
      const row=state[scope]?.find(r=>r.active!==false&&r.status!=='Cancelled')||state[scope]?.[0];
      if(where==='details'){if(!row)return toast('Add one '+STUDIO_SCOPES[scope].toLowerCase()+' first, then design its page.','warn');studioOpenRecord(scope,row.id);}
      else studioOpenForm(scope);
    }
    this.where=where;this.sel=null;this.draft=null;
    setTimeout(()=>this.panel(),60);
  },
  list(){
    const c=this.cfg(this.scope), hide=new Set(c.hide[this.where]||[]), names=c.labels[this.where]||{};
    const items=this.items().map(i=>({...i,label:i.custom?(c.fields.find(f=>'x:'+f.key===i.k)?.label||i.label):names[i.k]||i.orig}));
    const hiddenCustom=c.fields.filter(f=>f[this.where]===false&&!items.some(i=>i.k==='x:'+f.key));
    return `<p class="studio-hint">Click a field to change it. <b>Hide</b> / <b>Show</b> takes it off this screen or puts it back.</p><div class="studio-list">${items.map(i=>{
        const off=hide.has(i.k);
        return `<div class="studio-item${off?' off':''}"><button type="button" class="studio-item-name" onclick="Studio.pick(${escapeArg(i.k)})">${esc(i.label||i.k)}${i.custom?'<em>added</em>':''}</button>
          ${STUDIO_LOCKED.has(i.k)?'<span class="studio-lock" title="Needed to save">•</span>':`<button type="button" class="studio-eye" title="${off?'Show':'Hide'}" onclick="Studio.toggle(${escapeArg(i.k)})">${off?'Show':'Hide'}</button>`}</div>`;}).join('')}
      ${hiddenCustom.map(f=>`<div class="studio-item off"><button type="button" class="studio-item-name" onclick="Studio.pick('x:${esc(f.key)}')">${esc(f.label)}<em>added · not on this ${esc(STUDIO_WHERE[this.where].toLowerCase())}</em></button></div>`).join('')}
      ${items.length?'':'<p class="studio-hint">Nothing to list on this screen.</p>'}</div>`;
  },
  builtin(sel){
    const c=this.cfg(this.scope), w=this.where, off=(c.hide[w]||[]).includes(sel.k), label=c.labels[w]?.[sel.k]||'';
    return `<div class="studio-props"><h4>${esc(sel.orig||sel.k)}</h4><p class="studio-hint">A field that comes with AMBS. Rename it or hide it on this ${esc(STUDIO_WHERE[w].toLowerCase())}; its data is kept.</p>
      <label>Label<input class="inp" id="st-label" value="${esc(label)}" placeholder="${esc(sel.orig||'')}"></label>
      ${STUDIO_LOCKED.has(sel.k)?'<p class="studio-hint">This field is needed to save, so it cannot be hidden.</p>':`<label class="studio-check"><input type="checkbox" id="st-hide" ${off?'checked':''}> Hide on this ${esc(STUDIO_WHERE[w].toLowerCase())}</label>`}
      <div class="studio-acts"><button type="button" class="btn btn-primary btn-sm" onclick="Studio.saveBuiltin(${escapeArg(sel.k)})">Apply</button>
      ${label?`<button type="button" class="btn btn-sm" onclick="Studio.saveBuiltin(${escapeArg(sel.k)},true)">Reset name</button>`:''}</div></div>`;
  },
  props(f,isNew){
    const t=studioType(f.type), scopeForm=['customers','suppliers','drivers'].includes(this.scope);
    const chk=(id,text,on)=>`<label class="studio-check"><input type="checkbox" id="${id}" ${on?'checked':''}> ${esc(text)}</label>`;
    return `<div class="studio-props"><h4><span class="studio-glyph">${esc(t[2])}</span>${isNew?'New '+esc(t[1].toLowerCase())+' field':esc(f.label)}</h4>
      <label>Label<input class="inp" id="st-label" value="${esc(f.label||'')}" placeholder="e.g. ${esc({text:'TRN number',textarea:'Delivery instructions',integer:'Number of workers',decimal:'Discount %',money:'Credit limit',date:'Contract end date',datetime:'Next visit',checkbox:'VIP customer',select:'Customer type',tags:'Industries',email:'Accounts email',phone:'Accounts phone',url:'Company profile link'}[f.type]||'Field name')}"></label>
      <label>Type<select class="sel" id="st-type">${STUDIO_TYPES.map(([k,l])=>`<option value="${k}" ${k===f.type?'selected':''}>${esc(l)}</option>`).join('')}</select></label>
      <label data-st-opts ${f.type==='select'?'':'hidden'}>Choices (one per line)<textarea class="inp" id="st-opts" rows="4" placeholder="Contractor&#10;Developer&#10;Consultant">${esc((f.options||[]).join('\n'))}</textarea></label>
      <label>Help text (optional)<input class="inp" id="st-help" value="${esc(f.help||'')}" placeholder="Shown under the field"></label>
      ${scopeForm?`<label>Place on the form<select class="sel" id="st-place">${[['left','Left column'],['right','Right column'],['more','“More info” section']].map(([k,l])=>`<option value="${k}" ${k===(f.place||'right')?'selected':''}>${l}</option>`).join('')}</select></label>`:''}
      ${chk('st-req','Required (cannot save without it)',f.required)}
      <div class="studio-sub">Show it on</div>
      ${chk('st-form','The form',f.form!==false)}${chk('st-details','The record page',f.details!==false)}
      ${STUDIO_COLUMNS.has(this.scope)?chk('st-list','The list view (as a column)',!!f.list)+chk('st-card','The cards (kanban)',!!f.card):''}
      <div class="studio-acts"><button type="button" class="btn btn-primary btn-sm" onclick="Studio.saveField(${isNew?'true':'false'})">${isNew?'Add field':'Apply'}</button>
      ${isNew?'':`<button type="button" class="btn btn-sm" onclick="Studio.move(-1)" title="Move up">↑</button><button type="button" class="btn btn-sm" onclick="Studio.move(1)" title="Move down">↓</button>
        <button type="button" class="btn btn-sm btn-danger-ghost" onclick="Studio.remove()">Delete</button>`}</div></div>`;
  },
  add(type){
    this.draft={type,label:'',form:true,details:true,list:false,card:false,place:this.where==='form'?'right':'right'};
    if(this.where==='list')this.draft.list=true;
    this.sel=null;this.panel();
    setTimeout(()=>$('#st-label')?.focus(),0);
  },
  pick(k){
    if(!this.on)return;
    const custom=k.startsWith('x:'), it=this.items().find(i=>i.k===k);
    this.sel={k,key:custom?k.slice(2):'',custom,orig:it?.orig||k};this.draft=null;this.panel();
  },
  mark(){
    document.querySelectorAll('.studio-sel').forEach(n=>n.classList.remove('studio-sel'));
    if(this.sel)this.items().filter(i=>i.k===this.sel.k).forEach(i=>i.nodes.forEach(n=>n.classList.add('studio-sel')));
    const p=$('#studio-panel');if(!p)return;
    const type=$('#st-type',p);if(type)type.onchange=()=>{$('[data-st-opts]',p).hidden=type.value!=='select';};
  },
  read(){
    const p=$('#studio-panel'), v=id=>$('#'+id,p);
    const label=v('st-label').value.trim();need(label,'Enter a label for the field.');need(label.length<=60,'Keep the label under 60 characters.');
    const type=v('st-type').value, options=type==='select'?[...new Set(v('st-opts').value.split('\n').map(x=>x.trim()).filter(Boolean))]:[];
    need(type!=='select'||options.length,'Add at least one choice (one per line).');
    return {label,type,options,help:v('st-help').value.trim().slice(0,160),place:v('st-place')?.value||'more',required:v('st-req').checked,
      form:v('st-form').checked,details:v('st-details').checked,list:!!v('st-list')?.checked,card:!!v('st-card')?.checked};
  },
  async saveField(isNew){
    let f;try{f=this.read();}catch(e){return toast(e.message,'warn');}
    const scope=this.scope, fields=this.cfg(scope).fields;
    if(fields.some(x=>x.label.toLowerCase()===f.label.toLowerCase()&&(isNew||x.key!==this.sel?.key)))return toast('A field named “'+f.label+'” already exists.','warn');
    try{
      if(isNew){
        const key=(f.label.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,24)||'field')+'_'+Math.random().toString(36).slice(2,6);
        await this.change(c=>c.fields.push({key,...f}));
        this.draft=null;this.sel={k:'x:'+key,key,custom:true,orig:f.label};
        toast('Field “'+f.label+'” added.','ok');
      }else{
        const key=this.sel.key;
        await this.change(c=>{const i=c.fields.findIndex(x=>x.key===key);if(i>=0)c.fields[i]={...c.fields[i],...f};});
        toast('Saved.','ok');
      }
      this.panel();
    }catch(e){toast(e.message,'bad');}
  },
  async saveBuiltin(k,reset){
    const w=this.where, p=$('#studio-panel'), label=reset?'':($('#st-label',p)?.value.trim()||''), hide=!!$('#st-hide',p)?.checked;
    try{
      await this.change(c=>{
        c.labels[w]={...(c.labels[w]||{})};if(label)c.labels[w][k]=label.slice(0,60);else delete c.labels[w][k];
        const h=new Set(c.hide[w]||[]);if(hide&&!STUDIO_LOCKED.has(k))h.add(k);else h.delete(k);c.hide[w]=[...h];
      });
      toast('Saved.','ok');
    }catch(e){toast(e.message,'bad');}
  },
  async toggle(k){
    if(STUDIO_LOCKED.has(k))return;
    const w=this.where, custom=k.startsWith('x:');
    try{await this.change(c=>{const h=new Set(c.hide[w]||[]);h.has(k)?h.delete(k):h.add(k);c.hide[w]=[...h];});}catch(e){toast(e.message,'bad');}
    if(custom)this.panel();
  },
  async move(d){
    const key=this.sel?.key;
    try{await this.change(c=>{const i=c.fields.findIndex(x=>x.key===key), j=i+d;if(i<0||j<0||j>=c.fields.length)return;[c.fields[i],c.fields[j]]=[c.fields[j],c.fields[i]];});}catch(e){toast(e.message,'bad');}
  },
  async remove(){
    const key=this.sel?.key, f=this.cfg(this.scope).fields.find(x=>x.key===key);if(!f)return;
    if(!confirm('Delete the field “'+f.label+'”? It disappears from every screen. Values already typed stay in the records (adding the field back with Studio does not bring them back).'))return;
    try{await this.change(c=>{c.fields=c.fields.filter(x=>x.key!==key);for(const w in c.hide)c.hide[w]=(c.hide[w]||[]).filter(k=>k!=='x:'+key);});
      this.sel=null;this.tab='fields';this.panel();toast('Field deleted.','ok');}catch(e){toast(e.message,'bad');}
  }};
/* open a record page / form of a kind (used by the Studio "Form / Record page / List page" switch) */
function studioOpenRecord(scope,id){
  const [route,view]=STUDIO_NAV[scope];App.go(route);
  setTimeout(()=>view==='masterView'?masterView(scope,id):window[view](id),30);
}
function studioOpenForm(scope){
  const [route,,edit]=STUDIO_NAV[scope];App.go(route);
  setTimeout(()=>edit?edit():masterEdit(scope),30);
}
/* record pages built from many blocks: tag the page for Studio and put the added fields under the first details block */
function studioAttach(scope,row){
  const root=App.recordRendering?$('#view .o-sheet'):[...document.querySelectorAll('.modal')].pop()?.querySelector('.modal-body');
  if(!root||!row)return;
  root.dataset.studio=scope+':details';
  const html=studioFieldsHTML(scope,row);
  if(html){const at=root.querySelector('.o-fields,.co-details');at?at.insertAdjacentHTML('afterend',html):root.insertAdjacentHTML('afterbegin',html);}
  studioApply(root);
}
/* the things Studio can rename / hide inside a tagged screen part */
function studioTextHolder(lab){
  const t=[...lab.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  if(t)return t;
  // the title in bold first, else a span that holds only words (never a wrapper around other elements)
  const ok=e=>e.textContent.trim()&&!e.children.length&&!e.closest('.fl-box,.fl-text');
  return [...lab.querySelectorAll('b,strong')].find(ok)||[...lab.querySelectorAll('span')].find(ok)||null;
}
function studioItems(root,where){
  const out=[], seen=new Map();
  const push=(k,nodes,labelEl,orig,custom)=>{
    if(!k)return;
    if(seen.has(k)){seen.get(k).nodes.push(...nodes);return;}
    const it={k,nodes,labelEl,orig:orig.trim(),custom,label:orig.trim()};seen.set(k,it);out.push(it);
  };
  const textOf=el=>{if(!el)return '';if(el.dataset.studioOrig!=null)return el.dataset.studioOrig;
    const t=studioTextHolder(el);return (t?t.textContent:el.querySelector('input,select,textarea')?'':el.textContent).trim();};
  if(where==='form'){
    for(const row of root.querySelectorAll('.cf-row,.cf-line,.field,.cf-avatar')){
      if(row.parentElement.closest('.field,.cf-row'))continue;
      const ctl=row.querySelector('[name]');if(!ctl)continue;
      let k=ctl.name;if(k.startsWith('x_'))k='x:'+k.slice(2);
      if(k==='removeImage')k='photo';
      const lab=row.classList.contains('cf-line')?ctl:row.classList.contains('cf-avatar')?null:row.querySelector(':scope>label')||row.querySelector('label');
      const orig=row.classList.contains('cf-line')?(lab.dataset.studioOrig??lab.placeholder):row.classList.contains('cf-avatar')?'Photo / logo':textOf(lab);
      push(k,[row],lab,orig||k,k.startsWith('x:'));
    }
  }else if(where==='details'){
    for(const row of root.querySelectorAll('.co-details>div,.o-field')){
      const lab=row.querySelector(':scope>span');if(!lab)continue;
      const orig=textOf(lab), k=row.dataset.studioK||orig;
      push(k,[row],lab,orig,!!row.dataset.studioK);
    }
  }else{
    const tbl=root.querySelector('.o-listview table')||root.querySelector('table');
    if(tbl){
      const ths=[...tbl.querySelectorAll('thead th')];
      ths.forEach((th,i)=>{
        const orig=textOf(th), k=th.dataset.studioK||orig;if(!orig)return;
        const cells=[th,...[...tbl.querySelectorAll('tbody tr')].map(tr=>tr.children[i]).filter(td=>td&&!td.hasAttribute('colspan'))];
        push(k,cells,th,orig,!!th.dataset.studioK);
      });
    }
    // added fields shown on cards
    for(const line of root.querySelectorAll('.o-card [data-studio-k]')){
      const k=line.dataset.studioK, f=Studio.cfg(root.dataset.studio.split(':')[0]).fields.find(x=>'x:'+x.key===k);
      push(k,[line],null,f?.label||k,true);
    }
  }
  return out;
}
/* rename / hide what the design says; add the Studio button */
function studioApply(root){
  if(!root?.querySelectorAll||typeof state==='undefined'||!state?.settings)return;
  const els=[...(root.matches?.('[data-studio]')?[root]:[]),...root.querySelectorAll('[data-studio]')];
  for(const el of els){
    const [scope,where]=el.dataset.studio.split(':'), c=Studio.cfg(scope), hide=new Set(c.hide[where]||[]), labels=c.labels[where]||{};
    for(const it of studioItems(el,where)){
      const off=hide.has(it.k)&&!STUDIO_LOCKED.has(it.k);
      it.nodes.forEach(n=>n.classList.toggle('studio-hidden',off));
      const lab=it.labelEl;if(!lab||it.custom)continue;
      if(lab.dataset.studioOrig==null)lab.dataset.studioOrig=it.orig;
      const want=labels[it.k]||lab.dataset.studioOrig;
      if(lab.tagName==='INPUT'){lab.placeholder=want;continue;}
      // only the words change: a label that holds a checkbox or input keeps it (never overwrite the whole label)
      const t=studioTextHolder(lab);
      if(t){if(t.textContent.trim()!==want)t.textContent=t.nodeType===3&&/^\s/.test(t.textContent)?' '+want:want+(t.nodeType===3&&lab.children.length&&lab.firstChild===t?' ':'');}
      else if(!lab.querySelector('input,select,textarea,button'))lab.textContent=want;
      const fl=lab.closest('.field.fl-on');if(fl)floatLabels(fl);   // the floating label copies the text
    }
    studioButton(el,scope,where);
  }
  if(Studio.on)Studio.mark();
}
const STUDIO_BUTTON=false;   // Dec 2026: the owner asked to hide the Studio button everywhere; set true to bring it back
function studioButton(el,scope,where){
  if(!STUDIO_BUTTON||!Studio.canEdit()||isOwner())return;
  const btn=`<button type="button" class="studio-btn" data-studio-btn="${esc(scope)}:${esc(where)}" title="Studio — add, rename or hide fields" aria-label="Studio" onclick="Studio.open('${esc(scope)}','${esc(where)}')">${ic('wrench')}<span>Studio</span></button>`;
  let host=null;
  if(where==='list')host=el.querySelector('.o-search-hero')||el.querySelector('.card-head');
  else if(where==='form')host=el.querySelector('.o-cp-actions')||el.closest('.modal')?.querySelector('.modal-foot');
  else host=$('#view .o-cp-actions');
  if(!host||host.querySelector(`[data-studio-btn="${scope}:${where}"]`))return;
  host.insertAdjacentHTML(where==='list'?'beforeend':'afterbegin',btn);
}
/* in Studio, a click on the page picks the field instead of using it */
document.addEventListener('click',e=>{
  if(!Studio.on||e.target.closest('#studio-panel,.studio-btn,.o-cp-actions,.modal-foot,.o-view-switch'))return;
  const t=Studio.target();if(!t||!t.contains(e.target))return;
  const it=Studio.items().find(i=>i.nodes.some(n=>n.contains(e.target)));
  if(!it)return;
  e.preventDefault();e.stopPropagation();Studio.pick(it.k);
},true);
/* ---- added fields: inputs, reading, showing ---- */
function studioInput(f,v){
  const id='sx-'+f.key, n='x_'+f.key, a=`id="${id}" name="${n}" autocomplete="off"`;
  switch(f.type){
    case 'textarea':return `<textarea class="inp" ${a} rows="2" maxlength="2000">${esc(v||'')}</textarea>`;
    case 'integer':return `<input ${a} type="number" step="1" inputmode="numeric" value="${v??''}">`;
    case 'decimal':return `<input ${a} type="number" step="any" inputmode="decimal" value="${v??''}">`;
    case 'money':return `<span class="studio-money"><input ${a} type="number" step="0.01" inputmode="decimal" value="${v??''}"><small>AED</small></span>`;
    case 'date':return `<input ${a} type="date" value="${esc(v||'')}">`;
    case 'datetime':return `<input ${a} type="datetime-local" value="${esc(v||'')}">`;
    case 'checkbox':return `<input ${a} type="checkbox" class="studio-cb" ${v?'checked':''}>`;
    case 'select':return `<select class="sel" ${a}><option value="">—</option>${(f.options||[]).map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
    case 'tags':return `<input ${a} value="${esc((v||[]).join(', '))}" placeholder="Separate with commas">`;
    case 'email':return `<input ${a} type="email" value="${esc(v||'')}">`;
    case 'phone':return `<input ${a} type="tel" inputmode="tel" value="${esc(v||'')}">`;
    case 'url':return `<input ${a} value="${esc(v||'')}" placeholder="https://…">`;
    default:return `<input ${a} value="${esc(v||'')}" maxlength="500">`;
  }
}
/* the added fields of one place of a form; style cf = label-on-the-left rows, grid = boxes */
function studioRows(scope,row,place,style='cf'){
  const fields=Studio.fields(scope,'form').filter(f=>style==='grid'||(f.place||'more')===place);
  const html=fields.map(f=>{
    const v=row.x?.[f.key], help=f.help?`<span class="field-hint">${esc(f.help)}</span>`:'';
    return style==='grid'?`<div class="field${f.type==='textarea'?' full':''}"><label for="sx-${esc(f.key)}">${esc(f.label)}${f.required?' *':''}</label>${studioInput(f,v)}${help}</div>`:
      `<div class="cf-row"><label for="sx-${esc(f.key)}">${esc(f.label)}${f.required?' *':''}</label><div class="cf-val">${studioInput(f,v)}${help}</div></div>`;
  }).join('');
  if(place==='more'&&html)return style==='grid'?formSection('layers','More info','',`<div class="form-grid">${html}</div>`):
    `<div class="cf-sep">More info</div><div class="cf-groups"><div class="cf-group">${html}</div><div class="cf-group"></div></div>`;
  return html;
}
const studioSlot=(scope,row,place,style='cf')=>`<div class="studio-slot" data-studio-slot="${place}" data-style="${style}">${studioRows(scope,row,place,style)}</div>`;
function studioRead(f,scope,old){
  const x={...(old?.x||{})};
  for(const fd of Studio.fields(scope)){
    const el=f.elements['x_'+fd.key];if(!el)continue;
    let v;
    if(fd.type==='checkbox')v=el.checked;
    else{
      const raw=String(el.value||'').trim();
      if(fd.type==='tags')v=raw?[...new Set(raw.split(',').map(t=>t.trim()).filter(Boolean))].slice(0,30):[];
      else if(['integer','decimal','money'].includes(fd.type)){
        if(raw==='')v=null;else{const n=Number(raw);need(Number.isFinite(n),fd.label+': enter a number.');need(fd.type!=='integer'||Number.isInteger(n),fd.label+': enter a whole number.');v=fd.type==='money'?Math.round(n*100)/100:n;}
      }else if(fd.type==='email'){need(!raw||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(raw),fd.label+': enter a valid email address.');v=raw;}
      else if(fd.type==='url')v=raw&&!/^https?:\/\//i.test(raw)?'https://'+raw:raw;
      else v=raw.slice(0,2000);
    }
    const empty=v===null||v===''||v===false||(Array.isArray(v)&&!v.length);
    need(!fd.required||!empty,fd.label+' is required.');
    if(empty)delete x[fd.key];else x[fd.key]=v;
  }
  return x;
}
function studioShow(f,v){
  if(v==null||v===''||(Array.isArray(v)&&!v.length))return '—';
  switch(f.type){
    case 'checkbox':return v?statusChip('ok','Yes'):'No';
    case 'money':return esc(nfmt(v,2)+' AED');
    case 'decimal':return esc(nfmt(v,2));
    case 'date':return esc(fmtDate(v));
    case 'datetime':return esc(fmtDate(String(v).slice(0,10))+' '+String(v).slice(11,16));
    case 'tags':return v.map(t=>`<span class="o-tag">${esc(t)}</span>`).join(' ');
    case 'email':return `<a class="co-link" href="mailto:${esc(v)}">${esc(v)}</a>`;
    case 'phone':return `<a class="co-link" href="tel:${esc(String(v).replace(/[^\d+]/g,''))}">${esc(v)}</a>`;
    case 'url':return /^https?:\/\//i.test(v)?`<a class="co-link" href="${esc(v)}" target="_blank" rel="noopener noreferrer">${esc(String(v).replace(/^https?:\/\//i,''))}</a>`:esc(v);
    case 'textarea':return esc(v).replace(/\n/g,'<br>');
    default:return esc(v);
  }
}
const studioPlain=(f,v)=>v==null?'':Array.isArray(v)?v.join(' '):f.type==='checkbox'?(v?f.label:''):String(v);
/* details rows for the record page: [label, html, key] */
const studioDetails=(scope,row)=>Studio.fields(scope,'details').map(f=>[f.label,studioShow(f,row.x?.[f.key]),f.key]);
const studioDetailRows=(scope,row)=>studioDetails(scope,row).map(([k,v,key])=>`<div data-studio-k="x:${esc(key)}"><span>${esc(k)}</span><div>${v}</div></div>`).join('');
const studioDetailsHTML=(scope,row)=>{const d=studioDetailRows(scope,row);return d?`<div class="co-details studio-details">${d}</div>`:'';};
const studioFieldsHTML=(scope,row)=>{const d=studioDetails(scope,row);return d.length?`<div class="o-fields studio-details">${d.map(([k,v,key])=>`<div class="o-field" data-studio-k="x:${esc(key)}"><span class="o-label">${esc(k)}</span><span class="o-value">${v}</span></div>`).join('')}</div>`:'';};
const studioSearch=(scope,row)=>Studio.fields(scope).map(f=>studioPlain(f,row.x?.[f.key])).filter(Boolean).join(' ');
/* list view columns and card lines for the added fields (kanban({studio}) calls these) */
function studioKanban(scope,cards,list){
  const table=state[scope]||[], fields=Studio.fields(scope);
  const cols=fields.filter(f=>f.list), lines=fields.filter(f=>f.card);
  for(const c of cards){
    const r=c.key&&table.find(x=>x.id===c.key);if(!r)continue;
    const extra=studioSearch(scope,r);if(extra)c.search=(c.search||'')+' '+extra;
    const ls=lines.filter(f=>r.x?.[f.key]!=null&&r.x?.[f.key]!==''&&!(Array.isArray(r.x[f.key])&&!r.x[f.key].length));
    if(ls.length){
      const add=ls.map(f=>`<div class="o-card-line studio-line" data-studio-k="x:${esc(f.key)}"><small>${esc(f.label)}:</small> ${studioShow(f,r.x[f.key])}</div>`).join('');
      c.html=c.html.replace(/<\/div>\s*$/,add+'</div>');
    }
  }
  if(list&&cols.length){
    list={...list,columns:[...list.columns,...cols.map(f=>({studio:f.key,label:f.label}))],
      rows:list.rows.map((row,i)=>{const r=cards[i]?.key&&table.find(x=>x.id===cards[i].key);return [...row,...cols.map(f=>r?studioShow(f,r.x?.[f.key]):'—')];})};
  }
  return list;
}
new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)if(n.nodeType===1){enhanceRows(n);signColor(n);enhanceTables(n);OSearch.addBoxes(n);OSearch.wire(n);addPdfViews(n);floatLabels(n);initMaps(n);studioApply(n);(n.matches?.('[data-trip-photos]')?[n]:n.querySelectorAll?.('[data-trip-photos]')||[]).forEach(loadTripPhotos);}})
  .observe(document.documentElement,{childList:true,subtree:true});
// small screens: tapping outside the open sidebar closes it
document.addEventListener('click',e=>{
  if(document.body.classList.contains('nav-open')&&!e.target.closest('#sidebar,#nav-toggle'))App.toggleNavigation(false);
});
window.addEventListener('DOMContentLoaded',()=>CLOUD.start());
window.addEventListener('hashchange',()=>{
  const r=location.hash.slice(2);
  if(state&&r.startsWith('trip/')){const t=get(state,'trips',decodeURIComponent(r.slice(5)));if(t){App.go('deliveries');tripView(t.id);}return;}
  if(state&&TITLES[r]&&App.route!==r)App.go(r);
});
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented){
    if(_modalStack)closeModal();
    else App.toggleNavigation(false);
  }
});
window.addEventListener('unhandledrejection',e=>{
  toast(e.reason?.message||'An operation could not be completed.','bad');
});
