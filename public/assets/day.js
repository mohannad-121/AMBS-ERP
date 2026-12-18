/* The working day (Dec 2026): Daily Visits, Time Clock and the salesman's Dashboard in one design (day.css).
   A strip with the days of the week on top, the day below it: visits on a line, the hours on a dial, and one card per salesman for
   the owner. The rules and the saving are in crm.js, clock.js and privacy.js; this file only draws.
   Loaded before app.js; uses its helpers only when a screen is drawn. */
'use strict';
const DAY_CAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
const Day={
  all:false, at:'',
  iso:n=>new Date(n).toISOString().slice(0,10),
  say:(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{...o,timeZone:'UTC'}),
  long(d){return this.say(d,{weekday:'long',day:'numeric',month:'long'});},
  week(d){const t=Date.parse(d), w=(new Date(t).getUTCDay()+6)%7;return [...Array(7)].map((_,i)=>this.iso(t+(i-w)*864e5));},   // Monday to Sunday
  /* a circle that fills up; what is inside is up to the page */
  ring:(p,inner,cls='')=>`<div class="dy-ring ${cls}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53"/><circle class="on" cx="60" cy="60" r="53" pathLength="100" stroke-dasharray="${Math.max(0,Math.min(100,Math.round(p*100)))} 200"/></svg><div>${inner}</div></div>`,
  /* the week: a tap shows that day. go = the function that takes the day, mark(d) = [number, colour] under the day */
  strip(sel,go,mark,max=''){
    const T=todayISO(), days=this.week(sel), step=n=>{const d=this.iso(Date.parse(sel)+n*864e5);return max&&d>max?max:d;}, f=d=>`${go}('${d}')`;
    return `<section class="card dy-wk"><div class="dy-wk-h"><b>${esc(this.say(days[3],{month:'long',year:'numeric'}))}</b>
      ${sel===T?'':`<button type="button" data-ok class="dy-today" onclick="${f(T)}">Today</button>`}
      <button type="button" data-ok class="dy-ar" aria-label="Week before" onclick="${f(step(-7))}">${ic('back')}</button><button type="button" data-ok class="dy-ar is-next" aria-label="Week after"${max&&days[6]>=max?' disabled':''} onclick="${f(step(7))}">${ic('back')}</button>
      <label class="dy-ar dy-cal" title="Choose a day">${DAY_CAL}<input type="date" aria-label="Choose a day" value="${esc(sel)}"${max?` max="${esc(max)}"`:''} onclick="try{this.showPicker()}catch{}" onchange="if(this.value)${go}(this.value)"></label></div>
      <div class="dy-days">${days.map(d=>{const off=max&&d>max, [n,c]=off?[]:mark(d)||[];return `<button type="button" data-ok class="dy-d${d===sel?' on':''}${d===T?' is-today':''}"${d===sel?' aria-current="date"':''}${off?' disabled':''} aria-label="${esc(this.long(d)+(n?', '+n:''))}" onclick="${f(d)}"><small>${esc(this.say(d,{weekday:'short'}))}</small><b>${Number(d.slice(8))}</b><i class="${c||''}">${n||''}</i></button>`;}).join('')}</div></section>`;},
  open:v=>['Planned','There'].includes(v.status),
  mark(list){return d=>{const l=list.filter(v=>v.date===d&&v.status!=='Postponed');return l.length?[l.length,l.some(this.open)?(d<todayISO()?'late':'plan'):'done']:null;};},
  /* how far the day is: a small ring and one line */
  sum(list,title){
    const l=list.filter(v=>v.status!=='Postponed'), done=l.filter(v=>v.status==='Done').length, pot=crmPot(l);
    return `<div class="dy-sum">${l.length?this.ring(done/l.length,`<b>${done}<em>/${l.length}</em></b>`,'is-s'+(done===l.length?' is-done':'')):''}<div><h2>${esc(title)}</h2><p>${esc([l.length?done+' of '+crmN(l.length,'visit')+' done':'No visits',pot?nfmt(pot,0)+' AED potential':''].filter(Boolean).join(' · '))}</p></div></div>`;},
  face:(name,img='')=>faceTile(name||'?',img,'dy-f'),
  custOf:v=>get(state,'partners',v.partnerId||v.leadId&&crmRow('leads',v.leadId)?.partnerId),
  nothing:(art,title,text,btn='')=>`<div class="dy-none">${APP_ART[art]||''}<b>${esc(title)}</b>${text?`<p>${esc(text)}</p>`:''}${btn}</div>`,
  box:(title,html,n='',act='')=>`<section class="card dy-box"><div class="dy-h"><h3>${esc(title)}${n?` <em>${esc(n)}</em>`:''}</h3>${act}</div>${html}</section>`,
  fact:(l,v)=>`<div><small>${l}</small><b>${v}</b></div>`,
  who:(k,sub,end)=>`<div class="dy-who"><i style="--c:${ckColor(k)}">${esc(initials(ownerLabel(k)))}</i><span><b>${crmWho(k)}</b><small>${sub}</small></span>${end}</div>`,
  /* customers whose next activity is due or who are going quiet, and who have no visit planned */
  ideas(){const T=todayISO();return zlRows('customers').filter(x=>mineRow(x.r)&&!x.partial&&!x.plan&&!x.hold&&(x.next&&x.next<=T||x.a.state!=='Active')).sort((a,b)=>(a.next||'9').localeCompare(b.next||'9')).slice(0,4);},
  ideaList(l=this.ideas()){const T=todayISO(), why=x=>{const n=x.next&&x.next<=T?crmDays(T,x.next):-1;return n<0?'No contact for '+crmN(x.a.days,'day'):(x.what||'Next activity')+' · '+(n?crmN(n,'day')+' late':'today');};
    return l.length?this.box('Good to visit',`<div class="dy-rows">${l.map(x=>`<div class="dy-row"><button type="button" onclick="App.go('customers');masterView('customers',${escapeArg(x.id)})">${this.face(x.name,x.r.image)}<span><b>${esc(x.name)}</b><small>${esc(why(x))}</small></span></button>${small('Plan',`crmVisitEdit({partnerId:${escapeArg(x.id)}})`)}</div>`).join('')}</div>`):'';}
};

