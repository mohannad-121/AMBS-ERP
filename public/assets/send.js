/* Document layout, the Send window and the invoice page, the way Odoo does them (Dec 2026).
   Every paper has the AMBS format (owner, 17 Dec 2026). An administrator sets the logo, colours, text, tagline and footer (state.settings.doc)
   under Document layout: in Settings and on a quotation. Send: the message opens with the recipient, the subject, the text and the PDF ready. There is no mail server: Email opens Gmail, Outlook or the email program with
   everything written, WhatsApp opens the chat, and the PDF is saved on the device to attach.
   Invoice: "Create invoice" asks for a regular invoice or a down payment and makes a draft; the draft is a page, Confirm posts it. */
'use strict';
/* ================= A PDF as pictures inside a page (pdf.js, loaded when it is needed) ================= */
const Paper={
  lib(){return this.p||(this.p=import('/assets/pdfjs/pdf.js?v=4.10.38').then(m=>{m.GlobalWorkerOptions.workerSrc='/assets/pdfjs/worker.js?v=4.10.38';return m;}).catch(e=>{this.p=null;throw e;}));},
  async pages(file,width){
    const lib=await this.lib(), job=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:false,standardFontDataUrl:'/assets/pdfjs/fonts/'}), pdf=await job.promise, out=[];
    try{for(let n=1;n<=Math.min(pdf.numPages,12);n++){const page=await pdf.getPage(n), one=page.getViewport({scale:1}), v=page.getViewport({scale:Math.max(width||0,420)*Math.max(2,devicePixelRatio||1)/one.width}), c=document.createElement('canvas');
      c.width=Math.round(v.width);c.height=Math.round(v.height);c.setAttribute('role','img');c.setAttribute('aria-label','Page '+n);await page.render({canvasContext:c.getContext('2d'),viewport:v}).promise;out.push(c);}
    }finally{job.destroy();}
    return out;},
  /* large and readable, over the page; Escape, the cross or a click beside it closes it */
  async large(file,name){
    const el=document.createElement('div');el.className='pdfv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',name);
    el.innerHTML=`<div class="pdfv-card"><div class="pdfv-bar"><b class="pdfv-name">${ic('pdf')}${esc(name)}</b><button type="button" class="btn btn-sm pdfv-x" data-a="x" aria-label="Close">${ic('x')}</button></div><div class="qp-big"><div></div></div></div>`;
    el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-a=x]'))PdfView.close();});
    const back=document.activeElement;document.body.append(el);document.body.classList.add('pdfv-open');PdfView.el=el;PdfView.url='';el.querySelector('[data-a=x]').focus({preventScroll:true});
    new MutationObserver((l,m)=>{if(!el.isConnected){m.disconnect();back?.focus?.({preventScroll:true});}}).observe(document.body,{childList:true});
    const box=el.querySelector('.qp-big>div');
    try{box.replaceChildren(...await this.pages(file,box.clientWidth));}catch(e){console.warn(e);PdfView.close();toast('The paper could not be opened. Click Preview.','warn');}}
};
/* ================= How the PDFs look ================= */
const DOC_FONTS=[['helvetica','Helvetica (like Arial)'],['times','Times'],['courier','Courier']];
const hexRgb=(h,d)=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');return m?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)):d;};
const tintRgb=(c,t)=>c.map(v=>Math.round(v+(255-v)*t));
const DocLook={
  trial:null,logoTrial:undefined,hook:null,
  get(){const d=this.trial||SET.doc||{};return {font:DOC_FONTS.some(f=>f[0]===d.font)?d.font:'helvetica',
    c1:hexRgb(d.c1,[204,6,5]),c2:hexRgb(d.c2,[255,173,0]),tagline:d.tagline||'',footer:d.footer||'',address:this.trial?.address??SET.address};},
  logo(){return this.logoTrial!==undefined?this.logoTrial:SET.logo;},
  /* the PDF as a file, instead of saving it */
  async blob(make){return new Promise((ok,no)=>{this.hook=ok;Promise.resolve(make()).then(()=>{if(this.hook){this.hook=null;no(Error('The PDF could not be made.'));}},e=>{this.hook=null;no(e);});});},
  /* top of every page: 0 to 60 pt */
  head(doc,title,pic){
    const s=this.get(), W=doc.internal.pageSize.getWidth(), {c1,c2}=s, sub=[s.address,SET.phone,SET.email].filter(Boolean).join('   ·   '), name=SET.company||'';
    const logo=(x,y,h)=>{if(!pic)return 0;const r=pic.w/pic.h, w=Math.min(h*r,110), hh=w/r;try{doc.addImage(pic.data,'JPEG',x,y+(h-hh)/2,w,hh);}catch{}return w;};
    const bold=(z,c)=>{doc.setFont('helvetica','bold');doc.setFontSize(z);doc.setTextColor(...c);}, thin=(z,c)=>{doc.setFont('helvetica','normal');doc.setFontSize(z);doc.setTextColor(...c);}, white=[255,255,255];
    doc.setFillColor(...c1);doc.rect(0,0,W,56,'F');doc.setFillColor(...c2);doc.rect(0,56,W,3.5,'F');
    const x=40+(logo(40,11,34)||-10)+10, y=s.tagline?22:26;bold(14,white);doc.text(name,x,y);thin(8,white);doc.text(doc.splitTextToSize(sub,W-x-150).slice(0,1),x,y+13);if(s.tagline){thin(7.5,white);doc.text(s.tagline,x,y+23);}
    bold(10.5,tintRgb(c2,.5));doc.text(String(title||'').toUpperCase(),W-40,30,{align:'right'});
    // footer
    const H=doc.internal.pageSize.getHeight();doc.setDrawColor(225);doc.setLineWidth(.6);doc.line(40,H-32,W-40,H-32);thin(7.5,[130,130,130]);
    doc.text(name+(SET.trn?('   ·   TRN '+SET.trn):''),40,H-19);
    const mid=s.footer||'Generated '+new Date().toLocaleString('en-GB');doc.text(doc.splitTextToSize(mid,W-380).slice(0,2),W/2+10,s.footer.length>60?H-22:H-19,{align:'center'});
    doc.text('Page '+doc.internal.getCurrentPageInfo().pageNumber+' of {total_pages}',W-100,H-19);   // the total is filled in when the file is saved
  },
  /* ---- the window that sets it ---- */
  ask(make,then){
    const d={...(SET.doc||{})}, s=SET, pics={stamp:d.stamp||'',sign:d.sign||''}, hexOf=(v,x)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:x, big=matchMedia('(min-width:900px)').matches;
    const row=(l,h)=>`<div class="dl-row"><span>${l}</span><div>${h}</div></div>`, box=(n,v,ph)=>`<input class="inp" name="${n}" aria-label="${ph}" value="${esc(v||'')}" maxlength="160" placeholder="${esc(ph)}">`;
    const form=formModal('Configure your document layout',`<div class="dl"><div>${row('Text',`<select class="sel" name="font" aria-label="Text">${DOC_FONTS.map(([v,t])=>`<option value="${v}"${v===d.font?' selected':''}>${t}</option>`).join('')}</select>`)}
      ${row('Logo',`<label class="dl-logo">${validImage(s.logo)?`<img src="${s.logo}" alt="Logo">`:'<b>Your logo</b>'}<input type="file" name="photo" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="Logo"></label>`)}
      ${row('Colors',`<input type="color" name="c1" aria-label="First colour" value="${hexOf(d.c1,'#cc0605')}"> <input type="color" name="c2" aria-label="Second colour" value="${hexOf(d.c2,'#ffad00')}">`)}
      ${['stamp','sign'].map(k=>row(k==='stamp'?'Stamp':'Signature',`<label class="dl-logo">${validImage(pics[k])?`<img src="${pics[k]}" alt="${k==='stamp'?'Stamp':'Signature'}">`:`<b>${k==='stamp'?'Company stamp':'Signature'}</b>`}<input type="file" name="${k}" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="${k==='stamp'?'Stamp':'Signature'}"></label>`)).join('')}${row('Address',box('address',s.address,'Address'))}${row('Tagline',box('tagline',d.tagline,'e.g. Scaffolding and safety nets'))}${row('Footer',box('footer',d.footer,'e.g. phone, email or bank details'))}</div>
      ${big?'<div class="dl-fit"><div class="dl-view"></div></div>':''}</div>`,async f=>{
        const doc=read(f), logo=await imageValue(f,SET.logo), address=valOf(f,'address');
        await commit(x=>{x.settings={...x.settings,doc,address,...(logo!==SET.logo?{logo}:{})};});
        setTimeout(()=>then?.());return 'Layout saved for all documents.';
      },{page:false,quiet:true,size:'xl dl-modal',text:'Continue',cancel:'Discard'});
    const read=f=>{const o={layout:'AMBS',table:'AMBS',font:valOf(f,'font'),c1:valOf(f,'c1'),c2:valOf(f,'c2'),tagline:valOf(f,'tagline'),footer:valOf(f,'footer')};for(const k of ['tagline','footer'])if(!o[k])delete o[k];for(const k of ['stamp','sign'])if(pics[k])o[k]=pics[k];return o;};
    const back=form.closest('.modal-back'), view=$('.dl-view',back);let t=0,turn=0;
    const draw=async()=>{if(!view||!make)return;try{this.trial={...read(form),address:valOf(form,'address')};const me=++turn, file=await this.blob(make);this.trial=null;const pages=await Paper.pages(file,view.clientWidth);if(me===turn&&view.isConnected)view.replaceChildren(...pages);}catch(e){console.warn(e);}finally{this.trial=null;}};
    form.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(draw,220);});
    for(const k of ['stamp','sign'])form.elements[k].addEventListener('change',async()=>{try{const v=await imageValue(form,pics[k],k,'-');if(v){pics[k]=v;form.elements[k].closest('.dl-logo').querySelector('img,b').outerHTML=`<img src="${v}" alt="">`;draw();}}catch(e){toast(e.message,'bad');}});
    form.elements.photo.addEventListener('change',async()=>{try{const v=await imageValue(form,SET.logo);this.logoTrial=v;$('.dl-logo',form).querySelector('img,b').outerHTML=`<img src="${v}" alt="Logo">`;draw();}catch(e){toast(e.message,'bad');}});
    $('.modal-foot .btn-ghost',back).onclick=()=>closeModal(back);
    new MutationObserver((_,o)=>{if(!back.isConnected){o.disconnect();this.logoTrial=undefined;clearTimeout(t);}}).observe(document.body,{childList:true});
    draw();
  }
};
/* shown on the quotation that is open; in Settings on the newest one */
function docLookEdit(){if(App.record&&Quo.form()){const x=Quo.live();return DocLook.ask(()=>salesOrderPDF(Quo.id,x),()=>Quo.paper());}
  const o=state.sales.filter(x=>x.lines.length).sort(dateSort)[0];DocLook.ask(o?()=>salesOrderPDF(o.id):null,()=>App.render());}

