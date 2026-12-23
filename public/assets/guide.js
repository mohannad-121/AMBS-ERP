/* ================= AMBS Guide — the whole job from start to end =================
   The "Guide" button in the top bar opens a short course. Each lesson explains why the step matters,
   then a coach card walks the user through the REAL app: it highlights the exact menu item or button,
   and ticks each step off by itself as soon as the user has really done it (a record saved, a status changed).
   Progress is kept in this browser (localStorage), so the user can stop and continue later. */
(function(){
'use strict';
const KEY='ambs-guide-v2';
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
    customers:rowsOf(s,'customers').length,suppliers:rowsOf(s,'suppliers').length,materials:L('materials'),parts:L('parts'),products:L('products'),
    drivers:L('drivers'),purchases:L('purchases'),orders:L('orders'),jobs:L('jobs'),trips:L('trips'),sales:L('sales'),
    stores,leads:L('leads'),
    sites:n('locations',l=>l.ownerType==='customers'),
    partBom:n('recipes',r=>r.kind==='part'),prodBom:n('recipes',r=>r.kind==='product'),
    ordered:n('purchases',p=>!['Draft','Cancelled'].includes(p.status)),
    received:sum('purchases',p=>(p.lines||[]).reduce((a,l)=>a+(Number(l.received)||0),0)),
    released:n('orders',o=>['Released','Completed'].includes(o.status)),
    made:sum('orders',o=>o.received!=null?o.received:(o.status==='Completed'?o.qty:0)),
    salesOk:n('sales',o=>!['Draft','Cancelled'].includes(o.status)),
    onway:n('trips',t=>['On the way','Delivered'].includes(t.status)),
    delivered:n('trips',t=>t.status==='Delivered'),
    attributes:L('attributes'),workcenters:L('workcenters'),alts:n('recipes',r=>!!r.alt),salesAll:L('sales'),transfersDone:n('transfers',t=>t.status==='Done'),
    started:n('orders',o=>!!o.startedAt),stepsDone:sum('orders',o=>(o.steps||[]).filter(x=>x.done).length),
    sent:n('events',e=>e.type==='Sent to subcontractor'),scraps:n('events',e=>e.type==='Scrap'),counts:n('events',e=>e.type==='Physical Stock Check'),
    invoices:sum('sales',o=>(o.invoices||[]).length),posted:sum('sales',o=>(o.invoices||[]).filter(i=>i.status==='Posted').length),
    payments:sum('sales',o=>(o.invoices||[]).reduce((a,i)=>a+(i.payments||[]).length,0)),
    profile:typeof SET!=='undefined'?JSON.stringify([SET.company,SET.address,SET.phone,SET.email,SET.trn,SET.logo]):''
  };
}
const more=k=>(m,w)=>m[k]>w[k];

/* ---------- step helpers ---------- */
/* salesmen and the owner have the quotations on one page, the Quotation List */
const go=(route,name,where)=>['clock','visits'].includes(route)?{get boss(){return bossDay();},get t(){return 'Open '+(this.boss?TITLES.teamday:name);},get go(){return this.boss?'teamday':route;},get at(){return 'nav:'+this.go;},
  get say(){return `Open <b>${esc(this.boss?TITLES.teamday:name)}</b> — it is in the left menu under <b>CRM</b>.`;},tip:'Click here'}:route==='sales'?{get t(){return 'Open '+(oneList()?'Quotation List':name);},get go(){return oneList()?'quotations':route;},get at(){return 'nav:'+this.go;},
  get say(){return oneList()?'Open <b>Quotation List</b> from the left menu.':`Open <b>${esc(name)}</b> — it is in the left menu under <b>${esc(where)}</b>.`;},tip:'Click here'}:({t:'Open '+name,go:route,at:'nav:'+route,
  say:`Open <b>${esc(name)}</b>${where?' — it is in the left menu under <b>'+esc(where)+'</b>':' from the left menu'}.`,tip:'Click here'});
const tapNew=(what,k,label='New')=>({t:'Click '+label,at:'new',say:`Click <b>${esc(label)}</b> to start a new ${esc(what)}.`,tip:'Click '+label,
  done:(m,w)=>!!document.querySelector('.modal-back form, #view form.o-form-page')||(k&&m[k]>w[k])});
const save=(t,say,k,label)=>({t,at:'save',say:say+` Then click the red <b>${esc(label||'Save')}</b> button (it is highlighted).`,tip:'Fill the form, then click here',done:more(k)});

