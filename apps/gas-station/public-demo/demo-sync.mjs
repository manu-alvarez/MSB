const API='https://gas-station-demo.manuelalvarezdianez.workers.dev/v1';
const KEY='msbross:gas-station-public:sync:v1';
export function mountDemoSync({getData,applyData,base=API}) {
 let config=null, pending=null, running=false, blocked=false;
 try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c?.consent===true&&/^[a-f0-9]{64}$/.test(c.token)&&Number.isSafeInteger(c.revision))config=c}catch{}
 const box=document.createElement('section');
 box.setAttribute('aria-label','Sincronización de demostración');
 box.style.cssText='max-width:1200px;margin:12px auto;padding:14px 18px;background:#1a1b20;border:1px solid #ff660055;border-radius:12px;color:#fff;font:14px Inter,system-ui;box-sizing:border-box';
 const title=document.createElement('strong');title.textContent='Backend de práctica';
 const text=document.createElement('p');text.style.cssText='margin:6px 0;color:#ddd';text.setAttribute('role','status');
 const button=document.createElement('button');const restore=document.createElement('button');const forget=document.createElement('button');
 for(const b of [button,restore,forget])b.style.cssText='margin:4px;padding:8px 12px;border:1px solid #ff6600;border-radius:7px;background:#25262c;color:#fff;cursor:pointer';
 restore.textContent='Restaurar copia remota';forget.textContent='Eliminar copia remota';
 box.append(title,text,button,restore,forget);
 function set(msg){text.textContent=msg;button.textContent=config?'Sincronizar ahora':'Activar sincronización';restore.hidden=forget.hidden=!config;}
 function persist(){localStorage.setItem(KEY,JSON.stringify(config))}
 async function request(method,body){
  const r=await fetch(base+'/state',{method,headers:{Authorization:'Bearer '+config.token,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(10000)});
  const o=await r.json();if(!r.ok)throw Object.assign(Error(o.error||'No disponible'),{status:r.status});return o;
 }
 async function flush(){
  if(!config||blocked||running||!pending)return;
  running=true;set('Guardando registros ficticios en el servidor…');
  try{
   while(pending&&config){
    const snapshot=pending;pending=null;
    try{const r=await request('PUT',{consent:true,revision:config.revision,data:snapshot});config.revision=r.revision;persist()}
    catch(e){pending=pending||snapshot;throw e}
   }
   set('Backend conectado · copia remota sincronizada. Datos ficticios, caduca a los 30 días de inactividad.');
  }catch(e){blocked=e.status===409;set(blocked?'Conflicto de versión: cambios guardados localmente. Puedes restaurar la copia remota o eliminarla y crear otra.':'Backend no disponible o datos no admitidos. Los cambios permanecen en el navegador; prueba sincronizar más tarde.')}
  finally{running=false}
 }
 button.onclick=async()=>{
  if(running)return;
  if(!config){
   if(!confirm('¿Guardar datos exclusivamente ficticios de esta demo en el servidor durante 30 días? No incluyas nombres reales, datos personales ni fotos. La copia permanece en este navegador; no se conecta a ninguna estación real.'))return;
   const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
   config={token,revision:0,consent:true};
   try{persist()}catch{config=null;set('No se pudo guardar la sesión; modo local.');return}
  }
  if(blocked){set('Conflicto de versión: restaura o elimina la copia remota antes de continuar.');return}
  pending=structuredClone(getData());await flush();
 };
 restore.onclick=async()=>{
  if(running||!config||!confirm('¿Restaurar la copia remota? Exporta antes los cambios locales si quieres conservarlos. Sólo se reemplaza tras una respuesta válida.'))return;
  running=true;
  try{const r=await request('GET');if(!r.data)throw Error('No hay copia remota');pending=null;applyData(r.data);config.revision=r.revision;persist();blocked=false;set('Copia remota restaurada. Recarga para ver los datos.');location.reload()}
  catch{set('No se restauró ninguna copia. Se conservan los datos locales.')}
  finally{running=false}
 };
 forget.onclick=async()=>{
  if(running||!config||!confirm('¿Eliminar sólo la copia del servidor? No se borrarán los registros locales.'))return;
  running=true;
  try{await request('DELETE');config=null;pending=null;blocked=false;localStorage.removeItem(KEY);set('Copia del servidor eliminada. Modo local.')}
  catch{set('No se confirmó la eliminación. La copia local no cambia.')}
  finally{running=false}
 };
 const mount=()=>{const main=document.querySelector('main');if(main){main.prepend(box);return true}return false};
 if(!mount()){const observer=new MutationObserver(()=>{if(mount())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true})}
 set(config?'Copia remota configurada. Comprobando conexión…':'Modo local. Activa una copia de práctica si quieres conservarla en el servidor.');
 if(config) request('GET').then(r=>{if(r.revision!==config.revision){blocked=true;set('La versión remota ha cambiado. Restaura o elimina la copia antes de sincronizar.')}else{set('Backend conectado · copia remota disponible. Pulsa sincronizar para subir los cambios locales.')}}).catch(()=>set('Backend no disponible. Tus registros siguen en el navegador.'));
 return {changed(){if(config&&!blocked&&!running){pending=structuredClone(getData());void flush()}else if(config&&!blocked){pending=structuredClone(getData())}}};
}