/* ================= Daily visits ================= */
function crmVisitCard(v,look){
  const A=escapeArg(v.id), T=todayISO(), c=Day.custOf(v), site=v.siteId&&get(state,'locations',v.siteId), open=Day.open(v), go=v.leadId?crmOpen('leads',v.leadId):v.partnerId?crmOpen('customers',v.partnerId):'', at=v.startAt||v.doneAt;
  return `<article class="vc vc-${v.status.toLowerCase()}">
    <div class="vc-h">${Day.face(v.company,c?.image)}<div><b class="vc-n">${go?`<button type="button" data-ok onclick="${v.leadId?'':"App.go('customers');"}${go}">${esc(v.company)}</button>`:esc(v.company)}</b>
      <small>${esc([v.date===T||look?'':fmtDate(v.date),v.contact,site?.name].filter(Boolean).join(' · ')||'Customer visit')}</small></div>${v.status==='Planned'?crmLevel(v.level):crmVisitChip(v)}</div>
    ${v.purpose?`<p>${esc(v.purpose)}</p>`:''}${v.result||v.reason?`<p class="vc-r">${esc(v.result||v.reason)}</p>`:''}
    <div class="vc-m">${v.value?`<span class="vc-v">${esc(nfmt(v.value,0))} AED</span>`:''}${at?`<span>${esc((v.startAt?'Arrived ':'Done ')+ckUae(at))}</span>`:''}${crmMapLink(v.startPoint||v.donePoint)}${v.moved?`<span>Moved to ${esc(fmtDate(v.moved))}</span>`:''}${open&&!look?visitTel(v):''}</div>
    ${open&&!look?`<div class="vc-b">${v.date<=T?button('Visit done',`crmVisitDone(${A})`,'btn-sm btn-primary'):''}${v.status==='Planned'&&v.date<=T?button('I am here',`crmArrive(${A},this)`,'btn-sm'):''}<button type="button" class="link-btn" onclick="crmVisitSkip(${A})">Postpone or cancel</button></div>`:''}</article>`;
}
const dayLine=(list,look)=>`<div class="dy-line">${list.map(v=>crmVisitCard(v,look)).join('')}</div>`;
/* a visit in one line, with its date on the left */
const dayRow=v=>{const go=v.leadId?crmOpen('leads',v.leadId):v.partnerId?"App.go('customers');"+crmOpen('customers',v.partnerId):'';
  return `<div class="dy-row"><button type="button"${go?` onclick="${go}"`:''}><time><b>${Number(v.date.slice(8))}</b>${esc(Day.say(v.date,{month:'short'}))}</time><span><b>${esc(v.company)}</b><small>${esc(v.result||v.reason||[v.purpose,v.value?nfmt(v.value,0)+' AED':''].filter(Boolean).join(' · ')||'Visit')}</small></span></button>${Day.open(v)?small('Change',`crmVisitSkip(${escapeArg(v.id)})`):crmVisitChip(v)}</div>`;};
