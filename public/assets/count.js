/* Utrkash stage 8 (Dec 2026): stock counted by two people (Inventory › Stock counts). The first person counts without seeing
   the quantity on record. Lines that differ are counted again by somebody else, who sees neither number. When the two counts agree
   that is the stock; when they do not, a Manager decides. A Manager then posts the differences as stock counts (Physical Stock
   Check), exactly like the count sheet. state.counts: {id,no,location,status:'Open'|'Done'|'Cancelled',lines,by,key,at,doneAt,doneBy}
   line: {sku, first:{qty,by,key,at}, sys (on record at the first count), diff, second:{...}, final, decided:{by,key,at}, eventId}.
   The rules that the server checks too are in rules.js. */
'use strict';
const Counts={
  tab:'',set(k){this.tab=k;App.render();},
  nextNo(s){return 'CNT/'+String((s.counts||[]).reduce((n,c)=>Math.max(n,+String(c.no).slice(4)||0),0)+1).padStart(5,'0');},
  // what the count waits for
  stage(c){
    if(c.status!=='Open')return c.status;
    if(c.lines.some(l=>!l.first))return 'First count';
    if(c.lines.some(l=>l.diff&&!l.second))return 'Second count';
    if(c.lines.some(l=>l.final==null))return 'Manager decides';
    return 'Ready to post';
  },
  find(s,id){const c=(s.counts||[]).find(x=>x.id===id);need(c,'This count no longer exists.');return c;},
  page(){
    const all=(state.counts||[]).slice().sort((a,b)=>String(b.at).localeCompare(String(a.at))), open=all.filter(c=>c.status==='Open');
    const list=this.tab==='done'?all.filter(c=>c.status!=='Open'):open;
    const tab=(k,l,n)=>`<button type="button" class="mv-tab${this.tab===k?' on':''}" onclick="Counts.set('${k}')">${esc(l)} <b>${n}</b></button>`;
    return head('Inventory',TITLES.counts,button('New count','Counts.start()','btn-primary','plus'))+
      note('Two people count: the first without seeing the quantity on record, the second only the lines that differ. A Manager decides when they do not agree and posts the differences.')+
      `<section class="card erp-table"><div class="mv-tabs">${tab('','Open',open.length)}${tab('done','Done',all.length-open.length)}</div>
      ${table(['Count','Where','Items','Waiting for','Started',''],list.map(c=>{const st=this.stage(c), a=escapeArg(c.id);
        return [`<b>${esc(c.no)}</b>`+openBtn(`Counts.view(${a})`),esc(locName(state,c.location)),esc(String(c.lines.length)),
          statusChip(st==='Done'?'ok':st==='Cancelled'?'':st==='Ready to post'||st==='Manager decides'?'warn':'info',st),esc(stamp(c.at)+' · '+c.by),`<div class="inv-acts">${this.next(c)}</div>`];}),
        this.tab?'No finished count yet.':'No count is open. Click “New count”.',list.map(c=>[c.no,locName(state,c.location),...c.lines.map(l=>labelOf(state,l.sku))].join(' ')))}</section>`;
  },
  // the one button of a count for the person looking at it
  next(c){
    const st=this.stage(c), a=escapeArg(c.id), me=meKey();
    if(st==='First count')return small('Count',`Counts.enter(${a})`);
    if(st==='Second count')return c.lines.some(l=>l.diff&&!l.second&&l.first.key!==me)?small('Count again',`Counts.enter(${a})`):'<span class="sub">Somebody else counts again</span>';
    if(st==='Manager decides')return canApprove()?small('Decide',`Counts.decide(${a})`):'<span class="sub">A Manager decides</span>';
    if(st==='Ready to post')return canApprove()?button('Post',`Counts.post(${a})`,'btn-sm btn-primary','check'):'<span class="sub">A Manager posts it</span>';
    return '';
  },
  start(){
    const locs=custody().filter(l=>!l.partnerId&&!l.qcReject);if(!locs.length)return toast('Add a store first.','warn');
    formModal('New count',`<div class="form-grid">${select('Where','location',locs.map(l=>[l.id,locName(state,l.id)]),homeLocation(state)?.id||locs[0].id)}
      ${searchable('Only this item (optional)','sku',pair(skus()),'',false)}</div>`+note('Without an item, every item with stock there is counted.'),async f=>{
      let no;
      await commit(s=>{
        const at=loc(s,valOf(f,'location')), sku=valOf(f,'sku');need(!at.partnerId,'Choose one of our stores.');
        const skuList=sku?[stockItem(s,sku).id]:[...new Set(stockRows(s).filter(r=>r.location===at.id&&r.qty>EPS).map(r=>r.sku))];
        need(skuList.length,'Nothing is in stock at '+locName(s,at.id)+'. Choose an item.');
        need(!(s.counts||[]).some(c=>c.status==='Open'&&c.location===at.id&&c.lines.some(l=>skuList.includes(l.sku))),'An open count of '+locName(s,at.id)+' already has these items.');
        no=this.nextNo(s);
        s.counts.push({id:key(),no,location:at.id,status:'Open',lines:skuList.sort((x,y)=>String(item(s,x)?.code).localeCompare(String(item(s,y)?.code),undefined,{numeric:true})).map(sku=>({sku})),by:whoami(),key:meKey(),at:now()});
      });
      return 'Count '+no+' started.';
    },{text:'Start count',page:false});
  },
  // the first count of every line, or the second count of the lines that differ: no number on record is shown
  enter(id){
    const c=this.find(state,id), first=this.stage(c)==='First count', me=meKey();
    const rows=c.lines.map((l,i)=>({l,i})).filter(({l})=>first?!l.first:l.diff&&!l.second&&l.first.key!==me);
    if(!rows.length)return toast(first?'Everything is counted.':'Somebody else counts these lines again.','warn');
    formModal((first?'Count · ':'Count again · ')+c.no,note('Count '+locName(state,c.location)+' and type what you see. '+(first?'The quantity on record is not shown.':'These lines differ from the record: count them again. The first count is not shown.'))+
      table(['Item','Counted'],rows.map(({l,i})=>[esc(labelOf(state,l.sku)),`<input class="inp" type="number" step="any" min="0" name="q${i}" aria-label="Counted quantity">`])),async f=>{
      const typed=rows.map(({l,i})=>({i,raw:valOf(f,'q'+i)})).filter(x=>x.raw!=='');
      need(typed.length,'Type at least one counted quantity.');
      await commit(s=>{const x=this.find(s,id);need(x.status==='Open'&&this.stage(x)===(first?'First count':'Second count'),'This count moved on. Open it again.');
        for(const {i,raw} of typed){const l=x.lines[i], it=stockItem(s,l.sku), n=qty(raw,'Counted quantity of '+it.code,true), who={qty:roundMeasured(n),by:whoami(),key:meKey(),at:now()};
          if(!measured(it.unit))need(Number.isSafeInteger(n),'Use a whole quantity for '+it.code+'.');
          if(first){need(!l.first,'Somebody already counted '+it.code+'.');l.first=who;l.sys=roundMeasured(availability(s,l.sku,x.location));l.diff=Math.abs(l.sys-who.qty)>EPS;if(!l.diff)l.final=who.qty;}
          else{need(l.diff&&!l.second,'Somebody already counted '+it.code+' again.');need(l.first.key!==meKey(),'Somebody else counts '+it.code+' again.');l.second=who;if(Math.abs(who.qty-l.first.qty)<EPS)l.final=who.qty;}}
      });
      const now2=this.find(state,id);return 'Saved · '+this.stage(now2)+(this.stage(now2)==='Second count'?': '+now2.lines.filter(l=>l.diff&&!l.second).length+' line(s) differ and are counted again by somebody else.':'.');
    },{text:'Save count',page:false});
  },
  // the two counts did not agree: a Manager types the quantity (a third count)
  decide(id){
    const c=this.find(state,id), rows=c.lines.map((l,i)=>({l,i})).filter(({l})=>l.final==null&&l.second);
    if(!rows.length)return;if(!canApprove())return toast('A Manager decides.','warn');
    formModal('Decide · '+c.no,note('The two counts do not agree. Count once more if needed and type the quantity that is right.')+
      table(['Item','On record','First count','Second count','Right quantity'],rows.map(({l,i})=>{const u=item(state,l.sku)?.unit;return [labelOf(state,l.sku),qfmt(l.sys,u),qfmt(l.first.qty,u)+' · '+l.first.by,qfmt(l.second.qty,u)+' · '+l.second.by].map(esc).concat(`<input class="inp" type="number" step="any" min="0" name="q${i}" aria-label="Right quantity">`);})),async f=>{
      await commit(s=>{const x=this.find(s,id);need(canApprove(),'A Manager decides.');
        for(const {i} of rows){const l=x.lines[i], raw=valOf(f,'q'+i);need(raw!=='','Type the right quantity of '+labelOf(s,l.sku)+'.');need(l.final==null,'This count moved on. Open it again.');
          l.final=roundMeasured(qty(raw,'Quantity',true));l.decided={by:whoami(),key:meKey(),at:now()};}});
      return 'Decided. Post the count to correct the stock.';
    },{text:'Save',page:false});
  },
  post(id){
    const c=this.find(state,id), moves=c.lines.filter(l=>Math.abs(l.final-l.sys)>EPS);
    approval('Post '+c.no,moves.length?moves.length+' item(s) are corrected to what was counted ('+moves.map(l=>labelOf(state,l.sku)+' '+qfmt(l.sys)+' → '+qfmt(l.final)).join(', ')+'). Movements since the first count stay as they are.':'Every line agrees with the record: nothing moves.',s=>{
      const x=this.find(s,id);need(canApprove(),'A Manager posts the count.');need(this.stage(x)==='Ready to post','This count is not ready.');
      for(const l of x.lines){const delta=roundMeasured(l.final-l.sys);if(Math.abs(delta)<EPS)continue;
        const eid=key(), lines=[{sku:l.sku,location:x.location,delta}];
        event(s,eid,'Physical Stock Check',lines,x.no+' · counted by two people');
        Object.assign(get(s,'events',eid),stockEventContext(s,lines),{physicalCount:l.final,systemCount:l.sys,reference:x.no});l.eventId=eid;}
      Object.assign(x,{status:'Done',doneAt:now(),doneBy:whoami(),doneKey:meKey()});
    },'Post');
  },
  cancel(id){approval('Cancel count','The count is closed without changing the stock.',s=>{const x=this.find(s,id);need(x.status==='Open','This count is closed.');need(canApprove()||x.key===meKey(),'Only the person who started it or a Manager cancels a count.');Object.assign(x,{status:'Cancelled',doneAt:now(),doneBy:whoami()});},'Cancel count');},
  view(id){
    const c=this.find(state,id), boss=canApprove(), st=this.stage(c), show=boss&&st!=='First count';
    infoModal(c.no+' · '+locName(state,c.location),kv([['Waiting for',st],['Started',stamp(c.at)+' · '+c.by],['Done',c.doneAt?stamp(c.doneAt)+' · '+c.doneBy:'']])+
      table(['Item','First count','Second count',...(show?['On record','Result']:[])],c.lines.map(l=>{const u=item(state,l.sku)?.unit, who=x=>x?qfmt(x.qty,u)+' · '+x.by:'—';
        return [labelOf(state,l.sku),show||c.status!=='Open'?who(l.first):l.first?'Counted · '+l.first.by:'—',show||c.status!=='Open'?who(l.second):l.second?'Counted · '+l.second.by:l.diff?'To count again':'—',
          ...(show?[qfmt(l.sys,u),l.final==null?'—':qfmt(l.final,u)+(l.decided?' · decided by '+l.decided.by:'')]:[])].map(esc);}))+
      actionGroup(this.next(c),c.status==='Open'&&(boss||c.key===meKey())?dangerSmall('Cancel count',`closeModal();Counts.cancel(${escapeArg(c.id)})`):''));
  }
};
