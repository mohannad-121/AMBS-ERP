import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const source=name=>readFileSync(new URL('../public/assets/'+name+'.js',import.meta.url),'utf8');
const library={atob,btoa,console};
library.self=library;
vm.runInNewContext(source('jspdf'),library);
const product={name:'AM Safety Net System',unit:'Set',salesDesc:'Galvanized finish\n*Includes* installation',image:'photo'};
const photo={data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',w:120,h:90};
let doc,images,printed;
const context=vm.createContext({
  PDFR:{_doc(){
    doc=new library.jspdf.jsPDF({unit:'pt',format:'a4'});
    images=[];printed=[];
    const add=doc.addImage.bind(doc),text=doc.text.bind(doc);
    doc.addImage=(...args)=>{images.push(args.slice(2,6));return add(...args);};
    doc.text=(v,...rest)=>{printed.push(String(v));return text(v,...rest);};
    doc.save=()=>{};return doc;
  }},
  DocLook:{get:()=>({address:'Dubai, UAE'}),logo:()=>''},SET:{company:'AM Building Solutions DWC LLC'},
  state:{},item:(_,id)=>id?product:null,validImage:Boolean,pdfPicture:async()=>photo,pdfPng:async()=>null,
  crmOwnerOf:()=>'',PRIV:{lc:String},saleContact:()=>({name:'Leena Roy'}),qStage:()=>'Quotation',qRev:()=>0,
  salesTotal:o=>o.lines.reduce((v,l)=>v+l.price*l.qty,0),salesVat:()=>105.5,VAT_DEFAULT:5,round2:n=>Math.round(n*100)/100,
  comboText:()=>'',fmtDate:String,fmt2:n=>n.toFixed(2),todayISO:()=> '2026-12-19',qfmt:String,docFile:()=>'',esc:String,
});
const send=source('send'),quote=source('quote'),productCode=source('product'),place=source('place');
vm.runInContext(place+productCode.slice(0,productCode.indexOf('/* "Sales"'))+quote.slice(0,quote.indexOf('const Quo='))+
  send.slice(send.indexOf('const AED_WORDS'),send.indexOf('/* a picture for jsPDF'))+
  send.slice(send.indexOf('function quoteGroup'),send.indexOf('/* ================= Send'))+
  'globalThis.api={quotationPaper,Q_PAPERS,QL,QPAPER,QPlace}',context);
const {quotationPaper,Q_PAPERS,QL,QPAPER,QPlace}=context.api;
assert.equal(QL.text('p'),product.salesDesc);
assert.equal(QL.layout({picHeight:900}).picHeight,320);
assert.equal(QL.layout({picPosition:'invalid'}).picPosition,undefined);
const line={sku:'p',qty:1,price:2110,photo:'item'};
async function render(paper,lines){
  await quotationPaper({paper,lines,date:'2026-12-19',valid:'2027-01-18',due:'2027-02-02',no:'Q-0092',salesperson:'Hadi Saleh',terms:'Delivery subject to written order confirmation.'},{name:'Bluebay Civil'},{name:'Oasis Village'});
  assert.equal(images.length,lines.length+lines.reduce((n,l)=>n+(l.printDetails?l.extraPics.length:0),0),paper);
  assert(printed.includes('AM Safety Net System')||printed.join(' ').includes('AM Safety Net System'),paper);
  assert(printed.includes('Galvanized'),paper);
  assert(doc.output('arraybuffer').byteLength>3000);
}
for(const [paper] of Q_PAPERS){
  await render(paper,[line]);
  if(process.argv[2])writeFileSync(process.argv[2]+'/'+paper+'.pdf',Buffer.from(doc.output('arraybuffer')));
  const detail={...line,explanation:'Installation guide',extraPics:['a','b','c']};
  await render(paper,[detail]);assert(!printed.includes('Product details'));
  await render(paper,[{...detail,printDetails:true}]);assert(printed.includes('Product details'));assert(printed.includes('Installation guide'));
  await render(paper,['left','right','above','below'].map(picPosition=>({...line,picPosition,picHeight:80})));
  assert(images[0][0]<images[1][0],paper);
  assert(images.every(i=>Math.abs(i[3]-60)<.01),paper);
  await render(paper,Array.from({length:10},()=>({...line,picHeight:200,desc:product.salesDesc.repeat(5)})));
  assert(doc.getNumberOfPages()>1);
  await render(paper,[{...line,desc:'Galvanized\n'.repeat(100)+'Last',picHeight:228}]);
  assert(printed.includes('Last')&&printed.includes('Product details'),paper+' long description');
}
// pictures moved and resized on the live paper (place.js): a photo off its line, stamps and signatures placed by hand
assert.deepEqual({...QL.layout({at:{p:0,x:'5',y:2000,w:2}}).at},{p:1,x:5,y:1200,w:8});
assert.equal(QL.layout({at:{p:1,x:'',y:1,w:9}}).at,undefined);
assert.deepEqual(JSON.parse(JSON.stringify(QPlace.clean([{k:'stamp',p:1,x:1,y:2,w:30},{k:'logo',p:1,x:1,y:1,w:9},{k:'sign',p:2,x:1,y:1,w:20,src:'pic'}]).map(m=>m.k+(m.src||'')))),['stamp','signpic']);
const at=(o,k)=>QPAPER.last.log.filter(e=>e.k===k).map(e=>({...e}));
const quote0={date:'2026-12-19',no:'Q-1',terms:'',lines:[]};
for(const [paper] of Q_PAPERS){
  await quotationPaper({...quote0,paper,lines:[line,{...line,at:{p:1,x:300,y:500,w:100}}]},{name:'B'},null);
  const ph=at(0,'photo');assert.equal(ph.length,2,paper);assert.deepEqual([ph[1].free,ph[1].row,ph[1].x,ph[1].y,ph[1].w,ph[1].h],[true,1,300,500,100,75],paper);
  assert(images.some(i=>i.join()==='300,500,100,75'),paper+' the moved photo is drawn where it was put');
}
context.SET.doc={stamp:'s',sign:'g'};context.pdfPng=async src=>src?photo:null;
for(const [paper] of Q_PAPERS){
  await quotationPaper({...quote0,paper,lines:[line]},{name:'B'},null);
  const plain=['words','innovo'].includes(paper);
  assert.equal(at(0,'stamp').length+at(0,'sign').length,plain?0:2,paper+' default stamp and signature');
  await quotationPaper({...quote0,paper,lines:[line],marks:[{k:'stamp',p:1,x:50,y:60,w:200},{k:'stamp',p:1,x:250,y:60,w:200},{k:'sign',src:'other',p:1,x:10,y:10,w:40}]},{name:'B'},null);
  assert.deepEqual(JSON.parse(JSON.stringify(QPAPER.last.log.filter(e=>e.k!=='photo').map(e=>[e.k,e.i,e.x,e.w,e.h]))),[['stamp',0,50,200,150],['stamp',1,250,200,150],['sign',2,10,40,30]],paper);
  assert(images.some(i=>i.join()==='250,60,200,150'),paper+' the second stamp');
  await quotationPaper({...quote0,paper,lines:[line],marks:[]},{name:'B'},null);
  assert.equal(QPAPER.last.log.filter(e=>e.k!=='photo').length,0,paper+' every stamp removed');
}
// the live paper on the screen: the frames show the pictures (so they follow the mouse), the canvas does not draw them
for(const [paper] of Q_PAPERS){
  QPAPER.live=true;await quotationPaper({...quote0,paper,lines:[line,{...line,at:{p:1,x:300,y:500,w:100}}],marks:[{k:'stamp',p:1,x:50,y:60,w:200}]},{name:'B'},null);QPAPER.live=false;
  assert.equal(images.length,0,paper+' live: no pictures in the canvas');
  assert.deepEqual(JSON.parse(JSON.stringify(QPAPER.last.log.map(e=>[e.k,!!e.src]))),[['photo',true],['photo',true],['stamp',true]],paper);
}
console.log('Passed',Q_PAPERS.length,'quotation layouts, product text, photo positions, scaling and pagination, moved pictures, stamps and signatures');
