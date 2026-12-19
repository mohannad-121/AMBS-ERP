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
const send=source('send'),quote=source('quote'),productCode=source('product');
vm.runInContext(productCode.slice(0,productCode.indexOf('/* "Sales"'))+quote.slice(0,quote.indexOf('const Quo='))+
  send.slice(send.indexOf('const AED_WORDS'),send.indexOf('/* a picture for jsPDF'))+
  send.slice(send.indexOf('function quoteGroup'),send.indexOf('/* ================= Send'))+
  'globalThis.api={quotationPaper,Q_PAPERS,QL}',context);
const {quotationPaper,Q_PAPERS,QL}=context.api;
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
console.log('Passed',Q_PAPERS.length,'quotation layouts, product text, photo positions, scaling and pagination');
