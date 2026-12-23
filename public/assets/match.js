/* Utrkash stage 7 (Dec 2026): a vendor bill is checked against its purchase before it is confirmed, and an alternative BOM is
   signed off by a second Manager before production can use it. The rules the server checks too are in rules.js. */
'use strict';

/* ---------------- the bill against its purchase ---------------- */
const billTol=()=>Number.isFinite(SET.billTol)?SET.billTol:0;
// per bill line: what was ordered, received and billed before, and the purchase price against the bill price
function billCheck(s,p,b){
  const before=ln=>(p.bills||[]).filter(x=>x.id!==b.id&&x.status!=='Cancelled').flatMap(x=>x.lines).filter(l=>l.ln===ln).reduce((n,l)=>n+l.qty,0);
  const high=new Set(AMBS_RULES.over(s,p,b));
  return (b.lines||[]).map(l=>{const po=p.lines[l.ln]||{}, pct=po.price>0?(l.price-po.price)/po.price*100:0;
    return {l,po,ordered:+po.qty||0,received:+po.received||0,before:before(l.ln),pct,high:high.has(l)};});
}
function billCheckPanel(p,b){
  const rows=billCheck(state,p,b), twin=AMBS_RULES.twin(state,p,b,b.status==='Draft'), high=rows.filter(r=>r.high);
  const word=r=>r.high?statusChip('bad',nfmt(r.pct,1)+'% above'):Math.abs(r.l.price-(+r.po.price||0))>0.005?statusChip('warn',nfmt(r.pct,1)+'%'):statusChip('ok','Same price');
  const head=twin?statusChip('bad','Invoice '+b.ref+' is also on '+(twin.b.no||'a draft bill')+' · '+twin.p.no):
    high.length?statusChip('bad',high.length+(high.length===1?' line is':' lines are')+' priced above the purchase'):statusChip('ok','Matches the purchase');
  return panel('Check against purchase '+p.no,`<p>${head}${b.over?` <span class="sub">Higher price confirmed by ${esc(b.over.by)}: ${esc(b.over.why)}</span>`:''}</p>`+
    table(['Item','Ordered','Received','Billed before','This bill','Purchase price','Bill price','Price'],rows.map(r=>{const u=item(state,r.l.sku)?.unit;
      return [labelOf(state,r.l.sku),qfmt(r.ordered,u),qfmt(r.received,u),qfmt(r.before,u),qfmt(r.l.qty,u),aed(+r.po.price||0),aed(r.l.price)].map(esc).concat(word(r));})));
}
/* before Confirm: a vendor invoice number already confirmed stops it; a higher price needs a Manager and the reason */
function billGate(s,pid,bid){
  const {p,b}=findBill(s,pid,bid), twin=AMBS_RULES.twin(s,p,b), over=AMBS_RULES.over(s,p,b);
  if(twin){toast('Vendor invoice '+b.ref+' is already on '+twin.b.no+' ('+twin.p.no+'). Check the vendor reference.','warn');return null;}
  if(over.length&&!canApprove()){toast('The price of '+over.map(l=>labelOf(s,l.sku)).join(', ')+' is above the purchase. A Manager confirms this bill.','warn');return null;}
  return {over,html:over.length?note('The price of '+over.map(l=>labelOf(s,l.sku)+' ('+aed(l.price)+' against '+aed(p.lines[l.ln].price)+')').join(', ')+' is above the purchase price'+(billTol()?' by more than '+nfmt(billTol(),1)+'%':'')+'.','warn')+
    `<div class="form-grid">${input('Why is the price higher?','why','',{full:true,required:true,extra:'maxlength="200" placeholder="e.g. Steel price went up, agreed by email on 20 Dec"'})}</div>`:''};
}

/* ---------------- alternative BOMs: signed off by a second Manager ---------------- */
// a saved alternative keeps its sign-off only when what it makes and uses did not change
function altSave(old,r){
  if(!r.alt)return r;
  if(old?.approved&&AMBS_RULES.altBody(old)===AMBS_RULES.altBody(r))return {...r,approved:true,...(old.signed?{signed:old.signed}:{}),...(old.editKey?{editKey:old.editKey,editBy:old.editBy}:{})};
  const {signed,...rest}=r;return {...rest,approved:false,editKey:meKey(),editBy:whoami()};
}
function altSignBtn(r){
  if(!r.alt||r.approved||!canApprove())return '';
  if(r.editKey===meKey())return '<span class="sub">Another Manager signs it off.</span>';
  return button('Sign off',`altSign(${escapeArg(r.id)})`,'btn-sm btn-primary','check');
}
function altSign(id){
  const r=get(state,'recipes',id);if(!r)return;
  approval('Sign off '+bomName(r),'Production orders and reordering rules can use this alternative BOM from now on.'+(r.editBy?' It was made by '+r.editBy+'.':''),s=>{
    const x=get(s,'recipes',id);need(x&&x.alt&&!x.approved,'This BOM changed. Open it again.');need(canApprove(),'Only a Manager signs off an alternative BOM.');
    need(x.editKey!==meKey(),'Another Manager signs it off, not the person who made it.');
    x.approved=true;x.signed={by:whoami(),key:meKey(),at:now()};
  },'Sign off');
}
