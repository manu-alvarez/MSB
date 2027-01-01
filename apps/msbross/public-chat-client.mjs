// Public-only adapter. Does not read localStorage, keys or owner credentials.
export const PUBLIC_MODEL='@cf/meta/llama-3.3-70b-instruct-fp8-fast';
export const PUBLIC_WORKER='https://msbross-public-chat.manuelalvarezdianez.workers.dev';
const ACTION='msbross_public_chat', SHARED_ACTION='msb_assist', SHARED='https://msb-public-ai.manuelalvarezdianez.workers.dev', SHARED_APP='msbross-chat', enc=new TextEncoder(), ALLOWED=new Set(['https://manuelalvarez.dev','https://msbross.me']);
export function allowedEndpoint(value,origin) {
  if(!ALLOWED.has(origin)) return null;
  try {const u=new URL(value);return u.origin===PUBLIC_WORKER && (u.pathname==='/'||u.pathname==='') && !u.search&&!u.hash&&!u.username&&!u.password?u.origin:null;}
  catch{return null;}
}
async function request(fetcher,url,options={}) {
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),options.method==='POST'?90000:7000);
  try{
    const r=await fetcher(url,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',...options,signal:ctrl.signal});
    if(!r.ok){const e=Error(r.status===429?'Cuota gratuita agotada. No se realizará un cargo.':'Servicio de IA no disponible (HTTP '+r.status+').');e.status=r.status;throw e;}
    return await r.json();
  }finally{clearTimeout(timer);}
}
export function verifiedGatewayModels(health){return health?.sharedRoutingConfigured===true&&Array.isArray(health.sharedApps)&&health.sharedApps.includes(SHARED_APP)&&Array.isArray(health.sharedModels)&&health.sharedModels.length>0&&health.sharedModels.length<=100&&health.sharedModels.every(m=>typeof m==='string'&&/^[A-Za-z0-9@._:/-]{1,160}$/.test(m))?[...new Set(health.sharedModels)]:[];}
export async function connectShared({origin,fetcher=fetch}){
 if(!ALLOWED.has(origin))return null;
 try{const health=await request(fetcher,SHARED+'/v1/status');if(health?.enabled!==true||health.action!==SHARED_ACTION||!Array.isArray(health.apps)||!health.apps.includes(SHARED_APP)||typeof health.siteKey!=='string'||health.siteKey.length<12||health.limits?.inputBytes!==6000||!Array.isArray(health.models)||!health.models.length||health.models.some(m=>typeof m!=='string'||!m.startsWith('@cf/')))return null;const gatewayModels=verifiedGatewayModels(health);return {kind:'shared',base:SHARED,sitekey:health.siteKey,action:SHARED_ACTION,models:health.models,gatewayModels,fetcher,modelName:gatewayModels.length?'Automático · Gateway compartido':'Automático · Gemma / Granite'};}catch{return null;}
}
export async function connectPublic({endpoint,origin,fetcher=fetch}) {
 const base=allowedEndpoint(endpoint,origin);if(!base)return null;
 const shared=connectShared({origin,fetcher});let primary=null;
 try{const health=await request(fetcher,base+'/health');if(health?.service==='msbross-public-chat'&&health.available===true&&health.plan==='workers-free'&&health.model===PUBLIC_MODEL&&Number.isInteger(health.dailyNeuronBudget)&&health.dailyNeuronBudget>=1&&health.dailyNeuronBudget<=10000&&typeof health.turnstileSitekey==='string'&&health.turnstileSitekey.length>=12)primary={kind:'primary',base,sitekey:health.turnstileSitekey,action:ACTION,models:[PUBLIC_MODEL],fetcher,modelName:'Automático · Llama 3.3 70B'};}catch{}
 const backup=await shared;if(backup?.gatewayModels?.length)return {...backup,backup:primary};return primary?{...primary,backup}:backup;
}
function sharedText(mode,messages){
 if(!Array.isArray(messages)||!messages.length||messages.at(-1)?.role!=='user')throw Error('Consulta vacía.');const latest=messages.at(-1).content;if(typeof latest!=='string'||!latest.trim())throw Error('Consulta vacía.');const prefix=mode==='stitch'?'Genera un documento HTML completo con CSS y JS incluidos, devuelve solo código HTML.\n':'';const current=prefix+latest;if(enc.encode(current).length>6000)throw Error('Consulta supera 6000 bytes. Reduce el texto.');let text=current;for(const m of messages.slice(0,-1).reverse()){if(!['user','assistant'].includes(m.role)||typeof m.content!=='string')continue;const candidate=(m.role==='user'?'Tú: ':'Asistente: ')+m.content+'\n\n'+text;if(enc.encode(candidate).length>6000)break;text=candidate;}return text;
}
export async function publicCompletion(connection,{mode,messages,turnstileToken,consent,sharedConsent=false}) {
 if(!connection || !turnstileToken || consent!==true)throw Error('Selecciona el motor y completa la verificación.');
 if(sharedConsent===true&&connection.kind!=='shared')throw Error('Gateway compartido no disponible.');
 if(connection.kind==='shared'){
 const useGateway=sharedConsent===true;if(useGateway&&(!connection.gatewayModels?.length||mode!=='chat'))throw Error('Gateway no disponible para esta consulta.');const text=sharedText(mode,useGateway?messages.slice(-1):messages);const result=await request(connection.fetcher,connection.base+'/v1/assist',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({app:SHARED_APP,task:'assist',text,turnstileToken,consent:true,...(useGateway?{sharedConsent:true}:{})})});
 if(result?.ok!==true||result.app!==SHARED_APP||result.task!=='assist'||![...connection.models,...(useGateway?connection.gatewayModels:[])].includes(result.model)||typeof result.text!=='string'||!result.text.trim())throw Error('Respuesta de IA no válida.');connection.lastModel=result.model;return result.text.trim();
 }
 const result=await request(connection.fetcher,connection.base+'/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode,messages,turnstileToken,consent:true})});
 if(result.model!==PUBLIC_MODEL||typeof result.content!=='string'||!result.content.trim())throw Error('Respuesta de IA no válida.');connection.lastModel=result.model;return result.content.trim();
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
export async function renderPublicChallenge(container,sitekey,onToken,onError,action=ACTION) {
  if(![ACTION,SHARED_ACTION].includes(action))throw Error('Verificación no válida.');
  const turnstile=await loadWidget();
  const widget=turnstile.render(container,{sitekey,action,theme:'dark',appearance:'interaction-only',
    callback:token=>onToken(token),
    'expired-callback':()=>onToken(''),
    'error-callback':()=>{onToken('');onError();}});
  return {reset(){turnstile.reset(widget);},remove(){turnstile.remove(widget);}};
}
