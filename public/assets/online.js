/* Online quotations (Dec 2026), the way Odoo does it, without a signature: the message of a sent quotation holds a link. The customer opens it on any
   phone or computer, without a password (public/quote.html), reads the quotation and clicks Accept or Decline. The server writes the answer
   (webShow and webAnswer in privacy.js): accepted makes the sales order, declined closes the quotation with the reason.
   o.web = what was sent: {at, lines [[name, quantity, unit, price, amount]], sub, vat, total, bare, file (the PDF), seen (first opened)}. */
'use strict';
const Web={
  on:()=>SET.web!==false,
  /* the link of one quotation; empty in the local copy, when it is switched off, or when the server cannot be reached */
  async ask(id){if(CLOUD.demo||!this.on())return '';try{return (await Promise.race([CLOUD.raw('POST',{id},'/quote-link'),new Promise((_,no)=>setTimeout(()=>no(Error('too slow')),7000))])).link||'';}catch(e){console.warn('online link',e.message);return '';}},
  sheet(o){
    const priced=o.lines.some(l=>l.price>0), sub=round2(salesTotal(o)), vat=round2(salesVat(o));
    return {lines:o.lines.map(l=>{const it=item(state,l.sku), more=l.options||l.multi||l.custom?optText(state,l):'';
      return [[it?.code,it?.name||labelOf(state,l.sku)].filter(Boolean).join(' · ').concat(more?' ('+more+')':'').slice(0,400),l.qty,it?.unit||'',priced?l.price||0:null,priced?round2(l.qty*(l.price||0)):null];}),
      ...(priced?{sub,vat,total:round2(sub+vat)}:{}),...(saleBare(o).length?{bare:true}:{})};},
  /* the PDF for the customer's page, kept with the drawings; the page works without it too */
  async file(make){
    const b=await DocLook.blob(make);if(b.size>DRAW_MAX)return '';
    const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(new Blob([b],{type:'application/pdf'}));}), id=await PICS.hash(data);
    await PICS.send({add:[{id,data}]});return id;},
  async copy(id){const link=await this.ask(id);if(!link)return toast(CLOUD.demo?'The customer link works on the website only.':'The link could not be made. Please try again.','warn');
    try{await navigator.clipboard.writeText(link);toast('Link copied. Paste it in WhatsApp or an email.','ok');}
    catch{infoModal('Link for the customer',`<pre class="st-msg">${esc(link)}</pre>`);}},
  state:o=>PRIV.webState(state,o,todayISO()),
  /* what the customer answered online in the last 14 days */
  answered(who=''){const from=Date.now()-14*864e5;return seen(state.sales).flatMap(o=>{const t=(o.talks||[]).filter(t=>t.web).pop();return t&&Date.parse(t.at)>from&&(!who||crmOwnerOf(o)===who)?[{o,t}]:[];}).sort((a,b)=>b.t.at.localeCompare(a.t.at));},
  fresh(){const since=crmStore.get('web-seen','');return this.answered(isSalesman()?meKey():'').filter(x=>x.t.at>since);},
  /* an order the customer accepted: the first AMBS page that is open makes the delivery, and the drafts of what must be bought or made */
  later:null,busy:false,
  run(){
    if(this.busy||this.later||!state||isOps()||!seen(state.sales).some(o=>o.web?.todo&&o.status==='Confirmed'))return;
    this.later=setTimeout(async()=>{this.later=null;if(Sync.inForm()||Sync.drawing)return;
      const list=seen(state.sales).filter(o=>o.web?.todo&&o.status==='Confirmed');this.busy=true;
      for(const {id} of list){const one=make=>commit(s=>{const o=get(s,'sales',id);if(!o?.web?.todo||o.status!=='Confirmed')throw Error('done');delete o.web.todo;if(make)saleStart(s,o);});
        try{await one(true);}catch(e){if(e.message==='done'||e.status===409)continue;console.warn('online order',e.message);try{await one(false);}catch{}}}
      this.busy=false;if(!_modalStack&&!App.editing)crmDraw();},900+Math.random()*2500);}
};
