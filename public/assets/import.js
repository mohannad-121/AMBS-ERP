/* Import from Excel (Dec 2026): customers with their contacts and projects, vendors, and items come in from an .xlsx or .csv file.
   Three steps on one page: 1 choose what, 2 choose the file, 3 check and import.
   - Any sheet works: the columns are recognised by their names (AMBS's own template and contact list, a plain Excel list, an Odoo export)
     and can be changed by hand.
   - Nothing is saved before "Import". The check runs the real import on a copy of the workspace, so what it shows is what will happen.
   - No copies: a company is found again by its name, TRN, phone or email. When the name is only nearly the same, the page asks
     "Is this the same one?" before anything is imported (p.asks). The same file twice adds nothing.
   - What is already in AMBS is not overwritten: only its empty boxes are filled. Where the file says something else, both values are
     shown side by side and the person chooses (p.diffs); AMBS stays unless “Use the file” is clicked.
   - On the website a copy of everything is saved first (Automatic backup), so the import can be undone.
   The file is read in the browser without any library. Super admin and administrators only. */
'use strict';

/* ---------------- reading a file ---------------- */
const XlsIn={
  MAX:10*1024*1024,OPEN:120*1024*1024,
  async read(file){
    need(file.size<=this.MAX,'This file is bigger than 10 MB. Split it into smaller files.');
    const b=new Uint8Array(await file.arrayBuffer());need(b.length,'This file is empty.');
    if(b[0]===0x50&&b[1]===0x4B)return this.xlsx(b);
    need(!(b[0]===0xD0&&b[1]===0xCF),'This is an old or protected Excel file. Open it in Excel, choose Save As, and pick “Excel Workbook (.xlsx)” without a password.');
    need(!/\.(pdf|docx?|png|jpe?g|zip|ods|numbers|xlsx?)$/i.test(file.name),'Choose an Excel file (.xlsx) or a CSV file.');
    const rows=this.csv(this.text(b));need(rows.some(r=>r.some(Boolean)),'This file is empty.');
    return [{name:file.name,rows}];
  },
  text(b){
    if(b[0]===0xFF&&b[1]===0xFE)return new TextDecoder('utf-16le').decode(b);
    if(b[0]===0xFE&&b[1]===0xFF)return new TextDecoder('utf-16be').decode(b);
    try{return new TextDecoder('utf-8',{fatal:true}).decode(b);}catch{return new TextDecoder('windows-1256').decode(b);}   // CSV saved by an older Excel in the Gulf
  },
  csv(t){
    t=t.replace(/^﻿/,'');const sep=t.match(/^sep=(.)\r?\n/i);if(sep)t=t.slice(sep[0].length);
    const top=t.split(/\r?\n/,5).join('\n').replace(/"[^"]*"/g,''), d=sep?.[1]||[',',';','\t','|'].map(c=>[c,top.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
    const rows=[];let row=[],v='',q=false;
    for(let i=0;i<t.length;i++){const c=t[i];
      if(q){if(c==='"'){if(t[i+1]==='"'){v+='"';i++;}else q=false;}else v+=c;}
      else if(c==='"'&&!v)q=true;else if(c===d){row.push(v);v='';}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(v);rows.push(row);row=[];v='';}else v+=c;}
    if(v||row.length){row.push(v);rows.push(row);}
    return rows.map(r=>r.map(x=>x.trim()));
  },
  async unzip(b){
    const v=new DataView(b.buffer,b.byteOffset,b.length), bad='This Excel file is damaged. Open it in Excel and save it again.';let e=b.length-22;
    while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;need(e>=0,bad);
    const files=new Map();let at=v.getUint32(e+16,true), total=0;
    for(let n=v.getUint16(e+10,true);n--;){
      need(at+46<=b.length&&v.getUint32(at,true)===0x02014b50,bad);
      const name=new TextDecoder().decode(b.subarray(at+46,at+46+v.getUint16(at+28,true)));
      files.set(name,{how:v.getUint16(at+10,true),size:v.getUint32(at+20,true),full:v.getUint32(at+24,true),at:v.getUint32(at+42,true)});
      at+=46+v.getUint16(at+28,true)+v.getUint16(at+30,true)+v.getUint16(at+32,true);
    }
    return async name=>{
      const f=files.get(name);if(!f)return '';
      total+=f.full;need(total<=this.OPEN,'This Excel file is too large. Copy only the rows you need into a new file.');need(f.at+30<=b.length,bad);
      const from=f.at+30+v.getUint16(f.at+26,true)+v.getUint16(f.at+28,true), raw=b.subarray(from,from+f.size);
      if(f.how===0)return new TextDecoder().decode(raw);
      need(f.how===8&&typeof DecompressionStream==='function','This browser cannot open Excel files. Update it, or save the sheet as CSV.');
      try{return await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();}catch{throw Error(bad);}
    };
  },
  async xlsx(b){
    const open=await this.unzip(b), xml=async n=>{const t=await open(n);return t?new DOMParser().parseFromString(t,'application/xml'):null;}, all=(d,n)=>d?[...d.getElementsByTagNameNS('*',n)]:[];
    /* the text of a cell: its pieces joined, without the pronunciation marks of Asian sheets */
    const say=n=>all(n,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('').replace(/_x([0-9A-Fa-f]{4})_/g,(m,h)=>String.fromCharCode(parseInt(h,16))).trim();
    const book=await xml('xl/workbook.xml');need(book,'This is not an Excel workbook (.xlsx).');
    const link=new Map(all(await xml('xl/_rels/workbook.xml.rels'),'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')||'']));
    const words=all(await xml('xl/sharedStrings.xml'),'si').map(say), out=[];
    for(const s of all(book,'sheet')){
      if(s.getAttribute('state')&&s.getAttribute('state')!=='visible')continue;
      const id=[...s.attributes].find(a=>a.localName==='id'&&a.name!=='id')?.value, to=link.get(id);if(!to)continue;
      const d=await xml(to.startsWith('/')?to.slice(1):'xl/'+to.replace(/^\.\//,''));if(!d)continue;
      const rows=[];let r=-1;
      for(const row of all(d,'row')){
        r=row.getAttribute('r')?+row.getAttribute('r')-1:r+1;if(r>20000)break;const cells=[];let c=-1;
        for(const x of row.children){if(x.localName!=='c')continue;
          const ref=(x.getAttribute('r')||'').match(/^[A-Z]+/);c=ref?this.col(ref[0]):c+1;if(c>200)continue;
          const t=x.getAttribute('t'), val=[...x.children].find(y=>y.localName==='v')?.textContent??'';
          cells[c]=t==='s'?words[+val]??'':t==='inlineStr'?say(x):t==='b'?(val==='1'?'Yes':'No'):t==='e'?'':t==='str'?val.trim():this.num(val);}
        rows[r]=Array.from(cells,y=>y??'');
      }
      for(const m of all(d,'mergeCell')){   // a name written once over several rows belongs to each of them
        const x=(m.getAttribute('ref')||'').match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);if(!x||x[1]!==x[3])continue;const c=this.col(x[1]), v=rows[x[2]-1]?.[c];
        if(v)for(let i=+x[2];i<+x[4]&&i<rows.length;i++)if(rows[i]&&!rows[i][c])rows[i][c]=v;}
      const full=Array.from(rows,y=>y?Array.from(y,z=>z??''):[]);if(full.some(y=>y.some(Boolean)))out.push({name:s.getAttribute('name')||'Sheet',rows:full});
    }
    need(out.length,'This Excel file is empty.');return out;
  },
  col:s=>[...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1,
  num(v){v=v.trim();if(!v)return '';const n=Number(v);if(!Number.isFinite(n))return v;return Math.abs(n)<1e15?String(+n.toPrecision(15)):BigInt(Math.round(n)).toString();}   // 9.71501234567E+11 is a phone number
};

