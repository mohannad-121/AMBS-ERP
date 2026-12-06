/* ================= AMBS Guide — the whole job from A to Z =================
   The "Guide" button in the top bar opens a short course. Each lesson explains why the step matters,
   then a coach card walks the user through the REAL app: it highlights the exact menu item or button,
   and ticks each step off by itself as soon as the user has really done it (a record saved, a status changed).
   Progress is kept in this browser (localStorage), so the user can stop and continue later. */
(function(){
'use strict';
const KEY='ambs-guide-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- what the app looks like right now (used to tick steps off) ---------- */
function M(){
  const s=(typeof state!=='undefined'&&state)||{};
  const L=k=>(s[k]||[]).length;
  const n=(k,f)=>(s[k]||[]).filter(f).length;
  const sum=(k,f)=>(s[k]||[]).reduce((a,x)=>a+(Number(f(x))||0),0);
  let stores=0;try{stores=typeof custody==='function'?custody(s).length:0;}catch(e){}
  return {
    route:typeof App!=='undefined'?App.route:'',
    customers:L('customers'),suppliers:L('suppliers'),materials:L('materials'),parts:L('parts'),products:L('products'),
    drivers:L('drivers'),purchases:L('purchases'),orders:L('orders'),jobs:L('jobs'),trips:L('trips'),sales:L('sales'),
    stores,
    sites:n('locations',l=>l.ownerType==='customers'),
    partBom:n('recipes',r=>r.kind==='part'),prodBom:n('recipes',r=>r.kind==='product'),
    ordered:n('purchases',p=>!['Draft','Cancelled'].includes(p.status)),
    received:sum('purchases',p=>(p.lines||[]).reduce((a,l)=>a+(Number(l.received)||0),0)),
    released:n('orders',o=>['Released','Completed'].includes(o.status)),
    made:sum('orders',o=>o.received!=null?o.received:(o.status==='Completed'?o.qty:0)),
    salesOk:n('sales',o=>!['Draft','Cancelled'].includes(o.status)),
    onway:n('trips',t=>['On the way','Delivered'].includes(t.status)),
    delivered:n('trips',t=>t.status==='Delivered'),
    profile:typeof SET!=='undefined'?JSON.stringify([SET.company,SET.address,SET.phone,SET.email,SET.trn,SET.logo]):''
  };
}
const more=k=>(m,w)=>m[k]>w[k];

/* ---------- step helpers ---------- */
const go=(route,name,where)=>({t:'Open '+name,go:route,at:'nav:'+route,
  say:`Open <b>${esc(name)}</b>${where?' — it is in the left menu under <b>'+esc(where)+'</b>':' from the left menu'}.`,tip:'Click here'});
const tapNew=(what,k,label='New')=>({t:'Click '+label,at:'new',say:`Click <b>${esc(label)}</b> to start a new ${esc(what)}.`,tip:'Click '+label,
  done:(m,w)=>!!document.querySelector('.modal-back form, #view form.o-form-page')||(k&&m[k]>w[k])});
const save=(t,say,k,label)=>({t,at:'save',say:say+` Then click the red <b>${esc(label||'Save')}</b> button (it is highlighted).`,tip:'Fill the form, then click here',done:more(k)});

/* ---------- the course: chapters → lessons → steps ---------- */
const CH=[
 {id:'start',icon:'🧭',t:'Find your way around',d:'The screen, the menu, search and help.',lessons:[
  {id:'tour',min:3,t:'A quick tour of AMBS',
   why:['AMBS keeps the whole company in one place: what you buy, what you make, what you sell and who delivers it. Every page reads from the same data, so a number typed once shows up everywhere.',
        'This first lesson only shows you where things are. Nothing is changed.'],
   steps:[
    {t:'The home button',at:'css:.o-apps-btn',say:'This button always brings you back to <b>Home</b>, where every app is one click away.',tip:'Home · all apps'},
    go('dashboard','Dashboard','Overview'),
    {t:'The menu groups',at:'css:.o-side-nav',say:'The left menu follows the work: <b>Overview</b> (people you deal with), <b>Master Data</b> (what you stock and make), <b>Operations</b> (buy, make, sell, deliver) and <b>System</b> (reports and settings).',tip:'The whole system is here'},
    {t:'Search anything',at:'css:#o-gsearch-input',say:'Type a customer, a trip number, a driver or an item here to jump straight to it. Press <b>/</b> on the keyboard to start typing.',tip:'Search records and pages'},
    {t:'Ask AMBS',at:'css:.as-fab',say:'Stuck later? <b>Ask AMBS</b> (bottom right) answers questions about any page, any time.',tip:'Your helper'}
   ],
   recap:'You know the home button, the menu groups, search and the helper. Next, set up your company.'}
 ]},
 {id:'setup',icon:'🏢',t:'Set up your company',d:'Done once: profile, store, materials, vendors, customers, drivers.',lessons:[
  {id:'profile',min:2,t:'Company profile',
   why:['Your company name, address, phone and logo are printed on every PDF: purchases, packing lists and delivery notes. Set them once and every document looks right.'],
   steps:[go('settings','Settings & Data','System'),
    {t:'Edit the profile',at:'btn:^Edit company profile$',say:'Click <b>Edit company profile</b>, check the name, address, phone and logo, then click <b>Save</b>.',tip:'Click here',done:more('profile'),
     hint:'Nothing to change? Press Next.'}],
   recap:'Your details now appear on every PDF the system makes.'},
  {id:'store',min:2,t:'Your store (custody location)',
   why:['A custody location is a place where AMBS holds stock, for example <b>Main Store · DIP</b>. Every receipt, production and delivery moves stock in or out of one of these places, so you need at least one.'],
   steps:[go('settings','Settings & Data','System'),
    {t:'Add a store',at:'btn:^Add Custody Location$',say:'Click <b>Add Custody Location</b>, give it a name (for example <i>Main Store · DIP</i>), make sure it is used as AMBS stock, then save.',tip:'Click here',
     done:more('stores'),already:m=>m.stores>0,alreadySay:'You already have a store, so you can press Next.'}],
   recap:'Stock now has a home. Every movement you make will start or end here.'},
  {id:'materials',min:3,t:'Raw materials',
   why:['Raw materials are what you buy to make things: steel tubes, sheets, bolts. Each one has a code, a unit (TUBE, PCS, KG…) and, if you like, a bundle size and a picture.',
        'Add them once. Purchases, Bills of Materials and stock reports all use this list.'],
   steps:[go('materials','Raw Materials','Master Data'),tapNew('raw material','materials','New raw material'),
    save('Fill and save','Type a code and name, for example <i>MS SHS 50×50×2.5 mm</i>, set the unit to <b>TUBE</b> and leave opening stock at 0.','materials')],
   recap:'Your first raw material is in the list. Add the rest the same way.'},
  {id:'vendors',min:3,t:'Vendors',
   why:['Vendors are the companies you buy from. Adding them once lets you pick them in a purchase, and every purchase is then listed on the vendor\'s own page.'],
   steps:[go('suppliers','Vendors','Overview'),tapNew('vendor','suppliers'),
    save('Fill and save','Enter the name, phone and company address. Paste a Google Maps link if you have one.','suppliers')],
   recap:'You can now order from this vendor.'},
  {id:'customers',min:4,t:'Customers and their projects',
   why:['Customers are who you sell and deliver to. Each customer can have several <b>projects</b> (sites), each with its own delivery address, map link and contact person. The driver goes to the project, not to the head office.'],
   steps:[go('customers','Customers','Overview'),tapNew('customer','customers'),
    save('Save the customer','Enter the customer name, code and phone (+971 is already there).','customers'),
    {t:'Add a project',at:['btn:^\\+ ?Project$','btn:^Projects'],say:'Open the customer (click its row), go to <b>Projects</b> and click <b>+ Project</b>. Add the site name, delivery address and contact, then save.',tip:'Projects live here',done:more('sites')}],
   recap:'The customer and the site to deliver to are ready.'},
  {id:'drivers',min:3,t:'Drivers',
   why:['Every delivery needs a driver. A driver whose official papers are not on file is <b>blocked</b> from trips, so the company never sends someone without valid papers.'],
   steps:[go('drivers','Drivers','Overview'),{...tapNew('driver','drivers'),at:['new','btn:^(New|Add) driver$']},
    save('Fill and save','Enter the name and phone, and attach the three official papers: driving licence, Mulkiya and Emirates ID.','drivers')],
   recap:'This driver can now be given trips.'}
 ]},
 {id:'buy',icon:'🛒',t:'Buy materials',d:'Order from a vendor and receive the goods into your store.',lessons:[
  {id:'purchase',min:5,t:'Order and receive materials',
   why:['A purchase goes through three steps: <b>Draft</b> (you are writing it), <b>Ordered</b> (sent to the vendor) and <b>Received</b> (the goods arrived).',
        'Stock only goes up when you receive, using the vendor\'s delivery note. That way the store count always matches what is really on the shelf.'],
   steps:[go('purchase','Purchasing','Operations'),tapNew('purchase','purchases','New purchase request'),
    save('Write the purchase','Choose the vendor and the receiving store, then add lines: which material and how many.','purchases'),
    {t:'Mark it ordered',at:'btn:^Mark ordered$',say:'Open the purchase (click its row) and click <b>Mark ordered</b> once it is sent to the vendor.',tip:'Click when sent',done:more('ordered')},
    {t:'Receive the goods',at:['btn:^Confirm Receipt$','btn:^Receive$'],say:'When the truck arrives, click <b>Receive</b>, type the delivery note number (e.g. DN-1001) and the quantities, then <b>Confirm Receipt</b>.',tip:'Goods arrived?',done:more('received')}],
   recap:'The materials are now in your store. Check Raw Materials: the stock went up.'}
 ]},
 {id:'make',icon:'🏭',t:'Make parts and products',d:'Parts, recipes (BOMs) and production orders.',lessons:[
  {id:'parts',min:3,t:'Parts',
   why:['Parts are the pieces you make (or buy ready): a post, a handrail tube. A manufactured part is made from raw materials.'],
   steps:[go('parts','Parts','Master Data'),tapNew('part','parts','New part'),
    save('Fill and save','Give it a code and name (e.g. <i>Edge protection post 1.2 m</i>), source <b>Manufactured</b>, unit <b>PCS</b>.','parts')],
   recap:'The part exists. Next, tell AMBS what it is made of.'},
  {id:'partbom',min:4,t:'Part recipe (Bill of Materials)',
   why:['A Bill of Materials (BOM) is the recipe: how much raw material one part uses. With it, production takes exactly the right amount out of stock by itself.',
        'Example: one post uses <b>1/5</b> of a 6 m tube and <b>2</b> bolts.'],
   steps:[go('bom','Bills of Materials','Master Data'),tapNew('BOM',null,'New BOM'),
    save('Write the recipe','Pick the part, then each raw material and its formula. A new line appears when the current one is complete.','partBom','Create BOM')],
   recap:'AMBS now knows what one part consumes.'},
  {id:'product',min:5,t:'Product and its recipe',
   why:['A product is what the customer buys, for example an <i>Edge Protection Kit</i>. Its BOM lists how many of each part go into one product. Packing and delivery use it to know what goes on the truck.'],
   steps:[go('products','Products','Master Data'),tapNew('product','products','New product'),
    save('Save the product','Name it (e.g. <i>Edge Protection Kit</i>), unit <b>SET</b>.','products'),
    go('bom','Bills of Materials','Master Data'),tapNew('BOM',null,'New BOM'),
    save('Parts per product','Pick the product, then each part and how many go into one product.','prodBom','Create BOM')],
   recap:'The product and its parts list are ready.'},
  {id:'production',min:5,t:'Make parts (production order)',
   why:['A production order says "make 20 posts". <b>Release</b> it when work starts. When the pieces are finished, <b>Receive pieces</b>: the raw materials are taken out of stock using the BOM, and the finished parts go into the store.'],
   steps:[go('production','Production','Operations'),tapNew('production order','orders','New production order'),
    save('Write the order','Choose the part, the quantity and the store.','orders','Save Draft'),
    {t:'Release it',at:'btn:^Release$',say:'Open the order (click its row) and click <b>Release</b> when production starts.',tip:'Start production',done:more('released')},
    {t:'Receive the pieces',at:'btn:^Receive pieces$',say:'When the pieces are made, click <b>Receive pieces</b>, enter how many, and confirm.',tip:'Pieces finished?',done:more('made')}],
   recap:'The parts are in the store and the raw materials went down by exactly what the BOM says.'}
 ]},
 {id:'deliver',icon:'🚚',t:'Sell and deliver',d:'Pack the order, give it to a driver, deliver it.',lessons:[
  {id:'dispatch',min:4,t:'Create a dispatch job',
   why:['A dispatch job is "send 5 kits to this customer\'s project". AMBS works out the parts to pack from the product\'s BOM.'],
   steps:[go('dispatch','Packing & Dispatch','Operations'),tapNew('dispatch job','jobs'),
    save('Fill the job','Enter a reference, the source store, the customer, the delivery project, the product and quantity. Fulfilment: <b>Pack from parts</b>.','jobs','Save Job')],
   recap:'The job is waiting for a driver on the Deliveries page.'},
  {id:'assign',min:3,t:'Give it to a driver',
   why:['Assigning a driver creates a <b>trip</b> with a number like PL2026-11-001. A driver without papers is blocked here on purpose.'],
   steps:[go('deliveries','Deliveries','Operations'),
    {t:'Assign driver',at:'btn:^Assign driver$',say:'Under <b>Waiting for a driver</b>, click <b>Assign driver</b> on your job. Choose the driver, check the distance, and click <b>Assign driver</b> again.',tip:'Click here',done:more('trips')}],
   recap:'The trip exists and the driver can see it.'},
  {id:'trip',min:4,t:'Pack, drive, deliver',
   why:['The packing list is the checklist for loading the truck, with a large picture of every item. <b>Start trip</b> when the truck leaves and <b>Delivered</b> when the customer has it. Only then does the stock leave your store.'],
   steps:[go('deliveries','Deliveries','Operations'),
    {t:'Print the packing list',at:['btn:^Print packing list$','btn:^Packing list$'],say:'Open the trip (click its row) and click <b>Print packing list</b>. Check every line while loading. Press Next when done.',tip:'For loading the truck'},
    {t:'Start the trip',at:'btn:^Start trip$',say:'Click <b>Start trip</b> when the truck leaves.',tip:'Truck is leaving',done:more('onway')},
    {t:'Mark it delivered',at:'btn:^(Mark as )?delivered$',say:'When the customer has the goods, click <b>Mark as delivered</b> and confirm.',tip:'Goods delivered',done:more('delivered')}],
   recap:'Delivered. The goods left the store and the customer\'s page shows the trip.'},
  {id:'sales',min:3,t:'Sales orders (other sales)',
   why:['For a simple sale of any item (not a packed kit), use a <b>Sales Order</b>: write it, <b>Confirm</b> it, then deliver it fully or in parts.'],
   steps:[go('sales','Sales Orders','Operations'),tapNew('sales order','sales','New sales order'),
    save('Write the order','Choose the customer and add the items and quantities.','sales','Save Order'),
    {t:'Confirm it',at:'btn:^Confirm$',say:'Open the order and click <b>Confirm</b>. It can now be delivered.',tip:'Confirm the order',done:more('salesOk')}],
   recap:'The order is confirmed and ready to deliver.'}
 ]},
 {id:'check',icon:'📈',t:'Check and report',d:'See where everything is, export reports, keep a backup.',lessons:[
  {id:'tracking',min:2,t:'Live Tracking',
   why:['Live Tracking shows every movement: vendor → store, store → production, store → customer, with the trip and the driver. Use it to answer "where did it go?".'],
   steps:[go('tracking','Live Tracking','Overview'),
    {t:'Read the movements',at:'css:#view',say:'Each line is one movement, newest first. Click a line to see its details. Press Next when you are ready.',tip:''}],
   recap:'You can follow any item from the vendor to the customer.'},
  {id:'reports',min:2,t:'Reports and exports',
   why:['Reports turn the daily work into PDFs and Excel files for the office and the owner.'],
   steps:[go('reports','Reports','System'),
    {t:'Download a report',at:['btn:^Stock PDF$','btn:^Stock report$'],say:'Click <b>Stock PDF</b> for a stock report. The other buttons export movements and ledgers. Press Next when done.',tip:'Try it'}],
   recap:'You can print or send the numbers whenever you need them.'},
  {id:'backup',min:2,t:'Keep a backup',
   why:['A backup is one file with all your data. Keep one now and then, especially before big changes.'],
   steps:[go('settings','Settings & Data','System'),
    {t:'Export a backup',at:'btn:^Export Backup',say:'Click <b>Export Backup (JSON)</b> and keep the file somewhere safe. Press Next when done.',tip:'Save a copy'}],
   recap:'That is the whole job, from A to Z. 🎉'}
 ]}
];
const ALL=CH.flatMap(c=>c.lessons.map(l=>({...l,ch:c})));
const byId=id=>ALL.find(l=>l.id===id);

/* ---------- saved progress ---------- */
let P;
try{P=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){P={};}
P.done=P.done||{};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}};
const doneCount=()=>ALL.filter(l=>P.done[l.id]).length;
const nextLesson=after=>{const i=after?ALL.indexOf(after):-1;return ALL.slice(i+1).find(l=>!P.done[l.id])||ALL.find(l=>!P.done[l.id]);};

