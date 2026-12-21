/* ================= Product form like Odoo (Dec 2026, owner's request) =================
   Big name, Sales / Purchase ticks and the photo on the right; tabs General Information, Sales (the sales description
   that fills every new quotation line), Purchase, Attributes & Variants and Inventory. Used for products, parts and
   raw materials. The field names are the ones masterEdit has always saved, so saving works as before. */
const P_TYPES=[['goods','Goods'],['service','Service'],['combo','Combo']];
const pType=r=>P_TYPES.some(x=>x[0]===r?.ptype)?r.ptype:'goods';
/* the record whose sales text a stock item uses: its own, else its part's or its product's */
function salesDescOf(sku){const it=sku&&item(state,sku);if(!it)return '';
  const up=[it,it.partId&&get(state,'parts',it.partId),it.productId&&get(state,'products',it.productId)].filter(Boolean);
  return (up.find(r=>String(r.salesDesc||'').trim())?.salesDesc)||up.map(r=>r.dimensions).find(Boolean)||'';}
/* "Sales" not ticked: the item is not offered on new quotation lines */
const sellOk=r=>r&&r.saleOk!==false&&(!r.partId||get(state,'parts',r.partId)?.saleOk!==false);
const isService=sku=>{const it=sku&&item(state,sku);return !!it&&[it,it.partId&&get(state,'parts',it.partId)].some(r=>r?.ptype==='service');};

function productDescription(row){
  const description=salesDescOf(row.id);
  return description?`<section class="product-description"><h3>Sales description</h3><p>${esc(description)}</p></section>`:'';
}

