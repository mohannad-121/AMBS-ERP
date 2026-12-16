/* Document layout, the Send window and the invoice page, the way Odoo does them (Dec 2026).
   Send: the first time an administrator sends a document he chooses how the PDFs look (state.settings.doc), then the message opens with
   the recipient, the subject, the text and the PDF ready. There is no mail server: Email opens Gmail, Outlook or the email program with
   everything written, WhatsApp opens the chat, and the PDF is saved on the device to attach.
   Invoice: "Create invoice" asks for a regular invoice or a down payment and makes a draft; the draft is a page, Confirm posts it. */
'use strict';
/* ================= How the PDFs look ================= */
const DOC_LAYOUTS=['AMBS','Light','Bubble','Wave','Folder','Center','Dual','Lines','Compact'], DOC_TABLES=['AMBS','Light','Boxed','Bold','Striped','Bubble','Column','Compact'];
const DOC_FONTS=[['helvetica','Helvetica (like Arial)'],['times','Times'],['courier','Courier']];
const hexRgb=(h,d)=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');return m?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)):d;};
const tintRgb=(c,t)=>c.map(v=>Math.round(v+(255-v)*t));
const DocLook={
  trial:null,logoTrial:undefined,hook:null,
  get(){const d=this.trial||SET.doc||{};return {layout:DOC_LAYOUTS.includes(d.layout)?d.layout:'AMBS',table:DOC_TABLES.includes(d.table)?d.table:'AMBS',font:DOC_FONTS.some(f=>f[0]===d.font)?d.font:'helvetica',
    c1:hexRgb(d.c1,[204,6,5]),c2:hexRgb(d.c2,[255,173,0]),tagline:d.tagline||'',footer:d.footer||'',address:this.trial?.address??SET.address};},
  logo(){return this.logoTrial!==undefined?this.logoTrial:SET.logo;},
  /* the PDF as a file, instead of saving it */
  async blob(make){return new Promise((ok,no)=>{this.hook=ok;Promise.resolve(make()).then(()=>{if(this.hook){this.hook=null;no(Error('The PDF could not be made.'));}},e=>{this.hook=null;no(e);});});},
  /* top of every page: 0 to 60 pt */
  head(doc,title,pic){
    const s=this.get(), W=doc.internal.pageSize.getWidth(), {c1,c2}=s, sub=[s.address,SET.phone,SET.email].filter(Boolean).join('   ·   '), name=SET.company||'', L=s.layout;
    const logo=(x,y,h)=>{if(!pic)return 0;const r=pic.w/pic.h, w=Math.min(h*r,110), hh=w/r;try{doc.addImage(pic.data,'JPEG',x,y+(h-hh)/2,w,hh);}catch{}return w;};
    const bold=(z,c)=>{doc.setFont('helvetica','bold');doc.setFontSize(z);doc.setTextColor(...c);}, thin=(z,c)=>{doc.setFont('helvetica','normal');doc.setFontSize(z);doc.setTextColor(...c);}, fill=c=>doc.setFillColor(...c);
    const white=[255,255,255], ink=[35,38,45], grey=[110,115,125], up=String(title||'').toUpperCase();
    const left=(x,y,a,b)=>{bold(14,a);doc.text(name,x,y);thin(8,b);doc.text(doc.splitTextToSize(sub,W-x-150).slice(0,1),x,y+13);if(s.tagline){thin(7.5,b);doc.text(s.tagline,x,y+23);}};
    const right=(y,c)=>{bold(10.5,c);doc.text(up,W-40,y,{align:'right'});};
    if(L==='AMBS'||L==='Dual'){fill(c1);doc.rect(0,0,W,56,'F');fill(c2);if(L==='AMBS')doc.rect(0,56,W,3.5,'F');else{doc.triangle(W*.66,56,W*.74,0,W,0,'F');doc.triangle(W*.66,56,W,0,W,56,'F');}
      const x=40+(logo(40,11,34)||-10)+10;left(x,s.tagline?22:26,white,white);right(30,L==='Dual'?c1:tintRgb(c2,.5));}
    else if(L==='Wave'){fill(c1);doc.lines([[W,0],[0,34],[-W/3,26,-2*W/3,-22,-W,10]],0,0,[1,1],'F',true);const x=40+(logo(40,6,30)||-10)+10;bold(14,white);doc.text(name,x,22);thin(7.5,white);doc.text(sub,x,33);if(s.tagline){thin(7.5,grey);doc.text(s.tagline,W-40,56,{align:'right'});}bold(10.5,white);doc.text(up,W-40,22,{align:'right'});}
    else if(L==='Center'){const h=pic?24:0, w=pic?Math.min(h*pic.w/pic.h,110):0;logo((W-w)/2,6,h);bold(12.5,c1);doc.text(name,W/2,pic?41:26,{align:'center'});thin(7.5,grey);doc.text([s.tagline,sub].filter(Boolean).join('   ·   '),W/2,pic?52:40,{align:'center'});doc.setDrawColor(...c2);doc.setLineWidth(1.2);doc.line(W/2-60,59,W/2+60,59);}
    else if(L==='Compact'){const x=40+(logo(40,14,22)||-8)+8;bold(11,c1);doc.text(name,x,28);thin(7.5,grey);doc.text([s.tagline,sub].filter(Boolean).join('   ·   '),W-40,28,{align:'right'});doc.setDrawColor(...c1);doc.setLineWidth(1);doc.line(40,44,W-40,44);}
    else{
      if(L==='Bubble'){fill(tintRgb(c1,.82));doc.circle(W-28,-4,58,'F');fill(tintRgb(c2,.72));doc.circle(W-112,-14,36,'F');}
      if(L==='Lines'){fill(c1);doc.rect(0,0,W,6,'F');fill(c2);doc.rect(0,6,W,2,'F');doc.setDrawColor(...c1);doc.setLineWidth(1.4);doc.line(40,59,W-40,59);}
      if(L==='Light'){doc.setDrawColor(215,218,223);doc.setLineWidth(.8);doc.line(40,59,W-40,59);}
      if(L==='Folder'){bold(10.5,white);const w=doc.getTextWidth(up)+28;fill(c1);doc.roundedRect(W-40-w,30,w,34,6,6,'F');doc.rect(40,57,W-80,2.4,'F');doc.text(up,W-40-w/2,48,{align:'center'});}
      const x=40+(logo(40,13,34)||-10)+10;left(x,s.tagline?24:29,c1,grey);if(L!=='Folder')right(L==='Bubble'?30:29,L==='Bubble'?c1:ink);}
    // footer
    const H=doc.internal.pageSize.getHeight();doc.setDrawColor(225);doc.setLineWidth(.6);doc.line(40,H-32,W-40,H-32);thin(7.5,[130,130,130]);
    doc.text(name+(SET.trn?('   ·   TRN '+SET.trn):''),40,H-19);
    const mid=s.footer||'Generated '+new Date().toLocaleString('en-GB');doc.text(doc.splitTextToSize(mid,W-380).slice(0,2),W/2+10,s.footer.length>60?H-22:H-19,{align:'center'});
    doc.text('Page '+doc.internal.getCurrentPageInfo().pageNumber+' of {total_pages}',W-100,H-19);   // the total is filled in when the file is saved
  },
  /* the lines table of the documents for customers and vendors */
  cell(doc,c,y,h,{heading,alternate,first,width,left,index}){
    const s=this.get(), {c1}=s, T=s.table, light=tintRgb(c1,.9), bg=heading?(['Bold','Bubble','Column','Compact'].includes(T)?c1:T==='Boxed'?light:null):
      c.style.strong?tintRgb(c1,.86):T==='Striped'&&alternate?light:T==='Column'&&index%2?light:T==='Bubble'&&alternate?[247,248,250]:null;
    if(bg){doc.setFillColor(...bg);if(T==='Bubble'&&heading){if(first)doc.roundedRect(left,y,width,h,7,7,'F');}else doc.rect(c.x,y,c.area,h,'F');}
    doc.setLineWidth(.5);
    if(T==='Boxed'){doc.setDrawColor(...tintRgb(c1,.55));doc.rect(c.x,y,c.area,h);}
    else if(heading&&['Light','Striped'].includes(T)){doc.setDrawColor(...c1);doc.setLineWidth(1.1);doc.line(c.x,y+h,c.x+c.area,y+h);}
    else if(T!=='Bubble'&&T!=='Striped'){doc.setDrawColor(226,229,234);doc.line(c.x,y+h,c.x+c.area,y+h);}
    const dark=heading&&['Bold','Bubble','Column','Compact'].includes(T);doc.setTextColor(...(dark?[255,255,255]:heading||c.style.strong?tintRgb(c1,0):[30,30,30]));
  },
  /* ---- the window that sets it ---- */
  ask(make,then){
    const d={...(SET.doc||{layout:'Light',table:'Light'})}, s=SET, hexOf=(v,x)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:x, big=matchMedia('(min-width:900px)').matches;
    const pills=(n,list,v)=>`<div class="dl-pills" role="radiogroup" aria-label="${n}">${list.map(x=>`<label><input type="radio" name="${n}" value="${x}"${x===v?' checked':''}><span>${x}</span></label>`).join('')}</div>`, row=(l,h)=>`<div class="dl-row"><span>${l}</span><div>${h}</div></div>`, box=(n,v,ph)=>`<input class="inp" name="${n}" aria-label="${ph}" value="${esc(v||'')}" maxlength="160" placeholder="${esc(ph)}">`;
    const form=formModal('Configure your document layout',`<div class="dl"><div>${row('Layout',pills('layout',DOC_LAYOUTS,d.layout||'AMBS'))}${row('Tables',pills('table',DOC_TABLES,d.table||'AMBS'))}
      ${row('Text',`<select class="sel" name="font" aria-label="Text">${DOC_FONTS.map(([v,t])=>`<option value="${v}"${v===d.font?' selected':''}>${t}</option>`).join('')}</select>`)}
      ${row('Logo',`<label class="dl-logo">${validImage(s.logo)?`<img src="${s.logo}" alt="Logo">`:'<b>Your logo</b>'}<input type="file" name="photo" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="Logo"></label>`)}
      ${row('Colors',`<input type="color" name="c1" aria-label="First colour" value="${hexOf(d.c1,'#cc0605')}"> <input type="color" name="c2" aria-label="Second colour" value="${hexOf(d.c2,'#ffad00')}">`)}
      ${row('Address',box('address',s.address,'Address'))}${row('Tagline',box('tagline',d.tagline,'e.g. Scaffolding and safety nets'))}${row('Footer',box('footer',d.footer,'e.g. phone, email or bank details'))}</div>
      ${big?'<div class="dl-fit"><iframe class="dl-view" title="Preview" tabindex="-1"></iframe></div>':''}</div>`,async f=>{
        const doc=read(f), logo=await imageValue(f,SET.logo), address=valOf(f,'address');
        await commit(x=>{x.settings={...x.settings,doc,address,...(logo!==SET.logo?{logo}:{})};});
        setTimeout(()=>then?.());return 'Layout saved for all documents.';
      },{page:false,quiet:true,size:'xl dl-modal',text:'Continue',cancel:'Discard'});
    const read=f=>{const o={layout:valOf2(f,'layout'),table:valOf2(f,'table'),font:valOf(f,'font'),c1:valOf(f,'c1'),c2:valOf(f,'c2'),tagline:valOf(f,'tagline'),footer:valOf(f,'footer')};for(const k of ['tagline','footer'])if(!o[k])delete o[k];return o;};
    const valOf2=(f,n)=>f.querySelector(`[name=${n}]:checked`)?.value||'AMBS';
    const back=form.closest('.modal-back'), view=$('.dl-view',back);let t=0,url='';
    const draw=async()=>{if(!view||!make)return;try{this.trial={...read(form),address:valOf(form,'address')};const file=await this.blob(make);if(!view.isConnected)return;const u=URL.createObjectURL(file);view.src=u+'#toolbar=0&navpanes=0&zoom='+Math.floor((view.clientWidth-14)/7.94);if(url)URL.revokeObjectURL(url);url=u;}catch(e){console.warn(e);}finally{this.trial=null;}};
    form.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(draw,220);});
    form.elements.photo.addEventListener('change',async()=>{try{const v=await imageValue(form,SET.logo);this.logoTrial=v;$('.dl-logo',form).querySelector('img,b').outerHTML=`<img src="${v}" alt="Logo">`;draw();}catch(e){toast(e.message,'bad');}});
    $('.modal-foot .btn-ghost',back).onclick=()=>{crmStore.set('doclook','1');closeModal(back);then?.();};
    new MutationObserver((_,o)=>{if(!back.isConnected){o.disconnect();this.logoTrial=undefined;clearTimeout(t);if(url)setTimeout(()=>URL.revokeObjectURL(url),500);}}).observe(document.body,{childList:true});
    draw();
  },
  /* asked once, before the first document goes out; only an administrator can set it */
  first(){return !SET.doc&&crmBoss()&&!isSalesman()&&!crmStore.get('doclook','')&&!App.guideOn;}
};
/* Settings: shown on the newest quotation, or on an empty page */
function docLookEdit(){const o=state.sales.filter(x=>x.lines.length).sort(dateSort)[0];DocLook.ask(o?()=>salesOrderPDF(o.id):null,()=>App.render());}

