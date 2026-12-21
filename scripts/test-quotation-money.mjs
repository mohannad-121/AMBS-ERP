/* Quotations: totals, VAT, FOC lines and margin. Written by the app's own save (Quo.write). */
import assert from 'node:assert/strict';
import {openApp,demo,test,finish} from './lib/erp.mjs';

const line=(sku,qty,price,more={})=>({sku,qty:String(qty),price:String(price),options:{},multi:{},custom:{},desc:'',photo:'',...more});
async function quote(lines,more={}){
  const app=openApp(demo());
  const id=await app.calcAsync('Quo.write',{...app.run("Quo.blank({partnerId:'cust'})"),lines,...more},'',null,[],true);
  return {app,o:app.row('sales',id),sum:rows=>app.calc('Quo.total',rows).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()};
}

await test('total = quantity x price of every line, VAT 5% on top',async()=>{
  const {app,o,sum}=await quote([line('post',10,60),line('net',3,150.5)]);   // 600 + 451.50
  assert.equal(o.status,'Draft');
  assert.equal(app.calc('salesTotal',o),1051.5);
  assert.equal(app.calc('salesVat',o),52.58);                                  // 52.575 rounds up
  assert.match(sum(o.lines),/Untaxed amount 1,051\.50 AED VAT 5% 52\.58 AED Total 1,104\.08 AED/);
});
await test('an FOC line is free, keeps its list price and is never in the total',async()=>{
  const {app,o,sum}=await quote([line('post',10,60),line('clamp',20,9,{foc:true})]);
  const foc=o.lines[1];
  assert.deepEqual([foc.price,foc.list,foc.foc,foc.qty],[0,9,true,20]);
  assert.equal(app.calc('salesTotal',o),600);
  assert.equal(app.calc('salesVat',o),30);
  assert.match(sum(o.lines),/Total 630\.00 AED/);
});
await test('a quotation with only FOC lines totals 0',async()=>{
  const {app,o}=await quote([line('clamp',20,9,{foc:true})]);
  assert.equal(app.calc('salesTotal',o),0);assert.equal(app.calc('salesVat',o),0);
});
await test('margin = untaxed amount - cost; an FOC line still costs money',async()=>{
  const {app,o}=await quote([line('post',10,60),line('clamp',20,9,{foc:true})]);  // 600 - 10x40 - 20x5
  assert.deepEqual(app.calc('salesMargin',app.state,o),{margin:100,missing:0});
});
await test('the cost of a set is the cost of its parts',async()=>{
  const {app,o}=await quote([line('kit',3,150)]);                                  // a set costs 2x40 + 4x5 = 100
  assert.deepEqual(app.calc('salesMargin',app.state,o),{margin:150,missing:0});
});
await test('selling below cost shows a negative margin',async()=>{
  const {app,o}=await quote([line('net',2,90)]);
  assert.equal(app.calc('salesMargin',app.state,o).margin,-20);
});
await test('an item without a cost is reported, and no margin is shown',async()=>{
  const {app,o,sum}=await quote([line('post',1,60),line('nocost',1,10)]);
  assert.equal(app.calc('salesMargin',app.state,o).missing,1);
  assert.doesNotMatch(sum(o.lines),/Margin/);
});
await test('refused: no price, no quantity, a negative price, part of a piece, the same product twice',async()=>{
  for(const [lines,why] of [[[line('post',1,'')],/Type the price/],[[line('post','',5)],/Type the quantity/],[[line('post',1,-5)],/Unit price/],
    [[line('post',1.5,5)],/Ordered quantity/],[[line('post',1,5),line('post',2,5)],/already on another line/]])
    await assert.rejects(quote(lines),why);
});
await test('VAT that ends on exactly half a fil always rounds up (171.50 -> 8.58)',async()=>{
  const {app,o}=await quote([line('net',1,171.5)]);
  assert.equal(app.calc('salesVat',o),8.58);assert.equal(app.calc('round2',-8.575),-8.58);assert.equal(app.calc('round2',1.005),1.01);assert.equal(app.calc('round2',8.5749),8.57);
});
finish();