/* ---------- the course: chapters → lessons → steps ---------- */
const CH=[
 {id:'start',icon:'🧭',t:'Find your way around',d:'The screen, the menu, records, search, alerts and help.',lessons:[
  {id:'tour',min:3,t:'A quick tour of AMBS',
   why:['AMBS keeps the whole company in one place: what you buy, what you make, what you sell, who delivers it and what the customer pays. Every page reads from the same data, so a number typed once shows up everywhere.',
        'This lesson only shows you where things are. Nothing is changed.'],
   steps:[
    {t:'The home button',at:'css:.o-apps-btn',say:'This button always brings you to <b>Home</b>: one search box for everything. Type a customer, a quotation number or a page (for example <i>deliv</i>) and click the result, or press Enter twice. The jobs of every day are small buttons under it, and <b>All pages</b> opens the full list. The <b>Back</b> button next to it returns to where you came from.',tip:'Home · all apps'},
    go('dashboard','Dashboard','Overview'),
    {t:'The menu, grouped by app',at:'css:.o-side-nav',say:'The left menu is grouped like Odoo apps, in the order of the work: <b>CRM</b>, <b>Sales</b>, <b>Purchase</b>, <b>Manufacturing</b>, <b>Inventory</b>, <b>Tracking</b>, <b>Transport</b>, <b>Products</b> and <b>System</b>. A <b>red number</b> on a menu means something is waiting for you there.',tip:'The menu'},
    {t:'Search anything',at:'css:#o-gsearch-input',say:'Type a page, something to do (<i>new customer</i>), a customer, a number, a driver or an item here. <b>Word after word</b>: press <b>Enter</b> after a word to keep it, type the next one (<i>crm</i>, <i>pipeline</i>, <i>new</i>), and press <b>Enter</b> on the empty box to open the first result, or click any result. Press <b>/</b> or <b>Ctrl+K</b> to jump to it from anywhere.',tip:'Search'},
    {t:'Ask AMBS',at:'css:.as-fab',say:'Stuck? <b>Ask AMBS</b> (bottom right; on a phone under <b>More</b>) answers questions about any page, any time, in plain words. The lesson <i>Ask AMBS</i> shows more.',tip:'Your helper'}],
   recap:'You know Home, the menu groups, the red numbers, search and the helper.'},
  {id:'records',min:3,t:'Lists, records and the ⚙ Actions menu',
   why:['Every list works the same way. Click a row or a card to open the record as a full page. The <b>next step</b> (Confirm, Release, Receive…) and <b>Edit</b> are at the top; everything else (PDF, Excel, Duplicate, Cancel, Archive, Delete) is in <b>⚙ Actions</b> at the top right.',
        'The <b>status bar</b> on the right of a record shows where it is (Draft → Confirmed → Delivered). The small boxes with a number (<b>smart buttons</b>) open what is linked to it: deliveries, invoices, stock moves.',
        'Forms are saved in the browser while you type. If you leave a form by mistake, it comes back with <i>Your unsaved draft is back</i>, even on your phone.'],
   steps:[go('customers','Customers','CRM'),
    {t:'Search and filter',at:'css:.o-osearch input',say:'Type in the list’s search box. Choose <b>Search Name for…</b> or a suggestion: your choice becomes a filter chip. Add more chips to narrow down. <b>★ Favorites</b> saves the current search under a name.',tip:'Search this list'},
    {t:'Kanban, list or map',at:'css:.o-view-switch',say:'Switch between cards, a table and (for customers, vendors and drivers) a map with a pin per project, factory or driver. The choice is remembered.',tip:'Change the view'},
    {t:'Open a record',at:'css:#view',say:'Click any card or row to open it. Look for the <b>⚙ Actions</b> menu at the top right, the status bar and the smart buttons. Press Next when you are ready.',tip:''}],
   recap:'Click to open, next step at the top, everything else under ⚙ Actions.'},
  {id:'alerts',min:2,t:'Bell, dark mode and your phone',
   why:['The <b>bell</b> counts your unsaved drafts and the things that need someone: orders waiting for a driver, trips ready to leave, purchases to receive, delivery notes to approve. Something new shows on a small card, without sound.',
        'AMBS is <b>live</b>: what a colleague saves, a file, a check-in or a location shows on your screen by itself, no refresh needed. The small light in the top bar is green while it is live, and the bell lists it under <b>Just now</b>. A form you are filling in is never disturbed: the changes come when you close it.',
        'The <b>moon</b> icon switches to dark mode. On a phone, AMBS works like an app: install it from the browser with <b>Add to Home Screen</b>.'],
   steps:[{t:'The bell',at:'css:.o-bell:not(.o-guide-btn)',say:'Click the bell to see drafts and things waiting. Click a line to go straight there.',tip:'What is waiting'},
    {t:'Dark mode',at:'css:.theme-btn',say:'The moon switches to dark mode, the sun back. PDFs and photos are never darkened. Press Next.',tip:'Light / dark'}],
   recap:'You will not miss what is waiting, on the computer or on the phone.'},
  {id:'ask',min:2,t:'Ask AMBS: questions, pages and hints',
   why:['<b>Ask AMBS</b> (the round button at the bottom right) answers in plain words, with the steps. It works offline: nothing leaves your browser.',
        'Ask a question (<i>how does reverse charge VAT work</i>, <i>record an advance payment</i>), or type <i>open</i> and a page name (<i>open vendor bills</i>) to go there. The chips at the top change with the page you are on, and under an answer it adds hints from your own data: purchases waiting for your approval, letters of credit expiring, advances to refund, this quarter’s net VAT.'],
   steps:[{t:'Open Ask AMBS',at:['css:.as-fab','btn:Ask AMBS —','css:.m-tab[onclick^="Mobile.more"]'],say:'Click the round button at the bottom right. On a phone: <b>More</b> → <b>Ask AMBS</b>.',tip:'Your helper',done:()=>!!document.querySelector('.as-form textarea')&&!document.querySelector('.as-form').closest('[hidden]')},
    {t:'Ask something',at:'css:.as-form textarea',say:'Type a question, for example <i>how do I pay a vendor bill</i>, and press Enter. Or click one of the tips. Press Next when you have read the answer.',tip:'Type here'}],
   recap:'Whenever you are stuck, ask: you get the steps and what is waiting in your own data.'}
 ]},
 {id:'setup',icon:'🏢',t:'Set up your company',d:'Done once: profile, stores, attributes, materials, work centers, vendors, customers, drivers.',lessons:[
  {id:'profile',min:2,t:'Company profile',
   why:['Your company name, address, phone, TRN and logo are printed on every PDF: purchases, packing lists, delivery notes and tax invoices. Set them once and every document looks right.'],
   steps:[go('settings','Settings',''),
    {t:'Edit the profile',at:'btn:Logo and operator name',say:'Under <b>General Settings › Companies</b> type the name, phone, email, address and tax registration (TRN) and click <b>Save</b> on top. <b>Logo and operator name</b> opens the logo.',tip:'Click here',done:more('profile'),hint:'Nothing to change? Press Next.'}],
   recap:'Your details now appear on every PDF the system makes.'},
  {id:'store',min:4,t:'Stores, shelves and store steps',
   why:['A <b>custody location</b> is a place where AMBS holds stock, for example <b>Main Store · DIP</b>. Every receipt, production and delivery moves stock in or out of one of these places.',
        'A store can have <b>sub-locations</b> (Shelf A, Yard) with a <b>Parent location</b>: it shows as <i>Main Store / Shelf A</i>.',
        'A store can also work in <b>steps</b>: receipts in 1, 2 (Input) or 3 (Input → Quality Control) steps, deliveries in 2 steps (pick to Output) and manufacturing in 2 or 3 steps (Pre-production / Post-production). Each step is a <b>Ready</b> transfer you validate when the goods really moved. One step is the simple default.'],
   steps:[go('settings','Settings',''),
    {t:'Open Locations',at:'btn:Manage Locations',say:'Click <b>Manage Locations</b> (General Settings › Companies).',tip:'Click here'},
    {t:'Add a store',at:'btn:^Add Custody Location$',say:'Click <b>Add Custody Location</b>, name it (for example <i>Main Store · DIP</i>), paste its Google Maps link (used to measure trip distances) and save. For a shelf, choose the store as <b>Parent location</b>.',tip:'Click here',
     done:more('stores'),already:m=>m.stores>0,alreadySay:'You already have a store, so you can press Next.'},
    {t:'Store steps (optional)',at:'css:#view',say:'To use steps, click your store’s row → <b>Edit</b> and choose <b>Receipts</b>, <b>Deliveries</b> and <b>Manufacturing</b> steps. Leave them on 1 step if you don’t need them. Press Next.',tip:''}],
   recap:'Stock now has a home. Every movement starts or ends in a store.'},
  {id:'attributes',min:3,t:'Attributes: colours, finishes, sizes',
   why:['Attributes are the choices a product or part comes in: <b>Colour</b> (Red, Blue, Yellow), <b>Steel finish</b> (PC, HD, BARE), <b>Support type</b>, <b>Length</b>. One part with attributes becomes one <b>variant</b> per combination, each with its own stock.',
        'Each value can have an <b>Extra price</b> (BARE −200) added to the sales price, and a <b>Custom value</b> tick for a customer’s own request (e.g. a RAL colour). <b>Display type</b> is how the choice looks on a sales order (pills, colour swatches, list…).'],
   steps:[go('attributes','Attributes','Products'),tapNew('attribute','attributes'),
    save('Name and values','Type the attribute name (e.g. <i>Colour</i>) and one value per line (Red, Blue, Yellow). Choose the display type and how variants are created (Instantly, Dynamically or Never).','attributes','Save attribute')],
   recap:'Parts and products can now come in these choices.'},
  {id:'materials',min:4,t:'Raw materials',
   why:['Raw materials are what you buy to make things: steel tubes, sheets, bolts. Each has a code (RM-001…), a unit (TUBE, PCS, KG, M…), a bundle size and a rate (AED per kg or per piece) used for costing.',
        'On the same form: a <b>reordering rule</b> (Reorder at / Order up to / Multiple), <b>Tracking</b> by lot or serial, a <b>Putaway</b> shelf and the <b>Removal</b> rule (FIFO, LIFO, FEFO). All optional; you can come back later.'],
   steps:[go('materials','Raw Materials','Products'),tapNew('raw material','materials','New raw material'),
    save('Fill and save','Type the name (e.g. <i>MS SHS 50×50×2.5 mm</i>), unit <b>TUBE</b>, bundle and rate. Press Tab in the Code box to take the next code.','materials','Save material')],
   recap:'Your first raw material is in the list. Add the rest the same way.'},
  {id:'workcenters',min:2,t:'Work centers',
   why:['A work center is where parts are worked on: the saw, the welding bay, the drilling station. Its <b>rate per hour</b> turns operation minutes into labour cost. You can skip this: an operation can also carry its own rate.'],
   steps:[go('workcenters','Work Centers','Manufacturing'),tapNew('work center','workcenters'),
    save('Name and rate','Type the name (e.g. <i>Drilling</i>) and the rate in AED per hour.','workcenters','Save work center')],
   recap:'Operations in your BOMs can now use this work center.'},
  {id:'vendors',min:4,t:'Vendors and subcontractors',
   why:['Vendors are the companies you buy from, and also the ones that make parts for you (<b>subcontractors</b> such as Metal Solutions, Creative Color, Super Galvanizing) and hired transport companies.',
        'At the bottom of the form, <b>What this vendor supplies</b> lists the items you buy from them. When several vendors supply the same item, the item’s <b>Vendors</b> tab keeps them in order: <b>1st choice</b>, then <b>Backup</b>. Automatic purchase requests go to the 1st choice.',
        'Give each supplied item the vendor’s <b>unit price</b> (new purchases use it) and the vendor a <b>Lead time</b> in days. Tick <b>Import supplier</b> for a vendor outside the UAE: it charges no VAT and its bills are reverse charge.',
        'A transport company gets <b>Transport rates</b> per vehicle category.'],
   steps:[go('suppliers','Vendors','Purchase'),tapNew('vendor','suppliers'),
    save('Fill and save','Enter the name, phone, company address and its Google Maps link, the lead time and the Import supplier tick if it is abroad, and under <b>What this vendor supplies</b> the materials or bought parts with their prices.','suppliers','Save vendor')],
   recap:'You can now buy from this vendor or send work to it.'},
  {id:'customers',min:4,t:'Customers and their projects',
   why:['Customers are who you sell and deliver to. Each customer can have several <b>projects</b> (sites), each with its delivery address, Google Maps link and contact person. The driver goes to the project, not the head office.',
        'It is one page, like Odoo. The tabs under the form hold the <b>Contacts &amp; Addresses</b> (each person and each invoice or delivery address is its own record), the <b>Projects</b>, Sales &amp; Purchase (payment terms, priority), Accounting and Notes: fill them before you save, everything is saved together. The buttons on top (<b>Opportunities, Sales, Visits</b>) save the customer and go straight on.',
        'Type the first letters of the company in <b>Name</b>: customers that are already in AMBS come first, then companies from <b>Google Maps</b> with their address. Click one and the name, address, phone and website are filled in. Check them and save. Not in the list? Type the details yourself.',
        'Optional: a <b>Short name</b> (e.g. Emaar) used in lists, planning sheets and messages, and the customer’s <b>TRN</b>, printed on tax invoices.'],
   steps:[go('customers','Customers','CRM'),tapNew('customer','customers'),
    save('Save the customer','Enter the name and the phone (+971 is already there). Under the tab <b>Contacts &amp; Addresses</b> add the people, under <b>Projects</b> the sites.','customers','Save customer'),
    {t:'Add a project later',at:['btn:^\\+? ?Project$','css:.proj-add'],say:'A new site for the same customer? On the customer page click <b>+ Project</b>: project name, delivery address, Google Maps link, contact person and phone, then save.',tip:'Projects live here',done:more('sites')}],
   recap:'The customer and the site to deliver to are ready.'},
  {id:'drivers',min:3,t:'Drivers and hired trucks',
   why:['Every delivery needs a driver. A driver <b>works for</b> your company or for a hired transport company (a vendor), and has a <b>vehicle category</b> (1 TON … 12 M TRAILER) and <b>Plate no.</b>, which set the trip price.',
        'Driving licence, Mulkiya and Emirates ID can be attached. They are optional; only a paper that has expired stops a trip.'],
   steps:[go('drivers','Drivers','Transport'),{...tapNew('driver','drivers'),at:['new','btn:^(New|Add) driver$']},
    save('Fill and save','Enter the name, phone, who they work for, vehicle category and <b>Plate no.</b> Attach the papers if you have them.','drivers','Save driver')],
   recap:'This driver can now be given trips.'},
  {id:'roles',min:3,t:'Roles and purchase approval',
   why:['Give each person a <b>role</b>: Manager, Operations (products, purchasing, customers, vendors, drivers; no sales, CRM or accounting), Purchase, Sales, Store, Driver or Accounts. With no roles set, everyone counts as a Manager.',
        'Set an <b>approval limit</b> (default 5,000). A purchase at or above it, raised by a non-manager, waits as <b>To approve</b> until a Manager clicks <b>Approve</b> or <b>Send back</b> with a reason.'],
   steps:[go('settings','Settings',''),
    {t:'Users',at:'btn:Manage Users',say:'Click <b>Manage Users</b> (General Settings › Users, admins only), click a person, choose the <b>Job</b>, then Save. <b>Add user</b> adds a new person. The limit is under <b>Settings › Purchase › Purchase approval</b>.',tip:'Admins only'},
    go('purchase','Purchasing','Purchase'),
    {t:'Approve',at:'btn:^Approve$',say:'Open a purchase marked <b>To approve</b> and click <b>Approve</b> — or <b>Send back</b> with a reason.',tip:'Managers only'}],
   recap:'Big purchases need a Manager’s OK before they are ordered.'},
  {id:'employees',min:2,t:'Employees',
   why:['<b>Employees</b> keeps your staff list: name, department, job, phone, email and app role. Drivers and salespeople you pick on forms come from here and from Drivers.'],
   steps:[go('employees','Employees','System'),
    {t:'Add one',at:'btn:^Add employee$',say:'Click <b>Add employee</b>, fill in the name and department, then Save.',tip:'Click here'}],
   recap:'Your team list is in one place.'}
 ]},
 {id:'products',icon:'🧩',t:'Products and recipes (BOMs)',d:'Parts, variants, Bills of Materials, operations, costs and prices.',lessons:[
  {id:'parts',min:4,t:'Parts and their variants',
   why:['Parts are the pieces you make or buy: a main body, an extension leg, an anchor bolt. <b>Part source</b>: <b>Manufactured</b> (made from a BOM, in house or by a subcontractor), <b>Purchased</b> or <b>Stocked</b>.',
        'Tick attribute values under <b>Attributes & variants</b> and AMBS makes one variant (stock item) per combination, with a code such as <i>PART-001-RED-PC</i>. <b>Exclude For</b> blocks combinations that never exist.',
        'A bought part gets a <b>Cost per unit</b> (used in costing and stock value). A part made here takes its cost from its BOM.'],
   steps:[go('parts','Parts','Products'),tapNew('part','parts','New part'),
    save('Fill and save','Give it a name, source <b>Manufactured</b> or <b>Purchased</b>, unit <b>PCS</b>, and tick its attribute values if it comes in colours or sizes. For a bought part, type its cost.','parts','Save part')],
   recap:'The part exists. A manufactured part now needs a recipe.'},
  {id:'variants',min:3,t:'Variants: their own cost, price, rule or BOM',
   why:['Open a part → ⚙ Actions → <b>Variants</b>. Each variant can have its own <b>Sales price</b>, <b>Variant cost</b>, reordering rule (otherwise the part’s rule is used) and even its <b>Own BOM</b> when it is made differently.',
        '<b>Add Variant</b> makes one combination by hand when the attribute creates variants dynamically.'],
   steps:[go('parts','Parts','Products'),
    {t:'Open the variants',at:['btn:^Variants$'],say:'Open a part that has attributes, then ⚙ Actions → <b>Variants</b>. <b>Edit</b> a variant to set its cost, price or rule. Press Next.',tip:'The variants'}],
   recap:'Every colour or size can be priced, costed and restocked on its own.'},
  {id:'partbom',min:6,t:'Part recipe (Part BOM)',
   why:['A Part BOM is the recipe of one part: which components (raw materials or other parts) and how much of each, with a <b>formula</b> (e.g. <i>3</i> m of tube, <i>1/5</i> of a bar) and <b>wastage %</b>. Production then uses exactly that.',
        '<b>Apply on</b> limits a line to some variants (red paint only for Red). <b>BoM quantity</b> says how many the BOM makes. <b>Made by</b> can be a subcontractor with its charge per part: each Receive pieces adds the pieces to a service purchase to them, ready to bill.',
        '<b>Operations</b> list the work steps (Cutting, Welding, Drilling) with minutes, at a work center or at their own rate per hour. A component can be <b>Consumed in operation</b>. <b>Manufacturing readiness</b>, <b>Days to prepare</b> and <b>Manufacturing lead time</b> plan the dates. <b>By-products</b> (usable offcuts) come back into stock.'],
   steps:[go('bom','Bills of Materials','Manufacturing'),tapNew('BOM',null,'New BOM'),
    save('Write the recipe','Pick the part and click <b>Continue</b>, then add each component and its formula. A new line appears when the current one is complete. Add operations if you track labour. Keep <b>Approve for operational use</b> ticked.','partBom','Create BOM')],
   recap:'AMBS now knows what one part consumes, who makes it and how long it takes.'},
  {id:'altbom',min:3,t:'Alternative BOMs and Compare',
   why:['The same part can be made another way: a second recipe with its own <b>Reference</b> (e.g. <i>Welded frame</i>). A production order or a reordering rule can choose it. <b>Compare BoMs</b> shows the main BOM, the alternatives and the variants’ own BOMs side by side.'],
   steps:[go('parts','Parts','Products'),
    {t:'Add another BOM',at:['btn:^Add another BOM$','btn:Bill of Materials$'],say:'Open a manufactured part → <b>Bill of Materials</b> → <b>Add another BOM</b>, give it a reference and save. Then <b>Compare BoMs</b>.',tip:'Another recipe',done:more('alts'),hint:'No need for one now? Press Next.'}],
   recap:'You can switch recipes per order without touching the main one.'},
  {id:'product',min:5,t:'Products, options and prices',
   why:['A product is what the customer buys, for example the <i>AM Safety Net System</i> set. Its <b>Options</b> use your attributes (Colour × Finish × Support = 27 configurations). Its <b>Product BOM</b> lists the parts in one set; a line without a fixed variant packs the variant that matches the chosen options.',
        '<b>Sales price</b> plus each option’s extra price fills the price on the sales order. On the product page, <b>Configuration codes</b> gives each configuration a short code (RPC = Red, PC, Extension leg) printed on orders, delivery notes and invoices.'],
   steps:[go('products','Products','Products'),tapNew('product','products','New product'),
    save('Save the product','Name it, unit <b>SET</b>, its sales price, its options, and under <b>Product parts</b> how many of each part go into one set.','products','Save product')],
   recap:'The product, its options and its parts list are ready.'},
  {id:'overview',min:3,t:'BoM overview: the full cost',
   why:['<b>BoM overview</b> (on a part or product page) shows the whole tree for the options you pick: parts, raw materials, operations, subcontractor charges, quantities and cost, for one piece or any quantity. <i>Lines without a price</i> tells you which rate or cost is still missing.'],
   steps:[go('products','Products','Products'),
    {t:'Open the overview',at:['btn:^BoM overview$','btn:Bill of Materials$'],say:'Open a product → <b>Bill of Materials</b> → <b>BoM overview</b>. Change the options and the quantity to see the cost change. Press Next.',tip:'Full cost'}],
   recap:'You know what one set really costs before you sell it.'},
  {id:'addattr',min:3,t:'Add an attribute to a part in use',
   why:['Sometimes a part that already has stock needs a new attribute (say, a finish). <b>Add attribute</b> on the part’s Variants view does it safely: existing variants get the value you choose, and stock of the plain part is moved into the new variant with a <b>Variant conversion</b> stock move. Its BOM lines, open purchases and min / max follow that variant too; the new values start at 0 with no rule.'],
   steps:[go('parts','Parts','Products'),
    {t:'Add attribute',at:'btn:^Add attribute$',say:'Open a part → <b>Variants</b> → <b>Add attribute</b>. Choose the attribute, its values and the value for what you already have.',tip:'On the Variants view'}],
   recap:'The part gained an attribute without losing its stock history.'},
  {id:'ecos',min:3,t:'Change orders: a BOM changes only when approved',
   why:['To change a BOM line (another quantity, another component, or remove it), open the BOM and click <b>Propose a change</b>: the line, the change, the drawing revision, the start date and the reason. The BOM is then under <b>change control</b>: only an admin can still edit it directly.',
        'Another Manager opens <b>Change orders</b> and clicks <b>Release</b> (the BOM and its drawing change from the start date) or <b>Reject</b> with a reason. Nobody releases their own proposal. If the BOM was changed in the meantime, the change order must be made again.'],
   steps:[go('ecos','Change orders','Manufacturing'),
    {t:'Propose a change',at:'btn:^Propose a change$',say:'Click <b>Propose a change</b>, choose the BOM and the line, then what changes and why.',tip:'Click here'}],
   recap:'Every BOM change is proposed, checked by a second person and kept.'}
 ]},
 {id:'sell',icon:'🧾',t:'Sell',d:'Sales orders, confirming, planning what is missing, duplicating.',lessons:[
  {id:'leads',min:3,t:'Opportunities: somebody might buy',
   why:['Everybody who might buy is an <b>opportunity</b>: one card on <b>CRM › Pipeline</b>. Click <b>New</b> and a small card opens in the first column: type the customer, the opportunity (for example <i>Safety nets for Tower B</i>) and the <b>expected revenue</b>, then click <b>Add</b>. <b>Edit</b> opens the full page at once.',
        'Click a card to open it. Type on the page: every box saves by itself. The <b>stages</b> are at the top right (New, Qualified, Proposition, Won); click one to move the card. <b>Won</b> and <b>Lost</b> are at the top left, and Lost asks for the reason.',
        'On the right is everything that happened. <b>Send message</b> writes to the customer by WhatsApp or email, <b>Log note</b> keeps a note, and <b>Activity</b> plans the next call, meeting or email. <b>Mark done</b> asks what happened and plans the next one.'],
   steps:[go('pipeline','Pipeline','CRM'),{t:'Click New',at:'new',say:'Click <b>New</b>. A small card opens in the first column.',tip:'Click New',done:()=>!!document.querySelector('.od-qc')},
    {t:'Write the opportunity',at:'css:.od-qc [type=submit]',say:'Type the customer, the opportunity and the expected revenue. Then click <b>Add</b>.',tip:'Fill it, then Add',done:more('leads')}],
   recap:'The card is on the board. Click its clock to plan the first call.'},
  {id:'salesmen',min:3,t:'Salesmen: private customer lists',
   why:['A user with the role <b>Sales</b> (Settings › Users &amp; sign-ins) is a <b>salesman</b>. He sees only <b>his own</b> customers, leads, requests and quotations. The other salesman\'s are hidden from him; the owner and the office see everybody\'s. He can look at the <b>stock</b> (what is in our stores now) but not change it, and he has no purchasing, production or accounting menus. The <b>Margin</b> of an order is not shown to him.',
        'Everything about a project is on the <b>project</b> itself: open the customer, then the project. <b>Project drawings</b> keeps its drawings, and <b>Proposals sent</b> keeps the proposals he sent, together with every quotation sent from AMBS and what the customer answered.',
        'What a salesman adds is his. The office can give a customer to a salesman with the <b>Salesman</b> field on the customer (his leads and orders move with him). Customers with no salesman belong to the office.',
        'A customer or open lead with no call, visit, request or quotation for <b>90 days</b> is <b>Sleeping</b>: still private, and the salesman is reminded on his Dashboard. After <b>104 days</b> it is <b>Floating</b>: every salesman gets a notice and sees it, and the first one who saves a request (or logs a call on a lead) owns it. A customer with a running order never floats. The owner sets these days in <b>Sales Control › Time limits</b>.',
        'The owner can give each salesman a <b>monthly target</b> in <b>Sales Control › Targets</b>. The salesman sees on the Dashboard how much is reached (orders confirmed this month, without VAT); the owner sees everybody on the Dashboard.',
        '<b>The customer answers online</b>: the message you send with a quotation has a link. The customer opens it on the phone and clicks <b>Accept</b> or <b>Decline</b>; no sign-in and no signature. Accept confirms the order by itself, Decline tells you why, and you get a notice.',
        'The owner has the CRM menus of Odoo: <b>Sales</b> (pipeline, activities, quotations, teams, customers), <b>Reporting</b> (forecast, products quoted per salesman, pipeline, leads, activities) and <b>Configuration</b> (settings, sales teams, members, activity types and plans, stages, tags, lost reasons).',
        'A salesman can change a contact for <b>one day</b> after adding it. Then it is locked: he clicks <b>Ask to edit</b>, writes why, and the owner approves or denies. He can always fill in an empty field, log calls and set the priority. He can never delete a contact.'],
   steps:[go('customers','Customers','CRM')],
   recap:'Each salesman works on his own list; quiet customers open to the team.'},
  {id:'contactlist',min:4,t:'Contact lists: filter, sort, priority',
   why:['<b>Customers</b> and <b>Leads</b> have a filter panel on the left: <b>System filters</b> (touched, locked, sleeping, floating, postponed), what was done last, emails, <b>Priority</b> (HIGH, MED, LOW), <b>Interested in</b> (for example <i>Safety nets</i>), salesman and more. Click a title to open or close it. Several filters work together.',
        'Above the list: search, <b>Sort</b>, <b>Columns</b>, and three views: list, board and chart. On the board, drag a card to another priority. The owner and the administrator can also drag a contact from one salesman to the other.',
        'Open a customer: the buttons on top open its opportunities, sales and visits, and everything that happened is in the column on the right, newest first.',
        'A wrong email is refused: AMBS finds typing mistakes (<i>gmial.com</i>) and companies that cannot receive email.'],
   steps:[go('customers','Customers','CRM'),
    {t:'Filter the list',at:'css:.zl-side',say:'Tick a filter, for example <b>HIGH</b> under Priority. The list changes at once. On a phone click <b>Filters</b> first.',tip:'Tick a filter'}],
   recap:'You find the right contacts in two clicks, and every contact shows its whole story.'},
  {id:'lists',min:2,t:'Contact List and Quotation List',
   why:['<b>Contact List</b> and <b>Quotation List</b> stand by themselves in the left menu. Contact List has every company and, right under it, its own contacts. Quotation List has every quotation and where it stands: the logo of the customer, the total (blue = there is something to invoice), the status, the invoice status and the next activity. The small button at the right of the titles chooses the columns. The picture before a name is the logo of the customer; add it on the page of the customer. In the owner account both are folders: click one and it drops down to <b>All</b>, <b>Owner</b> and every salesman. One click shows only the work of that person.',
        'Search like in Odoo: type a word and press <b>Enter</b>. The company comes first, then its people. Every contact has a <b>Phone</b> (work) and a <b>Personal number</b>: write them once on the contact, and the opportunity, the project, the visit and the WhatsApp button use them by themselves. In the list that opens you can also search by <b>Related Company</b>, <b>Email</b>, <b>Phone</b> or <b>Tag</b>. Type <b>no email</b> or <b>no phone</b> and press Enter to see the customers that do not have one. The arrow in the box opens <b>Filters</b>, <b>Group By</b> and <b>Favorites</b>.',
        'Everything in them opens with a click: the <b>name</b> or <b>number</b>, the customer, the project. A <b>phone number</b> calls, an <b>email</b> writes, and a <b>column title</b> sorts the list.'],
   steps:[go('contacts','Contact List'),go('quotations','Quotation List')],
   recap:'All your people and all your quotations are one click away.'},
  {id:'contacttree',min:2,t:'Contact tree (owner and administrator)',
   why:['<b>Contact Tree</b> shows the whole contact list from top to bottom: the company, the salesmen, and the customers and leads of the salesman you choose.',
        'Click a contact: its projects, quotations, files, people and visits open under it. Click any of them to open it. Click the company to see everyone. The search looks in all salesmen for a contact, a project or a phone number.',
        '<b>Add demo data</b> fills the whole system with four months of practice work: customers, leads, quotations, orders, purchases, production, deliveries, invoices and visits, all with (Demo) or DEMO in the name. Totals and reports count it until <b>Remove demo data</b> takes all of it away again; real records are never touched.'],
   steps:[go('tree','Contact Tree','CRM')],
   recap:'The owner sees who has which contact, and everything behind it, on one page.'},
  {id:'timeclock',min:3,t:'Time Clock: check in, day log, end shift, live route',
   why:['A salesman presses <b>Check in</b>. AMBS saves where he is and the timer starts from zero. After 08:45 (UAE time) the check-in is <b>late</b>: AMBS warns him and asks for the reason.',
        'During the day he writes his <b>Day log</b> with photos and files, and takes a break when needed. <b>End shift</b> stops the timer and the route.',
        'Time Clock and Daily Visits are in the <b>CRM</b> menu of the salesman. The owner does not check in: he opens <b>Visits &amp; check-ins</b> (CRM menu) and sees who is at work, who is late, where they checked in and out, the route on the map, the day log with its files, the weekly <b>Timesheets</b> and the requests. He can send a message (the paper plane) and tap the names to choose who gets it.',
        'Forgot to check in or out? <b>Correct my hours</b> asks the owner. <b>Ask for a day off</b> too: an approved day off is never late.',
        'The <b>AMBS Sales</b> app for Android is the same system. It also follows the route while the phone is locked and shows notifications.'],
   steps:[go('clock','Time Clock','CRM')],
   recap:'Check in before 08:45, write the day log, end the shift. The route is only saved in between.'},
  {id:'visits',min:3,t:'Daily visits, check in and check out',
   why:['A salesman starts the day with <b>Check in</b> and ends it with <b>End shift</b> (see Time Clock). He writes his visits with <b>Log a visit</b>: the customer, the contact, the project and the <b>result</b>: one tap (<b>Wants a quotation</b>, <b>Interested</b>, <b>Follow up later</b>, <b>Nobody there</b>, <b>Not interested</b>). A new customer? Type the name and save: the customer, the contact and the project are added by themselves. One form and the visit is done. <b>Wants a quotation</b> opens the quotation after you save. No result yet? Leave it empty and add it after the visit.',
        'A visit on a <b>later day</b> is planned: on that day he clicks <b>I am here</b>, then <b>Visit done</b> and writes the result. To postpone or cancel a visit, a customer or a project he must write the <b>reason</b>.',
        'The place is saved at check in, at every visit and at the end of the shift, and the route in between. Nothing is saved before check in or after End shift.',
        'The owner does not log visits. He opens <b>Visits &amp; check-ins</b> to see the day of each salesman: when he checked in, his visits with the times, the places on a map, the results and the reasons.'],
   steps:[go('visits','Daily Visits')],
   recap:'Every visit has a result or a reason, and the owner sees the day at a glance.'},
  {id:'pipeline',min:3,t:'Pipeline: from first contact to order',
   why:['The <b>Pipeline</b> starts with four columns (the owner can add more in <b>CRM Configuration › Stages</b>): <b>New</b> (10% chance), <b>Qualified</b> (30%), <b>Proposition</b> (60%, they have our quotation) and <b>Won</b>. On top of each column is the total expected revenue.',
        '<b>Pull a card</b> to another column. On a phone, hold the card a moment first. The card also moves by itself: to Proposition when you make a quotation for it, and to <b>Won</b> when the order is confirmed. A card in Won can be pulled back too: its order becomes a quotation again, unless something is already delivered or invoiced.',
        'The <b>clock</b> on a card is its next activity: <b>green</b> is planned, <b>orange</b> is today, <b>red</b> is late, <b>grey</b> means nothing is planned. Click it to plan one. The bar on top of the column shows how many of each there are. The <b>stars</b> are the priority.',
        'The three buttons at the top right change the view: cards, list, or the <b>forecast</b> (one column per month; pull a card to another month). The owner clicks <b>All Teams</b> to see the cards of one salesman, and the round face on a card to give it to somebody else. The owner can <b>Ask</b> the salesman about a card and he answers on the same page.',
        'A quotation with no update for <b>7 days</b> gives the salesman a warning. <b>Assign</b> on a project shares it with the other salesman, and <b>Ask for a project</b>: choose who you ask, and they approve.'],
   steps:[go('pipeline','Pipeline','CRM')],
   recap:'Nothing expected is forgotten: a red clock says who is waiting for you.'},
  {id:'marketing',min:2,t:'Marketing: one email to many contacts',
   why:['Choose who gets it (customers, leads, priority, interest), write the message once, then open it in <b>Gmail</b>, <b>Outlook</b> or your email app and press Send there. The addresses go in BCC, so nobody sees the others.',
        '<b>Check all emails</b> finds the wrong addresses first. A contact marked <i>Does not want marketing emails</i> is left out.'],
   steps:[go('marketing','Marketing','CRM')],
   recap:'An advert to every contact interested in safety nets takes a minute.'},
  {id:'salesorder',min:5,t:'Make a quotation',
   why:['From an opportunity click <b>New Quotation</b>: the customer is filled in. Or open the <b>Quotation List</b> and click <b>New quotation</b>. The page you see is the quotation itself: type on it. Beside it, <b>Paper</b> shows the PDF the customer will get, and it changes while you type. Click the paper to open it large.',
        'Choose the <b>Customer</b>. A new one? Type the name and click <b>Create</b> in the list, or <b>Create and edit…</b> for the full form. Then choose the product and type the quantity: the price fills itself, and the next empty line is already there (on a phone click <b>Add Line</b>). <b>Catalog</b> shows the products as pictures with + and −. Under <b>More</b>, <b>Add Section</b> and <b>Add Note</b> put a title or a text between the lines; pull a line by its dots to move it. The total and the VAT add up by themselves.',
        'You cannot lose it: it saves with <b>Save</b>, with any button on the page, and by itself when you leave the page. <b>Discard</b> undoes what you changed. No prices yet? Save anyway and add them later. The PDF or pictures of the customer go under <b>Drawings</b>.',
        'Click <b>Send</b>: the message opens with the customer, the text and the PDF ready. Click <b>Send</b> for email or <b>WhatsApp</b>: the status becomes <b>Quotation Sent</b>. The customer wants another price? Change it on the same page and <b>Send</b> again: that is the next revision. They say no? ⚙ Actions → <b>Cancel quotation</b> and choose the reason. <b>Download PDF</b> is there too.',
        'The quotation date, the prepayment, the salesperson, the tags, the payment method, the invoice address, the incoterm and <b>Materials only</b> (no prices) are under <b>Other Info</b>.'],
   steps:[go('sales','Quotations & Orders','Sales'),{t:'Click New',at:'new',say:'Click <b>New</b>. An empty quotation opens.',tip:'Click New',done:()=>!!document.querySelector('form.od-so')},
    {t:'Fill it in and save',at:'css:#od-dirty .btn-primary',say:'Choose the customer, add a product with its quantity and price. Then click <b>Save</b>.',tip:'Fill it, then Save',done:more('sales')}],
   recap:'Send it with the red Send button. When the customer says yes, click Confirm.'},
  {id:'confirm',min:4,t:'Confirm: AMBS plans what is missing',
   why:['When the customer accepts, click <b>Confirm</b> on the quotation. Then select <b>Create Sales Order</b> to confirm the conversion. Type the number and the date of their <b>PO</b> on the order when you have it. The quotation becomes a <b>Sales Order</b>, and its opportunity is <b>Won</b>.',
        'Confirm first shows what will be created, then checks every line against free stock. A short set is broken down into its parts; parts we make get <b>draft production orders</b> (in house or at the subcontractor), and raw materials or bought parts get <b>draft purchase requests</b> for the 1st-choice vendor.',
        'If that vendor already has an open <b>Draft</b> purchase request for the store, the lines are <b>added to it</b> instead of making a new one. Everything stays a draft until a person releases or orders it. <b>Created by this order</b> on the order lists all of it.'],
   steps:[go('sales','Quotations & Orders','Sales'),
    {t:'Confirm',at:'btn:^Confirm$',say:'Open the quotation the customer accepted and click <b>Confirm</b>, then <b>Create Sales Order</b>.',tip:'Customer said yes?',done:more('salesOk')}],
   recap:'The order waits in Deliveries, and the drafts for what is missing are ready to check.'},
  {id:'salesmore',min:3,t:'Duplicate, cancel or change an order',
   why:['⚙ Actions → <b>Duplicate</b> makes a new quotation with the same customer and products and opens it, so you can choose <b>another project</b>.',
        'You can type on an order until the first delivery. <b>Cancel</b> works only while nothing is delivered and no invoice is confirmed; <b>Set to Quotation</b> brings a cancelled order back. Once something is delivered use <b>Close the rest (no backorder)</b> instead.'],
   steps:[go('sales','Quotations & Orders','Sales'),
    {t:'Duplicate',at:['btn:^Duplicate$'],say:'Open an order → ⚙ Actions → <b>Duplicate</b>. Then choose the other project.',tip:'Copy this order',done:more('salesAll'),hint:'Nothing to copy now? Press Next.'}],
   recap:'One LPO, several sites, one click each.'},
  {id:'example',min:3,t:'The worked example (practice)',
   why:['On Quotations & Orders, an administrator can click <b>Load the worked example</b>: a fictional customer with order S00001 (60 sets) done from purchase to payment, and S00002 ready to deliver. Open its documents to see every step. <b>Remove example</b> takes it all out and puts the stock back exactly as it was.'],
   steps:[go('sales','Quotations & Orders','Sales'),
    {t:'Load or remove it',at:['btn:^Load the worked example$','btn:^Remove example$'],say:'Click <b>Load the worked example</b> to practise, or <b>Remove example</b> when you are done. Press Next.',tip:'Practice data'}],
   recap:'You can practise on a full order without touching real ones.'},
  {id:'dplan',min:3,t:'Delivery plan',
   why:['A big order is often delivered in parts. On a confirmed sales order, <b>Change plan</b> splits it into dated deliveries. Each row shows if stock is ready (<b>Ready</b> / <b>Waiting · Short</b>). Inventory › Deliveries lists them with Waiting / Ready filters.',
        '<b>Print</b> gives the customer a signed plan with a revision number; when the plan changes after printing, it is marked to print again. <b>Partial delivery</b> and <b>Assign driver</b> fill in from the next planned delivery. The Sales page lists all upcoming planned deliveries.'],
   steps:[go('sales','Quotations & Orders','Sales'),
    {t:'Plan deliveries',at:'btn:^Change plan$',say:'Open a confirmed order and click <b>Change plan</b>. Add a row per date with the quantities, then click <b>Save plan</b>.',tip:'On the order'}],
   recap:'The customer knows what arrives when, and the store knows what to prepare.'},
  {id:'returns',min:3,t:'Customer returns',
   why:['When a customer sends goods back, click <b>Return</b> on the order. Choose the quantity and the condition: <b>Good</b> goes back to stock, <b>Repair</b> goes to the Repair place and <b>Damaged</b> is scrapped. For a set you can return single parts. You can also click <b>Return</b> on a delivered trip.',
        'Repaired items can later be marked <b>Repaired</b> (back to stock) or <b>Scrap</b>. If the goods were invoiced, make a credit note (see Invoice and get paid).'],
   steps:[go('sales','Quotations & Orders','Sales'),
    {t:'Return',at:'btn:^Return$',say:'Open a delivered order and click <b>Return</b>. Fill in the quantities and condition, then click <b>Receive return</b>.',tip:'On a delivered order'}],
   recap:'Returned goods are counted and put in the right place.'},
  {id:'quotes',min:2,t:'Salesperson and expected month',
   why:['A request or quotation (not confirmed yet) counts as an <b>expected order</b>. Fill in the <b>Salesperson</b> and the <b>Expected month</b> (when you think it will be confirmed). Purchase Planning uses this to see what to buy ahead.'],
   steps:[go('sales','Quotations & Orders','Sales'),{t:'Click New',at:'new',say:'Click <b>New</b>. An empty quotation opens.',tip:'Click New',done:()=>!!document.querySelector('form.od-so')},
    {t:'Fill it in',at:'css:#od-dirty .btn-primary',say:'Choose the customer and the products. The salesperson and the expected month are under <b>Other Info</b>. Then click <b>Save</b>.',tip:'Fill it, then Save',done:more('salesAll')}],
   recap:'Quotations now feed your buying plan.'}
 ]},
 {id:'buy',icon:'🛒',t:'Buy',d:'Purchase requests, ordering, receiving, dropship.',lessons:[
  {id:'purchase',min:4,t:'Purchase requests',
   why:['A purchase goes <b>Draft</b> → <b>Ordered</b> → <b>Received</b>. Most drafts are made for you (by confirming sales orders or from Replenishment); you can also write one yourself.',
        'On a Draft, <b>Switch to …</b> moves it to the backup vendor when the first one is out of stock. <b>Deliver to</b> can be a subcontractor’s site (dropship).',
        'Each line has a <b>unit price</b> (empty = the vendor’s price, else the item’s cost). The purchase shows the untaxed amount, <b>VAT 5%</b> (none for an import supplier: reverse charge) and the total. At or above the approval limit, a non-manager’s purchase waits for a Manager (<b>To approve</b>).'],
   steps:[go('purchase','Purchasing','Purchase'),tapNew('purchase','purchases','New purchase request'),
    save('Write the purchase','Choose the vendor and <b>Deliver to</b> at the top. In the <b>Products</b> table pick each item, type the quantity and the unit price (or leave it for the vendor’s price); <b>+ Add a line</b> adds a row. The total with VAT updates as you type.','purchases'),
    {t:'Mark it ordered',at:'btn:^Mark ordered$',say:'Open the purchase and click <b>Mark ordered</b> once it is sent to the vendor.',tip:'Click when sent',done:more('ordered')}],
   recap:'The vendor has the order. The quantities show as On order.'},
  {id:'receive',min:4,t:'Receive the goods',
   why:['Stock goes up only when you <b>Receive</b>, with the vendor’s delivery note number. You can receive part now and the rest later.',
        'Tracked items ask a <b>lot</b> (or serial numbers), and with FEFO an <b>expiry date</b>. Goods go to the item’s putaway shelf. With receipt steps they land in <b>Input</b> and a transfer to the store is made. If your own driver collected them, a pickup trip is recorded.'],
   steps:[go('purchase','Purchasing','Purchase'),
    {t:'Receive',at:['btn:^Confirm Receipt$','btn:^Receive$'],say:'Open an ordered purchase, click <b>Receive</b>, type the delivery note (e.g. DN-1001) and the quantities, then <b>Confirm Receipt</b>.',tip:'Goods arrived?',done:more('received')}],
   recap:'The materials are in your store, with their delivery note and lot.'},
  {id:'dropship',min:2,t:'Dropship to a subcontractor',
   why:['When the vendor can deliver straight to the subcontractor, the material never enters your store. On a released subcontracted production order, ⚙ Actions → <b>Dropship from vendor</b> makes the purchase requests with <b>Deliver to</b> = the subcontractor. Receive them when the subcontractor confirms.'],
   steps:[go('production','Production','Manufacturing'),
    {t:'Find the button',at:['btn:^Dropship from vendor$'],say:'Open a released order made by a subcontractor → ⚙ Actions → <b>Dropship from vendor</b>. Press Next.',tip:''}],
   recap:'Material can go from vendor to subcontractor in one move.'},
  {id:'offers',min:3,t:'Compare vendor offers',
   why:['When several vendors can supply an item, type each offer on <b>Vendor offers</b>: price in their own currency, freight, tooling, rejects, how many they can supply and when. AMBS works out the total in AED and marks the <b>best offer</b>: enough pieces, in time, lowest total.',
        '<b>Choose</b> makes a draft purchase request with that price. Nothing is ordered until someone confirms it.'],
   steps:[go('offers','Vendor offers','Purchase'),
    {t:'Type the offers',at:'btn:^Compare a new item$',say:'Click <b>Compare a new item</b>, choose the item and quantity, and type the first offer. Then <b>Add offer</b> for every other vendor.',tip:'Click here'}],
   recap:'You buy from the vendor that is really the cheapest, not only the one with the lowest price.'},
  {id:'containers',min:3,t:'Containers on the way',
   why:['For imports, record each <b>container</b> on the purchase: container and BL number, shipping line, vessel, voyage, ports, ETD and ETA, and which lines are on it. The Purchasing page shows <b>Upcoming shipments</b>, with late ones marked, as a list or as a <b>sheet</b> (items × containers, plus what is still at the vendor).',
        'When the ship is late, click <b>New date</b> and say why; the old dates stay on record. <b>Change many dates</b> takes a list pasted from Excel.',
        'When it arrives, <b>Receive</b> from the container fills the receipt for you. If the vendor will not send the rest, cancel the balance.'],
   steps:[go('purchase','Purchasing','Purchase'),
    {t:'Dispatch container',at:'btn:^Dispatch container$',say:'Open an ordered purchase and click <b>Dispatch container</b>. Type the numbers and dates and the quantities on board, then click <b>Dispatch</b>.',tip:'On an ordered purchase'}],
   recap:'You can see what is at sea and when it lands.'},
  {id:'qc',min:3,t:'Quality check and certificates',
   why:['If a store receives in <b>3 steps</b> (Input → Quality Control → stock; set under <b>Receipts</b> on the store), goods wait under <b>Waiting for quality check</b> on the <b>Quality</b> page (Inventory). <b>Pass</b> moves them on, <b>Fail</b> sends the failed quantity to <b>Rejected (QC)</b>, and <b>Receive anyway</b> lets them through with a note.',
        '<b>New check</b> on the Quality page checks any goods in a store, for example pieces you just made. For a failure, <b>Decide what to do</b> (repair, return, scrap …) and mark it <b>Done</b> later.',
        'Under Lots & Serials, open a lot and <b>Add certificate</b> (mill test certificate, standard, heat number). The lot lists show which lots have one.'],
   steps:[go('quality','Quality','Inventory'),
    {t:'Check the goods',at:['btn:^Pass$','btn:^Fail$'],say:'Under <b>Waiting for quality check</b> click <b>Pass</b> or <b>Fail</b>.',tip:'Waiting for QC'},
    go('lots','Lots & Serials','Inventory'),
    {t:'Add a certificate',at:'btn:^Add certificate$',say:'Open a lot and click <b>Add certificate</b>.',tip:'On a lot'}],
   recap:'Only checked goods reach your store, with their certificates on file.'},
  {id:'bills',min:4,t:'Vendor bills and landed costs',
   why:['A <b>vendor bill</b> records what you owe the vendor. <b>Create bill</b> on a purchase bills only what was received. <b>Confirm</b> it, then <b>Register payment</b> when you pay. <b>Vendor Bills</b> lists them all, with past-due ones in the reminders.',
        '<b>Add landed cost</b> adds freight, customs or other costs to a purchase, split by value, quantity, <b>weight</b> or volume. When one bill covers several purchases, use <b>Split a freight bill</b> on the Purchasing page. The pieces still in stock become more expensive; the rest is cost of sales. A mistake is corrected with <b>Reverse</b>.'],
   steps:[go('purchase','Purchasing','Purchase'),
    {t:'Create bill',at:'btn:^Create bill$',say:'Open a received purchase and click <b>Create bill</b>. Check the lines and the due date, then <b>Save bill</b> and <b>Confirm</b>.',tip:'On a received purchase'},
    {t:'Landed cost',at:'btn:^Add landed cost$',say:'On the same purchase, click <b>Add landed cost</b>, choose the cost type and amount and how to split it, then click <b>Add</b>.',tip:''},
    go('bills','Vendor Bills','Purchase')],
   recap:'You know what you owe, and your item costs include freight and customs.'},
  {id:'advlc',min:3,t:'Advance payments and letters of credit',
   why:['<b>Pay advance</b> records money paid to the vendor before the bill (an amount or a percentage, like 30%). When you pay the bill, the method <b>Advance</b> uses it up. What is left after a cancellation can be refunded.',
        '<b>Open LC</b> records the letter of credit: number, bank, amount, expiry and latest shipment date. Bill payments by <b>Letter of credit</b> are drawn from it. <b>Advances & LCs</b> lists them all, and the bell warns before an LC expires.'],
   steps:[go('purchase','Purchasing','Purchase'),
    {t:'Pay advance',at:'btn:^Pay advance$',say:'Open an ordered purchase and click <b>Pay advance</b>. Type the amount (or 30%), the date and the reference, then click <b>Record advance</b>.',tip:'On a purchase'},
    {t:'Open LC',at:'btn:^Open LC$',say:'If the vendor is paid by letter of credit, click <b>Open LC</b> and fill in the number, bank, amount and dates.',tip:''},
    go('lcs','Advances & LCs','Purchase')],
   recap:'Money paid in advance and LCs are tracked until they are used up.'},
  {id:'opplan',min:4,t:'Plan to order',
   why:['<b>Plan to order</b> starts from the delivery date of every confirmed order and goes back through the bills of materials. It shows what to buy, make or send to a subcontractor, and the <b>last day to start</b>.',
        'The dates need the days each item takes. Fill them on <b>Part lead times</b>: making or vendor days, transport, checking and spare days. Empty days come from the vendor or the BoM.'],
   steps:[go('leadtimes','Part lead times','Planning'),
    {t:'Fill the days',at:'btn:^Fill many at once$',say:'Click <b>Fill many at once</b> to give all items of one vendor their days.',tip:'Click here'},
    go('opplan','Plan to order','Planning')],
   recap:'You know every morning what must be ordered and started.'},
  {id:'capacity',min:4,t:'Capacity plan and What if?',
   why:['<b>Capacity plan</b> puts every open work step on its work center, day by day. You see when each job can start and finish, what it waits for, how full each work center is, and which jobs are <b>late</b>.',
        'It needs the <b>working hours</b>, machines and working days of each work center. Record a broken machine or a holiday with <b>Machine stopped or holiday</b>.',
        '<b>What if?</b> answers questions: a container comes 10 days late, or a machine stops for a week. It shows which deliveries move. Nothing is saved.'],
   steps:[go('workcenters','Work Centers','Manufacturing'),go('capacity','Capacity plan','Planning'),
    {t:'Try a question',at:'btn:^What if\\?$',say:'Click <b>What if?</b>, choose what happens and look at the deliveries that move.',tip:'Click here'}],
   recap:'You can promise dates the factory can really keep.'},
  {id:'planning',min:3,t:'Purchase planning',
   why:['<b>Purchase Planning</b> adds up, month by month, what your sales orders and quotations need, against stock and what is on order. Short items are shown in red.',
        '<b>Ordered → RFQ</b> makes draft purchases for the shortages. <b>Freeze</b> keeps a copy of today’s plan to compare later. Export to CSV for Excel.',
        'For a supplier with a long lead time, <b>New plan</b> makes a <b>supplier plan</b> (PLAN/0001): its items, expected orders per customer and prospects, per month × months and min stock give <b>To order</b>. <b>Confirm</b> freezes it; type what the supplier confirmed in <b>Ordered</b> and click <b>Create RFQ</b>.'],
   steps:[go('planning','Purchase Planning','Planning'),
    {t:'Make RFQs',at:'btn:^Ordered → RFQ',say:'Click <b>Ordered → RFQ</b> to make draft purchases for what is short.',tip:'Click here'}],
   recap:'You buy ahead of demand instead of in a rush.'},
  {id:'twoapprove',min:2,t:'Two approvals for large purchases',
   why:['Settings › <b>Second approval</b> is an amount (AED, before VAT). A purchase at or above it needs <b>two different Managers</b>: the first approval keeps it <b>To approve</b>, the second makes it <b>Ordered</b>. The purchase shows who has approved.',
        'Below that amount the usual approval limit applies. When an approved purchase is changed to a higher amount, both approvals start again.'],
   steps:[go('purchase','Purchasing','Purchase')],
   recap:'Large purchases always pass two pairs of eyes.'}
 ]},
 {id:'make',icon:'🏭',t:'Make',d:'Production orders, work steps, subcontracting and plans.',lessons:[
  {id:'mo',min:4,t:'Production orders: create and release',
   why:['A production order says “make 20 of this part”. Most are drafts made by confirming a sales order or by Replenishment. It shows the components, the work steps, <b>Planned start / finish</b> and <b>Components: Ready</b> or <b>Waiting</b>.',
        '<b>Release</b> it when work can start: the components are reserved (and, with manufacturing steps, a pick transfer to Pre-production is made). If the part has alternative BOMs you choose one on the order.'],
   steps:[go('production','Production','Manufacturing'),tapNew('production order','orders','New production order'),
    save('Write the order','Choose the part, the quantity and the store.','orders','Save Draft'),
    {t:'Release it',at:'btn:^Release$',say:'Open the order and click <b>Release</b>.',tip:'Start production',done:more('released')}],
   recap:'The order is released and its components are reserved.'},
  {id:'progress',min:4,t:'Start, work steps and To Close',
   why:['A released order goes <b>In Progress</b> when work starts and <b>To Close</b> when every work step is done. Each step shows <b>To Do</b>, then <b>Start</b> → <b>In Progress</b> → <b>Done</b>.',
        '<b>Pause</b> stops the clock (break, end of the day, waiting for material) and <b>Continue</b> starts it again.',
        '<b>Done</b> asks the good and scrapped pieces and the actual minutes. The clock fills the minutes in. They feed the real cost and the work center efficiency report.'],
   steps:[go('production','Production','Manufacturing'),
    {t:'Start',at:['btn:^Start$','btn:Work steps$'],say:'Open a released order → <b>Work steps</b> → <b>Start</b> on the first step (or <b>Start</b> on an order with no steps).',tip:'Work starts',done:more('started'),hint:'No released order with steps? Press Next.'},
    {t:'Done',at:['btn:^Done$','btn:Work steps$'],say:'When the step is finished click <b>Done</b>, check the good and scrapped pieces and the <b>Actual minutes</b>.',tip:'Step finished',done:more('stepsDone'),hint:'Press Next to skip.'}],
   recap:'You can see at a glance which orders are working and which only need closing.'},
  {id:'pieces',min:4,t:'Receive pieces',
   why:['<b>Receive pieces</b> brings the finished parts into the store and uses the components by the BOM. Receive part now and the order stays open, or close it short.',
        'For tracked components it asks which <b>lot</b> was used, so the finished lot shows <b>Made from</b>. By-products come into stock with the pieces.',
        '<b>Scrapped pieces</b> use their raw material but do not come into stock. When the order is completed, <b>Close job</b> shows the plan against what really happened (material, time, pieces) and locks the job.'],
   steps:[go('production','Production','Manufacturing'),
    {t:'Receive the pieces',at:'btn:^Receive pieces$',say:'Open the order, click <b>Receive pieces</b>, enter how many and confirm.',tip:'Pieces finished?',done:more('made')}],
   recap:'The parts are in the store and the components went down by exactly what the BOM says.'},
  {id:'replace',min:2,t:'Replace a component or cancel',
   why:['<b>Replace component</b> (a button at the top of the order) swaps one component for another on this order only (anchor bolt 110 MM → 120 MM), with a reason. The BOM does not change. ⚙ Actions → <b>Cancel</b> works until pieces are received.'],
   steps:[go('production','Production','Manufacturing'),
    {t:'Find it',at:['btn:^Replace component$'],say:'Open a draft or released order and click <b>Replace component</b>. Press Next.',tip:''}],
   recap:'Last-minute changes are recorded on the order, not in the recipe.'},
  {id:'subcontract',min:5,t:'Subcontracting: send, receive, balance',
   why:['A part whose BOM says <b>Made by: subcontractor</b> gets its order sent to that vendor. After <b>Release</b>, <b>Send materials</b> moves the components to their site; <b>Receive pieces</b> uses them there and brings the parts home.',
        '⚙ Actions → <b>Return to store</b> or <b>Scrap material</b> handles what is left. <b>Stock by Location</b> shows what sits at each subcontractor and the <b>Subcontractor balance</b>: Sent = Used + Returned + Scrapped + Still there. <b>Scrap offcuts</b> writes off what no order needs.'],
   steps:[go('production','Production','Manufacturing'),
    {t:'Send materials',at:['btn:^Send materials$'],say:'Open a released subcontracted order and click <b>Send materials</b>.',tip:'Send to them',done:more('sent'),hint:'No subcontracted order now? Press Next.'},
    go('stockloc','Stock by Location','Tracking')],
   recap:'You always know what each subcontractor holds of yours.'},
  {id:'plans',min:3,t:'Production plans',
   why:['A production plan lists products you intend to make and shows the parts and raw materials needed against stock. <b>Reserve</b> holds that demand; <b>Close reservation</b> releases it. A plan never moves stock; production orders do.'],
   steps:[go('production','Production','Manufacturing'),
    {t:'New production plan',at:['btn:New production plan'],say:'Click the <b>New production plan</b> card at the top of the page to try it. Press Next.',tip:''}],
   recap:'You can check material needs before committing to orders.'}
 ]},
 {id:'stock',icon:'📦',t:'Stock',d:'Inventory, counts, scrap, transfers, lots and replenishment.',lessons:[
  {id:'inventory',min:3,t:'The Inventory page',
   why:['<b>Inventory</b> shows every item, how much and where, with tabs for <b>Movements</b>, <b>Transfers</b> and <b>Scrap</b>. Click an item for its <b>Track</b> page: where it is, the balance over time and every movement, with <b>Transfer</b>, <b>Adjust</b> and <b>Count</b> buttons.',
        'The cards at the top: <b>Move stock</b>, <b>Correct a quantity</b>, <b>Count stock</b> and <b>Scrap</b>. Every movement is permanent; mistakes are fixed with a new one.'],
   steps:[go('inventory','Inventory','Inventory'),
    {t:'Move stock',at:['css:.mv-act'],say:'Try <b>Move stock</b> to send an item from one store to another (optionally with a driver). Press Next when done.',tip:'Stock actions'}],
   recap:'You can see and move any item.'},
  {id:'count',min:3,t:'Count sheet: count many items, Apply all',
   why:['<b>Count stock</b> opens a count sheet for one location: every item with its quantity on record. Type what you counted on any lines, the difference shows at once, then <b>Apply all</b>. Empty lines are not touched.'],
   steps:[go('inventory','Inventory','Inventory'),
    {t:'Count',at:['btn:Count stock'],say:'Click <b>Count stock</b>, type the counted quantities, then <b>Apply all</b>.',tip:'Count the shelf',done:more('counts'),hint:'Press Next to skip.'}],
   recap:'The books now match the shelf.'},
  {id:'scrap',min:2,t:'Scrap',
   why:['<b>Scrap</b> writes off damaged, lost or offcut material at any location (your store or a subcontractor’s site) with a reason. Each gets an <b>SP/00001</b> number and shows on the Scrap tab.'],
   steps:[go('inventory','Inventory','Inventory'),
    {t:'Scrap',at:['btn:^Scrap\\s*Write off'],say:'Click <b>Scrap</b>, choose the item, location, quantity and reason.',tip:'Write off',done:more('scraps'),hint:'Nothing to scrap? Press Next.'}],
   recap:'Losses are recorded with a reason and a number.'},
  {id:'transfers',min:3,t:'Transfers (Receipt, Delivery, Internal)',
   why:['<b>Inventory › Transfers</b> lists transfers typed by hand (IN-, OUT-, INT- numbers) and the step transfers made by your store steps. A transfer goes <b>Draft</b> → <b>Mark as To Do</b> (Ready) → <b>Validate</b> (Done); only Validate moves the stock.'],
   steps:[go('inventory','Inventory','Inventory'),
    {t:'New transfer',at:['btn:^New transfer$','btn:^Transfers'],say:'Open the <b>Transfers</b> tab → <b>New transfer</b>, choose the kind, location and lines, <b>Save as Draft</b>, then <b>Mark as To Do</b> and <b>Validate</b>.',tip:'Typed transfers',done:more('transfersDone'),hint:'Press Next to skip.'}],
   recap:'Every planned movement waits as Ready until someone validates it.'},
  {id:'lots',min:3,t:'Lots and serial numbers',
   why:['Items tracked by <b>lot</b> (a steel heat number, a paint batch) or <b>serial</b> get a number when they come in. Going out, the oldest lot is used first (or the one that expires first with FEFO).',
        '<b>Lots & Serials</b> lists them; click one for its <b>traceability</b>: which vendor delivered it, what it was <b>Used to make</b>, which customer received it.'],
   steps:[go('lots','Lots & Serials','Inventory'),
    {t:'Open a lot',at:'css:#view',say:'Click a lot to see where it came from and where it went. Press Next.',tip:''}],
   recap:'You can answer “which customer got this batch?” in one click.'},
  {id:'labels',min:2,t:'Barcode labels and scanning',
   why:['<b>Print labels</b> on Lots & Serials makes one label for every lot or serial number of an item that is in stock, with a barcode of the number: for a label printer (100 × 50 mm) or an A4 sheet of 12. One lot: open it and click <b>Print label</b>.',
        'Stick it on the bundle or the piece. Later, scan it into the box at the top of Lots & Serials: the piece opens with its whole history. Any handheld scanner works; an item code opens the item.'],
   steps:[go('lots','Lots & Serials','Inventory'),
    {t:'Print labels',at:'btn:^Print labels$',say:'Click <b>Print labels</b>, choose the item and the paper, then <b>Print</b>.',tip:'Click here'}],
   recap:'Every bundle carries its number, and one scan finds it.'},
  {id:'holds',min:2,t:'Hold stock for a project',
   why:['When stock must stay for one customer, open <b>Stock holds</b> and click <b>Hold stock</b>: the item, the store, the quantity and the sales order (or the customer and project when there is no order yet).',
        'Nobody else can deliver, send or use that stock. The delivery of that order takes it and the hold goes down by itself. It ends when everything is delivered, when the order is cancelled, or with <b>Release</b>.'],
   steps:[go('holds','Stock holds','Inventory'),
    {t:'Hold stock',at:'btn:^Hold stock$',say:'Click <b>Hold stock</b>, choose the item, the store, the quantity and the order, then click <b>Hold</b>.',tip:'Click here'}],
   recap:'The stock promised to a project is still there when its truck comes.'},
  {id:'replenish',min:5,t:'Replenishment: never run out',
   why:['Give an item a <b>Reorder at (min)</b> and <b>Order up to (max)</b>. <b>Replenishment</b> shows its <b>forecast</b> (on hand + being made or bought − what open orders need; click it for the breakdown) and the quantity <b>To order</b>.',
        '<b>Create drafts</b> makes production orders for parts you make and purchase requests (added to an open draft of the same vendor). Per line: <b>Order once</b>, <b>Order to max</b>, <b>Snooze</b>, <b>Automate</b>.',
        '<b>Auto</b> rules make their drafts once a day by themselves. <b>Suggest min / max</b> proposes rules from real use. <b>Horizon</b> ignores orders due later. A rule can be per <b>store</b>, or <b>resupply</b> from another store.'],
   steps:[go('replenish','Replenishment','Inventory'),
    {t:'Create drafts',at:['btn:^Create drafts for','btn:^Order once$'],say:'Click <b>Create drafts for N items</b> (or <b>Order once</b> on one line). Then check the drafts on Purchasing and Production.',tip:'Order what is short',hint:'Nothing below its minimum? Press Next.'}],
   recap:'Shortages turn into drafts before they stop the work.'},
  {id:'where',min:2,t:'Stock by Location and Stock Movements',
   why:['<b>Stock by Location</b> shows every item with one column per place: your stores and shelves, each subcontractor and customer sites. <b>Stock Movements</b> lists every movement ever made.'],
   steps:[go('stockloc','Stock by Location','Tracking'),go('movement','Stock Movements','Tracking')],
   recap:'Every unit is somewhere you can see.'}
 ]},
 {id:'deliver',icon:'🚚',t:'Deliver',d:'Drivers, trips, packing list, delivery note, signed copy.',lessons:[
  {id:'deliveries',min:2,t:'The Deliveries page',
   why:['Confirmed sales orders and open dispatch jobs appear here by themselves under <b>Waiting for a driver</b>; nothing is typed. The summary shows ready, on the road, delivered this month and <b>Signed note missing</b>.'],
   steps:[go('deliveries','Deliveries','Inventory')],
   recap:'One page shows everything that has to leave.'},
  {id:'assign',min:4,t:'Assign a driver (the trip)',
   why:['<b>Assign driver</b> creates a <b>trip</b> (PL2026-12-001): the driver, the store it ships from, the vehicle category and plate, the distance (measured from the map links) and the <b>price</b> (filled from a hired transporter’s rate). <b>Same truck as</b> puts several orders on one truck and splits the cost.',
        'Then <b>Send to driver</b> opens WhatsApp with a trip request: the driver taps <b>Accept</b> or <b>Decline</b> and starts sharing the live location.'],
   steps:[go('deliveries','Deliveries','Inventory'),
    {t:'Assign driver',at:'btn:^Assign driver$',say:'Under <b>Waiting for a driver</b>, click <b>Assign driver</b>, choose the driver and the store, check the distance and price, then <b>Assign driver</b>.',tip:'Click here',done:more('trips')}],
   recap:'The trip exists and the driver can accept it.'},
  {id:'papers',min:3,t:'Packing list, delivery note, route sheet',
   why:['As soon as a quotation is sent, a <b>Delivery</b> button with a truck stands on it. It opens the delivery (WH/OUT/…) with the <b>delivery note</b> beside it: <b>Draft</b> until the order is confirmed, then <b>Waiting</b> or <b>Ready</b>, and <b>Done</b> when the goods left.','The <b>Packing list</b> is the store’s loading checklist, part by part with large pictures. The <b>Delivery note</b> is one page for the customer with the sets and signature boxes, without prices. The <b>Driver route sheet</b> shows only from → to with map links, ready for WhatsApp.'],
   steps:[go('deliveries','Deliveries','Inventory'),
    {t:'Print the packing list',at:['btn:^Print packing list$','btn:^Packing list$'],say:'Open the trip and click <b>Print packing list</b>. Check every line while loading. Press Next.',tip:'For loading'}],
   recap:'The truck is loaded against a printed checklist.'},
  {id:'trip',min:4,t:'Start, deliver, signed copy',
   why:['<b>Start trip</b> when the truck leaves. At the customer the driver can scan the signed delivery note on the phone; the office approves it from the bell. <b>Mark as delivered</b> takes the goods out of stock and closes the order.',
        'Back at the office, <b>Attach signed copy</b> (or <b>Mark note signed</b>) records the customer’s signature. Deliveries lists trips with <i>Signed note missing</i>.'],
   steps:[go('deliveries','Deliveries','Inventory'),
    {t:'Start the trip',at:'btn:^Start trip$',say:'Open the trip and click <b>Start trip</b> when the truck leaves.',tip:'Truck is leaving',done:more('onway')},
    {t:'Mark it delivered',at:'btn:^(Mark as )?delivered$',say:'When the customer has the goods, click <b>Mark as delivered</b> and confirm.',tip:'Delivered',done:more('delivered')}],
   recap:'Delivered: the goods left the store and the customer’s page shows the trip.'},
  {id:'loads',min:3,t:'Load planning: fewer trucks',
   why:['<b>Load planning</b> lists the deliveries waiting for a driver with their weight. Choose the truck, tick the deliveries and click <b>Make loads</b>: AMBS puts the deliveries of one area together, the heaviest first, as long as the truck can carry them.',
        'On each truck, <b>Assign driver</b> gives the first delivery its trip; <b>Put … on …</b> adds the others to the same truck, and the truck cost is shared. A missing weight is typed once with <b>Item weights</b> and stays on the item.'],
   steps:[go('loads','Load planning','Transport'),
    {t:'Make loads',at:'btn:^Make loads$',say:'Choose the truck, tick the deliveries and click <b>Make loads</b>.',tip:'Click here',hint:'No delivery waiting? Press Next.'}],
   recap:'Fuller trucks, fewer trips.'},
  {id:'partial',min:4,t:'Partial delivery, no backorder, replace parts',
   why:['On the delivery, change the <b>Quantity</b> and click <b>Validate</b>: less than the demand asks <b>Create Backorder</b> (deliver the rest later) or <b>No Backorder</b> (close the rest).','⚙ Actions → <b>Partial delivery</b> ships part of an order now (without a driver, or collected by the customer). Delivering less than is open asks <b>No backorder</b>: tick it to close the rest. Later, <b>Close the rest (no backorder)</b> does the same.',
        'Before delivery, <b>Remove / replace parts</b> leaves out or swaps parts of the sets still to deliver (anchor bolt 110 → 120 MM), with a reason printed on the delivery note, and adds extra parts. Assign driver › <b>On this truck</b> sends part of an order (30 of 100 sets); the rest waits for the next truck.'],
   steps:[go('sales','Quotations & Orders','Sales'),
    {t:'Partial delivery',at:['btn:^Partial delivery$'],say:'Open a confirmed order → ⚙ Actions → <b>Partial delivery</b>, choose the store, the delivery note and the quantities now.',tip:'Ship part now',hint:'Press Next to skip.'}],
   recap:'Partial, short or changed deliveries are all recorded properly.'},
  {id:'dispatch',min:3,t:'Dispatch jobs (packing kits)',
   why:['<b>Packing & Dispatch</b> sends one product, part or material to a customer’s project without a sales order. <b>Pack from parts</b> takes the parts of the product’s BOM (adjust them per job); <b>Finished stock</b> takes ready products.'],
   steps:[go('dispatch','Packing & Dispatch','Inventory'),tapNew('dispatch job','jobs'),
    save('Fill the job','Reference, source store, customer, project, item and quantity.','jobs','Save Job')],
   recap:'The job waits on Deliveries for a driver.'},
  {id:'transport',min:3,t:'Other trips, cancelled trips, transport report',
   why:['<b>Other trip</b> records a trip not linked to an order (collection, return, site visit); it moves no stock. ⚙ Actions → <b>Cancel trip</b> gives a reason and tells the driver’s phone.',
        '<b>Transport report</b> (Deliveries) shows trips and cost per driver and transporter, what you owe each hired transporter and the cost of every delivery.'],
   steps:[go('deliveries','Deliveries','Inventory'),
    {t:'Transport report',at:['btn:^Transport report$'],say:'Click <b>Transport report</b> and pick the dates. Press Next.',tip:'Trips and cost'}],
   recap:'You know what transport costs and whom you owe.'}
 ]},
 {id:'invoice',icon:'💰',t:'Invoice and get paid',d:'Tax invoices, payments and reconciliation.',lessons:[
  {id:'invoice',min:4,t:'Create and confirm the invoice',
   why:['On a confirmed sales order, <b>Create invoice</b> asks: a <b>regular invoice</b> (everything not invoiced yet) or a <b>down payment</b> (a percentage or an amount). <b>Create Draft</b> opens the draft with <b>VAT 5%</b>. Change the dates, the quantities or the prices on the page, then <b>Confirm</b>: it gets its number <b>INV/2026/00001</b> and can no longer change. <b>Preview</b>, <b>Download</b> and <b>Send</b> are on top. The final invoice takes off the down payment by itself.'],
   steps:[go('sales','Quotations & Orders','Sales'),
    {t:'Create invoice',at:'btn:^Create invoice$',say:'Open a confirmed order (the <b>To invoice</b> tab lists them) and click <b>Create invoice</b>.',tip:'Bill the customer',done:more('invoices')},
    {t:'Confirm it',at:'btn:^Confirm$',say:'Check the draft and click <b>Confirm</b>.',tip:'Post the invoice',done:more('posted')}],
   recap:'The invoice is numbered and ready to send.'},
  {id:'payment',min:3,t:'Register payment, reconcile, Paid',
   why:['<b>Register payment</b> (Bank, Cash or Cheque, with a reference). A smaller amount is a partial payment. Bank and cheque payments show <b>In Payment</b> until you see the money in the bank; then <b>Reconcile</b> and the invoice is <b>Paid</b>. Cash is paid at once.',
        '<b>Cancel invoice</b> works on a confirmed invoice without payments; its number is never reused.'],
   steps:[go('invoices','Invoices','Sales'),
    {t:'Register payment',at:'btn:^Register payment$',say:'Open an invoice and click <b>Register payment</b>.',tip:'Money received',done:more('payments')},
    {t:'Reconcile',at:'btn:^Reconcile$',say:'When the money is in the bank, click <b>Reconcile</b>. Press Next if you paid in cash.',tip:'Seen in the bank'}],
   recap:'From quotation to cash, the order is complete.'},
  {id:'invoices',min:2,t:'The Invoices page',
   why:['<b>Invoices</b> lists every invoice with its total, amount due, status (Not paid, Partially paid, In Payment, Paid) and late due dates, and the money still to collect. A customer’s page shows <b>Invoiced</b> and what is still due.'],
   steps:[go('invoices','Invoices','Sales')],
   recap:'You know who still owes what.'},
  {id:'credit',min:2,t:'Credit notes',
   why:['After a customer return on an invoiced order, <b>Create credit note</b> makes a draft at the price and VAT of the invoice. If the pieces were invoiced at different prices, AMBS shows them and you choose. Click <b>Post</b> when the amount is agreed: then it shows on the customer’s statement and the VAT return.'],
   steps:[go('sales','Quotations & Orders','Sales'),
    {t:'Credit note',at:['btn:^Create credit note$','btn:Returns & credit notes$'],say:'Open the order with the return and click <b>Create credit note</b>.',tip:'After a return'}],
   recap:'The customer’s balance matches what they kept.'},
  {id:'vat',min:3,t:'Reverse charge and the VAT return',
   why:['An <b>import supplier</b> charges no VAT. Its bills are marked <b>Reverse charge</b>: you declare 5% as tax due and recover the same 5%, so it nets to 0. On a draft bill, <b>Edit</b> lets you type the customs value (CIF + duty) it is based on.',
        '<b>VAT return</b> on the Reports page adds up confirmed invoices, credit notes and vendor bills for a period in the boxes of the FTA VAT 201 form, with the net VAT to pay or get back. Export it as PDF or CSV and check it before filing.'],
   steps:[go('reports','Reports','System'),
    {t:'VAT return',at:'btn:^VAT return$',say:'Click <b>VAT return</b>, check the period (this quarter is suggested), then click <b>Show</b>.',tip:'Click here'}],
   recap:'Your VAT return figures, imports included, are ready to check and file.'},
  {id:'statement',min:2,t:'Statement and sending',
   why:['On a customer or vendor, <b>Statement of account</b> prints invoices, payments and credit notes for a period. Tick <b>send</b> to share it.',
        '<b>Send</b> on a sales order, purchase or invoice downloads the PDF and opens WhatsApp or email to the contact. Every send is logged on the record.'],
   steps:[go('customers','Customers','CRM'),
    {t:'Statement',at:'btn:^Statement of account$',say:'Open a customer and click <b>Statement of account</b>. Choose the period, then click <b>Make PDF</b>.',tip:'On a customer'}],
   recap:'Customers get clear statements and documents in one click.'},
  {id:'accounting',min:4,t:'Accounting: the general ledger',
   why:['The <b>Accounting</b> page keeps the books by itself. Every confirmed invoice, credit note, vendor bill, payment, advance, landed cost and stock movement becomes a balanced journal entry; nothing is typed twice.',
        'Six tabs: <b>Profit & loss</b>, <b>Balance sheet</b>, <b>Trial balance</b>, <b>General ledger</b> (every line of one account with its running balance), <b>Journal</b> (every entry) and <b>Accounts</b> (the chart of accounts). Choose the period at the top: This month, This quarter, This year, All time, or your own dates.',
        '<b>New journal entry</b> is for what AMBS cannot know: opening balances, the owner’s capital, salaries, rent, loans, paying a landed cost. Debits must equal credits. A saved entry is locked; a mistake is corrected with <b>Reverse</b>. Stock is valued at average cost, as in Reports › Stock value, and a new cost never changes an older month.'],
   steps:[go('accounting','Accounting','Accounting'),
    {t:'Read the reports',at:'css:.acc-bar',say:'Click <b>Profit & loss</b>, <b>Balance sheet</b> and <b>Trial balance</b>, and try another period. <b>View</b> on a line opens that account in the General ledger. Press Next.',tip:'Reports and period'},
    {t:'A manual entry',at:'btn:^New journal entry$',say:'Click <b>New journal entry</b>. Example, rent paid from the bank: debit <b>6100 · Rent</b>, credit <b>1010 · Bank</b>, same amount, then <b>Save entry</b>. Press Next to skip.',tip:'Salaries, rent, capital…'}],
   recap:'Your profit, your balance sheet and every account are always up to date, straight from the documents.'}
 ]},
 {id:'check',icon:'📈',t:'Check and control',d:'Dashboard, tracking, reports, owner view, backups and tools.',lessons:[
  {id:'tracking',min:2,t:'Dashboard and Live Tracking',
   why:['The <b>Dashboard</b> says in plain words what to do now. <b>Live Tracking</b> shows trucks on the road on a map, what is waiting to be delivered and every movement from → to with the trip and driver.',
        'On the Dashboard, <b>Needs your attention</b> is one list of everything waiting for you, urgent items first with a red number: orders waiting for a driver, purchases to approve, containers late, receipts waiting for QC, orders to invoice, purchases to bill, letters of credit expiring and more. Click a row to open it; the first seven are shown and <b>Show N more</b> opens the rest. Above it, the welcome line has four quick buttons (<b>New sales order</b>, <b>New purchase</b>, <b>Move stock</b>, <b>Make parts</b>) and four number cards; beside it, <b>Deliveries · last 7 days</b> shows one bar per day and <b>Trucks out and waiting</b> lists the trips.'],
   steps:[go('dashboard','Dashboard','Overview'),go('tracking','Live Tracking','Transport')],
   recap:'You can follow any item from the vendor to the customer.'},
  {id:'reports',min:3,t:'Reports',
   why:['<b>Reports</b>: stock status, <b>Stock value</b> (on hand × average cost), <b>Production: planned vs actual</b>, <b>Production cost: BOM vs real</b>, <b>Work center efficiency</b>, shortages and the movement ledger, with PDF and Excel (CSV) exports.',
        '<b>VAT return</b> gives the FTA VAT 201 boxes for a period (see the lesson Reverse charge and the VAT return).'],
   steps:[go('reports','Reports','System'),
    {t:'Download a report',at:['btn:^Stock PDF$'],say:'Click <b>Stock PDF</b> for a stock report, or scroll to see the value and production reports. Press Next.',tip:'Try it'}],
   recap:'You can print or send the numbers whenever you need them.'},
  {id:'owner',min:2,t:'The owner’s view',
   why:['The owner account (<b>super admin</b>) has every right: view, create, edit, delete, import and export, on every page. It opens on the <b>Dashboard</b>: what needs your attention, the trucks, the sales targets, the sales of today, who worked today and what happened last. <b>Team activity</b>, under it in the menu, shows every action by every employee. <b>Items & stock</b> is in the <b>Inventory</b> folder. Every save records who did it.'],
   steps:[{t:'Owner pages',at:'css:.o-side-nav',say:'<b>Dashboard</b> and <b>Team activity</b> are at the top of the owner’s menu. Every folder under them has its own colour and icon. Press Next.',tip:''}],
   recap:'The owner sees everything and can change everything.'},
  {id:'import',min:3,t:'Import from Excel',
   why:['<b>Import from Excel</b> (Settings; super admin and administrators) brings in customers with their contacts and projects, vendors, or items from a sheet you already have. AMBS knows the usual column names, and nothing is saved until you click <b>Import</b>.','<b>No copies:</b> AMBS finds a company again by its name, TRN, phone or email, and an item by its code or name. When it is not sure, it asks <b>Same</b> or <b>Different</b>. The same file twice adds nothing.','Where the file says something else than AMBS (a phone, a price, the stock), both are shown side by side. AMBS stays as it is unless you click the value of the file.'],
   steps:[go('settings','Settings',''),
    {t:'Open the import',at:'btn:^→ Import$',say:'Click <b>Import</b> under <b>Settings › Data › Import from Excel</b>.',tip:'Click here'},
    {t:'Choose what',at:'css:.im-kinds',say:'Choose <b>Customers and contacts</b>, <b>Vendors</b> or <b>Items</b>. Press Next.',tip:'1'},
    {t:'Choose the file',at:'css:.im-drop',say:'Click the box and choose your Excel file. No file yet? Click <b>Download the empty sheet</b>, fill it and choose it here. Then read the numbers under <b>3</b> and click <b>Import</b>.',tip:'2'}],
   recap:'Old lists are in AMBS without typing, and without copies.'},
  {id:'dups',min:2,t:'Find and merge duplicates',
   why:['<b>Duplicates</b> (System menu; super admin and administrators) shows every customer, vendor and item that is in AMBS more than once, also with a small typing mistake in the name.','<b>Merge into one</b> moves the contacts, projects, quotations, visits and notes to the one marked <b>Stays</b>. AMBS saves a copy of everything first.'],
   steps:[go('dups','Duplicates','System'),
    {t:'Merge the copies',at:'css:.dp-tabs',say:'Click the circle of the one that stays, then <b>Merge into one</b>. If they are not the same company, click <b>Different</b>. Press Next.',tip:'Customers, vendors, items'}],
   recap:'Every company is in AMBS once.'},
  {id:'backup',min:2,t:'Export, backups and practice data',
   why:['<b>Export & import</b> (System menu; super admin and administrators) puts everything in one ZIP: numbered files for Odoo, CSV files for any other CRM, all tables in Excel, every picture and paper, and a backup. <b>START HERE</b> inside says which Odoo page each file goes to.','<b>Automatic backup</b> on the same page: AMBS saves a copy of everything every night at 02:00. If something goes wrong, click <b>Go back to this</b> next to a copy; today is saved first, so it can be undone.','<b>Export Backup (JSON)</b> saves all data in one file; <b>Import Backup</b> merges one back. <b>Add demo data</b> (administrators) fills the whole system with four months of practice work, and <b>Remove demo data</b> takes it out again. <b>Clear data (keep parts & raw materials)</b> deletes everything else after downloading a backup.'],
   steps:[go('export','Export & import','System'),
    {t:'Export everything',at:'btn:^Export everything',say:'Click <b>Export everything</b> and keep the ZIP file somewhere safe. Press Next.',tip:'Save a copy'}],
   recap:'Your data is safe.'},
  {id:'tools',min:2,t:'Cutting: steel calculators and nesting',
   why:['The <b>Cutting</b> menu has the Steel Weight Calculator, the Market Sections catalogue, the Product Calculator (take-offs and costing) and Product Nesting (bars to buy and cutting plans). They never move stock.'],
   steps:[go('prodcalc','Product Calculator','Cutting'),go('nesting','Product Nesting','Cutting')],
   recap:'That is the whole job, from the first setup to the last report. 🎉'},
  {id:'sheets',min:2,t:'Planning sheets and dashboard cards',
   why:['<b>Planning Sheets</b> shows every open order as a column filled with its status colour, items grouped by category: what is delivered, waiting for stock, in production or on order. A second sheet lists what is waiting. Export to CSV.',
        'The Dashboard’s <b>Needs your attention</b> list counts planned deliveries ready or short, purchases to approve, containers arriving or late, receipts waiting for QC, purchases to bill and more. Click a row to open the list.'],
   steps:[go('sheets','Planning Sheets','Planning'),go('dashboard','Dashboard','Overview')],
   recap:'One look tells you where every order stands.'},
  {id:'alerts',min:2,t:'Alerts: rules that watch for you',
   why:['An admin opens <b>Alerts</b> and clicks <b>New alert</b>: which documents (sales orders, quotations, purchases, containers, production orders or bills), when (due within some days or late, no date, worth at least an amount, or open too long) and for whom (everybody or one role; never salesmen).',
        'The matching documents appear in the bell and on the Alerts page; click one to open it. Alerts are silent: no sound and no repeated reminders.'],
   steps:[go('alerts','Alerts','Overview')],
   recap:'What needs attention comes to you.'},
  {id:'history',min:1,t:'Record history: who changed what',
   why:['AMBS keeps every change: who, when, and each field from the old value to the new one. Open a record and click the <b>History</b> clock at the top. The owner sees the changes of everybody in <b>Team activity</b>.',
        'Nobody can edit or remove this history. Operations never sees prices in it, and salesmen do not receive it.'],
   steps:[go('purchase','Purchasing','Purchase')],
   recap:'Every change can be traced back to a person and a time.'},
  {id:'billcheck',min:2,t:'Bill check and alternative BOM sign-off',
   why:['When a vendor bill is posted, AMBS compares it with its purchase: the same bill number twice for one vendor is refused, and a line priced above the purchase price (more than the tolerance in <b>Settings › Purchase › Bill price check</b>) is posted only by a Manager, with the reason.',
        'An <b>alternative BOM</b> is made by one person and signed off by another Manager before it can be used. Open the BOM and click <b>Sign off</b>.'],
   steps:[go('purchase','Purchasing','Purchase')],
   recap:'Nobody pays a bill twice or a price nobody agreed.'},
  {id:'counts',min:2,t:'Stock counts',
   why:['<b>Stock counts</b> (Inventory): start a count for one store; the counter types what is on the shelf without seeing the system number. A line that differs is counted again by another person, then a Manager decides and posts it.',
        'Posting writes one stock check per changed line, with the counted and the system number, so every correction can be traced.'],
   steps:[go('counts','Stock counts','Inventory')],
   recap:'Stock in AMBS is what is really on the shelf.'},
  {id:'flows',min:2,t:'Checklists before a step',
   why:['<b>Checklists</b> (Overview; administrators make them): the steps that must be ticked before a purchase is ordered or received, a delivery leaves, a bill is posted or a production order is completed. A step that starts with <b>Manager:</b> is ticked by a Manager.',
        'The checklist shows on the document. Until every step is ticked, AMBS and the server refuse that move.'],
   steps:[go('flows','Checklists','Overview')],
   recap:'The important steps are never skipped.'},
  {id:'forecast',min:3,t:'Forecast and maintenance',
   why:['<b>Forecast</b> (Planning): the quantities you expect to sell, by month and chance. AMBS turns them into the parts you need, starting from free stock. <b>Freeze</b> the plan and another Manager approves it; the next plan shows what changed.',
        '<b>Maintenance</b> (Manufacturing): a service for a work center every so many days. When it is due, no new step starts on that machine until the service is done and a Manager signs it off; the next one is planned by itself.'],
   steps:[go('forecast','Forecast','Planning'),go('services','Maintenance','Manufacturing')],
   recap:'You buy for what is coming, and the machines stay ready.'},
  {id:'marks',min:3,t:'Piece register: one mark per piece',
   why:['<b>Piece register</b> (Inventory): every steel piece gets its own mark, lot, drawing and length. Quality releases it; then it can be cut (the off-cuts get new marks), joined, moved, scanned and dispatched. Every millimetre stays traced.',
        'A recall shows every piece made from a lot. Scanner files are read line by line; one wrong line changes nothing.'],
   steps:[go('marks','Piece register','Inventory')],
   recap:'Every piece can be followed from the mill to the site.'},
  {id:'security',min:2,t:'Server alerts and two-step sign-in',
   why:['The server checks the alert rules at every save and remembers since when each alert is open and when it closed (<b>Alerts › Closed alerts</b>).',
        '<b>Two-step sign-in</b> (Settings › Security): after your password, a 6-digit code from an app on your phone. Lost the phone? The super admin removes your code and you set it up again. Only on the website.'],
   steps:[go('alerts','Alerts','Overview'),go('settings','Settings','')],
   recap:'Your account stays yours, even if someone knows your password.'}
 ]}
];
const ALL=CH.flatMap(c=>c.lessons.map(l=>({...l,ch:c})));
const byId=id=>JOB[id]?JOB[id]:ALL.find(l=>l.id===id);

