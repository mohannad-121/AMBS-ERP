import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const app=readFileSync(new URL('../public/assets/app.js',import.meta.url),'utf8');
const find=readFileSync(new URL('../public/assets/find.js',import.meta.url),'utf8');
const key=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
let role='owner', opened='';
const context=vm.createContext({
  CF_MISS:[],SALES_LOOK:['inventory'],searchKey:key,nearWord:()=>false,
  OSearch:{tokens:s=>key(s).split(' ').filter(Boolean)},
  isOwner:()=>role==='owner',isSalesman:()=>role==='sales',isOps:()=>role==='ops',
  isAdmin:()=>['owner','admin'].includes(role),crmBoss:()=>false,canExport:()=>role==='owner',
  opsGroups:()=>[['Overview',[['dashboard','dashboard'],['sos','invoice']]],['Lists',[['contacts','users']],true],['Inventory',[['inventory','layers']]]],
  appArt:r=>r,navBadge:()=>'',SideNav:{art:{},count:()=>''},
  TITLES:new Proxy({quotations:'Quotation List',sales:'Quotations & Orders',home:'Home',settings:'Settings'},{get:(o,k)=>o[k]||k}),
  App:{route:'home',go:r=>{opened=r;}},esc:String,markWords:s=>s,
  APP_ART:{search:''},document:{createElement:()=>({hidden:false,innerHTML:'',addEventListener(){}})}
});
const groups=app.slice(app.indexOf('const GROUPS='),app.indexOf('/* on a phone, the menus'));
const nav=app.match(/^const navGroups=.*$/m)[0];
const home=app.slice(app.indexOf('function homeGroups(){'),app.indexOf('/* ---- WhatsApp'));
vm.runInContext(app.match(/^const SALES_GROUPS=.*$/m)[0]+'\n'+groups+'\n'+nav+'\n'+home+'\n'+find+'\nglobalThis.api={Find,homeGroups,navGroups};',context);
const {Find,homeGroups,navGroups}=context.api;

for(role of ['owner','admin','sales','ops']){
  const apps=homeGroups(),pin=['owner','admin'].includes(role);
  const expected=navGroups().flatMap(([group,all,flat])=>{
    const rows=all.filter(([r])=>r!=='home'&&(!pin||r!=='settings'));
    return !rows.length?[]:flat?rows.map(([r])=>context.TITLES[r]):[group];
  });
  if(pin)expected.push('Settings');
  assert.deepEqual(Array.from(apps,x=>x.title),Array.from(expected),role+' launcher mirrors sidebar');
  assert.equal(new Set(apps.map(x=>x.title)).size,apps.length,role+' has no duplicate tiles');
  for(const tile of apps)assert(navGroups().some(([,rows])=>rows.some(([r])=>r===tile.route)),'tile is an allowed destination');
  const menu=Find.menu();
  const results=Find.groups('quotations',{menu,records:[],pagesOnly:true}).flatMap(g=>g.rows);
  if(role==='owner'||role==='sales')assert.equal(results[0].title,'Quotation List');
  if(role==='ops')assert(!results.some(x=>/Quotation/.test(x.title)));
}

role='owner';
const element=()=>({value:'',placeholder:'Search apps and menus',hidden:true,innerHTML:'',listeners:{},
  addEventListener(k,fn){this.listeners[k]=fn;},setAttribute(){},removeAttribute(){},
  before(){},querySelectorAll:()=>[],focus(){},blur(){}});
const input=element(),drop=element(),clear=element();
Find.records=()=>{throw new Error('External search must not read records');};
Find.wire({input,drop,clear,id:'test'});
input.value='quotations';input.listeners.input();
assert.equal(drop.hidden,false);
assert(!drop.innerHTML.includes('is-word'),'no extra Enter to create a search chip');
input.listeners.keydown({key:'Enter',preventDefault(){}});
assert.equal(opened,'quotations','one Enter opens the page');
assert.equal(input.value,'');
assert.equal(drop.hidden,true);
input.value='/quot';input.listeners.input();
assert(drop.innerHTML.includes('Quotation List'),'Odoo-style slash query finds menus');
clear.listeners.click();
assert.equal(input.value,'');
assert.equal(drop.hidden,true);
console.log('Navigation checks passed: role-specific tiles, page-only results, Enter, slash query, clear.');
