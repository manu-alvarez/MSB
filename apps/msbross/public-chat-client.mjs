// Public-only adapter. Does not read localStorage, keys or owner credentials.
export const PUBLIC_MODEL='@cf/meta/llama-3.3-70b-instruct-fp8-fast';
export const PUBLIC_WORKER='https://msbross-public-chat.manuelalvarezdianez.workers.dev';
const ACTION='msbross_public_chat', ALLOWED=new Set(['https://manuelalvarez.dev','https://msbross.me']);
export function allowedEndpoint(value,origin) {
  if(!ALLOWED.has(origin)) return null;
  try {const u=new URL(value);return u.origin===PUBLIC_WORKER && (u.pathname==='/'||u.pathname==='') && !u.search&&!u.hash&&!u.username&&!u.password?u.origin:null;}
  catch{return null;}
}
async function request(fetcher,url,options={}) {
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),options.method==='POST'?90000:7000);
  try{
    const r=await fetcher(url,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',...options,signal:ctrl.signal});
    if(!r.ok)throw Error(r.status===429?'Cuota gratuita agotada. No se realizará un cargo.':'Servicio público no disponible (HTTP '+r.status+').');
    return await r.json();
  }finally{clearTimeout(timer);}
}
export async function connectPublic({endpoint,origin,fetcher=fetch}) {
  const base=allowedEndpoint(endpoint,origin);if(!base)return null;
  const health=await request(fetcher,base+'/health');
  if(health?.service!=='msbross-public-chat'||health.available!==true||health.plan!=='workers-free'||health.model!==PUBLIC_MODEL||!Number.isInteger(health.dailyNeuronBudget)||health.dailyNeuronBudget<1||health.dailyNeuronBudget>10000||typeof health.turnstileSitekey!=='string'||health.turnstileSitekey.length<13)return null;
  return {base,sitekey:health.turnstileSitekey,fetcher};
}
export async function publicCompletion(connection,{mode,messages,turnstileToken,consent}) {
  if(!connection || !turnstileToken || consent!==true)throw Error('Selecciona el modelo público y completa la verificación.');
  const result=await request(connection.fetcher,connection.base+'/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode,messages,turnstileToken,consent:true})});
  if(result.model!==PUBLIC_MODEL||typeof result.content!=='string'||!result.content.trim())throw Error('Respuesta pública no válida.');
  return result.content.trim();
}
let scriptPromise;
function loadWidget(){
  if(window.turnstile?.render)return Promise.resolve(window.turnstile);
  if(!scriptPromise)scriptPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async=true;
    script.onload=()=>window.turnstile?.render?resolve(window.turnstile):(scriptPromise=null,reject(Error('Verificación no disponible.')));
    script.onerror=()=>{scriptPromise=null;reject(Error('No se pudo cargar la verificación.'));};
    document.head.appendChild(script);
  });
  return scriptPromise;
}
export async function renderPublicChallenge(container,sitekey,onToken,onError) {
  const turnstile=await loadWidget();
  const widget=turnstile.render(container,{sitekey,action:ACTION,theme:'dark',appearance:'interaction-only',
    callback:token=>onToken(token),
    'expired-callback':()=>onToken(''),
    'error-callback':()=>{onToken('');onError();}});
  return {reset(){turnstile.reset(widget);},remove(){turnstile.remove(widget);}};
}
