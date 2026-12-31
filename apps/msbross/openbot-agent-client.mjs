// Fixed owner-session API; no public key, browser bearer token, history or document upload.
export const AGENT_ROOT='https://api.msbross.me/msb-owner/v1/agents';
const ALIASES=new Set(['harry','smith','deepseek','wolf']);
const ORIGINS=new Set(['https://msbross.me']);
const STATES=new Set(['queued','starting','running','waiting_for_person','completed','interrupted','cancelled','failed']);
export const TERMINAL=new Set(['completed','interrupted','cancelled','failed']);
export function supportedOrigin(origin){return ORIGINS.has(origin);}
function boundedText(x,limit){return typeof x==='string'?x.slice(0,limit):'';}
export function normalizeAgents(value){
  if(!value||!Array.isArray(value.agents))return [];
  const seen=new Set(),out=[];
  for(const a of value.agents){
    if(!a||!ALIASES.has(a.id)||seen.has(a.id)||typeof a.available!=='boolean')continue;
    seen.add(a.id);out.push({id:a.id,name:boundedText(a.name,100)||a.id,description:boundedText(a.description,240),available:a.available,reason:boundedText(a.reason,240)});
  }
  return out;
}
function validateRun(value,expected){
  if(!value||typeof value.receipt!=='string'||!/^[a-f0-9]{32}$/.test(value.receipt)||!STATES.has(value.state)||(expected&&value.receipt!==expected))throw Error('Respuesta del agente no verificable.');
  if(value.text!==undefined&&typeof value.text!=='string')throw Error('Respuesta del agente no verificable.');
  return {receipt:value.receipt,state:value.state,text:boundedText(value.text,100000)};
}
async function request(path,body,fetcher,signal){
  const init={method:body?'POST':'GET',credentials:'include',cache:'no-store',redirect:'error',signal:signal||AbortSignal.timeout(12000)};
  if(body){init.headers={'Content-Type':'application/json'};init.body=JSON.stringify(body);}
  const r=await fetcher(AGENT_ROOT+path,init);
  if(r.status===401||r.status===403){const e=Error('La sesión de agentes no está disponible. Vuelve a activar tu sesión autorizada.');e.code='OWNER_SESSION_REQUIRED';throw e;}
  if(!r.ok)throw Error('El servicio de agentes no pudo confirmar la solicitud. No se reenviará automáticamente.');
  if(!r.headers.get('content-type')?.toLowerCase().includes('application/json'))throw Error('Respuesta del agente no verificable.');
  return r.json();
}
export async function listAgents({origin,fetcher=fetch,signal}={}){
  if(!supportedOrigin(origin))return [];
  try{return normalizeAgents(await request('/list',null,fetcher,signal));}catch{return [];}
}
export async function startAgent({origin,agent,text,request_id,consent,fetcher=fetch,signal}){
  if(!supportedOrigin(origin)||!ALIASES.has(agent)||typeof text!=='string'||!text.trim()||new TextEncoder().encode(text).length>6000||typeof request_id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(request_id)||consent!==true)throw Error('Solicitud de agente no válida.');
  return validateRun(await request('/start',{agent,text:text.trim(),request_id,consent:true},fetcher,signal));
}
export async function getResult({origin,receipt,fetcher=fetch,signal}){
  if(!supportedOrigin(origin)||typeof receipt!=='string'||!/^[a-f0-9]{32}$/.test(receipt))throw Error('Referencia de tarea no válida.');
  return validateRun(await request('/result',{receipt},fetcher,signal),receipt);
}