function productDetails(id){
  const row=get(state,'products',id);
  if(!row||row.masked||isSalesman())return;
  const recipe=get(state,'recipes',id), packing=productPacking(state,row,recipe);
  const values=new Map(state.attributes.flatMap(a=>a.values.map(v=>[v.id,v.name])));
  const options=(row.attrs||[]).map(a=>[get(state,'attributes',a.attributeId)?.name||'Option',
    a.values.map(id=>values.get(id)||id).join(', ')]);
  const exclusions=(row.exclude||[]).map(pair=>pair.map(id=>values.get(id)||id).join(' / '));
  const fields=[
    ['Reference',row.code],['Name',row.name],['Status',row.active===false?'Archived':'Active'],
    ['Product type',P_TYPES.find(([k])=>k===pType(row))[1]],['Category',row.category],
    ['Sales',row.saleOk===false?'Disabled':'Enabled'],['Unit',row.unit||'PCS'],
    ['Sales price',row.salesPrice==null?'':fmt2(row.salesPrice)+' AED'],['Sales tax',VAT_DEFAULT+'% VAT'],
    ['Cost','From its parts (Product BOM)'],['Barcode',row.barcode],['Tags',(row.tags||[]).join(', ')],
    ['Specifications',row.dimensions],['Size',row.size],['Color',row.color],
    ['Quantity per order',row.orderQty??1],['On hand',isKit(state,id)?'Counted by its parts':qfmt(physical(state,id),row.unit)],
    ['Tracking',TRACKING.find(([k])=>k===row.tracking)?.[1]||'By quantity'],
    ['Putaway location',row.putaway&&locName(state,row.putaway)],['Removal strategy',REMOVAL.find(([k])=>k===(row.removal||''))?.[1]],
    ...options,['Excluded combinations',exclusions.join(', ')],['Internal notes',row.notes]
  ];
  const codes=Object.entries(row.configCodes||{});
  const combinations=codes.length?configCombos(state,row):[];
  infoModal(label(row),recordPicture(row,'thumb-detail')+productDescription(row)+kv(fields)+studioFieldsHTML('products',row)+
    (codes.length?panel('Configuration codes',textTable(['Code','Configuration'],codes.map(([key,code])=>{
      const combo=combinations.find(c=>comboKey(c)===key);return [code,combo?comboText(state,combo):key];
    }))):'')+
    (packing?packingParts(packing.rows,packing.quantities,false,row.orderQty??1):'')+
    (recipe?panel('Bill of Materials',textTable(['Component','Quantity'],recipe.lines.map(l=>
      [labelOf(state,l.variantId||l.partId),String(l.count)])))+
      (recipe.ops?.length?textTable(['Operation','Work center','Minutes'],recipe.ops.map(o=>[o.name,opWhere(state,o),fmtMinutes(+o.minutes||0)])):''):''));
}
function productOdooForm(type,row,old,{packing}={}){
  const product=type==='products', material=type==='materials', part=type==='parts', unitNow=row.unit||'PCS';
  const pic=validImage(row.image), buy=row.purchaseOk??(material||row.source==='Purchased'), sale=row.saleOk!==false;
  const ph=x=>`placeholder="${esc(x)}" autocomplete="off"`;
  const cats=[...new Set([...(material?['Tubes','Steel sections','Sheets','Accessories']:part?['Safety net','Aluminium','Steel / fabricated parts','Fasteners / accessories']:[]),
    ...(state[type]||[]).map(x=>x.category).filter(Boolean)])];
  let onHand='0';try{onHand=old&&!isKit(state,old.id)?qfmt(physical(state,old.id),unitNow):old?'Counted by its parts':'0';}catch{onHand='—';}
  const types=`<div class="pf-radios" role="radiogroup" aria-label="Product type">${P_TYPES.map(([v,l])=>`<label><input type="radio" name="ptype" value="${v}"${pType(row)===v?' checked':''}> ${l}</label>`).join('')}</div>`;
  const price=`<span class="pf-price"><input id="pf-price" name="salesPrice" type="number" min="0" step="any" inputmode="decimal" value="${esc(row.salesPrice??'')}" ${ph('0.00')} aria-label="Sales price"><span class="pf-cur">AED</span><span class="pf-per">per <b data-pf-unit>${esc(unitNow)}</b></span></span>`;
  const general=`<div class="cf-groups"><div class="cf-group">
      ${cfRow('Product Type','pf-type',types)}
      <div data-pf-track ${pType(row)==='service'?'hidden':''}>${cfRow('Track Inventory','pf-track',`<select id="pf-track" name="tracking" aria-label="Track inventory">${choiceOptions([['','By quantity'],['lot','By lots'],['serial','By unique serial number']],row.tracking||'')}</select>`)}
      ${cfRow('Quantity On Hand','pf-hand',`<span id="pf-hand" class="ct-txt">${esc(onHand)}</span>`)}</div>
      ${cfRow('Unit of measure','pf-unit',`<input id="pf-unit" name="unit" list="pf-units" value="${esc(unitNow)}" required aria-label="Unit of measure" ${ph('e.g. PCS, SET, M')}><datalist id="pf-units">${unitChoices().map(u=>`<option value="${esc(u)}">`).join('')}</datalist>`)}
      ${material?cfRow('Active','pf-active',`<label class="pf-tick"><input id="pf-active" name="active" type="checkbox"${row.active!==false?' checked':''}> Used in planning and stock</label>`):''}
    </div><div class="cf-group">
      ${cfRow('Sales Price','pf-price',price)}
      ${cfRow('Sales Taxes','pf-tax',`<span class="pf-taxes"><span class="pf-chip">${VAT_DEFAULT}% VAT</span><span class="ct-txt" data-pf-incl></span></span>`)}
      ${product?cfRow('Cost','pf-cost',`<span id="pf-cost" class="ct-txt">From its parts (Product BOM)</span>`):
        isOps()&&old?'<input type="hidden" name="cost" value="">':cfRow('Cost','pf-cost',`<span class="pf-price"><input id="pf-cost" name="cost" type="number" min="0" step="any" inputmode="decimal" value="${esc(row.cost??'')}" ${ph('0.00')} aria-label="Cost"><span class="pf-cur">AED</span></span>`)}
      ${cfRow('Category','pf-cat',`<input id="pf-cat" name="category" list="pf-cats" value="${esc(row.category||'')}" aria-label="Category" ${ph('e.g. Safety net')}><datalist id="pf-cats">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>`)}
      ${cfCode(type,old).replace('>Code<','>Reference<')}
      ${cfRow('Barcode','pf-bar',`<input id="pf-bar" name="barcode" value="${esc(row.barcode||'')}" maxlength="60" aria-label="Barcode" ${ph('scan or type')}>`)}
      ${cfRow('Tags','pf-tags',`<input id="pf-tags" name="ptags" value="${esc((row.tags||[]).join(', '))}" maxlength="300" aria-label="Tags" ${ph('e.g. Red, Podium (comma between)')}>`)}
    </div></div>
    <div class="pf-notes"><b>INTERNAL NOTES</b><textarea class="inp od-area" name="notes" rows="3" maxlength="4000" aria-label="Internal notes" placeholder="This note is only for internal purposes.">${esc(row.notes||'')}</textarea></div>`;
  const sales=`<div class="pf-pane"><label class="pf-big" for="pf-sdesc">Sales Description</label>
      <textarea id="pf-sdesc" class="inp od-area" name="salesDesc" rows="6" maxlength="1500" aria-label="Sales description" placeholder="This text is added under the product on every new quotation, e.g.&#10;Confirmed as per EN1263-2 Standard, high adjustment 4.2m height&#10;High Tenacity Polypropylene Net HTP Netting">${esc(row.salesDesc||'')}</textarea>
      <p class="sub">Every new quotation line for this ${material?'material':part?'part':'product'} starts with this text. It can still be changed on the quotation. A word between *stars* prints red.</p>
      ${product?'':`<div class="cf-groups"><div class="cf-group">${cfRow('Name on delivery papers','pf-dlv',`<input id="pf-dlv" name="dlvName" value="${esc(row.dlvName||'')}" maxlength="120" aria-label="Name on delivery papers" ${ph('e.g. Main body 3.0 m (untreated steel)')}>`)}</div></div>`}</div>`;
  const purchase=product?'':`<div class="pf-pane">${material?`<div class="form-grid">${number('Bundle quantity (units per bundle)','bundle',row.bundle??0,0,1)}
      ${field('Section profile (links to calculators)',`<select class="sel" name="profileKey"><option value="">— not linked —</option>${twcTypeOptions(row.profileKey||'')}</select>`)}
      ${number('Stock length (m)','stockLen',row.stockLen??6)}${isOps()&&old?'':number('Rate (AED per kg)','rateKg',row.rateKg??0)+number('Rate (AED per piece)','ratePc',row.ratePc??0)}</div>`:''}
      <h4 class="pf-h">Reordering rule</h4><div class="form-grid">${reorderFields(row,part,row.id||'')}</div></div>`;
  const opening=material?(old?input('Opening / initial stock','opening',qfmt(materialOpening(state,old.id)),{extra:'readonly'}):number('Opening / initial stock','opening',0,0,'any'))+
    (!old?`<div class="full" data-opening-location hidden>${select('Opening stock custody location','openingLocation',locOptions(),'',false,'Choose a custody location')}</div>`:''):'';
  const inventory=`<div class="pf-pane"><div class="form-grid">
      ${part?select('Route (part source)','source',same(['Manufactured','Purchased','Stocked']),row.source||'Manufactured'):''}
      ${product?number('Quantity per order','orderQty',row.orderQty??1,0,1):''}
      ${product?'':input('Dimensions / specifications','dimensions',row.dimensions)}
      ${stockRuleFields(row)}${opening}</div>
      ${product&&packing?packingParts(packing.rows,packing.quantities,true,row.orderQty??1):''}</div>`;
  return `<div class="cf ct pf">
    <div class="cf-top">
      <div class="cf-main">
        <input class="cf-name" name="name" value="${esc(row.name||'')}" required ${ph(material?'Material name':part?'Part name':'Product name')} aria-label="Name">
        <div class="pf-ok"><label><input type="checkbox" name="saleOk"${sale?' checked':''}> Sales</label>${product?'':`<label><input type="checkbox" name="purchaseOk"${buy?' checked':''}> Purchase</label>`}</div>
      </div>
      <div class="cf-avatar" data-image-picker>
        <label class="image-preview cf-pic" for="pf-photo" title="${pic?'Change':'Add'} photo">${pic?thumb(row.image,'Photo','thumb-preview'):`<span class="cf-pic-empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 4h6l1.5 2H20a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1h3.5L9 4zm3 4a5 5 0 100 10 5 5 0 000-10zm0 2a3 3 0 110 6 3 3 0 010-6z"/></svg><b>Add photo</b></span>`}</label>
        <input id="pf-photo" class="cf-file" name="photo" type="file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label="Photo">
        ${pic?'<label class="cf-remove"><input type="checkbox" name="removeImage"> Remove photo</label>':''}
      </div>
    </div>
    ${odTabs([['gen','General Information',general],['sales','Sales',sales],purchase?['buy','Purchase',purchase]:null,
      part||product?['attrs',product?'Options':'Attributes &amp; Variants',partAttrFields(row,product)]:null,['inv','Inventory',inventory]])}
  </div>`;
}
/* after the form is on the screen: Sales / Purchase show their tabs, the price shows with VAT, a service hides Track Inventory,
   and a required box on a hidden tab opens that tab instead of stopping the save without a word */