/* ================= The quotation paper in the AM format (owner's samples, 18 Dec 2026) =================
   Logo top left and the product group top right; COMPANY ADDRESS and QUOTATION ADDRESSED TO; one boxed table
   (Item, Description, UOM, QTY., UNIT PRICE, TOTAL PRICE); Sub Total, VAT and Total with the amount in words; the terms;
   the stamp and the signature (Document layout, kept in the database, never in the code); the thank-you footer.
   Sales orders keep their own paper (salesOrderPDF). */
const AED_WORDS=n=>{const one=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],
  ten=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const h=x=>[x>=100?one[Math.floor(x/100)]+' Hundred':'',x%100<20?one[x%100]:ten[Math.floor(x%100/10)]+(x%10?' '+one[x%10]:'')].filter(Boolean).join(' ');
  const say=x=>{if(!x)return 'Zero';const out=[];for(const [v,w] of [[1e9,'Billion'],[1e6,'Million'],[1e3,'Thousand'],[1,'']]){const k=Math.floor(x/v)%1000;if(k)out.push(h(k)+(w?' '+w:''));}return out.join(' ');};
  const whole=Math.floor(n+1e-9), fils=Math.round((n-whole)*100);return 'UAE Dirhams '+say(whole)+(fils?' and '+say(fils)+' Fils':'')+' Only';};
/* a picture for jsPDF that keeps its transparent parts (the signature lies on the stamp) */
const pdfPng=(src,px=420)=>!validImage(src)?Promise.resolve(null):new Promise(ok=>{const img=new Image();img.onload=()=>{const k=Math.min(1,px/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);try{ok({data:c.toDataURL('image/png'),w:c.width,h:c.height});}catch{ok(null);}};img.onerror=()=>ok(null);img.src=src;});
/* the product group of a quotation, for the corner: the category most of its lines are in */
function quoteGroup(o){const n=new Map();for(const l of o.lines){const it=item(state,l.sku), p=it?.productId?get(state,'products',it.productId):null, c=String(it?.category||p?.category||'').trim();if(c)n.set(c,(n.get(c)||0)+1);}
  return [...n].sort((a,b)=>b[1]-a[1])[0]?.[0]||'';}
