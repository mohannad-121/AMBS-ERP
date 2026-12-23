/* Utrkash stage 9 (Dec 2026): approval checklists (Overview › Checklists). An administrator makes a checklist for one action:
   confirming a purchase, receiving goods, delivering an order, confirming a vendor bill or finishing a production order. Its steps
   are ticked on the document; a step marked Manager is ticked by a Manager. The action is refused until every step is ticked, and
   then uses the checklist up: the next receipt or delivery starts a new one. Templates live in settings.flows; the rules (and the
   server's check) are in rules.js. */
'use strict';
const FLOW_CLS={purchase:['Confirm a purchase','purchases'],receipt:['Receive goods','purchases'],delivery:['Deliver to a customer','sales'],
  bill:['Confirm a vendor bill','bill'],production:['Finish a production order','orders']};
const Flow={
  list:(s=state)=>s.settings?.flows||[],
  // the document of a panel: purchases / sales / orders by id, a bill by purchase and bill id
  doc(s,t,id,bid){
    if(t==='bill'){const b=get(s,'purchases',id)?.bills?.find(x=>x.id===bid);need(b,'This bill no longer exists.');return b;}
    const r=get(s,t,id);need(r,'This record no longer exists.');return r;
  },
  page(){
    const admin=isAdmin(), all=this.list();
    return head('Overview',TITLES.flows,admin?button('New checklist','Flow.edit()','btn-primary','plus'):'')+
      note('A checklist must be finished on the document before the action it protects. Steps marked Manager are ticked by a Manager. '+(admin?'':'An administrator makes the checklists.'))+
      `<section class="card erp-table">${table(['Checklist','Protects','Steps','',''],all.map(f=>[`<b>${esc(f.name)}</b><div class="sub">version ${esc(String(f.rev||1))}</div>`,esc(FLOW_CLS[f.cls]?.[0]||f.cls),
        f.steps.map((st,i)=>esc((i+1)+'. '+st.t)+(st.mgr?' '+statusChip('warn','Manager'):'')).join('<br>'),statusChip(f.on?'ok':'',f.on?'In use':'Off'),
        admin?`<div class="inv-acts">${small('Edit',`Flow.edit(${escapeArg(f.id)})`)}${small(f.on?'Switch off':'Switch on',`Flow.toggle(${escapeArg(f.id)})`)}${small('Remove',`Flow.remove(${escapeArg(f.id)})`)}</div>`:'']),
        'No checklist yet.'+(admin?' Click “New checklist”.':''))}</section>`;
  },
  edit(id){
    if(!isAdmin())return toast('Only an administrator makes checklists.','warn');
    const f=this.list().find(x=>x.id===id);
    formModal(f?'Edit checklist':'New checklist',`<div class="form-grid">${input('Name','name',f?.name||'',{required:true,extra:'maxlength="80" placeholder="e.g. Purchase check"'})}
      ${select('It must be finished before you','cls',Object.entries(FLOW_CLS).map(([k,v])=>[k,v[0]]),f?.cls||'purchase')}
      <div class="field full"><label>Steps, one per line. Start a line with “Manager:” when a Manager ticks it.</label><textarea class="inp" name="steps" rows="6" maxlength="3000" placeholder="Vendor and price checked&#10;Manager: Cost approved">${esc((f?.steps||[]).map(st=>(st.mgr?'Manager: ':'')+st.t).join('\n'))}</textarea></div></div>`+
      note('One checklist is in use per action. Documents that already started a checklist keep their steps; the change applies to the next one.'),async v=>{
      const name=valOf(v,'name').trim().slice(0,80), cls=valOf(v,'cls');
      const steps=String(v.elements.steps.value||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30).map(x=>{const mgr=/^manager\s*:/i.test(x);return {t:(mgr?x.replace(/^manager\s*:\s*/i,''):x).slice(0,160),mgr};}).filter(x=>x.t);
      need(name,'Give the checklist a name.');need(FLOW_CLS[cls],'Choose what it protects.');need(steps.length,'Write at least one step.');
      await commit(s=>{const list=s.settings.flows=[...(s.settings.flows||[])], old=list.find(x=>x.id===id);
        const keep=old&&old.steps.length===steps.length&&old.steps.every((x,i)=>x.t===steps[i].t&&!!x.mgr===steps[i].mgr);
        const row={id:old?.id||key(),name,cls,on:old?old.on:true,rev:keep?old.rev||1:(old?.rev||0)+1,steps:steps.map((x,i)=>({id:keep?old.steps[i].id:key(),t:x.t,mgr:x.mgr}))};
        if(row.on)for(const x of list)if(x.cls===cls&&x.id!==row.id)x.on=false;   // one checklist in use per action
        if(old)Object.assign(old,row);else list.push(row);});
      return 'Checklist saved.';
    },{text:'Save',page:false});
  },
  toggle(id){commit(s=>{const list=s.settings.flows||[], f=list.find(x=>x.id===id);need(f,'This checklist no longer exists.');f.on=!f.on;if(f.on)for(const x of list)if(x.cls===f.cls&&x.id!==id)x.on=false;});},
  remove(id){approval('Remove checklist','Documents that already started it keep their ticks; new documents no longer need it.',s=>{s.settings.flows=(s.settings.flows||[]).filter(x=>x.id!==id);},'Remove');},
  args:(t,r,p)=>t==='bill'?`'bill',${escapeArg(p.id)},${escapeArg(r.id)}`:`${escapeArg(t)},${escapeArg(r.id)}`,
  panel(t,r,cls,p){
    const tpl=AMBS_RULES.flowTpl(state,cls), run=r.runs?.[cls], a=this.args(t,r,p)+','+escapeArg(cls);
    if(!tpl&&(!run||run.usedAt))return '';
    if(run?.usedAt)return panel('Checklist · '+run.name,`<p>${statusChip('ok','Finished and used '+stamp(run.usedAt))}</p>`+
      `<div class="inv-acts">${tpl?small('Start the next one',`Flow.again(${a})`):''}</div>`);
    const live=run||{name:tpl.name,steps:tpl.steps,ticks:{}}, done=live.steps.filter(st=>live.ticks?.[st.id]).length;
    return panel('Checklist · '+live.name,`<p>${done===live.steps.length?statusChip('ok','Finished: you can '+AMBS_RULES.FLOW[cls]):statusChip('warn',done+' of '+live.steps.length+' done · needed before you '+AMBS_RULES.FLOW[cls])}</p>`+
      table(['Step','Done'],live.steps.map(st=>{const x=live.ticks?.[st.id];
        return [esc(st.t)+(st.mgr?' '+statusChip('warn','Manager'):''),x?esc('✓ '+x.by+' · '+stamp(x.at)):st.mgr&&!canApprove()?'<span class="sub">A Manager ticks this</span>':small('Done',`Flow.tick(${a},${escapeArg(st.id)})`)];}))+
      (run&&done&&canApprove()?`<div class="inv-acts">${small('Start again',`Flow.again(${a})`)}</div>`:'')+
      (run?.restarts?.length?`<p class="sub">${esc('Started again '+run.restarts.length+'× · last by '+run.restarts.at(-1).by+(run.restarts.at(-1).why?': '+run.restarts.at(-1).why:''))}</p>`:''));
  },
  tick(t,id,bid,cls,step){
    if(t!=='bill'){step=cls;cls=bid;bid='';}
    return commit(s=>{const r=this.doc(s,t,id,bid), tpl=AMBS_RULES.flowTpl(s,cls);
      r.runs={...(r.runs||{})};
      let run=r.runs[cls];
      if(!run){need(tpl,'This checklist is no longer in use.');run=r.runs[cls]={tid:tpl.id,rev:tpl.rev||1,name:tpl.name,steps:structuredClone(tpl.steps),ticks:{}};}
      need(!run.usedAt,'This checklist was used. Start the next one.');
      const st=run.steps.find(x=>x.id===step);need(st,'This step no longer exists.');need(!run.ticks[step],'Somebody already ticked this step.');
      need(!st.mgr||canApprove(),'A Manager ticks this step.');
      run.ticks={...run.ticks,[step]:{by:whoami(),key:meKey(),at:now()}};
    }).then(()=>flowReopen(t,id,bid));
  },
  // after use: a new checklist for the next receipt or delivery; before: a Manager starts it again with the reason (rework)
  again(t,id,bid,cls){
    if(t!=='bill'){cls=bid;bid='';}
    const r=this.doc(state,t,id,bid), used=!!r.runs?.[cls]?.usedAt;
    const go=async why=>{await commit(s=>{const x=this.doc(s,t,id,bid), tpl=AMBS_RULES.flowTpl(s,cls), old=x.runs?.[cls];need(tpl,'This checklist is no longer in use.');
      need(old&&(old.usedAt||canApprove()),'Only a Manager starts a checklist again.');
      x.runs={...(x.runs||{}),[cls]:{tid:tpl.id,rev:tpl.rev||1,name:tpl.name,steps:structuredClone(tpl.steps),ticks:{},restarts:[...(old.restarts||[]),{by:whoami(),key:meKey(),at:now(),why}]}};});flowReopen(t,id,bid);};
    if(used)return go('');
    formModal('Start the checklist again',`<div class="form-grid">${input('Why? (rework)','why','',{full:true,required:true,extra:'maxlength="200"'})}</div>`+note('The ticks are cleared; the earlier ones stay in the history.'),async f=>{
      const why=valOf(f,'why').trim().slice(0,200);need(why,'Write why it starts again.');await go(why);return 'Started again.';},{text:'Start again',page:false});
  }
};
function flowPanels(t,r,p){
  if(!r||isSalesman())return '';
  const cls=t==='purchases'?['purchase','receipt']:t==='bill'?['bill']:t==='sales'?['delivery']:['production'];
  return cls.filter(c=>c!=='purchase'||r.status==='Draft'||r.runs?.purchase).filter(c=>c!=='delivery'||!['Request','Quotation','Sent','Cancelled'].includes(r.status)).map(c=>Flow.panel(t,r,c,p)).join('');
}
// the document again after a tick, with the new state
function flowReopen(t,id,bid){if(t==='bill')invReopen(()=>billView(id,bid));else if(t==='purchases')invReopen(()=>purchaseView(id));else if(t==='orders')invReopen(()=>orderView(id));else App.render();}