function crmMyVisits(){
  const T=todayISO(), D=Vis.day||T, all=(state.visits||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)), order=v=>v.status==='There'?0:v.status==='Planned'?1:2, ideas=D===T?Day.ideas():[];
  const day=all.filter(v=>v.date===D).sort((a,b)=>order(a)-order(b)||String(a.doneAt||'').localeCompare(String(b.doneAt||''))), late=all.filter(v=>v.date<T&&v.date!==D&&Day.open(v)), next=all.filter(v=>v.date>T&&v.date!==D&&Day.open(v)), past=all.filter(v=>v.date<T&&!Day.open(v)).reverse(), show=past.slice(0,Day.all?200:6);
  return head('CRM',TITLES.visits,button('Log a visit','crmVisitEdit()','btn-primary','plus'))+`<div class="dy">${crmClockCard()}${Day.strip(D,'Vis.go',Day.mark(all))}
    <div class="dy-g"><div>
      ${late.length?`<section class="card dy-box is-late"><div class="dy-h"><h3>Not closed yet <em>${late.length}</em></h3><span>Add the result</span></div>${dayLine(late)}</section>`:''}
      <section class="card dy-box">${Day.sum(day,D===T?'Today':Day.long(D))}${day.length?dayLine(day):Day.nothing('visits',D===T?'No visits today yet':D>T?'Nothing planned':'No visits on this day',ideas.length?'Plan one from the list, or log where you are now.':'',D<T?'':button('Log a visit',D===T?'crmVisitEdit()':`crmVisitEdit({date:'${D}'})`,'btn-sm'))}</section>
    </div><div>
      ${next.length?Day.box('Next visits',`<div class="dy-rows">${next.slice(0,8).map(dayRow).join('')}</div>`,next.length):''}${Day.ideaList(ideas)}
      ${past.length?Day.box('Past visits',`<div class="dy-rows">${show.map(dayRow).join('')}</div>`,past.length,past.length>6?`<button type="button" class="link-btn" onclick="Day.all=!Day.all;crmDraw()">${Day.all?'Show less':'Show all'}</button>`:''):''}
    </div></div></div>`;
}
/* the owner's view of one day: every salesman with his visits, the last 7 days, and where they were */
function crmTeamDay(inner){
  const T=todayISO(), D=Vis.day||T, people=salesmen(), all=state.visits||[], sh=(state.shifts||[]).filter(x=>x.day===D), vs=all.filter(v=>v.date===D), hours=x=>x?.out?(Date.parse(x.out)-Date.parse(x.in))/36e5:0, from=crmPlus(-6);
  if(!people.length)return (inner?'':head('Sales',TITLES.visits))+note('No salesmen yet. Give a person the role Sales in Settings → Users & sign-ins.');
  const pts=[...sh.flatMap(x=>[x.inAt&&[x.inAt,ownerLabel(x.by)+' checked in '+crmTime(x.in)],x.outAt&&[x.outAt,ownerLabel(x.by)+' checked out '+crmTime(x.out)]]),...vs.map(v=>(v.startPoint||v.donePoint)&&[v.startPoint||v.donePoint,ownerLabel(v.by)+' at '+v.company+' '+crmTime(v.startAt||v.doneAt)])].filter(Boolean);
  if(pts.length)setTimeout(()=>crmMap(pts));
  return (inner?'':head('Sales',TITLES.visits))+`<div class="dy">${Day.strip(D,'Vis.go',Day.mark(all))}
    <section class="card dy-box dy-fit">${Day.sum(vs,D===T?'Today':Day.long(D))}</section>
    <div class="dy-people">${people.map(k=>{const l=vs.filter(v=>v.by===k), done=l.filter(v=>v.status==='Done').length, s=sh.filter(x=>x.by===k), late=D===T&&!s.length?ckMissing(k):0;
      return `<section class="card dy-box">${Day.who(k,s.length?'Checked in at '+esc(ckUae(s[0].in)):late?`<em class="dy-red">${esc(PRIV.span(late))} late</em>`:'Not checked in',`<strong>${l.length?done+'/'+l.length:'—'}</strong>`)}${l.length?dayLine(l,true):'<p class="dy-q">No visits on this day.</p>'}</section>`;}).join('')}</div>
    <section class="card erp-table no-sbox dy-box"><div class="dy-h"><h3>Last 7 days</h3></div>${table(['Salesman','Days at work','Hours','Visits done','Postponed','Cancelled','Potential (AED)'],people.map(k=>{const v=all.filter(x=>x.by===k&&x.date>=from&&x.date<=T), s=(state.shifts||[]).filter(x=>x.by===k&&x.day>=from), c=n=>v.filter(x=>x.status===n).length;
      return [`<b>${crmWho(k)}</b>`,esc(new Set(s.map(x=>x.day)).size),esc(nfmt(s.reduce((n,x)=>n+hours(x),0),1)),esc(c('Done')),esc(c('Postponed')),esc(c('Cancelled')),esc(nfmt(crmPot(v),0))];}))}</section>
    ${pts.length?'<section class="card dy-box"><div class="dy-h"><h3>Where they were</h3></div><div id="crm-map" class="crm-map"></div></section>':''}</div>`;
}

