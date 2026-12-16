/* AMBS time clock (Dec 2026): the salesman checks in (timer from zero, place, late warning), takes a break, writes his day log with
   photos and papers and ends the shift. The owner sees who is at work, who is late, the live route of every salesman on the map,
   his day log, the weekly timesheets, and sends a message. The rules are in privacy.js (act), the route is kept by the server.
   Inside the AMBS Sales phone app (sales-app/) the phone sends the route itself, also while it is locked; in a normal browser the
   route is only followed while the page is open. */
'use strict';
const ckHours=()=>PRIV.hours(state);
const ckDayShifts=(who,d)=>(state.shifts||[]).filter(x=>x.by===who&&x.day===d).sort((a,b)=>a.in.localeCompare(b.in));
const ckHM=ms=>{const m=Math.max(0,Math.floor(ms/60000));return Math.floor(m/60)+':'+String(m%60).padStart(2,'0');};
const ckHMS=ms=>{const s=Math.max(0,Math.floor(ms/1000)), p=n=>String(n).padStart(2,'0');return p(Math.floor(s/3600))+':'+p(Math.floor(s/60)%60)+':'+p(s%60);};
const ckUae=x=>x?new Date(Date.parse(x)+144e5).toISOString().slice(11,16):'';   // UAE time, whatever the phone is set to
const ckDay=x=>new Date(Date.parse(x)+144e5).toISOString().slice(0,10);
const ckWorked=list=>list.reduce((n,x)=>n+(x.out||x.day===todayISO()?PRIV.worked(x,new Date().toISOString()):0),0);
const ckRest=list=>list.reduce((n,x)=>n+(x.breaks||[]).reduce((m,b)=>m+Math.max(0,Date.parse(b.to||new Date().toISOString())-Date.parse(b.from)),0),0);
const ckBreak=x=>{const b=x?.breaks||[];return b.length&&!b[b.length-1].to?b[b.length-1]:null;};
const ckLate=n=>n?`<span class="ck-late">${esc(PRIV.span(n))} late</span>`:'';
const ckWhere=(p,place)=>p?crmMapLink(p,place||`${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`):'<span class="sub">No location</span>';
const ckShort=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
/* how late somebody is who has not checked in yet (0 = not late, or no work today) */
const ckMissing=who=>{const d=todayISO();return ckDayShifts(who,d).length?0:PRIV.lateBy(state,who,d,new Date().toISOString());};

/* ---------------- the running timer ---------------- */
setInterval(()=>{for(const el of document.querySelectorAll('[data-ck]')){const x=(state?.shifts||[]).find(s=>s.id===el.dataset.ck);if(!x)continue;
  el.textContent=ckHMS(el.dataset.rest?Date.now()-Date.parse(ckBreak(x)?.from||new Date().toISOString()):PRIV.worked(x,new Date().toISOString()));}},1000);