/* ---------- saved progress ---------- */
let P;
try{P=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){P={};}
P.done=P.done||{};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}};
const doneCount=()=>LS().filter(l=>P.done[l.id]).length;
const nextLesson=after=>{const L=LS(), i=after?L.indexOf(after):-1;return L.slice(i+1).find(l=>!P.done[l.id])||L.find(l=>!P.done[l.id]);};
const val=x=>typeof x==='function'?x():x;
/* ================= The whole job, A to Z =================
   One continuous journey: the guide follows ONE practice order through the whole system, from the first master record to
   the money in the bank and the books. Every step is tied to that order's own records, is ticked off from the real data,
   and has "Do it for me" for people who want to watch first. Everything made during the journey is tagged (example + guide)
   by commit() in app.js, so "Remove practice data" takes all of it out again and the stock goes back to what it was. */
const jx=()=>P.j||(P.j={});
const rowOf=(t,id)=>(typeof state!=='undefined'&&state&&state[tableOf(t)]||[]).find(r=>r.id===id);
const jSale=()=>rowOf('sales',jx().so), jPo=()=>rowOf('purchases',jx().po), jMo=()=>rowOf('orders',jx().mo), jTrip=()=>rowOf('trips',jx().trip);
const jBill=()=>(jPo()?.bills||[]).find(b=>b.status!=='Cancelled'), jInv=()=>(jSale()?.invoices||[]).find(i=>i.status!=='Cancelled');
const nameOf=(t,id,alt)=>rowOf(t,id)?.name||alt;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const topForm=()=>{const m=[...document.querySelectorAll('.modal-back')].pop();return m?m.querySelector('form'):document.querySelector('#view form.o-form-page');};
const closeAll=()=>{try{document.querySelectorAll('.modal-back').forEach(b=>closeModal(b));}catch(e){}};
const setField=(n,v)=>{const e=topForm()?.elements.namedItem(n);if(!e||e.value===undefined)return;e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));};
const sendForm=async()=>{const f=topForm();if(f){f.requestSubmit();await sleep(800);}};
/* open one record as a page (the list stays one click away), and tell whether it is the one on screen */
const rec=(route,fn,...ids)=>()=>{const a=ids.map(f=>f());if(a.some(x=>!x))return;closeAll();if(App.editing)App.editing=false;App.record=null;App.route=route;history.replaceState(null,'','#/'+route);window[fn](...a);};
const onRec=(fn,...ids)=>()=>{const a=ids.map(f=>f());return !!(App.record&&App.record.fn===fn&&a.every((x,i)=>App.record.args[i]===x))&&!App.editing;};
const prac=()=>typeof state!=='undefined'&&state?['partners','materials','parts','products','drivers','sales','purchases','orders','trips'].some(t=>(state[t]||[]).some(r=>r.guide)):false;
/* the practice master data, one record per step */
const MAKE={
  customer:s=>{const c={id:key(),name:'Practice Contracting LLC',isCompany:true,isCustomer:true,customerCode:'PRAC-C',phone:'+971 50 000 0001',email:'',active:true,address:'Business Bay, Dubai',notes:'Made by the Guide · practice',at:now()};add(s.partners,c);
    const man=kidAdd(s,c.id,{name:'Site engineer',job:'Site engineer',phone:'+971 50 000 0002'});
    const site={id:key(),name:'Practice Tower',city:'Dubai',address:'Business Bay, Dubai',url:'',notes:'',lat:null,lng:null,stock:false,contactPartnerId:man.id,project:true,active:true,delivery:true,ownerType:'customers',partnerId:c.id,at:now()};add(s.locations,site);
    jx().customer=c.id;jx().site=site.id;},
  material:s=>{if(!homeLocation(s))add(s.locations,{id:key(),name:'Practice Store',city:'Dubai',address:'Dubai',url:'',notes:'',lat:null,lng:null,stock:true,active:true,at:now()});
    const m={id:key(),code:'PRAC-RM',name:'Practice steel tube 50 × 50',notes:'',active:true,category:'Practice',unit:'PCS',dimensions:'',source:'',profileKey:'',bundle:1,stockLen:6,rateKg:0,ratePc:50,at:now()};add(s.materials,m);jx().material=m.id;},
  vendor:s=>{const v={id:key(),name:'Practice Steel Supplier',isCompany:true,isSupplier:true,supplierCode:'PRAC-V',phone:'+971 4 000 0003',address:'Al Quoz, Dubai',active:true,email:'',leadDays:3,supplies:[{sku:jx().material,bundles:1,price:50}],at:now()};add(s.partners,v);jx().vendor=v.id;},
  part:s=>{const p={id:key(),code:'PRAC-P',name:'Practice bracket',notes:'',active:true,category:'Practice',unit:'PCS',dimensions:'',source:'Manufactured',profileKey:'',at:now()};add(s.parts,p);
    add(s.recipes,{id:p.id,kind:'part',approved:true,lines:[{sku:jx().material,unit:'PCS',formula:'2',wastage:0,notes:'',base:2,gross:2}],at:now()});jx().part=p.id;},
  product:s=>{const p={id:key(),code:'PRAC-K',name:'Practice safety kit',notes:'',active:true,category:'Practice',unit:'SET',orderQty:1,salesPrice:500,at:now()};add(s.products,p);
    add(s.recipes,{id:p.id,kind:'product',approved:true,lines:[{partId:jx().part,count:1}],at:now()});jx().product=p.id;},
  driver:s=>{const d={id:key(),code:'PRAC-D',name:'Practice driver',phone:'+971 50 000 0004',notes:'',active:true,hasPapers:false,plateNo:'Dubai P 00001',vehicleCat:'3 TON',at:now()};add(s.drivers,d);jx().driver=d.id;}
};
const made=k=>()=>!!rowOf({customer:'customers',material:'materials',vendor:'suppliers',part:'parts',product:'products',driver:'drivers'}[k],jx()[k]);
const make=(k,after)=>async()=>{if(!made(k)())await commit(s=>MAKE[k](s));persist();after&&after();};
const setup=(k,t,say,show)=>({t,stage:'Set up',say,done:made(k),auto:make(k,show),only:true});
const stepDone=(m,w,f)=>{try{return !!f();}catch(e){return false;}};
const AZ={id:'az',min:20,t:'The whole job, A to Z',ch:{icon:'🚀',t:'A to Z'},
  about:'One practice order through the whole system: set up, sell, plan, buy, make, deliver, invoice, get paid, check the books. Click each button yourself or let the guide do it while you watch. The practice data is removed with one click.',
  recap:'You have run one order through the whole system: set up, sold, planned, bought, made, delivered, invoiced, paid and booked. Your real orders work exactly the same way.',
  steps:[
  {t:'How this works',stage:'Start',say:'This journey follows <b>one practice order</b> through the whole system, from the first customer record to the money in the bank. Everything it creates is named <b>Practice …</b> and can be removed with one click at the end, so your real data and stock are not touched.<br><br>At every step the guide points at the real button. Click it yourself, or press <b>Do it for me</b> and watch. Press <b>Next</b> to begin.'},
  setup('customer','The customer and the project','First, who buys. A <b>customer</b> has one or more <b>projects</b> (sites): the driver delivers to the project, and its address prints on the packing list. Press <b>Do it for me</b>: the guide makes <i>Practice Contracting LLC</i> with the project <i>Practice Tower</i> and opens it. (Typing one yourself: CRM › Customers › New, with the tabs Contacts and Projects.)',rec('customers','masterView',()=>'customers',()=>jx().customer)),
  setup('material','The raw material','What you buy and cut. A <b>raw material</b> has a unit and a <b>rate</b> (here 50 AED per piece) used for costing and stock value. Press <b>Do it for me</b>.',rec('materials','masterView',()=>'materials',()=>jx().material)),
  setup('vendor','The vendor who supplies it','A <b>vendor</b> lists <b>what it supplies</b> and its price. That is how AMBS knows where to send a purchase request by itself. Press <b>Do it for me</b>: <i>Practice Steel Supplier</i> sells the tube at 50 AED.',rec('suppliers','masterView',()=>'suppliers',()=>jx().vendor)),
  setup('part','The part and its recipe (BOM)','A <b>part</b> you make has a <b>Bill of Materials</b>: here one <i>Practice bracket</i> uses <b>2 tubes</b>. The BOM is what turns a sales order into production and purchases. Press <b>Do it for me</b>.',rec('parts','masterView',()=>'parts',()=>jx().part)),
  setup('product','The product you sell','A <b>product</b> is the set the customer buys: the <i>Practice safety kit</i> (500 AED) is packed from <b>1 bracket</b>. Press <b>Do it for me</b>.',rec('products','masterView',()=>'products',()=>jx().product)),
  setup('driver','The driver','Deliveries need a <b>driver</b> with a vehicle category and plate. Press <b>Do it for me</b>. The setup is done: now the real work starts.',rec('drivers','driverView',()=>jx().driver)),

  {t:'Write the sales order',stage:'Sell',open:()=>{closeAll();App.editing=false;App.record=null;App.go('sales');},here:()=>App.route==='sales'&&(!App.record||App.record.fn==='salesNew'),at:['css:#od-dirty:not([hidden]) .btn-primary','new'],
   say:'Click <b>New</b>. Choose the customer <b>Practice Contracting LLC</b> and the project <b>Practice Tower</b>, add one line with <b>Practice safety kit</b>, quantity <b>5</b> (the price fills itself), then click <b>Save</b>. Or press <b>Do it for me</b>.',
   done:()=>{const o=jSale()||state.sales.filter(x=>x.guide&&x.status!=='Cancelled').pop();if(o){jx().so=o.id;return true;}return false;},
   auto:async()=>{let id;await commit(s=>{const p=get(s,'products',jx().product);id=key();
     add(s.sales,{id,no:operationNo('SO'),partnerId:jx().customer,siteId:jx().site,reference:'PRACTICE-LPO-001',date:todayISO(),due:'',notes:'Practice order of the Guide',lines:[{sku:p.id,qty:5,price:p.salesPrice||500,delivered:0}],status:'Draft',at:now()});});
     jx().so=id;persist();rec('sales','salesView',()=>id)();}},
  {t:'Confirm the order',stage:'Sell',open:rec('sales','salesView',()=>jx().so),here:onRec('salesView',()=>jx().so),at:['css:.modal [type=submit]','btn:^Confirm$'],
   say:()=>`This is the order <b>${esc(jSale()?.no||'')}</b>, still a <b>quotation</b>. The customer accepted it: click <b>Confirm</b>, then <b>Create Sales Order</b>. AMBS checks the stock and plans everything that is missing.`,
   done:()=>{const o=jSale();if(!o||o.status==='Draft')return false;
     jx().mo=(state.orders.find(x=>x.salesId===o.id&&x.status!=='Cancelled')||{}).id;jx().po=(state.purchases.find(x=>x.salesId===o.id&&x.status!=='Cancelled'&&!x.serviceFor)||{}).id;return true;},
   auto:async()=>{closeAll();await salesStatus(jx().so,'Confirmed');await sleep(300);}},
  {t:'See what AMBS planned',stage:'Plan',open:rec('sales','salesView',()=>jx().so),here:onRec('salesView',()=>jx().so),at:['btn:Created by this order$','css:#view .o-stat'],
   say:()=>`Nothing was in stock, so confirming made two <b>drafts</b> by itself: the production order <b>${esc(jMo()?.no||'—')}</b> for 5 brackets, and the purchase request <b>${esc(jPo()?.no||'—')}</b> for 10 tubes from the vendor who supplies them. They are listed on the order under <b>Created by this order</b>. Nothing is ordered or made until a person says so. Press <b>Next</b>.`},

  {t:'Order from the vendor',stage:'Buy',skip:()=>!jPo(),open:rec('purchase','purchaseView',()=>jx().po),here:onRec('purchaseView',()=>jx().po),at:['btn:^Mark ordered','btn:^Send for approval','save'],
   say:()=>`This is the purchase request <b>${esc(jPo()?.no||'')}</b>: 10 tubes at 50 AED, plus VAT 5%. Click <b>Mark ordered</b> when it is sent to the vendor, and confirm. The quantity then counts as <i>on order</i>.`,
   done:()=>['Ordered','Received'].includes(jPo()?.status),
   auto:async()=>{purchaseStatus(jx().po,'Ordered');await sleep(500);await sendForm();}},
  {t:'Receive the goods',stage:'Buy',skip:()=>!jPo(),open:rec('purchase','purchaseView',()=>jx().po),here:onRec('purchaseView',()=>jx().po),at:['btn:^Receive$','save'],
   say:'The truck from the vendor arrived. Click <b>Receive</b>, type the vendor’s delivery note number (for example <b>DN-1001</b>) and the quantity that came (<b>10</b>), then click <b>Confirm Receipt</b>. The stock goes up in your store.',
   done:()=>jPo()?.status==='Received',
   fill:()=>{setField('ref','DN-1001');(jPo()?.lines||[]).forEach((l,i)=>setField('qty'+i,String(l.qty-(l.received||0))));},
   auto:async()=>{closeAll();receiptEdit(jx().po);await sleep(500);AZ.steps[run.i].fill();await sleep(200);await sendForm();}},
  {t:'Enter the vendor’s bill',stage:'Buy',skip:()=>!jPo(),open:rec('purchase','purchaseView',()=>jx().po),here:()=>onRec('purchaseView',()=>jx().po)()||!!jBill(),at:['btn:^Create bill$'],
   say:'The vendor sends a bill for what was received. Click <b>Create bill</b>: AMBS makes a draft with the received quantities and VAT.',
   done:()=>!!jBill(),auto:async()=>{billCreate(jx().po);await sleep(900);}},
  {t:'Confirm the bill',stage:'Buy',skip:()=>!jPo(),open:rec('purchase','billView',()=>jx().po,()=>jBill()?.id),here:onRec('billView',()=>jx().po,()=>jBill()?.id),at:['btn:^Confirm','save'],
   say:'Check the draft bill, then click <b>Confirm</b>. It gets its number and is posted: you now owe the vendor this amount, and it is in the books and the VAT return.',
   done:()=>jBill()?.status==='Posted',auto:async()=>{billPost(jx().po,jBill().id);await sleep(500);await sendForm();}},
  {t:'Pay the vendor',stage:'Buy',skip:()=>!jPo(),open:rec('purchase','billView',()=>jx().po,()=>jBill()?.id),here:onRec('billView',()=>jx().po,()=>jBill()?.id),at:['btn:^Register payment','save'],
   say:'Click <b>Register payment</b>. The amount due is filled in; choose Bank, Cash or Cheque and click <b>Register Payment</b>. The bill becomes <b>Paid</b>.',
   done:()=>{const b=jBill();return !!b&&b.status==='Posted'&&(b.payments||[]).length>0;},auto:async()=>{billPay(jx().po,jBill().id);await sleep(500);await sendForm();}},

  {t:'Release the production order',stage:'Make',skip:()=>!jMo(),open:rec('production','orderView',()=>jx().mo),here:onRec('orderView',()=>jx().mo),at:['btn:^Release','save'],
   say:()=>`The tubes are in the store, so the brackets can be made. This is the production order <b>${esc(jMo()?.no||'')}</b>; it shows <b>Components: Ready</b>. Click <b>Release</b> and confirm: the 10 tubes are reserved for it.`,
   done:()=>!!jMo()&&jMo().status!=='Draft',auto:async()=>{orderTransition(jx().mo,'Released');await sleep(500);await sendForm();}},
  {t:'Make the parts and receive them',stage:'Make',skip:()=>!jMo(),open:rec('production','orderView',()=>jx().mo),here:onRec('orderView',()=>jx().mo),at:['btn:^Receive pieces','btn:^Start$','save'],
   say:'When the workshop has finished, click <b>Receive pieces</b>, type how many came out (<b>5</b>) and click <b>Confirm receipt</b>. The 10 tubes are used up by the BOM and 5 brackets come into stock. (An order with work steps has <b>Start</b> and <b>Done</b> on each step first.)',
   done:()=>jMo()?.status==='Completed',fill:()=>{const o=jMo();if(o)setField('pieces',String(o.qty-(o.received||0)));},
   auto:async()=>{closeAll();orderReceive(jx().mo);await sleep(500);AZ.steps[run.i].fill();await sleep(200);await sendForm();}},

  {t:'Assign a driver',stage:'Deliver',open:rec('sales','salesView',()=>jx().so),here:onRec('salesView',()=>jx().so),at:['btn:^Assign driver','save'],
   say:'The kits can now be packed from the brackets. On the order click <b>Assign driver</b>, choose <b>Practice driver</b>, check the store it ships from and click <b>Assign driver</b>. A trip with a packing list is made.',
   done:()=>{const t=state.trips.find(x=>x.salesId===jx().so&&x.status!=='Cancelled');if(t){jx().trip=t.id;return true;}return false;},
   fill:()=>setField('driverId',jx().driver),
   auto:async()=>{assignDelivery('sale',jx().so);await sleep(600);AZ.steps[run.i].fill();await sleep(300);await sendForm();await sleep(400);}},
  {t:'Start the trip',stage:'Deliver',open:rec('deliveries','tripView',()=>jx().trip),here:onRec('tripView',()=>jx().trip),at:['btn:^Start trip','save'],
   say:()=>`This is trip <b>${esc(jTrip()?.no||'')}</b>. From here you print the <b>Packing list</b> (for the store) and the <b>Delivery note</b> (for the customer), and send the trip to the driver’s phone. When the truck leaves, click <b>Start trip</b>.`,
   done:()=>['On the way','Delivered'].includes(jTrip()?.status),auto:async()=>{tripStatus(jx().trip,'On the way');await sleep(500);await sendForm();}},
  {t:'Mark as delivered',stage:'Deliver',open:rec('deliveries','tripView',()=>jx().trip),here:onRec('tripView',()=>jx().trip),at:['btn:^Mark as delivered','btn:^Mark delivered','save'],
   say:'The customer has the goods. Click <b>Mark as delivered</b> and confirm. Only now do the goods leave your stock, and the order becomes <b>Delivered</b>.',
   done:()=>jTrip()?.status==='Delivered',auto:async()=>{tripStatus(jx().trip,'Delivered');await sleep(500);await sendForm();}},
  {t:'The signed delivery note',stage:'Deliver',open:rec('deliveries','tripView',()=>jx().trip),here:onRec('tripView',()=>jx().trip),at:['btn:^Mark note signed','save'],
   say:'The driver brings back the delivery note signed by the customer. Click <b>Mark note signed</b> (or attach a photo of it). Until then the trip is listed under <i>Signed note missing</i>.',
   done:()=>jTrip()?.paperStatus==='Signed & returned',auto:async()=>{await tripPapers(jx().trip,'Signed & returned');await sleep(500);if(topForm()&&document.querySelector('.modal-back'))await sendForm();}},

  {t:'Create the invoice',stage:'Get paid',open:rec('sales','salesView',()=>jx().so),here:()=>onRec('salesView',()=>jx().so)()||!!jInv(),at:['save','btn:^Create invoice$'],
   say:'Back on the order, click <b>Create invoice</b>, leave <b>Regular invoice</b> and click <b>Create Draft</b>. The draft copies the quantities and prices of the order with <b>VAT 5%</b>.',
   done:()=>!!jInv(),auto:async()=>{closeAll();invoiceCreate(jx().so);await sleep(600);await sendForm();await sleep(400);}},
  {t:'Confirm the invoice',stage:'Get paid',open:rec('sales','invoiceView',()=>jx().so,()=>jInv()?.id),here:onRec('invoiceView',()=>jx().so,()=>jInv()?.id),at:['btn:^Confirm','save'],
   say:'Check the draft, then click <b>Confirm</b>. The tax invoice gets its number and can no longer change. <b>Download</b> and <b>Send</b> are on top.',
   done:()=>jInv()?.status==='Posted',auto:async()=>{await invoicePost(jx().so,jInv().id);await sleep(400);}},
  {t:'Register the customer’s payment',stage:'Get paid',open:rec('sales','invoiceView',()=>jx().so,()=>jInv()?.id),here:onRec('invoiceView',()=>jx().so,()=>jInv()?.id),at:['btn:^Register payment','save'],
   say:'The customer pays. Click <b>Register payment</b>: the amount due is filled in, the method is <b>Bank</b>. Click <b>Register Payment</b>. A bank transfer shows <b>In Payment</b> until you see the money.',
   done:()=>(jInv()?.payments||[]).length>0,auto:async()=>{invoicePay(jx().so,jInv().id);await sleep(500);await sendForm();}},
  {t:'Reconcile with the bank',stage:'Get paid',skip:()=>!jInv()||!invPending(jInv()),open:rec('sales','invoiceView',()=>jx().so,()=>jInv()?.id),here:onRec('invoiceView',()=>jx().so,()=>jInv()?.id),at:['btn:^Reconcile','save'],
   say:'The bank statement shows the money. Click <b>Reconcile</b> and confirm: the invoice is <b>Paid</b>.',
   done:()=>{const i=jInv();return !!i&&(i.payments||[]).length>0&&!invPending(i);},auto:async()=>{invoiceReconcile(jx().so,jInv().id);await sleep(500);await sendForm();}},

  {t:'The books',stage:'Check',open:()=>{closeAll();App.record=null;App.go('accounting');},here:()=>App.route==='accounting'&&!App.record,at:'css:.acc-bar',
   say:'Nobody typed a journal entry, but the books are complete. <b>Accounting</b> worked them out from the documents you just made: the sale, the VAT, the purchase, both payments and the stock. Look at <b>Profit & loss</b> and at <b>Journal</b> to see every entry of this order. Press <b>Next</b>.'},
  {t:'The Dashboard',stage:'Check',open:()=>{closeAll();App.record=null;App.go('dashboard');},here:()=>App.route==='dashboard'&&!App.record,at:'css:.db-todos',
   say:'Every day starts here. <b>Needs your attention</b> lists what waits for someone, and the red numbers on the menu say where. That is the whole job, from A to Z. Press <b>Next</b> to finish.'}
 ]};

