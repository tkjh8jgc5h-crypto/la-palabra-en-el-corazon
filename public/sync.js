(function(){
'use strict';
const C=window.PalabraSyncCore, key='palabra-sync-v1';
let m;try{m=JSON.parse(localStorage.getItem(key));}catch{}
if(!m||!m.device||!Array.isArray(m.pending))m={device:crypto.randomUUID(),next:1,pending:[],seeded:false};
let get,apply,previous,busy=false,online=false,queued=false,timer=null,locked=false;
const el=id=>document.getElementById(id);
function status(msg){const a=el('syncStatus');if(a)a.textContent=msg;const l=el('syncLogout');if(l)l.hidden=!online;}
function persist(){try{localStorage.setItem(key,JSON.stringify(m));return true;}catch{status('Almacenamiento lleno: exporta una copia');return false;}}
function add(op){m.pending.push({seq:m.next++,op});persist();schedule(100);}
function schedule(ms=1000){clearTimeout(timer);timer=setTimeout(sync,ms);}
async function request(path,method='GET',data){const r=await fetch('/api/'+path,{method,credentials:'same-origin',cache:'no-store',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});let j;try{j=await r.json();}catch{throw Error('Servicio no disponible');}return {status:r.status,...j};}
function signIn(){const dialog=el('syncDialog');if(dialog&&!dialog.open)dialog.showModal();}
async function sync(){
 if(busy){queued=true;return;}if(!get||locked)return;busy=true;
 try{
  for(let tries=0;tries<6;tries++){
   const remote=await request('state');if(remote.status===401){online=false;status('Sin conexión a tu cuenta');return;}if(remote.status!==200)throw Error(remote.error||'Servicio no disponible');
   online=true;const ack=remote.acks?.[m.device]||0;m.pending=m.pending.filter(x=>x.seq>ack);m.next=Math.max(m.next,ack+1);
   if(!m.seeded){m.seeded=true;persist();}
   const batch=m.pending.slice();let merged=remote.state||C.project(get());if(remote.state)for(const entry of batch)merged=C.reduce(merged,entry.op);
   if(!remote.state||batch.length){
    const last=Math.max(ack,...batch.map(x=>x.seq));const put=await request('state','PUT',{revision:remote.revision,state:merged,acks:{...remote.acks,[m.device]:last}});
    if(put.status===409)continue;if(put.status!==200)throw Error(put.error||'No se pudo sincronizar');
    m.pending=m.pending.filter(x=>x.seq>last);persist();
   }
   // Apply any operations recorded while the request was in flight.
   for(const entry of m.pending)merged=C.reduce(merged,entry.op);
   previous=C.project(merged);
   apply(merged);status(m.pending.length?'Cambios pendientes':'Sincronizado');if(m.pending.length)queued=true;return;
  }
  status('Cambios pendientes · reintentando');schedule(3000);
 }catch(e){status('Sin conexión · cambios guardados aquí');}
 finally{busy=false;if(queued){queued=false;schedule(250);}}
}
function changed(s,op){
 const now=C.project(s);if(!previous){previous=now;return;}
 if(op){add(op);}else{
  const prefs={type:'prefs'};if(now.start!==previous.start)prefs.start=now.start;if(now.goal!==previous.goal)prefs.goal=now.goal;if(prefs.start||prefs.goal)add(prefs);
  if(JSON.stringify(now.progress)!==JSON.stringify(previous.progress)||JSON.stringify(now.history)!==JSON.stringify(previous.history))add({type:'snapshot',state:now,prefs:false});
 }
 previous=now;
}
function init(read,write){
 get=read;apply=write;previous=C.project(read());
 const dlg=el('syncDialog');el('syncNow').onclick=()=>{if(online)sync();else{locked=false;signIn();}};el('syncCancel').onclick=()=>dlg.close();el('syncMobile').onclick=()=>el('syncNow').click();
 el('syncForm').onsubmit=async e=>{e.preventDefault();const pass=el('syncPassword'),btn=el('syncSubmit');btn.disabled=true;el('syncError').textContent='';try{const r=await request('login','POST',{password:pass.value});if(r.status!==200)throw Error(r.error||'No se pudo iniciar');pass.value='';locked=false;dlg.close();sync();}catch(err){el('syncError').textContent=err.message;}finally{btn.disabled=false;}};
 el('syncLogout').onclick=async()=>{try{if(m.pending.length){await sync();if(m.pending.length){status('Primero sincroniza los cambios pendientes');return;}}const r=await request('logout','POST');if(r.status===200){online=false;locked=true;status('Sesión cerrada');}}catch{status('No se pudo cerrar sesión');}};
 window.addEventListener('online',()=>sync());window.addEventListener('focus',()=>sync());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync();});setInterval(()=>{if(document.visibilityState==='visible')sync()},30000);sync();
}
window.PalabraSync={init,changed};
})();
