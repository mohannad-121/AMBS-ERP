/* The menus of Odoo CRM for the super admin (Dec 2026): Sales, Reporting and Configuration, on top of every CRM page.
   Sales: My Pipeline, My Activities, My Quotations, Teams, Customers. Reporting: Forecast, Products quoted, Pipeline, Leads, Activities.
   Configuration: Settings, Sales Teams, Teams Members, Activity Types, Activity Plans, Stages, Tags, Lost Reasons.
   Everything set here is kept in state.settings (web, validDays, teams, actTypes, actPlans, stages, tags, lostWhy) and counts for everybody.
   Loaded before app.js; uses its helpers only when a screen is drawn. */
'use strict';
/* ================= The menu bar ================= */
const CRM_MENU=[
  ['Sales',[['My Pipeline',"App.go('pipeline')"],['My Activities',"App.go('acts')"],['My Quotations',"App.go('quotations')"],['Teams',"App.go('teams')"],['Customers',"App.go('customers')"]]],
  ['Reporting',[['CRM Dashboard',"App.go('crmdash')"],['Forecast',"Rep.open('forecast')"],['Products quoted',"Rep.open('items')"],['Pipeline',"Rep.open('pipeline')"],['Leads',"Rep.open('leads')"],['Activities',"Rep.open('acts')"]]],
  ['Configuration',[['Settings',"Cfg.open('settings')"],['Sales Teams',"Cfg.open('teams')"],['Teams Members',"Cfg.open('members')"],['-','Activities'],['Activity Types',"Cfg.open('types')"],['Activity Plans',"Cfg.open('plans')"],['-','Pipeline'],['Stages',"Cfg.open('stages')"],['Tags',"Cfg.open('tags')"],['Lost Reasons',"Cfg.open('lost')"]]]];
const CRM_PAGES={crmdash:'Reporting',pipeline:'Sales',leads:'Sales',acts:'Sales',quotations:'Sales',teams:'Sales',customers:'Sales',crmrep:'Reporting',crmset:'Configuration'};
function crmBar(){
  if(!isOwner()||!CRM_PAGES[App.route])return '';
  return `<nav class="cb" aria-label="CRM menus">${CRM_MENU.map(([g,rows])=>`<details class="cb-m"><summary${CRM_PAGES[App.route]===g?' class="on"':''}>${g}<i aria-hidden="true"></i></summary><div class="cb-d">${rows.map(([l,a])=>l==='-'?`<h6>${a}</h6>`:`<button type="button" data-ok onclick="this.closest('details').open=false;${a}">${l}</button>`).join('')}</div></details>`).join('')}</nav>`;
}
/* one menu at a time; a click beside it or Escape closes it */
document.addEventListener('click',e=>{for(const d of document.querySelectorAll('.cb-m[open]'))if(!d.contains(e.target))d.open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of document.querySelectorAll('.cb-m[open]')){d.open=false;d.querySelector('summary').focus();}});

/* ================= Teams ================= */
const crmTeams=()=>SET.teams?.length?SET.teams:[{id:'sales',name:'Sales',lead:'',people:salesmen().map(PRIV.lc)}];
const teamHas=(id,k)=>!!crmTeams().find(t=>t.id===id)?.people.includes(PRIV.lc(k));
const teamOf=k=>crmTeams().find(t=>t.people.includes(PRIV.lc(k)));
const crmFace=k=>`<span class="fc is-man" style="--f:${faceColor(ownerLabel(k)||'Office')}" title="${crmWho(k)}">${esc(initials(ownerLabel(k)||'Office'))}</span>`;
function crmTeamsPage(){
  const m=thisMonth(), open=crmPipeRows().filter(x=>!x.won), aed=v=>nfmt(v,0)+' AED';
  return head('CRM',TITLES.teams,button('New team',"Cfg.team('')",'btn-primary','plus'))+`<div class="tm">${crmTeams().map(t=>{
    const mine=open.filter(x=>t.people.includes(x.owner)), quo=seen(state.sales).filter(o=>o.status==='Draft'&&o.lines.length&&t.people.includes(crmOwnerOf(o))), rows=t.people.map(k=>Goal.row(k,m)), goal=rows.reduce((n,r)=>n+r.goal,0), won=round2(rows.reduce((n,r)=>n+r.won,0)), orders=rows.reduce((n,r)=>n+r.orders.length,0), all={goal,won,pct:goal?Math.floor(won/goal*100):0}, late=mine.filter(x=>actState(x.next)==='late').length;
    const line=(l,n,v,act,bad)=>`<button type="button" data-ok class="tm-r${bad?' is-bad':''}" onclick="${act}"><span>${l}</span><b>${n}</b><em>${v}</em></button>`, pipe=flt=>`Pipe.who='t:${t.id}';Pipe.flt='${flt}';App.go('pipeline')`;
    return `<section class="card tm-c"><header><div><h2>${esc(t.name)}</h2>${t.lead?`<small>Team leader: ${crmWho(t.lead)}</small>`:''}</div><button type="button" data-ok class="btn btn-sm" onclick="Cfg.team('${t.id}')">Edit</button></header>
      <div class="tm-f">${t.people.map(crmFace).join('')||'<small>No members yet</small>'}</div>
      ${line('Open opportunities',mine.length,esc(aed(mine.reduce((n,x)=>n+x.value,0))),pipe(''))}${late?line('Late activities',late,'',pipe('late'),true):''}${line('Quotations',quo.length,esc(aed(quo.reduce((n,o)=>n+salesTotal(o),0))),"App.go('quotations')")}${line('Orders this month',orders,esc(aed(won)),'Goal.open()')}
      ${goal?`<button type="button" data-ok class="tm-g" onclick="Goal.open()">${Goal.bar(all)}<span><b>${all.pct}%</b> of ${esc(aed(goal))}</span></button>`:''}</section>`;}).join('')}</div>`;
}