/* ---------------- the salesman's card ---------------- */
const CK_PIN='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s7-6.300 7-11.500a7 7 0 10-14 0C5 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>';
function crmClockCard(){
  const me=meKey(), T=todayISO(), on=crmShift(), done=ckDayShifts(me,T).filter(x=>x.out), old=(state.shifts||[]).find(x=>x.by===me&&!x.out&&x.day<T), rest=ckBreak(on), late=on?on.late:ckMissing(me), h=ckHours();
  if(on)return `<section class="card ckc on${rest?' rest':''}"><div class="ckc-l"><b class="ckc-t" data-ck="${esc(on.id)}"${rest?' data-rest="1"':''}>${ckHMS(rest?Date.now()-Date.parse(rest.from):PRIV.worked(on,new Date().toISOString()))}</b>
      <span${rest?'':' class="ckc-s"'}>${rest?'On a break since '+esc(ckUae(rest.from)):'Checked in at '+esc(ckUae(on.in))}</span>${ckLate(on.late)}<span class="ckc-p">${CK_PIN}${on.inAt?crmMapLink(on.inAt,on.inPlace||'Location'):ckWhere()}</span></div>
    <div class="ckc-b"><button type="button" class="btn" onclick="crmDo({op:'break',on:${!rest}},'${rest?'Welcome back.':'Enjoy your break.'}')">${rest?'End break':'Start break'}</button><button type="button" class="btn ckc-end" onclick="ckEnd()">End shift</button></div></section>`;
  const work=PRIV.workDay(state,me,T);
  return `<section class="card ckc${late?' late':''}"><div class="ckc-l">${done.length?`<b class="ckc-t">${ckHMS(ckWorked(done))}</b>`:''}<span>${done.length?'Shift ended at '+esc(ckUae(done[done.length-1].out)):work?'Work starts at '+esc(h.start):'No work planned today'}</span>
      ${late?`<b class="ckc-w">${esc(PRIV.span(late))} late</b>`:old?`<span>You did not end your shift of ${esc(fmtDate(old.day))}. It closes at ${esc(h.end)} of that day.</span>`:''}</div>
    <div class="ckc-b"><button type="button" class="btn btn-primary ckc-in" onclick="ckIn(this)">${done.length?'Check in again':'Check in'}</button></div></section>`;
}
async function ckSend(note=''){
  const at=await crmPoint();
  need(at.lat!=null,'Your location is needed to check in. Switch on Location on the phone, allow it for AMBS and try again.');
  await crmAct({op:'in',...at,...(note?{note}:{})});
}
async function ckIn(btn){
  const late=ckMissing(meKey());
  if(late)return formModal('Late check-in',note(`It is ${ckUae(new Date().toISOString())}. Work started at ${ckHours().start}, so this check-in is ${PRIV.span(late)} late. The owner sees it.`,'warn')+`<div class="form-grid">${area('Why are you late?','note','')}</div>`,
    async f=>{need(valOf(f,'note'),'Write the reason.');await ckSend(valOf(f,'note'));return 'Checked in. The timer is running.';},{text:'Check in',page:false});
  btn.disabled=true;btn.textContent='Finding your location…';
  try{await ckSend();toast('Checked in. The timer is running.','ok');}catch(e){toast(e.message,'bad');}
  crmDraw();
}
function ckEnd(){
  const on=crmShift();if(!on)return crmDraw();
  const open=(state.visits||[]).filter(v=>v.by===meKey()&&v.date===todayISO()&&['Planned','There'].includes(v.status)).length;
  formModal('End shift',`<div class="ck-sum"><b data-ck="${esc(on.id)}">${ckHMS(PRIV.worked(on,new Date().toISOString()))}</b><span>${esc(ckUae(on.in))} to now${(on.breaks||[]).length?' · '+crmN(on.breaks.length,'break')+' not counted':''}</span></div>`+
    (open?note(crmN(open,'visit')+' of today '+(open===1?'is':'are')+' not closed yet.','warn'):'')+`<div class="form-grid">${area('Note for the owner (optional)','note','')}</div>`,
    async f=>{const at=await crmPoint();await crmAct({op:'out',...at,note:valOf(f,'note')});return 'Shift ended. Your route is no longer followed.';},{text:'End shift',page:false});
}