/* ================= Time clock: the salesman ================= */
/* minutes since midnight in the UAE of a time, or of "08:45" */
const dayMin=x=>{const t=String(x).length===5?x:ckUae(x);return Number(t.slice(0,2))*60+Number(t.slice(3,5));};
const dayLen=()=>{const h=ckHours();return Math.max(60,dayMin(h.end)-dayMin(h.start));};
function dayDial(){
  const me=meKey(), T=todayISO(), on=crmShift(), list=ckDayShifts(me,T), done=list.filter(x=>x.out), rest=ckBreak(on), late=on?on.late:ckMissing(me), h=ckHours(), work=PRIV.workDay(state,me,T), old=(state.shifts||[]).find(x=>x.by===me&&!x.out&&x.day<T), z=list[list.length-1];
  const big=on?`<b data-ck="${esc(on.id)}"${rest?' data-rest="1"':''}>${ckHMS(rest?Date.now()-Date.parse(rest.from):PRIV.worked(on,new Date().toISOString()))}</b><span>${rest?'On a break':'At work'}</span>`:done.length?`<b>${ckHMS(ckWorked(done))}</b><span>Shift ended</span>`:`<b>${esc(h.start)}</b><span>${work?'Work starts':'No work planned'}</span>`;
  return `<section class="card dy-box dy-clock${rest?' is-rest':on?' is-on':late?' is-late':''}">${Day.ring(ckWorked(list)/6e4/dayLen(),big,'is-l')}
    ${!on&&late?`<p class="dy-red">${esc(PRIV.span(late))} late</p>`:!on&&old?`<p>You did not end your shift of ${esc(fmtDate(old.day))}.</p>`:''}
    <div class="dy-go">${on?`<button type="button" class="btn" onclick="crmDo({op:'break',on:${!rest}},'${rest?'Welcome back.':'Enjoy your break.'}')">${rest?'End break':'Start break'}</button><button type="button" class="btn btn-primary" onclick="ckEnd()">End shift</button>`:`<button type="button" class="btn btn-primary ckc-in" onclick="ckIn(this)">${done.length?'Check in again':'Check in'}</button>`}</div>
    ${list.length?`<div class="dy-facts">${Day.fact('In',esc(ckUae(list[0].in))+' '+ckLate(list[0].late))}${Day.fact('Break',ckRest(list)?esc(ckHM(ckRest(list))):'—')}${Day.fact(z.out?'Out':'Ends',esc(z.out?ckUae(z.out):h.end))}</div>`:''}
    ${on?.inAt?`<div class="dy-at">${CK_PIN}${crmMapLink(on.inAt,on.inPlace||'Where you checked in')}</div>`:''}</section>`;
}
function dayBars(){
  const me=meKey(), T=todayISO(), days=[...Array(7)].map((_,i)=>crmPlus(i-6)), sel=days.includes(Day.at)?Day.at:T, len=dayLen(), w=d=>ckWorked(ckDayShifts(me,d))/6e4, top=Math.max(len,...days.map(w)), l=ckDayShifts(me,sel), a=l[0], z=l[l.length-1], off=PRIV.offOn(state,me,sel);
  return `<section class="card dy-box"><div class="dy-h"><h3>Last 7 days <em>${esc(ckHM(days.reduce((n,d)=>n+w(d),0)*6e4))} h</em></h3></div>
    <div class="dy-bars" style="--len:${Math.round(len/top*100)}%">${days.map(d=>{const m=w(d), x=ckDayShifts(me,d)[0], no=!x&&(PRIV.offOn(state,me,d)||!PRIV.workDay(state,me,d));return `<button type="button" class="${d===sel?'on':''}${x?.late?' is-late':''}${no?' is-off':''}" aria-label="${esc(ckShort(d)+', '+(m?ckHM(m*6e4)+' hours':no?'off':'no hours'))}" onclick="Day.at='${d}';crmDraw()"><em>${m?esc(ckHM(m*6e4)):no?'Off':''}</em><span><i style="height:${m?Math.max(5,Math.round(m/top*100)):0}%"></i></span><small>${d===T?'Today':esc(ckShort(d).slice(0,3))}</small></button>`;}).join('')}</div>
    <div class="dy-facts"><div><small>Day</small><b>${esc(ckShort(sel))}</b></div>${a?Day.fact('In',esc(ckUae(a.in))+' '+ckLate(a.late))+Day.fact('Out',z.out?esc(ckUae(z.out))+(z.auto?' (forgot)':''):sel===T?'At work':'Not ended')+Day.fact('Break',ckRest(l)?esc(ckHM(ckRest(l))):'—')+Day.fact('Hours',esc(ckHM(ckWorked(l)))):Day.fact('Check in',off?'Day off':PRIV.workDay(state,me,sel)?(sel===T?'Not yet':'None'):'No work day')}</div>
    <div class="dy-acts">${button('Correct my hours','ckAskTime()','btn-sm')}${button('Ask for a day off','ckAskOff()','btn-sm')}</div></section>`;
}
function ckMine(){
  const T=todayISO(), me=meKey(), msgs=(state.crmMsgs||[]).filter(m=>m.to===me&&!m.ref).slice(-5).reverse(), ask=(state.crmReqs||[]).filter(r=>r.by===me&&['time','off'].includes(r.type)).slice(-8).reverse();
  if(msgs.length)crmStore.set('msg-seen',msgs[0].at);
  return head('CRM',TITLES.clock)+`<div class="dy">${Track.hint()}${msgs.length?panel('Messages from the office',`<div class="ck-msgs" role="status">${msgs.map(m=>`<div${ckDay(m.at)===T?'':' class="old"'}><p>${esc(m.text)}</p><small>${crmWho(m.by)} · ${esc(stamp(m.at))}</small></div>`).join('')}</div>`):''}
    <div class="dy-g is-clock"><div>${dayDial()}</div><div>${dayBars()}</div></div>
    ${ckDayShifts(me,T).length?`<section class="card dy-box"><div class="dy-h"><h3>Day log</h3></div>${CkBox.html()}${ckLog(me,T,'')}</section>`:''}
    ${ask.length?Day.box('My requests',`<div class="dy-rows">${ask.map(r=>`<div class="dy-row"><div><span><b>${crmReqText(r).replace(/<\/?b>/g,'').replace(/^./,c=>c.toUpperCase())}</b><small>${esc([r.reason,r.note].filter(Boolean).join(' · '))}</small></span></div>${statusChip({Approved:'ok',Denied:'bad',Waiting:'warn'}[r.status],r.status)}</div>`).join('')}</div>`):''}</div>`;
}

