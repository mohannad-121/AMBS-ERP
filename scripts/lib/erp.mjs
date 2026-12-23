/* Runs the real app (every script of index.html, in its order) in Node with an empty page, for the money and stock tests.
   Nothing is copied from the app: forms are opened by the app's own functions, filled here and saved by the app's own code.
   Nothing leaves this computer: there is no network and no Supabase, only the demo data of the test.
   Every save is checked by the server's own rules (AMBS_BOOKS.guard and validateSnapshot), exactly like a real save. */
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {validateSnapshot} from '../../supabase/functions/ambs-erp/validation.js'; // loads books.js too

const root=new URL('../../public/',import.meta.url);
export const TODAY='2026-12-21', LEGACY=['meta','materials','products','bom','plans','purchaseRequests','receipts','movements','stockChecks','weighDocs'];

/* a page element that accepts everything and does nothing */
const blank=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:k==='length'?0:k==='then'?undefined:blank(),
  set:()=>true,apply:()=>blank(),construct:()=>blank(),has:()=>true});

/* the fields of a form, read from the HTML the app made for it */
function readForm(html,values){
  const fields=new Map(), attr=(tag,name)=>{const m=tag.match(new RegExp('\\s'+name+'="([^"]*)"'));return m?m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&'):null;};
  for(const [,tag] of html.matchAll(/<input\b([^>]*)>/g)){
    const name=attr(tag,'name');if(!name)continue;
    const type=attr(tag,'type'), on=/\schecked\b/.test(tag), value=attr(tag,'value')??'';
    if(type==='radio'){if(!fields.has(name))fields.set(name,{name,type,value:'',choices:[]});const f=fields.get(name);f.choices.push(value);if(on)f.value=value;}
    else fields.set(name,{name,type,value,checked:on});
  }
  for(const [,tag,inner] of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)){
    const options=[...inner.matchAll(/<option\b([^>]*)>/g)].map(m=>m[1]), pick=options.find(o=>/\sselected\b/.test(o))??options[0];
    fields.set(attr(tag,'name'),{name:attr(tag,'name'),value:pick?attr(pick,'value')??'':''});
  }
  for(const [,tag,inner] of html.matchAll(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/g))if(attr(tag,'name'))fields.set(attr(tag,'name'),{name:attr(tag,'name'),value:inner});
  for(const [name,value] of Object.entries(values)){
    assert(fields.has(name),'The form has no field "'+name+'". It has: '+[...fields.keys()].join(', '));
    const f=fields.get(name);if(typeof value==='boolean')f.checked=value;else f.value=String(value);
  }
  return {elements:Object.assign({namedItem:n=>fields.get(n)??null},Object.fromEntries(fields)),
    querySelector(css){const m=css.match(/^\[name="?([\w-]+)"?\](:checked)?$/);assert(m,'Unknown selector in a form: '+css);return fields.get(m[1])??null;},
    querySelectorAll:()=>[]};
}

/* read: where the website files come from (scripts/check-backup.mjs also opens the older website) */
export function openApp(data,{read=file=>readFileSync(new URL(file,root),'utf8'),freeze=true}={}){
  const store={getItem:()=>null,setItem(){},removeItem(){}}, RealDate=Date, fixed=new Date(TODAY+'T08:00:00Z').getTime();
  class FixedDate extends RealDate{constructor(...a){super(...(a.length?a:[fixed]));}static now(){return fixed;}}
  const page={console,Date:FixedDate,setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},addEventListener(){},removeEventListener(){},dispatchEvent(){},scrollTo(){},
    matchMedia:()=>({matches:false,addEventListener(){}}),location:{hostname:'localhost',search:'',hash:'',pathname:'/',href:'http://localhost/',origin:'http://localhost'},navigator:{userAgent:''},
    localStorage:store,sessionStorage:store,document:blank(),history:blank(),indexedDB:blank(),innerWidth:1200,innerHeight:800,
    URL,URLSearchParams,Intl,TextEncoder,TextDecoder,structuredClone,atob,btoa,Event,Blob,crypto:webcrypto,
    MutationObserver:class{observe(){}},ResizeObserver:class{observe(){}},IntersectionObserver:class{observe(){}},
    HTMLElement:class{},Element:class{},Node:class{},FileReader:class{},Image:class{},
    fetch:()=>{throw Error('The tests must not use the network.');}};
  page.window=page.self=page.globalThis=page;
  vm.createContext(page);
  for(const [,file] of read('index.html').matchAll(/<script[^>]*src="\/([^"?]+)/g))
    vm.runInContext(read(file),page,{filename:file});
  const run=code=>vm.runInContext(code,page);

  const messages=[];let form=null,boss=false,money=false;
  page.__={
    /* same steps as the real commit(): change a copy, check it on the server, keep it only when it is accepted */
    async commit(change){
      const next=structuredClone(run('state'));change(next);
      globalThis.AMBS_TRAIL.record(structuredClone(run('state')),next,run('meKey()')||'tester',new Date().toISOString());   // the server writes the record history
      globalThis.AMBS_BOOKS.guard(structuredClone(run('state')),next,{boss,money:boss||money});
      globalThis.AMBS_RULES.stamp(run('state'),next,new Date().toISOString());
      globalThis.AMBS_WATCH.record(run('state'),next,new Date().toISOString(),run('todayISO()'));   // the alert log of the server
      globalThis.AMBS_RULES.check(structuredClone(run('state')),next,run('meKey()')||'tester',{manager:run('canApprove()'),boss});   // the control rules of the server
      validateSnapshot({state:structuredClone(next),legacy:Object.fromEntries(LEGACY.map(k=>[k,[]]))});
      page.__next=next;run('reflect(__next)');
    },
    formModal(title,body,save){form={title,body,save};return blank();},
    toast(text){messages.push(String(text));}
  };
  run('commit=__.commit;formModal=__.formModal;toast=__.toast;invoiceView=()=>{};'); // the invoice screen is not drawn
  page.__next=Object.assign(run('emptyStateData()'),structuredClone(data));
  run('ensureTables(__next)');if(freeze)globalThis.AMBS_BOOKS.freeze(page.__next); // the one-time step for documents that were confirmed before
  validateSnapshot({state:structuredClone(page.__next),legacy:Object.fromEntries(LEGACY.map(k=>[k,[]]))});
  run('reflect(__next)');
  const plain=x=>x===undefined?x:JSON.parse(JSON.stringify(x)); // values from the app compare as ordinary values
  const call=(name,...args)=>{page.__args=args;return run(name+'(...__args)');};
  return {
    messages,run:code=>plain(run(code)),
    get state(){return run('state');},
    /* one of the app's calculations on the current records */
    calc:(name,...args)=>plain(call(name,...args)),
    calcAsync:async(name,...args)=>plain(await call(name,...args)),
    /* an app action without a form, e.g. invoicePost */
    act:async(name,...args)=>{await call(name,...args);await new Promise(r=>setImmediate(r));},
    /* open a form with an app function, fill it and press its button */
    async fill(name,args,values={}){
      form=null;messages.length=0;await call(name,...args);
      assert(form,name+' opened no form'+(messages.length?': '+messages.join(' '):''));
      const opened=form;return await opened.save(readForm(opened.body,values));
    },
    change:fn=>page.__.commit(fn),
    asBoss(on=true){boss=on;run('CLOUD.role='+(on?"'admin'":'null'));}, // save as an administrator (default: ordinary staff)
    asAccounts(){money=true;run("state.settings.roles={tester:'Accounts'}");}, // save with the Accounts role
    row:(table,id)=>run('state')[table].find(r=>r.id===id)
  };
}