const QPAPER={last:null,live:false};
async function quotationPaper(o,customer,site){
  const doc=PDFR._doc(), W=doc.internal.pageSize.getWidth(), H=doc.internal.pageSize.getHeight(), L=30, R=W-30, look=DocLook.get(), lay=DocLook.trial||SET.doc||{};
  const [logo,stamp,sign]=await Promise.all([pdfPng(DocLook.logo(),360),pdfPng(lay.stamp,360),pdfPng(lay.sign,360)]);
  const ink=[20,20,20], mut=[110,110,110], grid=[70,70,70], red=[204,6,5];
  const font=(st,z,c=ink)=>{doc.setFont('helvetica',st);doc.setFontSize(z);doc.setTextColor(...c);};
  const fit=(t,w)=>doc.splitTextToSize(String(t||''),w);
  const one=(t,w)=>{const l=fit(t,w);return l.length>1?l[0].replace(/\s*\S*$/,'')+'…':l[0]||'';};
  /* a description: lines of words, a word between * and * is red */
  const rich=(t,w,z=8)=>{const out=[];let on=false;font('normal',z);const sp=doc.getTextWidth(' ');
    for(const para of String(t||'').split('\n')){let line=[], lw=0;
      for(const raw of para.split(/ +/)){if(!raw){continue;}const bits=[];let cur='';for(const ch of raw){if(ch==='*'){if(cur)bits.push({t:cur,red:on});cur='';on=!on;}else cur+=ch;}if(cur)bits.push({t:cur,red:on});
        if(!bits.length)continue;const ww=bits.reduce((n,b)=>n+doc.getTextWidth(b.t),0);
        if(line.length&&lw+sp+ww>w){out.push(line);line=[];lw=0;}line.push(bits);lw+=(line.length>1?sp:0)+ww;}
      out.push(line);}
    while(out.length&&!out[out.length-1].length)out.pop();return out;};
  const drawRich=(lines,x,y,lh,c=[60,60,60],z=8)=>{font('normal',z);const sp=doc.getTextWidth(' ');lines.forEach((ws,i)=>{let cx=x;for(const bits of ws){for(const b of bits){font('normal',z,b.red?red:c);doc.text(b.t,cx,y+i*lh);cx+=doc.getTextWidth(b.t);}cx+=sp;}});};
  const pic=(p,x,y,w,h)=>{if(!p)return;const k=Math.min(w/p.w,h/p.h);try{doc.addImage(p.data,'PNG',x,y+(h-p.h*k)/2,p.w*k,p.h*k);}catch{}};
  /* where each photo, stamp and signature lands, for the frames on the live paper (place.js). A moved one is drawn at its own place at the end. */
  const LOG=[], marks=Array.isArray(o.marks)?QPlace.clean(o.marks):null, pageNo=()=>doc.internal.getCurrentPageInfo().pageNumber, rowOf=i=>o.lines[i]?._row??i;
  QPAPER.last={log:LOG,W,H};
  const live=QPAPER.live, put=(data,fmt,x,y,w,h)=>{if(!live)doc.addImage(data,fmt,x,y,w,h);}, src=d=>live?{src:d}:{};   // live: the frames on the screen show the pictures, so they follow the mouse at once
  const seal=(k,p,x,y,w,h)=>{if(marks||!p)return;if(!live)pic(p,x,y,w,h);const s=Math.min(w/p.w,h/p.h);LOG.push({k,page:pageNo(),x,y:y+(h-p.h*s)/2,w:p.w*s,h:p.h*s,...src(p.data)});};
  const shot=(i,x,y,w,h,d)=>LOG.push({k:'photo',row:rowOf(i),page:pageNo(),x,y,w,h,...src(d)});
  // who sells it, and the contact of the customer
  const who=crmOwnerOf(o)||PRIV.lc(o.createdBy||''), emp=(state.employees||[]).find(e=>PRIV.lc(e.email)===who||PRIV.lc(e.name)===who), seller=who?ownerLabel(who):'';
  const sellerName=seller?seller.charAt(0).toUpperCase()+seller.slice(1):'', person=saleContact(o)||{};
  const rev=qStage(o)==='Sent'?qRev(o)-1:qRev(o), group=quoteGroup(o);
  const foot=()=>{const lines=['Thank you for your enquiry!',look.footer||(sellerName?'Should you have any enquiries concerning this quotation, please contact '+sellerName+(emp?.phone?' on '+emp.phone:'')+'.':''),[SET.company,look.address].filter(Boolean).join(', ')].filter(Boolean);
    font('normal',8.5,mut);lines.forEach((t,i)=>doc.text(one(t,R-L),W/2,H-44+i*11,{align:'center'}));
    const n=doc.internal.getCurrentPageInfo().pageNumber;font('normal',7.5,mut);doc.text('Page '+n+' of {total_pages}',R,H-14,{align:'right'});};
  const overflow=new Map();
  async function finish(){
    foot();
    let y=H;
    const next=()=>{
      if(y!==H)foot();
      doc.addPage();font('bold',15);doc.text('Product details',L,43);
      font('normal',9,mut);doc.text(o.no||'Quotation',R,43,{align:'right'});y=70;
    };
    for(const [i,l] of o.lines.entries()){
      const {printDetails,explanation,extraPics=[]}=QL.details(l);
      const carry=overflow.get(l);
      if(!carry&&(!printDetails||(!explanation&&!extraPics.length)))continue;
      font('bold',10);const title=fit((i+1)+'. '+(item(state,l.sku)?.name||labelOf(state,l.sku)),R-L);
      if(y+title.length*13+45+(extraPics.length?140:0)>H-70)next();
      font('bold',10);doc.text(title,L,y);y+=title.length*13+5;
      if(carry){
        for(const line of carry){
          if(y>H-75)next();
          drawRich([line],L,y,10);y+=11;
        }
        y+=8;
      }
      if(printDetails&&explanation){
        font('normal',9);
        for(const line of fit(explanation,R-L)){if(y>H-75)next();font('normal',9);doc.text(line,L,y);y+=12;}
      }
      if(printDetails&&extraPics.length){
        if(y+145>H-70)next();
        const width=(R-L-20)/3;
        for(const [j,src] of extraPics.entries()){
          const p=await pdfPicture(src,700);if(!p)continue;
          const k=Math.min(width/p.w,130/p.h);doc.addImage(p.data,'JPEG',L+j*(width+10),y+4,p.w*k,p.h*k);
        }
        y+=142;
      }
      y+=20;
    }
    if(y!==H)foot();
    // the photos moved off their line, and the stamps and signatures placed by hand
    const total=doc.getNumberOfPages(), onPage=p=>doc.setPage(Math.min(Math.max(1,Math.round(p)||1),total));
    for(const [i,p] of loose.entries())if(p){const a=QPlace.spot(o.lines[i].at);onPage(a.p);const h=a.w*p.h/p.w;try{put(p.data,'JPEG',a.x,a.y,a.w,h);}catch{}LOG.push({k:'photo',row:rowOf(i),free:true,page:pageNo(),x:a.x,y:a.y,w:a.w,h,...src(p.data)});}
    if(marks)for(const [i,m] of marks.entries()){const p=m.src?await pdfPng(m.src,360):m.k==='stamp'?stamp:sign;if(!p)continue;onPage(m.p);const h=m.w*p.h/p.w;try{put(p.data,'PNG',m.x,m.y,m.w,h);}catch{}LOG.push({k:m.k,i,page:pageNo(),x:m.x,y:m.y,w:m.w,h,...src(p.data)});}
    doc.save(docFile('Quotation',o.no));
  }
  // One layout calculation for both the original papers and the AM ONE designs.
  function block(l,ph,width,position,height,z=8){
    const {picHeight,picPosition}=QL.layout(l), pos=picPosition||position;
    const side=pos==='left'||pos==='right', gap=ph?9:0;
    const scale=ph?Math.min(width*(side ? .46 : 1)/ph.w,(picHeight?picHeight*.75:height)/ph.h):0;
    const pw=ph?ph.w*scale:0, ih=ph?ph.h*scale:0, tw=width-(side?pw+gap:0);
    const it=item(state,l.sku), name=[it?.code,it?.name||labelOf(state,l.sku)].filter(Boolean).join(' ');
    const opts=[comboText(state,{...l.options,...l.multi}),...Object.entries(l.custom||{}).filter(([,v])=>v).map(([id,v])=>[(state.attributes||[]).find(a=>a.id===id)?.name,v].filter(Boolean).join(': '))].filter(Boolean).join(', ');
    font('bold',8.5);
    const names=fit(name,tw), lines=rich([opts,l.desc??QL.text(l.sku)].filter(Boolean).join('\n'),tw,z);
    // Very tall lines continue on a details page instead of running through the footer.
    const limit=Math.max(1,Math.floor((600-names.length*11-(side?0:ih+gap))/10));
    if(lines.length>limit){
      overflow.set(l,lines.splice(limit-1));
      lines.push([[{t:'Continued in Product details',red:false}]]);
    }
    const th=names.length*11+lines.length*10, h=side?Math.max(th,ih):th+ih+gap;
    return {h,paint(x,y){
      const tx=x+(pos==='left'?pw+gap:0), ty=y+(side?(h-th)/2:pos==='above'?ih+gap:0);
      if(ph){const px=x+(side?(pos==='right'?width-pw:0):(width-pw)/2), py=y+(side?(h-ih)/2:pos==='below'?th+gap:0);put(ph.data,'JPEG',px,py,pw,ih);shot(o.lines.indexOf(l),px,py,pw,ih,ph.data);}
      font('bold',8.5);names.forEach((t,i)=>doc.text(t,tx,ty+9+i*11));
      drawRich(lines,tx,ty+9+names.length*11,10,undefined,z);
    }};
  }
  const photos=await Promise.all(o.lines.map(l=>l.photo?pdfPicture(l.photo==='item'?QL.pic(l.sku):l.photo,700):null));
  const loose=photos.map((p,i)=>p&&QPlace.spot(o.lines[i].at)?p:null);loose.forEach((p,i)=>{if(p)photos[i]=null;});   // a photo moved off its line leaves the table
  const design=o.paper;
  if(Q_DESIGNS.some(([id])=>id===design)&&design!=='classic'){
    const catalogue=design==='catalogue', project=design==='proposal', trade=design==='trade', boq=design==='boq';
    const white=[255,255,255], amber=[248,173,25], coal=[32,36,37], pale=[245,244,242], rule=[201,201,201];
    const accent=trade?coal:boq||catalogue?amber:red, color=boq||catalogue?ink:white;
    const span=R-L, ref=(o.no||'New')+' / R'+Math.max(0,rev), rep=o.salesperson||sellerName;
    const bar=(x,y,w,h,c)=>{doc.setFillColor(...c);doc.rect(x,y,w,h,'F');};
    const text=(v,x,y,w,size=8,b=false,c=ink,right=false)=>{
      font(b?'bold':'normal',size,c);doc.text(one(String(v||''),w),x,y,{align:right?'right':'left'});
    };
    const outline=(x,y,w,h)=>{doc.setDrawColor(...rule);doc.setLineWidth(.55);doc.rect(x,y,w,h);};
    const company=design==='company', brand=logo?L+65:L;
    if(company)bar(L,16,span,47,pale);
    pic(logo,L,22,56,37);text(SET.company,brand,35,span-210,11,true);
    text(company?[look.address,SET.phone,SET.email].filter(Boolean).join(' / '):look.address,brand,49,span-210,8,false,mut);text(ref,R,49,145,9,true,ink,true);
    if(!o.id||qStage(o)==='Request')text('DRAFT - FOR REVIEW',R,33,145,8,true,red,true);
    bar(L,66,span,2,red);
    if(catalogue) {bar(L,76,span,114,coal);bar(L,190,span,3,amber);}
    if(trade)bar(L,76,span,27,amber);
    if(boq||project)bar(L,78,4,28,boq?amber:red);
    const title={executive:'Quotation',company:'Quotation',trade:'SALES QUOTATION',boq:'PRICED BOQ',catalogue:'Product offer',proposal:site?.name||'Project proposal'}[design];
    if(project)text('COMMERCIAL PROPOSAL',L+10,83,245,7,true,red);
    text(title,L+10,project?102:96,245,trade?12:project?15:17,true,catalogue?white:ink);
    const dy=trade?116:87;
    [['Issued on',o.date],['Valid until',o.valid],['Requested delivery',o.due]].forEach(([k,v],i)=>{
      const x=(trade?L+8:R-243)+i*81;
      text(k,x,dy,80,7,false,catalogue?white:mut);text(v?fmtDate(v):'-',x,dy+12,80,8,true,catalogue?white:ink);
    });
    const cy=trade?136:112;
    if(boq)outline(L,cy,span,57);else if(!catalogue&&!trade)bar(L,cy,span,57,pale);
    const info=(x,key,name,detail)=>{
      text(key,x,cy+13,245,7,true,catalogue?amber:mut);
      text(name,x,cy+27,245,10,true,catalogue?white:ink);
      font('normal',8,catalogue?white:ink);doc.text(fit(detail,245).slice(0,2),x,cy+40);
    };
    info(L+9,'PREPARED FOR',customer?.name,[person.name,person.email||customer?.email,person.phone||customer?.phone].filter(Boolean).join(' / '));
    info(W/2+8,'PROJECT',site?.name||group,rep?'Sales contact - '+rep:'');
    let y=catalogue?202:cy+67;
    const bottom=H-66, cards=catalogue||project, priced=!!salesTotal(o);
    const edges=boq?[L,L+25,R-246,R-218,R-190,R-138,R-108,R-56,R]:[L,R-207,R-140,R-74,R];
    function tableHead(){
      if(cards)return;
      text(ref+'    /    '+(customer?.name||'')+'    /    AED',L,y+9,span,7,true,mut);y+=15;
      bar(L,y,span,19,boq?pale:trade?white:coal);
      const labels=boq?['REF','DESCRIPTION & SCOPE','QTY','UNIT','LIST RATE','DISC.','NET RATE','AMOUNT']:['DESCRIPTION','QTY / UNIT','NET RATE','AMOUNT'];
      labels.forEach((v,i)=>text(v,edges[i]+3,y+12,edges[i+1]-edges[i]-5,7,true,trade||boq?ink:white));
      if(boq||trade)outline(L,y,span,19);y+=19;
    }
    tableHead();
    const space=(h,table=true)=>{if(y+h<=bottom)return;foot();doc.addPage();y=32;if(table)tableHead();};
    const heads=i=>{for(const a of o.heads||[])if(a.at===i){
      font(a.kind==='section'?'bold':'normal',9);
      for(const line of fit(a.text,span-12)){space(20);bar(L,y,span,18,pale);text(line,L+6,y+12,span-10,9,a.kind==='section');y+=19;}
    }};
    const entries=o.lines.map((l,i)=>{
      const unit=item(state,l.sku)?.unit||'', qty=qfmt(l.qty), rate=l.foc?l.list:l.price;
      const amount=l.foc?'FOC':priced?fmt2(round2(l.price*l.qty)):'', price=priced||l.foc?fmt2(rate||0):'';
      const width=catalogue?(span-10)/2:project?span:edges[boq?2:1]-edges[boq?1:0];
      const body=block(l,photos[i],width-16,catalogue?'above':'left',catalogue?95:76);
      return {width,body,qty,unit,price,amount,number:String(i+1).padStart(2,'0'),foc:l.foc};
    });
    for(let i=0;i<entries.length;i++){
      heads(i);
      const a=entries[i];
      if(cards){
        const pair=catalogue&&entries[i+1]&&!(o.heads||[]).some(h=>h.at===i+1)?[a,entries[++i]]:[a];
        const h=Math.max(...pair.map(t=>t.body.h))+51;space(h);
        pair.forEach((t,j)=>{
          const x=L+j*(t.width+10);outline(x,y,t.width,h);
          text('ITEM '+t.number,x+8,y+13,100,7,true,red);t.body.paint(x+8,y+19);
          bar(x+8,y+h-24,t.width-16,.5,rule);
          text(t.qty+' '+t.unit+(t.price?' x '+t.price:''),x+8,y+h-9,t.width-114);
          text(t.amount&&!t.foc?'AED '+t.amount:t.amount,x+t.width-8,y+h-9,96,9,true,ink,true);
        });y+=h+9;
      }else{
        const h=a.body.h+16;space(h);a.body.paint(edges[boq?1:0]+8,y+8);
        const cells=boq?[a.number,'',a.qty,a.unit,a.price,a.price?'0%':'',a.price,a.amount]:['',a.qty+' '+a.unit,a.price,a.amount];
        cells.forEach((v,j)=>{
          const w=edges[j+1]-edges[j];if(boq)outline(edges[j],y,w,h);
          if(v){font('bold',8);const z=Math.min(8,(w-6)*8/doc.getTextWidth(v));font(j===cells.length-1?'bold':'normal',z);doc.text(v,edges[j+1]-3,y+h/2+3,{align:'right'});}
        });
        y+=h;bar(L,y,span,.5,rule);
      }
    }
    heads(entries.length);space(85,false);y+=14;
    const start=y, totalsPage=doc.internal.getCurrentPageInfo().pageNumber;
    if(priced){
      const net=salesTotal(o),tax=salesVat(o);
      [['Net subtotal',net],['VAT '+VAT_DEFAULT+'%',tax],['Total AED',round2(net+tax)]].forEach(([k,v],i)=>{
        const yy=y+i*17;if(i===2)bar(R-208,yy,208,21,accent);
        text(k,R-202,yy+13,75,8,i===2,i===2?color:ink);text(fmt2(v),R-6,yy+13,122,i===2?11:9,true,i===2?color:ink,true);
      });
    }
    text('COMMERCIAL TERMS',L,y+10,255,8,true,red);y+=23;
    font('normal',8.5);
    for(const line of fit([o.terms,o.notes].filter(Boolean).join('\n'),span-225)){
      space(12,false);font('normal',8.5);doc.text(line,L,y);y+=11;
    }
    y=(doc.internal.getCurrentPageInfo().pageNumber===totalsPage?Math.max(y,start+63):y)+13;space(102,false);bar(L,y,span,.6,rule);
    text('PREPARED BY',L,y+15,200,8,true,mut);text('CUSTOMER ACCEPTANCE',R-220,y+15,220,8,true,mut);
    seal('stamp',stamp,L+160,y+17,75,75);seal('sign',sign,L,y+18,89,45);
    text(rep,L,y+75,155,9,true);text(SET.company,L,y+88,155);
    bar(R-220,y+59,220,.6,rule);text('Name, signature and date',R-220,y+72,220);
    return finish();
  }
  // ---- top: logo, product group, the two address blocks ----
  pic(logo,L,18,120,66);
  font('normal',11,mut);doc.text((design==='classic'?site?.name||group||'Quotation':group||'Quotation').toUpperCase(),R,34,{align:'right'});
  let y=94;const mid=W/2+20;
  doc.setDrawColor(...grid);doc.setLineWidth(.7);doc.rect(L,y,mid-40-L,15);doc.rect(mid,y,R-mid,15);
  font('normal',8.5);doc.text('COMPANY ADDRESS',(L+mid-40)/2,y+10.5,{align:'center'});doc.text('QUOTATION ADDRESSED TO',(mid+R)/2,y+10.5,{align:'center'});
  y+=27;
  const left=[['M/S.',String(SET.company||'').toUpperCase(),'bold'],['',look.address||''],['TEL.',[SET.phone,sellerName?'DIRECT '+sellerName+(emp?.phone?', '+emp.phone:''):''].filter(Boolean).join(' / ')],
    ['QUOTE :',(o.no||'New quotation')+(rev>0?'REV'+rev:''),'red'],['',(design==='classic'&&o.date||todayISO()).split('-').reverse().join('-')]];
  const right=[['M/S.',customer?.name||'','bold'],[site?'LOCATION.':'',site?.name||''],['TO',person.name||''],['Tel.',person.phone||customer?.phone||''],['E-MAIL',person.email||customer?.email||'','mail']];
  if(design==='classic'){
    left[4]=['DATE',o.date?fmtDate(o.date):fmtDate(todayISO())];
    left.push(['VALID',o.valid?fmtDate(o.valid):'']);
    right.push(['DELIVERY',o.due?fmtDate(o.due):'']);
  }
  for(let i=0;i<left.length;i++){
    const a=left[i], b=right[i];font('normal',8.5);if(a[0])doc.text(a[0],L,y);font(a[2]==='bold'?'bold':'normal',8.5,a[2]==='red'?red:ink);doc.text(one(a[1],mid-40-L-62),L+62,y);
    font('normal',8.5);if(b[0])doc.text(b[0],mid,y);font(b[2]==='bold'?'bold':'normal',8.5,b[2]==='mail'?[26,92,170]:ink);const t=one(b[1],R-mid-62);
    if(b[2]==='mail'&&t){doc.textWithLink(t,mid+62,y,{url:'mailto:'+t});doc.setDrawColor(26,92,170);doc.setLineWidth(.4);doc.line(mid+62,y+1.5,mid+62+doc.getTextWidth(t),y+1.5);}else doc.text(t,mid+62,y);
    y+=16.5;}
  // ---- the table ----
  const X=[L,L+42,L+322,L+362,L+402,L+467,R], free=!salesTotal(o), money=n=>(+n).toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:2}), whole=n=>(+n).toLocaleString('en-US',Number.isInteger(+n)?{maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2});
  const P=design==='classic'?'open':['photo','specs','open','words','innovo'].includes(o.paper)?o.paper:'grid', open=['open','words','innovo'].includes(P);   // the format chosen on the quotation (Q_PAPERS)
  const big=P==='photo'||P==='words', DZ=P==='innovo'?7:8, LH=P==='innovo'?9:10, plain=P==='words'||P==='innovo';   // photo in its own row; small text; terms without colons
  const head=y0=>{doc.setDrawColor(...grid);if(open){doc.setLineWidth(.5);doc.line(L,y0,R,y0);doc.line(L,y0+20,R,y0+20);font('bold',8.5);['ITEM','DESCRIPTION','UOM','QTY.','UNIT PRICE','TOTAL PRICE'].forEach((t,i)=>doc.text(t,i<2?X[i]+(i?4:6):(X[i]+X[i+1])/2,y0+13.5,{align:i<2?'left':'center'}));return y0+24;}
    doc.setLineWidth(.7);doc.rect(L,y0,R-L,14);font('normal',8);['Item','Description','UOM','QTY.','UNIT PRICE','TOTAL PRICE'].forEach((t,i)=>doc.text(t,i===1?X[1]+3:(X[i]+X[i+1])/2,y0+10,{align:i===1?'left':'center'}));return y0+14;};
  const cols=(y0,y1)=>{doc.setDrawColor(...grid);doc.setLineWidth(.7);X.forEach(x=>doc.line(x,y0,x,y1));};
  const rows=[], heads=o.heads||[], DW=X[2]-X[1]-8;
  const pushHeads=i=>{for(const h of heads.filter(h=>Math.min(h.at,o.lines.length)===i)){font(h.kind==='section'?'bold':'normal',8.3);rows.push({kind:'head',bold:h.kind==='section',lines:fit(h.text,DW)});}};
  o.lines.forEach((l,i)=>{pushHeads(i);const it=item(state,l.sku), code=String(it?.code||'').trim(), name=(code?code+' ':'')+(it?.name||labelOf(state,l.sku));
    const opts=[comboText(state,{...(l.options||{}),...(l.multi||{})}),...Object.entries(l.custom||{}).filter(([,v])=>v).map(([a,v])=>((state.attributes||[]).find(x=>x.id===a)?.name||'')+(String(v)?': '+v:''))].filter(Boolean).join(', ');
    const desc='desc' in l?l.desc:QL.text(l.sku), spec=[opts,desc].filter(Boolean).join('\n');font('bold',8.3);const nl=fit(name,DW);const sl=spec?rich(spec,DW,DZ):[];
    const custom=(photos[i]&&(design==='classic'||l.picPosition||l.picHeight)||sl.length*LH+(photos[i]?160:0)>600)?block(l,photos[i],DW,design==='classic'?'right':'below',design==='classic'?80:big?250:150,DZ):null;
    const ph0=custom?null:photos[i], ph=big?null:ph0, pk=ph?Math.min(DW/ph.w,150/ph.h,1.6):0, list=l.foc?l.list:l.price;
    rows.push({kind:'line',custom,n:i+1,name:nl,spec:sl,ph,pw:ph?ph.w*pk:0,phh:ph?ph.h*pk:0,uom:String(it?.unit||'').replace(/^SET$/i,'Set'),qty:qfmt(l.qty),foc:!!l.foc,unit:list?money(list):'',total:l.foc?'FOC':l.price?whole(round2(l.price*l.qty)):(free?'':'FOC')});
    if(big&&ph0){const k=Math.min(DW*(P==='words'?.6:1)/ph0.w,250/ph0.h,2.5);rows.push({kind:'pic',ln:i,ph:ph0,pw:ph0.w*k,phh:ph0.h*k});}});
  pushHeads(o.lines.length);
  if(P==='specs'&&String(o.specs||'').trim()){const SW=X[2]-L-92, items=[];font('normal',8.3);
    for(const raw of String(o.specs).split('\n')){const m=raw.match(/^\s*([^:]{1,28}):\s*(.*)$/), k=m?m[1].trim():'', v=(m?m[2]:raw).trim();if(!k&&!v)continue;items.push({k,v:v?fit('- '+v,SW):['']});}
    let at=rows.length;for(let i=rows.length-1;i>=0;i--)if(rows[i].kind==='line'&&!rows[i].foc){at=i+1;break;}
    if(items.length)rows.splice(at,0,{kind:'specs',items});}
  const BOT=H-70;y=head(y+2);let top=y;
  for(const r of rows){
    const h=r.custom?r.custom.h+16:r.kind==='pic'?r.phh+16:r.kind==='specs'?24+r.items.reduce((n,x)=>n+x.v.length*10,0):r.kind==='head'?r.lines.length*10.5+10:open?r.name.length*10.5+r.spec.length*LH+16+(r.ph?r.phh+8:0):Math.max(30,r.name.length*10.5+r.spec.length*LH+12+(r.ph?r.phh+8:0));
    if(y+h>BOT-40){if(!open){cols(top,y);doc.line(L,y,R,y);}foot();doc.addPage();y=head(40);top=y;}
    if(r.kind==='specs'){if(!open){cols(top,y);}font('bold',8.3);doc.text('System Specs.',L+4,y+14);doc.text('System Accessories',L+90,y+14);let sy=y+26;
      for(const x of r.items){font('normal',8.3);if(x.k)doc.text(one(x.k,82),L+4,sy);doc.text(x.v,L+90,sy);sy+=x.v.length*10;}
      y+=h;if(!open){doc.setDrawColor(...grid);doc.setLineWidth(.7);X.filter((x,i)=>i!==1).forEach(x=>doc.line(x,y-h,x,y));doc.setLineWidth(.5);doc.line(L,y,R,y);top=y;}continue;}
    if(r.kind==='pic'){try{put(r.ph.data,'JPEG',(X[1]+X[2])/2-r.pw/2,y+8,r.pw,r.phh);shot(r.ln,(X[1]+X[2])/2-r.pw/2,y+8,r.pw,r.phh,r.ph.data);}catch{}y+=h;if(!open){doc.setDrawColor(...grid);doc.setLineWidth(.5);doc.line(L,y,R,y);}continue;}
    if(r.custom){
      r.custom.paint(X[1]+4,y+8);font('bold',8.3);
      [String(r.n),'',r.uom,r.qty,r.unit,r.total].forEach((v,i)=>{if(v)doc.text(v,(X[i]+X[i+1])/2,y+h/2+3,{align:'center'});});
      y+=h;doc.setDrawColor(...grid);doc.line(L,y,R,y);continue;
    }
    if(open&&r.kind==='line'){font('bold',8.5);doc.text(String(r.n),X[0]+6,y+12);doc.text(r.name,X[1]+4,y+12);[[r.uom,2],[r.qty,3],[r.unit,4],[r.total,5]].forEach(([v,i])=>doc.text(v,(X[i]+X[i+1])/2,y+12,{align:'center'}));
      if(r.spec.length)drawRich(r.spec,X[1]+4,y+14+r.name.length*10.5,LH,undefined,DZ);if(r.ph)try{put(r.ph.data,'JPEG',X[1]+4,y+8+r.name.length*10.5+r.spec.length*LH+4,r.pw,r.phh);shot(r.n-1,X[1]+4,y+8+r.name.length*10.5+r.spec.length*LH+4,r.pw,r.phh,r.ph.data);}catch{}
      y+=h;continue;}
    if(r.kind==='head'){font(r.bold?'bold':'normal',8.3);doc.text(r.lines,X[1]+4,y+12);}
    else{font('bold',8.3);doc.text(r.name,X[1]+4,y+12);if(r.spec.length)drawRich(r.spec,X[1]+4,y+12+r.name.length*10.5,LH,undefined,DZ);
      if(r.ph)try{put(r.ph.data,'JPEG',X[1]+4,y+6+r.name.length*10.5+r.spec.length*LH+4,r.pw,r.phh);shot(r.n-1,X[1]+4,y+6+r.name.length*10.5+r.spec.length*LH+4,r.pw,r.phh,r.ph.data);}catch{}
      const cy=y+h/2+3;font('normal',8.3);doc.text(String(r.n),(X[0]+X[1])/2,cy,{align:'center'});doc.text(r.uom,(X[2]+X[3])/2,cy,{align:'center'});doc.text(r.qty,(X[3]+X[4])/2,cy,{align:'center'});
      doc.text(r.unit,(X[4]+X[5])/2,cy,{align:'center'});doc.text(r.total,(X[5]+X[6])/2,cy,{align:'center'});}
    y+=h;doc.setDrawColor(...grid);doc.setLineWidth(.5);if(r.kind==='line')doc.line(L,y,R,y);}
  if(!open){cols(top,y);doc.setLineWidth(.7);doc.line(L,y,R,y);}
  // ---- Sub Total, VAT, Total ----
  const above=P==='innovo'?String(o.specs||'').trim():'';
  if(above){font('bold',8.5);const al=fit(above,R-X[1]-8);y+=14;if(y+al.length*11+70>BOT-40){foot();doc.addPage();y=40;}doc.text(al,X[1]+4,y);y+=(al.length-1)*11-4;}
  if(!free&&open){const sub=salesTotal(o), vat=salesVat(o), all=round2(sub+vat);y+=10;if(y+64>BOT-40){foot();doc.addPage();y=40;}
    doc.setDrawColor(...grid);doc.setLineWidth(.5);doc.line(L,y,R,y);
    [['Sub Total',fmt2(sub)],['VAT 5%',fmt2(vat)],['Total Price AED',fmt2(all),1]].forEach(([k,v,b],i)=>{const ty=y+13+i*15;font(b?'bold':'normal',9);doc.text(k,(X[3]+X[5])/2,ty,{align:'center'});doc.text(v,R-4,ty,{align:'right'});
      if(b&&plain){font('bold',8.5);doc.text(one(AED_WORDS(all),X[3]-L-20),(L+X[3])/2,ty,{align:'center'});}});
    y+=50;doc.line(L,y,R,y);}
  if(!free&&!open){const sub=salesTotal(o), vat=salesVat(o), all=round2(sub+vat), lines=[['Sub Total',fmt2(sub)],['VAT 5%',fmt2(vat)],['Total (AED)',fmt2(all),1]];
    if(y+lines.length*16>BOT-40){foot();doc.addPage();y=40;}
    const y0=y;lines.forEach(([t,v,b])=>{doc.setDrawColor(...grid);doc.rect(X[2],y,X[5]-X[2],16);doc.rect(X[5],y,X[6]-X[5],16);font(b?'bold':'normal',8.5);doc.text(t,(X[2]+X[5])/2,y+11,{align:'center'});doc.text(v,X[6]-4,y+11,{align:'right'});y+=16;});
    doc.rect(L,y0,X[2]-L,y-y0);font('bold',8,ink);doc.text(fit(AED_WORDS(all),X[2]-L-12),L+6,y0+12);}
  y+=26;
  // ---- terms, the stamp and the signature ----
  const loc=[site?.city,site?.address].find(Boolean), terms=[['Payments',o.terms||'To be discussed'],['Delivery',o.due?fmtDate(o.due):'To be discussed'],o.valid?['Validity','Until '+fmtDate(o.valid)]:null,loc?['Location',loc]:null,
    ['Pricing','This price will be considered only for this job mentioned quantity'],['3rd Party','Any additional certificate required rather than mentioned to be charged on contractor'],
    ['Scope','Supply of '+(group?group.toLowerCase():'the items')+' to customer as mentioned above'],o.notes?['Notes',o.notes]:null].filter(Boolean);
  font('normal',8.3);const tl=terms.map(([k,v])=>[k,fit(v,R-L-100-150)]), need=16+tl.reduce((n,t)=>n+t[1].length*12,0);
  if(y+Math.max(need,110)>BOT){foot();doc.addPage();y=50;}
  font('bold',8.5);doc.text('TERMS, AND CONDITIONS',L,y);let ty=y+15;
  for(const [k,v] of tl){font('normal',8.3);doc.text(k,L,ty);if(!plain)doc.text(':',L+95,ty);doc.text(v,L+100,ty);ty+=v.length*12;}
  if(!plain){seal('stamp',stamp,R-150,y-14,105,105);seal('sign',sign,R-95,y+20,95,62);}   // the Innovo samples (Q918, Q923) have no stamp
  return finish();
}
/* ================= Send ================= */
const isMail=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v||'');
/* what was typed is an email address or a phone number */
function sendTyped(w){w=String(w||'').trim();return isMail(w)?{name:w,email:w.toLowerCase(),phone:''}:/^\+?[\d\s()-]{8,20}$/.test(w)&&waNumber(w).length>=8?{name:w,email:'',phone:w}:null;}
/* everybody a document can go to: the customer (or vendor) and his people first, then the others */
function sendPeople(party){
  const [t,id]=party||[], out=[], put=(r,t2)=>{const list=companyContacts(r), p=t2==='customers'?crmPerson(r):{phone:r.phone||'',email:r.email||''};out.push({name:r.name,email:p.email,phone:p.phone||p.mobile||'',id:r.id});for(const c of list)if(c.name&&(c.email||c.phone||c.mobile))out.push({name:r.name+', '+c.name,email:c.email||'',phone:c.phone||'',mobile:c.mobile||''});};
  const r=t&&get(state,t,id);if(r)put(r,t);for(const x of t==='customers'?coRows():seen(roleRows(state,t)).filter(y=>y.active!==false))if(x.id!==id)put(x,t);return out;
}
function sendInfo(kind,a,b){
  if(kind==='sales'){const o=get(state,'sales',a), c=get(state,'partners',o?.partnerId);if(!o)return null;
    const draft=o.status==='Draft', r=reqOf(o), ref=draft?r?.ref:o.reference, w=draft?'Quotation':'Order', sum=salesTotal(o)?round2(salesTotal(o)+salesVat(o)):0;
    return {ref:o.no,party:['customers',o.partnerId],c,who:saleContact(o),word:w,file:docFile(w,o.no),pdf:()=>salesOrderPDF(a),
      text:'Your '+(draft?'quotation ':'order ')+o.no+(ref?' (with reference: '+ref+')':'')+(sum?' amounting in '+fmt2(sum)+' AED':'')+(draft?' is ready for review.':' has been confirmed.\nThank you for your trust!')};}
  if(kind==='purchases'){const p=get(state,'purchases',a), c=get(state,'partners',p?.partnerId);
    return p&&{ref:p.no,party:['suppliers',p.partnerId],c,word:'Purchase Order',file:docFile('Purchase Order',p.no),pdf:()=>recordPDF('purchases',a),text:'Here is our purchase order '+p.no+'. Please confirm that you received it.'};}
  if(kind==='invoice'){const o=get(state,'sales',a), inv=o?.invoices?.find(i=>i.id===b), c=get(state,'partners',o?.partnerId);
    return inv&&{ref:inv.no,party:['customers',o.partnerId],c,who:contactFor(c,'invoice'),word:'Invoice',file:docFile('Invoice',inv.no),pdf:()=>invoicePDF(a,b),
      text:'Here is your invoice '+inv.no+' (with reference: '+(o.reference||o.no)+') amounting in '+aed(invTotal(inv))+' AED.'+(invDue(inv)<=0.005?' This invoice is already paid.':inv.due?' Please pay it before '+fmtDate(inv.due)+'.':'')};}
  if(kind==='statement'){const c=get(state,a,b), [from,to]=STMT_RANGE;
    return c&&{ref:'Statement '+(c.short||c.name),party:[a,b],c,who:a==='customers'?contactFor(c,'invoice'):null,word:'Statement of Account',file:docFile('Statement',c.short||c.name),pdf:()=>statementPDF(a,b,from,to),text:'Here is your statement of account '+(from?'from '+fmtDate(from)+' ':'')+'up to '+fmtDate(to)+'.'};}
}
const docFile=(w,no)=>w+' - '+String(no||'').replace(/[\\/:*?"<>|]+/g,'_')+'.pdf';
function sendDoc(kind,a,b){
  const x=sendInfo(kind,a,b), sale=kind==='sales'&&get(state,'sales',a);if(!x)return toast('This document no longer exists.','warn');
  if(sale&&qStage(sale)==='Request')return toast('Type the prices first, then send it.','warn');
  if(sale&&sale.status==='Draft'){const ls=sale.lines.filter(l=>!l.foc);if(!sale.lines.length)return toast('Add a product before you send the quotation.','warn');if(!ls.length)return toast('Add a product before you send the quotation.','warn');
    if(!(ls.every(l=>l.price>0)||ls.every(l=>!l.price)))return toast('Some lines have a price and some do not. Price every line, or tick “Materials only” under Other Info.','warn');}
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
    let web=null;if(online){if(link&&msg.includes(link)){web={at:now(),...Web.sheet(get(state,'sales',a))};if(pdf)try{const id=await Web.file(x.pdf);if(id)web.file=id;}catch(e){console.warn(e);}}}
    await commit(s=>{s.sendLog=s.sendLog||[];s.sendLog.push({id:key(),doc:kind,ref:x.ref,partnerId:x.party[1],channel:ch,to:names.slice(0,120),at:now(),by:whoami()});
      if(s.sendLog.length>3000)s.sendLog=s.sendLog.slice(-3000);
      const o=kind==='sales'&&get(s,'sales',a);if(!o||o.status!=='Draft')return;
      const note={channel:ch,to:names.slice(0,120),...(cc.length&&!wa?{cc:cc.join(', ').slice(0,200)}:{}),subject:wa?'':subject,text:msg.slice(0,1500),...(pdf?{file:x.file}:{})};
      const again=qStage(o)==='Sent', rev=again?qRev(o)-1:qRev(o);   // sent again without a change: the same revision
      o.talks=[...(o.talks||[]).slice(-250),{kind:'sent',rev,...note,total:round2(salesTotal(o)),
        lines:o.lines.map(l=>({sku:l.sku,qty:l.qty,price:l.price||0,...(l.options?{options:l.options}:{}),...(l.multi?{multi:l.multi}:{})})),...(again?{again:true}:{}),at:now(),by:whoami()}];
      o.stage='Sent';if(web)o.web=web;else if(online)delete o.web;});
    return sale&&sale.status==='Draft'?'Quotation sent.':x.word+' sent.';
  },{text:'Send',page:false,cancel:'Discard',size:'lg sdw-modal'});
  /* a quotation: the message gets the link where the customer accepts it */
  const online=sale?.status==='Draft'&&Web.on()&&!CLOUD.demo;let link='';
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
  if(online){send.disabled=w.disabled=true;Web.ask(a).then(l=>{link=l;const m=form.elements.msg, end='\n\nDo not hesitate';if(l)m.value=m.value.includes(end)?m.value.replace(end,'\n\nSee it and accept it here:\n'+l+end):m.value+'\n\nSee it and accept it here:\n'+l;}).finally(()=>{send.disabled=w.disabled=false;});}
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
    for(const p of inv.payments||[]){if(p.reverses!=null){push(p.at,p.by,'Payment of '+aed(-p.amount)+' AED reversed · '+p.reason+(p.note?': '+p.note:''));continue;}
      push(p.at,p.by,'Payment of '+aed(p.amount)+' AED · '+p.method+(p.ref?' '+p.ref:''));push(p.reconciledAt,p.reconciledBy,'In Payment → Paid (Payment Status)');}
    for(const m of state.sendLog||[])if(inv.no&&m.ref===inv.no)push(m.at,m.by,'Sent by '+(m.channel==='whatsapp'?'WhatsApp':'email')+' to '+m.to,'mail');
    return out;}
};
async function invoicePost(salesId,invId){
  let no;try{await commit(s=>{const {inv}=findInvoice(s,salesId,invId);need(inv.status==='Draft','This invoice is no longer a draft.');need(inv.lines.length&&invTotal(inv)>0,'Type a unit price first.');
    no=inv.no=nextInvoiceNo(s,inv.date);inv.status='Posted';inv.postedAt=now();inv.postedBy=whoami();AMBS_BOOKS.seal(s,get(s,'sales',salesId),inv);});}catch(e){return toast(e.message,'bad');}
  invoiceView(salesId,invId);toast('Invoice '+no+' confirmed.','ok');
}
function invoiceView(salesId,invId){
  const o=get(state,'sales',salesId), inv=o?.invoices?.find(i=>i.id===invId);
  if(!inv){if(App.recordRendering)throw Error('gone');return toast('This invoice no longer exists.','warn');}
  if(!App.recordRendering){document.querySelectorAll('.modal-back').forEach(b=>closeModal(b));Mobile.closeMore();_odTab='';App.editing=false;App.show(App.route==='invoices'?'invoices':'sales','invoiceView',salesId,invId);App.render();scrollTo(0,0);return;}
  const a=escapeArg(salesId)+','+escapeArg(invId), st=invState(inv), draft=inv.status==='Draft', edit=draft&&!isSalesman(), free=edit&&!inv.down&&!inv.deduct, c=get(state,'partners',o.partnerId), posted=inv.status==='Posted', due=invDue(inv);
  const ok=(t,act)=>okBtn(t,act).replace('btn-sm',''), pv=ok('Preview',`PdfMode.view();invoicePDF(${a})`);
  const acts=isSalesman()?[pv]:draft?[button('Confirm',`invoicePost(${a})`,'btn-primary'),pv,button('Cancel',`invoiceCancel(${a})`).replace('<button ','<button data-keep ')]:
    posted?[due>0.005?button('Register payment',`invoicePay(${a})`,'btn-primary'):'',invPending(inv)?button('Reconcile',`invoiceReconcile(${a})`,due>0.005?'':'btn-primary'):'',button('Send',`sendDoc('invoice',${a})`),ok('Download',`PdfMode.dl();invoicePDF(${a})`),pv,AMBS_BOOKS.openPays(inv).length?'':button('Cancel invoice',`invoiceCancel(${a})`).replace('<button ','<button data-keep ')]:[pv];
  const gear=odGear([free?['Invoice what was delivered',`InvPage.delivered(${a})`]:0,free?['Edit all lines',`invoiceEdit(${a})`]:0]);
  const date=(l,n,v)=>odF(l,edit?odIn(l,n,v,{type:'date'}):`<span>${esc(v?fmtDate(v):'')}</span>`), rows=invPrint(o,inv), u=r=>r.unit?' '+esc(r.unit):'';
  const site=get(state,'locations',o.siteId), addr=invoiceTo(o,c)||c?.address||[site?.name,site?.address].filter(Boolean).join(', ');
  const lines=`<table class="od-lines iv-lines"><thead><tr><th>Product</th><th class="num">Quantity</th><th class="num">Unit price</th><th>Taxes</th><th class="num">Amount</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="od-p"><b>${esc([r.code,r.name].filter(Boolean).join(' · '))}</b>${r.more?`<small>${esc(r.more)}</small>`:''}</td>
      <td class="num" data-h="Quantity">${free?`<input class="inp" name="q${r.i}" aria-label="Quantity" type="number" min="0" step="any" value="${esc(r.qty)}">`:esc(qfmt(r.qty))+u(r)}</td><td class="num" data-h="Unit price">${free?`<input class="inp" name="p${r.i}" aria-label="Unit price" type="number" min="0" step="0.01" value="${esc(r.price)}">`:aed(r.price)}</td><td data-h="Taxes">${inv.vat?nfmt(inv.vat,2)+'%':''}</td><td class="num" data-h="Amount">${aed(r.amount)}</td></tr>`).join('')}</tbody></table>
    <div class="od-foot"><div></div><dl class="od-total"><div><dt>Untaxed amount</dt><dd>${aed(invSub(inv))} AED</dd></div><div><dt>VAT ${nfmt(inv.vat,2)}%</dt><dd>${aed(invVat(inv))} AED</dd></div><div class="sum"><dt>Total</dt><dd>${aed(invTotal(inv))} AED</dd></div>
      ${(inv.payments||[]).map((p,i)=>`<div class="iv-paid"><dt>${p.reverses!=null?'Reversed':'Paid'} on ${esc(fmtDate(p.date))}${p.reverses!=null?' · '+esc(p.reason):''} ${isSalesman()?'':payReverseBtn('invoice',salesId,invId,inv,p,i)}</dt><dd>${aed(p.amount)} AED</dd></div>`).join('')}<div class="iv-due"><dt>Amount Due</dt><dd>${aed(due)} AED</dd></div></dl></div>`;
  const acc=k=>k+' '+(ACC_BASE.find(x=>x[0]===k)?.[1]||''), J=[['1200',invTotal(inv),0],['4000',0,invSub(inv)],...(invVat(inv)?[['2200',0,invVat(inv)]]:[])];
  const items=`<table class="od-lines iv-lines"><thead><tr><th>Account</th><th class="num">Debit</th><th class="num">Credit</th></tr></thead><tbody>${J.map(([k,d,cr])=>`<tr><td class="od-p">${esc(acc(k))}</td><td class="num" data-h="Debit">${aed(d)}</td><td class="num" data-h="Credit">${aed(cr)}</td></tr>`).join('')}</tbody></table>${draft?'<p class="od-new">In the books after Confirm.</p>':''}`;
  const info=`<div class="od-cols"><div>${odF('Customer Reference',`<span>${esc(o.reference||'')}</span>`)}${odF('Salesperson',`<span>${esc(o.salesperson||ownerLabel(crmOwnerOf(o))||'')}</span>`)}</div><div>${odF('VAT %',edit?odIn('VAT %','vat',inv.vat,{type:'number',extra:'min="0" max="100" step="any"'}):`<span>${nfmt(inv.vat,2)}</span>`)}${odF('Customer TRN',`<span>${esc(c?.trn||'')}</span>`)}</div></div>`;
  const ribbon=posted&&st!=='Not paid'?`<span class="od-ribbon is-${st==='Paid'?'won':'pay'}">${esc(st)}</span>`:inv.status==='Cancelled'?'<span class="od-ribbon is-lost">Cancelled</span>':'';
  const body=`<div class="co-smart-row"><button type="button" data-ok class="co-smart" onclick="pipeOpen('sales',${escapeArg(salesId)})">${ic('invoice')}<span><b>1</b><small>Sale Order</small></span></button></div>
    <form class="od-form od-inv" autocomplete="off" onsubmit="return false"><div class="erp-error" role="alert"></div>${ribbon}<p class="iv-kind">${inv.down?'Down payment invoice':'Customer Invoice'}</p><h1 class="od-no">${esc(inv.no||'Draft')}</h1>
    <div class="od-cols"><div>${odF('Customer',c?`<button type="button" data-ok class="link-btn" onclick="App.go('customers');masterView('customers',${escapeArg(c.id)})"><b>${esc(c.name)}</b></button>`:'—','is-main')}${addr?`<p class="od-addr">${esc(addr)}</p>`:''}</div>
      <div>${date('Invoice Date','date',inv.date)}${date('Due Date','due',inv.due)}${odF('Payment Terms',`<span>${esc(o.terms||'')}</span>`)}</div></div>${odTabs([['lines','Invoice Lines',lines],['items','Journal Items',items],['info','Other Info',info]])}</form>`;
  const chat=`<div class="od-cb">${isSalesman()||!posted?'':`<button type="button" class="btn btn-sm btn-primary" onclick="sendDoc('invoice',${a})">Send message</button>`}</div><div class="od-log">${Chat.rows(InvPage.story(o,inv))}</div>`;
  const view=odPage(inv.no||'Draft invoice',[acts.filter(Boolean).join(''),odSteps([['Draft','Draft'],['Posted','Posted']],inv.status)],body,gear,chat), form=view.querySelector('.od-inv');
  form.addEventListener('change',e=>{if(e.target.name)InvPage.field(salesId,invId,e.target);});form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();e.target.blur();}});
  return view;
}