/* ================= The salesman's job: a new customer to a confirmed order =================
   Shown to the salesmen (and to the office). He uses the real screens; what he makes is tagged as practice and goes away in one click. */
const cForm=()=>document.querySelector('#view form.o-form-page .ct')?.closest('form')||null;
const cVal=n=>String(cForm()?.querySelector(`[name="${n}"],[name$="_${n}"]`)?.value||'').trim();
const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'');
const digits9=v=>v.replace(/\D/g,'').length>=9;
const cType=async(n,v)=>{const e=cForm()?.querySelector(`[name="${n}"],[name$="_${n}"]`);if(!e)return;e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));await sleep(120);};
const cTab=k=>cForm()?.querySelector(`.od-tab[data-p="${k}"]`)?.click();
const cLine=async k=>{cTab(k);await sleep(150);if(!cForm().querySelector(`.od-pane[data-p="${k}"] .erp-line`))cForm().querySelector(`.od-pane[data-p="${k}"] .ct-add`)?.click();await sleep(150);};
const onTab=k=>!!cForm()?.querySelector(`.od-tab.on[data-p="${k}"]`);
const cAt=(k,n)=>()=>!onTab(k)?`css:.ct .od-tab[data-p="${k}"]`:!cForm().querySelector(`.od-pane[data-p="${k}"] .erp-line`)?`css:.od-pane[data-p="${k}"] .ct-add`:`css:.od-pane[data-p="${k}"] [name$="_${n}"]`;
const newForm=()=>{if(cForm())return;closeAll();App.editing=false;App.record=null;App.route='customers';history.replaceState(null,'','#/customers');App.render();masterEdit('customers');};
const sCust=()=>rowOf('customers',jx().sc), sSale=()=>rowOf('sales',jx().sq), myVisit=()=>(state.visits||[]).some(v=>v.partnerId===jx().sc&&v.status==='Done');
const sFirst=()=>String((typeof whoami==='function'&&whoami())||'').split(/[\s@]/)[0].replace(/^./,c=>c.toUpperCase());
const formStep=(t,say,at,done,auto)=>({t,stage:'Customer',say,open:newForm,here:()=>!!cForm(),at,done:()=>!!cForm()&&!typing()&&done(),auto,soft:true});
const SZ={id:'sz',min:5,t:'New customer to confirmed order',ch:{icon:'🤝',t:'Practice'},
  about:'Make a customer with his contacts and projects, log a visit, send a quotation and confirm the order. Click each button yourself, or let the guide do it while you watch. The practice data goes away with one click.',
  recap:'That is the whole job: customer, visit, quotation, order. With a real customer it works exactly the same way.',
  steps:[
  {t:'How this works',stage:'Start',say:'You do the real work on the real screens with a <b>practice customer</b>. The red ring shows where to click. Do it yourself, or press <b>Do it for me</b> and watch.<br><br>At the end one click removes everything you made here. Press <b>Next</b>.'},
  {t:'Click New',stage:'Customer',open:()=>{closeAll();App.editing=false;App.record=null;App.go('customers');},here:()=>App.route==='customers'&&(!App.record||!!cForm()),at:'new',say:'This is your list of <b>Customers</b>. Click <b>New</b>.',done:()=>!!cForm(),auto:async()=>newForm()},
  formStep('Type the name and the phone',()=>`Type a name, for example <b>Practice ${esc(sFirst())} LLC</b>, and a <b>phone</b>. For a real company, choose it in the list that opens: the address and the phone fill themselves. Then press <b>Next</b>.`,()=>cVal('name')?'css:.ct [name=phone]':'css:.ct .cf-name',()=>cVal('name').length>2&&digits9(cVal('phone')),
    async()=>{await cType('name','Practice '+sFirst()+' LLC');await cType('phone','50 000 '+String(1000+Math.floor(Math.random()*8999)));await cType('address','Business Bay');await cType('city','Dubai');document.activeElement?.blur();}),
  formStep('Add a contact person','Under the tab <b>Contacts &amp; Addresses</b> click <b>+ Add Related Contacts</b>. Choose <b>Contact</b>, <b>Invoice</b>, <b>Delivery</b> or <b>Other</b>, type the name and the phone, then click <b>Save &amp; Close</b>. <b>Save &amp; New</b> keeps the window open for the next one.',()=>{const w=document.querySelector('.modal .cw');return w?w.querySelector('[name=name]').value.trim()&&!typing()?'css:.cw-foot [type=submit]':'css:.cw [name=name]':onTab('people')?'css:.od-pane[data-p="people"] .ct-add':'css:.ct .od-tab[data-p="people"]';},()=>!document.querySelector('.modal .cw')&&!!cForm().querySelector('[data-people] .ct-card'),
    async()=>{cTab('people');await sleep(150);let w=document.querySelector('.modal .cw');if(!w){cForm().querySelector('.od-pane[data-p="people"] .ct-add').click();await sleep(300);w=document.querySelector('.modal .cw');}for(const [n,v] of [['name','Ahmed Ali'],['job','Project Manager'],['phone','50 000 0002']]){w.querySelector(`[name=${n}]`).value=v;await sleep(250);}w.closest('form').requestSubmit();await sleep(300);}),
  formStep('Add a project','Click the tab <b>Projects</b>, then <b>+ Add Project</b>: the name is enough. If you leave the location empty, the address of the customer is used. No need to save the customer first.',cAt('projects','pname'),()=>cVal('pname').length>2&&!!(cVal('paddr')||cVal('address')),
    async()=>{await cLine('projects');await cType('pname','Practice Tower');await cType('paddr','Business Bay, Dubai');document.activeElement?.blur();}),
  {t:'Save',stage:'Customer',say:'Click <b>Save customer</b>. The customer, the contact and the project are saved together.',open:newForm,here:()=>!!cForm()||!!sCust(),at:'save',
    done:()=>{if(cForm())return false;const c=roleRows(state,'customers').filter(x=>x.guide&&!x.masked&&x.code!=='PRAC-C').pop();if(!c)return false;jx().sc=c.id;return true;},auto:sendForm},
  {t:'Log a visit',stage:'Visit',skip:()=>!sCust(),open:rec('customers','masterView',()=>'customers',()=>jx().sc),here:onRec('masterView',()=>'customers',()=>jx().sc),at:()=>{const r=document.querySelector('.modal [name=result]');return r?(document.querySelector('.modal [name=outcome]:checked')||r.value.trim()&&!typing()?'save':'css:.modal .vr-list'):'btn:^Log a visit$';},
    say:'You visited this customer. Click <b>Log a visit</b>, tap the <b>result</b>, for example <b>Interested</b>, and save. That is all: the visit is done. The note is optional. Not there yet? Leave the result empty and add it after the visit.',done:()=>myVisit(),
    auto:async()=>{closeAll();crmVisitEdit({partnerId:jx().sc});await sleep(500);document.querySelector('.modal [name=outcome][value=Interested]')?.click();setField('result','Wants a price for the safety nets');await sleep(500);await sendForm();}},
  {t:'Click New Quotation',stage:'Quotation',skip:()=>!sCust(),open:rec('customers','masterView',()=>'customers',()=>jx().sc),here:()=>onRec('masterView',()=>'customers',()=>jx().sc)()||App.record?.fn==='salesNew',at:'btn:^New Quotation$',
    say:'The customer asks for a price. Click <b>New Quotation</b>. The customer, his project and his payment terms are filled in.',done:()=>App.record?.fn==='salesNew',auto:async()=>{salesEdit('','',{partnerId:jx().sc});await sleep(400);}},
  {t:'Add a product and save',stage:'Quotation',skip:()=>!sCust(),open:()=>{closeAll();salesEdit('','',{partnerId:jx().sc});},here:()=>['salesNew','salesView'].includes(App.record?.fn),at:()=>{const f=Quo.form?.(), r=f&&Quo.rows(f)[0];return r&&fieldValue(r,'sku')&&fieldValue(r,'price')&&!typing()?'css:#od-dirty .btn-primary':'css:[data-line] input:not([type=hidden])';},
    say:'Type the first letters of a product and choose it, then the <b>quantity</b> and the <b>price</b>. Or click <b>Catalog</b> and choose from the pictures. Then click <b>Save</b>.',
    done:()=>{const o=state.sales.filter(x=>x.partnerId===jx().sc&&x.status!=='Cancelled').pop();if(!o||!o.lines.length)return false;jx().sq=o.id;return true;},
    auto:async()=>{if(!Quo.form()){salesEdit('','',{partnerId:jx().sc});await sleep(500);}
      const ids=pair(skus()).map(x=>x[0]), sku=ids.find(i=>{try{stockItem(state,i);return !salesOptionPickers(i);}catch(e){return false;}})||ids[0];if(!sku)throw Error('There is no product yet. Ask the office to add one.');
      const tr=Quo.rows()[0], h=tr.querySelector('input[type=hidden]'), s=tr.querySelector('input:not([type=hidden])'), put=(n,v)=>{const e=tr.querySelector(`[name$="_${n}"]`);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));};
      h.value=sku;s.value=labelOf(state,sku);h.dispatchEvent(new Event('change',{bubbles:true}));await sleep(300);
      tr.querySelectorAll('[data-sopts] select').forEach(x=>{if(!x.value){x.selectedIndex=[...x.options].findIndex(o=>o.value);x.dispatchEvent(new Event('change',{bubbles:true}));}});
      put('qty','5');if(!(Number(fieldValue(tr,'price'))>0))put('price','100');await sleep(500);await Quo.save();}},
  {t:'Send it',stage:'Quotation',skip:()=>!sSale(),open:rec('sales','salesView',()=>jx().sq),here:onRec('salesView',()=>jx().sq),at:['css:.modal [type=submit]','btn:^Send$'],
    say:'With a real customer click <b>Send</b>: the message opens with the customer, the text and the PDF ready; <b>Send</b> opens your email, <b>WhatsApp</b> opens the chat. Here press <b>Do it for me</b>: the quotation is marked as sent and nobody gets a message.',done:()=>{const o=sSale();return !!o&&(o.status!=='Draft'||qStage(o)==='Sent');},
    auto:async()=>{closeAll();await Quo.settle();await commit(s=>{const o=get(s,'sales',jx().sq);o.talks=[...(o.talks||[]),{kind:'sent',rev:qRev(o),channel:'whatsapp',to:'Practice',total:round2(salesTotal(o)),lines:o.lines.map(l=>({sku:l.sku,qty:l.qty,price:l.price||0,...(l.options?{options:l.options}:{}),...(l.multi?{multi:l.multi}:{})})),at:now(),by:whoami()}];o.stage='Sent';});App.render();}},
  {t:'Confirm the order',stage:'Order',skip:()=>!sSale(),open:rec('sales','salesView',()=>jx().sq),here:onRec('salesView',()=>jx().sq),at:['css:.modal [type=submit]','btn:^Confirm$'],
    say:'The customer says yes. Click <b>Confirm</b>, then <b>Create Sales Order</b>. The quotation is now a sales order, and the office sees what to buy and make. The <b>Delivery</b> button with the truck opens its delivery note.',done:()=>!!sSale()&&sSale().status!=='Draft',
    auto:async()=>{closeAll();await salesStatus(jx().sq,'Confirmed');await sleep(300);}},
  {t:'See it in the Pipeline',stage:'Order',open:()=>{closeAll();App.record=null;App.go('pipeline');},here:()=>App.route==='pipeline'&&!App.record,at:'css:.pk-lane:last-child > header',
    say:'The <b>Pipeline</b> shows every deal and where it stands. Your order is under <b>Won</b>. The cards move by themselves when you send and confirm. Press <b>Next</b> to finish.'}
 ]};
