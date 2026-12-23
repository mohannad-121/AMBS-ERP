/* Photos, stamps and signatures on the live paper of a quotation (Dec 2026, the owner): like editing a PDF, but for pictures.
   Drag a picture to move it anywhere on its page; drag a corner to make it bigger or smaller (it keeps its shape).
   A photo that is moved leaves its line and stays where it was put (↩ puts it back). A photo made bigger or smaller on its
   line stays on its line (the Picture height of the line changes with it).
   "+" next to a stamp or a signature adds another one: the same picture or another uploaded one. × removes it.
   The last size changed (photo, stamp or signature) is the size of the next one: a new stamp, signature or line photo.
   Places are kept in PDF points: line.at = {p, x, y, w}; quotation.marks = [{k:'stamp'|'sign', src?, p, x, y, w}].
   The quotation paper draws them (quotationPaper in send.js, which also says where every picture landed: QPAPER.last). */
'use strict';
const QPlace={
  KEY:'ambs-qsize',
  size(){try{return Math.max(0,Number(localStorage.getItem(this.KEY))||0);}catch{return 0;}},
  remember(w){if(w>=8)try{localStorage.setItem(this.KEY,String(Math.round(w)));}catch{}},
  r1:v=>Math.round(v*10)/10,
  /* a place as it may be stored */
  spot(a){if(!a||typeof a!=='object')return null;const n=v=>Number.isFinite(+v)&&v!==''&&v!==null;
    if(!n(a.p)||!n(a.x)||!n(a.y)||!n(a.w))return null;const c=(v,lo,hi)=>Math.min(hi,Math.max(lo,+v));
    return {p:Math.round(c(a.p,1,20)),x:this.r1(c(a.x,-300,900)),y:this.r1(c(a.y,-300,1200)),w:this.r1(c(a.w,8,600))};},
  json(v){try{return v?this.spot(JSON.parse(v)):null;}catch{return null;}},
  clean(list){return (Array.isArray(list)?list:[]).slice(0,12).map(m=>{const s=this.spot(m);if(!s||!['stamp','sign'].includes(m?.k))return null;
    return {k:m.k,...(m.src&&validImage(m.src)&&m.src.length<300000?{src:m.src}:{}),...s};}).filter(Boolean);},

  /* ---- the frames on the pages ---- */
  wrap(pages,info,edit){
    if(!info)return pages;
    const seals=info.log.filter(e=>e.k!=='photo');seals.forEach((e,i)=>{if(e.i==null)e.i=i;});   // the default stamp and signature are the first marks
    return pages.map((c,i)=>{const pg=document.createElement('div');pg.className='qpg';pg.append(c);
      if(edit)for(const e of info.log)if(e.page===i+1)pg.append(this.box(e,info));
      return pg;});
  },
  box(e,info){
    const b=document.createElement('div'), pc=(v,of)=>(v/of*100)+'%', what=e.k==='photo'?'photo':e.k==='stamp'?'stamp':'signature';
    b.className='qbox';b.dataset.k=e.k;
    Object.assign(b.style,{left:pc(e.x,info.W),top:pc(e.y,info.H),width:pc(e.w,info.W),height:pc(e.h,info.H)});
    b.title='Drag to move the '+what+' · drag a corner to make it bigger or smaller';
    b.innerHTML=(e.src?`<img src="${e.src}" alt="" draggable="false">`:'')+['nw','ne','sw','se'].map(c=>`<i data-c="${c}" aria-hidden="true"></i>`).join('')+(e.k==='photo'?
      (e.free?`<button type="button" class="qbox-b" data-a="back" title="Back on its line" aria-label="Put the photo back on its line">↩</button>`:''):
      `<button type="button" class="qbox-b qbox-add" data-a="add" title="Add another ${what}" aria-label="Add another ${what}">+</button><button type="button" class="qbox-b qbox-x" data-a="del" title="Remove this ${what}" aria-label="Remove this ${what}">×</button>`);
    b.addEventListener('click',ev=>{ev.stopPropagation();const a=ev.target.closest('[data-a]')?.dataset.a;if(a==='back')this.back(e);if(a==='del')this.del(e,info);if(a==='add')this.menu(b,e,info);});
    b.addEventListener('keydown',ev=>ev.stopPropagation());
    b.addEventListener('pointerdown',ev=>this.grab(ev,b,e,info));
    return b;
  },
  grab(ev,b,e,info){
    if(ev.button||ev.target.closest('button,.qbox-menu'))return;
    ev.preventDefault();ev.stopPropagation();
    const pg=b.parentNode, c=ev.target.dataset?.c||'', r0={x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight}, ratio=r0.h/Math.max(1,r0.w), sx=ev.clientX, sy=ev.clientY;
    let moved=false;try{b.setPointerCapture(ev.pointerId);}catch{}b.classList.add('is-on');
    const move=m=>{const dx=m.clientX-sx, dy=m.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;if(!moved)return;let {x,y,w,h}=r0;
      if(c){w=Math.max(14,r0.w+(c.includes('e')?dx:-dx));h=w*ratio;if(c.includes('w'))x=r0.x+r0.w-w;if(c.includes('n'))y=r0.y+r0.h-h;}
      else{x=r0.x+dx;y=r0.y+dy;}
      const W=pg.clientWidth, H=pg.clientHeight;x=Math.min(Math.max(x,-w/2),W-w/2);y=Math.min(Math.max(y,-h/2),H-h/2);
      Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});};
    const up=()=>{b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);b.classList.remove('is-on');
      if(!moved)return;const k=info.W/pg.clientWidth;
      this.put(e,{p:e.page,x:b.offsetLeft*k,y:b.offsetTop*k,w:b.offsetWidth*k,h:b.offsetHeight*k},c?'size':'move',info);};
    b.addEventListener('pointermove',move);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  },
  /* draw the paper now (not after the typing pause): the text around a moved photo follows at once */
  now(){Quo.touch();clearTimeout(Quo.pt);Quo.paper();},
  row(e){const f=Quo.form();return f?Quo.rows(f)[e.row]:null;},
  put(e,box,how,info){
    if(how==='size')this.remember(box.w);
    if(e.k==='photo'){const tr=this.row(e);if(!tr)return;
      if(how==='move'||e.free)tr.querySelector('[data-qat]').value=JSON.stringify(this.spot(box));
      else this.height(tr,box.h);
    }else{const list=this.marks(info), m=list[e.i];if(!m)return;Object.assign(m,this.spot(box));this.set(list);}
    this.now();
  },
  /* the Picture height of a line, in screen pixels (1 px = 0.75 point) */
  height(tr,pt){const s=tr.querySelector('[data-auto-height]');if(!s)return;const px=Math.min(320,Math.max(24,Math.round(pt/.75)));
    s.value=px;s.dataset.autoHeight='0';const o=s.closest('label')?.querySelector('output');if(o)o.textContent=px+' px';},
  back(e){const tr=this.row(e);if(!tr)return;tr.querySelector('[data-qat]').value='';this.now();},
  marks(info){return Array.isArray(Quo.d?.marks)?Quo.d.marks.map(m=>({...m})):info.log.filter(x=>x.k!=='photo').map(x=>({k:x.k,p:x.page,x:this.r1(x.x),y:this.r1(x.y),w:this.r1(x.w)}));},
  set(list){Quo.d={...Quo.d,marks:this.clean(list)};},
  del(e,info){const list=this.marks(info);list.splice(e.i,1);this.set(list);this.now();},
  /* "+": the same picture again, or another one */
  menu(b,e,info){
    b.querySelector('.qbox-menu')?.remove();const what=e.k==='stamp'?'stamp':'signature', m=document.createElement('div');m.className='qbox-menu';
    m.innerHTML=`<button type="button" data-m="same">Same ${what}</button><label>Another ${what}…<input type="file" accept="image/png,image/jpeg,image/webp" hidden></label>`;
    m.addEventListener('pointerdown',ev=>ev.stopPropagation());
    m.addEventListener('click',ev=>{ev.stopPropagation();if(ev.target.closest('[data-m=same]')){m.remove();this.add(e,info,null);}});
    m.querySelector('input').addEventListener('change',async ev=>{const f=ev.target.files?.[0];m.remove();if(!f)return;
      try{this.add(e,info,await this.read(f));}catch(x){toast(x.message||'The picture could not be read.','bad');}});
    b.append(m);setTimeout(()=>document.addEventListener('pointerdown',function off(ev){if(!m.contains(ev.target)){m.remove();document.removeEventListener('pointerdown',off);}}),0);
  },
  add(e,info,src){const list=this.marks(info), base=list[e.i];if(!base)return;
    const w=Math.min(this.size()||base.w,info.W-20), inside=(v,size,of)=>Math.max(10,Math.min(v,of-size-10));   // the new one stays on the page
    list.push({k:base.k,...(src?{src}:base.src?{src:base.src}:{}),p:base.p,x:inside(base.x+18,w,info.W),y:inside(base.y+18,w,info.H-60),w});this.set(list);this.now();},
  /* a picture of a stamp or signature: small, transparent parts kept */
  async read(f){need(/^image\/(png|jpeg|webp)$/.test(f.type),'Use a PNG, JPEG or WebP picture.');
    const src=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(f);});
    const img=new Image();img.src=src;await img.decode();const k=Math.min(1,360/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const url=c.toDataURL('image/png');need(url.length<300000,'Choose a smaller picture.');return url;},
  /* when every stamp or signature was removed: a slim bar to put one back */
  bar(box,info){box.querySelector('.qp-add')?.remove();
    if(!info||!Quo.form()||!Array.isArray(Quo.d?.marks))return;const lay=DocLook.trial||SET.doc||{};
    const miss=[['stamp','Stamp'],['sign','Signature']].filter(([k])=>validImage(lay[k])&&!Quo.d.marks.some(m=>m.k===k));if(!miss.length)return;
    const el=document.createElement('div');el.className='qp-add';
    el.innerHTML=miss.map(([k,t])=>`<button type="button" class="btn btn-sm" data-k="${k}">+ ${t}</button>`).join('');
    el.addEventListener('click',ev=>{ev.stopPropagation();const k=ev.target.closest('[data-k]')?.dataset.k;if(!k)return;
      const pages=box.querySelectorAll('.qpg').length||1, w=Math.min(this.size()||(k==='stamp'?105:95),info.W-20);
      this.set([...Quo.d.marks,{k,p:pages,x:Math.max(10,info.W-w-40),y:Math.min(620,info.H-w-80),w}]);this.now();});
    box.prepend(el);},
  /* a new photo on a line takes the last size */
  fitNew(tr,src){const w=this.size();if(!w||!src||!validImage(src))return;
    const img=new Image();img.onload=()=>{if(img.naturalWidth){this.height(tr,w*img.naturalHeight/img.naturalWidth);Quo.touch();}};img.src=src;},
  /* the Picture height slider changed: its width is the last size too */
  fromSlider(s){const img=s.closest('tr')?.querySelector('.ql-up img');if(img?.naturalWidth)this.remember(s.value*.75*img.naturalWidth/img.naturalHeight);}
};
