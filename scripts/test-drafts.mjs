import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=name=>readFileSync(new URL('../public/assets/'+name+'.js',import.meta.url),'utf8');
const app=source('app'), quote=source('quote');
const storage=()=>{
  const data=new Map();
  return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
};
const localStorage=storage(), sessionStorage=storage();
let seq=0;
function load(){
  const ctx={localStorage,sessionStorage,key:()=>String(++seq),meKey:()=>'owner',isOps:()=>false,
    state:{},now:()=>new Date().toISOString(),get:(_,type,id)=>id&&{name:id},item:(_,sku)=>({name:sku}),
    addEventListener(){},scrollTo(){},document:{querySelectorAll:()=>[]},Event,clearTimeout,setTimeout(){},
    ic:()=>'',esc:String,escapeArg:JSON.stringify,confirmModal:opts=>opts.onConfirm(),oneList:()=>true,
    App:{route:'products',render(){},go(route){this.route=route;this.record=null;},
      show(route,fn,...args){this.route=route;this.record={fn,args};}}};
  ctx.window=ctx;
  vm.runInNewContext(quote.slice(0,quote.indexOf('function salesView('))+
    app.slice(app.indexOf('const DRAFT_EDITORS='),app.indexOf('for(const fn of DRAFT_EDITORS)'))+
    ';globalThis.api={Drafts,Quo,salesNew}',ctx);
  const {Drafts,Quo,salesNew}=ctx.api;
  ctx.masterEdit=type=>{
    const input={name:'name',type:'text',value:'',closest:()=>null,dispatchEvent(){}};
    const form={isConnected:true,classList:{contains:()=>true},elements:[input],querySelectorAll:()=>[],
      querySelector:k=>k==='.o-bc-cur'?{textContent:'Add '+type}:null,addEventListener(){}};
    Drafts.attach(form,'masterEdit',[type]);
    return input;
  };
  Quo.form=()=>true;
  Quo.read=()=>Quo.d;
  return {Drafts,Quo,salesNew,App:ctx.App,edit:ctx.masterEdit};
}
const first=load(), ids=[];
for(const type of ['products','parts','customers']){
  first.App.route=type;
  for(const label of ['Alpha','Beta']){
    const field=first.edit(type);
    assert.equal(field.value,'');
    field.value=label;
    ids.push(first.Drafts.current.id);
    first.Drafts.leave();
  }
  assert.match(first.Drafts.bar(type),/Unsaved drafts \(2\)/);
}
const quotes=[];
for(const name of ['Amber','Blue','Amber']){
  first.salesNew();
  const key=first.Quo.newKey(first.App.record.args[0]);
  quotes.push(key);
  Object.assign(first.Quo,{key,dirty:true,d:{customer:name,lines:[{sku:'Pipe',picHeight:123}]}});
  first.Quo.pause();
}
assert.equal(new Set(quotes).size,3);
const {Drafts,Quo,App}=load();
assert.match(Drafts.bar('home'),/Unsaved drafts \(9\)/);
assert.match(Drafts.bar('sales'),/Amber/);
assert.match(Drafts.bar('quotations'),/Blue/);
assert.match(Drafts.bar('contacts'),/Alpha/);
for(const [i,id] of ids.entries()){
  Drafts.open(id);
  assert.equal(Drafts.current.id,id);
  assert.equal(Drafts.current.form.elements[0].value,i%2?'Beta':'Alpha');
  Drafts.leave();
}
Drafts.forget(ids[0]);
Drafts.open(ids[1]);
Drafts.finish(Drafts.current.form);
assert.equal(Drafts.live().length,4);
Drafts.forget('quote:'+quotes[0]);
Drafts.open('quote:'+quotes[1]);
assert.equal(App.record.args[0].draftKey,quotes[1]);
assert.equal(Quo.all().get(quotes[1]).d.lines[0].picHeight,123);
assert.equal(load().Drafts.entries().length,6);
assert.equal(first.Quo.all().has(quotes[0]),false);
first.Quo.drop(quotes[1]);
assert.equal(Quo.all().size,1);
console.log('Passed independent drafts, reload, continue, save, discard and shared lists.');
