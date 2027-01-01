/** Shared BYOK Free client contract. Pass a user-supplied key in memory only. Never log or persist it. */
const BASE='https://openrouter.ai/api/v1';
const opts={credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'};
const validKey=value=>typeof value==='string'&&/^sk-or-v1-[A-Za-z0-9_-]{20,128}$/.test(value.trim());
export const freePlugins=()=>[{id:'web',enabled:false},{id:'file-parser',enabled:false},{id:'context-compression',enabled:false},{id:'response-healing',enabled:false}];
export const freeProvider=()=>({max_price:{prompt:0,completion:0,request:0,image:0},data_collection:'deny'});
/** Validate a dedicated non-management key with an actual provider-side zero USD cap including external BYOK. Metadata is never stored, displayed or returned. */
export async function verifyFreeKey({key,consent},request=globalThis.fetch){
 if(consent!==true||!validKey(key))throw Error('Introduce y autoriza una clave OpenRouter propia válida.');
 let r;try{r=await request(BASE+'/key',{...opts,method:'GET',headers:{Authorization:'Bearer '+key.trim()},signal:AbortSignal.timeout(10000)});}catch{throw Error('No se pudo verificar la clave propia. No se envió ninguna consulta.');}
 if(!r.ok)throw Error('No se pudo verificar la clave propia. No se envió ninguna consulta.');
 let d;try{d=(await r.json())?.data;}catch{throw Error('Metadatos de clave no verificados. No se envió ninguna consulta.');}
 if(d?.is_management_key!==false||d.limit!==0||d.limit_remaining!==0||d.include_byok_in_limit!==true)throw Error('Se requiere una clave de inferencia con límite de 0 USD e inclusión de BYOK en el límite. Ajusta tu clave en OpenRouter. No se envió ninguna consulta.');
 if(d.expires_at!=null&&(!Number.isFinite(Date.parse(d.expires_at))||Date.parse(d.expires_at)<=Date.now()))throw Error('La clave ha caducado. No se envió ninguna consulta.');
 return true;
}
export function freeResponse(v,expected='openrouter/free'){if(typeof v?.model!=='string'||(expected==='openrouter/free'?!(v.model==='openrouter/free'||v.model.endsWith(':free')):v.model!==expected)||!(v.usage?.cost===0||v.usage?.cost==='0'||v.usage?.cost==='0.0'))throw Error('El proveedor no confirmó coste cero. Respuesta descartada. No se repite automáticamente.');const text=v.choices?.[0]?.message?.content;if(typeof text!=='string'||!text.trim())throw Error('Respuesta vacía o inválida. No se repite automáticamente.');return {text:text.trim(),model:v.model};}
/** Caller must explicitly select own-key route for this request, not after a shared attempt. */
export async function askFree({key,system='',prompt,consent},request=globalThis.fetch){
 if(consent!==true)throw Error('Autoriza el envío de esta consulta a OpenRouter.');
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>24000||typeof system!=='string'||system.length>12000)throw Error('Consulta vacía o demasiado extensa.');
 await verifyFreeKey({key,consent:true},request);
 let response;try{response=await request(BASE+'/chat/completions',{...opts,method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key.trim()},signal:AbortSignal.timeout(60000),body:JSON.stringify({model:'openrouter/free',messages:[...(system?[{role:'system',content:system}]:[]),{role:'user',content:prompt}],stream:false,max_tokens:2000,provider:freeProvider(),plugins:freePlugins()})});}catch{throw Error('OpenRouter Free no está disponible. Sin fallback ni reenvío.');}
 if(!response.ok)throw Error(response.status===429?'Cuota gratuita agotada. No se realiza recarga ni reenvío.':response.status===402?'La solicitud no cumple el presupuesto cero. No se repite.':response.status===401||response.status===403?'Clave inválida o acceso denegado. No se repite.':'Error del proveedor ('+response.status+'). No se repite.');
 return freeResponse(await response.json());
}
/** Shared services remain default; own route requires an explicit per-request selection even when shared is unavailable. */
export function chooseSharedRoute({ownerAvailable=false,publicAvailable=false,ownKey='',preferOwn=false}={}){return preferOwn===true&&validKey(ownKey)?'own':ownerAvailable?'owner':publicAvailable?'public':'none';}
