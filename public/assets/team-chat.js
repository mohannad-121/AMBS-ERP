const TeamChat = {
  peers: [], panel: null, peer: '', rows: [], epoch: 0, drafts: new Map(),
  kinds: {customers:'Customer',sales:'Quotation',parts:'Part',products:'Product'},
  async rpc(args) {
    const response = await fetch(CLOUD_CONFIG.url+'/rest/v1/rpc/ambs_team_chat',{
      method:'POST', headers:{apikey:CLOUD_CONFIG.key,Authorization:'Bearer '+CLOUD.session.access_token,'Content-Type':'application/json'},
      body:JSON.stringify(args)
    });
    if(!response.ok)throw Error('Messages could not be loaded. Check your connection and try again.');
    return response.json();
  },
  seen(peer){return 'ambs-chat-seen:'+meKey()+':'+peer;},
  unread(p){return p.latest && p.latest>(localStorage.getItem(this.seen(p.email))||'');},
  start(){
    if(!CLOUD.session||CLOUD.demo)return;
    Realtime.connect();
    if(this.started!==meKey()){this.started=meKey();this.peers=[];this.refresh();}
    const badge=document.querySelector('#chat-count');
    if(badge){const count=this.peers.filter(p=>this.unread(p)).length;badge.textContent=count;badge.hidden=!count;}
  },
  async refresh(){
    if(!CLOUD.session||CLOUD.demo)return;
    const owner=meKey(), request=this.refreshId=(this.refreshId||0)+1;
    try{
      const peers=await this.rpc({});
      if(owner!==meKey()||request!==this.refreshId)return;
      this.peers=peers;
      const badge=document.querySelector('#chat-count'), count=peers.filter(p=>this.unread(p)).length;
      if(badge){badge.textContent=count;badge.hidden=!count;}
      if(this.panel?.isConnected)this.people();
    }catch(e){this.status(e.message);}
  },
  status(s){if(this.panel?.isConnected)this.panel.querySelector('[role=status]').textContent=s;},
  people(){
    const select=this.panel.querySelector('[name=peer]');
    select.innerHTML='<option value="">Choose a teammate</option>'+this.peers.map(p=>'<option value="'+esc(p.email)+'">'+esc(p.name)+(this.unread(p)?' • New':'')+'</option>').join('');
    select.value=this.peer;
  },
  records(kind){
    if(kind==='sales'&&isOps()||['products','parts'].includes(kind)&&isSalesman())return [];
    return (kind==='customers'?roleRows(state,'customers'):state[kind]||[]).filter(r=>!r.masked);},
  links(id=''){
    const form=this.panel.querySelector('form'), kind=form.kind.value;
    form.record.hidden=!kind;
    form.record.innerHTML='<option value="">Choose a record</option>'+this.records(kind).map(r=>'<option value="'+esc(r.id)+'">'+esc(r.no||r.name||r.code||r.id)+'</option>').join('');
    form.record.value=id;
  },
  async open(){
    if(this.panel?.isConnected)return;
    if(this.owner!==meKey()){this.owner=meKey();this.drafts.clear();this.peers=[];}
    this.peer='';this.rows=[];
    const panel=this.panel=openModal('<div class="modal-head"><h3>Team messages</h3><button class="x" aria-label="Close" onclick="closeModal()">×</button></div><div class="modal-body chat-body"><label>Conversation <select class="inp" name="peer"></select></label><button class="btn btn-sm" data-older hidden>Earlier messages</button><div class="chat-thread" role="log"></div><form hidden><textarea class="inp" name="message" aria-label="Message" placeholder="Write a message" required maxlength="3000"></textarea><div class="chat-actions"><select class="inp" name="kind" aria-label="Attach record"><option value="">Attach a record…</option>'+Object.entries(this.kinds).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><select class="inp" name="record" aria-label="Record" hidden></select><button class="btn btn-primary" type="submit">Send</button></div></form><small role="status"></small></div>','lg');
    const form=panel.querySelector('form'), selector=panel.querySelector('[name=peer]');
    const remember=()=>{if(this.peer)this.drafts.set(this.peer,{msg:form.message.value,kind:form.kind.value,id:form.record.value});};
    form.oninput=remember;form.kind.onchange=()=>{this.links();remember();};
    selector.onchange=()=>{
      this.peer=selector.value;this.rows=[];this.epoch++;this.status('');this.draw();
      form.hidden=!this.peer;const draft=this.drafts.get(this.peer)||{};
      form.message.value=draft.msg||'';form.kind.value=draft.kind||'';this.links(draft.id);
      if(this.peer)this.load();
    };
    panel.querySelector('[data-older]').onclick=()=>this.load(true);
    form.onsubmit=async e=>{
      e.preventDefault();const peer=this.peer,msg=form.message.value.trim();if(!peer||!msg)return;
      if(form.kind.value&&!form.record.value)return this.status('Choose a record to attach.');
      const button=form.querySelector('[type=submit]');if(button.disabled)return;
      button.disabled=true;selector.disabled=true;form.message.readOnly=true;form.kind.disabled=form.record.disabled=true;
      const args={peer,msg,link_kind:form.kind.value||null,link_id:form.record.value||null};
      const signature=JSON.stringify(args), nonce=this.pending?.signature===signature?this.pending.nonce:key();
      this.pending={signature,nonce};
      try{await this.rpc({...args,nonce});this.pending=null;this.drafts.delete(peer);
        if(this.panel===panel){form.reset();this.links();await this.load();}
      }catch(err){this.status(err.message);}
      finally{button.disabled=selector.disabled=form.message.readOnly=form.kind.disabled=form.record.disabled=false;}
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
      if(latest)localStorage.setItem(this.seen(peer),latest.sent_at);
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
    if(row.kind==='sales')return salesView(record.id);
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
      if(Object.hasOwn(this.kinds,row.kind)){
        const r=this.records(row.kind).find(x=>x.id===row.record_id),btn=document.createElement('button');
        btn.className='btn btn-sm';btn.textContent='Open '+this.kinds[row.kind]+(r?' ? '+(r.no||r.name||r.code):'');
        btn.onclick=()=>this.follow(row);
        el.append(btn);
        if(mine&&r&&row.kind==='customers'&&crmBoss()&&salesmen().includes(this.peer)&&PRIV.lc(r.owner)!==this.peer){
          const peer=this.peer, assign=document.createElement('button');
          assign.className='btn btn-sm';assign.textContent='Assign to '+(this.peers.find(p=>p.email===peer)?.name||peer);
          assign.onclick=()=>this.assignCustomer(r,peer);
          el.append(assign);
        }
        if(r&&row.kind!=='sales'){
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