const JOB={az:AZ,sz:SZ}, isJob=l=>l===AZ||l===SZ, selling=()=>typeof isSalesman==='function'&&isSalesman(), opsJob=()=>typeof isOps==='function'&&isOps();
const placeOf=l=>l===AZ?P.az||0:(P.at||{})[l.id]||0, setPlace=(l,i)=>{if(l===AZ)P.az=i;else (P.at||(P.at={}))[l.id]=i;};
/* a salesman sees only the lessons about his own pages */
const LS=()=>selling()?ALL.filter(l=>['start','sell'].includes(l.ch.id)&&l.steps.every(s=>!s.go||SALES_ROUTES.has(s.go))&&!['example','contacttree'].includes(l.id)):opsJob()?ALL.filter(l=>!['sell','invoice'].includes(l.ch.id)&&l.id!=='example'&&l.steps.every(s=>!s.go||opsMay(s.go))):ALL;
async function azRemove(){
  if(typeof commit!=='function')return;
  const was=run;run=null;   // tagging off while removing
  try{closeAll();
    if(selling()||(state.visits||[]).some(v=>v.guide))await crmAct({op:'practiceClear'});
    if(!selling())await commit(s=>{for(const n of LIVE)if(Array.isArray(s[n]))s[n]=s[n].filter(r=>!r.guide);
    const orders=new Set(s.orders.map(o=>o.id));s.events=s.events.filter(e=>!e.orderId||orders.has(e.orderId));});
    P.j={};P.az=0;P.at={};persist();if(typeof toast==='function')toast('Practice data removed. Your stock is exactly as it was.','ok');
  }catch(e){run=was;if(typeof toast==='function')toast(e.message||'Could not remove the practice data.','warn');return;}
  stop();try{App.record=null;App.go('dashboard');}catch(e){}
}