/* ---------- finding the thing to highlight ---------- */
function vis(e){if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';}
function scopeEl(){return [...document.querySelectorAll('.modal-back')].pop()||null;}
function find1(spec){
  const modal=scopeEl(), root=modal||document;
  if(spec.startsWith('nav:')){if(modal)return null;return [...document.querySelectorAll(`.o-side-link[href="#/${spec.slice(4)}"]`)].find(vis)||null;}
  if(spec==='save'){const f=modal?modal.querySelector('form'):document.querySelector('#view form.o-form-page');const b=f&&f.querySelector('button[type=submit]');return vis(b)?b:null;}
  if(spec==='new')spec='btn:^\\+?\\s*New( |$)';
  if(spec.startsWith('btn:')){
    const re=new RegExp(spec.slice(4),'i');
    for(const e of root.querySelectorAll('button,a.btn,.o-gear-item,[role=tab]')){
      if(!re.test(e.textContent.replace(/\s+/g,' ').trim()))continue;
      if(vis(e))return e;
      const d=e.closest('details:not([open])'),s=d&&d.querySelector('summary');   // inside a closed ⚙ Actions menu
      if(vis(s))return s;
    }
    return null;
  }
  if(spec.startsWith('css:'))return [...root.querySelectorAll(spec.slice(4))].find(vis)||null;
  return null;
}
const findTarget=step=>{for(const s of [].concat(step.at||[])){const e=find1(s);if(e)return e;}return null;};

/* ---------- elements ---------- */
let coach,ring,tip,drawer,timer=null,run=null; // run = {lesson, i, snap, ok, scrolled}
function el(tag,cls){const e=document.createElement(tag);e.className=cls;document.body.append(e);return e;}

/* ---------- the course page (opened by the Guide button) ---------- */
function open(view){
  if(!drawer){drawer=el('div','g-back');drawer.addEventListener('mousedown',e=>{if(e.target===drawer)close();});}
  drawer.innerHTML=`<div class="g-drawer" role="dialog" aria-label="AMBS Guide">${view?lessonView(byId(view)):homeView()}</div>`;
  drawer.hidden=false;document.body.classList.add('g-drawer-on');
  drawer.querySelector('.g-x')?.focus();
}
function close(){if(drawer)drawer.hidden=true;document.body.classList.remove('g-drawer-on');}
function homeView(){
  const n=doneCount(),tot=ALL.length,pct=Math.round(n/tot*100),nx=nextLesson();
  let k=0;
  return `<div class="g-head"><div><div class="g-kicker">AMBS Guide</div><h2>The whole job, from A to Z</h2>
      <p>Short lessons that walk you through the real system: set up your company, buy, make, deliver and report. The guide points at each button and ticks every step off when you have really done it.</p></div>
      <button class="g-x" aria-label="Close guide" onclick="Guide.close()">×</button></div>
    <div class="g-prog"><div class="g-prog-row"><b>${n} of ${tot} lessons done</b><span>${pct}%</span></div><div class="g-bar"><i style="width:${pct}%"></i></div>
      ${nx?`<button class="btn btn-primary g-cta" onclick="Guide.open('${nx.id}')">${n?'Continue':'Start'}: ${esc(nx.t)} →</button>`:'<div class="g-allok">✓ You finished every lesson. Open any of them again whenever you like.</div>'}</div>
    <div class="g-body">${CH.map((c,ci)=>{
      const dn=c.lessons.filter(l=>P.done[l.id]).length;
      return `<section class="g-ch"><div class="g-ch-h"><span class="g-ch-ic">${c.icon}</span><div><div class="g-ch-t">${ci+1}. ${esc(c.t)}</div><div class="g-ch-d">${esc(c.d)}</div></div><span class="g-ch-n">${dn}/${c.lessons.length}</span></div>
        ${c.lessons.map(l=>{k++;const d=P.done[l.id],cur=nx&&nx.id===l.id;
          return `<button class="g-ls${d?' ok':''}${cur?' cur':''}" onclick="Guide.open('${l.id}')"><span class="g-ls-n">${d?'✓':k}</span><span class="g-ls-t">${esc(l.t)}</span><span class="g-ls-m">${l.min} min</span></button>`;}).join('')}</section>`;
    }).join('')}</div>`;
}
function lessonView(l){
  const i=ALL.indexOf(l);
  return `<div class="g-head"><div><div class="g-kicker">${l.ch.icon} ${esc(l.ch.t)} · lesson ${i+1} of ${ALL.length} · ${l.min} min</div><h2>${esc(l.t)}</h2></div>
      <button class="g-x" aria-label="Close guide" onclick="Guide.close()">×</button></div>
    <div class="g-body"><h4>Why it matters</h4>${l.why.map(p=>`<p>${p}</p>`).join('')}
      <h4>What you will do</h4><ol class="g-steps">${l.steps.map(s=>`<li>${esc(s.t)}</li>`).join('')}</ol>
      <p class="g-note">The guide highlights each button for you. If you get stuck, ask the guide to show you again or press Next to skip a step.</p></div>
    <div class="g-foot"><button class="btn btn-ghost" onclick="Guide.open()">← All lessons</button>
      <button class="btn btn-primary" onclick="Guide.start('${l.id}')">${P.done[l.id]?'Do it again':'Start lesson'} →</button></div>`;
}

/* ---------- the coach card that walks through the real app ---------- */
function start(id,i=0){
  const l=byId(id);if(!l)return;
  close();
  run={lesson:l,i,snap:M(),ok:false,scrolled:false,end:false};
  P.cur={id,i};P.min=false;persist();
  if(!coach){coach=el('div','g-coach');ring=el('div','g-ring');tip=el('div','g-tip');}
  document.body.classList.add('g-on');
  paint();
  clearInterval(timer);timer=setInterval(tick,300);tick();
}
function stop(){
  run=null;P.cur=null;persist();clearInterval(timer);timer=null;
  document.body.classList.remove('g-on');
  [coach,ring,tip].forEach(e=>e&&(e.style.display='none'));
}
function step(){return run&&run.lesson.steps[run.i];}
function setStep(i){
  const l=run.lesson;
  if(i>=l.steps.length){P.done[l.id]=true;run.end=true;P.cur=null;persist();paint();return;}
  run.i=Math.max(0,i);run.snap=M();run.ok=false;run.scrolled=false;P.cur={id:l.id,i:run.i};persist();paint();
}
function paint(){
  if(!run)return;
  const l=run.lesson,s=step(),n=l.steps.length;
  coach.style.display='';coach.classList.toggle('min',!!P.min);
  if(P.min){coach.innerHTML=`<button class="g-pill" onclick="Guide.min(false)">🎓 Guide · ${run.end?'done':'step '+(run.i+1)+' of '+n}</button>`;return;}
  const head=`<div class="g-c-h"><div class="g-c-k">${l.ch.icon} ${esc(l.ch.t)}</div><div class="g-c-t">${esc(l.t)}</div>
    <div class="g-c-btns"><button title="Make small" aria-label="Make small" onclick="Guide.min(true)">–</button><button title="Close guide" aria-label="Close guide" onclick="Guide.stop()">×</button></div></div>`;
  if(run.end){
    const nx=nextLesson(l);
    coach.innerHTML=head+`<div class="g-c-b"><div class="g-done">✓ Lesson complete</div><p>${esc(l.recap)}</p></div>
      <div class="g-c-f"><button class="btn btn-ghost btn-sm" onclick="Guide.stop();Guide.open()">All lessons</button>
      ${nx?`<button class="btn btn-primary" onclick="Guide.open('${nx.id}')">Next: ${esc(nx.t)} →</button>`:'<button class="btn btn-primary" onclick="Guide.stop();Guide.open()">Finish 🎉</button>'}</div>`;
    return;
  }
  const already=s.already&&s.already(run.snap);
  const there=!s.go||M().route===s.go;
  coach.innerHTML=head+`<div class="g-c-bar"><i style="width:${Math.round(run.i/n*100)}%"></i></div>
    <div class="g-c-b"><ol class="g-c-steps">${l.steps.map((x,k)=>`<li class="${k<run.i?'ok':k===run.i?'on':''}"><span>${k<run.i?'✓':k+1}</span>${esc(x.t)}</li>`).join('')}</ol>
      <div class="g-say">${s.say}</div>
      ${already?`<div class="g-ok">✓ ${esc(s.alreadySay)}</div>`:''}
      <div class="g-ok" data-g-ok hidden>✓ Done! Moving on…</div>
      <div class="g-hint" data-g-hint hidden>Can't see the highlighted button? ${s.hint?esc(s.hint):'Close any open form first, or press Next to skip this step.'}</div></div>
    <div class="g-c-f"><button class="btn btn-ghost btn-sm" ${run.i?'':'disabled'} onclick="Guide.back()">← Back</button><span class="g-c-n">Step ${run.i+1} of ${n}</span>
      <button class="btn btn-primary" onclick="Guide.next()">${!there?'Take me there':s.done&&!already?'Skip':'Next'} →</button></div>`;
}
function tick(){
  if(!run||run.end){ring.style.display=tip.style.display='none';return;}
  const s=step();if(!s)return;
  // ticks itself off as soon as the user has really done it
  const m=M();
  const ok=s.go?m.route===s.go&&!(typeof App!=='undefined'&&App.record):(s.done&&s.done(m,run.snap));
  if(ok&&!run.ok){run.ok=true;const b=coach.querySelector('[data-g-ok]');if(b)b.hidden=false;setTimeout(()=>{if(run&&run.ok&&step()===s)setStep(run.i+1);},s.go?350:900);}
  // highlight the target
  const t=P.min?null:findTarget(s);
  const hint=coach.querySelector('[data-g-hint]');if(hint)hint.hidden=!!t||!!run.ok;
  if(!t||run.ok){ring.style.display=tip.style.display='none';coach.classList.remove('g-left');return;}
  let r=t.getBoundingClientRect();
  if(!run.scrolled&&(r.bottom<60||r.top>innerHeight-40)){run.scrolled=true;t.scrollIntoView({block:'center',behavior:'smooth'});}
  const pad=t.matches('.o-side-nav,#view')?2:5;
  Object.assign(ring.style,{display:'block',left:r.left-pad+'px',top:r.top-pad+'px',width:r.width+pad*2+'px',height:r.height+pad*2+'px'});
  if(s.tip){
    tip.textContent=s.tip;tip.style.display='block';
    const tw=tip.offsetWidth,th=tip.offsetHeight,below=r.bottom+10+th<innerHeight;
    tip.style.left=Math.max(8,Math.min(innerWidth-tw-8,r.left+r.width/2-tw/2))+'px';
    tip.style.top=(below?r.bottom+10:Math.max(8,r.top-th-10))+'px';
    tip.classList.toggle('up',!below);
  }else tip.style.display='none';
  // keep the coach card from covering the highlighted button
  coach.classList.remove('g-left');
  const c=coach.getBoundingClientRect();
  if(r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top&&r.width<innerWidth*.6)coach.classList.add('g-left');
}

/* ---------- public ---------- */
window.Guide={
  open,close,start,stop,
  next(){const s=step();if(!s)return;if(s.go&&M().route!==s.go){App.go(s.go);return;}setStep(run.i+1);},
  back(){if(run)setStep(run.i-1);},
  min(v){P.min=v;persist();paint();tick();},
  button(){
    if(typeof isOwner==='function'&&isOwner())return '';
    const fresh=!doneCount()&&!P.cur;
    return `<button type="button" class="o-nav-btn o-bell o-guide-btn${fresh?' g-new':''}" onclick="Guide.open()" title="Guide: the whole job from A to Z" aria-label="Guide">${typeof ic==='function'?ic('help'):'?'}<span>Guide</span></button>`;
  }
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer&&!drawer.hidden){e.stopPropagation();close();}},true);
// pick up where the user left off after a reload
if(P.cur&&byId(P.cur.id)){const resume=()=>{if(typeof state!=='undefined'&&state&&document.querySelector('#view'))start(P.cur.id,P.cur.i);else setTimeout(resume,500);};setTimeout(resume,800);}
})();