/* ================= Time clock: the owner ================= */
/* one day of one person on a line: work, breaks, visits and the time now */
function dayAxis(x,D){
  const h=ckHours(), s0=dayMin(h.start), e0=dayMin(h.end), T=todayISO(), nowM=dayMin(new Date().toISOString()), till=s=>s.out?dayMin(s.out):D===T?nowM:e0, ends=x.l.flatMap(s=>[dayMin(s.in),till(s)]);
  const a=Math.floor((Math.min(s0,...ends)-30)/60)*60, b=Math.ceil((Math.max(e0,...ends)+30)/60)*60, at=m=>Math.max(0,Math.min(100,(m-a)/(b-a)*100)), seg=(f,t,c)=>`<i class="${c}" style="left:${at(f).toFixed(2)}%;width:${Math.max(.6,at(t)-at(f)).toFixed(2)}%"></i>`, step=(b-a)/60>10?180:120, ticks=[];
  for(let m=Math.ceil(a/step)*step;m<=b;m+=step)ticks.push(`<span style="left:${at(m).toFixed(2)}%">${String(m/60).padStart(2,'0')}:00</span>`);
  return `<div class="dy-axis" aria-hidden="true"><div>${seg(s0,e0,'plan')}${x.l.map(s=>seg(dayMin(s.in),till(s),'work')+(s.breaks||[]).map(q=>seg(dayMin(q.from),q.to?dayMin(q.to):nowM,'rest')).join('')).join('')}${(state.visits||[]).filter(v=>v.by===x.k&&v.startAt&&ckDay(v.startAt)===D).map(v=>`<u style="left:${at(dayMin(v.startAt)).toFixed(2)}%"></u>`).join('')}${D===T?`<s style="left:${at(nowM).toFixed(2)}%"></s>`:''}</div>${ticks.join('')}</div>`;
}
function ckToday(){
  const T=todayISO(), D=Clk.day||T, all=salesmen().map(k=>ckState(k,D)), F={here:['Checked in',x=>x.here],late:['Late',x=>x.late],miss:[D===T?'Not checked in':'Absent',x=>x.miss],over:['Did not end the shift',x=>x.over],off:['Day off',x=>x.off]};
  if(Clk.f&&!all.some(F[Clk.f][1]))Clk.f='';
  const stat=k=>{const l=all.filter(F[k][1]);return `<span class="dy-st${Clk.f===k?' on':''}${l.length&&['late','miss','over'].includes(k)?' hot':''}"><button type="button" data-ok${l.length?'':' disabled'} onclick="Clk.set('f','${Clk.f===k?'':k}')"><b>${l.length}</b> ${F[k][0]}</button>${l.length?`<button type="button" data-ok class="dy-st-m" title="Send them a message" aria-label="Send a message: ${F[k][0]}" onclick="ckTell(${esc(JSON.stringify(l.map(x=>x.k)))},'${k}')">${ic('send')}</button>`:''}</span>`;};
  const card=x=>{const {k,l,a,z}=x, n=l.reduce((t,s)=>t+(s.log||[]).length,0), miss=!a&&D===T?ckMissing(k):0;
    const chip=x.on?(ckBreak(z)?statusChip('warn','On a break'):statusChip('ok','At work')):a?(z.out?statusChip(z.auto?'warn':'neutral',z.auto?'Forgot to end':'Finished'):statusChip('warn','Not ended')):x.off?statusChip('neutral','Day off'):x.miss?statusChip('bad',D===T?'Not checked in':'Absent'):statusChip('neutral',PRIV.workDay(state,k,D)?'Not yet':'No work day');
    return `<section class="card dy-box">${Day.who(k,miss?`<em class="dy-red">${esc(PRIV.span(miss))} late</em>`:a?.late?`<em class="dy-red">${esc(PRIV.span(a.late))} late</em>${a.note?' · '+esc(a.note):''}`:a?'On time':'',chip)}${dayAxis(x,D)}
      <div class="dy-facts">${Day.fact('In',a?esc(ckUae(a.in)):'—')}${Day.fact('Out',z?.out?esc(ckUae(z.out)):'—')}${Day.fact('Break',ckRest(l)?esc(ckHM(ckRest(l))):'—')}${Day.fact('Total',x.on?`<span class="ck-run" data-ck="${esc(z.id)}">${ckHMS(PRIV.worked(z,new Date().toISOString()))}</span>`:a?esc(ckHM(ckWorked(l))):'—')}</div>
      <div class="dy-foot"><span class="dy-at">${a?.inAt?CK_PIN+crmMapLink(a.inAt,a.inPlace||'Check-in place'):''}</span><button type="button" data-ok class="link-btn" onclick="Clk.who=${escapeArg(k)};App.render();document.querySelector('.ckm')?.scrollIntoView({behavior:'smooth'})">Day log${n?' · '+crmN(n,'note'):''} →</button></div></section>`;};
  setTimeout(()=>{ckMap();Clk.load();});
  return `<div class="dy">${Day.strip(D,'Clk.go',d=>{const l=salesmen().map(k=>ckState(k,d)), n=l.filter(x=>x.here).length, bad=l.some(x=>x.late||x.miss);return n||bad?[n+'/'+l.length,bad?'late':'done']:null;},T)}
    <div class="dy-sts">${Object.keys(F).map(stat).join('')}</div><div class="dy-people">${all.filter(x=>!Clk.f||F[Clk.f][1](x)).map(card).join('')}</div>${ckMapCard(D)}</div>`;
}

