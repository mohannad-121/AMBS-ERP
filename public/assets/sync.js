/* AMBS real time (Dec 2026): every open AMBS page shows what somebody else just saved, without refreshing.
   The server sends a tiny signal on the private channel after every save (no data in it, members only). The page then asks the server for
   the newest workspace, which the server already limits to what this person may see, and draws again only when something on the screen
   is different. A form, a search or a drag in progress is never disturbed: the new data waits until it is finished.
   Backup: a question every 2 minutes while the channel is open, every 20 seconds while it is not. */
'use strict';
const Sync={
  timer:null,wait:null,busy:false,again:false,late:false,typed:0,down:false,drawing:false,at:null,feed:[],up:false,
  on(){return typeof CLOUD!=='undefined'&&typeof state!=='undefined'&&!!state&&(CLOUD.demo||!!CLOUD.session);},
  start(){
    if(this.timer||!this.on())return;
    this.at=new Date();
    this.timer=setInterval(()=>{const gap=CLOUD.demo||this.up?120000:20000;if(Date.now()-(this.asked||0)>=gap)this.soon(0);},10000);
    document.addEventListener('input',e=>{if(e.isTrusted)this.typed=Date.now();},true);
    document.addEventListener('pointerdown',()=>{this.down=true;},true);
    for(const t of ['pointerup','pointercancel','blur'])window.addEventListener(t,()=>{this.down=false;},true);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){Realtime.connect();this.soon(0);}});
    window.addEventListener('online',()=>{Realtime.connect();this.soon(0);});
    window.addEventListener('offline',()=>this.light(false));
    if(CLOUD.demo)DEMO_STORE.heard(()=>this.soon());else Realtime.connect();
  },
  /* something was saved somewhere: look in a moment (several signals together are one look) */
  soon(ms=250){if(!this.on())return;if(this.wait&&ms)return;clearTimeout(this.wait);this.wait=setTimeout(()=>{this.wait=null;this.look();},document.visibilityState==='visible'?ms:Math.max(ms,4000));},
  /* a form or a small window just closed: show what waited behind it */
  free(){if(this.late&&!this.drawing)this.soon(60);},
  /* is the person in the middle of something a new drawing would disturb? */
  inForm(){return App.editing||[...document.querySelectorAll('.modal-back')].some(b=>b.querySelector('form,textarea,select,input:not([type=hidden])'))||
    [...document.querySelectorAll('#view form')].some(f=>[...f.elements].some(i=>i.type==='file'?i.files.length:i.type==='checkbox'||i.type==='radio'?i.checked!==i.defaultChecked:i.tagName==='SELECT'?[...i.options].some(o=>o.defaultSelected)&&!i.selectedOptions[0]?.defaultSelected:'defaultValue' in i&&i.value!==i.defaultValue));},
  inHand(){
    if(document.visibilityState!=='visible')return false;
    return this.down||Date.now()-this.typed<3000||Pipe.drag||!!document.querySelector('#view .o-sdrop:not([hidden]),details.o-gear[open],.m-more,.m-searching,#o-gs-results:not([hidden]),.img-viewer,.pdfv')||
      [...document.querySelectorAll('#view input[type=file]')].some(i=>i.files?.length)||!getSelection().isCollapsed&&!!document.getElementById('view')?.contains(getSelection().anchorNode);
  },
  async look(){
    if(this.busy){this.again=true;return;}
    if(this.inForm()){this.late=true;return;}   // free() comes back here
    if(this.inHand()){this.soon(1200);return;}
    this.busy=true;this.asked=Date.now();
    try{
      if(!CLOUD.stale){const r=await CLOUD.raw('GET',null,'?rev='+(CLOUD.rev||0));if(r?.unchanged){this.late=false;this.at=new Date();return;}}
      if(this.inForm()){this.late=true;return;}
      const before=state;
      await refreshCloudWorkspace(false);
      this.late=false;this.at=new Date();
      this.tell(before,state);this.draw();
    }catch(e){
      if(e.status===403&&/does not have AMBS access/.test(e.message)){CLOUD.forget();location.reload();return;}   // the account was switched off
      console.warn('live',e.message);
    }finally{this.busy=false;if(this.again){this.again=false;this.soon();}}
  },

  /* ---- the screen ---- */
  /* the same box in the new drawing: by its names and its place among the boxes with those names */
  key(el,root){const sig=x=>[x.tagName,x.type||'',x.id,x.name||'',x.getAttribute('aria-label')||'',x.placeholder||''].join('|'), s=sig(el);
    return s+'#'+[...root.querySelectorAll(el.tagName)].filter(x=>sig(x)===s).indexOf(el);},
  draw(){
    if(!this.on()||['steel','market','prodcalc','prodcalc-new','nesting'].includes(App.route))return;   // calculators keep what was typed
    if(this.inForm()||this.inHand()){this.late=true;return this.soon(1200);}
    const old=document.getElementById('view'), y=scrollY, sig=App.sig, rec=JSON.stringify(App.record), route=App.route;
    const act=old.contains(document.activeElement)?document.activeElement:null, focus=act&&act!==old?{k:this.key(act,old),a:act.selectionStart,b:act.selectionEnd}:null;
    const typed=[...old.querySelectorAll('input,textarea')].filter(i=>!/^(checkbox|radio|file|hidden|button|submit)$/.test(i.type)&&i.value!==i.defaultValue).map(i=>[this.key(i,old),i.value]);
    const moved=[...old.querySelectorAll('*')].filter(x=>x.scrollTop||x.scrollLeft).map(x=>[this.path(x,old),x.className,x.scrollTop,x.scrollLeft]);
    const lists=[...old.querySelectorAll('.card')], open=[...old.querySelectorAll('details')].map(d=>d.open), maps=[...old.querySelectorAll('[data-driver-live][data-ready]')];
    const fresh=this.drawn=old.cloneNode(false);fresh.style.minHeight=old.offsetHeight+'px';
    old.removeAttribute('id');old.before(fresh);old.style.display='none';
    this.drawing=true;
    try{App.render();}catch(e){fresh.remove();old.id='view';old.style.display='';this.drawing=false;throw e;}
    this.drawing=false;
    if(App.sig===sig&&App.route===route&&JSON.stringify(App.record)===rec){   // nothing on this page changed
      fresh.replaceChildren();fresh.remove();old.id='view';old.style.display='';
    }else{
      for(const m of maps){const now=[...fresh.querySelectorAll('[data-driver-live]')].find(x=>x.dataset.driverLive===m.dataset.driverLive);if(now)now.replaceWith(m);}   // a live map keeps its zoom
      const cards=[...fresh.querySelectorAll('.card')];
      const name=(l,c)=>{const t=x=>x.querySelector('.card-title')?.textContent||x.dataset.noun||'';return t(c)+'#'+l.filter(x=>t(x)===t(c)).indexOf(c);}, kept=new Map(lists.filter(c=>c._ls).map(c=>[name(lists,c),c._ls]));
      if(kept.size)for(const c of cards){const ls=kept.get(name(cards,c));if(ls)c._ls=ls;}
      old.remove();
      const all=[...fresh.querySelectorAll('details')];if(all.length===open.length)all.forEach((d,i)=>{d.open=open[i];});
      queueMicrotask(()=>{   // the search boxes and list tools are ready now
        const at=new Map([...fresh.querySelectorAll('input,textarea,select,button,a')].map(i=>[this.key(i,fresh),i]));
        for(const [k,v] of typed){const i=at.get(k);if(i&&i.value!==v)i.value=v;}
        for(const c of cards){const ls=c._ls;if(!ls||!(ls.facets?.length||ls.q||ls.live||ls.status||ls.group||ls.sort||ls.page))continue;
          const page=ls.page;c.querySelectorAll('.o-facet').forEach(b=>b.classList.toggle('on',b.dataset.v===ls.status));
          const g=c.querySelector('.o-groupby');if(g)g.value=ls.group;c._osApply?.();ls.page=page;if(c.querySelector('.tbl tbody'))applyList(c);}
        for(const [p,cls,top,left] of moved){const x=p.reduce((n,i)=>n?.children[i],fresh);if(x&&x.className===cls){x.scrollTop=top;x.scrollLeft=left;}}
        const f=focus&&at.get(focus.k);if(f){f.focus({preventScroll:true});try{if(focus.a!=null)f.setSelectionRange(focus.a,focus.b);}catch{}}
        scrollTo(0,y);requestAnimationFrame(()=>{fresh.style.minHeight='';});
      });
    }
    scrollTo(0,y);
    this.pops();this.light();
  },
  path(x,root){const p=[];for(;x!==root;x=x.parentElement)p.unshift([...x.parentElement.children].indexOf(x));return p;},
  /* an open window that only shows a record (project, invoice, trip…) shows the new data too */
  pops(){
    const b=[...document.querySelectorAll('.modal-back')].pop(), v=b?._live;if(!v)return;
    const body=b.querySelector('.modal-body'), top=body?.scrollTop||0, n=_modalStack;
    this.drawing=true;
    try{v.run();}catch(e){console.warn('live window',e.message);}
    this.drawing=false;
    const now=[...document.querySelectorAll('.modal-back')].pop();
    if(now===b||_modalStack<=n)return;
    if(now._html===b._html){closeModal(now);return;}
    now.classList.add('is-live');now._live=v;b.replaceWith(now);_modalStack--;
    const to=now.querySelector('.modal-body');if(to)to.scrollTop=top;
  },
  /* remember how a window was opened, so it can be drawn again */
  wrap(names){for(const fn of names){const orig=window[fn];if(typeof orig!=='function')continue;
    const w=window[fn]=function(...args){const n=_modalStack, r=orig.apply(this,args);
      if(!Sync.drawing&&_modalStack>n){const b=[...document.querySelectorAll('.modal-back')].pop();b._html=b.innerHTML;b._live={run:()=>{orig(...args);const x=[...document.querySelectorAll('.modal-back')].pop();x._html=x.innerHTML;}};}
      return r;};
    if(orig.orig)w.orig=orig.orig;}},
  /* the small light in the top bar: green = live */
  light(up=this.up){this.up=up;const b=document.getElementById('o-live');if(!b)return;const on=up||CLOUD.demo;
    b.className='o-live'+(on?' on':'');b.title=on?'Live: changes of your colleagues show here by themselves':'Reconnecting… changes are checked every 20 seconds';b.setAttribute('aria-label',b.title);},

  /* ---- what happened, in words: the bell keeps the last 30, and the owner and the office see it for a moment ---- */
  news(a,b){
    const me=meKey(), out=[], had=(t,f=x=>x.id)=>new Map((a[t]||[]).map(x=>[f(x),x])), add=(text,go,who)=>out.push({text,go,who:who||'',at:new Date().toISOString()});
    const page={customers:'customers',leads:'pipeline',sales:'sales',locations:'customers'};
    const logs=had('crmLog');for(const l of b.crmLog||[])if(!logs.has(l.id)&&l.by!==me&&l.kind!=='security')add(l.text,l.ref&&page[l.ref[0]]||{time:'clock',visit:'visits',ask:'control',stage:'pipeline',sale:'sales'}[l.kind]||'customers',l.by);
    const say=(t,word,go,label,status)=>{const was=had(t);let n=0;for(const x of b[t]||[]){const o=was.get(x.id);if(x.masked||o&&status(o)===status(x))continue;if(++n>6)break;
      add(word+' '+label(x)+(o?': '+status(x):' added'),go,!o&&x.by?x.by:'');}};
    if(!isSalesman()){
      say('trips','Trip','deliveries',x=>x.no+(x.customerName?' · '+x.customerName:''),x=>x.status);say('purchases','Purchase','purchase',x=>x.no,x=>x.status);
      say('orders','Production order','production',x=>x.no,x=>x.status);say('jobs','Dispatch job','dispatch',x=>x.no,x=>x.status);
      const ev=had('events'), n=(b.events||[]).filter(x=>!ev.has(x.id)&&!AMBS_COSTS.isValue(x)).length;if(n)add(n===1?'1 stock movement':n+' stock movements','movement');
    }
    if(!crmBoss()&&!isOps())say('sales','Sale','sales',x=>x.no,qLabel);
    return out;
  },
  tell(a,b){
    let list=[];try{list=this.news(a,b).filter(x=>!x.who||x.who!==meKey()&&x.who!==whoami());}catch(e){console.warn('live news',e.message);}
    if(!list.length)return;
    this.feed=[...list.reverse(),...this.feed].slice(0,30);
    if(document.visibilityState!=='visible'||$('#o-remind'))return;
    toast(list.slice(0,2).map(x=>(x.who?ownerLabel(x.who)+' · ':'')+x.text).join(' — ').slice(0,180)+(list.length>2?' and '+(list.length-2)+' more':''),'ok');
  },
  feedHtml(){return this.feed.length?`<h5>Just now</h5>${this.feed.slice(0,8).map(x=>`<button type="button" class="ntf-row" onclick="Notify.toggle(false);App.go('${x.go}')"><span class="ntf-txt">${x.who?`<b>${esc(ownerLabel(x.who))}</b> `:''}${esc(x.text)}<small>${esc(agoText(x.at))}</small></span></button>`).join('')}`:'';}
};