/* ---------------- day log: what happened, in order ---------------- */
const CkPics={map:new Map(),
  async get(f){if(f.data)return f.data;if(!this.map.has(f.file))this.map.set(f.file,PICS.send({get:[f.file]}).then(r=>r[f.file]||Promise.reject(Error('This file could not be found.'))).catch(e=>{this.map.delete(f.file);throw e;}));return this.map.get(f.file);},
  find(id){for(const s of state.shifts||[])for(const l of s.log||[])for(const f of l.files||[])if(f.id===id)return f;},
  fill(){for(const b of document.querySelectorAll('.ck-f[data-f]:not([data-done])')){const f=this.find(b.dataset.f);if(!f||f.kind==='pdf')continue;b.dataset.done='1';
    this.get(f).then(d=>{const i=document.createElement('img');i.src=d;i.alt='';b.prepend(i);b.classList.add('has');}).catch(()=>{});}},
  async open(id){const f=this.find(id);if(!f)return;
    if(f.kind!=='pdf'){try{const d=await this.get(f);openModal(`<div class="modal-head"><h3>${esc(f.name)}</h3><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div><div class="modal-body"><img class="ck-big" src="${d}" alt="${esc(f.name)}"></div>`);}catch(e){toast(e.message,'bad');}return;}
    const w=window.open('','_blank');try{const url=URL.createObjectURL(await (await fetch(await this.get(f))).blob());if(w)w.location=url;else location.href=url;}catch(e){w?.close();toast(e.message,'bad');}}
};
function ckEvents(who,d){
  const out=[], add=(at,k,t,x={})=>at&&out.push({at,k,t,...x});
  for(const s of ckDayShifts(who,d)){
    add(s.in,'in','Checked in',{tag:ckLate(s.late)+(s.fixed?statusChip('neutral','Corrected'):''),text:s.note,point:s.inAt,place:s.inPlace,loc:!s.fixed});
    for(const b of s.breaks||[]){add(b.from,'rest','Break started');add(b.to,'rest','Back from the break');}
    for(const l of s.log||[])add(l.at,'log',l.text||crmN(l.files?.length||0,'attachment'),{files:l.files,point:l.point});
    add(s.out,'out',s.auto?'Forgot to end the shift: closed by AMBS':'Ended the shift',{text:s.outNote,point:s.outAt,place:s.outPlace,loc:!s.auto&&!s.fixed});
  }
  for(const v of (state.visits||[]).filter(v=>v.by===who)){
    if(v.startAt&&ckDay(v.startAt)===d)add(v.startAt,'visit','Arrived at '+v.company,{text:v.purpose,point:v.startPoint});
    if(v.doneAt&&ckDay(v.doneAt)===d)add(v.doneAt,'visit',({Done:'Visit done: ',Postponed:'Visit postponed: ',Cancelled:'Visit cancelled: '}[v.status]||'Visit: ')+v.company,{text:v.result||v.reason,point:v.donePoint});
  }
  return out.sort((a,b)=>a.at.localeCompare(b.at));
}
function ckLog(who,d,empty){
  const list=ckEvents(who,d);setTimeout(()=>CkPics.fill());
  return list.length?`<ol class="ckl">${list.map(e=>`<li class="ckl-${e.k}"><time>${esc(ckUae(e.at))}</time><div><b>${esc(e.t)}</b> ${e.tag||''}${e.text&&e.text!==e.t?`<p>${esc(e.text)}</p>`:''}${e.point||e.loc?`<span class="ckc-p">${e.point?CK_PIN+ckWhere(e.point,e.place):'<span class="sub">No location</span>'}</span>`:''}
    ${e.files?`<div class="ck-fs">${e.files.map(f=>`<button type="button" data-ok class="ck-f" data-f="${esc(f.id)}" onclick="CkPics.open('${esc(f.id)}')" title="${esc(f.name)}"><span>${f.kind==='pdf'?'PDF · ':''}${esc(f.name)}</span></button>`).join('')}</div>`:''}</div></li>`).join('')}</ol>`:`<div class="ld-empty big">${esc(empty)}</div>`;
}
/* the box where the salesman writes: text, photos, papers */
const CkBox={files:[],text:'',
  async pick(el){   // read now: a phone may take its permission for the photo back as soon as the picker is closed
    try{for(const f of [...el.files])if(this.files.length<10)this.files.push(new File([await f.arrayBuffer()],f.name,{type:f.type}));}catch(e){toast('This file could not be read. Try again.','bad');}el.value='';this.draw();},
  drop(i){this.files.splice(i,1);this.draw();},
  tags(){return this.files.map((f,i)=>`<span class="o-tag">${esc(f.name)} <button type="button" aria-label="Remove ${esc(f.name)}" onclick="CkBox.drop(${i})">×</button></span>`).join('');},
  draw(){const b=document.getElementById('ck-picked');if(b)b.innerHTML=this.tags();},
  async send(btn){
    if(!this.text.trim()&&!this.files.length)return toast('Write something or attach a file.','warn');
    btn.disabled=true;btn.textContent='Saving…';
    try{const files=[];for(const f of this.files){const r=await drawingRead(await ckShrink(f));files.push({name:r.name,size:r.size,...(r.file?{file:r.file}:{data:r.data})});}
      await crmAct({op:'shiftLog',text:this.text,files,...await crmPoint()});this.files=[];this.text='';toast('Added to your day log.','ok');crmDraw();
    }catch(e){toast(e.message,'bad');btn.disabled=false;btn.textContent='Add to the log';}},
  html(){return `<div class="ck-box"><textarea class="inp" rows="2" maxlength="600" aria-label="Day log" placeholder="What did you do? A meeting, a site, a problem…" oninput="CkBox.text=this.value">${esc(this.text)}</textarea><div id="ck-picked" class="ck-picked">${this.tags()}</div>
    <div class="ck-box-b"><label class="btn btn-sm" tabindex="0" onkeydown="if(event.key==='Enter')this.click()">Attach photo or file<input type="file" multiple accept="${DRAW_ACCEPT}" onchange="CkBox.pick(this)" hidden></label><button type="button" class="btn btn-sm btn-primary" onclick="CkBox.send(this)">Add to the log</button></div></div>`;}
};
/* a phone photo is 3 to 12 MB: at most 1800 px is plenty to read it */
async function ckShrink(f){
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size<700000)return f;
  try{const b=await createImageBitmap(f), k=Math.min(1,1800/Math.max(b.width,b.height)), c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close?.();
    const out=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));return out&&out.size<f.size?new File([out],f.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):f;}catch{return f;}
}

/* ---------------- Time Clock page ---------------- */
const Clk={tab:'today',day:'',who:'',f:'',week:0,hide:new Set(),routes:{},rday:'',err:'',busy:false,map:null,
  set(k,v){this[k]=v;App.render();},
  by(n){const d=new Date(Date.parse(this.day||todayISO())+n*864e5).toISOString().slice(0,10);this.day=d>=todayISO()?'':d;App.render();},
  go(d){this.day=d>=todayISO()?'':d;App.render();},
  pick(k){this.who=this.who===k?'':k;App.render();},eye(k){this.hide.has(k)?this.hide.delete(k):this.hide.add(k);App.render();},
  async load(force){const d=this.day||todayISO();if(this.busy||!force&&this.rday===d)return;this.busy=true;
    try{this.routes=(await CLOUD.raw('GET',null,'/staff-route?day='+d)).routes||{};this.err='';}catch(e){if(this.rday!==d)this.routes={};this.err=e.message;}finally{this.busy=false;this.rday=d;}
    if(App.route==='clock')ckMap(true);if(d!==(this.day||todayISO()))this.load();},
  moved(){if(App.route==='clock'&&crmBoss()&&!this.day&&this.tab==='today'&&document.visibilityState==='visible'){clearTimeout(this.t);this.t=setTimeout(()=>this.load(true),300);}}};
