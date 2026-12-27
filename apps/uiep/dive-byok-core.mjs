import {personalCompletion,verifySession} from '../personal-ai/client.mjs';
const API='https://openrouter.ai/api/v1';
const ZERO=/^0+(?:\.0+)?$/;
const RULES=Object.freeze({
  catalog:{label:'Abrir catálogo',href:'./index.html#/engineering'},
  agent:{label:'Crear agente (contrato)',href:'./index.html#/engineering/generar?type=agent'},
  workflow:{label:'Crear flujo (contrato)',href:'./index.html#/engineering/generar?type=workflow'},
  skill:{label:'Crear habilidad',href:'./index.html#/engineering/generar?type=skill-pack'},
  rag:{label:'Crear RAG (contrato)',href:'./index.html#/engineering/generar?type=rag-system'},
  resources:{label:'Explorar recursos',href:'./index.html#/recursos'},
  guided:{label:'Abrir ejecución guiada',href:'./index.html#/dives'}
});
const zero=v=>typeof v==='string'&&ZERO.test(v);
export function freeModels(rows){
 return (Array.isArray(rows)?rows:[]).filter(m=>typeof m?.id==='string'&&!m.id.startsWith('~')&&m.id.endsWith(':free')&&m.architecture?.output_modalities?.includes('text')&&m.architecture?.input_modalities?.includes('text')&&m.pricing&&zero(m.pricing.prompt)&&zero(m.pricing.completion)&&Object.values(m.pricing).every(zero))
 .map(m=>({id:m.id,name:String(m.name||m.id)})).sort((a,b)=>a.id.localeCompare(b.id));
}
export function normalizePlan(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).sort().join(',')!=='action,explanation')throw Error('Respuesta no válida; no se ejecutó nada.');
 if(typeof value.explanation!=='string'||value.explanation.length<1||value.explanation.length>2500)throw Error('Explicación no válida.');
 if(value.action!==null&&(typeof value.action!=='string'||!Object.hasOwn(RULES,value.action)))throw Error('Acción fuera de los límites.');
 return {explanation:value.explanation,action:value.action===null?null:{id:value.action,...RULES[value.action]}};
}
const statusText={401:'Clave no válida.',402:'El proveedor exige saldo. No se realizará un reintento de pago.',403:'El proveedor denegó el acceso.',429:'Cuota gratuita agotada. Inténtalo más tarde.'};
const json=async(response)=>{if(!response.ok)throw Error(statusText[response.status]||'Proveedor no disponible ('+response.status+').');return response.json();};
export async function listFreeModels(fetcher=fetch,signal){
 const body=await json(await fetcher(API+'/models',{signal,cache:'no-store',credentials:'omit',redirect:'error'}));
 const list=freeModels(body.data);if(!list.length)throw Error('No hay modelos verificados a coste cero.');return list;
}
function planMessages(question){
 return [{role:'system',content:'Eres un asistente de ingeniería IA. Responde en español, solo JSON estricto con dos campos: explanation (texto breve), action (null o uno de catalog, agent, workflow, skill, rag, resources, guided). Propón únicamente navegación interna UIEP. No inventes ejecución, no pidas claves ni datos personales ni compartas información privada. No escribas HTML ni Markdown.'},{role:'user',content:question}];
}
export async function requestPersonalPlan({token,question,fetcher=fetch,signal}){
 if(typeof question!=='string'||question.trim().length<2||question.length>6000)throw Error('Escribe una consulta de 2 a 6000 caracteres.');
 await verifySession(token,fetcher,signal);
 const result=await personalCompletion({token,messages:planMessages(question),max_tokens:600,fetcher,signal});
 let value;try{value=JSON.parse(result.choices[0].message.content);}catch{throw Error('El modelo no respetó el formato JSON. No se aplicará ninguna acción.');}
 return normalizePlan(value);
}
export async function requestPlan({key,model,question,fetcher=fetch,signal}){
 if(typeof key!=='string'||!key.trim()||key.length>512)throw Error('Introduce tu propia clave.');
 if(typeof question!=='string'||question.trim().length<2||question.length>6000)throw Error('Escribe una consulta de 2 a 6000 caracteres.');
 const available=await listFreeModels(fetcher,signal);
 if(!available.some(m=>m.id===model))throw Error('El modelo ya no cumple el filtro gratuito. No se ha enviado la consulta.');
 const messages=planMessages(question);
 const body=await json(await fetcher(API+'/chat/completions',{method:'POST',signal,cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+key.trim(),'Content-Type':'application/json'},body:JSON.stringify({model,messages,max_tokens:600,temperature:0.2,usage:{include:true},provider:{allow_fallbacks:false,max_price:{prompt:0,completion:0,request:0}}})}));
 if(body.usage?.cost!==0)throw Error('El proveedor no confirmó coste cero en la respuesta; no se aplicará ninguna acción.');
 if(body.usage?.is_byok!==false)throw Error('No se confirmó uso de infraestructura compartida de OpenRouter, sin claves de proveedor propias; no se aplicará ninguna acción.');
 if(body.model!==model)throw Error('Identificador de respuesta inesperado; no se aplicará ninguna acción.');
 const content=body.choices?.[0]?.message?.content;
 if(typeof content!=='string')throw Error('Sin salida de texto válida.');
 let value;try{value=JSON.parse(content);}catch{throw Error('El modelo no respetó el formato JSON. No se aplicará ninguna acción.');}
 return normalizePlan(value);
}
const terms=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[];
export function makeCorpus(documents){
 if(!Array.isArray(documents)||documents.length>20)throw Error('Máximo 20 documentos.');
 return documents.flatMap((doc,i)=>{
  if(typeof doc?.text!=='string'||doc.text.length>50000||typeof doc.name!=='string'||doc.name.length>150)throw Error('Documento no válido.');
  const pieces=[];for(let p=0;p<doc.text.length;p+=700){const text=doc.text.slice(p,p+850).trim();if(text)pieces.push({id:'D'+(i+1)+'-'+(pieces.length+1),source:doc.name,text});}
  return pieces;
 });
}
export function searchCorpus(corpus,query){
 const words=[...new Set(terms(query))].slice(0,100);if(!words.length)return [];
 return corpus.map(c=>{const tokens=terms(c.text);const score=words.reduce((n,w)=>n+Math.min(3,tokens.filter(t=>t===w).length),0);return {...c,score};}).filter(c=>c.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,5);
}
export function evaluateText(text,expected){
 const words=[...new Set(terms(expected))].slice(0,200);if(!words.length)throw Error('Introduce términos esperados.');
 const actual=new Set(terms(text));const missing=words.filter(w=>!actual.has(w));
 return {found:words.length-missing.length,total:words.length,missing};
}