/* ================= My Activities: everything that is planned ================= */
const Acts={flt:'',who:'',
  set(k,v){this[k]=v;App.render();},
  rows(){
    const out=[], put=(t,r,name,owner)=>{if(r.next)out.push({t,id:r.id,name,owner,d:r.next,w:r.nextWhat||'',first:true});for(const x of r.acts||[])out.push({t,id:r.id,name,owner,d:x.d,w:x.w});};
    for(const l of seen(state.leads))if(leadOpen(l))put('leads',l,oppName(l),PRIV.lc(l.owner));
    for(const c of seen(roleRows(state,'customers')))if(c.active!==false)put('customers',c,c.name,PRIV.lc(c.owner));
    return out.sort((a,b)=>a.d.localeCompare(b.d));},
  page(){
    const all=this.rows().filter(x=>!this.who||x.owner===(this.who==='-'?'':this.who)), n=s=>all.filter(x=>actState(x.d)===s).length, list=this.flt?all.filter(x=>actState(x.d)===this.flt):all;
    const open=x=>x.t==='leads'?`pipeOpen('leads',${escapeArg(x.id)})`:`App.go('customers');masterView('customers',${escapeArg(x.id)})`;
    return head('CRM',TITLES.acts)+`<section class="card erp-table"><div class="mv-tabs">${[['','All',all.length],['late','Overdue',n('late')],['today','Today',n('today')],['next','Planned',n('next')]].map(([k,l,c])=>`<button type="button" data-ok class="mv-tab${this.flt===k?' on':''}" onclick="Acts.set('flt','${k}')">${l} <b>${c}</b></button>`).join('')}
        <select class="sel ac-who" aria-label="Salesperson" onchange="Acts.set('who',this.value)"><option value="">All salespeople</option>${salesmen().map(k=>`<option value="${esc(k)}"${this.who===k?' selected':''}>${crmWho(k)}</option>`).join('')}<option value="-"${this.who==='-'?' selected':''}>Office</option></select></div>
      ${table(['Activity','Contact or opportunity','Salesperson','Due',''],list.slice(0,400).map(x=>{const w=Act.split(x.w);return [`<b>${esc(w.type)}</b>${w.text?`<div class="sub">${esc(w.text)}</div>`:''}`+openBtn(open(x)),esc(x.name),x.owner?crmWho(x.owner):'Office',crmNextTag(x.d),x.first?`<div class="inv-acts">${okBtn('Mark done',`event.stopPropagation();Act.done('${x.t}',${escapeArg(x.id)})`)}</div>`:''];}),'No activity is planned.')}</section>`;}
};

/* ================= Reporting ================= */
const REP_TABS=[['forecast','Forecast'],['items','Products quoted'],['pipeline','Pipeline'],['leads','Leads'],['acts','Activities']];
/* Products quoted (Dec 2026, the owner): how much of a product each salesman put on his quotations in a period, e.g. safety nets
   this month: Sanoob 10, Noman 20, split by colour. A quotation counts on its quotation date, whatever happened to it after;
   "Won" is the part that became an order. Requests without a price are not quoted yet. The colour is the item's Color field,
   else the colour word in its name ("AM STD NET 6.3 X 3.1 Mtr Red"). */
