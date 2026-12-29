/** Explicit BYOK Free inference. Keys remain in caller memory. No retry or paid fallback. */
const URL='https://openrouter.ai/api/v1/chat/completions';
export async function askFree({key,system='',prompt,consent},request=globalThis.fetch){
 if(consent!==true)throw Error('Autoriza el envío de esta consulta a OpenRouter.');
 if(typeof key!=='string'||!/^sk-or-v1-[A-Za-z0-9_-]{20,}$/.test(key.trim()))throw Error('Introduce una clave OpenRouter propia válida.');
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>24000||typeof system!=='string'||system.length>12000)throw Error('Consulta vacía o demasiado extensa.');
 let response;try{response=await request(URL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key.trim()},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000),body:JSON.stringify({model:'openrouter/free',messages:[...(system?[{role:'system',content:system}]:[]),{role:'user',content:prompt}],stream:false,max_tokens:2000,provider:{max_price:{prompt:0,completion:0,request:0,image:0}},plugins:[]})});}catch{throw Error('OpenRouter Free no está disponible. Sin fallback.');}
 if(!response.ok)throw Error(response.status===429?'Cuota gratuita agotada. No se realizará un cargo.':response.status===401||response.status===403?'Clave inválida o acceso denegado.':'Error del proveedor ('+response.status+').');
 const data=await response.json();
 if(typeof data.model!=='string'||!(data.model==='openrouter/free'||data.model.endsWith(':free'))||(data.usage?.cost!=null&&Number(data.usage.cost)!==0))throw Error('El proveedor no confirmó coste cero. Respuesta descartada.');
 const text=data.choices?.[0]?.message?.content;
 if(typeof text!=='string'||!text.trim())throw Error('Respuesta vacía o inválida.');
 return {text:text.trim(),model:data.model};
}
