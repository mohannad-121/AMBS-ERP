/* Utrkash stage 11 (Dec 2026): the piece register (Inventory › Piece register) for long pieces such as tubes and bars, and the
   import of an offline scanner. Every piece has its own mark, item, lot, drawing revision, place and length in mm, and starts in
   Inspect. A Manager passes it (Released) or it is held (Hold, quarantine). A cut makes the part and the off-cut as new pieces (what is
   lost in the saw is kept on the piece); two pieces can be joined. Recall follows a mark or a lot forward and back. This register is
   a physical log next to the stock: it moves no stock and no money.
   state.marks: {id,mark,sku,lot,drawing,location,len,ref,status,parents,cut:{part,loss,remnant},log:[{at,by,key,what,note}],by,key,at}
   state.scans: {id:'r:'+read id,read,mark (piece id),station,time,by,at} from the scanner buffer (read id · station · mark · time).
   The rules the server checks too are in rules.js. */
'use strict';
const MARK_OK=/^[A-Z0-9][A-Z0-9._/-]{0,39}$/;
const MARK_STATES={Inspect:'info',Released:'ok',Hold:'bad',Cut:'',Joined:'',Dispatched:'',Scrapped:''};
const Marks={
  tab:'',set(k){this.tab=k;App.render();},
  find(s,id){const m=(s.marks||[]).find(x=>x.id===id);need(m,'This piece no longer exists.');return m;},
  byMark:(s,code)=>(s.marks||[]).find(x=>x.mark===String(code||'').trim().toUpperCase()),
  log(m,what,note=''){m.log=[...(m.log||[]),{at:now(),by:whoami(),key:meKey(),what,...(note?{note:String(note).slice(0,200)}:{})}];},
  page(){
    const all=(state.marks||[]), live=all.filter(m=>['Inspect','Released','Hold'].includes(m.status));
    const list=this.tab==='all'?all:this.tab==='inspect'?all.filter(m=>m.status==='Inspect'||m.status==='Hold'):live;
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Marks.set('${k}')">${esc(l)} <b>${n}</b></button>`;
    return head('Inventory',TITLES.marks,button('Register piece','Marks.edit()','btn-primary','plus'))+
      `<div class="yd-head">${Pieces.box()}${small('Scanner import','Marks.scan()')}${small('Recall','Marks.recallAsk()')}</div>`+
      `<section class="card erp-table"><div class="mv-tabs">${tab('','In the yard',live.length)}${tab('inspect','To inspect or held',all.filter(m=>m.status==='Inspect'||m.status==='Hold').length)}${tab('all','All',all.length)}</div>
      ${table(['Mark','Item','Lot · drawing','Length','Where','Status',''],list.slice().sort((a,b)=>String(b.at).localeCompare(String(a.at))).map(m=>[`<b class="mono">${esc(m.mark)}</b>`+openBtn(`Marks.view(${escapeArg(m.id)})`),
        esc(labelOf(state,m.sku)),esc([m.lot,m.drawing&&'rev '+m.drawing].filter(Boolean).join(' · ')||'—'),esc(nfmt(m.len,0)+' mm'),esc(locName(state,m.location)),statusChip(MARK_STATES[m.status]||'',m.status),
        `<div class="inv-acts">${this.next(m)}</div>`]),this.tab?'Nothing here.':'No piece registered. Click “Register piece”.',list.map(m=>[m.mark,m.lot,m.drawing,labelOf(state,m.sku),m.ref].join(' ')))}</section>`;
  },
  next(m){const a=escapeArg(m.id);
    if(m.status==='Inspect')return canApprove()?small('Pass',`Marks.pass(${a})`)+small('Hold',`Marks.hold(${a})`):'<span class="sub">To inspect</span>';
    if(m.status==='Hold')return canApprove()?small('Pass',`Marks.pass(${a})`)+small('Scrap',`Marks.scrap(${a})`):'<span class="sub">Held</span>';
    if(m.status==='Released')return small('Cut',`Marks.cut(${a})`)+small('Dispatch',`Marks.dispatch(${a})`);
    if(m.status==='Dispatched')return small('Returned',`Marks.back(${a})`);
    return '';},
  edit(){
    const stores=custody().filter(l=>!l.partnerId&&!l.qcReject);if(!stores.length)return toast('Add a store first.','warn');
    formModal('Register piece',`<div class="form-grid">${input('Mark (as on the piece)','mark','',{required:true,extra:'maxlength="40" autocomplete="off" placeholder="e.g. A12 or the scanned barcode"'})}${searchable('Item','sku',pair(skus()),'')}
      ${input('Lot / heat (optional)','lot','',{extra:'maxlength="60"'})}${input('Drawing revision (optional)','drawing','',{extra:'maxlength="20" placeholder="e.g. B"'})}
      ${number('Length (mm)','len','',1,1)}${select('Where (store or bin)','location',stores.map(l=>[l.id,locName(state,l.id)]),homeLocation(state)?.id||stores[0].id)}
      ${input('Order or transfer number (optional)','ref','',{extra:'maxlength="40"'})}</div>`+note('A new piece is in Inspect until a Manager passes it.'),async f=>{
      const mark=valOf(f,'mark').trim().toUpperCase(), len=whole(valOf(f,'len'),'Length (mm)');
      need(MARK_OK.test(mark),'Use letters, digits and . _ / - for the mark (up to 40).');need(len>0,'Type the length in mm.');
      await commit(s=>{need(!this.byMark(s,mark),'Mark '+mark+' is already registered.');const it=stockItem(s,valOf(f,'sku')), at=loc(s,valOf(f,'location'));
        const m={id:key(),mark,sku:it.id,lot:valOf(f,'lot').trim().slice(0,60),drawing:valOf(f,'drawing').trim().slice(0,20),location:at.id,len,ref:valOf(f,'ref').trim().slice(0,40),status:'Inspect',parents:[],log:[],by:whoami(),key:meKey(),at:now()};
        this.log(m,'Registered');s.marks.push(m);});
      return 'Piece '+mark+' registered.';
    },{text:'Register',page:false});
  },
  pass(id){approval('Pass the inspection','The piece can be cut, joined and dispatched.',s=>{const m=this.find(s,id);need(['Inspect','Hold'].includes(m.status),'This piece is not waiting for inspection.');
    need(canApprove(),'A Manager passes a piece.');m.status='Released';this.log(m,'Passed');},'Pass');},
  hold(id){this.why(id,'Hold (quarantine)','What is wrong?',(m,why)=>{need(['Inspect','Released'].includes(m.status),'This piece cannot be held now.');m.status='Hold';this.log(m,'Held',why);});},
  scrap(id){this.why(id,'Scrap','Why?',(m,why)=>{need(['Inspect','Released','Hold'].includes(m.status),'This piece cannot be scrapped now.');m.status='Scrapped';this.log(m,'Scrapped',why);});},
  dispatch(id){this.why(id,'Dispatch','Delivery note or trip number',(m,why)=>{need(m.status==='Released','Only a passed piece leaves.');m.status='Dispatched';this.log(m,'Dispatched',why);});},
  back(id){this.why(id,'Returned by the customer','Why is it back?',(m,why)=>{need(m.status==='Dispatched','This piece was not dispatched.');m.status='Inspect';this.log(m,'Returned',why);});},
  why(id,title,label,apply){formModal(title,`<div class="form-grid">${input(label,'why','',{full:true,required:true,extra:'maxlength="200"'})}</div>`,async f=>{
    const why=valOf(f,'why').trim();need(why,'Fill in “'+label+'”.');await commit(s=>apply(this.find(s,id),why));return 'Saved.';},{text:title.split(' (')[0],page:false});},
  // a cut: the part, what the saw takes and the off-cut; part and off-cut get new marks and are inspected again
  cut(id){
    const m=this.find(state,id);
    formModal('Cut '+m.mark+' · '+nfmt(m.len,0)+' mm',`<div class="form-grid">${number('Part length (mm)','part','',1,1)}${number('Lost in the cut (mm)','loss',3,0,1)}
      ${input('Mark of the part','pm',m.mark+'-1',{extra:'maxlength="40"'})}${input('Mark of the off-cut','rm',m.mark+'-2',{extra:'maxlength="40"'})}</div>`+note('The off-cut is what is left. Under 1 mm nothing is kept.'),async f=>{
      const part=whole(valOf(f,'part'),'Part length'), loss=whole(valOf(f,'loss')||0,'Lost in the cut',true), rest=m.len-part-loss, pm=valOf(f,'pm').trim().toUpperCase(), rm=valOf(f,'rm').trim().toUpperCase();
      need(part>0&&rest>=0,'The part and the cut are longer than the piece ('+nfmt(m.len,0)+' mm).');need(MARK_OK.test(pm)&&(!rest||MARK_OK.test(rm))&&pm!==rm,'Give the part and the off-cut two different marks.');
      await commit(s=>{const x=this.find(s,id);need(x.status==='Released','Only a passed piece is cut.');
        for(const c of [pm,...(rest?[rm]:[])])need(!this.byMark(s,c),'Mark '+c+' is already registered.');
        const kid=(mark,len,what)=>{const k={id:key(),mark,sku:x.sku,lot:x.lot,drawing:x.drawing,location:x.location,len,ref:x.ref,status:'Inspect',parents:[x.id],log:[],by:whoami(),key:meKey(),at:now()};this.log(k,what+' of '+x.mark);s.marks.push(k);};
        kid(pm,part,'Cut');if(rest)kid(rm,rest,'Off-cut');x.status='Cut';x.cut={part,loss,remnant:rest};this.log(x,'Cut','part '+part+' mm · lost '+loss+' mm'+(rest?' · off-cut '+rest+' mm':''));});
      return 'Cut: '+pm+(rest?' and '+rm:'')+' wait for inspection.';
    },{text:'Cut',page:false});
  },
  join(id){
    const m=this.find(state,id), others=(state.marks||[]).filter(x=>x.status==='Released'&&x.sku===m.sku&&x.id!==id);
    if(!others.length)return toast('No other passed piece of this item to join.','warn');
    formModal('Join '+m.mark,`<div class="form-grid">${select('Join with','other',others.map(x=>[x.id,x.mark+' · '+nfmt(x.len,0)+' mm']),others[0].id)}${input('Mark of the joined piece','nm',m.mark+'-J',{required:true,extra:'maxlength="40"'})}</div>`+note('Only for pieces welded or joined end to end without loss: the length is the two lengths together.'),async f=>{
      const nm=valOf(f,'nm').trim().toUpperCase();need(MARK_OK.test(nm),'Use letters, digits and . _ / - for the mark.');
      await commit(s=>{const a=this.find(s,id), b=this.find(s,valOf(f,'other'));need(a.status==='Released'&&b.status==='Released'&&a.sku===b.sku,'Only two passed pieces of the same item are joined.');need(!this.byMark(s,nm),'Mark '+nm+' is already registered.');
        const k={id:key(),mark:nm,sku:a.sku,lot:[a.lot,b.lot].filter(Boolean).join('+').slice(0,60),drawing:a.drawing,location:a.location,len:a.len+b.len,ref:a.ref,status:'Inspect',parents:[a.id,b.id],log:[],by:whoami(),key:meKey(),at:now()};
        this.log(k,'Joined from '+a.mark+' and '+b.mark);s.marks.push(k);for(const x of [a,b]){x.status='Joined';this.log(x,'Joined into '+nm);}});
      return 'Joined: '+nm+' waits for inspection.';
    },{text:'Join',page:false});
  },
  move(id){const m=this.find(state,id), stores=custody().filter(l=>!l.partnerId&&!l.qcReject);
    formModal('Move '+m.mark,`<div class="form-grid">${select('To','location',stores.map(l=>[l.id,locName(state,l.id)]),m.location)}</div>`,async f=>{
      await commit(s=>{const x=this.find(s,id), to=loc(s,valOf(f,'location'));need(['Inspect','Released','Hold'].includes(x.status),'This piece is not in the yard.');if(to.id!==x.location){this.log(x,'Moved',locName(s,x.location)+' → '+locName(s,to.id));x.location=to.id;}});return 'Moved.';},{text:'Move',page:false});},
  // forward and back from one piece: its parents up to the first piece, its children down to what was dispatched
  tree(s,m){const up=[], down=[], seen=new Set([m.id]), by=id=>(s.marks||[]).find(x=>x.id===id);
    const climb=x=>{for(const p of x.parents||[]){const q=by(p);if(q&&!seen.has(q.id)){seen.add(q.id);up.push(q);climb(q);}}};
    const fall=x=>{for(const k of (s.marks||[]).filter(y=>(y.parents||[]).includes(x.id))){if(!seen.has(k.id)){seen.add(k.id);down.push(k);fall(k);}}};
    climb(m);fall(m);return {up,down};},
  recallAsk(){formModal('Recall',`<div class="form-grid">${input('Mark or lot','q','',{required:true,extra:'autocomplete="off"'})}</div>`,async f=>{this.recall(valOf(f,'q'));},{text:'Find',page:false});},
  recall(q){
    const v=String(q||'').trim().toUpperCase(), hit=(state.marks||[]).filter(m=>m.mark===v||String(m.lot||'').toUpperCase()===v||String(m.lot||'').toUpperCase().split('+').includes(v));
    if(!hit.length)return toast('No piece has the mark or lot “'+v+'”.','warn');
    const all=new Map();for(const m of hit){all.set(m.id,m);const t=this.tree(state,m);for(const x of [...t.up,...t.down])all.set(x.id,x);}
    const out=[...all.values()].filter(m=>m.status==='Dispatched').map(m=>m.mark+' · '+((m.log||[]).filter(l=>l.what==='Dispatched').at(-1)?.note||''));
    infoModal('Recall · '+v,note(out.length?out.length+' piece(s) of this left with: '+out.join(', ')+'.':'Nothing of this was dispatched.',out.length?'warn':'')+
      table(['Mark','Item','Lot','Length','Status','Where'],[...all.values()].map(m=>[`<b class="mono">${esc(m.mark)}</b>`+openBtn(`closeModal();Marks.view(${escapeArg(m.id)})`),esc(labelOf(state,m.sku)),esc(m.lot||'—'),esc(nfmt(m.len,0)+' mm'),statusChip(MARK_STATES[m.status]||'',m.status),esc(locName(state,m.location))])));
  },
  view(id){
    const m=this.find(state,id), t=this.tree(state,m), a=escapeArg(m.id), scans=(state.scans||[]).filter(x=>x.mark===m.id);
    infoModal('Piece '+m.mark,kv([['Item',labelOf(state,m.sku)],['Status',m.status],['Length',nfmt(m.len,0)+' mm'],['Lot',m.lot],['Drawing revision',m.drawing],['Where',locName(state,m.location)],['Order / transfer',m.ref],
        ['Cut',m.cut?'part '+m.cut.part+' mm · lost '+m.cut.loss+' mm · off-cut '+m.cut.remnant+' mm':''],['Made from',t.up.map(x=>x.mark).join(', ')],['Made into',t.down.map(x=>x.mark).join(', ')]])+
      panel('History',table(['When','What','Note','Who'],(m.log||[]).slice().reverse().map(l=>[stamp(l.at),l.what,l.note||'',l.by].map(esc))))+
      (scans.length?panel('Scanned at stations',textTable(['Time','Station','Read'],scans.map(x=>[stamp(x.time),x.station,x.read]))):'')+
      actionGroup(this.next(m),m.status==='Released'?small('Join',`closeModal();Marks.join(${a})`):'',['Inspect','Released','Hold'].includes(m.status)?small('Move',`closeModal();Marks.move(${a})`):'',
        small('Label',`Marks.label(${a})`),['Inspect','Released'].includes(m.status)&&!canApprove()?small('Hold',`Marks.hold(${a})`):''));
  },
  label(id){const m=this.find(state,id);if(!/^[\x20-\x7e]+$/.test(m.mark))return toast('This mark cannot be printed as a barcode.','warn');
    Pieces.pdf([{sku:m.sku,lot:m.mark,qty:m.len/1000,where:new Map([[m.location,1]]),first:{at:m.at}}],'label');},
  /* scanner import: the buffer of an offline scanner, one read per line: read id · station · mark · time (tab or ;). One wrong
     line refuses the whole batch: a read id seen before, the same mark twice at one station, an unknown or unreleased piece. */
  scan(){
    formModal('Scanner import',`<div class="form-grid"><div class="field full"><label>Paste the scanner buffer: read id, station, mark, time (with the time zone)</label>
      <textarea class="inp mono" name="buf" rows="8" placeholder="SHIFT2-1&#9;Drill&#9;A12&#9;2026-12-21T09:30:00+04:00"></textarea></div></div>`+note('Keep the buffer on the scanner until AMBS says it is saved.'),async f=>{
      const rows=this.parse(String(f.elements.buf.value||''));
      await commit(s=>{const done=this.check(s,rows);for(const r of done){s.scans.push(r.rec);const m=this.find(s,r.rec.mark);this.log(m,'Scanned at '+r.rec.station,r.rec.read);}});
      return rows.length+' read'+(rows.length===1?'':'s')+' saved.';
    },{text:'Import',page:false});
  },
  parse(text){
    const rows=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map((x,i)=>{const c=x.split(/\t|;/).map(y=>y.trim());
      need(c.length===4,'Line '+(i+1)+': four columns are needed (read id, station, mark, time).');return {n:i+1,read:c[0],station:c[1],mark:c[2].toUpperCase(),time:c[3]};});
    need(rows.length,'Paste the scanner buffer.');need(rows.length<=2000,'At most 2000 reads at once.');return rows;
  },
  check(s,rows){
    const seen=new Set((s.scans||[]).map(x=>x.read)), at=new Set((s.scans||[]).map(x=>x.mark+'|'+x.station.toLowerCase()));
    return rows.map(r=>{
      need(/^[A-Za-z0-9_.:-]{1,80}$/.test(r.read),'Line '+r.n+': the read id “'+r.read+'” has signs that are not allowed.');
      need(!seen.has(r.read),'Line '+r.n+': read '+r.read+' was imported before.');seen.add(r.read);
      need(r.station&&r.station.length<=60,'Line '+r.n+': the station is missing.');
      need(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(r.time)&&!isNaN(Date.parse(r.time)),'Line '+r.n+': write the time with its time zone, e.g. 2026-12-21T09:30:00+04:00.');
      const m=this.byMark(s,r.mark);need(m,'Line '+r.n+': no piece has the mark '+r.mark+'.');need(m.status==='Released','Line '+r.n+': '+r.mark+' is '+m.status.toLowerCase()+', not passed.');
      const k=m.id+'|'+r.station.toLowerCase();need(!at.has(k),'Line '+r.n+': '+r.mark+' was already scanned at '+r.station+'.');at.add(k);
      return {rec:{id:'r:'+r.read,read:r.read,mark:m.id,station:r.station,time:new Date(r.time).toISOString(),by:whoami(),at:now()}};
    });
  }
};
