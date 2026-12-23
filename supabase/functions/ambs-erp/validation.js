
/* AMBS workspace domain model. */
import './books.js';
import './costs.js';
import './trail.js';
import './rules.js';
import './watch.js';
const AMBS_BOOKS=globalThis.AMBS_BOOKS, AMBS_COSTS=globalThis.AMBS_COSTS;
const LEGACY=['meta','materials','products','bom','plans','purchaseRequests','receipts','movements','stockChecks','weighDocs'];
const LIVE=['partners','locations','materials','parts','products','variants','recipes','plans','orders','purchases','jobs','events','reviews','sales','drivers','trips','attributes','workcenters','transfers','certs','employees','sendLog','planSnaps','pplans','accounts','journals','waCards','waAsks','crmReqs','shifts','visits','crmLog','crmMail','crmMsgs','checks','tenders','holds','ecos','changes','counts','forecasts','fcPlans','services','marks','scans'];
/* Accounting: the built-in chart of accounts. Custom accounts are in s.accounts, manual journal entries in s.journals. */
const ACC_TYPES=['Asset','Liability','Equity','Income','Cost of sales','Expense'];
const ACC_BASE=[['1000','Cash','Asset'],['1010','Bank','Asset'],['1150','Payments in transit (not yet in the bank)','Asset'],['1200','Accounts receivable (customers)','Asset'],
  ['1250','Advances to vendors','Asset'],['1300','VAT recoverable (input)','Asset'],['1400','Inventory','Asset'],['1500','Fixed assets','Asset'],
  ['2000','Accounts payable (vendors)','Liability'],['2050','Goods received, not billed','Liability'],['2100','Accrued expenses','Liability'],['2200','VAT payable (output)','Liability'],['2300','Loans','Liability'],
  ['3000','Owner’s capital','Equity'],['3100','Owner’s drawings','Equity'],['3900','Opening balance equity','Equity'],
  ['4000','Sales','Income'],['4100','Sales returns (credit notes)','Income'],['4900','Other income','Income'],
  ['5000','Purchases of materials and parts','Cost of sales'],['5100','Subcontracting','Cost of sales'],['5200','Freight, customs and landed costs','Cost of sales'],['5900','Change in stock','Cost of sales'],
  ['6000','Salaries and wages','Expense'],['6100','Rent','Expense'],['6200','Transport and fuel','Expense'],['6300','Utilities','Expense'],['6400','Office and administration','Expense'],['6500','Bank charges','Expense'],['6900','Other expenses','Expense']];
function ensureTables(s){if(s&&typeof s==='object')for(const name of LIVE)if(!Array.isArray(s[name]))s[name]=[];return s;}
const UNITS=['PCS','TUBE','SHEET','SET','M','M²','M³','MM','KG','G','T','L','ROLL','BOX','PACK','PAIR','BUNDLE'];
const validUnit=value=>typeof value==='string'&&/^[A-Z][A-Z0-9²³ _/-]{0,23}$/.test(value);

const EPS=1e-9;
/* Contacts are one list, like res.partner of Odoo: companies and persons with role flags, and the people and addresses of a company
   (parentId, one level). customers / suppliers / processors are the role views of it. */
const COMPANIES=['customers','suppliers','processors'];
const ROLE={customers:'isCustomer',suppliers:'isSupplier',processors:'isProcessor'}, CODE_OF={customers:'customerCode',suppliers:'supplierCode',processors:'supplierCode'};
const PTYPES=['contact','invoice','delivery','other'];
const tableOf=t=>ROLE[t]?'partners':t;
const roleRows=(s,t)=>(s.partners||[]).filter(p=>p[ROLE[t]]);
const kidOf=(s,companyId,id)=>{const p=s.partners.find(r=>r.id===id);return !!p&&p.parentId===companyId;};
// processing companies were folded into vendors with the same ids; old movements still name "processors"
const asVendor=t=>t==='processors'?'suppliers':t;
const need=(condition,message)=>{if(!condition)throw Error(message);};
const get=(s,table,id)=>(s[tableOf(table)]||[]).find(row=>row.id===id);

const MEASURED_UNITS=new Set(['M','M²','M³','MM','KG','G','T','L']);
const measured=unit=>MEASURED_UNITS.has(unit);

function item(s,id){
  return get(s,'materials',id)||get(s,'parts',id)||get(s,'products',id)||get(s,'variants',id);
}

function evalFormula(input){
  try{
    const text=String(input??'').trim();
    need(text.length>0 && text.length<=240,'Enter a formula (maximum 240 characters).');
    const tokens=text.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+*/-]|[^\s]/g)||[];
    let p=0;
    const take=t=>tokens[p]===t && ++p;
    function factor(){
      if(take('(')){const value=sum(); need(take(')'),'Missing closing parenthesis.'); return value;}
      if(take('+'))return factor();
      if(take('-'))return -factor();
      const token=tokens[p++];
      need(token && /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token),'Use only numbers and +, −, *, /, parentheses.');
      return Number(token);
    }
    function term(){
      let a=factor();
      while(tokens[p]==='*'||tokens[p]==='/'){
        const op=tokens[p++], b=factor();
        need(op!=='/'||b!==0,'Division by zero.');
        a=op==='*'?a*b:a/b;
        need(Number.isFinite(a),'Formula is out of range.');
      }
      return a;
    }
    function sum(){
      let a=term();
      while(tokens[p]==='+'||tokens[p]==='-'){
        const op=tokens[p++], b=term();
        a=op==='+'?a+b:a-b;
        need(Number.isFinite(a),'Formula is out of range.');
      }
      return a;
    }
    const value=sum();
    need(p===tokens.length,'Unexpected formula input.');
    need(Number.isFinite(value)&&value>=0,'Formula result must be finite and nonnegative.');
    return {ok:true,value};
  }catch(error){return {ok:false,err:error.message};}
}

// A picture is either inline data or a reference to the pictures table (see index.js /pictures).
function validImage(value){return typeof value==='string' && (/^ambs-pic:[0-9a-f]{64}$/.test(value)||/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/]+=*$/.test(value));}

function codeCheck(s,table,row){
  if(ROLE[table]){   // customers have a customer code, vendors and processing companies share the vendor codes
    const k=CODE_OF[table], code=row[k];need(typeof code==='string'&&code.trim()&&row.name?.trim(),'Code and name are required.');
    need(!(s.partners||[]).some(r=>r.id!==row.id&&!r.parentId&&String(r[k]||'').toLowerCase()===code.toLowerCase()),'This code is already in use.');return;}
  need(row.code?.trim()&&row.name?.trim(),'Code and name are required.');
  need(!['materials','parts','products','variants'].some(k=>s[k].some(r=>r.id!==row.id&&r.code.toLowerCase()===row.code.toLowerCase())),
    'This code or SKU is already in use.');
}