/* the map of today follows the salesmen the moment their phones send (Clk.moved, see sync.js); this is the backup */
setInterval(()=>{if(typeof App!=='undefined'&&App.route==='clock'&&crmBoss()&&Clk.tab==='today'&&!Clk.day&&document.visibilityState==='visible')Clk.load(true);},60000);

function clockPage(){return isSalesman()?ckMine():crmBoss()?ckTeam():note('Only the salesmen and the owner use this page.');}
/* two columns that start and end on the same lines; nothing for the right: one after the other */
const ckTwo=(l,r)=>r?`<div class="ck-my"><div class="ck-my-l">${l}</div><div class="ck-my-l">${r}</div></div>`:l;
function ckMine(){
  const T=todayISO(), me=meKey(), on=crmShift(), msgs=(state.crmMsgs||[]).filter(m=>m.to===me&&!m.ref).slice(-5).reverse(), ask=(state.crmReqs||[]).filter(r=>r.by===me&&['time','off'].includes(r.type)).slice(-8);
  if(msgs.length)crmStore.set('msg-seen',msgs[0].at);
  return head('Overview',TITLES.clock)+Track.hint()+ckTwo(crmClockCard()+(msgs.length?panel('Messages from the office',`<div class="ck-msgs" role="status">${msgs.map(m=>`<div${ckDay(m.at)===T?'':' class="old"'}><p>${esc(m.text)}</p><small>${crmWho(m.by)} · ${esc(stamp(m.at))}</small></div>`).join('')}</div>`):'')+
    panel('Day log',(on||ckDayShifts(me,T).length?CkBox.html():'')+ckLog(me,T,'Your day log is empty. It starts when you check in.')),
    `<section class="card no-sbox"><div class="card-head"><div class="card-title">My last 7 days</div><div class="ck-acts">${button('Correct my hours','ckAskTime()','btn-sm')}${button('Ask for a day off','ckAskOff()','btn-sm')}</div></div><table class="ck-7"><thead><tr>${['Day','In','Out','Break','Hours'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${[...Array(7)].map((_,i)=>`<tr>${ckRow(me,crmPlus(-i)).map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`)+
    (ask.length?panel('My requests',crmReqTable(ask)):'');
}
function ckRow(who,d){const l=ckDayShifts(who,d), a=l[0], z=l[l.length-1];
  return [`<b>${esc(ckShort(d))}</b>`,a?esc(ckUae(a.in))+' '+ckLate(a.late):PRIV.offOn(state,who,d)?statusChip('neutral','Day off'):'—',z?.out?esc(ckUae(z.out))+(z.auto?' <span class="sub">forgot</span>':''):a?statusChip(d===todayISO()?'ok':'warn',d===todayISO()?'Running':'Not ended'):'—',ckRest(l)&&z.out?esc(ckHM(ckRest(l))):'—',l.length?`<b>${esc(ckHM(ckWorked(l)))}</b>`:'—'];}
function ckAskTime(){
  const h=ckHours();formModal('Correct my hours',`<div class="form-grid">${input('Day','day',crmPlus(-1),{type:'date'})}${input('Started at','in',h.start,{type:'time'})}${input('Ended at','out',h.end,{type:'time'})}${area('What went wrong?','reason','')}</div>`,
    async f=>{await crmAct({op:'askTime',day:valOf(f,'day'),in:valOf(f,'in'),out:valOf(f,'out'),reason:valOf(f,'reason')});return 'Sent to the owner.';},{text:'Send request',page:false});}
function ckAskOff(){
  formModal('Ask for a day off',`<div class="form-grid">${input('First day','from',crmPlus(1),{type:'date'})}${input('Last day','to',crmPlus(1),{type:'date'})}${area('Reason','reason','')}</div>`,
    async f=>{await crmAct({op:'askOff',from:valOf(f,'from'),to:valOf(f,'to'),reason:valOf(f,'reason')});return 'Sent to the owner.';},{text:'Send request',page:false});}

/* ---------------- the owner: today, routes, timesheets, requests ---------------- */
const ckWaiting=()=>(state.crmReqs||[]).filter(r=>r.status==='Waiting'&&['time','off'].includes(r.type));
function ckTeam(){
  const tab=(k,l,n)=>`<button type="button" data-ok class="mv-tab${Clk.tab===k?' on':''}" onclick="Clk.set('tab','${k}')">${l}${n?` <b>${n}</b>`:''}</button>`, wait=ckWaiting();
  if(!salesmen().length)return head('Sales',TITLES.clock)+note('No salesmen yet. Give a person the role Sales in Settings → Users & approvals.');
  return head('Sales',TITLES.clock)+`<div class="mv-tabs ck-tabs">${tab('today','Today')}${tab('sheets','Timesheets')}${tab('requests','Requests',wait.length)}</div>`+
    (Clk.tab==='sheets'?ckSheets():Clk.tab==='requests'?panel('Waiting for your answer',crmReqCards(wait))+panel('Answered',crmReqTable((state.crmReqs||[]).filter(r=>r.status!=='Waiting'&&['time','off'].includes(r.type)))):ckToday());
}
/* where one person stands on a day */
function ckState(k,d){
  const T=todayISO(), l=ckDayShifts(k,d), a=l[0], z=l[l.length-1], off=PRIV.offOn(state,k,d), miss=!a&&(d<T?PRIV.workDay(state,k,d):d===T&&ckMissing(k)>0);
  return {k,l,a,z,off,miss,late:!!a?.late||miss&&d===T,here:!!a,on:!!z&&!z.out&&d===T,over:!!z&&(!!z.auto||!z.out&&(d<T||new Date().toISOString()>PRIV.atTime(d,ckHours().end)))};
}
function ckToday(){
  const T=todayISO(), D=Clk.day||T, all=salesmen().map(k=>ckState(k,D)), F={here:['Checked in',x=>x.here],late:['Late',x=>x.late],miss:[D===T?'Not checked in':'Absent',x=>x.miss],over:['Did not end the shift',x=>x.over],off:['Day off',x=>x.off]};
  const rows=all.filter(x=>!Clk.f||F[Clk.f][1](x)), stat=k=>{const l=all.filter(F[k][1]);return `<div class="cks${Clk.f===k?' on':''}${l.length&&['late','miss','over'].includes(k)?' hot':''}"><button type="button" data-ok onclick="Clk.set('f','${Clk.f===k?'':k}')"><b>${l.length}</b><span>${F[k][0]}</span></button>${l.length?`<button type="button" data-ok class="cks-m" title="Send them a message" aria-label="Send a message: ${F[k][0]}" onclick="ckTell(${esc(JSON.stringify(l.map(x=>x.k)))},'${k}')">${ic('send')}</button>`:''}</div>`;};
  setTimeout(()=>{ckMap();Clk.load();});
  return `<div class="zl-by vs-nav"><button type="button" data-ok class="btn btn-sm" aria-label="Day before" onclick="Clk.by(-1)">‹</button><input type="date" class="inp" aria-label="Day" value="${esc(D)}" max="${esc(T)}" onchange="if(this.value)Clk.go(this.value)"><button type="button" data-ok class="btn btn-sm" aria-label="Day after" ${D>=T?'disabled':''} onclick="Clk.by(1)">›</button>${D===T?'':'<button type="button" data-ok class="btn btn-sm" onclick="Clk.go(todayISO())">Today</button>'}</div>
    <div class="cks-r">${Object.keys(F).map(stat).join('')}</div>`+
    `<section class="card ck-tbl">${table(['Salesman','Check in','Where','End of shift','Break','Total','Day log'],rows.map(x=>{const {k,l,a,z}=x, n=l.reduce((t,s)=>t+(s.log||[]).length,0), fs=l.reduce((t,s)=>t+(s.log||[]).reduce((m,e)=>m+(e.files?.length||0),0),0);
      return [ckFace(k),a?`${esc(ckUae(a.in))} ${ckLate(a.late)}${a.note?`<div class="sub">${esc(a.note)}</div>`:''}`:x.off?statusChip('neutral','Day off'):x.miss?statusChip('bad',D===T?PRIV.span(ckMissing(k))+' late':'Absent'):statusChip('neutral',PRIV.workDay(state,k,D)?'Not yet':'No work day'),
        a?ckWhere(a.inAt,a.inPlace):'—',z?.out?esc(ckUae(z.out))+(z.auto?'<div class="sub">forgot: closed by AMBS</div>':z.outPlace?`<div class="sub">${esc(z.outPlace)}</div>`:''):a?(D<T?statusChip('warn','Not ended'):ckBreak(z)?statusChip('warn','On a break'):statusChip('ok','At work')):'—',ckRest(l)?esc(ckHM(ckRest(l))):'—',
        x.on?`<b class="ck-run" data-ck="${esc(z.id)}">${ckHMS(PRIV.worked(z,new Date().toISOString()))}</b>${l.length>1?`<div class="sub">${esc(ckHM(ckWorked(l)))} in all</div>`:''}`:a?`<b>${esc(ckHM(ckWorked(l)))}</b>`:'—',`<button type="button" data-ok class="link-btn" onclick="Clk.who=${escapeArg(k)};App.render();document.querySelector('.ckm')?.scrollIntoView({behavior:'smooth'})">${n?crmN(n,'note')+(fs?' · '+crmN(fs,'file'):''):'Open'}</button>`];}),'Nobody in this group.')}</section>`+ckMapCard(D);
}
const ckColor=k=>TREE_COLORS[(salesmen().indexOf(k)+1)%TREE_COLORS.length][0];
const ckFace=(k,sub='')=>`<button type="button" data-ok class="ck-who" onclick="Clk.pick(${escapeArg(k)})"><i style="--c:${ckColor(k)}">${esc(initials(ownerLabel(k)))}</i><span><b>${crmWho(k)}</b>${sub}</span></button>`;
/* points are [seconds, lat, lng, accuracy]; the jitter of a phone that stands still is left out */
const ckDist=(a,b)=>{const r=Math.PI/180, x=(b[2]-a[2])*r*Math.cos((a[1]+b[1])*r/2), y=(b[1]-a[1])*r;return Math.hypot(x,y)*6371000;};
function ckClean(pts){const out=[];let l;for(const p of pts||[]){if(p[3]>120)continue;if(l&&ckDist(l,p)<Math.max(20,p[3]||0))continue;out.push(p);l=p;}return out;}
const ckKm=p=>p.reduce((n,x,i)=>i?n+ckDist(p[i-1],x):0,0)/1000;
const ckAgo=sec=>agoText(new Date(sec*1000).toISOString());
function ckInfo(k,D){
  const raw=Clk.rday===D?Clk.routes[k]||[]:[], r=ckClean(raw), last=raw[raw.length-1];
  return [r.length>1?nfmt(ckKm(r),1)+' km':'',last&&!Clk.day?'last seen '+ckAgo(last[0]):''].filter(Boolean).join(' · ')||(ckDayShifts(k,D).length?'Check-in place only':'Not checked in');
}
function ckMapCard(D){
  const who=Clk.who;
  return `<section class="card ckm"><div class="ckm-s">${who?`<div class="ckm-h"><button type="button" data-ok class="zl-x" aria-label="Back to everybody" onclick="Clk.set('who','')">‹</button><b>${crmWho(who)}</b><small data-km="${esc(who)}">${esc(ckInfo(who,D))}</small></div>${ckLog(who,D,'Nothing on this day.')}`:
    `<h5>Salesmen on the map</h5>${salesmen().map(k=>`<div class="ckm-p">${ckFace(k,`<small data-km="${esc(k)}">${esc(ckInfo(k,D))}</small>`)}<button type="button" data-ok class="ckm-e${Clk.hide.has(k)?'':' on'}" role="switch" aria-checked="${!Clk.hide.has(k)}" aria-label="Show ${crmWho(k)} on the map" onclick="Clk.eye(${escapeArg(k)})"><i></i></button></div>`).join('')}<p class="sub">Click a name to see the whole day: route, visits, notes and files.</p>`}${Clk.err?note('The routes could not be read: '+Clk.err,'warn'):''}</div>
    <div id="ck-map" class="ckm-m"></div></section>`;
}
async function ckMap(again){
  const box=document.getElementById('ck-map');if(!box)return;
  if(again)for(const el of document.querySelectorAll('[data-km]'))el.textContent=ckInfo(el.dataset.km,Clk.day||todayISO());
  if(Clk.map?.box!==box){let L;try{L=await loadLeaflet();}catch{box.innerHTML='<div class="ld-empty">The map could not load.</div>';return;}
    if(!box.isConnected||box._leaflet_id)return;
    if(Clk.map&&Sync.drawn===box.closest('#view')){const was=Clk.map.box;box.replaceWith(was);return ckMap(again);}   // a live update drew the page again: the map keeps its zoom
    try{Clk.map?.map.remove();}catch{}
    const map=L.map(box).setView([25.2,55.3],10);baseTiles(L,map);Clk.map={box,map,L,layer:L.layerGroup().addTo(map),fit:''};}
  const {L,map,layer}=Clk.map, D=Clk.day||todayISO(), people=Clk.who?[Clk.who]:salesmen().filter(k=>!Clk.hide.has(k)), all=[];layer.clearLayers();
  const tag=(p,html,cls,c)=>L.marker(p,{icon:L.divIcon({className:'',html:`<div class="ckp ${cls}" style="--c:${c}">${html}</div>`,iconSize:[0,0]}),zIndexOffset:cls.startsWith('now')?900:400}).addTo(layer);
  for(const k of people){
    const c=ckColor(k), name=ownerLabel(k), shifts=ckDayShifts(k,D), raw=Clk.rday===D?Clk.routes[k]||[]:[], line=ckClean(raw);
    if(line.length>1){const ll=line.map(p=>[p[1],p[2]]);L.polyline(ll,{color:'#fff',weight:8,opacity:.8}).addTo(layer);L.polyline(ll,{color:c,weight:4.5}).addTo(layer);all.push(...ll);
      const step=Math.ceil(line.length/120);line.forEach((p,i)=>{if(i%step===0)L.circleMarker([p[1],p[2]],{radius:4.5,color:c,weight:2.5,fillColor:'#fff',fillOpacity:1}).addTo(layer).bindTooltip(esc(name+' · '+ckUae(new Date(p[0]*1000).toISOString())));});}
    for(const v of (state.visits||[]).filter(v=>v.by===k&&v.startPoint&&ckDay(v.startAt)===D)){const p=[v.startPoint.lat,v.startPoint.lng];all.push(p);L.circleMarker(p,{radius:8,color:'#fff',weight:2.5,fillColor:'#8b5cf6',fillOpacity:1}).addTo(layer).bindTooltip(esc(name+' at '+v.company+' '+ckUae(v.startAt)));}
    for(const s of shifts){if(s.inAt){const p=[s.inAt.lat,s.inAt.lng];all.push(p);tag(p,'In '+esc(ckUae(s.in)),'in',c).bindTooltip(esc(name+(s.inPlace?' · '+s.inPlace:'')));}if(s.outAt){const p=[s.outAt.lat,s.outAt.lng];all.push(p);tag(p,'Out '+esc(ckUae(s.out)),'out',c).bindTooltip(esc(name+(s.outPlace?' · '+s.outPlace:'')));}}
    const last=raw[raw.length-1];if(last&&D===todayISO()&&shifts.some(s=>!s.out)){const p=[last[1],last[2]];all.push(p);tag(p,esc(initials(name)),'now'+(Date.now()/1000-last[0]>900?' old':''),c).bindTooltip(esc(name+' · '+ckAgo(last[0])));}
  }
  const key=D+people.join()+(all.length>0);if(all.length&&Clk.map.fit!==key){Clk.map.fit=key;map.fitBounds(L.latLngBounds(all).pad(.18),{maxZoom:15});}
}
/* the people of the group are ticked; the admin ticks anybody else or leaves somebody out */
function ckTell(to,why){
  const text={late:'Hi, I can see you are late today. Is everything okay?',miss:'Hi, you have not checked in yet. Is everything okay?',over:'Please end your shift in AMBS.'}[why]||'', team=salesmen(), pick=(k,n,on)=>`<label><input type="checkbox" data-to="${esc(k)}"${on?' checked':''} onchange="ckToPick(this)"><span>${n}</span></label>`;
  formModal('Send a message',`<div class="ck-to" role="group" aria-label="Send to"><b>To</b>${team.length>1?pick('','Everyone',team.every(k=>to.includes(k))):''}${team.map(k=>pick(k,crmWho(k),to.includes(k))).join('')}</div><div class="form-grid">${area('Message','text',text)}</div>`,async f=>{const list=[...f.querySelectorAll('[data-to]:checked')].map(x=>x.dataset.to).filter(Boolean);if(!list.length)throw Object.assign(Error('Choose who gets the message.'),{at:f.querySelector('.ck-to label:last-of-type input')});await crmAct({op:'tell',to:list,text:valOf(f,'text')});return 'Message sent to '+(list.length===1?ownerLabel(list[0]):list.length+' people')+'.';},{text:'Send',page:false});
}
function ckToPick(el){clearFieldErrors(el.form);const [all,...one]=[...el.closest('.ck-to').querySelectorAll('[data-to]')].sort((a,b)=>!!a.dataset.to-!!b.dataset.to);if(all.dataset.to)return;if(el===all)one.forEach(x=>x.checked=all.checked);else all.checked=one.every(x=>x.checked);}
const ckWeek=()=>{const t=Date.parse(todayISO())-Clk.week*7*864e5, w=(new Date(t).getUTCDay()+6)%7;return [...Array(7)].map((_,i)=>new Date(t+(i-w)*864e5).toISOString().slice(0,10));};   // Monday to Sunday
function ckSheets(){
  const days=ckWeek(), T=todayISO(), people=salesmen(), big=(v,l)=>`<div class="cks"><div><b>${esc(v)}</b><span>${l}</span></div></div>`;
  const cell=(k,d)=>{const x=ckState(k,d);if(!x.a)return x.off?'<span class="ckw off">Day off</span>':x.miss?`<span class="ckw bad">${d<T?'Absent':'Late'}</span>`:'<span class="sub">—</span>';
    return `<button type="button" data-ok class="ckw${x.a.late?' bad':x.over?' warn':''}" title="${esc([x.a.late?PRIV.span(x.a.late)+' late':'',x.z.auto?'forgot to end the shift':''].filter(Boolean).join(', ')||'Open this day')}" onclick="Clk.tab='today';Clk.who=${escapeArg(k)};Clk.go('${d}')">${esc(ckHM(ckWorked(x.l)))}${x.a.late?' <i>late</i>':''}</button>`;};
  const sum=k=>ckWorked(days.flatMap(d=>ckDayShifts(k,d))), late=k=>days.filter(d=>ckDayShifts(k,d)[0]?.late).length;
  return `<div class="zl-by vs-nav"><button type="button" data-ok class="btn btn-sm" aria-label="Week before" onclick="Clk.set('week',Clk.week+1)">‹</button><b>${esc(ckShort(days[0]).replace(/^\S+ /,'')+' to '+ckShort(days[6]).replace(/^\S+ /,''))}</b><button type="button" data-ok class="btn btn-sm" aria-label="Week after" ${Clk.week?'':'disabled'} onclick="Clk.set('week',Clk.week-1)">›</button><span class="zl-gap"></span>${okBtn('Export to Excel','ckExport()','btn-sm','download')}</div>
    <div class="cks-r">${big(ckHM(people.reduce((n,k)=>n+sum(k),0)),'hours this week')}${big(String(people.reduce((n,k)=>n+late(k),0)),'late check-ins')}${big(ckHM(ckRest(people.flatMap(k=>days.flatMap(d=>ckDayShifts(k,d).filter(x=>x.out||x.day===T))))),'breaks (not counted)')}</div>
    <section class="card ck-tbl">${table(['Salesman',...days.map(ckShort),'Total','Late'],people.map(k=>[`<b>${crmWho(k)}</b>`,...days.map(d=>cell(k,d)),`<b>${esc(ckHM(sum(k)))}</b>`,late(k)?`<span class="ck-late">${crmN(late(k),'time')}</span>`:'—']))}</section>`;
}
function ckExport(){
  const days=ckWeek(), blank=['','','','','','','',''], rows=salesmen().flatMap(k=>days.flatMap(d=>{const x=ckState(k,d), n=ownerLabel(k);
    return x.a?[[n,d,ckUae(x.a.in),x.a.inPlace||(x.a.inAt?x.a.inAt.lat+', '+x.a.inAt.lng:''),x.a.late||0,x.a.note||'',x.z.out?ckUae(x.z.out):'',x.z.outPlace||'',ckHM(ckRest(x.l)),ckHM(ckWorked(x.l)),x.z.auto?'Forgot to end the shift':x.a.fixed?'Corrected':'']]:x.off||x.miss&&d<todayISO()?[[n,d,...blank,x.off?'Day off':'Absent']]:[];}));
  XLSX.save('AMBS_Timesheet_'+days[0],[{name:'Timesheet',columns:['Salesman','Day','Check in','Place','Minutes late','Reason','End of shift','Place of end','Break','Hours','Remark'],rows}]);
  crmAct({op:'export',what:'the timesheets of the week of '+days[0]}).catch(()=>{});
}

/* ---------------- the route: the phone app does it itself; a phone browser follows only while AMBS is open ---------------- */
const Track={token:'',watch:null,queue:[],last:0,sent:'',app:()=>!!window.ReactNativeWebView,
  post(m){try{window.ReactNativeWebView?.postMessage(JSON.stringify(m));}catch{}},
  hint(){return isSalesman()&&Mobile.on()&&!this.app()&&crmShift()?note('Your route is only followed while AMBS is open on the screen. With the AMBS Sales app it also works while the phone is locked.'):'';},
  /* called after every draw: hands the app (or this browser) what it needs, only when something changed */
  async sync(){
    if(CLOUD.demo||!CLOUD.session||!state||!this.app()&&!(isSalesman()&&Mobile.on()))return;
    const sales=isSalesman(), on=sales&&!!crmShift(), h=ckHours(), T=todayISO(), me=meKey();
    const days=sales?[...Array(14)].map((_,i)=>crmPlus(i)).filter(d=>PRIV.workDay(state,me,d)&&!(d===T&&ckDayShifts(me,d).length)):[];   // days with a reminder to check in
    const want=JSON.stringify([me,on,h.start,h.end,days]);if(want===this.sent)return;this.sent=want;
    try{if(!this.token)this.token=(await CLOUD.raw('POST',{},'/staff-link')).token;}catch(e){this.sent='';console.warn('route',e.message);return;}
    if(this.app())return this.post({type:'me',token:this.token,sales,on,start:h.start,end:h.end,days});
    if(on)this.start();else this.stop();
  },
  start(){if(this.watch!=null||!navigator.geolocation)return;
    this.watch=navigator.geolocation.watchPosition(p=>{const c=p.coords, t=Date.now();if(t-this.last<20000)return;this.last=t;this.queue.push({at:t,lat:c.latitude,lng:c.longitude,acc:c.accuracy});this.queue=this.queue.slice(-300);this.flush();},()=>{},{enableHighAccuracy:true,maximumAge:10000});},
  stop(){if(this.watch!=null)navigator.geolocation.clearWatch(this.watch);this.watch=null;this.queue=[];},
  async flush(){const points=this.queue;if(!points.length)return;this.queue=[];try{const r=await CLOUD.raw('POST',{token:this.token,points},'/staff-ping');if(!r.on)this.stop();}catch(e){if(e.status!==403)this.queue=[...points,...this.queue].slice(-300);}},
  out(){this.stop();this.token='';this.sent='';this.post({type:'out'});}
};
