/* Two-step sign-in (Utrkash stage 12, Dec 2026): a 6-digit code from a phone app (Google Authenticator, Microsoft Authenticator…)
   after the password. Each person turns it on for himself in Settings › Security. It uses the code factors of Supabase Auth: the
   server refuses every call of a person who has a code but signed in without it (index.js, aal2). A lost phone: the owner removes
   the person's code (Settings › Security), the person signs in with the password and turns it on again. Not in the local copy. */
'use strict';
const Mfa={
  auth(path,options={}){return CLOUD.request(path,{...options,headers:{Authorization:'Bearer '+CLOUD.session.access_token,...(options.headers||{})}});},
  async factors(){const u=await this.auth('/user');return (u.factors||[]).filter(f=>f.factor_type==='totp');},
  aal(){try{return JSON.parse(atob(CLOUD.session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).aal||'aal1';}catch{return 'aal1';}},
  async verify(id,code){
    const ch=await this.auth('/factors/'+id+'/challenge',{method:'POST',body:'{}'});
    const data=await this.auth('/factors/'+id+'/verify',{method:'POST',body:JSON.stringify({challenge_id:ch.id,code})});
    if(data?.access_token)CLOUD.saveSession(data);
    return data;
  },
  async open(){
    if(CLOUD.demo)return infoModal('Two-step sign-in',note('Two-step sign-in works on the website, not in this local copy.'));
    let list=[];try{list=await this.factors();}catch(e){return toast(e.message,'warn');}
    const on=list.find(f=>f.status==='verified');
    infoModal('Two-step sign-in',note(on?'On: after your password AMBS asks for the 6-digit code of your phone app.':'Off. Turn it on: after your password AMBS asks for a 6-digit code from an app on your phone (Google or Microsoft Authenticator).')+
      actionGroup(on?dangerSmall('Turn off','Mfa.off()'):button('Turn on','Mfa.on()','btn-sm btn-primary','check'))+
      (isOwner()?panel('Lost phone',`<p class="sub">Remove the code of a person who lost the phone. The person then signs in with the password and turns it on again.</p>`+
        actionGroup(small('Remove a code','Mfa.reset()'))):''));
  },
  async on(){
    try{
      for(const f of await this.factors())if(f.status!=='verified')await this.auth('/factors/'+f.id,{method:'DELETE'}).catch(()=>{});   // an earlier try that was not finished
      const f=await this.auth('/factors',{method:'POST',body:JSON.stringify({factor_type:'totp',friendly_name:'AMBS '+new Date().toISOString().slice(0,16)})});
      formModal('Turn on two-step sign-in',`<p>1. Open the authenticator app on your phone and scan this code (or type the key).</p>
        <p style="text-align:center"><img src="${esc(f.totp.qr_code)}" alt="QR code" width="180" height="180"></p><p class="sub" style="text-align:center">Key: <b class="mono">${esc(f.totp.secret)}</b></p>
        <p>2. Type the 6-digit code the app shows.</p><div class="form-grid">${input('Code','code','',{required:true,extra:'inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6"'})}</div>`,async v=>{
        const code=valOf(v,'code').replace(/\s/g,'');need(/^\d{6}$/.test(code),'Type the 6 digits of the app.');
        await this.verify(f.id,code);return 'Two-step sign-in is on.';
      },{text:'Turn on',page:false});
    }catch(e){toast(e.message,'warn');}
  },
  async off(){
    const f=(await this.factors()).find(x=>x.status==='verified');if(!f)return;
    approval('Turn off two-step sign-in','Only your password is asked from now on.',async()=>{await this.auth('/factors/'+f.id,{method:'DELETE'});},'Turn off');
  },
  reset(){
    formModal('Remove the code of a person',`<div class="form-grid">${input('Email of the person','email','',{type:'email',required:true})}</div>`,async v=>{
      await CLOUD.api('POST',{email:valOf(v,'email').trim().toLowerCase()},'/mfa-reset');return 'Removed. The person signs in with the password.';
    },{text:'Remove',page:false});
  }
};
