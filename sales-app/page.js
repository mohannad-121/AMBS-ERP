/* Runs inside the AMBS page in the app, before the page's own scripts. A page in an app cannot open tabs, download, print or share by
   itself, so these calls are handed to the phone: files open in the phone's viewer or the share menu, links open outside. */
export const PAGE = `(function(){
  if(window.__ambsApp)return;window.__ambsApp=1;
  var post=function(m){window.ReactNativeWebView.postMessage(JSON.stringify(m));};
  var ext={'application/pdf':'.pdf','image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','text/csv':'.csv','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'.xlsx'};
  var give=function(blob,name,how){var r=new FileReader();r.onload=function(){var mime=(blob.type||'application/octet-stream').split(';')[0];
    if(!name)name='AMBS-file'+(ext[mime]||'');post({type:'file',how:how,name:name,mime:mime,data:String(r.result).split(',')[1]||''});};r.readAsDataURL(blob);};
  var send=function(url,name,how){fetch(url).then(function(r){return r.blob();}).then(function(b){give(b,name,how);}).catch(function(){post({type:'toast',text:'This file could not be opened.'});});};
  var inner=function(u){return /^(blob|data):/.test(u);};
  var revoke=URL.revokeObjectURL.bind(URL);URL.revokeObjectURL=function(u){setTimeout(function(){revoke(u);},60000);};
  window.open=function(url){
    url=url?String(url):'';
    if(url&&url!=='about:blank'){if(inner(url)){send(url,'','open');return {close:function(){},focus:function(){}};}post({type:'link',url:new URL(url,location.href).href});return null;}
    var html='',timer=0,done=false,print=function(){if(done||!html)return;done=true;post({type:'print',html:html});};
    var go=function(u){u=String(u);if(inner(u))send(u,'','open');else post({type:'link',url:new URL(u,location.href).href});};
    var w={closed:false,opener:null,close:function(){w.closed=true;},focus:function(){},print:print,
      document:{open:function(){},write:function(h){html+=h;clearTimeout(timer);timer=setTimeout(print,600);},close:function(){clearTimeout(timer);print();}}};
    Object.defineProperty(w,'location',{set:go,get:function(){return {set href(u){go(u);},assign:go,replace:go};}});
    return w;};
  var click=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){if(inner(this.href)){send(this.href,this.download,'share');return;}return click.call(this);};
  document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(a&&inner(a.href)){e.preventDefault();send(a.href,a.download,a.hasAttribute('download')?'share':'open');}},true);
  navigator.canShare=function(d){return !d||!d.files||d.files.length===1;};
  navigator.share=function(d){d=d||{};if(d.files&&d.files.length)give(d.files[0],d.files[0].name,'share');else post({type:'share',text:[d.text,d.url].filter(Boolean).join(' ')});return Promise.resolve();};
})();true;`;
