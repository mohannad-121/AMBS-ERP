/* Sales targets (Dec 2026): one amount per salesman and month, set by the owner or an administrator in Sales Control › Targets.
   Reached = the orders confirmed in that month, without VAT, of the salesman who owns them; a cancelled order does not count.
   settings.goals = {person: [{from:'2026-12', v:60000}]}: an amount counts from its month on, so changing it never changes
   an earlier month. The server (privacy.js, act 'goals') is the only one that writes it, and a salesman receives only his own. */
'use strict';
const Goal={
  month:'',
  name:m=>new Date(m+'-01T00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'}),
  step:(m,n)=>{const d=new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7)-1+n,1));return d.toISOString().slice(0,7);},
  of(who,m){const list=(state.settings.goals||{})[PRIV.lc(who)]||[];return list.filter(x=>x.from<=m).sort((a,b)=>a.from.localeCompare(b.from)).pop()?.v||0;},
  wonMonth(o){const at=String(saleWonAt(o));if(at.length<=10)return at.slice(0,7);return new Date(Date.parse(at)+4*36e5).toISOString().slice(0,7);},   // UAE time
  orders(who,m){const k=PRIV.lc(who);return seen(state.sales).filter(o=>['Confirmed','Partially delivered','Delivered'].includes(o.status)&&!o.guide&&crmOwnerOf(o)===k&&this.wonMonth(o)===m).sort((a,b)=>String(saleWonAt(b)).localeCompare(String(saleWonAt(a))));},
  row(who,m){const orders=this.orders(who,m), won=round2(orders.reduce((n,o)=>n+salesTotal(o),0)), goal=this.of(who,m);return {who,goal,orders,won,pct:goal?Math.floor(won/goal*100+1e-9):0,left:Math.max(0,round2(goal-won))};},
  people(m){return [...new Set([...salesmen().map(PRIV.lc),...Object.keys(state.settings.goals||{}).filter(k=>this.of(k,m)&&this.orders(k,m).length)])].sort((a,b)=>ownerLabel(a).localeCompare(ownerLabel(b)));},
  aed:n=>nfmt(n,0)+' AED',
  days(){const t=todayISO();return new Date(Date.UTC(+t.slice(0,4),+t.slice(5,7),0)).getUTCDate()-Number(t.slice(8))+1;},
  bar:r=>`<span class="go-bar${r.goal&&r.won>=r.goal?' is-full':''}" role="img" aria-label="${r.pct}% of the target"><i style="width:${Math.min(100,r.pct)}%"></i></span>`,
  say(r,now){return !r.goal?'No target':r.won>=r.goal?'Target reached':this.aed(r.left)+' to go'+(now?' · '+crmN(this.days(),'day')+' left':'');},

  /* ---- the salesman: one slim line on the Dashboard ---- */
  mine(){
    const m=thisMonth(), r=this.row(meKey(),m);if(!r.goal)return '';
    return `<button type="button" data-ok class="go-me" onclick="Goal.show(${escapeArg(meKey())})"><b>Target · ${esc(this.name(m).split(' ')[0])}</b>${this.bar(r)}<span><b>${r.pct}%</b> ${esc(nfmt(r.won,0)+' of '+this.aed(r.goal))}</span><em>${esc(this.say(r,true))}</em></button>`;},
  /* what was sold in the month, and the months before */
  show(who,m=thisMonth()){
    const r=this.row(who,m), past=[1,2,3,4,5,6].map(i=>{const k=this.step(m,-i);return [k,this.row(who,k)];}).filter(([,x])=>x.goal||x.won);
    infoModal((isSalesman()?'My target':'Target · '+ownerLabel(who))+' · '+this.name(m),`<div class="go-top">${r.goal?this.bar(r):''}<p><b>${esc(this.aed(r.won))}</b>${r.goal?' of '+esc(this.aed(r.goal))+' · '+r.pct+'%':''}<span>${esc(this.say(r,m===thisMonth()))}</span></p></div>`+
      panel('Orders',table(['Order','Customer','Confirmed','Amount (AED)'],r.orders.map(o=>[`<b>${esc(o.no)}</b>`+openBtn(`closeModal();salesView(${escapeArg(o.id)})`),esc(get(state,'customers',o.customerId)?.name||'—'),esc(fmtDate(String(saleWonAt(o)).slice(0,10))),`<b class="num">${esc(nfmt(salesTotal(o),2))}</b>`]),'No order confirmed in this month yet.'))+
      (past.length?panel('Months before',table(['Month','Target','Reached',''],past.map(([k,x])=>[esc(this.name(k)),esc(x.goal?this.aed(x.goal):'—'),esc(this.aed(x.won)),x.goal?`<b>${x.pct}%</b>`:'']))):''));},

  /* ---- the owner ---- */
  card(){
    const m=thisMonth(), rows=this.people(m).map(k=>this.row(k,m));if(!rows.length||isSalesman()||!crmBoss())return '';
    const set=rows.some(r=>r.goal);
    return `<section class="card go-card"><div class="card-head"><div class="card-title">Sales targets · ${esc(this.name(m))}</div><button type="button" data-ok class="link-btn" onclick="Goal.open()">${set?'Change targets':'Set targets'} →</button></div>
      <div class="ow-list">${rows.map(r=>`<button type="button" data-ok class="go-line" onclick="Goal.show(${escapeArg(r.who)})"><b>${crmWho(r.who)}</b>${r.goal?this.bar(r):'<span class="go-bar is-none"></span>'}<span>${r.goal?`<b>${r.pct}%</b> `:''}${esc(this.aed(r.won)+(r.goal?' of '+this.aed(r.goal):''))}</span><em>${esc(this.say(r,true))}</em></button>`).join('')}</div></section>`;},
  open(){Ctl.tab='goals';this.month='';App.go('control');},
  go(n){this.month=this.step(this.month||thisMonth(),n);App.render();},
  tab(){
    const m=this.month||thisMonth(), old=m<thisMonth(), rows=this.people(m).map(k=>this.row(k,m)), sum=f=>rows.reduce((n,r)=>n+f(r),0), all={goal:sum(r=>r.goal),won:round2(sum(r=>r.won))};all.pct=all.goal?Math.floor(all.won/all.goal*100):0;all.left=Math.max(0,all.goal-all.won);
    const cells=r=>`<td class="num" data-h="Reached">${esc(nfmt(r.won,0))}</td><td data-h="Progress">${r.goal?`<span class="go-p">${this.bar(r)}<b>${r.pct}%</b></span>`:'—'}</td><td data-h="To go">${esc(this.say(r,m===thisMonth()))}</td>`;
    return `<div class="go-nav"><button type="button" data-ok class="btn btn-sm" aria-label="Month before" onclick="Goal.go(-1)">‹</button><b>${esc(this.name(m))}</b><button type="button" data-ok class="btn btn-sm" aria-label="Next month" ${m>=this.step(thisMonth(),12)?'disabled':''} onclick="Goal.go(1)">›</button></div>`+
      (rows.length?`<form onsubmit="event.preventDefault();Goal.save(this)"><table class="go-t"><thead><tr><th>Salesman</th><th class="num">Target (AED)</th><th class="num">Reached (AED)</th><th>Progress</th><th>To go</th></tr></thead><tbody>
        ${rows.map(r=>`<tr><td data-h="Salesman"><button type="button" data-ok class="link-btn" onclick="Goal.show(${escapeArg(r.who)},'${m}')"><b>${crmWho(r.who)}</b></button></td><td class="num" data-h="Target (AED)">${old?esc(r.goal?nfmt(r.goal,0):'—'):`<input class="inp" type="number" inputmode="numeric" min="0" step="1" data-who="${esc(r.who)}" aria-label="Target of ${crmWho(r.who)} in AED" placeholder="e.g. 100000" value="${r.goal||''}">`}</td>${cells(r)}</tr>`).join('')}
        ${rows.length>1?`<tr class="go-sum"><td data-h="Salesman"><b>All</b></td><td class="num" data-h="Target (AED)"><b>${esc(all.goal?nfmt(all.goal,0):'—')}</b></td>${cells(all)}</tr>`:''}</tbody></table>
        ${old?'':`<div class="go-save"><button class="btn btn-primary" data-ok type="submit">Save</button><span class="sub">It counts from ${esc(this.name(m))} on, every month, until you change it.</span></div>`}</form>`:'<div class="ld-empty">There is no salesman yet. Add one in Settings › Users &amp; sign-ins with the role Sales.</div>');},
  async save(f){
    const goals={};for(const i of f.querySelectorAll('[data-who]'))goals[i.dataset.who]=i.value===''?0:Number(i.value);
    await crmDo({op:'goals',month:this.month||thisMonth(),goals},'Targets saved.');}
};