/* ================= Send ================= */
const isMail=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v||'');
/* what was typed is an email address or a phone number */
function sendTyped(w){w=String(w||'').trim();return isMail(w)?{name:w,email:w.toLowerCase(),phone:''}:/^\+?[\d\s()-]{8,20}$/.test(w)&&waNumber(w).length>=8?{name:w,email:'',phone:w}:null;}
/* everybody a document can go to: the customer (or vendor) and his people first, then the others */
function sendPeople(party){
  const [t,id]=party||[], out=[], put=(r,t2)=>{const list=companyContacts(r), p=t2==='customers'?crmPerson(r):{phone:r.phone||'',email:r.email||''};out.push({name:r.name,email:p.email,phone:p.phone||p.mobile||'',id:r.id});for(const c of list)if(c.name&&(c.email||c.phone||c.mobile))out.push({name:r.name+', '+c.name,email:c.email||'',phone:c.phone||'',mobile:c.mobile||''});};
  const r=t&&get(state,t,id);if(r)put(r,t);for(const x of t==='customers'?coRows():seen(state[t]||[]).filter(y=>y.active!==false))if(x.id!==id)put(x,t);return out;
}
function sendInfo(kind,a,b){
  if(kind==='sales'){const o=get(state,'sales',a), c=get(state,'customers',o?.customerId);if(!o)return null;
    const draft=o.status==='Draft', r=reqOf(o), ref=draft?r?.ref:o.reference, w=draft?'Quotation':'Order', sum=salesTotal(o)?round2(salesTotal(o)+salesVat(o)):0;
    return {ref:o.no,party:['customers',o.customerId],c,who:personOf(c,o.contact),word:w,file:docFile(w,o.no),pdf:()=>salesOrderPDF(a),
      text:'Your '+(draft?'quotation ':'order ')+o.no+(ref?' (with reference: '+ref+')':'')+(sum?' amounting in '+fmt2(sum)+' AED':'')+(draft?' is ready for review.':' has been confirmed.\nThank you for your trust!')};}
  if(kind==='purchases'){const p=get(state,'purchases',a), c=get(state,'suppliers',p?.supplierId);
    return p&&{ref:p.no,party:['suppliers',p.supplierId],c,word:'Purchase Order',file:docFile('Purchase Order',p.no),pdf:()=>recordPDF('purchases',a),text:'Here is our purchase order '+p.no+'. Please confirm that you received it.'};}
  if(kind==='invoice'){const o=get(state,'sales',a), inv=o?.invoices?.find(i=>i.id===b), c=get(state,'customers',o?.customerId);
    return inv&&{ref:inv.no,party:['customers',o.customerId],c,who:contactFor(c,'invoice'),word:'Invoice',file:docFile('Invoice',inv.no),pdf:()=>invoicePDF(a,b),
      text:'Here is your invoice '+inv.no+' (with reference: '+(o.reference||o.no)+') amounting in '+aed(invTotal(inv))+' AED.'+(invDue(inv)<=0.005?' This invoice is already paid.':inv.due?' Please pay it before '+fmtDate(inv.due)+'.':'')};}
  if(kind==='statement'){const c=get(state,a,b), [from,to]=STMT_RANGE;
    return c&&{ref:'Statement '+(c.short||c.name),party:[a,b],c,who:a==='customers'?contactFor(c,'invoice'):null,word:'Statement of Account',file:docFile('Statement',c.short||c.name),pdf:()=>statementPDF(a,b,from,to),text:'Here is your statement of account '+(from?'from '+fmtDate(from)+' ':'')+'up to '+fmtDate(to)+'.'};}
}
const docFile=(w,no)=>w+' - '+String(no||'').replace(/[\\/:*?"<>|]+/g,'_')+'.pdf';
function sendDoc(kind,a,b){
  const x=sendInfo(kind,a,b), sale=kind==='sales'&&get(state,'sales',a);if(!x)return toast('This document no longer exists.','warn');
  if(sale&&qStage(sale)==='Request')return toast('Type the prices first, then send it.','warn');
  if(sale&&sale.status==='Draft'){const ls=sale.lines;if(!ls.length)return toast('Add a product before you send the quotation.','warn');
    if(!(ls.every(l=>l.price>0)||ls.every(l=>!l.price)))return toast('Some lines have a price and some do not. Price every line, or tick “Materials only” under Other Info.','warn');}
  if(['sales','invoice'].includes(kind)&&DocLook.first())return DocLook.ask(x.pdf,()=>sendDoc(kind,a,b));
  const people=sendPeople(x.party), me=people[0], first=x.who&&(x.who.email||x.who.phone||x.who.mobile)?{name:x.c.name+', '+x.who.name,email:x.who.email||'',phone:x.who.phone||'',mobile:x.who.mobile||''}:me&&(me.email||me.phone)?me:people.filter(p=>!p.id).find(p=>p.name.startsWith(x.c?.name+', '))||me, to=first?[{...first}]:[];
  const text='Hello,\n\n'+x.text+'\n\nDo not hesitate to contact us if you have any questions.\n\n--\n'+whoami()+'\n'+SET.company, via=crmStore.get('via','Gmail');
  const form=formModal('Send',`<div class="sdw">
      <div class="sdw-r"><span>To</span><div class="sdw-to cb" data-cb="to" data-what="customer"><span data-chips></span><input class="inp" name="to" aria-label="To" autocomplete="off" placeholder="Name, email or phone"></div></div>
      <div class="sdw-r"><span>Cc</span><input class="inp" name="cc" aria-label="Cc" type="text" inputmode="email" autocomplete="off" maxlength="300"></div>
      <div class="sdw-r"><span>Subject</span><input class="inp" name="subject" aria-label="Subject" maxlength="200" value="${esc(SET.company+' '+x.word+' '+x.ref)}"></div>
      <textarea class="inp sdw-msg" name="msg" rows="10" aria-label="Message" maxlength="4000">${esc(text)}</textarea>
      <div class="sdw-att"><span class="od-att" data-att><button type="button" data-see title="Open the PDF">${ic('pdf')}<span>${esc(x.file)}</span></button><button type="button" class="od-x" data-drop aria-label="Remove the PDF" title="Remove">${ic('trash')}</button></span></div>
      <p class="sdw-how">Email opens in <select name="via" aria-label="Email program">${['Gmail','Outlook','Email app'].map(v=>`<option${v===via?' selected':''}>${v}</option>`).join('')}</select> with everything written. The PDF is saved on this device: attach it there and press send.</p></div>`,async f=>{
    const wa=f._wa;f._wa=false;take();const cc=valOf(f,'cc').split(/[,;\s]+/).filter(Boolean), subject=valOf(f,'subject'), msg=f.elements.msg.value.trim(), bad=(e,m)=>{const x=Error(m);x.at=e;throw x;};
    if(!to.length){toast('Missing required fields','bad');bad(f.elements.to,'Choose who gets it.');}
    let names;
    if(wa){const p=to.find(waBest);if(!p)bad(f.elements.to,to[0].name+' has no phone number yet. Type the number here.');names=waBest(p);
      window.open('https://wa.me/'+waNumber(waBest(p))+'?text='+encodeURIComponent(msg),'_blank','noopener');}
    else{const no=to.find(p=>!isMail(p.email));if(no)bad(f.elements.to,no.name+' has no email yet. Type the email here.');const c2=cc.find(v=>!isMail(v));if(c2)bad(f.elements.cc,c2+' is not an email address.');names=to.map(p=>p.email).join(', ');
      const v=f.elements.via.value;crmStore.set('via',v);const url=crmMailUrl(v,{to:to.map(p=>p.email).join(','),cc:cc.join(','),subject,body:msg});url.startsWith('mailto:')?location.href=url:window.open(url,'_blank','noopener');}
    const ch=wa?'whatsapp':'email';PdfMode.dl();if(pdf)try{await x.pdf();}catch(e){console.warn(e);}
    await commit(s=>{s.sendLog=s.sendLog||[];s.sendLog.push({id:key(),doc:kind,ref:x.ref,partyType:x.party[0],partyId:x.party[1],channel:ch,to:names.slice(0,120),at:now(),by:whoami()});
      if(s.sendLog.length>3000)s.sendLog=s.sendLog.slice(-3000);
      const o=kind==='sales'&&get(s,'sales',a);if(!o||o.status!=='Draft')return;
      const note={channel:ch,to:names.slice(0,120),...(cc.length&&!wa?{cc:cc.join(', ').slice(0,200)}:{}),subject:wa?'':subject,text:msg.slice(0,1500),...(pdf?{file:x.file}:{})};
      const again=qStage(o)==='Sent', rev=again?qRev(o)-1:qRev(o);   // sent again without a change: the same revision
      o.talks=[...(o.talks||[]).slice(-250),{kind:'sent',rev,...note,total:round2(salesTotal(o)),
        lines:o.lines.map(l=>({sku:l.sku,qty:l.qty,price:l.price||0,...(l.options?{options:l.options}:{}),...(l.multi?{multi:l.multi}:{})})),...(again?{again:true}:{}),at:now(),by:whoami()}];
      o.stage='Sent';});
    return sale&&sale.status==='Draft'?'Quotation sent.':x.word+' sent.';
  },{text:'Send',page:false,cancel:'Discard',size:'lg sdw-modal'});
  let pdf=true;const back=form.closest('.modal-back'), cb=$('[data-cb]',form), inp=form.elements.to, chips=$('[data-chips]',form);
  const draw=()=>{chips.innerHTML=to.map((p,i)=>`<span class="sdw-chip${p.email?'':' is-bare'}" title="${esc([p.email||'no email yet',p.phone,p.mobile&&'WhatsApp '+p.mobile].filter(Boolean).join(' · '))}"><i class="pk-av">${esc(initials(p.name))}</i>${esc(p.name)}${p.name===p.email?'':`<small>${esc(p.email||p.phone||p.mobile||'no email yet')}</small>`}<button type="button" data-i="${i}" aria-label="Remove ${esc(p.name)}">×</button></span>`).join('');inp.placeholder=to.length?'':'Name, email or phone';};
  cb._party=x.party;
  /* a typed email or phone completes the person who has none */
  cb._add=p=>{const t=sendTyped(p.name), bare=t&&to.find(q=>t.email?!q.email:!waBest(q));if(bare)Object.assign(bare,t.email?{email:t.email}:{phone:t.phone});else if(!to.some(q=>q.name===p.name&&q.email===p.email))to.push({...p});inp.value='';clearFieldErrors(form);Combo.close();draw();inp.focus();Combo.close();};
  const take=()=>{const t=sendTyped(inp.value);if(t){cb._add(t);inp.blur();}};
  inp.addEventListener('keydown',e=>{if([',',';','Enter'].includes(e.key)&&sendTyped(inp.value)){e.preventDefault();e.stopPropagation();take();}if(e.key==='Backspace'&&!inp.value&&to.length){to.pop();draw();}});
  chips.onclick=e=>{const b=e.target.closest('button');if(b){to.splice(+b.dataset.i,1);draw();}};
  $('[data-see]',form).onclick=()=>{PdfMode.view();x.pdf();};$('[data-drop]',form).onclick=e=>{pdf=false;e.target.closest('[data-att]').remove();};
  const send=$('[type=submit]',form), w=document.createElement('button');send.innerHTML=ic('send')+'Send';w.type='button';w.className='btn sdw-wa';w.innerHTML=(APP_ART.whatsapp||'')+'WhatsApp';w.title='Send by WhatsApp';w.onclick=()=>{form._wa=true;form.requestSubmit();};send.after(w);send.addEventListener('click',()=>{form._wa=false;});
  draw();return form;
}

/* ================= Invoices ================= */
/* what prints on an invoice. A down payment is one line; the final invoice shows the full quantities minus what was paid before.
   Inside, both bill a share of every order line (inv.lines), so the books and "to invoice" always add up. */
function invPrint(o,inv){
  const name=l=>{const sl=o.lines[invLineIx(o,l)]||{};return {code:item(state,l.sku)?.code||'',name:item(state,l.sku)?.name||labelOf(state,l.sku),more:sl.options||sl.multi?optText(state,sl):''};};
  if(inv.down)return [{code:'',name:'Down payment'+(inv.down.kind==='pct'?' of '+nfmt(inv.down.value,2)+'%':'')+' · '+o.no,more:'',qty:1,unit:'',price:invSub(inv),amount:invSub(inv)}];
  const before=(inv.deduct||[]).map(id=>(o.invoices||[]).find(i=>i.id===id)).filter(Boolean), part=ln=>before.reduce((n,i)=>n+invLines(o,i,ln),0);
  const rows=inv.lines.map((l,i)=>{const q=before.length?roundMeasured(l.qty+part(invLineIx(o,l))):l.qty;return {i,...name(l),qty:q,unit:item(state,l.sku)?.unit||'',price:l.price,amount:round2(q*l.price)};});
  if(before.length){let left=round2(rows.reduce((n,r)=>n+r.amount,0)-invSub(inv));before.forEach((d,i)=>{const v=i===before.length-1?left:Math.min(left,invSub(d));left=round2(left-v);rows.push({code:'',name:'Down payment · '+invName(d),more:'',qty:-1,unit:'',price:v,amount:-v});});}
  return rows;
}
function invoiceCreate(salesId){
  const o=get(state,'sales',salesId);if(!o)return;const left=toInvoice(o), sub=round2(left.reduce((n,l)=>n+l.qty*l.price,0));
  if(!left.length)return toast('Everything on this order is already invoiced.','warn');
  const before=(o.invoices||[]).filter(i=>i.status!=='Cancelled'), priced=sub>0, pre=priced&&!before.length&&o.prepay>0, opt=(v,t,on)=>`<label class="iv-opt"><input type="radio" name="kind" value="${v}"${on?' checked':''}${v!=='all'&&!priced?' disabled':''}><span>${t}</span></label>`;
  const form=formModal('Create invoice(s)',`<div class="iv-new"><div class="dl-row"><span>Create Invoice</span><div>${opt('all','Regular invoice',!pre)}${opt('pct','Down payment (percentage)',pre)}${opt('fix','Down payment (fixed amount)')}</div></div>
    <div class="dl-row" data-v="pct" hidden><span>Down Payment</span><div><input class="inp" name="pct" aria-label="Down payment" type="number" min="0" max="100" step="any" value="${esc(o.prepay||'')}"> %<small data-say></small></div></div>
    <div class="dl-row" data-v="fix" hidden><span>Down Payment</span><div><input class="inp" name="fix" aria-label="Down payment" type="number" min="0" step="0.01"> AED<small>VAT included</small></div></div>
    ${before.length?`<p class="od-new">Already invoiced: ${esc(aed(round2(before.reduce((n,i)=>n+invTotal(i),0))))} AED</p>`:''}</div>`,async f=>{
    const kind=f.querySelector('[name=kind]:checked').value;let id, v=0;
    if(kind!=='all'){v=qty(valOf(f,kind)||0,'Down payment');if(kind==='pct')need(v<=100,'A down payment cannot be more than 100%.');}
    await commit(s=>{
      const r=get(s,'sales',salesId);need(r&&['Confirmed','Partially delivered','Delivered'].includes(r.status),'Confirm the order before invoicing it.');
      const rest=toInvoice(r);need(rest.length,'Everything on this order is already invoiced.');
      const made={id:key(),no:'',status:'Draft',date:todayISO(),due:'',vat:VAT_DEFAULT,lines:rest,payments:[],at:now(),by:whoami()}, days=/^(\d+) days?$/.exec(r.terms||'');
      if(days)made.due=crmPlus(+days[1]);
      if(kind!=='all'){
        const value=rest.reduce((n,l)=>n+l.qty*l.price,0), want=kind==='pct'?salesTotal(r)*v/100:v/(1+VAT_DEFAULT/100), share=want/value;
        need(share<=1+1e-9,'This is more than what is left to invoice ('+aed(round2(value*(1+VAT_DEFAULT/100)))+' AED with VAT).');
        made.down={kind,value:v};made.lines=rest.filter(l=>l.price>0).map(l=>({...l,qty:l.qty*Math.min(1,share)}));
      }else{const d=(r.invoices||[]).filter(i=>i.down&&i.status!=='Cancelled').map(i=>i.id);if(d.length)made.deduct=d;}
      r.invoices=[...(r.invoices||[]),made];id=made.id;});
    setTimeout(()=>invoiceView(salesId,id));return 'Draft invoice created.';
  },{text:'Create Draft',page:false,cancel:'Discard',size:'iv-modal'});
  const set=()=>{const k=form.querySelector('[name=kind]:checked').value;form.querySelectorAll('[data-v]').forEach(r=>{r.hidden=r.dataset.v!==k;});const p=Number(form.elements.pct.value)||0;$('[data-say]',form).textContent=p?aed(round2(salesTotal(o)*p/100*(1+VAT_DEFAULT/100)))+' AED with VAT':'';};
  form.addEventListener('input',set);form.addEventListener('change',e=>{if(e.target.name==='kind')form.querySelector(`[data-v="${e.target.value}"] input`)?.focus();set();});set();
  return form;
}
const InvPage={
  /* a box of the draft was changed: saved at once */
  async field(salesId,invId,el){
    const n=el.name, v=el.value.trim();
    try{
      clearFieldErrors(el.form);
      await commit(s=>{const {o,inv}=findInvoice(s,salesId,invId);need(inv.status==='Draft','This invoice is no longer a draft.');
        if(n==='date'){need(isoDate(v),'Enter the invoice date.');inv.date=v;if(inv.due&&inv.due<v)inv.due=v;}
        else if(n==='due'){need(!v||isoDate(v)&&v>=inv.date,'The due date cannot be before the invoice date.');inv.due=v;}
        else if(n==='vat'){const x=qty(v||0,'VAT %',true);need(x<=100,'VAT cannot be more than 100%.');inv.vat=x;}
        else{const i=+n.slice(1), l=inv.lines[i];need(l,'This line no longer exists.');
          if(n[0]==='p')l.price=round2(qty(v||0,'Unit price',true));
          else{const x=componentQty(v||0,item(s,l.sku).unit,'Quantity',true), ln=invLineIx(o,l), max=roundMeasured(o.lines[ln].qty-invoicedQty(o,ln)+l.qty);need(x<=max+EPS,'Only '+qfmt(max)+' is left to invoice.');
            if(x>EPS)l.qty=x;else{need(inv.lines.length>1,'An invoice needs at least one line.');inv.lines.splice(i,1);}}}});
      crmDraw();
    }catch(e){if(el.isConnected)showFieldError(el,e.message);else toast(e.message,'bad');}
  },
  async delivered(salesId,invId){try{await commit(s=>{const {o,inv}=findInvoice(s,salesId,invId);need(inv.status==='Draft','This invoice is no longer a draft.');
      const lines=o.lines.map((l,ln)=>({sku:l.sku,ln,price:inv.lines.find(x=>invLineIx(o,x)===ln)?.price??l.price??0,qty:roundMeasured(Math.max(0,l.delivered-(invoicedQty(o,ln)-invLines(o,inv,ln))))})).filter(l=>l.qty>EPS);
      need(lines.length,'Nothing was delivered that is not invoiced yet.');inv.lines=lines;});crmDraw();toast('The invoice has what was delivered.','ok');}catch(e){toast(e.message,'warn');}},
  story(o,inv){
    const out=[{at:inv.at,by:inv.by,kind:'log',text:(inv.down?'Down payment':'Invoice')+' created from '+o.no}], push=(at,by,text,kind='log')=>{if(at)out.push({at:String(at),by:by||'',text,kind});};
    push(inv.postedAt,inv.postedBy,'Invoice validated: Draft → Posted (Status)');push(inv.cancelledAt,inv.cancelledBy,'Posted → Cancelled (Status)');
    for(const p of inv.payments||[]){push(p.at,p.by,'Payment of '+aed(p.amount)+' AED · '+p.method+(p.ref?' '+p.ref:''));push(p.reconciledAt,p.reconciledBy,'In Payment → Paid (Payment Status)');}
    for(const m of state.sendLog||[])if(inv.no&&m.ref===inv.no)push(m.at,m.by,'Sent by '+(m.channel==='whatsapp'?'WhatsApp':'email')+' to '+m.to,'mail');
    return out;}
};
async function invoicePost(salesId,invId){
  let no;try{await commit(s=>{const {inv}=findInvoice(s,salesId,invId);need(inv.status==='Draft','This invoice is no longer a draft.');need(inv.lines.length&&invTotal(inv)>0,'Type a unit price first.');
    no=inv.no=nextInvoiceNo(s,inv.date);inv.status='Posted';inv.postedAt=now();inv.postedBy=whoami();});}catch(e){return toast(e.message,'bad');}
  invoiceView(salesId,invId);toast('Invoice '+no+' confirmed.','ok');
}
function invoiceView(salesId,invId){
  const o=get(state,'sales',salesId), inv=o?.invoices?.find(i=>i.id===invId);
  if(!inv){if(App.recordRendering)throw Error('gone');return toast('This invoice no longer exists.','warn');}
  if(!App.recordRendering){document.querySelectorAll('.modal-back').forEach(b=>closeModal(b));Mobile.closeMore();_odTab='';App.editing=false;App.show(App.route==='invoices'?'invoices':'sales','invoiceView',salesId,invId);App.render();scrollTo(0,0);return;}
  const a=escapeArg(salesId)+','+escapeArg(invId), st=invState(inv), draft=inv.status==='Draft', own=isOwner(), edit=draft&&!own&&!isSalesman(), free=edit&&!inv.down&&!inv.deduct, c=get(state,'customers',o.customerId), posted=inv.status==='Posted', due=invDue(inv);
  const ok=(t,act)=>okBtn(t,act).replace('btn-sm',''), pv=ok('Preview',`PdfMode.view();invoicePDF(${a})`);
  const acts=own||isSalesman()?[pv]:draft?[button('Confirm',`invoicePost(${a})`,'btn-primary'),pv,button('Cancel',`invoiceCancel(${a})`).replace('<button ','<button data-keep ')]:
    posted?[due>0.005?button('Register payment',`invoicePay(${a})`,'btn-primary'):'',invPending(inv)?button('Reconcile',`invoiceReconcile(${a})`,due>0.005?'':'btn-primary'):'',button('Send',`sendDoc('invoice',${a})`),ok('Download',`PdfMode.dl();invoicePDF(${a})`),pv,(inv.payments||[]).length?'':button('Cancel invoice',`invoiceCancel(${a})`).replace('<button ','<button data-keep ')]:[pv];
  const gear=own?'':odGear([free?['Invoice what was delivered',`InvPage.delivered(${a})`]:0,free?['Edit all lines',`invoiceEdit(${a})`]:0]);
  const date=(l,n,v)=>odF(l,edit?odIn(l,n,v,{type:'date'}):`<span>${esc(v?fmtDate(v):'')}</span>`), rows=invPrint(o,inv), u=r=>r.unit?' '+esc(r.unit):'';
  const site=get(state,'locations',o.siteId), addr=o.invoiceAddress||contactForText(c,'invoice')||c?.address||[site?.name,site?.address].filter(Boolean).join(', ');
  const lines=`<table class="od-lines iv-lines"><thead><tr><th>Product</th><th class="num">Quantity</th><th class="num">Unit price</th><th>Taxes</th><th class="num">Amount</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="od-p"><b>${esc([r.code,r.name].filter(Boolean).join(' · '))}</b>${r.more?`<small>${esc(r.more)}</small>`:''}</td>
      <td class="num" data-h="Quantity">${free?`<input class="inp" name="q${r.i}" aria-label="Quantity" type="number" min="0" step="any" value="${esc(r.qty)}">`:esc(qfmt(r.qty))+u(r)}</td><td class="num" data-h="Unit price">${free?`<input class="inp" name="p${r.i}" aria-label="Unit price" type="number" min="0" step="0.01" value="${esc(r.price)}">`:aed(r.price)}</td><td data-h="Taxes">${inv.vat?nfmt(inv.vat,2)+'%':''}</td><td class="num" data-h="Amount">${aed(r.amount)}</td></tr>`).join('')}</tbody></table>
    <div class="od-foot"><div></div><dl class="od-total"><div><dt>Untaxed amount</dt><dd>${aed(invSub(inv))} AED</dd></div><div><dt>VAT ${nfmt(inv.vat,2)}%</dt><dd>${aed(invVat(inv))} AED</dd></div><div class="sum"><dt>Total</dt><dd>${aed(invTotal(inv))} AED</dd></div>
      ${(inv.payments||[]).map(p=>`<div class="iv-paid"><dt>Paid on ${esc(fmtDate(p.date))}</dt><dd>${aed(p.amount)} AED</dd></div>`).join('')}<div class="iv-due"><dt>Amount Due</dt><dd>${aed(due)} AED</dd></div></dl></div>`;
  const acc=k=>k+' '+(ACC_BASE.find(x=>x[0]===k)?.[1]||''), J=[['1200',invTotal(inv),0],['4000',0,invSub(inv)],...(invVat(inv)?[['2200',0,invVat(inv)]]:[])];
  const items=`<table class="od-lines iv-lines"><thead><tr><th>Account</th><th class="num">Debit</th><th class="num">Credit</th></tr></thead><tbody>${J.map(([k,d,cr])=>`<tr><td class="od-p">${esc(acc(k))}</td><td class="num" data-h="Debit">${aed(d)}</td><td class="num" data-h="Credit">${aed(cr)}</td></tr>`).join('')}</tbody></table>${draft?'<p class="od-new">In the books after Confirm.</p>':''}`;
  const info=`<div class="od-cols"><div>${odF('Customer Reference',`<span>${esc(o.reference||'')}</span>`)}${odF('Salesperson',`<span>${esc(o.salesperson||ownerLabel(crmOwnerOf(o))||'')}</span>`)}</div><div>${odF('VAT %',edit?odIn('VAT %','vat',inv.vat,{type:'number',extra:'min="0" max="100" step="any"'}):`<span>${nfmt(inv.vat,2)}</span>`)}${odF('Customer TRN',`<span>${esc(c?.trn||'')}</span>`)}</div></div>`;
  const ribbon=posted&&st!=='Not paid'?`<span class="od-ribbon is-${st==='Paid'?'won':'pay'}">${esc(st)}</span>`:inv.status==='Cancelled'?'<span class="od-ribbon is-lost">Cancelled</span>':'';
  const body=`<div class="co-smart-row"><button type="button" data-ok class="co-smart" onclick="pipeOpen('sales',${escapeArg(salesId)})">${ic('invoice')}<span><b>1</b><small>Sale Order</small></span></button></div>
    <form class="od-form od-inv" autocomplete="off" onsubmit="return false"><div class="erp-error" role="alert"></div>${ribbon}<p class="iv-kind">${inv.down?'Down payment invoice':'Customer Invoice'}</p><h1 class="od-no">${esc(inv.no||'Draft')}</h1>
    <div class="od-cols"><div>${odF('Customer',c?`<button type="button" data-ok class="link-btn" onclick="App.go('customers');masterView('customers',${escapeArg(c.id)})"><b>${esc(c.name)}</b></button>`:'—','is-main')}${addr?`<p class="od-addr">${esc(addr)}</p>`:''}</div>
      <div>${date('Invoice Date','date',inv.date)}${date('Due Date','due',inv.due)}${odF('Payment Terms',`<span>${esc(o.terms||'')}</span>`)}</div></div>${odTabs([['lines','Invoice Lines',lines],['items','Journal Items',items],['info','Other Info',info]])}</form>`;
  const chat=`<div class="od-cb">${own||isSalesman()||!posted?'':`<button type="button" class="btn btn-sm btn-primary" onclick="sendDoc('invoice',${a})">Send message</button>`}</div><div class="od-log">${Chat.rows(InvPage.story(o,inv))}</div>`;
  const view=odPage(inv.no||'Draft invoice',[acts.filter(Boolean).join(''),odSteps([['Draft','Draft'],['Posted','Posted']],inv.status)],body,gear,chat), form=view.querySelector('.od-inv');
  form.addEventListener('change',e=>{if(e.target.name)InvPage.field(salesId,invId,e.target);});form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();e.target.blur();}});
  return view;
}