/* ---------------- what can come in, and how its columns are called in other people's sheets ---------------- */
const IMP_PEOPLE=[['company','Company','company|company name|customer|customer name|client|client name|account|account name|organization|organisation|firm|business name|partner'],
  ['phone','Company phone','company phone|company tel|office phone|office|landline|main phone|telephone|tel|phone|phone number|phone no|contact number|contact no'],
  ['email','Company email','company email|company e mail|office email|email|e mail|email address|mail'],
  ['full','Contact person','contact person|contact|contact name|full name|person|attention|attn|representative|name'],
  ['first','First name','first name|firstname|given name'],['last','Last name','last name|lastname|surname|family name'],
  ['job','Job position','job position|job title|job|position|title|designation|role|function'],
  ['pphone','Contact phone','contact phone|work phone|direct phone|person phone|contact tel'],['pemail','Contact email','contact email|person email|work email|contact e mail'],
  ['mobile','Personal number','personal number|mobile personal|mobile|mobile number|mobile no|cell|cell phone|whatsapp|whatsapp number|personal mobile|gsm'],
  ['address','Address','address|street|street address|street 1|address 1|location|complete address|full address|office address'],['street2','Address line 2','street2|street 2|address 2|address line 2'],
  ['city','City','city|town|city or area|area'],['state','Emirate or state','state|emirate|province|region|state or province|emirate or state'],['zip','PO Box or ZIP','zip|zip code|postal code|po box|p o box|pobox|po box or zip'],['country','Country','country'],
  ['website','Website','website|web|web site|url|website link'],['trn','TRN','trn|tax id|vat|vat number|vat no|tax registration|tax registration number|trn number|trn no'],
  ['tags','Interested in (tags)','tags|interested in|interests|category|categories|products|interested in tags'],
  ['project','Project','project|project name|site|site name'],['paddress','Project address','project address|site address|project location|site location|delivery address'],
  ['owner','Salesman','salesperson|salesman|sales person|salesperson email|sales rep|account manager|owner|assigned to|responsible'],
  ['notes','Notes','notes|note|comment|comments|remarks|remark|description'],['type','Type','type|contact type|kind'],['parent','Related company','related company|parent|parent company|parent name'],['active','Active','active']];
