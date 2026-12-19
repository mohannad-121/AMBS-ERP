const TeamChat = {
  peers: [], panel: null, peer: '', rows: [], epoch: 0, drafts: new Map(),
  kinds: {customers:'Customer',sales:'Quotation',projects:'Project',contacts:'Contact',leads:'Lead',lpo:'LPO',so:'SO',po:'PO'},
  async rpc(args, name='ambs_team_chat') {
    const response = await fetch(CLOUD_CONFIG.url+'/rest/v1/rpc/'+name,{
      method:'POST', headers:{apikey:CLOUD_CONFIG.key,Authorization:'Bearer '+CLOUD.session.access_token,'Content-Type':'application/json'},
      body:JSON.stringify(args)
    });
    if(!response.ok)throw Object.assign(Error('Messages could not be loaded. Check your connection and try again.'),{status:response.status});
    return response.json();
  },
  seen(peer){return 'ambs-chat-seen:'+meKey()+':'+peer;},
  readThrough(){
    const prefix=this.seen(''), cursors={};
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key?.startsWith(prefix))cursors[key.slice(prefix.length)]=localStorage.getItem(key);
    }
    return cursors;
  },
  updateBadge(){
    const badge=document.querySelector('#chat-count');
    if(!badge)return;
    const count=this.peers.reduce((total,p)=>total+p.unread,0);
    badge.textContent=count;badge.hidden=!count;
    badge.parentElement.setAttribute('aria-label',count?'Team messages, '+count+' unread':'Team messages');
  },
  start(){
    if(!CLOUD.session||CLOUD.demo)return;
    Realtime.connect();
    if(this.started!==meKey()){this.started=meKey();this.peers=[];this.refresh();}
    this.updateBadge();
  },
  async peerCounts(){
    const cursors=this.readThrough();
    try{return await this.rpc({read_through:cursors},'ambs_team_chat_counts');}
    catch(error){if(error.status!==404)throw error;}
    // Older databases return the last incoming timestamp. Count unread thread pages until the migration is applied.
    const peers=await this.rpc({});
    for(const p of peers){
      p.unread=0;
      const seen=cursors[p.email]||'';
      if(!p.latest||p.latest<=seen)continue;
      let older=null;
      while(true){
        const rows=await this.rpc({peer:p.email,older});
        p.unread+=rows.filter(r=>r.sender===p.email&&r.sent_at>seen).length;
        if(rows.length<60||rows[0].sent_at<=seen||rows[0].sent_at===older)break;
        older=rows[0].sent_at;
      }
    }
    return peers;
  },
  async refresh(){
    if(!CLOUD.session||CLOUD.demo)return;
    const owner=meKey(), request=this.refreshId=(this.refreshId||0)+1;
    try{
      const peers=await this.peerCounts();
      if(owner!==meKey()||request!==this.refreshId)return;
      this.peers=peers;
      this.updateBadge();
      if(this.panel?.isConnected)this.people();
    }catch(e){this.status(e.message);}
  },
  status(s){if(this.panel?.isConnected)this.panel.querySelector('[role=status]').textContent=s;},
  people(){
    const box=this.panel.querySelector('[data-peers]');
    const html=this.peers.map(p=>this.choice('peer',p.email,p.name,p.email===this.peer,p.unread)).join('');
    if(box._choices!==html){box.innerHTML=html;box._choices=html;}
  },
  choice(type,value,label,selected,count=0){
    const badge=count>0?'<span class="chat-unread">'+esc(String(count))+'</span>':'';
    const accessible=count>0?' aria-label="'+esc(label+', '+count+' unread message'+(count===1?'':'s'))+'"':'';
    return '<button type="button" class="chat-choice" data-'+type+'="'+esc(value)+'" aria-pressed="'+selected+'"'+accessible+'>'+esc(label)+badge+'</button>';
  },
  legacyKinds:{parts:'Part',products:'Product'},
  records(kind,picking=false){
    switch(kind){
      case 'customers':return seen(roleRows(state,'customers'));
      case 'projects':return seen(state.locations).filter(r=>r.ownerType==='customers');
      case 'contacts':return seen(state.partners).filter(r=>r.parentId&&(!r.type||r.type==='contact')&&get(state,'partners',r.parentId)&&!get(state,'partners',r.parentId).masked);
      case 'leads':return isOps()?[]:seen(state.leads);
      case 'sales':return isOps()?[]:seen(state.sales).filter(r=>!picking||r.status==='Draft'&&qStage(r)!=='Request');
      case 'lpo':case 'so':return Sos.list().filter(r=>kind==='so'||r.reference?.trim());
      case 'po':return isSalesman()?[]:seen(state.purchases).filter(r=>!picking||['Ordered','Received'].includes(r.status));
      case 'products':case 'parts':return isSalesman()?[]:seen(state[kind]);
      default:return [];
    }
  },
  recordLabel(kind,r){
    if(kind==='lpo')return [r.reference,r.no].filter(Boolean).join(' / ');
    if(kind==='leads')return [r.company,r.title,r.no].filter(Boolean).join(' / ')||r.id;
    if(kind==='contacts'||kind==='projects')return [r.name,get(state,'partners',r.parentId||r.partnerId)?.name].filter(Boolean).join(' / ');
    return String(r.no||r.name||r.code||r.id);
  },
  links(id=''){
    const form=this.panel.querySelector('form'), kind=form.kind.value;
    form.record.value=id;
    form.querySelector('[data-picker]').hidden=!kind;
    for(const button of form.querySelectorAll('[data-kind]'))button.setAttribute('aria-pressed',String(button.dataset.kind===kind));
    form.querySelector('[data-search]').value='';
    this.recordChoices(form);
  },
  recordChoices(form){
    const kind=form.kind.value, id=form.record.value;
    const query=form.querySelector('[data-search]').value.trim().toLowerCase();
    const records=kind?this.records(kind,true):[];
    const label=r=>this.recordLabel(kind,r);
    const options=records.filter(r=>id?r.id===id:label(r).toLowerCase().includes(query));
    form.querySelector('[data-search]').hidden=!!id;
    form.querySelector('[data-records]').innerHTML=options.map(r=>this.choice('record',r.id,label(r)+(id?' \u00d7':''),!!id)).join('')||(kind?'No matching records':'');
  },
  async open(){
    if(this.panel?.isConnected)return;
    if(this.owner!==meKey()){this.owner=meKey();this.drafts.clear();this.peers=[];}
    this.peer='';this.rows=[];
    const panel=this.panel=openModal(`<div class="modal-head"><h3>Team messages</h3><button class="x" aria-label="Close" onclick="closeModal()">?</button></div>
      <div class="modal-body chat-body"><fieldset class="chat-options"><legend>Conversation</legend><div class="chat-boxes" data-peers></div></fieldset>
      <button class="btn btn-sm" data-older hidden>Earlier messages</button><div class="chat-thread" role="log"></div>
      <form hidden><textarea class="inp" name="message" aria-label="Message" placeholder="Write a message" required maxlength="3000"></textarea>
      <input type="hidden" name="kind"><input type="hidden" name="record">
      <div class="chat-actions"><fieldset class="chat-options"><legend>Attach a record</legend><div class="chat-boxes">${Object.entries(this.kinds).map(([k,v])=>this.choice('kind',k,v,false)).join('')}</div>
      <div data-picker hidden><input type="search" class="inp" data-search aria-label="Find a record" placeholder="Find a record"><div class="chat-boxes" data-records></div></div></fieldset>
      <button class="btn btn-primary" type="submit">Send</button></div></form><small role="status"></small></div>`,'lg');
    const form=panel.querySelector('form'), selector=panel.querySelector('.chat-options');
    const remember=()=>{if(this.peer)this.drafts.set(this.peer,{msg:form.message.value,kind:form.kind.value,id:form.record.value});};
    form.oninput=e=>{if(e.target.matches('[data-search]'))this.recordChoices(form);else remember();};
    form.onclick=e=>{
      const button=e.target.closest('[data-kind],[data-record]');
      if(!button)return;
      if(button.hasAttribute('data-kind')){
        form.kind.value=form.kind.value===button.dataset.kind?'':button.dataset.kind;
        this.links();
      }else this.links(form.record.value===button.dataset.record?'':button.dataset.record);
      remember();
    };
    selector.onclick=e=>{
      const button=e.target.closest('[data-peer]');
      if(!button||this.peer===button.dataset.peer)return;
      this.peer=button.dataset.peer;this.rows=[];this.epoch++;this.status('');this.draw();this.people();
      form.hidden=false;const draft=this.drafts.get(this.peer)||{};
      form.message.value=draft.msg||'';form.kind.value=draft.kind||'';this.links(draft.id);
      this.load();form.message.focus();
    };
    panel.querySelector('[data-older]').onclick=()=>this.load(true);
    form.onsubmit=async e=>{
      e.preventDefault();const peer=this.peer,msg=form.message.value.trim();if(!peer||!msg)return;
      if(form.kind.value&&!form.record.value)return this.status('Choose a record to attach.');
      const button=form.querySelector('[type=submit]');if(button.disabled)return;
      button.disabled=true;selector.disabled=true;form.message.readOnly=true;form.querySelector('.chat-options').disabled=true;
      const args={peer,msg,link_kind:form.kind.value||null,link_id:form.record.value||null};
      const signature=JSON.stringify(args), nonce=this.pending?.signature===signature?this.pending.nonce:key();
      this.pending={signature,nonce};
      try{await this.rpc({...args,nonce});this.pending=null;this.drafts.delete(peer);
        if(this.panel===panel){form.reset();this.links();await this.load();}
      }catch(err){this.status(err.message);}
      finally{button.disabled=selector.disabled=form.message.readOnly=form.querySelector('.chat-options').disabled=false;}
    };
    this.people();await this.refresh();
  },
  async load(older=false){
    const peer=this.peer,panel=this.panel,epoch=this.epoch;
    if(!peer||!panel?.isConnected)return;
    try{
      const rows=await this.rpc({peer,older:older?this.rows[0]?.sent_at:null});
      if(this.epoch!==epoch||panel!==this.panel||!panel.isConnected)return;
      const list=new Map([...this.rows,...rows].map(r=>[r.id,r]));
      this.rows=[...list.values()].sort((a,b)=>a.sent_at.localeCompare(b.sent_at)||a.id.localeCompare(b.id));
      if(older||list.size===rows.length)panel.querySelector('[data-older]').hidden=rows.length<60;
      const latest=this.rows.filter(r=>r.sender===peer).at(-1);
      if(latest && latest.sent_at>(localStorage.getItem(this.seen(peer))||''))localStorage.setItem(this.seen(peer),latest.sent_at);
      this.draw();this.status('');this.refresh();
    }catch(e){this.status(e.message);}
  },
  async follow(row, edit=false){
    const panel=this.panel;
    const peer=this.peer;
    const find=()=>this.records(row.kind).find(r=>r.id===row.record_id);
    let record=find();
    if(!record){
      this.status('Checking record access...');
      try{await refreshCloudWorkspace(false);}catch{this.status('Could not refresh the workspace. Try again.');return;}
      if(!panel.isConnected||peer!==this.peer)return;
      record=find();
    }
    if(!record){
      this.status(row.kind==='customers'?'This customer is unavailable in your account. Ask the admin to check the customer assignment.':'This record is unavailable in your account.');
      return;
    }
    closeModal(panel);
    switch(row.kind){
      case 'sales':return salesView(record.id);
      case 'so':case 'lpo':return isOps()?Sos.open(record.id):salesView(record.id);
      case 'po':App.go('purchase');return purchaseView(record.id);
      case 'projects':App.go('contacts');return projectView(record.id);
      case 'contacts':return Cust.contact(record.parentId,record.id);
      case 'leads':return leadView(record.id);
    }
    App.go(row.kind==='customers'?'contacts':row.kind);
    masterView(row.kind,record.id);
    if(!edit)return;
    const action=[...document.querySelectorAll('#view button')].find(b=>
      !b.disabled&&b.getClientRects().length&&/^Edit(?: record)?$/i.test(b.textContent.trim()));
    if(action)action.click();else toast('Editing is unavailable for this record.','warn');
  },
  assignCustomer(record,peer){
    const name=this.peers.find(p=>p.email===peer)?.name||peer;
    confirmModal({title:'Assign customer to '+name+'?',message:esc(record.name)+' and its related leads, requests and quotations will move to '+esc(name)+'.',confirmText:'Assign customer',
      onConfirm:async()=>{
        try{
          await crmAct({op:'move',table:'customers',id:record.id,to:peer});
          this.status('Assigned to '+name+'. They can now open the original message link.');
          if(this.panel?.isConnected)this.draw();
        }catch(err){this.status(err.message);}
      }});
  },
  draw(){
    const box=this.panel.querySelector('.chat-thread'),bottom=box.scrollHeight-box.scrollTop-box.clientHeight<48;
    box.replaceChildren();
    for(const row of this.rows){
      const el=document.createElement('article'),mine=row.sender===meKey();
      el.className=mine?'chat-mine':'';
      const name=mine?'You':this.peers.find(p=>p.email===this.peer)?.name||this.peer;
      el.innerHTML='<small>'+esc(name)+' · '+esc(new Date(row.sent_at).toLocaleString())+'</small><p>'+esc(row.body)+'</p>';
      if(Object.hasOwn(this.kinds,row.kind)||Object.hasOwn(this.legacyKinds,row.kind)){
        const r=this.records(row.kind).find(x=>x.id===row.record_id),btn=document.createElement('button');
        btn.className='btn btn-sm';btn.textContent='Open '+(this.kinds[row.kind]||this.legacyKinds[row.kind])+(r?' / '+this.recordLabel(row.kind,r):'');
        btn.onclick=()=>this.follow(row);
        el.append(btn);
        if(mine&&r&&row.kind==='customers'&&crmBoss()&&salesmen().includes(this.peer)&&PRIV.lc(r.owner)!==this.peer){
          const peer=this.peer, assign=document.createElement('button');
          assign.className='btn btn-sm';assign.textContent='Assign to '+(this.peers.find(p=>p.email===peer)?.name||peer);
          assign.onclick=()=>this.assignCustomer(r,peer);
          el.append(assign);
        }
        if(r&&['customers','parts','products'].includes(row.kind)){
          const edit=document.createElement('button');
          edit.className='btn btn-sm';edit.textContent='Edit';
          edit.onclick=()=>this.follow(row,true);
          el.append(edit);
        }
      }
      box.append(el);
    }
    if(bottom)box.scrollTop=box.scrollHeight;
  },
  signal(){if(this.panel?.isConnected&&this.peer)this.load();else this.refresh();}
};
setInterval(()=>{if(!document.hidden)TeamChat.signal();},30000);