/* ---------- finding the thing to highlight ---------- */
function vis(e){if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';}
function scopeEl(){return [...document.querySelectorAll('.modal-back')].pop()||null;}
function find1(spec){
  const modal=scopeEl(), root=modal||document;
  if(spec.startsWith('nav:')){if(modal)return null;const l=document.querySelector(`#sidebar .o-side-link[href="#/${spec.slice(4)}"]`), shut=l?.closest('.o-side-group.shut');if(shut)SideNav.toggle(shut.querySelector('.o-side-folder'));return vis(l)?l:null;}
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
const findTarget=step=>{for(const s of [].concat(val(step.at)||[])){const e=find1(s);if(e)return e;}return null;};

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
const jobCard=l=>`<div class="g-az"><div class="g-az-t"><b>${l.ch.icon} ${esc(l.t)}</b><span>${esc(l.about)} ${l.steps.length} steps, about ${l.min} minutes.</span></div>
      <div class="g-az-b"><button class="btn btn-primary" onclick="Guide.start('${l.id}',${placeOf(l)})">${P.done[l.id]?'Run it again':placeOf(l)?'Continue · step '+(placeOf(l)+1):'Start'} →</button>${prac()?`<button class="btn btn-ghost btn-sm" onclick="Guide.close();Guide.azRemove()">Remove practice data</button>`:''}</div></div>`;
function homeView(){
  const me=selling(),n=doneCount(),tot=LS().length,pct=Math.round(n/tot*100),nx=nextLesson();
  let k=0;
  return `<div class="g-head"><div><div class="g-kicker">AMBS Guide</div><h2>${me?'Learn your job in 5 minutes':'The whole job, from start to end'}</h2>
      <p>${me?'Start with the practice below: one customer from the first visit to the confirmed order. The lessons under it explain each page.':opsJob()?'The lessons teach every page of your work in detail. The guide points at each real button and ticks every step off when it is really done.':`Two ways to learn. <b>The A to Z journey</b> runs one practice order through the whole system in one go. <b>The lessons</b> below teach every page in detail, in the order of the work. Either way the guide points at each real button and ticks every step off when it is really done.`}</p></div>
      <button class="g-x" aria-label="Close guide" onclick="Guide.close()">×</button></div>
    ${me?jobCard(SZ):opsJob()?'':jobCard(AZ)+jobCard(SZ)}
    <div class="g-prog"><div class="g-prog-row"><b>Lessons · ${n} of ${tot} done</b><span>${pct}%</span></div><div class="g-bar"><i style="width:${pct}%"></i></div>
      ${nx?`<button class="btn ${me?'':'btn-primary '}g-cta" onclick="Guide.open('${nx.id}')">${n?'Continue':'Start'}: ${esc(nx.t)} →</button>`:'<div class="g-allok">✓ You finished every lesson. Open any of them again whenever you like.</div>'}</div>
    <div class="g-body">${CH.map(c=>({...c,lessons:LS().filter(l=>l.ch.id===c.id)})).filter(c=>c.lessons.length).map((c,ci)=>{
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
  const dir=i<run.i?-1:1;
  while(i>=0&&i<l.steps.length&&l.steps[i].skip&&l.steps[i].skip())i+=dir;
  if(i>=l.steps.length){P.done[l.id]=true;run.end=true;P.cur=null;if(isJob(l))setPlace(l,0);persist();paint();return;}
  if(isJob(l))setPlace(l,Math.max(0,i));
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
    if(isJob(l)){coach.innerHTML=head+`<div class="g-c-b"><div class="g-done">✓ ${esc(l.t)}</div><p>${esc(l.recap)}</p><p>The practice records (all named <b>Practice …</b>) are still in the system so you can look at them. Remove them when you are done.</p></div>
      <div class="g-c-f"><button class="btn btn-ghost btn-sm" onclick="Guide.stop();Guide.open()">Keep for now</button><button class="btn btn-primary" onclick="Guide.azRemove()">Remove practice data</button></div>`;return;}
    coach.innerHTML=head+`<div class="g-c-b"><div class="g-done">✓ Lesson complete</div><p>${esc(l.recap)}</p></div>
      <div class="g-c-f"><button class="btn btn-ghost btn-sm" onclick="Guide.stop();Guide.open()">All lessons</button>
      ${nx?`<button class="btn btn-primary" onclick="Guide.open('${nx.id}')">Next: ${esc(nx.t)} →</button>`:'<button class="btn btn-primary" onclick="Guide.stop();Guide.open()">Finish 🎉</button>'}</div>`;
    return;
  }
  const already=s.already&&s.already(run.snap);
  const there=s.go?M().route===s.go:!s.here||s.here();
  const stage=s.stage?l.steps.filter(x=>x.stage===s.stage):null, list=stage||l.steps;
  coach.innerHTML=head+`<div class="g-c-bar"><i style="width:${Math.round(run.i/n*100)}%"></i></div>
    <div class="g-c-b">${stage?`<div class="g-stage">${esc(s.stage)}</div>`:''}<ol class="g-c-steps">${list.map(x=>{const k=l.steps.indexOf(x);return `<li class="${k<run.i?'ok':k===run.i?'on':''}"><span>${k<run.i?'✓':k+1}</span>${esc(val(x.t))}</li>`;}).join('')}</ol>
      <div class="g-say">${val(s.say)}</div>
      ${already?`<div class="g-ok">✓ ${esc(s.alreadySay)}</div>`:''}
      <div class="g-ok" data-g-ok hidden>✓ Done! Moving on…</div>
      <div class="g-hint" data-g-hint hidden>Can't see the highlighted button? ${s.hint?esc(s.hint):'Close any open form first, or press Next to skip this step.'}</div></div>
    <div class="g-c-f"><button class="btn btn-ghost btn-sm" ${run.i?'':'disabled'} onclick="Guide.back()">← Back</button><span class="g-c-n">Step ${run.i+1} of ${n}</span>
      ${s.auto&&!s.only?`<button class="btn btn-ghost btn-sm g-auto" onclick="Guide.auto()">Do it for me</button>`:''}
      ${s.only?`<button class="btn btn-primary g-auto" onclick="Guide.auto()">Do it for me →</button>`:`<button class="btn btn-primary" onclick="Guide.next()">${!there?'Take me there':s.done&&!already&&!s.soft?'Skip':'Next'} →</button>`}</div>`;
}
function tick(){
  if(!run||run.end){ring.style.display=tip.style.display='none';return;}
  const s=step();if(!s)return;
  // ticks itself off as soon as the user has really done it
  const m=M();
  let ok=false;try{ok=s.go?m.route===s.go&&!(typeof App!=='undefined'&&App.record):!!(s.done&&s.done(m,run.snap));}catch(e){}
  if(s.here&&!run.ok&&!P.min){const h=!!s.here();if(h!==run.there){run.there=h;paint();}}
  if(ok&&!run.ok){run.ok=true;const b=coach.querySelector('[data-g-ok]');if(b)b.hidden=false;setTimeout(()=>{if(run&&run.ok&&step()===s)setStep(run.i+1);},s.go?350:900);}
  // highlight the target
  const t=P.min?null:findTarget(s);
  const hint=coach.querySelector('[data-g-hint]');if(hint)hint.hidden=!!t||!!run.ok;
  if(!t||run.ok){ring.style.display=tip.style.display='none';coach.classList.remove('g-left','g-top');return;}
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
  coach.classList.remove('g-left','g-top');
  const c=coach.getBoundingClientRect(), over=r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top;
  if(over&&r.width<innerWidth*.6&&innerWidth>760)coach.classList.add('g-left');
  else if(over&&innerWidth<=760&&r.top>innerHeight/2)coach.classList.add('g-top');   // phone: the card goes up when it would cover the target
}

/* ---------- public ---------- */
window.Guide={
  open,close,start,stop,
  next(){const s=step();if(!s)return;if(s.go&&M().route!==s.go){App.go(s.go);return;}if(s.open&&s.here&&!s.here()){s.open();return;}setStep(run.i+1);},
  async auto(){const s=step();if(!s||!s.auto||run.busy)return;run.busy=true;
    try{if(s.open&&s.here&&!s.here()){s.open();await sleep(450);}await s.auto();}
    catch(e){if(typeof toast==='function')toast(e.message||'The guide could not do this step. Try it yourself, or press Skip.','warn');}
    finally{if(run)run.busy=false;}},
  azRemove,tagging(){return !!(run&&isJob(run.lesson)&&!run.end);},practice:prac,
  back(){if(run)setStep(run.i-1);},
  min(v){P.min=v;persist();paint();tick();},
  /* on a salesman's Home and Dashboard until he did it once */
  banner(){
    if(!selling()||P.done.sz&&!prac()||run&&!run.end)return '';const i=placeOf(SZ), fin=P.done.sz;
    return `<div class="g-az g-home"><div class="g-az-t"><b>${fin?'Your practice data is still here':'🤝 Try it once: '+esc(SZ.t)}</b><span>${fin?'Remove it when you are done looking.':'Customer, contact, project, visit, quotation and order. The practice data goes away with one click.'}</span></div><div class="g-az-b">${fin?'<button type="button" class="btn btn-primary" onclick="Guide.azRemove()">Remove practice data</button>':`<button type="button" class="btn btn-primary" onclick="Guide.start('sz',${i})">${i?'Continue · step '+(i+1):'Start the guide'} →</button>`}</div></div>`;
  },
  button(){
    const fresh=!doneCount()&&!P.cur;
    return `<button type="button" class="o-nav-btn o-bell o-guide-btn${fresh?' g-new':''}" onclick="Guide.open()" title="Guide: the whole job from A to Z" aria-label="Guide">${typeof APP_ART!=='undefined'?APP_ART.help:typeof ic==='function'?ic('help'):'?'}<span>Guide</span></button>`;
  }
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer&&!drawer.hidden){e.stopPropagation();close();}},true);
// pick up where the user left off after a reload
if(P.cur&&byId(P.cur.id)){const resume=()=>{if(typeof state!=='undefined'&&state&&document.querySelector('#view'))start(P.cur.id,P.cur.i);else setTimeout(resume,500);};setTimeout(resume,800);}
})();