const IMP_KINDS={
  customers:{t:'Customers and contacts',d:'Companies, the people in them and their projects',icon:'users',one:'customer',many:'customers',open:'contacts',fields:IMP_PEOPLE,
    sample:[['Company','Company phone','Company email','Contact person','Job position','Contact phone','Contact email','Personal number','Address','City','Emirate or state','Website','TRN','Interested in (tags)','Project','Project address','Salesman','Notes'],
      ['EXAMPLE Building LLC','04 123 4567','info@example.com','Ahmed Ali','Project manager','04 123 4568','ahmed@example.com','050 123 4567','Office 5, Example Tower','Dubai','Dubai','www.example.com','100000000000003','Scaffolding, Formwork','Example Villa','Plot 12, Dubai South','','This row is only an example. AMBS ignores it.'],
      ['EXAMPLE Building LLC','','','Sara Khan','Buyer','','sara@example.com','055 123 4567','','','','','','','','','','A second person of the same company: write the company name again.']]},
  suppliers:{t:'Vendors',d:'Companies you buy from, and their people',icon:'cart',one:'vendor',many:'vendors',open:'suppliers',
    fields:IMP_PEOPLE.filter(([k])=>!['project','paddress','owner','tags'].includes(k)).map(f=>f[0]==='company'?['company','Vendor','vendor|vendor name|supplier|supplier name|'+f[2]]:f),
    sample:[['Vendor','Company phone','Company email','Contact person','Job position','Contact phone','Contact email','Personal number','Address','City','Country','Website','TRN','Notes'],
      ['EXAMPLE Steel Trading LLC','04 123 4567','sales@example.com','Omar Saeed','Sales manager','04 123 4568','omar@example.com','050 123 4567','Industrial Area 3','Sharjah','United Arab Emirates','www.example.com','100000000000003','This row is only an example. AMBS ignores it.']]},
  items:{t:'Items',d:'Raw materials and parts, with prices and opening stock',icon:'box',one:'item',many:'items',open:'',
    fields:[['code','Code','code|item code|sku|product code|part number|part no|internal reference|reference|ref|item no|item number|material code'],['name','Name','name|item|item name|product|product name|material|material name|part|part name|item description|description'],
      ['type','Raw material or part','type|kind|item type|product type|raw material or part'],['category','Category','category|product category|group|item group'],
      ['unit','Unit','unit|uom|unit of measure|units|stock unit'],['dimensions','Dimensions','dimensions|size|dimension|specification|spec'],
      ['cost','Cost (AED)','cost|cost price|cost aed|unit cost|purchase price|buying price'],['price','Sales price (AED)','sales price|sales price aed|price|selling price|unit price|list price|price aed'],
      ['min','Reorder when below','reorder when below|minimum|min|min stock|minimum stock|reorder level|reorder min|safety stock'],
      ['stock','Stock now','stock now|stock|quantity|qty|opening stock|on hand|quantity on hand|qty on hand|balance|current stock'],['notes','Notes','notes|note|remarks|comment|comments']],
    sample:[['Code','Name','Raw material or part','Category','Unit','Dimensions','Cost (AED)','Sales price (AED)','Reorder when below','Stock now','Notes'],
      ['','EXAMPLE Steel tube 48.3 mm','Raw material','Tubes','TUBE','48.3 x 3.2 x 6000 mm',85,'',50,120,'This row is only an example. AMBS ignores it. An empty code gets the next number.'],
      ['','EXAMPLE Base plate','Part','Plates','PCS','150 x 150 x 8 mm',12.5,20,100,300,'This row is only an example. AMBS ignores it.']]}
};
const IMP_UNITS={PC:'PCS',PIECE:'PCS',PIECES:'PCS',EA:'PCS',EACH:'PCS',NO:'PCS',NOS:'PCS',UNIT:'PCS',UNITS:'PCS',KGS:'KG',METER:'M',METERS:'M',METRE:'M',METRES:'M',MTR:'M',MTRS:'M',LTR:'L',LITER:'L',LITRE:'L',TON:'T',TONS:'T',SHEETS:'SHEET',TUBES:'TUBE',SETS:'SET',ROLLS:'ROLL',BOXES:'BOX',SQM:'M²',CBM:'M³'};
const impLow=v=>String(v||'').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
/* the same company with or without LLC, dots and spaces (the rule of privacy.js) */
const impFirm=v=>String(v||'').toLowerCase().normalize('NFKD').replace(/&/g,' and ').replace(/[.'’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/( (llc|l l c|fze|fzco|fzc|fz|dmcc|dwc|est|establishment|co|company|ltd|limited|pjsc|psc|wll|inc))+$/,'').replace(/ /g,'');

const Imp={
  kind:'customers',file:'',sheets:null,at:0,head:0,cols:[],owner:'',place:'',as:'materials',plan:null,planFor:null,err:'',busy:'',done:null,mapOpen:false,same:new Map(),use:new Set(),

/* ---------------- the page ---------------- */
page(){
  if(!isAdmin())return '';
  const step=(n,t,body,cls='')=>`<section class="card im-card ${cls}"><div class="card-head"><div class="card-title"><i class="im-n">${n}</i>${t}</div></div><div class="card-body">${body}</div></section>`;
  if(this.done)return head('Settings',TITLES.import)+this.doneCard();
  const one=step(1,'What do you want to bring in?',`<div class="im-kinds" role="group">${Object.entries(IMP_KINDS).map(([k,x])=>`<button type="button" class="im-kind${k===this.kind?' on':''}" aria-pressed="${k===this.kind}" onclick="Imp.choose('${k}')">${ic(x.icon)}<span><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span></button>`).join('')}</div>`);
  const two=step(2,'Choose your file',`<label class="im-drop${this.sheets?' has':''}" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');Imp.take(event.dataTransfer.files[0])">
      <input type="file" accept=".xlsx,.xlsm,.csv,.txt" aria-label="Choose an Excel or CSV file" onchange="Imp.take(this.files[0]);this.value=''">${ic(this.sheets?'ok':'sheet')}<span>${this.sheets?`<b>${esc(this.file)}</b><small>Click to choose another file</small>`:'<b>Click here to choose your Excel file</b><small>or drop it here. Excel (.xlsx) or CSV</small>'}</span></label>
    ${this.err?`<p class="im-bad" role="alert">${esc(this.err)}</p>`:''}${this.busy&&!this.sheets?`<p class="sub" role="status">${esc(this.busy)}</p>`:''}
    <p class="im-tpl">AMBS does not make copies: what is already here is found again. <button type="button" class="link-btn" onclick="App.go('dups')">Find copies that are already in AMBS</button></p>
    <p class="im-tpl">No file yet? <button type="button" class="link-btn" onclick="Imp.template()">Download the empty sheet</button>, fill it in Excel, then choose it here.</p>`);
  return head('Settings',TITLES.import)+ckTwo(one,two)+(this.sheets?step(3,'Check, then import',this.check(),'im-wide no-sbox'):'');
},
choose(k){if(k===this.kind)return;this.kind=k;this.plan=null;this.same.clear();this.use.clear();if(this.sheets)this.guess();App.render();},
template(){const K=IMP_KINDS[this.kind];XLSX.save('AMBS_empty_sheet_'+K.t,[{name:K.t,columns:K.sample[0],rows:K.sample.slice(1)}]);},
async take(file){
  if(!file)return;this.err='';this.done=null;this.same.clear();this.use.clear();this.sheets=null;this.plan=null;this.mapOpen=false;this.busy='Reading '+file.name+'…';App.render();
  try{const s=await XlsIn.read(file);this.file=file.name;this.sheets=s;this.pick(s);}
  catch(e){this.sheets=null;this.err=e?.message||'This file could not be read.';console.warn('import',e);}
  this.busy='';App.render();
},
/* the sheet and the line with the titles: where the most column names are known */
titles(kind,rows){let best=[0,0];rows.slice(0,15).forEach((r,i)=>{const n=new Set(this.match(kind,r).filter(Boolean)).size;if(n>best[0])best=[n,i];});return best;},
pick(sheets){
  let top=[-1,0,this.kind];
  sheets.forEach((s,i)=>{for(const k of [this.kind,...Object.keys(IMP_KINDS)]){const n=this.titles(k,s.rows)[0]+(k===this.kind?1.5:0);if(n>top[0])top=[n,i,k];}});
  if(top[2]==='customers'){const r=sheets[top[1]].rows;if((r[this.titles('suppliers',r)[1]]||[]).some(c=>/^(vendor|supplier)( name)?$/.test(impLow(c))))top[2]='suppliers';}
  this.kind=top[2];this.at=top[1];this.guess();
},
guess(){const rows=this.sheets[this.at].rows, [n,i]=this.titles(this.kind,rows);this.head=n?i:Math.max(0,rows.findIndex(r=>r.some(Boolean)));this.cols=this.match(this.kind,rows[this.head]||[]);this.plan=null;},
match(kind,row){
  const F=IMP_KINDS[kind].fields, used=new Set(), cols=row.map(()=>''), names=row.map(impLow);
  const put=(i,k)=>{if(!cols[i]&&!used.has(k)){cols[i]=k;used.add(k);}};
  for(const [k,l] of F)names.forEach((n,i)=>{if(n&&n===impLow(l))put(i,k);});
  for(const [w,k] of F.flatMap(([k,,w])=>w.split('|').map((x,r)=>[x,k,r])).sort((a,b)=>a[2]-b[2]))names.forEach((n,i)=>{if(n===w)put(i,k);});
  /* "Name" is the company when no other column is (Odoo) */
  if(kind!=='items'&&!used.has('company')){const i=names.findIndex(n=>['name','full name','display name','complete name'].includes(n));if(i>=0)cols[i]='company';}
  return cols;
},
map(i,k){if(k)this.cols=Array.from(this.cols,x=>x===k?'':x||'');this.cols[i]=k;this.plan=null;this.mapOpen=true;this.draw();},
set(k,v){this[k]=v;if(k==='at'){this.at=+v;this.guess();}this.plan=null;this.draw();},
draw(){const y=scrollY;App.render();scrollTo(0,y);},

/* ---------------- step 3 ---------------- */
check(){
  const K=IMP_KINDS[this.kind], rows=this.sheets[this.at].rows, title=rows[this.head]||[];
  const width=Math.max(title.length,...rows.slice(this.head,this.head+30).map(r=>r.length)), eg=i=>rows.slice(this.head+1).find(r=>r[i])?.[i]||'', filled=Array.from({length:width},(_,i)=>i).filter(i=>title[i]||eg(i));
  const ok=this.kind==='items'?this.cols.includes('name')||this.cols.includes('code'):['company','full','first','parent'].some(k=>this.cols.includes(k));
  const maps=`<details class="im-map"${!ok||this.mapOpen?' open':''} ontoggle="Imp.mapOpen=this.open"><summary>Columns: ${this.cols.filter(Boolean).length} of ${filled.length} recognised</summary><div class="im-cols">${filled.map(i=>`<label><span><b>${esc(title[i]||'Column '+(i+1))}</b><small>${esc(String(eg(i)).slice(0,60)||'empty')}</small></span><select class="sel" aria-label="${esc(title[i]||'Column '+(i+1))}" onchange="Imp.map(${i},this.value)"><option value="">Do not import</option>${K.fields.map(([k,l])=>`<option value="${k}"${this.cols[i]===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`).join('')}</div></details>`;
  const opt=[];
  if(this.sheets.length>1)opt.push(`<label class="im-opt">Sheet <select class="sel" onchange="Imp.set('at',this.value)">${this.sheets.map((s,i)=>`<option value="${i}"${i===this.at?' selected':''}>${esc(s.name)}</option>`).join('')}</select></label>`);
  if(this.kind==='customers'&&salesmen().length)opt.push(`<label class="im-opt">New customers belong to <select class="sel" onchange="Imp.set('owner',this.value)"><option value="">Office (no salesman)</option>${salesmen().map(k=>`<option value="${esc(k)}"${this.owner===k?' selected':''}>${esc(ownerLabel(k))}</option>`).join('')}</select></label>`);
  if(this.kind==='items'){const stores=custody();
    opt.push(`<label class="im-opt">These are <select class="sel" onchange="Imp.set('as',this.value)">${[['materials','Raw materials'],['parts','Parts']].map(([k,l])=>`<option value="${k}"${this.as===k?' selected':''}>${l}</option>`).join('')}</select></label>`);
    if(this.cols.includes('stock')&&stores.length>1)opt.push(`<label class="im-opt">The stock is in <select class="sel" onchange="Imp.set('place',this.value)">${stores.map(l=>`<option value="${esc(l.id)}"${(this.place||homeLocation(state)?.id)===l.id?' selected':''}>${esc(locName(state,l.id))}</option>`).join('')}</select></label>`);}
  const opts=opt.length?`<div class="im-opts">${opt.join('')}</div>`:'';
  if(!ok)return opts+`<p class="im-bad" role="alert">AMBS did not find the column with the ${this.kind==='items'?'item name':'company name'}. Choose it here:</p>`+maps;
  if(!this.plan||this.planFor!==state)this.prepare();
  const p=this.plan;if(p.err)return opts+`<p class="im-bad" role="alert">${esc(p.err)}</p>`+maps;
  const big=(n,one,many,c='')=>n?`<span class="${c}"><b>${nfmt(n,0)}</b>${esc(n===1?one:many)}</span>`:'';
  const sum=p.added+p.filled+p.people+p.sites, open=p.asks.filter(a=>a.ans===undefined).length, say=p.added?stN(p.added,K.one,K.many):p.filled?stN(p.filled,'change'):'';
  return opts+
    `<div class="ex-n im-sum">${big(p.added,'new '+K.one,'new '+K.many,'is-new')}${big(p.people,'new contact','new contacts','is-new')}${big(p.sites,'new project','new projects','is-new')}${big(p.filled,'already in AMBS: gets what is missing','already in AMBS: get what is missing')}${big(p.same,'already in AMBS: no change','already in AMBS: no change')}${big(p.skipped,'row left out','rows left out','is-bad')}</div>
    ${maps}${this.askBox(p,K,open)}${this.diffBox(p)}
    ${p.notes.length?`<details class="im-map"${p.notes.length<6?' open':''}><summary>${stN(p.notes.length,'thing')} to know</summary><ul class="im-notes">${p.notes.slice(0,200).map(n=>`<li>${n.row?`<b>Row ${n.row}:</b> `:''}${esc(n.text)}</li>`).join('')}${p.notes.length>200?`<li>and ${p.notes.length-200} more</li>`:''}</ul></details>`:''}
    ${p.list.length?`<div class="im-prev">${table(this.kind==='items'?['Item','Code','Unit','Price','Stock','']:[K.one[0].toUpperCase()+K.one.slice(1),'People','Phone','Email','City',''],p.list.slice(0,50).map(x=>[...x.cells.map((c,i)=>i?esc(c):`<b>${esc(c)}</b>`),x.st==='new'?statusChip('ok','New'):x.st==='fill'?statusChip('info','Gets more'):statusChip('neutral','No change')]))}</div>${p.list.length>50?`<p class="sub">The first 50 of ${nfmt(p.list.length,0)}.</p>`:''}`:''}
    <div class="ex-acts im-go">${sum?`<button type="button" class="btn btn-primary" id="im-go" ${this.busy||open?'disabled':''} onclick="Imp.run()">${ic('ok')}${this.busy?esc(this.busy):'Import '+esc(say||stN(p.people+p.sites,'change'))}</button>${open?`<span class="im-first">First answer ${open===1?'the question':'the '+open+' questions'} above.</span>`:''}`:`<b>${p.diffs.length?'Nothing new in this file. Where it is different, AMBS stays as it is.':'Nothing new in this file. Everything is already in AMBS.'}</b>`}</div>
    ${sum?`<p class="sub">Nothing is saved until you click Import.${CLOUD.demo?'':' AMBS saves a copy of everything first, so you can undo it.'}</p>`:''}`;
},
/* "Is this the same one?" */
askBox(p,K,open){
  if(!p.asks.length)return '';const list=[...p.asks].sort((a,b)=>(a.ans!==undefined)-(b.ans!==undefined)||a.row-b.row);
  return `<div class="im-box${open?' is-open':''}"><div class="im-bh"><b>${p.asks.length===1?'Is this the same '+K.one+'?':'Are these the same '+K.many+'?'}</b>${p.asks.length>1?`<span class="im-all"><button type="button" class="btn btn-sm" onclick="Imp.sameAll(true)">All the same</button><button type="button" class="btn btn-sm" onclick="Imp.sameAll(false)">All different</button></span>`:''}</div>
    <div class="im-bl">${list.slice(0,200).map(a=>`<div class="im-ask"><span><small>In your file · row ${a.row}</small><b>${esc(a.mine)}</b></span><span><small>${esc(a.inFile?'Also in your file':'In AMBS')} · ${esc(a.why)}</small><b>${esc(a.his)}</b></span><span class="im-2" role="group" aria-label="${esc(a.mine)}"><button type="button" class="${a.ans===true?'on':''}" aria-pressed="${a.ans===true}" onclick="Imp.answer(${p.asks.indexOf(a)},true)">Same</button><button type="button" class="${a.ans===false?'on':''}" aria-pressed="${a.ans===false}" onclick="Imp.answer(${p.asks.indexOf(a)},false)">Different</button></span></div>`).join('')}</div></div>`;
},
answer(i,yes){this.same.set(this.plan.asks[i].key,yes);this.plan=null;this.draw();},
sameAll(yes){for(const a of this.plan.asks)this.same.set(a.key,yes);this.plan=null;this.draw();},
/* the file says something else than AMBS */
diffBox(p){
  if(!p.diffs.length)return '';const n=p.diffs.length, on=p.diffs.filter(d=>d.on).length;
  return `<div class="im-box"><div class="im-bh"><b>${n===1?'1 value is':nfmt(n,0)+' values are'} different. Click the one that is right.</b><span class="im-all"><button type="button" class="btn btn-sm${on?'':' on'}" onclick="Imp.useAll(false)">Keep AMBS</button><button type="button" class="btn btn-sm${on===n?' on':''}" onclick="Imp.useAll(true)">Use the file</button></span></div>
    <div class="im-bl">${p.diffs.slice(0,200).map((d,i)=>`<div class="im-dif"><span><b>${esc(d.who)}</b><small>${esc(d.label)}</small></span>${[[false,'AMBS',d.have],[true,'File',d.got]].map(([f,t,v])=>`<button type="button" class="im-v${d.on===f?' on':''}" aria-pressed="${d.on===f}" onclick="Imp.pickVal(${i},${f})"><small>${t}</small>${esc(v)}</button>`).join('')}</div>`).join('')}</div>${n>200?`<p class="sub">The first 200 of ${nfmt(n,0)}. “Use the file” is for all of them.</p>`:''}</div>`;
},
pickVal(i,f){const k=this.plan.diffs[i].key;f?this.use.add(k):this.use.delete(k);this.plan=null;this.draw();},
useAll(f){for(const d of this.plan.diffs)f?this.use.add(d.key):this.use.delete(d.key);this.plan=null;this.draw();},
prepare(){
  this.planFor=state;
  try{const next=structuredClone(state), p=this.apply(next);validateState(next);
    need(CLOUD.demo||new Blob([JSON.stringify(next)]).size<11e6,'This file is too much for AMBS in one go. Split it into smaller files.');this.plan=p;}
  catch(e){this.plan={err:e?.message||'This file could not be checked.'};console.warn('import check',e);}
},
async run(){
  if(this.busy||!this.plan||this.plan.err||this.plan.asks.some(a=>a.ans===undefined))return;this.busy='Importing…';this.draw();
  try{
    if(!CLOUD.demo)try{await CLOUD.raw('POST',{op:'now'},'/backups');}catch{throw Error('The safety copy could not be saved, so nothing was imported. Try again in a minute.');}
    let p;await commit(s=>{p=this.apply(s);});   // the server writes every new customer in “Who changed what”
    this.done={...p,kind:this.kind,file:this.file};this.sheets=null;this.plan=null;Backups.at=0;
  }catch(e){toast(e?.message||'Nothing was imported. Try again.','bad');this.plan=null;}
  this.busy='';if(App.route!=='import')return toast(this.done?'Import done: '+this.sayDone(this.done)+'.':'','ok');
  App.render();scrollTo(0,0);
},
sayDone(p){const K=IMP_KINDS[p.kind||this.kind];return [p.added?stN(p.added,'new '+K.one,'new '+K.many):'',p.people?stN(p.people,'new contact'):'',p.sites?stN(p.sites,'new project'):'',p.filled?p.filled+' completed':''].filter(Boolean).join(', ')||'nothing new';},
doneCard(){const d=this.done, K=IMP_KINDS[d.kind], to=K.open||(d.parts>d.materials?'parts':'materials');
  return ckTwo(`<section class="card im-card"><div class="card-head"><div class="card-title">Done</div></div><div class="card-body"><p class="im-ok">${ic('ok')}<b>${esc(this.sayDone(d).replace(/^./,c=>c.toUpperCase()))}</b></p>
    <p class="sub">From ${esc(d.file)}.${CLOUD.demo?'':' To undo it: Settings › Export and backup › Automatic backup, then “Go back to this” on the copy made just before.'}</p>
    <div class="ex-acts">${button('Open '+TITLES[to],`Imp.done=null;App.go('${to}')`,'btn-primary')}${button('Import another file','Imp.done=null;App.render()','','sheet')}</div></div></section>`);},

/* ---------------- the import itself: the check and the button run the same lines ---------------- */
records(){
  const rows=this.sheets[this.at].rows, out=[];
  for(let i=this.head+1;i<rows.length;i++){const r={};this.cols.forEach((k,c)=>{const v=String(rows[i][c]??'').replace(/ /g,' ').trim();if(k&&v&&!/^(n\/?a|-+|—|null|none|nil)$/i.test(v))r[k]=v;});if(Object.keys(r).length)out.push({n:i+1,r});}
  return out;
},
apply(s){
  const p={added:0,filled:0,same:0,people:0,sites:0,skipped:0,materials:0,parts:0,notes:[],list:[],asks:[],diffs:[],apart:[]}, all=this.records(), recs=all.filter(({r})=>!/^EXAMPLE /.test(r.company||r.name||r.full||''));
  need(all.length,'There are no filled rows under the titles of this sheet.');need(recs.length,'Only the example rows are in this sheet. Write your own rows under them, save the file, and choose it again.');
  need(recs.length<=3000,'This sheet has '+nfmt(recs.length,0)+' rows. Import up to 3,000 at a time: split it into smaller files.');
  const tell=(row,text)=>p.notes.push({row,text});
  const isNew=new Set();
  /* the question about two names; asked once for every pair. `sure`: the same TRN, phone, email or item name, so "Same" is already chosen */
  p.ask=(row,mine,o,why,sure)=>{const key=impFirm(mine)+' > '+impFirm(o.name)+' '+(this.kind==='items'?impLow(o.code):''), was=p.asks.find(a=>a.key===key);if(was)return was.ans===true;
    const ans=this.same.has(key)?this.same.get(key):sure?true:undefined;p.asks.push({key,row,mine,his:o.name+(this.kind==='items'&&o.code?' · '+o.code:''),why,ans,inFile:isNew.has(o.id)});return ans===true;};
  p.fresh=id=>isNew.add(id);
  /* the file says something else: shown side by side, used only when it was chosen */
  p.diff=(id,who,label,have,got,set)=>{const key=id+'|'+label;if(p.diffs.some(d=>d.key===key))return false;const on=this.use.has(key);p.diffs.push({key,who,label,have:String(have),got:String(got),on});if(on)set();return on;};
  this.kind==='items'?this.goods(s,recs,p,tell):this.people(s,recs,p,tell);
  if(p.apart.length)s.settings={...s.settings,notSame:[...new Set([...(s.settings.notSame||[]),...p.apart.map(x=>PRIV.pairKey(...x))])].slice(-4000)};
  return p;
},
/* codes for many new records: nextCode() for every row would be slow */
codes(s,t){let n=parseInt(nextCode(s,t).replace(/^\D+/,''),10);const used=new Set(codeGroups(t).flatMap(k=>(s[k]||[]).map(r=>String(r.code||'').toUpperCase())));
  return {used,next(){let c;do c=CODE_PREFIX[t]+String(n++).padStart(3,'0');while(used.has(c.toUpperCase()));used.add(c.toUpperCase());return c;}};},
/* phones and emails: the first good one is used; anything else goes to the notes, so nothing is lost */
phones(v){const good=[],bad=[];for(const x of String(v||'').split(/[\/,;\n|]| or /i).map(x=>x.trim()).filter(Boolean)){try{const n=phoneText(x.replace(/\s*(ext|x)\.?\s*\d+$/i,''));if(n&&!good.includes(n))good.push(n);}catch{bad.push(x);}}return {good,bad};},
mails(v){const all=String(v||'').replace(/mailto:/gi,'').split(/[\s\/,;|<>]+/).filter(Boolean), ok=x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x);return {good:all.filter(ok).map(x=>x.toLowerCase()),bad:all.filter(x=>!ok(x)&&(x.includes('@')||all.length===1))};},
people(s,recs,p,tell){
  const T=this.kind, vendor=T==='suppliers', byFirm=new Map(), touched=new Map(), sellers=salesmen(s), codes=this.codes(s,T), left={}, unknown=new Set(), at=now(), who=whoami(), box=vendor?'details':'notes';
  const book=PRIV.nameBook(), by={trn:new Map(),phone:new Map(),email:new Map()}, flat=!this.cols.includes('pphone'), flatMail=!this.cols.includes('pemail');
  const trnKey=v=>{const d=String(v||'').replace(/\D/g,'');return d.length===15?d:'';}, telKey=v=>{const d=PRIV.digits(v);return d.length>6?d:'';}, webKey=v=>String(v||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/+$/,'');
  const know=c=>{for(const [m,k] of [[by.trn,trnKey(c.trn)],[by.phone,telKey(c.phone)],[by.email,PRIV.lc(c.email)]])if(k&&!m.has(k))m.set(k,c);};
  for(const c of s[T]){const k=impFirm(c.name);if(k&&(!byFirm.has(k)||byFirm.get(k).active===false))byFirm.set(k,c);if(c.active!==false){book.add(c.name,c);know(c);}}
  for(const c of s[T])for(const a of c.aka||[]){const k=impFirm(a);if(k&&!byFirm.has(k))byFirm.set(k,c);}   // answered “Same” before: not asked again
  /* not found by the name: the same TRN, phone or email, or nearly the same name. Every one is asked about. */
  const other=(n,name,r,only,diff)=>{const seen=new Set(), list=[];
    const push=(c,why,sure)=>{if(c&&!seen.has(c)){seen.add(c);list.push([c,why,sure]);}};
    if(!only){push(by.trn.get(trnKey(r.trn)),'the same TRN',true);for(const t of this.phones(r.phone).good)push(by.phone.get(telKey(t)),'the same phone',true);for(const m of this.mails(r.email).good)push(by.email.get(m),'the same email',true);}
    for(const c of book.find(name).slice(0,5))push(c,'nearly the same name',false);
    for(const [c,why,sure] of list){if(p.ask(n,name,c,why,sure))return c;diff.push(c.id);}return null;};
  const seller=v=>{const k=PRIV.lc(v);return k&&(sellers.find(x=>PRIV.lc(x)===k)||sellers.find(x=>PRIV.lc(ownerLabel(x))===k))||'';};
  const off=vendor?/^(customer|contact$|project|driver|lead)/:/^(vendor|supplier|driver|lead)/;
  for(const {n,r} of recs){
    const type=impLow(r.type);
    if(off.test(type)){(left[r.type]||=[]).push(n);p.skipped++;continue;}
    let man=[r.first,r.last].filter(Boolean).join(' ')||r.full||'', company=r.parent||r.company||'', project=r.project||'', paddress=r.paddress||'';
    if(r.parent&&r.company&&impFirm(r.parent)!==impFirm(r.company)&&!man)man=r.company;   // Odoo: Name + Related Company
    const site=/^project|^vendor site/.test(type);if(site){project=r.full||project;man='';paddress=paddress||r.address||'';}
    if(man&&company&&contactLow(man)===contactLow(company))man='';
    const alone=!company&&!!man;if(alone){company=man;man='';}
    const id=impFirm(company)||impLow(company);
    if(!id){tell(n,'there is no company name, so this row is left out.');p.skipped++;continue;}
    const only=site||/contact$/.test(type)&&!!man||!!r.parent&&!!man;   // this line is about the person or the project, not about the company
    const diffIds=[];let c=byFirm.get(id);if(!c){c=other(n,company,r,only,diffIds);if(c){byFirm.set(id,c);c.aka=[...(c.aka||[]),company.slice(0,200)].slice(-30);}}const fresh=!c;
    if(fresh){
      c={id:key(),name:company.slice(0,200),code:codes.next(),phone:'',email:'',active:true,address:'',mapUrl:'',at,...(vendor?{supplies:[]}:{notes:'',addedAt:at}),createdBy:who,createdAt:at,editedBy:who,editedAt:at};
      if(!vendor){const own=seller(r.owner)||this.owner;if(own){c.owner=PRIV.lc(own);c.ownedAt=at;}}
      s[T].push(c);byFirm.set(id,c);p.added++;p.fresh(c.id);for(const d of diffIds)p.apart.push([d,c.id]);
    }
    if(!vendor&&r.owner&&!seller(r.owner)&&!unknown.has(r.owner)){unknown.add(r.owner);tell(n,'“'+r.owner+'” is not a salesman in AMBS, so the choice “New customers belong to” is used.');}
    let x=touched.get(c.id);if(!x){x={c,fresh,hit:false,open:fresh||!c[box]&&!r.type};touched.set(c.id,x);}
    const fill=(k,v,max)=>{v=String(v||'').trim().slice(0,max);if(v&&!c[k]){c[k]=v;x.hit=true;}}, remark=[];
    const ph=this.phones(r.phone), em=this.mails(r.email), pph=this.phones(r.pphone), pem=this.mails(r.pemail), mob=this.phones(r.mobile);
    const odd=(t,v,what)=>{const line=t+': '+v;if(!String(c[box]||'').includes(line)){remark.push(line);tell(n,'“'+v+'” is not a '+what+', so it goes to the notes of '+company+'.');}};
    for(const b of [...ph.bad,...pph.bad,...mob.bad])odd('Phone',b,'UAE phone number');
    for(const b of [...em.bad,...pem.bad])odd('Email',b,'correct email address');
    /* what the file says differently about this company. In a flat list the phone and email of a person's line belong to the person. */
    if(!only&&!fresh&&!x.fresh){
      const nums=[c.phone,c.mobile,...contactPeople(c).flatMap(q=>[q.phone,q.mobile])].map(telKey), mails=[c.email,...contactPeople(c).map(q=>q.email)].map(PRIV.lc), up=(label,have,got,set)=>{if(have&&got&&p.diff(c.id,c.name,label,have,got,set))x.hit=true;};
      if(!(man&&flat)&&ph.good.length&&!ph.good.some(t=>nums.includes(telKey(t))))up('Company phone',c.phone,ph.good[0],()=>c.phone=ph.good[0]);
      if(!(man&&flatMail)&&em.good.length&&!em.good.some(m=>mails.includes(m)))up('Company email',c.email,em.good[0],()=>c.email=em.good[0]);
      if(trnKey(r.trn)&&trnKey(r.trn)!==trnKey(c.trn))up('TRN',c.trn,r.trn,()=>c.trn=r.trn.slice(0,30));
      if(r.website&&webKey(r.website)!==webKey(c.website))up('Website',c.website,r.website,()=>c.website=r.website.slice(0,200));
      const a=impLow(c.address), b=impLow(r.address);if(a&&b&&!a.includes(b)&&!b.includes(a)&&impLow(c.street)!==b){const parts={street:r.address||'',street2:r.street2||'',city:r.city||'',state:r.state||'',zip:r.zip||'',country:r.country||c.country||''};up('Address',c.address,contactAddress(parts),()=>{for(const k in parts)c[k]=parts[k].slice(0,200);c.address=contactAddress(parts);});}
    }
    if(!only){
      fill('phone',ph.good[0]);fill('email',em.good[0],200);if(!man)fill('mobile',mob.good[0]);
      if(!c.address&&(r.address||r.city||r.state)){const parts={street:r.address||'',street2:r.street2||'',city:r.city||'',state:r.state||'',zip:r.zip||'',country:r.country||''};for(const k in parts)if(parts[k])c[k]=parts[k].slice(0,200);c.street??='';c.address=contactAddress(parts);x.hit=true;}
      else if(r.country&&!c.country&&fresh)c.country=r.country.slice(0,60);
      fill('website',r.website,200);fill('trn',r.trn,30);
      if(r.tags&&!vendor){const t=[...new Set([...(c.interests||[]),...r.tags.split(/[,;\n]/).map(t=>t.trim().slice(0,60)).filter(t=>t&&!/^(customer|contact|vendor|lead)$/i.test(t))])].slice(0,20);if(t.length>(c.interests||[]).length){c.interests=t;x.hit=true;}}
      for(const e of em.good.slice(1))remark.push('Email: '+e);for(const e of ph.good.slice(1))remark.push('Phone: '+e);
      if(fresh&&/^(no|false|0)$/i.test(r.active||''))c.active=false;
    }
    const text=String(r.notes||'').split('\n').filter(t=>!only||!/^Personal number:/.test(t)).join('\n').trim();if(text&&x.open)remark.unshift(text);   // notes somebody typed in AMBS stay as they are
    if(man){
      const list=contactPeople(c).map(q=>({...q})), low=contactLow(manName(man)), was=JSON.stringify(list);let q=list.find(q=>contactLow(manName(q.name))===low);
      /* "Ahmed" and "Ahmed Ali" with the same number or email are one person */
      if(!q){const tels=[...mob.good,...pph.good].map(telKey), mails=pem.good, kin=(a,b)=>contactLow(a).split(' ').some(w=>w.length>2&&contactLow(b).split(' ').some(v=>v===w||nearWord(w,v)));
        q=list.find(q=>(tels.length&&[q.mobile,q.phone].some(t=>t&&tels.includes(telKey(t)))||q.email&&mails.includes(PRIV.lc(q.email)))&&kin(manName(q.name),man));if(q)tell(n,'“'+man+'” has the number or email of '+manName(q.name)+' ('+c.name+'), so it is the same person.');}
      const knew=!!q&&!x.fresh;
      if(!q&&s.locations.some(l=>l.ownerId===c.id&&l.project&&contactLow(manName(l.contactName))===low))q={};   // already known from a project of this customer
      if(!q&&list.length>=50){tell(n,company+' already has 50 contacts, so '+man+' is left out.');}
      else{
        if(!q){q={name:man.slice(0,120),job:'',email:'',phone:''};list.push(q);p.people++;}
        const put=(k,v,max)=>{v=String(v||'').trim().slice(0,max);if(v&&!q[k])q[k]=v;};
        put('job',r.job,80);put('email',pem.good[0]||flatMail&&em.good[0],200);put('phone',pph.good[0]||flat&&ph.good[0]);put('mobile',mob.good[0]);
        if(knew&&q.name){const him=manName(q.name)+' · '+c.name, up=(label,have,got,eq,set)=>{if(have&&got&&!eq)p.diff(c.id+'|'+contactLow(manName(q.name)),him,label,have,got,set);};
          const hp=pph.good[0]||flat&&ph.good[0]||'', hm=pem.good[0]||flatMail&&em.good[0]||'', mo=mob.good[0]||'', his=[q.phone,q.mobile,c.phone].map(telKey);
          up('Job position',q.job,r.job,impLow(q.job)===impLow(r.job),()=>q.job=r.job.slice(0,80));up('Phone',q.phone,hp,his.includes(telKey(hp)),()=>q.phone=hp);
          up('Email',q.email,hm,[PRIV.lc(q.email),PRIV.lc(c.email)].includes(PRIV.lc(hm)),()=>q.email=hm);up('Personal number',q.mobile,mo,his.includes(telKey(mo)),()=>q.mobile=mo);}
        if(JSON.stringify(list)!==was){ctStore(c,list);x.hit=true;}
      }
    }else if(alone)fill('job',r.job,80);
    if(project&&!vendor&&!s.locations.some(l=>l.ownerType==='customers'&&l.ownerId===c.id&&contactLow(l.name)===contactLow(project))){
      s.locations.push({id:key(),name:project.slice(0,90),address:(paddress||c.address||r.city||project).slice(0,300),url:'',city:(site?r.city:'')||'',notes:'',lat:null,lng:null,stock:false,contactName:man.slice(0,120),contactPhone:man?pph.good[0]||ph.good[0]||'':site?ph.good[0]||'':'',consultant:'',project:true,active:true,delivery:true,ownerType:'customers',ownerId:c.id,at,createdBy:who,createdAt:at,editedBy:who,editedAt:at});p.sites++;x.hit=true;}
    if(fresh){book.add(c.name,c);}if(!only)know(c);
    const had=String(c[box]||''), more=remark.filter(t=>!had.includes(t));
    if(more.length){const next=[had,...more].filter(Boolean).join('\n').slice(0,4000);if(next!==had){c[box]=next;x.hit=true;}}
  }
  for(const [k,ns] of Object.entries(left))tell(0,stN(ns.length,'row')+' of the type “'+k+'” '+(ns.length===1?'is':'are')+' left out: '+(/^(driver|lead)/i.test(k)?'drivers and leads are not imported here.':vendor?'choose “Customers and contacts” in step 1 for them.':'choose “Vendors” in step 1 for them.'));
  for(const {c,fresh,hit} of touched.values()){if(!fresh){if(hit){p.filled++;c.at=at;c.editedBy=who;c.editedAt=at;}else p.same++;}
    p.list.push({st:fresh?'new':hit?'fill':'same',cells:[c.name,contactPeople(c).map(q=>manName(q.name)).slice(0,3).join(', '),c.phone||'',c.email||'',c.city||'']});}
},
goods(s,recs,p,tell){
  const byCode=new Map(), byName=new Map(), named=(name,x)=>{const k=impLow(name);byName.has(k)?byName.get(k).push(x):byName.set(k,[x]);}, seen=new Set(), codes={materials:this.codes(s,'materials'),parts:this.codes(s,'parts')}, at=now(), who=whoami();
  for(const t of ['variants','products','parts','materials'])for(const r of s[t]||[]){if(r.code)byCode.set(impLow(r.code),[t,r]);if(t!=='variants')named(r.name,[t,r]);}
  /* the same name is the same item, unless both have dimensions and these are different */
  const size=v=>impLow(v).replace(/(\d) mm\b/g,'$1').replace(/ /g,''), twin=(name,dim)=>(byName.get(impLow(name))||[]).find(([,o])=>o.active!==false&&(!size(dim)||!size(o.dimensions)||size(dim)===size(o.dimensions)));
  const isNew=new Set(), held=new Map();for(const b of stockRows(s))held.set(b.sku+'|'+b.location,b.qty);const store=get(s,'locations',this.place)||homeLocation(s);let noStore=false, sets=0, kept=0;
  for(const t of ['parts','materials'])for(const r of s[t]||[])for(const a of r.aka||[])if(!byCode.has(impLow(a)))byCode.set(impLow(a),[t,r]);   // another code of the same item, answered “Same” before
  for(const {n,r} of recs){
    const num=(v,what)=>{if(v==null)return null;const x=Number(String(v).replace(/aed|dhs?\.?|,|\s/gi,''));if(!Number.isFinite(x)||x<0){tell(n,'“'+v+'” is not a '+what+', so it stays empty.');return null;}return x;};
    const kind=impLow(r.type), t=/part|component/.test(kind)?'parts':/raw|material/.test(kind)?'materials':this.as;
    let hit=r.code?byCode.get(impLow(r.code)):twin(r.name,r.dimensions);const other=[];
    if(!hit&&r.code&&r.name){const o=twin(r.name,r.dimensions);if(o&&p.ask(n,r.name+' · '+r.code,o[1],'the same name, another code',true)){hit=o;o[1].aka=[...(o[1].aka||[]),r.code.slice(0,60)].slice(-30);byCode.set(impLow(r.code),o);}else if(o)other.push(o[1].id);}
    if(!hit&&/^(product|set|kit)/.test(kind)){sets++;p.skipped++;continue;}
    if(!hit&&!r.name){tell(n,(r.code?'the code '+r.code+' is not in AMBS and has no name':'there is no name')+', so this row is left out.');p.skipped++;continue;}
    const cost=num(r.cost,'price'), price=num(r.price,'price'), min=num(r.min,'quantity');let stock=num(r.stock,'quantity');
    if(hit){
      const [ht,o]=hit;if(seen.has(o.id)){tell(n,(r.code||r.name)+' is twice in this sheet. The first row is used.');p.skipped++;continue;}seen.add(o.id);
      let on=false;const fill=(k,v)=>{if(v!=null&&v!==''&&(o[k]==null||o[k]==='')){o[k]=v;on=true;}};
      if(ht==='materials'||ht==='parts'){fill('category',r.category?.slice(0,80));fill('dimensions',r.dimensions?.slice(0,200));fill('notes',r.notes?.slice(0,2000));fill('cost',cost==null?null:round2(cost));if(min&&o.reorderMin==null){o.reorderMin=o.reorderMax=min;on=true;}}
      if(ht!=='variants')fill('salesPrice',price==null?null:round2(price));
      const up=(label,have,got,eq,set)=>{if(have!=null&&have!==''&&got!=null&&got!==''&&!eq&&p.diff(o.id,o.name+(o.code?' · '+o.code:''),label,have,got,set))on=true;}, low=(a,b)=>impLow(a)===impLow(b);
      if(!isNew.has(o.id)){
        if(ht==='materials'||ht==='parts'){if(r.code&&r.name&&low(r.code,o.code))up('Name',o.name,r.name,low(o.name,r.name),()=>o.name=r.name.slice(0,200));
          up('Category',o.category,r.category,low(o.category,r.category),()=>o.category=r.category.slice(0,80));up('Dimensions',o.dimensions,r.dimensions,size(o.dimensions)===size(r.dimensions),()=>o.dimensions=r.dimensions.slice(0,200));
          up('Cost (AED)',o.cost,cost==null?null:round2(cost),Number(o.cost)===round2(cost||0),()=>o.cost=round2(cost));
          const u0=unit(r.unit).replace(/\.$/,''), u1=IMP_UNITS[u0]||u0;if(r.unit&&u1!==o.unit)tell(n,o.name+' is counted in '+o.unit+' in AMBS and in '+r.unit+' in the file. The unit stays '+o.unit+': check the quantities.');}
        if(ht!=='variants')up('Sales price (AED)',o.salesPrice,price==null?null:round2(price),Number(o.salesPrice)===round2(price||0),()=>o.salesPrice=round2(price));
        if(stock!=null&&store&&ht!=='products'&&!trackingOf(s,o.id)&&!(s.variants||[]).some(v=>v.partId===o.id)&&(measured(o.unit)||Number.isInteger(stock))){
          const have=held.get(o.id+'|'+store.id)||0, want=measured(o.unit)?roundMeasured(stock):stock;
          if(Math.abs(have-want)>EPS)up('Stock in '+locName(s,store.id),qfmt(have,o.unit),qfmt(want,o.unit),false,()=>{try{event(s,'import:'+o.id+':'+at,'Record Stock Adjustment',[{sku:o.id,location:store.id,delta:want-have}],'Stock from Excel · '+this.file);}catch(e){tell(n,o.name+': the stock could not be changed. '+e.message);}});
        }else if(stock)kept++;
      }
      if(on){p.filled++;o.at=at;o.editedBy=who;o.editedAt=at;}else p.same++;
      p.list.push({st:on?'fill':'same',cells:[o.name||r.name,o.code||'',o.unit||'',o.salesPrice!=null?nfmt(o.salesPrice,2):'','']});continue;
    }
    let u=unit(r.unit).replace(/\.$/,'');u=IMP_UNITS[u]||u||'PCS';if(!validUnit(u)){tell(n,'the unit “'+r.unit+'” is not possible, so PCS is used.');u='PCS';}
    const c=String(r.code||'').slice(0,60)||codes[t].next();for(const k in codes)codes[k].used.add(c.toUpperCase());
    const o={id:key(),code:c,name:r.name.slice(0,200),category:(r.category||'').slice(0,80),unit:u,dimensions:(r.dimensions||'').slice(0,200),source:t==='parts'?'Purchased':'',profileKey:'',active:true,notes:(r.notes||'').slice(0,2000),...(t==='materials'?{safety:0,bundle:0,stockLen:0,rateKg:0,ratePc:0}:{}),
      ...(cost!=null?{cost:round2(cost)}:{}),...(price!=null?{salesPrice:round2(price)}:{}),...(min?{reorderMin:min,reorderMax:min}:{}),at};
    add(s[t],o);byCode.set(impLow(c),[t,o]);named(o.name,[t,o]);seen.add(o.id);isNew.add(o.id);p.fresh(o.id);for(const d of other)p.apart.push([d,o.id]);p.added++;p[t]++;
    if(stock&&!store){noStore=true;stock=0;}
    if(stock&&!measured(u)&&!Number.isInteger(stock)){tell(n,r.stock+' '+u+' is not a whole number, so the stock stays empty.');stock=0;}
    if(stock)event(s,'opening:'+o.id,'Opening stock',[{sku:o.id,location:store.id,delta:measured(u)?roundMeasured(stock):stock}],'Initial stock · '+o.code);
    p.list.push({st:'new',cells:[o.name,o.code,o.unit,price!=null?nfmt(price,2):'',stock?nfmt(stock,3):'']});
  }
  if(sets)tell(0,stN(sets,'product')+' left out: a product is made of parts, so add it on the Products page.');
  if(kept)tell(0,'The stock of '+stN(kept,'item')+' with options or lot numbers stays as it is. Use Inventory › Correct for that.');
  if(noStore)tell(0,'There is no store yet, so the stock numbers are left out. First add one in Settings › Locations.');
}
};