function productOdooWire(form){
  const tab=(k,on)=>{const b=form.querySelector(`.od-tab[data-p="${k}"]`);if(!b)return;b.hidden=!on;if(!on&&b.classList.contains('on'))form.querySelector('.od-tab[data-p="gen"]')?.click();};
  const sync=()=>{tab('sales',form.elements.saleOk?.checked);tab('buy',form.elements.purchaseOk?.checked);
    const p=Number(form.elements.salesPrice?.value), u=form.elements.unit?.value||'';form.querySelector('[data-pf-unit]').textContent=u;
    form.querySelector('[data-pf-incl]').textContent=p>0?'(= '+fmt2(round2(p*(1+VAT_DEFAULT/100)))+' AED incl. VAT)':'';
    const t=form.querySelector('[data-pf-track]');if(t)t.hidden=valOf(form,'ptype')==='service';};
  form.addEventListener('input',sync);form.addEventListener('change',sync);sync();
  form.addEventListener('invalid',e=>{const p=e.target.closest?.('.od-pane');if(p?.hidden)form.querySelector(`.od-tab[data-p="${p.dataset.p}"]`)?.click();},true);
}
/* the new fields, read on save */
function productOdooRead(f,data,type){
  const put=(k,v)=>{if(v===''||v==null||Array.isArray(v)&&!v.length)delete data[k];else data[k]=v;};
  put('salesDesc',String(f.elements.salesDesc?.value||'').trim().slice(0,1500));
  put('barcode',valOf(f,'barcode').slice(0,60));
  put('tags',crmTags(valOf(f,'ptags')));
  put('ptype',valOf(f,'ptype')==='goods'?'':valOf(f,'ptype'));
  if(f.elements.saleOk.checked)delete data.saleOk;else data.saleOk=false;
  if(f.elements.purchaseOk)data.purchaseOk=f.elements.purchaseOk.checked;
  if(type==='products'&&f.elements.dimensions==null)delete data.dimensions;
}
