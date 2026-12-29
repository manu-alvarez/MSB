// Explicit, independently verified free vision route. No credentials in persistence.
const MODELS='https://openrouter.ai/api/v1/models';
const COMPLETION='https://openrouter.ai/api/v1/chat/completions';
const zero=v=>v===0||(typeof v==='string'&&/^0(?:\.0+)?$/.test(v));
export function freeVisionModels(payload){
 return (Array.isArray(payload?.data)?payload.data:[]).filter(m=>typeof m?.id==='string'&&m.id.endsWith(':free')&&!m.id.startsWith('~')&&m.architecture?.input_modalities?.includes('image')&&m.architecture?.input_modalities?.includes('text')&&m.architecture?.output_modalities?.includes('text')&&m.pricing&&zero(m.pricing.prompt)&&zero(m.pricing.completion)&&Object.values(m.pricing).every(zero)).map(m=>({id:m.id,name:typeof m.name==='string'?m.name:m.id})).sort((a,b)=>a.name.localeCompare(b.name,'es'));
}
export async function listVision(request=fetch){
 const r=await request(MODELS,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('No se pudo verificar el catálogo.');return freeVisionModels(await r.json());
}
export async function analyzeVision({model,key,image,question,consent},request=fetch){
 if(consent!==true)throw Error('Autoriza el envío de esta imagen.');
 if(typeof key!=='string'||!/^sk-or-v1-[A-Za-z0-9_-]{20,}$/.test(key.trim()))throw Error('Configura tu clave propia OpenRouter.');
 if(typeof image!=='string'||image.length>4000000||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image))throw Error('Imagen local inválida o demasiado grande.');
 if(typeof question!=='string'||!question.trim()||question.length>2000)throw Error('Introduce una pregunta de hasta 2000 caracteres.');
 const eligible=await listVision(request);if(!eligible.some(m=>m.id===model))throw Error('El modelo de visión ya no está disponible gratuitamente. No se envió la imagen.');
 const r=await request(COMPLETION,{method:'POST',headers:{Authorization:'Bearer '+key.trim(),'Content-Type':'application/json'},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000),body:JSON.stringify({model,stream:false,max_tokens:1200,provider:{max_price:{prompt:0,completion:0,request:0,image:0},allow_fallbacks:false},plugins:[],messages:[{role:'system',content:'Analiza solo la imagen aportada. Distingue observaciones de inferencias, no inventes datos ni leas secretos innecesarios. Responde en español.'},{role:'user',content:[{type:'text',text:question},{type:'image_url',image_url:{url:image}}]}]})});
 if(!r.ok)throw Error(r.status===429?'Cuota gratuita agotada.':r.status===401||r.status===403?'Clave inválida o acceso denegado.':'Error del proveedor ('+r.status+').');
 const v=await r.json();if(v.model!==model||(v.usage?.cost!=null&&Number(v.usage.cost)!==0))throw Error('Modelo gratuito no confirmado. Respuesta descartada.');
 const text=v.choices?.[0]?.message?.content;if(typeof text!=='string'||!text.trim())throw Error('Respuesta inválida.');
 return {text:text.trim(),model:v.model};
}
