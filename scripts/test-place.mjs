/* Pictures on the live paper of a quotation (place.js): move, resize, "+" another stamp or signature, ×, and the last size for the next one. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const data=new Map(), touched=[];
const field=(v='')=>({value:v,dataset:{},closest:()=>({querySelector:()=>out}),}), out={textContent:''};
const row=()=>{const at=field(), slider=field('120');slider.dataset.autoHeight='1';return {at,slider,querySelector:q=>q==='[data-qat]'?at:q==='[data-auto-height]'?slider:null};};
const rows=[row(),row()];
const ctx={clearTimeout,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))},validImage:v=>typeof v==='string'&&v.length>0,toast(){},need(ok,m){if(!ok)throw Error(m);},
  Quo:{d:{lines:[]},form:()=>({}),rows:()=>rows,touch(){touched.push(1);},paper(){}},SET:{doc:{stamp:'s',sign:'g'}},DocLook:{}};
vm.runInNewContext(readFileSync(new URL('../public/assets/place.js',import.meta.url),'utf8')+';globalThis.QPlace=QPlace',ctx);
const {QPlace,Quo}=ctx, plain=x=>JSON.parse(JSON.stringify(x));
const info={W:595,H:842,log:[{k:'photo',row:1,page:1,x:40,y:200,w:120,h:90},{k:'stamp',page:2,x:400,y:600,w:105,h:105},{k:'sign',page:2,x:450,y:640,w:95,h:62}]};
info.log.filter(e=>e.k!=='photo').forEach((e,i)=>{e.i=i;});

// a photo dragged: it leaves its line and stays where it was put
QPlace.put(info.log[0],{p:1,x:300.04,y:500,w:150,h:112.5},'move',info);
assert.deepEqual(plain(JSON.parse(rows[1].at.value)),{p:1,x:300,y:500,w:150});
assert.equal(QPlace.size(),0,'moving does not change the last size');
// a photo made bigger on its line: the Picture height of the line, and the last size
QPlace.put(info.log[0],{p:1,x:40,y:200,w:180,h:135},'size',info);
assert.deepEqual([rows[1].slider.value,rows[1].slider.dataset.autoHeight,QPlace.size()],[180,'0',180]);
// the stamp moved: the default stamp and signature become the list of marks
QPlace.put(info.log[1],{p:2,x:100,y:610,w:105,h:105},'move',info);
assert.deepEqual(plain(Quo.d.marks),[{k:'stamp',p:2,x:100,y:610,w:105},{k:'sign',p:2,x:450,y:640,w:95}]);
// the stamp made bigger: the next signature takes that size
QPlace.put(info.log[1],{p:2,x:100,y:610,w:240,h:240},'size',info);
const marked={...info,log:[{k:'stamp',i:0,page:2,x:100,y:610,w:240,h:240},{k:'sign',i:1,page:2,x:450,y:640,w:95,h:62}]};
QPlace.add(marked.log[1],marked,null);
assert.deepEqual(plain(Quo.d.marks.at(-1)),{k:'sign',p:2,x:345,y:532,w:240},'a new one stays on the page');
QPlace.add(marked.log[0],marked,'data:image/png;base64,AAAA');
assert.deepEqual([Quo.d.marks.length,Quo.d.marks.at(-1).k,!!Quo.d.marks.at(-1).src,Quo.d.marks.at(-1).w],[4,'stamp',true,240]);
// × removes one; ↩ puts a photo back on its line
QPlace.del({k:'stamp',i:0},marked);assert.deepEqual(plain(Quo.d.marks.map(m=>m.k)),['sign','sign','stamp']);
QPlace.back(info.log[0]);assert.equal(rows[1].at.value,'');
// what may be stored
assert.equal(QPlace.spot({p:1,x:'a',y:1,w:9}),null);
assert.deepEqual(plain(QPlace.clean([{k:'stamp',p:30,x:-999,y:5,w:2000},{k:'x',p:1,x:1,y:1,w:9}])),[{k:'stamp',p:20,x:-300,y:5,w:600}]);
assert.ok(touched.length>=6);
console.log('Passed: pictures on the live paper move, resize, add, remove, and the last size is used for the next one');