function validRows(rows,name){
  need(Array.isArray(rows),name+' must be a list.');
  const ids=new Set();
  for(const row of rows){
    need(row&&typeof row==='object'&&!Array.isArray(row)&&typeof row.id==='string'&&row.id.length>0&&row.id.length<=200&&!ids.has(row.id),
      'Invalid or duplicate ID in '+name+'.');
    ids.add(row.id);
  }
}
function validateState(s){
  need(s&&s.schema===3&&s.settings&&typeof s.settings.company==='string'&&typeof s.settings.currentUser==='string','Invalid version 3 state.');
  need(s.deletedWorkbookParts==null||(Array.isArray(s.deletedWorkbookParts)&&s.deletedWorkbookParts.every(id=>typeof id==='string'&&id.length<=200)),
    'Invalid deleted workbook parts.');
  ensureTables(s);
  for(const name of LIVE)validRows(s[name],name);
  const ids=new Set();
  for(const t of ['materials','parts','products','variants']){
    for(const r of s[t]){
      need(typeof r.code==='string'&&typeof r.name==='string'&&!ids.has(r.id),'Invalid SKU in '+t+'.');
      ids.add(r.id);codeCheck(s,t,r);
      need(validUnit(r.unit)||(r.active===false&&r.legacy&&typeof r.unit==='string'),'Unknown unit on '+r.code+'.');
      if(r.image)need(validImage(r.image),'Invalid image on '+r.code+'.');
    }
  }
  const kids=new Map();
  for(const r of s.partners){
    need(typeof r.name==='string'&&r.name.trim()&&!ids.has(r.id),'Invalid contact or company.');
    ids.add(r.id);const tag=r.name;
    need(r.type==null||PTYPES.includes(r.type),'Invalid address type on '+tag+'.');
    for(const k of ['isCompany','isCustomer','isSupplier','isProcessor'])need(r[k]==null||typeof r[k]==='boolean','Invalid flag on '+tag+'.');
    if(r.parentId){   // one level: the company of a person is never a person itself
      const up=get(s,'partners',r.parentId);
      need(up&&up.id!==r.id&&!up.parentId,'A contact must belong to a company that is not itself a contact ('+tag+').');
      need(!r.isCustomer&&!r.isSupplier&&!r.isProcessor&&!r.isCompany,'A contact person cannot be a company or have its own role ('+tag+').');
      kids.set(r.parentId,(kids.get(r.parentId)||0)+1);
    }
    for(const k of ['customerCode','supplierCode'])need(r[k]==null||typeof r[k]==='string','Invalid code on '+tag+'.');
    for(const role of COMPANIES)if(r[ROLE[role]])codeCheck(s,role,r);
    if(r.image)need(validImage(r.image),'Invalid logo on '+tag+'.');
    need(r.tags==null||Array.isArray(r.tags)&&r.tags.every(x=>typeof x==='string'),'Invalid tags on '+tag+'.');
    need(r.creditLimit==null||Number.isFinite(r.creditLimit)&&r.creditLimit>=0,'Invalid credit limit on '+tag+'.');
    need(r.leadTime==null||Number.isSafeInteger(r.leadTime)&&r.leadTime>=0,'Invalid lead time on '+tag+'.');
    need(r.import==null||typeof r.import==='boolean','Invalid import flag on '+tag+'.');
    need(r.supplies==null||Array.isArray(r.supplies)&&r.supplies.every(x=>x&&(x.price==null||Number.isFinite(x.price)&&x.price>=0)),'Invalid vendor price on '+tag+'.');
  }
  need([...kids.values()].every(n=>n<=50),'A company can have 50 contacts at most.');
  /* a person named on a record must belong to the company of that record */
  const ofCo=(co,id)=>id==null||id===''||!!co&&kidOf(s,co,id);
  for(const o of s.sales)need(ofCo(o.partnerId,o.contactPartnerId)&&ofCo(o.partnerId,o.invoicePartnerId),'A quotation names a person of another company.');
  for(const l of s.leads||[])need(ofCo(l.partnerId,l.contactPartnerId),'An opportunity names a person of another company.');
  for(const v of s.visits||[])need(v.contactPartnerId==null||!v.partnerId||kidOf(s,v.partnerId,v.contactPartnerId),'A visit names a person of another company.');
  for(const l of s.locations){
    need(typeof l.name==='string'&&typeof l.stock==='boolean','Invalid location.');
    if(l.partnerId)need(COMPANIES.includes(l.ownerType)&&!get(s,'partners',l.partnerId)?.parentId&&!!get(s,'partners',l.partnerId),'Location has an invalid company.');
    need(l.contactPartnerId==null||l.contactPartnerId===''||!!l.partnerId&&kidOf(s,l.partnerId,l.contactPartnerId),'A project names a person of another company.');
  }
  for(const v of s.variants)need(get(s,'parts',v.partId)?.unit===v.unit,'Variant has an invalid parent or unit.');
  for(const a of s.attributes)need(typeof a.name==='string'&&a.name.trim()&&Array.isArray(a.values)&&
    a.values.every(v=>v&&typeof v.id==='string'&&typeof v.name==='string'&&v.name.trim()&&(v.custom==null||v.custom===true)),'Invalid attribute '+(a.name||'')+'.');
  const attrHas=(aid,vid)=>!!get(s,'attributes',aid)?.values.some(v=>v.id===vid);
  for(const a of s.attributes)need((a.create==null||['instant','dynamic','never'].includes(a.create))&&(a.display==null||['Radio','Pills','Select','Color','Multi-checkbox','Image'].includes(a.display))&&
    (a.display!=='Multi-checkbox'||a.create==='never')&&a.values.every(v=>!v.image||validImage(v.image)),'Invalid display or variant creation on attribute '+a.name+'.');
  const okMulti=m=>m==null||typeof m==='object'&&!Array.isArray(m)&&Object.entries(m).every(([a,vs])=>Array.isArray(vs)&&vs.every(v=>attrHas(a,v)));
  for(const p of s.plans)need(!Array.isArray(p.products)||p.products.every(l=>okMulti(l?.multi)),'A plan has an unknown product option.');
  for(const j of s.jobs)need(okMulti(j.multi),'A dispatch job has an unknown product option.');
  for(const o of s.sales)need(!Array.isArray(o.lines)||o.lines.every(l=>okMulti(l?.multi)),'A sales order has an unknown product option.');
  const customValue=(aid,vid)=>!!get(s,'attributes',aid)?.values.some(v=>v.id===vid&&v.custom===true);
  for(const o of s.sales)need(!Array.isArray(o.lines)||o.lines.every(l=>l?.custom==null||typeof l.custom==='object'&&!Array.isArray(l.custom)&&
    Object.entries(l.custom).every(([a,x])=>customValue(a,l.options?.[a])&&typeof x==='string'&&x.trim()&&x.length<=200)),'A sales order has an invalid customer request.');
  for(const p of s.parts)need(p.attrs==null||Array.isArray(p.attrs)&&p.attrs.every(l=>l&&Array.isArray(l.values)&&l.values.every(v=>attrHas(l.attributeId,v))),
    'Part '+p.code+' has an unknown attribute value.');
  for(const v of s.variants)need(v.combo==null||typeof v.combo==='object'&&!Array.isArray(v.combo)&&Object.entries(v.combo).every(([a,x])=>attrHas(a,x)),
    'Variant '+v.code+' has an unknown attribute value.');
  for(const p of s.products)need(p.attrs==null||Array.isArray(p.attrs)&&p.attrs.every(l=>l&&Array.isArray(l.values)&&l.values.every(v=>attrHas(l.attributeId,v))),
    'Product '+p.code+' has an unknown option value.');
  for(const p of s.products)need(p.configCodes==null||typeof p.configCodes==='object'&&!Array.isArray(p.configCodes)&&
    Object.values(p.configCodes).every(v=>typeof v==='string'&&v.length>0&&v.length<=40),'Product '+p.code+' has an invalid configuration code.');
  const anyValue=vid=>s.attributes.some(a=>a.values.some(v=>v.id===vid));
  for(const r of s.recipes)need(!Array.isArray(r.lines)||r.lines.every(l=>l?.apply==null||Array.isArray(l.apply)&&l.apply.every(anyValue)),
    'A BOM line applies on an unknown attribute value.');
  for(const r of [...s.parts,...s.products])need(r.exclude==null||Array.isArray(r.exclude)&&r.exclude.every(x=>Array.isArray(x)&&x.length===2&&x[0]!==x[1]&&x.every(anyValue)),
    'Invalid Exclude For on '+r.code+'.');
  for(const r of s.recipes)need((r.makes==null||r.kind==='part'&&Number.isFinite(r.makes)&&r.makes>0)&&(r.ref==null||typeof r.ref==='string'&&r.ref.length<=80),
    'Invalid BoM quantity or reference.');
  const days=d=>d==null||Number.isSafeInteger(d)&&d>=0&&d<=365;
  for(const r of s.recipes)need((r.kind==='part'||r.prepDays==null&&r.leadDays==null&&r.readiness==null&&r.byproducts==null&&r.alt==null)&&days(r.prepDays)&&days(r.leadDays)&&
    (r.readiness==null||r.readiness==='first')&&(r.alt==null||r.alt===true&&typeof r.ref==='string'&&r.ref.trim())&&
    (!Array.isArray(r.lines)||r.lines.every(l=>l?.op==null||(r.ops||[]).some(o=>o?.id===l.op)))&&
    (r.byproducts==null||Array.isArray(r.byproducts)&&r.byproducts.every(b=>item(s,b?.sku)&&Number.isFinite(b.qty)&&b.qty>0&&(get(s,'variants',b.sku)?.partId||b.sku)!==(r.partId||r.id))),
    'Invalid lead time, readiness, by-product or alternative BOM.');
  const lead=t=>t==null||typeof t==='object'&&!Array.isArray(t)&&Object.entries(t).every(([k,d])=>['make','move','check','spare'].includes(k)&&d!=null&&days(d));
  for(const r of [...s.materials,...s.parts])need(lead(r.times),'Invalid lead time on '+r.code+'.');
  const okFix=f=>f==null||typeof f==='object'&&typeof f.what==='string'&&!!f.what&&typeof f.who==='string'&&typeof f.due==='string'&&(!f.due||/^\d{4}-\d{2}-\d{2}$/.test(f.due));
  for(const c of s.checks)need(typeof c.no==='string'&&!!item(s,c.sku)&&!!get(s,'locations',c.location)&&Number.isFinite(c.qty)&&c.qty>0&&Number.isFinite(c.failed)&&c.failed>=0&&c.failed<=c.qty+EPS&&
    c.result===(c.failed>EPS?c.failed>=c.qty-EPS?'Failed':'Partly failed':'Passed')&&(c.orderId==null||!!get(s,'orders',c.orderId))&&(c.failed>EPS?!!get(s,'events',c.eventId):c.eventId==null)&&okFix(c.fix),'Invalid quality check '+(c.no||'')+'.');
  for(const t of s.transfers)need(okFix(t.qc?.fix),'Invalid quality check on '+(t.no||'')+'.');
  for(const t of s.tenders)need(typeof t.no==='string'&&!!item(s,t.sku)&&Number.isFinite(t.qty)&&t.qty>0&&(!t.due||/^\d{4}-\d{2}-\d{2}$/.test(t.due))&&Array.isArray(t.offers)&&t.offers.length<=30&&t.offers.every(o=>o&&typeof o.id==='string'&&!!get(s,'partners',o.partnerId)&&
    ['price','rate'].every(k=>Number.isFinite(o[k])&&o[k]>0)&&['freight','tool','reject'].every(k=>Number.isFinite(o[k])&&o[k]>=0)&&o.reject<=90&&(o.max==null||Number.isFinite(o.max)&&o.max>0)&&/^[A-Z]{3}$/.test(o.cur)&&(!o.ready||/^\d{4}-\d{2}-\d{2}$/.test(o.ready)))&&
    (t.won==null||t.offers.some(o=>o.id===t.won)&&typeof t.purchaseId==='string'),'Invalid vendor offer '+(t.no||'')+'.');
  for(const h of s.holds)need(typeof h.no==='string'&&!!item(s,h.sku)&&!!get(s,'locations',h.location)&&Number.isFinite(h.qty)&&h.qty>0&&Number.isFinite(h.used)&&h.used>=0&&h.used<=h.qty+1e-6&&
    ['partnerId','siteId','saleId'].every(k=>typeof h[k]==='string')&&!!h.partnerId&&(h.note==null||typeof h.note==='string'&&h.note.length<=200)&&
    (h.end==null||!!h.end&&typeof h.end.at==='string'&&typeof h.end.by==='string'),'Invalid stock hold '+(h.no||'')+'.');
  for(const r of [...s.materials,...s.parts,...s.products,...s.variants])need(['kgEach','m3Each'].every(k=>r[k]==null||Number.isFinite(r[k])&&r[k]>0),'Invalid weight on '+r.code+'.');
  for(const e of s.ecos)need(typeof e.no==='string'&&typeof e.recipeId==='string'&&Number.isInteger(e.ln)&&e.ln>=0&&['amount','swap','remove'].includes(e.kind)&&['Proposed','Released','Rejected','Cancelled'].includes(e.status)&&
    ['amount','sku','drawing','effective','reason','before','by','byKey','at'].every(k=>typeof e[k]==='string')&&e.reason.length<=200&&(e.status==='Proposed'||typeof e.decidedKey==='string'&&typeof e.decidedBy==='string')&&
    (e.status==='Proposed'||e.status==='Cancelled'?true:e.decidedKey!==e.byKey),'Invalid change order '+(e.no||'')+'.');
  need(globalThis.AMBS_TRAIL?AMBS_TRAIL.sound(s.changes):Array.isArray(s.changes),'Invalid record history.');
  for(const p of s.purchases)need(p.approvals==null||Array.isArray(p.approvals)&&p.approvals.length<=10&&p.approvals.every(a=>a&&['by','key','at'].every(k=>typeof a[k]==='string'))&&new Set(p.approvals.map(a=>a.key)).size===p.approvals.length,'Invalid approvals on '+p.no+'.');
  need(s.settings.poLimit2==null||Number.isFinite(s.settings.poLimit2)&&s.settings.poLimit2>=0,'Invalid second approval limit.');
  need(s.settings.billTol==null||Number.isFinite(s.settings.billTol)&&s.settings.billTol>=0&&s.settings.billTol<=100,'Invalid bill price tolerance.');
  for(const p of s.purchases)for(const b of p.bills||[])need(b.over==null||b.over&&typeof b.over.key==='string'&&typeof b.over.why==='string'&&b.over.why.trim(),'Invalid bill price approval.');
  for(const r of s.recipes)need((r.signed==null||r.signed&&typeof r.signed.key==='string')&&(r.editKey==null||typeof r.editKey==='string'),'Invalid BOM sign-off.');
  for(const c of s.counts||[])need(typeof c.no==='string'&&typeof c.location==='string'&&['Open','Done','Cancelled'].includes(c.status)&&Array.isArray(c.lines)&&c.lines.length&&c.lines.every(l=>l&&typeof l.sku==='string'&&(l.final==null||Number.isFinite(l.final))&&(l.sys==null||Number.isFinite(l.sys))),'Invalid stock count.');
  for(const f of s.settings.flows||[])need(f&&typeof f.id==='string'&&typeof f.name==='string'&&f.name.trim()&&['purchase','receipt','delivery','bill','production'].includes(f.cls)&&typeof f.on==='boolean'&&Array.isArray(f.steps)&&f.steps.length&&f.steps.length<=30&&f.steps.every(x=>x&&typeof x.id==='string'&&typeof x.t==='string'&&x.t.trim()&&typeof x.mgr==='boolean'),'Invalid checklist.');
  for(const d of [...s.purchases,...s.purchases.flatMap(p=>p.bills||[]),...s.sales,...s.orders])need(d.runs==null||d.runs&&typeof d.runs==='object'&&Object.values(d.runs).every(r=>r&&Array.isArray(r.steps)&&r.ticks&&typeof r.ticks==='object'),'Invalid checklist on '+(d.no||'a document')+'.');
  for(const f of s.forecasts||[])need(typeof f.no==='string'&&typeof f.sku==='string'&&Number.isFinite(f.qty)&&f.qty>0&&/^\d{4}-\d{2}$/.test(f.month)&&Number.isFinite(f.prob)&&f.prob>=0&&f.prob<=100&&['Open','Ordered','Lost'].includes(f.status),'Invalid forecast.');
  for(const p of s.fcPlans||[])need(typeof p.no==='string'&&['Frozen','Approved','Replaced'].includes(p.status)&&Array.isArray(p.rows)&&p.rows.every(r=>r&&typeof r.sku==='string'&&Number.isFinite(r.weighted)&&Number.isFinite(r.full)),'Invalid frozen forecast.');
  for(const x of s.services||[])need(typeof x.no==='string'&&typeof x.workcenterId==='string'&&typeof x.title==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.due)&&Number.isSafeInteger(x.every)&&x.every>=0&&['Open','Done','Signed'].includes(x.status),'Invalid service.');
  for(const m of s.marks||[])need(typeof m.mark==='string'&&/^[A-Z0-9][A-Z0-9._/-]{0,39}$/.test(m.mark)&&typeof m.sku==='string'&&typeof m.location==='string'&&Number.isSafeInteger(m.len)&&m.len>0&&['Inspect','Released','Hold','Cut','Joined','Dispatched','Scrapped'].includes(m.status)&&Array.isArray(m.parents)&&Array.isArray(m.log),'Invalid piece '+(m.mark||'')+'.');
  need(new Set((s.scans||[]).map(x=>x.read)).size===(s.scans||[]).length&&(s.scans||[]).every(x=>typeof x.read==='string'&&typeof x.mark==='string'&&typeof x.station==='string'&&typeof x.time==='string'),'Invalid scanner read.');
  need(s.settings.alerts==null||Array.isArray(s.settings.alerts)&&s.settings.alerts.length<=50&&s.settings.alerts.every(a=>a&&['id','title','doc','when','to'].every(k=>typeof a[k]==='string')&&a.title.length<=80&&
    ['due','nodate','value','old'].includes(a.when)&&Number.isFinite(a.days)&&a.days>=0&&Number.isFinite(a.amount)&&a.amount>=0&&typeof a.on==='boolean'),'Invalid alert rule.');
  const altOf=(id,partId)=>{const r=get(s,'recipes',id);return !!r&&r.alt===true&&r.partId===partId;};
  for(const o of s.orders)need((o.bomId==null||altOf(o.bomId,o.partId))&&(o.byproducts==null||Array.isArray(o.byproducts)&&o.byproducts.every(b=>item(s,b?.sku)&&Number.isFinite(b.qty)&&b.qty>0&&b.sku!==o.sku)),
    'A production order has an invalid BOM choice or by-product.');
  for(const r of [...s.parts,...s.variants])need(r.reorderBom==null||altOf(r.reorderBom,r.partId||r.id),'Invalid BOM on the reordering rule of '+r.code+'.');
  const okOptions=o=>o==null||typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([a,v])=>attrHas(a,v));
  for(const p of s.plans)need(!Array.isArray(p.products)||p.products.every(l=>okOptions(l?.options)),'A plan has an unknown product option.');
  for(const j of s.jobs)need(okOptions(j.options),'A dispatch job has an unknown product option.');
  const okDate=v=>typeof v==='string'&&Number.isFinite(Date.parse(v)), okPcs=v=>v==null||Number.isSafeInteger(v)&&v>=0, okDay=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v), okNum=(v,a,b)=>v==null||Number.isSafeInteger(v)&&v>=a&&v<=b;
  const okRuns=v=>v==null||Array.isArray(v)&&v.length<=500&&v.every((r,i)=>r&&typeof r.who==='string'&&okDate(r.from)&&(r.to==null?i===v.length-1:okDate(r.to)&&r.to>=r.from)&&okPcs(r.good)&&okPcs(r.scrap)&&(r.why==null||typeof r.why==='string'));
  const okHours=w=>okNum(w.machines,1,200)&&okNum(w.people,1,500)&&(w.hours==null||Number.isFinite(w.hours)&&w.hours>0&&w.hours<=24)&&(w.days==null||Array.isArray(w.days)&&w.days.length>0&&w.days.length<=7&&w.days.every(d=>okNum(d,0,6)&&d!=null))&&
    (w.stops==null||Array.isArray(w.stops)&&w.stops.length<=300&&w.stops.every(x=>x&&typeof x.id==='string'&&okDay(x.from)&&okDay(x.to)&&x.to>=x.from&&okNum(x.machines,1,200)&&typeof x.reason==='string'));
  for(const o of s.orders)need(okPcs(o.scrapped)&&(!o.scrapped||!o.subcontract)&&(o.closed==null||o.status==='Completed'&&okDate(o.closed.at)&&typeof o.closed.by==='string'&&typeof o.closed.note==='string'&&(o.steps||[]).every(x=>x.done)),
    'Production order '+(o.no||'')+' has an invalid job close or scrap.');
  for(const w of s.workcenters)need(typeof w.name==='string'&&w.name.trim()&&Number.isFinite(w.rate)&&w.rate>=0&&okHours(w),'Invalid work center '+(w.name||'')+'.');
  for(const r of s.recipes)need(r.ops==null||Array.isArray(r.ops)&&r.ops.every(o=>o&&typeof o.id==='string'&&typeof o.name==='string'&&o.name.trim()&&
    (o.workcenterId!=null?!!get(s,'workcenters',o.workcenterId)&&o.rate==null:Number.isFinite(o.rate)&&o.rate>=0)&&Number.isFinite(o.minutes)&&o.minutes>=0&&(o.apply==null||Array.isArray(o.apply)&&o.apply.every(anyValue))),'A BOM operation is invalid.');
  for(const o of s.orders)need(o.steps==null||Array.isArray(o.steps)&&o.steps.every(x=>x&&typeof x.name==='string'&&Number.isFinite(x.minutes)&&typeof x.done==='boolean'&&(x.startedAt==null||typeof x.startedAt==='string')&&(x.rate==null||Number.isFinite(x.rate)&&x.rate>=0)&&(x.actual==null||Number.isFinite(x.actual)&&x.actual>=0)&&okRuns(x.runs)),
    'A production order has invalid work steps.');
  for(const o of s.orders)need(o.startedAt==null||typeof o.startedAt==='string'&&o.status!=='Draft','A production order has an invalid start.');
  for(const o of s.sales)need((o.referenceDate==null||typeof o.referenceDate==='string')&&(!Array.isArray(o.lines)||o.lines.every(l=>okOptions(l?.options))),
    'A sales order has an invalid PO date or product option.');
  for(const r of [...s.orders,...s.purchases])need(r.salesId==null||!!get(s,'sales',r.salesId),'A production order or purchase request is linked to a missing sales order.');
  for(const p of s.purchases)need(p.salesIds==null||Array.isArray(p.salesIds)&&p.salesIds.length&&p.salesIds.every(x=>x!==p.salesId&&!!get(s,'sales',x)),'A purchase request is linked to a missing sales order.');
  for(const r of [...s.materials,...s.parts,...s.products])need(r.tracking==null||['lot','serial'].includes(r.tracking),'Invalid tracking on '+r.code+'.');
  for(const r of [...s.parts,...s.variants])need(r.cost==null||Number.isFinite(r.cost)&&r.cost>=0,'Invalid cost on '+r.code+'.');
  for(const r of [...s.materials,...s.parts,...s.variants])need(((r.reorderMin==null&&r.reorderMax==null)||Number.isFinite(r.reorderMin)&&Number.isFinite(r.reorderMax)&&r.reorderMin>=0&&r.reorderMax>=r.reorderMin)&&
    (r.reorderMultiple==null||Number.isFinite(r.reorderMultiple)&&r.reorderMultiple>0)&&
    (r.reorderRoute==null||['buy','make','resupply'].includes(r.reorderRoute))&&(r.reorderVendor==null||!!get(s,'partners',r.reorderVendor))&&
    (r.reorderSnooze==null||/^\d{4}-\d{2}-\d{2}$/.test(r.reorderSnooze)),
    'Invalid reordering rule on '+r.code+'.');
  need(s.settings.roles==null||s.settings.roles&&typeof s.settings.roles==='object'&&!Array.isArray(s.settings.roles)&&Object.keys(s.settings.roles).length<=300&&
    Object.entries(s.settings.roles).every(([k,v])=>k&&k.length<=200&&k===k.trim().toLowerCase()&&['Manager','Operations','Purchase','Sales','Store','Driver','Accounts'].includes(v)),'Invalid user roles.');
  need(s.settings.poLimit==null||Number.isFinite(s.settings.poLimit)&&s.settings.poLimit>=0,'Invalid purchase approval limit.');
  need(s.settings.goals==null||s.settings.goals&&typeof s.settings.goals==='object'&&!Array.isArray(s.settings.goals)&&Object.values(s.settings.goals).every(l=>Array.isArray(l)&&l.length<=60&&l.every(x=>x&&/^\d{4}-\d{2}$/.test(x.from)&&Number.isFinite(x.v)&&x.v>=0)),'Invalid sales targets.');
  {const st=s.settings, name=(v,n)=>typeof v==='string'&&v.trim()!==''&&v.length<=n, list=(v,n,f)=>v==null||Array.isArray(v)&&v.length<=n&&v.every(f), base=['New','Qualified','Proposition','Won'];
  need(list(st.stages,20,x=>x&&(base.includes(x.k)||/^c_[a-z0-9]{3,16}$/.test(x.k))&&name(x.name,40)&&Number.isFinite(x.pct)&&x.pct>=0&&x.pct<=100)&&(st.stages==null||base.every(k=>st.stages.filter(x=>x.k===k).length===1)&&st.stages[0].k==='New'&&st.stages[st.stages.length-1].k==='Won'&&new Set(st.stages.map(x=>x.k)).size===st.stages.length),'Invalid pipeline stages.');
  need(list(st.tags,300,x=>name(x,60))&&list(st.lostWhy,60,x=>name(x,80)),'Invalid tags or lost reasons.');
  need(list(st.actTypes,40,x=>x&&name(x.name,30)&&!x.name.includes(':')&&Number.isInteger(x.days)&&x.days>=0&&x.days<=365&&typeof x.text==='string'&&x.text.length<=80)&&(st.actTypes==null||st.actTypes.length>0),'Invalid activity types.');
  need(list(st.actPlans,40,x=>x&&name(x.id,60)&&name(x.name,60)&&Array.isArray(x.steps)&&x.steps.length>0&&x.steps.length<=20&&x.steps.every(y=>y&&name(y.type,30)&&typeof y.text==='string'&&y.text.length<=80&&Number.isInteger(y.days)&&y.days>=0&&y.days<=365)),'Invalid activity plans.');
  need(list(st.teams,40,x=>x&&name(x.id,60)&&name(x.name,60)&&typeof x.lead==='string'&&Array.isArray(x.people)&&x.people.length<=300&&x.people.every(y=>name(y,200))),'Invalid sales teams.');
  need((st.web==null||typeof st.web==='boolean')&&(st.validDays==null||Number.isInteger(st.validDays)&&st.validDays>=1&&st.validDays<=365),'Invalid quotation settings.');
  for(const t of ['partners','leads'])need((s[t]||[]).every(r=>list(r.acts,20,x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.d)&&name(x.w,120))),'Invalid planned activities.');
  need(s.sales.every(o=>o.web==null||typeof o.web.at==='string'&&Array.isArray(o.web.lines)&&o.web.lines.length<=400&&o.web.lines.every(l=>Array.isArray(l)&&l.length===5&&typeof l[0]==='string'&&l[0].length<=400)),'Invalid online quotation.');}
  need(s.settings.replenishHorizon==null||Number.isSafeInteger(s.settings.replenishHorizon)&&s.settings.replenishHorizon>=0,'Invalid replenishment horizon.');
  const site=id=>get(s,'locations',id);
  const sku=id=>item(s,id);
  const linkedSite=(type,companyId,siteId)=>(!companyId||!!get(s,type,companyId))&&
    (!siteId||site(siteId)?.ownerType===type&&site(siteId)?.partnerId===companyId);
  const positive=n=>Number.isFinite(n)&&n>=0; // zero or more
  const integral=n=>Number.isSafeInteger(n)&&n>=0;
  const component=(n,unit)=>measured(unit)?positive(n):integral(n);
  const stockLines=lines=>Array.isArray(lines)&&lines.every(l=>sku(l.sku)&&positive(l.qty));
  // zero=true: a dispatch job for 0 pieces carries 0 of every part
  const parts=(lines,zero=false)=>Array.isArray(lines)&&lines.every(l=>get(s,'parts',l.partId)&&sku(l.sku)&&
    (l.sku===l.partId||get(s,'variants',l.sku)?.partId===l.partId)&&(component(l.qty,sku(l.sku).unit)||zero&&l.qty===0)&&
    (component(l.standard,sku(l.sku).unit)||zero&&l.standard===0));
  for(const r of s.recipes){
    need(typeof r.approved==='boolean'&&Array.isArray(r.lines)&&r.lines.length,'BOM has invalid lines.');
    if(r.kind==='part'){
      // a variant-specific BOM has the variant's id and its part's id in partId
      need((get(s,'parts',r.id)&&r.partId==null&&r.alt==null||get(s,'variants',r.id)&&get(s,'variants',r.id).partId===r.partId&&r.alt==null||
        r.alt===true&&get(s,'parts',r.partId)&&!item(s,r.id))&&
        r.lines.every(l=>sku(l.sku)&&!get(s,'products',l.sku)&&l.sku!==r.id&&(get(s,'variants',l.sku)?.partId||l.sku)!==(r.partId||r.id)&&typeof l.formula==='string')&&
        (r.subcontractorId==null||!!get(s,'partners',r.subcontractorId))&&(r.subPrice==null||positive(r.subPrice)),'Part BOM has invalid references.');
      if(r.approved)for(const l of r.lines){
        const m=sku(l.sku), f=evalFormula(l.formula);
        need(m.unit===l.unit&&f.ok&&positive(f.value)&&Number.isFinite(l.wastage)&&l.wastage>=0&&l.wastage<=100,'Invalid approved part recipe.');
      }
    }else need(r.kind==='product'&&get(s,'products',r.id)&&r.lines.every(l=>get(s,'parts',l.partId)&&component(l.count,get(s,'parts',l.partId).unit)&&
      (!l.variantId||get(s,'variants',l.variantId)?.partId===l.partId)),'Invalid product recipe.');
  }
  const trace=lines=>Array.isArray(lines)&&lines.every(l=>sku(l.sku)&&sku(l.partSku)&&positive(l.qty)&&typeof l.formula==='string');
  for(const p of s.plans)need(site(p.location)&&linkedSite('customers',p.partnerId,p.customerSiteId)&&parts(p.parts)&&stockLines(p.materials)&&trace(p.source)&&
    ['Draft','Reserved','Closed'].includes(p.status)&&Array.isArray(p.products)&&p.products.length&&p.products.every(l=>get(s,'products',l.productId)&&integral(l.qty)&&parts(l.parts)),
    'Invalid production plan.');
  for(const o of s.orders)need(site(o.location)&&linkedSite('customers',o.partnerId,o.customerSiteId)&&
    (linkedSite('suppliers',o.processorId,o.processorSiteId)||linkedSite('processors',o.processorId,o.processorSiteId))&&get(s,'parts',o.partId)&&
    (o.sku===o.partId||get(s,'variants',o.sku)?.partId===o.partId)&&integral(o.qty)&&stockLines(o.materials)&&trace(o.source)&&
    ['Draft','Released','Completed','Cancelled'].includes(o.status)&&(o.subcontract==null||o.subcontract===true&&!!get(s,'partners',o.processorId)&&site(o.processorSiteId)?.stock===true),'Invalid production order.');
  for(const p of s.purchases)need(site(p.location)&&linkedSite('suppliers',p.partnerId,p.supplierSiteId)&&get(s,'partners',p.partnerId)&&stockLines(p.lines)&&p.lines.length&&
     p.lines.every(l=>Number.isFinite(l.received)&&l.received>=0&&l.received<=l.qty+EPS&&(l.price==null||Number.isFinite(l.price)&&l.price>=0))&&
     [p.advance,p.lc].every(x=>x==null||typeof x==='string'&&x.length<=120)&&
     ['Draft','To approve','Ordered','Received','Cancelled'].includes(p.status)&&
     ['approvedBy','approvedAt','requestedBy','requestedAt','rejectedNote'].every(k=>p[k]==null||typeof p[k]==='string'&&p[k].length<=300),'Invalid purchase request.');
  for(const j of s.jobs)need(site(j.location)&&site(j.destination)?.partnerId===j.partnerId&&
    site(j.destination)?.ownerType==='customers'&&get(s,'partners',j.partnerId)&&(get(s,'products',j.productId)||j.finished&&sku(j.productId))&&
    parts(j.parts,j.qty===0)&&(j.finished||j.parts.length)&&Number.isSafeInteger(j.qty)&&j.qty>=0&&Number.isSafeInteger(j.delivered)&&j.delivered>=0&&j.delivered<=j.qty&&
    typeof j.destinationSnapshot?.name==='string'&&(j.trackAtDestination==null||typeof j.trackAtDestination==='boolean')&&
    (!j.trackAtDestination||j.location!==j.destination)&&
    ['Open','Partially delivered','Delivered','Cancelled'].includes(j.status),'Invalid dispatch job.');
  for(const d of s.drivers)need(typeof d.name==='string'&&d.name.trim()&&typeof d.hasPapers==='boolean'&&(!d.image||validImage(d.image))&&
    (!d.whatsapp||/^https:\/\/wa\.me\/\d{8,15}$/.test(d.whatsapp)),'Invalid driver.');
  for(const t of s.trips)need(typeof t.no==='string'&&get(s,'drivers',t.driverId)&&(!t.partnerId||get(s,'partners',t.partnerId))&&
    (!t.jobId||get(s,'jobs',t.jobId))&&(!t.salesId||get(s,'sales',t.salesId))&&Number.isFinite(t.km)&&t.km>=0&&
    ['Next','On the way','Delivered','Cancelled'].includes(t.status),'Invalid delivery trip.');
  for(const o of s.sales)need(typeof o.no==='string'&&get(s,'partners',o.partnerId)&&linkedSite('customers',o.partnerId,o.siteId)&&
    Array.isArray(o.lines)&&(o.lines.length||['Draft','Cancelled'].includes(o.status)&&o.drawings?.length)&&new Set(o.lines.map(l=>JSON.stringify([l.sku,l.options||{},l.multi||{},l.custom||{}]))).size===o.lines.length&&

    o.lines.every(l=>sku(l.sku)&&(component(l.qty,sku(l.sku).unit)||l.qty===0&&l.dropped>0)&&(l.dropped==null||Number.isFinite(l.dropped)&&l.dropped>0)&&Number.isFinite(l.price)&&l.price>=0&&
      Number.isFinite(l.delivered)&&l.delivered>=0&&l.delivered<=l.qty+EPS)&&
    ['Draft','Confirmed','Partially delivered','Delivered','Cancelled'].includes(o.status),'Invalid sales order.');
  // transfers typed by hand: Draft → Ready → Done (Done has its stock event)
  for(const t of s.transfers)need(typeof t.no==='string'&&['Receipt','Delivery','Internal'].includes(t.kind)&&['Draft','Ready','Done','Cancelled'].includes(t.status)&&
    site(t.location)&&(t.kind!=='Internal'||site(t.to)&&t.to!==t.location)&&Array.isArray(t.lines)&&t.lines.length&&t.lines.every(l=>sku(l?.sku)&&positive(l.qty)&&l.qty>0)&&
    (!t.partnerId||get(s,'partners',t.partnerId))&&(t.status!=='Done'||get(s,'events',t.eventId)),'Invalid transfer '+(t.no||'')+'.');
  // warehouses: sub-locations, store steps, putaway, removal, expiry, flow links, per-store rules
  const ourLoc=id=>{const l=get(s,'locations',id);return !!l&&!l.partnerId;};
  const topOf=l=>{let x=l,n=0;while(x?.parentId&&n++<20)x=get(s,'locations',x.parentId);return x&&!x.parentId?x:null;};
  for(const l of s.locations)need((l.parentId==null||!l.partnerId&&ourLoc(l.parentId)&&l.parentId!==l.id&&!!topOf(l))&&
    (l.role==null||['input','qc','output','preprod','postprod'].includes(l.role)&&!!l.parentId)&&
    [['inSteps',3],['outSteps',2],['mfgSteps',3]].every(([k,m])=>l[k]==null||!l.parentId&&!l.partnerId&&Number.isSafeInteger(l[k])&&l[k]>=1&&l[k]<=m),'Invalid location '+(l.name||'')+'.');
  for(const r of [...s.materials,...s.parts,...s.products])need((r.putaway==null||ourLoc(r.putaway)&&!!get(s,'locations',r.putaway).parentId)&&(r.removal==null||['lifo','fefo'].includes(r.removal)),
    'Invalid putaway or removal strategy on '+r.code+'.');
  for(const e of s.events)need(e.lines.every(l=>l.exp==null||typeof l.exp==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(l.exp)),'A stock line has an invalid expiry date.');
  for(const e of s.events)need(AMBS_COSTS.sound(e),'A stock movement has an invalid cost.');
  for(const t of s.transfers)need((t.salesId==null||!!get(s,'sales',t.salesId))&&(t.orderId==null||!!get(s,'orders',t.orderId))&&(t.then==null||ourLoc(t.then)),'Invalid transfer link on '+t.no+'.');
  for(const o of s.orders)need((o.consumeAt==null||ourLoc(o.consumeAt))&&(o.receiveAt==null||ourLoc(o.receiveAt)),'Invalid production step location on '+o.no+'.');
  for(const r of [...s.materials,...s.parts,...s.variants])need((r.reorderLocation==null||ourLoc(r.reorderLocation))&&(r.reorderFrom==null||ourLoc(r.reorderFrom))&&
    (r.reorderRoute!=='resupply'||r.reorderFrom!=null)&&(r.reorderRoute!=='make'||!get(s,'materials',r.id)),'Invalid store on the reordering rule of '+r.code+'.');
  // customer invoices on a sales order: lines from the order, no more invoiced than ordered, payments only on confirmed ones
  const invNos=new Set();
  for(const o of s.sales){
    if(o.invoices==null)continue;
    need(Array.isArray(o.invoices),'Invalid customer invoice.');
    const billed=new Map();
    for(const i of o.invoices){
      const pays=i?.payments??[];
      need(i&&typeof i.id==='string'&&['Draft','Posted','Cancelled'].includes(i.status)&&typeof i.date==='string'&&Number.isFinite(i.vat)&&i.vat>=0&&i.vat<=100&&
        (i.status==='Draft'?!i.no:typeof i.no==='string'&&/^INV\/\d{4}\/\d{5,}$/.test(i.no)&&!invNos.has(i.no))&&
        Array.isArray(i.lines)&&i.lines.every(l=>(l?.ln==null?o.lines.some(x=>x.sku===l?.sku):Number.isInteger(l.ln)&&o.lines[l.ln]?.sku===l.sku)&&Number.isFinite(l.qty)&&l.qty>0&&Number.isFinite(l.price)&&l.price>=0)&&
        AMBS_BOOKS.paysSound(i),'Invalid customer invoice.');
      if(i.no)invNos.add(i.no);
      const total=AMBS_BOOKS.amounts(i).total;need(AMBS_BOOKS.sound(i),'The saved amounts of an invoice are not right.');
      need(pays.reduce((n,p)=>n+p.amount,0)<=total+0.02,'An invoice is paid more than its total.');
      if(i.status!=='Cancelled')for(const l of i.lines){const ix=l.ln??o.lines.findIndex(x=>x.sku===l.sku);billed.set(ix,(billed.get(ix)||0)+l.qty);}
    }
    for(const [k,q] of billed)need(q<=o.lines[k].qty+EPS*10,'An invoice bills more than the order quantity.');
  }
  need((s.certs||[]).every(c=>c&&typeof c.sku==='string'&&typeof c.lot==='string'&&typeof c.certNo==='string'&&c.certNo&&c.certNo.length<=80&&
    ['Pass','Fail'].includes(c.result)&&typeof c.date==='string'&&['standard','issuer','notes','expiry'].every(k=>c[k]==null||typeof c[k]==='string'&&c[k].length<=500)),'Invalid lot certificate.');
  need((s.employees||[]).every(e=>e&&typeof e.id==='string'&&typeof e.name==='string'&&e.name&&e.name.length<=120&&
    ['department','job','phone','email','joined'].every(k=>e[k]==null||typeof e[k]==='string'&&e[k].length<=200)),'Invalid employee.');
  need((s.sendLog||[]).length<=5000&&(s.sendLog||[]).every(x=>x&&typeof x.id==='string'&&['whatsapp','email'].includes(x.channel)&&typeof x.ref==='string'&&typeof x.to==='string'&&x.to.length<=120),'Invalid send log.');
  for(const r of s.partners)need(r.short==null||typeof r.short==='string'&&r.short.length<=30,'Invalid short name on '+r.name+'.');
  for(const r of s.partners)need(r.placeId==null||typeof r.placeId==='string'&&/^[\w-]{10,400}$/.test(r.placeId),'Invalid Google Maps link on '+r.name+'.');
  for(const o of s.sales)need(o.plan==null||Array.isArray(o.plan)&&o.plan.every(d=>d&&typeof d.id==='string'&&typeof d.date==='string'&&(d.note==null||typeof d.note==='string'&&d.note.length<=120)&&
    Array.isArray(d.lines)&&d.lines.every(l=>Number.isInteger(l?.ln)&&!!o.lines[l.ln]&&Number.isFinite(l.qty)&&l.qty>0)),'Invalid delivery plan on '+o.no+'.');
  for(const o of s.sales){
    need(o.returns==null||Array.isArray(o.returns)&&o.returns.every(r=>r&&typeof r.id==='string'&&typeof r.no==='string'&&typeof r.date==='string'&&Array.isArray(r.lines)&&
      r.lines.every(l=>Number.isInteger(l?.ln)&&(l.part?!!o.lines[l.ln]&&typeof l.sku==='string'&&!!l.sku:o.lines[l.ln]?.sku===l.sku)&&Number.isFinite(l.qty)&&l.qty>0&&['Good','Repair','Damaged'].includes(l.condition))),'Invalid customer return on '+o.no+'.');
    need(o.credits==null||Array.isArray(o.credits)&&o.credits.every(c=>c&&typeof c.id==='string'&&/^RINV\/\d{4}\/\d{5,}$/.test(c.no)&&Number.isFinite(c.vat)&&c.vat>=0&&c.vat<=100&&
      Array.isArray(c.lines)&&c.lines.every(l=>Number.isInteger(l?.ln)&&!!o.lines[l.ln]&&Number.isFinite(l.qty)&&l.qty>0&&Number.isFinite(l.price)&&l.price>=0)&&AMBS_BOOKS.sound(c)),'Invalid credit note on '+o.no+'.');
    o.lines.forEach((l,ln)=>{const back=(o.returns||[]).reduce((n,r)=>n+r.lines.filter(x=>x.ln===ln&&!x.part).reduce((a,x)=>a+x.qty,0),0);
      need(back<=l.delivered+EPS*10,'A return is more than was delivered on '+o.no+'.');});
  }
  need((s.planSnaps||[]).length<=50&&(s.planSnaps||[]).every(x=>x&&typeof x.id==='string'&&x.grid&&Array.isArray(x.grid.rows)),'Invalid planning snapshot.');
  need((s.pplans||[]).every(p=>typeof p.no==='string'&&!!get(s,'partners',p.partnerId)&&['Draft','Confirmed','Ordered'].includes(p.status)&&Number.isSafeInteger(p.months)&&p.months>=1&&p.months<=24&&
    Array.isArray(p.cols)&&p.cols.every(c=>c&&typeof c.key==='string'&&typeof c.name==='string'&&c.name.length<=80)&&Array.isArray(p.rows)&&
    p.rows.every(r=>r&&typeof r.sku==='string'&&r.exp&&typeof r.exp==='object'&&Object.values(r.exp).every(q=>Number.isFinite(q)&&q>=0)&&[r.perMonth,r.min,r.ordered??0].every(q=>Number.isFinite(q)&&q>=0))),'Invalid supplier plan.');
  {const base=new Set(ACC_BASE.map(a=>a[0])), codes=new Set([...base,...(s.accounts||[]).map(a=>a.code)]);
    need((s.accounts||[]).every(a=>/^\d{4}$/.test(a.code)&&!base.has(a.code)&&typeof a.name==='string'&&a.name.trim()&&a.name.length<=80&&ACC_TYPES.includes(a.type))&&
      codes.size===base.size+(s.accounts||[]).length,'Invalid account.');
  need((s.waCards||[]).length<=100&&(s.waCards||[]).every(c=>typeof c.text==='string'&&c.text.length<=1000&&(c.title==null||typeof c.title==='string'&&c.title.length<=80)&&
    (!c.image||validImage(c.image))&&(c.onPic==null||typeof c.onPic==='boolean')&&(c.posts==null||Number.isSafeInteger(c.posts)&&c.posts>=0)),'Invalid WhatsApp status card.');
  need((s.waAsks||[]).length<=500&&(s.waAsks||[]).every(a=>['sale','job'].includes(a.kind)&&typeof a.docId==='string'&&Number.isFinite(a.price)&&a.price>=0&&
    (a.note==null||typeof a.note==='string'&&a.note.length<=300)&&Array.isArray(a.sent)&&a.sent.length<=300&&a.sent.every(x=>x&&typeof x.driverId==='string'&&typeof x.at==='string')),'Invalid driver trip request.');
    need((s.journals||[]).every(j=>typeof j.no==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(j.date)&&typeof j.memo==='string'&&j.memo.length<=200&&Array.isArray(j.lines)&&j.lines.length>=2&&j.lines.length<=80&&
      j.lines.every(l=>l&&codes.has(l.account)&&Number.isFinite(l.debit)&&Number.isFinite(l.credit)&&l.debit>=0&&l.credit>=0&&(l.debit>0)!==(l.credit>0))&&
      Math.abs(j.lines.reduce((n,l)=>n+l.debit-l.credit,0))<0.005)&&AMBS_BOOKS.reversalsSound('journals',s.journals),'Invalid journal entry.');}
  for(const o of s.sales)need((o.salesperson==null||typeof o.salesperson==='string'&&o.salesperson.length<=80)&&(o.expMonth==null||/^\d{4}-\d{2}$/.test(o.expMonth)),'Invalid salesperson or expected month on '+o.no+'.');
  const filesOk=(list,max)=>list==null||Array.isArray(list)&&list.length<=max&&list.every(d=>d&&typeof d.id==='string'&&typeof d.name==='string'&&d.name.length<=200&&
    (d.note==null||typeof d.note==='string'&&d.note.length<=500)&&(d.sent==null||/^\d{4}-\d{2}-\d{2}$/.test(d.sent))&&
    (typeof d.file==='string'&&/^[0-9a-f]{64}$/.test(d.file)||typeof d.data==='string'&&d.data!==''));
  for(const o of s.sales)need(filesOk(o.drawings,40),'Invalid drawing on '+o.no+'.');
  for(const l of s.locations)need(filesOk(l.drawings,100)&&filesOk(l.proposals,100),'Invalid drawing or proposal on '+l.name+'.');
  for(const l of s.locations)need(l.consultant==null||typeof l.consultant==='string'&&l.consultant.length<=120,'Invalid consultant name on '+l.name+'.');
  // sales rules (privacy.js): lists kept by the server, priorities, postponed / cancelled with a reason, shared projects
  {const str=(v,n)=>v==null||typeof v==='string'&&v.length<=n, lvl=v=>v==null||['High','Med','Low'].includes(v);
  need((s.leads||[]).every(r=>r.expMonth==null||/^\d{4}-\d{2}$/.test(r.expMonth)),'Invalid expected month on a lead.');
  need((s.crmReqs||[]).every(r=>['edit','project','time','off'].includes(r.type)&&['Waiting','Approved','Denied'].includes(r.status)&&typeof r.by==='string'&&str(r.reason,400)),'Invalid sales request.');
  need((s.shifts||[]).every(r=>typeof r.by==='string'&&typeof r.in==='string'&&str(r.out,40)&&str(r.note,400)&&(r.log==null||Array.isArray(r.log)&&r.log.length<=400)),'Invalid check-in.');
  need((s.crmMsgs||[]).every(r=>typeof r.by==='string'&&typeof r.to==='string'&&str(r.text,500)&&(r.ref==null||Array.isArray(r.ref)&&r.ref.length===2&&r.ref.every(x=>typeof x==='string'))&&(r.answer==null||typeof r.answer.at==='string'&&str(r.answer.text,500))),'Invalid message.');
  need([...(s.leads||[]),...(s.sales||[])].every(({pipe:p})=>{const at=['Initial','Ongoing','Request','Quotation','Sent'];return p==null||typeof p==='object'&&!Array.isArray(p)&&(p.st===undefined||at.includes(p.st)||/^c_[a-z0-9]{3,16}$/.test(p.st))&&at.includes(p.from)&&(p.n===undefined||Number.isFinite(p.n))&&JSON.stringify(p).length<400;}),'Invalid place on the pipeline board.');
  need((s.visits||[]).every(r=>typeof r.by==='string'&&str(r.company,120)&&['Planned','There','Done','Postponed','Cancelled'].includes(r.status)&&lvl(r.level)),'Invalid visit.');
  need((s.crmLog||[]).every(r=>typeof r.at==='string'&&str(r.text,400)),'Invalid log.');
  for(const t of ['partners','leads','locations'])need((s[t]||[]).every(r=>lvl(r.priority)&&(r.interests==null||Array.isArray(r.interests)&&r.interests.length<=20&&r.interests.every(x=>typeof x==='string'&&x.length<=60))&&
    (r.hold==null||['Postponed','Cancelled'].includes(r.hold.state)&&typeof r.hold.reason==='string'&&r.hold.reason.length<=400)&&
    (r.sharedWith==null||Array.isArray(r.sharedWith)&&r.sharedWith.length<=20&&r.sharedWith.every(x=>typeof x==='string'))),'Invalid priority, sharing or reason.');
  need((s.partners||[]).every(r=>(r.log==null||Array.isArray(r.log)&&r.log.length<=500&&r.log.every(x=>typeof x.at==='string'&&str(x.text,600)))&&(r.next==null||/^\d{4}-\d{2}-\d{2}$/.test(r.next))&&str(r.nextWhat,120)),'Invalid follow-up on a customer.');
  need((s.crmMail||[]).every(r=>typeof r.by==='string'&&typeof r.subject==='string'&&r.subject.length<=200&&Array.isArray(r.to)&&r.to.length<=3000)&&(s.crmMail||[]).length<=500,'Invalid email campaign.');}
  for(const t of ['partners','sales','leads'])need((s[t]||[]).every(r=>(r.owner==null||typeof r.owner==='string'&&r.owner.length<=200&&r.owner===r.owner.trim().toLowerCase())&&(r.ownedAt==null||typeof r.ownedAt==='string'&&r.ownedAt.length<=40)),'Invalid salesman on a customer, lead or sale.');
  for(const t of ['partners','sales','leads','locations'])need(!(s[t]||[]).some(r=>r&&r.masked),'A private record cannot be saved.');
  need((s.leads||[]).length<=5000&&(s.leads||[]).every(l=>l&&typeof l.id==='string'&&typeof l.no==='string'&&typeof l.company==='string'&&l.company.trim()&&l.company.length<=120&&
    ['Initial','Ongoing','New','Contacted','Interested','Won','Lost'].includes(l.stage)&&(l.value==null||Number.isFinite(l.value)&&l.value>=0)&&(l.next==null||/^\d{4}-\d{2}-\d{2}$/.test(l.next))&&
    (l.log==null||Array.isArray(l.log)&&l.log.length<=500)&&JSON.stringify(l).length<=60000),'Invalid lead.');
  for(const o of s.sales)need((o.stage==null||o.status==='Draft'&&['Request','Quotation','Sent'].includes(o.stage))&&(o.lost==null||o.status==='Cancelled'&&typeof o.lost==='object'&&typeof o.lost.reason==='string')&&
    (o.talks==null||Array.isArray(o.talks)&&o.talks.length<=300&&o.talks.every(t=>t&&typeof t==='object'&&['request','sent','reply','accepted','lost','reopened'].includes(t.kind)&&typeof t.at==='string'&&JSON.stringify(t).length<=20000)),
    'Invalid request or quotation history on '+o.no+'.');
  // vendor bills on a purchase: received quantities only; landed costs
  const billNos=new Set();
  for(const p of s.purchases){
    need(p.landed==null||Array.isArray(p.landed)&&p.landed.every(x=>x&&typeof x.id==='string'&&Number.isFinite(x.amount)&&(x.reverses==null?x.amount>0:x.amount<0)&&typeof x.kind==='string'&&x.kind.length<=60&&
      (['value','qty'].includes(x.split)?x.per==null:['kg','m3'].includes(x.split)&&!!x.per&&typeof x.per==='object'&&Object.values(x.per).some(n=>n>0)&&Object.values(x.per).every(n=>Number.isFinite(n)&&n>=0))&&typeof x.date==='string'&&['vendor','ref'].every(k=>x[k]==null||typeof x[k]==='string'&&x[k].length<=120))&&AMBS_BOOKS.reversalsSound('landed',p.landed),'Invalid landed cost on '+p.no+'.');
    need(p.shipments==null||Array.isArray(p.shipments)&&p.shipments.every(x=>x&&typeof x.id==='string'&&['On the way','Arrived','Cancelled'].includes(x.status)&&
      ['container','bl','booking','vessel','line','voyage','pol','pod'].every(k=>x[k]==null||typeof x[k]==='string'&&x[k].length<=80)&&typeof x.eta==='string'&&(x.etd==null||typeof x.etd==='string')&&(x.moves==null||Array.isArray(x.moves)&&x.moves.length<=50&&x.moves.every(m=>m&&['from','to','why','by'].every(k=>typeof m[k]==='string'&&m[k].length<=200)))&&
      Array.isArray(x.lines)&&x.lines.every(l=>Number.isInteger(l?.ln)&&!!p.lines[l.ln]&&Number.isFinite(l.qty)&&l.qty>0)),'Invalid container on '+p.no+'.');
    need(p.balanceCancelled==null||Array.isArray(p.balanceCancelled),'Invalid cancelled balance on '+p.no+'.');
    need(p.advances==null||Array.isArray(p.advances)&&p.advances.every(x=>x&&typeof x.id==='string'&&['Advance','Refund'].includes(x.type)&&Number.isFinite(x.amount)&&x.amount>0&&
      typeof x.date==='string'&&['method','ref'].every(k=>x[k]==null||typeof x[k]==='string'&&x[k].length<=120))&&AMBS_BOOKS.reversalsSound('advances',p.advances),'Invalid advance payment on '+p.no+'.');
    need(p.lcDoc==null||!!p.lcDoc&&typeof p.lcDoc.no==='string'&&!!p.lcDoc.no.trim()&&p.lcDoc.no.length<=60&&['Open','Closed','Cancelled'].includes(p.lcDoc.status)&&
      Number.isFinite(p.lcDoc.amount)&&p.lcDoc.amount>=0&&['bank','opened','expiry','lastShip','note'].every(k=>p.lcDoc[k]==null||typeof p.lcDoc[k]==='string'&&p.lcDoc[k].length<=300),
      'Invalid letter of credit on '+p.no+'.');
    {const by=m=>(p.bills||[]).filter(b=>b&&b.status!=='Cancelled').reduce((n,b)=>n+(b.payments||[]).filter(x=>x?.method===m).reduce((a,x)=>a+(+x.amount||0),0),0);
     const paid=(p.advances||[]).reduce((n,x)=>n+(x.type==='Refund'?-x.amount:x.amount),0);
     need(paid>=-0.02&&by('Advance')<=paid+0.02,'More advance is used or refunded than was paid on '+p.no+'.');
     need(!p.lcDoc||!p.lcDoc.amount||by('Letter of credit')<=p.lcDoc.amount+0.02,'More is paid by letter of credit than its amount on '+p.no+'.');}
    if(p.bills==null)continue;
    need(Array.isArray(p.bills),'Invalid vendor bill.');
    const billed=new Map();
    for(const b of p.bills){
      const pays=b?.payments??[];
      need(b&&typeof b.id==='string'&&['Draft','Posted','Cancelled'].includes(b.status)&&typeof b.date==='string'&&Number.isFinite(b.vat)&&b.vat>=0&&b.vat<=100&&
        (b.ref==null||typeof b.ref==='string'&&b.ref.length<=60)&&
        (b.status==='Draft'?!b.no:typeof b.no==='string'&&/^BILL\/\d{4}\/\d{5,}$/.test(b.no)&&!billNos.has(b.no))&&
        Array.isArray(b.lines)&&b.lines.every(l=>Number.isInteger(l?.ln)&&p.lines[l.ln]?.sku===l.sku&&Number.isFinite(l.qty)&&l.qty>0&&Number.isFinite(l.price)&&l.price>=0)&&
        AMBS_BOOKS.paysSound(b),'Invalid vendor bill.');
      if(b.no)billNos.add(b.no);
      need(b.rc==null||typeof b.rc==='boolean'&&(!b.rc||b.vat===0)&&(b.rcBase==null||Number.isFinite(b.rcBase)&&b.rcBase>=0),'Invalid reverse charge on vendor bill '+(b.no||'')+'.');
      const total=AMBS_BOOKS.amounts(b).total;need(AMBS_BOOKS.sound(b),'The saved amounts of a vendor bill are not right.');
      need(pays.reduce((n,x)=>n+x.amount,0)<=total+0.02,'A vendor bill is paid more than its total.');
      if(b.status!=='Cancelled')for(const l of b.lines)billed.set(l.ln,(billed.get(l.ln)||0)+l.qty);
    }
    for(const [k,q] of billed)need(q<=(p.lines[k].received||0)+EPS*10,'A vendor bill bills more than was received on '+p.no+'.');
  }
  const sums=new Map(), lotSums=new Map(), delivered=new Map(), received=new Map(), shipped=new Map();
  /* a company that was merged into another one: its old stock events count for the one that stayed */
  const into=new Map((s.partners||[]).filter(r=>r.mergedInto&&r.active===false).map(r=>[r.id,r.mergedInto])), partyNow=e=>{let id=e.partnerId, n=0;while(into.has(id)&&n++<50)id=into.get(id);return id;};
  for(const e of s.events){
    need(typeof e.at==='string'&&typeof e.type==='string'&&Array.isArray(e.lines),'Invalid stock event.');
    if(e.partnerId||e.siteId){
      need(get(s,'partners',e.partnerId),'Stock event has an invalid related company.');
      if(e.siteId){const linked=get(s,'locations',e.siteId);
        need(!!linked&&[e.partnerId,partyNow(e)].includes(linked.partnerId),'Stock event site must belong to its related company.');}
    }
    if(e.orderId){
      const order=get(s,'orders',e.orderId);
      need(order&&(e.id==='production:'+e.orderId||e.id.startsWith('production:'+e.orderId+':')),'Invalid production event link.');
      if(e.partnerId)need(partyNow(e)===order.partnerId&&
        e.siteId===(order.customerSiteId||''),'Production event has an invalid customer or site link.');
    }
    if(e.jobId){
      const job=get(s,'jobs',e.jobId);
      need(job&&integral(e.deliveredQty)&&typeof e.reference==='string','Invalid delivery event.');
      if(e.partnerId)need(partyNow(e)===get(s,'jobs',e.jobId).partnerId&&
        e.siteId===get(s,'jobs',e.jobId).destination,'Delivery event has an invalid customer or site link.');
      if(job.trackAtDestination){
        const totals=new Map();
        need(e.lines.some(line=>line.location===job.destination&&line.delta>0)&&
          e.lines.every(line=>line.location===job.location&&line.delta<0||line.location===job.destination&&line.delta>0),
          'Tracked delivery must transfer stock between source and customer site.');
        e.lines.forEach(line=>totals.set(line.sku,(totals.get(line.sku)||0)+line.delta));
        need([...totals.values()].every(total=>Math.abs(total)<EPS),'Tracked delivery quantities must balance.');
      }
      delivered.set(e.jobId,(delivered.get(e.jobId)||0)+e.deliveredQty);
    }
    if(e.purchaseId)need(get(s,'purchases',e.purchaseId)&&typeof e.reference==='string','Invalid receipt event.');
    if(e.purchaseId&&e.partnerId)need(partyNow(e)===get(s,'purchases',e.purchaseId).partnerId&&
      e.siteId===(get(s,'purchases',e.purchaseId).supplierSiteId||''),
      'Receipt event has an invalid supplier link.');
    if(e.salesId){
      const sale=get(s,'sales',e.salesId);
      need(sale&&typeof e.reference==='string'&&partyNow(e)===sale.partnerId&&
        (e.siteId||'')===(sale.siteId||'')&&e.lines.every(line=>line.delta<0),'Invalid sales delivery event.');
    }
    if(e.salesId&&e.kitSets!=null){   // a set delivered as its parts counts as the set
      need(typeof e.kitSets==='object'&&!Array.isArray(e.kitSets),'Invalid set delivery.');
      for(const [k,n] of Object.entries(e.kitSets)){need(Number.isFinite(n)&&n>=0,'Invalid set delivery.');
        const id=JSON.stringify([e.salesId,k]);shipped.set(id,(shipped.get(id)||0)+n);}
    }
    const sumsEvent=new Map(), lotEvent=new Map();
    for(const l of e.lines){
      need(sku(l.sku)&&site(l.location)&&Number.isFinite(l.delta),'Stock event has an invalid SKU, location or quantity.');
      need(l.lot==null||typeof l.lot==='string'&&l.lot.length<=60,'Stock event has an invalid lot / serial number.');
      const k=JSON.stringify([l.sku,l.location]);
      sumsEvent.set(k,(sumsEvent.get(k)||0)+l.delta);
      if(l.lot){const lk=JSON.stringify([l.sku,l.location,l.lot]);lotEvent.set(lk,(lotEvent.get(lk)||0)+l.delta);}
      if(e.salesId&&!l.kit){
        const id=JSON.stringify([e.salesId,l.sku]);
        shipped.set(id,(shipped.get(id)||0)-l.delta);
      }
      if(e.purchaseId){
        const id=JSON.stringify([e.purchaseId,l.sku]);
        received.set(id,(received.get(id)||0)+l.delta);
      }
    }
    for(const [k,delta] of sumsEvent){
      const n=(sums.get(k)||0)+delta;need(Number.isFinite(n)&&n>=-EPS,'The backup produces an invalid or negative stock balance.');sums.set(k,n);
    }
    for(const [k,delta] of lotEvent){
      const n=(lotSums.get(k)||0)+delta;need(Number.isFinite(n)&&n>=-EPS,'The backup produces a negative lot / serial balance.');lotSums.set(k,n);
    }
  }
  for(const j of s.jobs)need((delivered.get(j.id)||0)===j.delivered,'Delivery totals do not match the ledger.');
  for(const p of s.purchases)for(const l of p.lines.filter(l=>!l.service))need(Math.abs((received.get(JSON.stringify([p.id,l.sku]))||0)-l.received)<EPS*10,'Receipt totals do not match the ledger.');
  for(const o of s.orders){
    // pieces received: old orders post one event when completed; newer ones keep o.received in step with their receipts
    const posted=s.events.filter(e=>e.orderId===o.id||e.id==='production:'+o.id);
    if(o.received==null)need((o.status==='Completed')===(posted.length>0),'Completion does not match the ledger.');
    else{
      const made=posted.reduce((n,e)=>n+e.lines.filter(l=>l.sku===o.sku&&l.delta>0).reduce((m,l)=>m+l.delta,0),0);
      const gone=posted.reduce((n,e)=>n+(e.scrapped||0),0), all=o.received+(o.scrapped||0);
      need(Number.isSafeInteger(o.received)&&o.received>=0&&all<=o.qty&&made===o.received&&gone===(o.scrapped||0)&&
        (o.status==='Completed'?all>0:o.status==='Released'?all<o.qty:all===0),'Production receipts do not match the ledger.');
    }
  }
  for(const o of s.sales)for(const k of new Set(o.lines.map(l=>l.sku)))need(Math.abs((shipped.get(JSON.stringify([o.id,k]))||0)-o.lines.filter(l=>l.sku===k).reduce((n,l)=>n+l.delivered,0))<EPS*10,
    'Sales delivery totals do not match the ledger.');
}
function nativeBackup(d){
  need(d?._app==='AMBS_MRP'&&[1,3].includes(d._version),'Choose a valid AMBS JSON backup.');
  if(d._version===3)validateState(d.state);
  const rows=d._version===3?d.legacy:{...Object.fromEntries(LEGACY.map(n=>[n,d[n]??[]])),
    meta:[{id:'settings',data:d.settings||{}},{id:'counters',data:d.counters||{}}]};
  need(rows&&typeof rows==='object','Legacy archive is missing.');
  for(const n of LEGACY)validRows(rows[n],n);
  for(const d of rows.weighDocs){
    need(/^[\w-]+$/.test(d.id)&&typeof d.name==='string'&&typeof d.no==='string'&&Array.isArray(d.lines)&&
      (d.plates==null||Array.isArray(d.plates))&&(d.costs==null||Array.isArray(d.costs)),'Invalid calculator document.');
  }
  for(const n of ['materials','products'])for(const m of rows[n]){
    need(typeof m.name==='string'&&(!m.code||typeof m.code==='string'),'Invalid legacy '+n+' record.');
  }
  for(const l of rows.bom)need(typeof l.productId==='string'&&typeof l.materialId==='string','Invalid legacy formula reference.');
  for(const m of rows.meta){
    need(m.data&&typeof m.data==='object'&&!Array.isArray(m.data),'Invalid legacy settings.');
    if(m.id==='settings')for(const name of ['company','currentUser','address','phone','email','logo','trn'])
      need(m.data[name]==null||typeof m.data[name]==='string','Invalid legacy profile field.');
  }
  return {data:d.state,rows};
}


export const TABLES=LIVE;
export function validateSnapshot(snapshot) {
  need(snapshot?.state&&snapshot.legacy,'Invalid AMBS workspace.');
  nativeBackup({_app:'AMBS_MRP',_version:3,...snapshot});
  for (const collection of [...Object.values(snapshot.legacy), ...LIVE.map(name=>snapshot.state[name])]) {
    need(collection.every(row=>/^[a-zA-Z0-9_:.~|+-]{1,200}$/.test(row.id)),'Unsupported record identifier.');
  }
  need(!snapshot.state.settings.logo||validImage(snapshot.state.settings.logo),'Upload a valid company logo.');
}