/* ================= The salesman's Dashboard ================= */
function salesHome(){
  const me=meKey(), sales=seen(state.sales), st=n=>sales.filter(o=>qStage(o)===n).length, due=leadsDue().length, visits=(state.visits||[]).filter(v=>v.date===todayISO()&&Day.open(v));
  const quiet=ageRows(me), warn=quiet.filter(x=>x.a.warn), floating=[...seen(roleRows(state,'customers')),...seen(state.leads)].filter(r=>r.owner&&!mineRow(r)), old=crmQuotes(me).filter(x=>x.z.zone!=='green');
  const hour=new Date().getHours(), hello=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening', who=typeof CLOUD!=='undefined'&&CLOUD.name?', '+CLOUD.name.split(' ')[0]:'';
  const tab=x=>`App.go('sales');Sal.set('${x}')`, t=(n,one,many,art,act)=>n?`<button type="button" class="dy-tile" onclick="${act}">${APP_ART[art]||''}<b>${n}</b><span>${n===1?one:many}</span></button>`:'';
  const tiles=[t(st('Request'),'customer waits for a price','customers wait for a price','sales',tab('Request')),t(st('Quotation'),'quotation to send','quotations to send','quotations',tab('Quotation')),t(st('Sent'),'quotation waits for an answer','quotations wait for an answer','invoices',tab('Sent')),
    t(due,'activity is due','activities are due','pipeline',"App.go('pipeline')"),t(quiet.length,'customer is sleeping','customers are sleeping','clock',"App.go('customers')"),t(floating.length,'customer is open to you','customers are open to you','customers',"App.go('customers')")].filter(Boolean);
  const all=r=>`<button type="button" class="link-btn" onclick="App.go('${r}')">See all →</button>`;
  return head('Overview','Dashboard')+
    `<section class="db-hero"><div class="db-hero-t"><small>${esc(new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</small>
      <h2 class="ow-hello">${hello}${esc(who)}.</h2><p>${tiles.length?crmN(tiles.length,'thing')+' waiting for you.':'Nothing is waiting. Visit a customer and add an opportunity.'}</p></div>
      <div class="db-hero-acts">${button('New quotation','salesEdit()','btn-primary','plus')}${button('New opportunity','Pipe.add()','','plus')}</div></section>
    <div class="dy">${crmClockCard()}${Goal.mine()}${tiles.length?`<div class="dy-tiles">${tiles.join('')}</div>`:''}
    ${warn.length?note(warn.length+' of your customers '+(warn.length===1?'is':'are')+' about to become visible to every salesman: '+warn.map(x=>x.name+' (in '+x.a.left+' day'+(x.a.left===1?'':'s')+')').join(', ')+'. A call, a visit or a new request keeps them yours.','warn'):''}
    <div class="dy-g"><div>${Day.box('Visits today',visits.length?dayLine(visits):Day.nothing('visits','No visits left today','',button('Log a visit','crmVisitEdit()','btn-sm')),visits.length||'',all('visits'))}${Day.ideaList()}</div><div>
      ${old.length?Day.box('Quotations to follow up',`<div class="dy-rows">${old.slice(0,8).map(({o,z})=>{const c=get(state,'partners',o.partnerId);return `<div class="dy-row"><button type="button" onclick="App.go('sales');salesView(${escapeArg(o.id)})">${Day.face(c?.name||o.no,c?.image)}<span><b>${esc(c?.name||'—')}</b><small>${esc(o.no+(salesTotal(o)?' · '+nfmt(salesTotal(o),0)+' AED':''))}</small></span></button><div class="dy-end">${crmZoneTag(z)}<button type="button" class="link-btn" onclick="salesLost(${escapeArg(o.id)})">Turn off</button></div></div>`;}).join('')}</div>`,old.length,all('quotations')):''}
      ${quiet.length?Day.box('Sleeping customers',`<div class="dy-rows">${quiet.slice(0,8).map(x=>`<div class="dy-row"><button type="button" onclick="App.go('${x.kind==='Lead'?'pipeline':'customers'}');${x.open}">${Day.face(x.name,x.r.image)}<span><b>${esc(x.name)}</b><small>No contact for ${esc(crmN(x.a.days,'day'))}</small></span></button>${x.a.state==='Floating'?statusChip('neutral','Open to all'):statusChip('warn',x.a.warn?crmN(x.a.left,'day')+' left':'Sleeping')}</div>`).join('')}</div>`,quiet.length):''}
    </div></div></div>`;
}
