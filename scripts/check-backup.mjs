/* Checks the one-time step (books.js and costs.js) on a copy of a real backup, before a deploy:
     node scripts/check-backup.mjs "C:\path\AMBS_Backup_2026-12-21.json"
   The file is only read. Everything happens in memory on this computer: no network, no Supabase, nothing is written.
   Every amount is worked out twice, by the website as it was before (from git) and by the new one after the step, and must be the same. */
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openApp} from './lib/erp.mjs';

const BASE='8aa41b27039961c9d34ffe9539941f203e8232b5', file=process.argv[2];
if(!file){console.log('Give the backup file: node scripts/check-backup.mjs "C:\\path\\backup.json"');process.exit(1);}
const backup=JSON.parse(readFileSync(file,'utf8')), state=backup.state, stop=text=>{console.log(text);process.exit(1);};
if(backup._app!=='AMBS_MRP'||!state)stop('This is not an AMBS JSON backup.');
if(!Array.isArray(state.partners))stop('This backup is from before the contacts update (December 2026). Make a new one.');
const BOOKS=globalThis.AMBS_BOOKS, COSTS=globalThis.AMBS_COSTS, repo=fileURLToPath(new URL('..',import.meta.url)), copy=x=>JSON.parse(JSON.stringify(x));
const oldFile=f=>execFileSync('git',['show',BASE+':public/'+f],{cwd:repo,encoding:'utf8',maxBuffer:64*1024*1024,stdio:['ignore','pipe','ignore']});

const next=copy(state), saved=BOOKS.freeze(next), again=BOOKS.freeze(copy(next));
const before=openApp(copy(state),{read:oldFile,freeze:false}), after=openApp(copy(next),{freeze:false});

const wrong=[], count={}, check=(kind,name,app)=>{count[kind]=(count[kind]||0)+1;const [a,b]=[before,after].map(x=>JSON.stringify(app(x)));if(a!==b)wrong.push(kind+' '+name+': '+a.slice(0,300)+' -> '+b.slice(0,300));};
const doc=(x,table,o,list,d)=>x.state[table].find(r=>r.id===o.id)[list].find(r=>r.id===d.id);
for(const [table,list,word] of BOOKS.TABLES)for(const o of state[table]||[])for(const d of o[list]||[])if(BOOKS.confirmed(d))check('confirmed '+word,d.no||'',x=>{const c=doc(x,table,o,list,d);
  return ['invSub','invVat','invTotal','invPaid','invDue','invState'].map(f=>x.calc(f,c)).concat(table==='purchases'?[x.calc('rcVat',x.state,x.state.purchases.find(p=>p.id===o.id),c)]:[]);});
for(const o of state.sales||[])if(o.status!=='Draft')check('confirmed sales order',o.no,x=>{const c=x.row('sales',o.id), n=x.calc('salesTotal',c), v=x.calc('salesVat',c);return [n,v,n+v].map(k=>k.toFixed(2));});
for(const o of state.purchases||[])if(o.status!=='Draft')check('confirmed purchase',o.no,x=>{const c=x.row('purchases',o.id);return [x.calc('purSub',c),x.calc('purVat',x.state,c),x.calc('purTotal',x.state,c)];});
check('VAT return','',x=>x.calc('vatRows',x.state,'0000-01-01','9999-12-31'));
check('ledger','',x=>x.calc('ledgerEntries',x.state));check('stock value report','',x=>x.calc('stockValueRows',x.state).map(r=>[r.sku,r.location,r.qty,(r.cost??-1).toFixed(4),(r.value??-1).toFixed(2)]));
check('trial balance','',x=>x.calc('accTotals',x.state,'','9999-12-31').map(a=>[a.code,a.close]));
for(const c of state.partners)for(const [on,type] of [['isCustomer','customers'],['isSupplier','vendors']])if(c[on])check('statement of '+type,'',x=>x.calc('statementRows',x.state,type,c.id));
/* and nothing else in the data was touched */
const noCosts=s=>{s.events=(s.events||[]).filter(e=>!COSTS.isValue(e));for(const e of s.events){for(const k of ['est','workCost','workMins','subCost'])delete e[k];for(const l of e.lines){delete l.cost;delete l.addCost;}}};
const strip=copy(next);BOOKS.each(strip,d=>{delete d.sums;});delete strip.settings.amountsSaved;delete strip.settings.costsSaved;noCosts(strip);for(const o of [...strip.sales||[],...strip.purchases||[]])delete o.oldRound;
const plain=copy(state);BOOKS.each(plain,d=>{delete d.sums;});if(plain.settings){delete plain.settings.amountsSaved;delete plain.settings.costsSaved;}noCosts(plain);for(const o of [...plain.sales||[],...plain.purchases||[]])delete o.oldRound;
if(JSON.stringify(strip)!==JSON.stringify(plain))wrong.push('The step changed something else than the saved amounts and costs.');
if(again)wrong.push('The step would run twice.');

for(const [k,n] of Object.entries(count))console.log(String(n).padStart(6)+'  '+k);
console.log('\n'+saved+' things to save by the one-time step.');
console.log(BOOKS.differences(next).length+' confirmed documents on the accountant’s list (VAT 1 fil different). Their amounts stay.');
const drafts=(state.sales||[]).flatMap(o=>(o.credits||[]).filter(c=>c.status==='Draft'&&after.calc('creditWrong',o,c)).map(c=>c.no));if(drafts.length)console.log('Draft credit notes with a wrong price: '+drafts.join(', '));
/* for the accountant: older movements get today's cost. What the average would be when it is worked out again from the purchase prices */
const a=COSTS.pools(next), b=COSTS.pools(COSTS.rebuild(next)), name=id=>{for(const t of ['materials','parts','products','variants']){const r=(next[t]||[]).find(x=>x.id===id);if(r)return (r.code||'')+' '+(r.name||'');}return id;}, f=n=>n.toFixed(2).padStart(13);
const rows=[...a].filter(([,p])=>p.q>1e-9).map(([sku,p])=>({sku,q:p.q,v:p.v,w:b.get(sku)?.v||0,none:!p.known})).sort((x,y)=>Math.abs(y.w-y.v)-Math.abs(x.w-x.v)), sum=k=>rows.reduce((n,r)=>n+r[k],0);
console.log('\nStock value in AED: with today\'s cost (what will be saved), and rebuilt from the purchase prices (only for information)\n'+'     Quantity  Today\'s cost      Rebuilt   Difference  Item');
for(const r of rows.slice(0,40))console.log(f(r.q)+f(r.v)+f(r.w)+f(r.w-r.v)+'  '+name(r.sku).slice(0,60)+(r.none?'  (no cost)':''));
if(rows.length>40)console.log('… and '+(rows.length-40)+' more items');console.log(' '.repeat(13)+f(sum('v'))+f(sum('w'))+f(sum('w')-sum('v'))+'  Total');
const size=x=>Buffer.byteLength(JSON.stringify(x))/1048576;console.log('\nSize of the workspace without pictures: '+size(state).toFixed(2)+' MB now, '+size(next).toFixed(2)+' MB after the step.');
console.log(wrong.length?'\nDIFFERENT: '+wrong.length+'\n'+wrong.slice(0,30).join('\n')+'\nDo not deploy.':'\nAll the same before and after. Nothing changes.');
process.exitCode=wrong.length?1:0;