const RQ_COLS=['Red','Yellow','Blue','Green','Orange','White','Black','Grey'];
const RepQ={from:'',to:'',cat:'',col:'',
  month(n){const d=new Date(todayISO()+'T12:00:00Z');d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);const a=d.toISOString().slice(0,10);d.setUTCMonth(d.getUTCMonth()+1);d.setUTCDate(0);return [a,d.toISOString().slice(0,10)];},
  range(){if(!this.from)[this.from,this.to]=this.month(0);return [this.from,this.to||this.from];},
  set(k,v){this[k]=v;if(k==='from'&&this.to&&v>this.to)this.to=v;if(k==='to'&&v<this.from)this.from=v;App.render();},
  span(n){[this.from,this.to]=this.month(n);App.render();},
  catOf(it){const i=it||{};return i.category||(i.partId&&get(state,'parts',i.partId)?.category)||(i.productId&&get(state,'products',i.productId)?.category)||'No category';},
  colour(it,name){const c=String(it?.color||'').trim();if(c)return c.charAt(0).toUpperCase()+c.slice(1).toLowerCase();const w=String(name).match(new RegExp('\\b('+RQ_COLS.join('|')+'|gray)\\b','i'));return w?(w[1].toLowerCase()==='gray'?'Grey':w[1].charAt(0).toUpperCase()+w[1].slice(1).toLowerCase()):'No colour';},
  /* one row per quotation line in the period */
  lines(){const [a,b]=this.range(), out=[];
    for(const o of seen(state.sales)){if(o.status==='Draft'&&qStage(o)==='Request')continue;const d=String(o.date||o.at||'').slice(0,10);if(!d||d<a||d>b)continue;
      const who=crmOwnerOf(o)||'', won=['Confirmed','Partially delivered','Delivered'].includes(o.status);
      for(const l of o.lines||[]){if(!l.sku||!(l.qty>0))continue;const it=item(state,l.sku), name=labelOf(state,l.sku)||l.name||'—';
        out.push({o,who,won,sku:l.sku,name,qty:+l.qty,unit:it?.unit||'',value:(l.price||0)*l.qty,cat:this.catOf(it),col:this.colour(it,name)});}}
    return out;},
  open(who,col){const rows=(this.shown||[]).filter(x=>(who===null||x.who===who)&&(!col||x.col===col));
    infoModal((who===null?'Everybody':who?ownerLabel(who):'Office')+(col?' · '+col:''),table(['Quotation','Date','Customer','Item','Quantity','Status'],rows.map(x=>[`<b>${esc(x.o.no)}</b>`+openBtn(`closeModal();App.go('sales');salesView(${escapeArg(x.o.id)})`),esc(fmtDate(x.o.date)),esc(get(state,'partners',x.o.partnerId)?.name||'—'),esc(x.name),esc(nfmt(x.qty,0)+(x.unit?' '+x.unit:'')),x.won?statusChip('ok','Won'):x.o.status==='Cancelled'?statusChip('bad','Lost'):statusChip('info','Quoted')]),'Nothing here.'));},
  page(tabs){
    const [a,b]=this.range(), all=this.lines(), cats=[...new Set(all.map(x=>x.cat))].sort();
    if(this.cat===''&&cats.some(c=>/safety net/i.test(c)))this.cat=cats.find(c=>/safety net/i.test(c));
    const inCat=all.filter(x=>!this.cat||this.cat==='*'||x.cat===this.cat), cols=[...new Set(inCat.map(x=>x.col))].sort((p,q)=>(RQ_COLS.indexOf(p)+1||99)-(RQ_COLS.indexOf(q)+1||99));
    if(this.col&&!cols.includes(this.col))this.col='';
    const rows=this.shown=inCat.filter(x=>!this.col||x.col===this.col), show=this.col?[this.col]:cols;
    const people=[...new Set([...salesmen(),...rows.map(x=>x.who)])].filter(k=>rows.some(x=>x.who===k)||salesmen().includes(k));
    const sum=(l,f=x=>x.qty)=>l.reduce((n,x)=>n+f(x),0), q=n=>n?nfmt(n,0):'—', cell=(who,col,n)=>n?`<button type="button" data-ok class="link-btn" onclick="RepQ.open(${who===null?'null':escapeArg(who)},${col?escapeArg(col):"''"})"><b>${esc(nfmt(n,0))}</b></button>`:'—';
    const pick=(l,k,opts,v)=>`<label>${l}<select class="sel" aria-label="${l}" onchange="RepQ.set('${k}',this.value)">${opts.map(([x,y])=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(y)}</option>`).join('')}</select></label>`;
    const line=who=>{const l=rows.filter(x=>x.who===who);return [`<b>${esc(who?ownerLabel(who):'Office')}</b>`,...show.map(c=>cell(who,c,sum(l.filter(x=>x.col===c)))),cell(who,'',sum(l)),esc(q(new Set(l.map(x=>x.o.id)).size)),esc(q(sum(l.filter(x=>x.won)))),esc(q(sum(l,x=>x.value)))];};
    const items=[...new Set(rows.map(x=>x.name))].sort().map(n=>{const l=rows.filter(x=>x.name===n);return [`<b>${esc(n)}</b>`,...people.map(k=>esc(q(sum(l.filter(x=>x.who===k))))),`<b>${esc(q(sum(l)))}</b>`];});
    return head('CRM','Products quoted')+`<section class="card erp-table">${tabs}
      <div class="rp-by"><label>From<input class="inp" type="date" aria-label="From" value="${esc(a)}" onchange="if(this.value)RepQ.set('from',this.value)"></label><label>To<input class="inp" type="date" aria-label="To" value="${esc(b)}" onchange="if(this.value)RepQ.set('to',this.value)"></label>
        <span class="rq-quick">${okBtn('This month','RepQ.span(0)')}${okBtn('Last month','RepQ.span(-1)')}</span>
        ${pick('Product group','cat',[['*','All products'],...cats.map(c=>[c,c])],this.cat||'*')}${pick('Colour','col',[['','All colours'],...cols.map(c=>[c,c])],this.col)}</div>
      <div class="rp-c">${hbars(people.map(k=>({label:k?ownerLabel(k):'Office',value:sum(rows.filter(x=>x.who===k)),go:`RepQ.open(${escapeArg(k)},${this.col?escapeArg(this.col):"''"})`})).filter(x=>x.value),{fmt:v=>nfmt(v,0),empty:'Nothing quoted in this period.'})}</div>
      ${rows.length?table(['Salesman',...show,'Total quantity','Quotations','Won (became an order)','Value (AED)'],[...people.map(line),...(people.length>1?[[`<b>Total</b>`,...show.map(c=>cell(null,c,sum(rows.filter(x=>x.col===c)))),cell(null,'',sum(rows)),esc(q(new Set(rows.map(x=>x.o.id)).size)),esc(q(sum(rows.filter(x=>x.won)))),esc(q(sum(rows,x=>x.value)))]]:[])])+
        `<h4 class="erp-sub-head" style="padding:0 16px">Per item</h4>`+table(['Item',...people.map(k=>k?ownerLabel(k):'Office'),'Total'],items):''}
      <p class="sub" style="padding:8px 16px 14px">A quotation counts on its date, whether it was won, lost or is still open. Click a number to see the quotations behind it.</p></section>`;
  }
};
const REP_SUM={count:['Count',()=>1],value:['Expected revenue (AED)',x=>x.value],due:['Prorated revenue (AED)',x=>x.value*x.pct/100]};
const REP_BY={stage:['Stage',x=>[x.stage]],who:['Salesperson',x=>[x.owner?ownerLabel(x.owner):'Office']],team:['Sales team',x=>[teamOf(x.owner)?.name||'No team']],month:['Expected closing',x=>[x.month]],made:['Created in',x=>[x.made]],cust:['Customer',x=>[x.cust]],source:['Source',x=>[x.source||'Not set']],tag:['Tags',x=>x.tags.length?x.tags:['No tag']],lost:['Lost reason',x=>x.lost?[x.lost]:[]],
  type:['Activity type',x=>[x.type]],state:['Status',x=>[x.state]]};
const Rep={tab:'forecast',sum:{pipeline:'value',leads:'count',acts:'count'},by:{pipeline:'stage',leads:'made',acts:'type'},
  open(t){this.tab=t;App.go('crmrep');},
  set(k,v){if(k==='tab')this.tab=v;else this[k][this.tab]=v;App.render();},
  /* every opportunity, with the quotations that have none of their own */
  deals(leadsOnly){
    const own=new Set(seen(state.leads).flatMap(l=>l.salesId?[l.salesId]:[])), out=[];
    const put=(t,r,lost,at)=>{const x=pipeRow(t,r);if(!x)return;const won=x.won||r.stage==='Won', col=won?'Won':x.col;
      out.push({t,id:r.id,name:x.name,cust:x.cust,owner:x.owner,value:x.value,tags:x.tags,source:t==='leads'?r.source:'Quotation',month:(won?String(at||'').slice(0,7):x.month)||'',made:String(r.at||r.date||'').slice(0,7),stage:lost?'Lost':pipeName(col),pct:lost?0:won?100:t==='leads'?oppPct(r,col):pipePct(col),lost:lost||''});};
    for(const l of seen(state.leads))put('leads',l,l.stage==='Lost'?l.lost?.reason||'Other':'',l.closedAt);
    if(!leadsOnly)for(const o of seen(state.sales))if(!own.has(o.id)&&!(o.leadId&&crmRow('leads',o.leadId)))put('sales',o,o.status==='Cancelled'?o.lost?.reason||'Cancelled':'',saleWonAt(o));
    return out;},
  /* planned now, and done before (read from the notes "Call done" and from the visits) */
  acts(){
    const out=Acts.rows().map(x=>({t:x.t,id:x.id,name:x.name,owner:x.owner,type:Act.split(x.w).type,month:x.d.slice(0,7),state:{late:'Overdue',today:'Today',next:'Planned'}[actState(x.d)]}));
    const types=[...actTypes(),...ACT_BASE].map(t=>t.name), byName=new Map(salesmen().flatMap(k=>[[k,k],[ownerLabel(k).toLowerCase(),k]]));
    for(const t of ['leads','customers'])for(const r of seen(rowsOf(state,t)))for(const l of r.log||[]){const s=String(l.text||'').replace(/^\([^)]*\) /,''), type=types.find(n=>s.startsWith(n+' done'));
      if(type)out.push({t,id:r.id,name:t==='leads'?oppName(r):r.name,owner:byName.get(String(l.by||'').toLowerCase())||PRIV.lc(r.owner),type,month:String(l.at).slice(0,7),state:'Done'});}
    for(const v of state.visits||[])if(v.status==='Done')out.push({t:v.leadId?'leads':'customers',id:v.leadId||v.partnerId,name:v.company,owner:PRIV.lc(v.by),type:'Visit',month:v.date.slice(0,7),state:'Done'});
    return out;},
  groups(){
    const t=this.tab, rows=t==='acts'?this.acts():this.deals(t==='leads'), by=this.by[t], val=REP_SUM[this.sum[t]][1], m=new Map();
    for(const x of rows)for(const k of REP_BY[by][1](x)){const g=m.get(k)||{k,rows:[],sum:0};g.rows.push(x);g.sum+=val(x);m.set(k,g);}
    const order=by==='stage'?[...pipeCols().map(p=>p[2]),'Lost']:null, list=[...m.values()].sort((a,b)=>order?order.indexOf(a.k)-order.indexOf(b.k):['month','made'].includes(by)?(a.k||'9999').localeCompare(b.k||'9999'):b.sum-a.sum);
    return list.map(g=>({...g,label:['month','made'].includes(by)?pipeMonth(g.k):g.k||'—'}));},
  /* the records behind one bar */
  show(i){const g=this.shown[i];if(!g)return;const open=x=>x.t==='customers'?`closeModal();App.go('customers');masterView('customers',${escapeArg(x.id)})`:`pipeOpen('${x.t}',${escapeArg(x.id)})`, acts=this.tab==='acts';
    infoModal(g.label,table(acts?['Activity','Contact or opportunity','Salesperson','Month']:['Opportunity','Customer','Salesperson','Stage','Expected revenue (AED)'],g.rows.slice(0,300).map(x=>acts?[`<b>${esc(x.type)}</b>`+openBtn(open(x)),esc(x.name),x.owner?crmWho(x.owner):'Office',esc(pipeMonth(x.month))]:[`<b>${esc(x.name)}</b>`+openBtn(open(x)),esc(x.cust),x.owner?crmWho(x.owner):'Office',esc(x.stage),x.value?esc(nfmt(x.value,2)):'—'])));},
  page(){
    const t=this.tab, tabs=`<div class="mv-tabs">${REP_TABS.map(([k,l])=>`<button type="button" data-ok class="mv-tab${t===k?' on':''}" onclick="Rep.set('tab','${k}')">${l}</button>`).join('')}</div>`;
    if(t==='items')return RepQ.page(tabs);
    if(t==='forecast')return crmPipelinePage(true);   // the pipeline by month (pipe.js)
    const by=t==='acts'?['type','who','state','month']:t==='leads'?['made','stage','who','team','source','tag','lost','cust']:['stage','who','team','month','made','source','tag','lost','cust'], name=k=>t==='acts'&&k==='month'?'Month':REP_BY[k][0];
    const pick=(l,k,rows,v)=>`<label>${l}<select class="sel" aria-label="${l}" onchange="Rep.set('${k}',this.value)">${rows.map(([a,b])=>`<option value="${a}"${a===v?' selected':''}>${b}</option>`).join('')}</select></label>`;
    const list=this.shown=this.groups(), sum=this.sum[t], total=list.reduce((n,g)=>n+g.sum,0), fmt=v=>nfmt(v,0)+(sum==='count'?'':' AED');
    return head('CRM',t==='acts'?'Activities report':REP_TABS.find(x=>x[0]===t)[1]+(t==='forecast'?'':' report'))+`<section class="card erp-table">${tabs}<div class="rp-by">${t==='acts'?'':pick('Measure','sum',Object.entries(REP_SUM).map(([k,v])=>[k,v[0]]),sum)}${pick('Group by','by',by.map(k=>[k,name(k)]),this.by[t])}</div>
      <div class="rp-c">${hbars(list.slice(0,30).map((g,i)=>({label:g.label,value:g.sum,go:`Rep.show(${i})`})),{fmt,empty:'Nothing to show yet.'})}</div>
      ${list.length?table([name(this.by[t]),'Count',...(sum==='count'?[]:[REP_SUM[sum][0]]),'Share'],list.map((g,i)=>[`<b>${esc(g.label)}</b>`+openBtn(`Rep.show(${i})`),esc(nfmt(g.rows.length,0)),...(sum==='count'?[]:[esc(nfmt(g.sum,0))]),total?Math.round(g.sum/total*100)+'%':'—'])):''}</section>`;}
};

/* ================= Configuration ================= */
const CFG_TABS=[['settings','Settings'],['teams','Sales Teams'],['members','Teams Members'],['types','Activity Types'],['plans','Activity Plans'],['stages','Stages'],['tags','Tags'],['lost','Lost Reasons']];
/* on a phone the row of tabs rolls to the open one */
const tabSeen=()=>{const b=$('#view .mv-tabs'), on=b?.querySelector('.on');if(on)b.scrollLeft=on.offsetLeft-b.clientWidth/2+on.offsetWidth/2;};
const Cfg={tab:'settings',
  open(t){this.tab=t;App.go('crmset');},
  set(t){this.tab=t;App.render();},
  save:(k,v,more)=>commit(s=>{s.settings={...s.settings,[k]:v};more?.(s);}),
  async now(k,v,text,more){try{await this.save(k,v,more);crmDraw();if(text)toast(text,'ok');}catch(e){toast(e.message,'bad');}},
  id:()=>key().replace(/[^a-z0-9]/gi,'').toLowerCase().slice(0,10),
  page(){
    const t=this.tab, add={teams:['New team',"Cfg.team('')"],members:['Add user','userEdit()'],types:['New activity type','Cfg.type(-1)'],plans:['New plan',"Cfg.plan('')"],stages:['New stage',"Cfg.stage('')"],tags:['New tag',"Cfg.word('tags','')"],lost:['New reason',"Cfg.word('lost','')"]}[t];
    setTimeout(tabSeen);return head('CRM',CFG_TABS.find(x=>x[0]===t)[1],add?button(add[0],add[1],'btn-primary','plus'):'')+`<section class="card erp-table cf"><div class="mv-tabs">${CFG_TABS.map(([k,l])=>`<button type="button" data-ok class="mv-tab${t===k?' on':''}" onclick="Cfg.set('${k}')">${l}</button>`).join('')}</div>${this[t+'Tab']()}</section>`;},

  /* ---- Settings ---- */
  settingsTab(){
    const t=crmT(), h=ckHours(), on=Web.on();
    return `<div class="st-list cf-set"><label class="st-row cf-sw"><span class="st-ic" aria-hidden="true">${ic('ok')}</span><span class="st-t"><b>Online acceptance</b><small>The customer gets a link with the quotation and clicks Accept or Decline</small></span><input type="checkbox" role="switch" aria-label="Online acceptance" ${on?'checked':''} onchange="Cfg.now('web',this.checked,this.checked?'Customers can accept online.':'Switched off. Links that were sent do not open the quotation any more.')"></label>
      ${stRow('invoice','Quotations are valid for',crmN(SET.validDays||30,'day')+' · filled in on every new quotation','Cfg.valid()')}${stRow('chart','Sales targets','One amount per salesman and month','Goal.open()')}
      ${stRow('clock','Time limits and work hours','Sleeping after '+t.sleep+' days, floating after '+t.float+' · work '+h.start+' to '+h.end,"stControl('times')")}${stRow('pdf','Document layout','How quotations look on paper','docLookEdit()')}</div>`;},
  valid(){formModal('Quotations are valid for',`<div class="form-grid">${input('Days','days',String(SET.validDays||30),{type:'number',extra:'min="1" max="365" step="1"'})}</div>`,async f=>{const n=Number(valOf(f,'days'));need(Number.isInteger(n)&&n>=1&&n<=365,'Between 1 and 365 days.');await this.save('validDays',n);return 'Saved.';},{page:false,size:'sm'});},

  /* ---- Sales Teams and their members ---- */
  teamsTab(){return table(['Sales team','Team leader','Members'],crmTeams().map(t=>[`<b>${esc(t.name)}</b>`+openBtn(`Cfg.team('${t.id}')`),t.lead?crmWho(t.lead):'—',t.people.map(crmWho).join(', ')||'—']));},
  team(id){
    const old=crmTeams().find(t=>t.id===id), all=[...new Set([...salesmen().map(PRIV.lc),...(old?.people||[])])], many=crmTeams().length>1;
    const form=formModal(old?old.name:'New team',`<div class="form-grid">${input('Name','name',old?.name||'',{extra:'maxlength="60" placeholder="e.g. Abu Dhabi"'})}${select('Team leader','lead',all.map(k=>[k,ownerLabel(k)]),old?.lead||'',false,'Nobody')}</div>
      <fieldset class="cf-ck"><legend>Members</legend>${all.map(k=>{const t=teamOf(k);return `<label><input type="checkbox" name="p" value="${esc(k)}" ${old?.people.includes(k)?'checked':''}> ${crmWho(k)}${t&&t.id!==id?` <small>now in ${esc(t.name)}</small>`:''}</label>`;}).join('')||'<small>There is no salesman yet.</small>'}</fieldset>${old&&many?'<button type="button" class="btn btn-sm cf-del" data-del>Delete team</button>':''}`,async f=>{
      const name=valOf(f,'name'), people=[...f.querySelectorAll('[name=p]:checked')].map(i=>i.value), nid=old?.id||this.id();need(name,'Enter the name of the team.');need(!crmTeams().some(t=>t.id!==id&&t.name.toLowerCase()===name.toLowerCase()),'There is already a team with this name.');
      const row={id:nid,name:name.slice(0,60),lead:valOf(f,'lead'),people}, list=crmTeams().map(t=>t.id===id?row:{...t,people:t.people.filter(k=>!people.includes(k))});if(!old)list.push(row);   // one person, one team
      await this.save('teams',list);return 'Saved.';},{page:false,size:'md',text:'Save'});
    this.del(form,()=>this.now('teams',crmTeams().filter(t=>t.id!==id),'Team deleted.'));},
  /* "Delete" inside a window */
  del(form,fn){const b=form.querySelector('[data-del]');if(b)b.onclick=()=>{closeModal(form.closest('.modal-back'));fn();};},
  membersTab(){const m=thisMonth();return table(['Member','Sales team','Target of this month','Open opportunities'],salesmen().map(PRIV.lc).map(k=>{const g=Goal.of(k,m);return [`<b>${crmWho(k)}</b>`+openBtn(`Cfg.member(${escapeArg(k)})`),esc(teamOf(k)?.name||'No team'),g?esc(nfmt(g,0)+' AED'):'—',esc(crmPipeRows().filter(x=>!x.won&&x.owner===k).length)];}),'There is no salesman yet. Click “Add user”.');},
  member(k){
    const was=teamOf(k), m=thisMonth(), g=Goal.of(k,m);
    return formModal(ownerLabel(k),`<div class="form-grid">${select('Sales team','team',crmTeams().map(t=>[t.id,t.name]),was?.id||'',false,'No team')}${input('Target per month (AED)','goal',String(g||''),{type:'number',extra:'min="0" step="1" placeholder="e.g. 100000"'})}</div><button type="button" class="btn btn-sm" data-ok onclick="closeModal(this.closest('.modal-back'));userEdit(${escapeArg(k)})">Job and sign-in</button>`,async f=>{
      const to=valOf(f,'team'), v=valOf(f,'goal')===''?0:Number(valOf(f,'goal'));need(Number.isFinite(v)&&v>=0,'The target must be 0 or more.');
      if(to!==(was?.id||''))await this.save('teams',crmTeams().map(t=>({...t,people:t.id===to?[...t.people,k]:t.people.filter(x=>x!==k)})));
      if(v!==g)await crmAct({op:'goals',month:m,goals:{[k]:v}});return 'Saved.';},{page:false,size:'md'});},

  /* ---- Activity Types ---- */
  typesTab(){const T=actTypes();return table(['Activity type','Due after','Summary that is filled in',''],T.map((t,i)=>[`<b>${esc(t.name)}</b>`+openBtn(`Cfg.type(${i})`),t.days?esc(crmN(t.days,'day')):'The same day',esc(t.text||'—'),this.arrows('actTypes',i,T.length)]));},
  /* the place in the list */
  arrows:(k,i,n,lo=0,hi=n-1)=>`<div class="inv-acts cf-mv">${[[-1,'↑','Move up'],[1,'↓','Move down']].map(([d,c,l])=>`<button type="button" data-ok class="btn btn-sm" aria-label="${l}" title="${l}" ${i+d<lo||i+d>hi||i<lo||i>hi?'disabled':''} onclick="event.stopPropagation();Cfg.step('${k}',${i},${d})">${c}</button>`).join('')}</div>`,
  list:k=>({actTypes:()=>actTypes(),stages:()=>pipeCols().map(([k,pct,name])=>({k,name,pct})),lostWhy:()=>lostWhy(),tags:()=>crmInterests()}[k]()),
  step(k,i,d){const l=this.list(k).slice();[l[i],l[i+d]]=[l[i+d],l[i]];return this.now(k,l);},
  type(i){
    const T=actTypes(), old=T[i], form=formModal(old?old.name:'New activity type',`<div class="form-grid">${input('Name','name',old?.name||'',{extra:'maxlength="30" placeholder="e.g. Site visit"'})}${input('Due after (days)','days',String(old?.days??1),{type:'number',extra:'min="0" max="365" step="1"'})}${input('Summary (optional)','text',old?.text||'',{full:true,extra:'maxlength="80" placeholder="e.g. Ask about the price"'})}</div>${old&&T.length>1?'<button type="button" class="btn btn-sm cf-del" data-del>Delete</button>':''}`,async f=>{
      const name=valOf(f,'name'), days=Number(valOf(f,'days')||0);need(name,'Enter the name.');need(!name.includes(':'),'The name cannot have a “:”.');need(!T.some((t,n)=>n!==i&&t.name.toLowerCase()===name.toLowerCase()),'This type is already there.');need(Number.isInteger(days)&&days>=0&&days<=365,'Between 0 and 365 days.');
      const row={name,days,text:valOf(f,'text').slice(0,80)}, list=old?T.map((t,n)=>n===i?row:t):[...T,row], was=old?.name;
      await this.save('actTypes',list,s=>{if(!was||was===name)return;const to=w=>w===was?name:w?.startsWith(was+': ')?(name+w.slice(was.length)).slice(0,120):w;
        for(const t of ['customers','leads'])for(const r of rowsOf(s,t)){if(r.nextWhat)r.nextWhat=to(r.nextWhat);if(r.acts)r.acts=r.acts.map(x=>({...x,w:to(x.w)}));}
        if(s.settings.actPlans)s.settings.actPlans=s.settings.actPlans.map(p=>({...p,steps:p.steps.map(x=>x.type===was?{...x,type:name}:x)}));});
      return 'Saved.';},{page:false,size:'md'});
    this.del(form,()=>this.now('actTypes',T.filter((_,n)=>n!==i),'Deleted.'));},

  /* ---- Activity Plans ---- */
  plansTab(){return (actPlans().length?'':'<p class="cf-say">A plan is a list of activities that is planned with one click, for example: call today, send the offer after 2 days, call again after a week.</p>')+table(['Plan','Activities'],actPlans().map(p=>[`<b>${esc(p.name)}</b>`+openBtn(`Cfg.plan(${escapeArg(p.id)})`),esc(p.steps.map(x=>x.type+(x.days?' (day '+x.days+')':'')).join(' → '))]),'No plan yet.');},
  stepRow:x=>`<div class="cf-step"><select class="sel" name="st" aria-label="Activity type">${[...new Set([...actTypes().map(t=>t.name),...(x?.type?[x.type]:[])])].map(n=>`<option${n===x?.type?' selected':''}>${esc(n)}</option>`).join('')}</select><input class="inp" name="sx" aria-label="Summary" maxlength="80" placeholder="e.g. Ask about the price" value="${esc(x?.text||'')}"><label>after <input class="inp" name="sd" aria-label="Days after the start" type="number" min="0" max="365" step="1" value="${x?.days??0}"> days</label><button type="button" class="od-x" aria-label="Remove" title="Remove" onclick="this.parentNode.remove()">${ic('trash')}</button></div>`,
  plan(id){
    const old=actPlans().find(p=>p.id===id), T=actTypes(), steps=old?.steps||[{type:T[0].name,text:'',days:0},{type:T[0].name,text:'',days:7}];
    const form=formModal(old?old.name:'New plan',`<div class="form-grid">${input('Name','name',old?.name||'',{full:true,extra:'maxlength="60" placeholder="e.g. New customer"'})}</div><div class="cf-steps">${steps.map(this.stepRow).join('')}</div><button type="button" class="btn btn-sm" onclick="this.previousElementSibling.insertAdjacentHTML('beforeend',Cfg.stepRow())">Add an activity</button>${old?' <button type="button" class="btn btn-sm cf-del" data-del>Delete plan</button>':''}`,async f=>{
      const name=valOf(f,'name');need(name,'Enter the name.');const list=[...f.querySelectorAll('.cf-step')].map(r=>{const v=n=>r.querySelector(`[name=${n}]`).value.trim(), days=Number(v('sd')||0);need(Number.isInteger(days)&&days>=0&&days<=365,'The days are between 0 and 365.');return {type:v('st'),text:v('sx').slice(0,80),days};}).sort((a,b)=>a.days-b.days);
      need(list.length&&list.length<=20,'A plan has 1 to 20 activities.');const row={id:old?.id||this.id(),name:name.slice(0,60),steps:list};await this.save('actPlans',old?actPlans().map(p=>p.id===id?row:p):[...actPlans(),row]);return 'Saved.';},{page:false,size:'lg'});
    this.del(form,()=>this.now('actPlans',actPlans().filter(p=>p.id!==id),'Plan deleted.'));},

  /* ---- Stages ---- */
  stagesTab(){const L=pipeCols(), rows=crmPipeRows();return table(['Stage','Chance to win','Cards',''],L.map(([k,p,n],i)=>[`<b>${esc(n)}</b>`+openBtn(`Cfg.stage('${k}')`),p+'%',esc(rows.filter(x=>x.col===k).length),this.arrows('stages',i,L.length,1,L.length-2)]));},
  stage(k){
    const L=this.list('stages'), old=L.find(x=>x.k===k), won=k==='Won', form=formModal(old?old.name:'New stage',`<div class="form-grid">${input('Name','name',old?.name||'',{extra:'maxlength="40" placeholder="e.g. Negotiation"'})}${won?'':input('Chance to win (%)','pct',String(old?.pct??75),{type:'number',extra:'min="0" max="100" step="1"'})}</div>${PRIV.ownStage(k)?'<button type="button" class="btn btn-sm cf-del" data-del>Delete stage</button>':''}`,async f=>{
      const name=valOf(f,'name'), pct=won?100:Number(valOf(f,'pct'));need(name,'Enter the name.');need(!L.some(x=>x.k!==k&&x.name.toLowerCase()===name.toLowerCase())&&name.toLowerCase()!=='lost','There is already a stage with this name.');need(Number.isFinite(pct)&&pct>=0&&pct<=100,'The chance is between 0 and 100%.');
      if(old)await this.save('stages',L.map(x=>x===old?{...x,name,pct}:x));else{const at=L.findIndex((x,i)=>i&&x.pct>pct);await this.save('stages',L.toSpliced(at<0?L.length-1:at,0,{k:'c_'+this.id(),name,pct}));}return 'Saved.';},{page:false,size:'md'});
    this.del(form,()=>this.now('stages',L.filter(x=>x.k!==k),'Stage deleted. Its cards are back in the stage they had before.'));},

  /* ---- Tags and Lost Reasons: one word, changed everywhere it is used ---- */
  WORD:{tags:{key:'tags',one:'tag',max:60,eg:'e.g. Safety nets',rows:s=>[...(roleRows(s,'customers')||[]),...(s.leads||[])],has:(r,w)=>(r.interests||[]).includes(w),put(r,a,b){if(!r.interests?.includes(a))return;r.interests=[...new Set(r.interests.flatMap(x=>x===a?b?[b]:[]:[x]))];if(!r.interests.length)delete r.interests;}},
    lost:{key:'lostWhy',one:'lost reason',max:80,eg:'e.g. Delivery too late',rows:s=>[...(s.leads||[]),...(s.sales||[])],has:(r,w)=>r.lost?.reason===w,put(r,a,b){if(b&&r.lost?.reason===a)r.lost.reason=b;}}},
  wordTab(k,columns){const W=this.WORD[k], L=this.list(W.key), rows=W.rows(state).filter(r=>!r.masked);return table(columns,L.map((w,i)=>[`<b>${esc(w)}</b>`+openBtn(`Cfg.word('${k}',${escapeArg(w)})`),esc(rows.filter(r=>W.has(r,w)).length),...(k==='lost'?[this.arrows(W.key,i,L.length)]:[])]));},
  tagsTab(){return this.wordTab('tags',['Tag','Used on']);},
  lostTab(){return this.wordTab('lost',['Lost reason','Used on','']);},
  word(k,w){
    const W=this.WORD[k], L=this.list(W.key), n=w?W.rows(state).filter(r=>!r.masked&&W.has(r,w)).length:0;
    const form=formModal(w||'New '+W.one,`<div class="form-grid">${input('Name','name',w,{full:true,extra:`maxlength="${W.max}" placeholder="${W.eg}"`})}</div>${n?`<p class="sub">Used on ${crmN(n,'record')}. ${k==='tags'?'A change counts there too.':'A new name counts there too; deleting keeps it there.'}</p>`:''}${w&&L.length>1?'<button type="button" class="btn btn-sm cf-del" data-del>Delete</button>':''}`,async f=>{
      const v=valOf(f,'name');need(v,'Enter the name.');if(k==='tags')need(!v.includes(','),'A tag cannot have a comma.');need(v===w||!L.some(x=>x!==w&&x.toLowerCase()===v.toLowerCase()),'This is already in the list.');
      await this.save(W.key,w?L.map(x=>x===w?v:x):[...L,v],s=>{if(w&&w!==v)for(const r of W.rows(s))W.put(r,w,v);});return 'Saved.';},{page:false,size:'sm'});
    this.del(form,()=>this.now(W.key,L.filter(x=>x!==w),'Deleted.',s=>{if(k==='tags')for(const r of W.rows(s))W.put(r,w,'');}));}
};

function crmDashboardPage(){
  const today=todayISO(), month=today.slice(0,7);
  const open=crmPipeRows().filter(x=>!x.won);
  const sales=seen(state.sales), drafts=sales.filter(o=>o.status==='Draft');
  const quotes=drafts.filter(o=>qStage(o)!=='Request');
  const orders=sales.filter(o=>['Confirmed','Partially delivered','Delivered'].includes(o.status)&&saleWonAt(o).slice(0,7)===month);
  const activities=Acts.rows().filter(x=>x.d&&x.d<=today);
  const total=(rows,value)=>rows.reduce((n,row)=>n+value(row),0);
  const money=rows=>pipeAed(total(rows,salesTotal));
  const metric=(label,value,detail,icon)=>`<div class="db-kpi"><span class="db-kpi-ic db-art">${kpiArt(icon)}</span><b>${esc(String(value))}</b><span>${esc(label)}</span><small>${esc(detail)}</small></div>`;
  const card=(title,body)=>`<section class="card"><header class="card-head"><h2>${esc(title)}</h2></header><div class="dsh-cb">${body}</div></section>`;
  const line=(label,value,action='')=>{
    const text=`<span>${esc(label)}</span><strong>${esc(String(value))}</strong>`;
    return action?`<button type="button" class="dsh-line" onclick="${action}">${text}</button>`:`<div class="dsh-line">${text}</div>`;
  };
  const stageLines=pipeCols().filter(([key])=>key!=='Won').map(([key,,name])=>{
    const rows=open.filter(x=>x.col===key);
    return line(name,rows.length+' · '+pipeAed(total(rows,x=>x.value)));
  }).join('');
  const topDeals=[...open].sort((a,b)=>b.value-a.value).slice(0,5).map(x=>line(x.name,pipeAed(x.value),`pipeOpen('${x.t}',${escapeArg(x.id)})`)).join('');
  const dueRows=activities.map(x=>{
    const w=Act.split(x.w), action=x.t==='leads'?`pipeOpen('leads',${escapeArg(x.id)})`:`App.go('customers');masterView('customers',${escapeArg(x.id)})`;
    return line([x.name,w.text||w.type,ownerLabel(x.owner)].filter(Boolean).join(' · '),x.d===today?'Today':fmtDate(x.d),action);
  });
  const due=dueRows.slice(0,5).join('')+(dueRows.length>5?`<details class="dsh-more"><summary>Show ${dueRows.length-5} more follow-ups</summary>${dueRows.slice(5).join('')}</details>`:'');
  const quoteLines=QUOTE_STAGES.map(stage=>{
    const rows=drafts.filter(o=>qStage(o)===stage);
    return line(({Request:'Requests for quotation',Quotation:'Draft quotations',Sent:'Sent quotations'})[stage],stage==='Request'?rows.length:rows.length+' · '+money(rows));
  }).join('');
  const quoteRoute=oneList()?'quotations':'sales';
  return head('CRM',TITLES.crmdash,button('Open pipeline',"App.go('pipeline')"),button('View quotations',`App.go('${quoteRoute}')`))+
    `<div class="dsh"><div class="db-kpis dsh-kpis">
      ${metric('Open pipeline',pipeAed(total(open,x=>x.value)),open.length+' open opportunities','chart')}
      ${metric('Outstanding quotations',money(quotes),quotes.length+' draft or sent','invoice')}
      ${metric('Orders won this month',money(orders),orders.length+' sales orders','cart')}
      ${metric('Follow-ups due',activities.length,activities.filter(x=>x.d<today).length+' overdue','clock')}
    </div><div class="dsh-row">${card('Follow-ups due',due||line('No follow-ups due',''))}${card('Open pipeline by stage',stageLines)}</div>
    <div class="dsh-row">${card('Highest-value open opportunities',topDeals||line('No open opportunities',''))}${card('Quotation status',quoteLines)}</div></div>`;
}