/* ---- small test runner: a name and a check; known bugs are shown, never hidden ---- */
let passed=0,failed=0;const known=[];
export async function test(name,check){
  try{await check();passed++;console.log('  ok    '+name);}
  catch(e){failed++;console.log('  FAIL  '+name+'\n        '+String(e.stack||e).split('\n').slice(0,14).join('\n        '));}
}
/* right behaviour that the app does not have yet. The day it is fixed this fails, so the mark is taken off. */
export async function knownBug(name,check){
  try{await check();}catch(e){
    if(e.code!=='ERR_ASSERTION'){failed++;console.log('  FAIL  '+name+' (the test itself broke)\n        '+(e.stack||e));return;}
    known.push(name);console.log('  KNOWN BUG  '+name+'\n        now '+JSON.stringify(e.actual)+', should be '+JSON.stringify(e.expected));return;}
  failed++;console.log('  FAIL  '+name+' works now: change knownBug to test.');
}
export function finish(){
  console.log(passed+' passed, '+failed+' failed, '+known.length+' known bugs');if(failed)process.exitCode=1;
}

/* ---- demo data: one customer, one vendor, one store with stock, bought parts and a kit ---- */
export const demo=()=>({
  settings:{company:'AMBS Test',currentUser:'Tester',amountsSaved:'2026-12-20T08:00:00.000Z',costsSaved:'2026-09-30T08:00:00.000Z'}, // the one-time step was done
  partners:[{id:'cust',name:'Demo Customer',isCompany:true,isCustomer:true,customerCode:'C-1',active:true},
    {id:'vend',name:'Demo Vendor',isCompany:true,isSupplier:true,supplierCode:'V-1',active:true},
    {id:'abroad',name:'Demo Import Vendor',isCompany:true,isSupplier:true,supplierCode:'V-2',import:true,active:true}],
  locations:[{id:'store',name:'Main Store',stock:true,active:true},{id:'site-store',name:'Second Store',stock:true,active:true}],
  parts:[['post','P-1','Post',40],['clamp','P-2','Clamp',5],['net','P-3','Net',100],['spare','P-4','Long clamp',8],['nocost','P-5','No cost yet',null]]
    .map(([id,code,name,cost])=>({id,code,name,unit:'PCS',source:'Purchased',active:true,...(cost==null?{}:{cost})})),
  products:[{id:'kit',code:'K-1',name:'Safety set',unit:'SET',active:true}],
  recipes:[{id:'kit',kind:'product',approved:true,lines:[{partId:'post',count:2},{partId:'clamp',count:4}]}],
  events:[{id:'open',type:'Opening stock',at:'2026-10-01T08:00:00.000Z',by:'Tester',note:'',
    lines:[['post',100],['clamp',200],['net',50],['spare',20]].map(([sku,delta])=>({sku,location:'store',delta}))}]
});
export const order=(lines,more={})=>({id:'so',no:'S00001',date:'2026-12-01',partnerId:'cust',siteId:'',status:'Confirmed',reference:'PO-1',terms:'',at:'2026-12-01T08:00:00.000Z',
  lines:lines.map(l=>({delivered:0,...l})),...more});
export const purchase=(lines,more={})=>({id:'po',no:'P00001',date:'2026-12-01',partnerId:'vend',supplierSiteId:'',location:'store',status:'Ordered',at:'2026-12-01T08:00:00.000Z',
  lines:lines.map(l=>({received:0,...l})),...more});
