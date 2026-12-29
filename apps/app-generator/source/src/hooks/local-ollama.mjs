// Visitor-selected Ollama only. No fallback, no owner credentials, no discovery.
export function validateOllama(endpoint,model){
 const u=new URL(String(endpoint||'').trim());const local=['localhost','127.0.0.1','[::1]'].includes(u.hostname);
 const tail=u.protocol==='https:'&&u.hostname.endsWith('.ts.net');
 if(!(local&&(u.protocol==='http:'||u.protocol==='https:')||tail)||u.username||u.password||u.search||u.hash||!['','/'].includes(u.pathname))throw Error('Usa una URL base localhost o HTTPS de tu tailnet .ts.net.');
 const name=String(model||'').trim();
 if(!/^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,100}$/.test(name))throw Error('Indica el nombre exacto de un modelo instalado.');
 return {origin:u.origin,model:name};
}
export async function ollamaChat({endpoint,model,messages,consent},{request=globalThis.fetch}={}){
 if(consent!==true)throw Error('Autoriza el envío al servidor Ollama seleccionado.');
 const {origin,model:name}=validateOllama(endpoint,model);
 if(!Array.isArray(messages)||!messages.length||messages.length>64||messages.some(m=>!['system','user','assistant'].includes(m.role)||typeof m.content!=='string')||messages.reduce((n,m)=>n+m.content.length,0)>60000)throw Error('Contexto no válido.');
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),90000);
 try{
 const r=await request(origin+'/api/chat',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal,headers:{'content-type':'application/json'},body:JSON.stringify({model:name,messages,stream:false,options:{num_predict:4096}})});
 if(!r.ok)throw Error('Ollama devolvió HTTP '+r.status+'. No se utilizará otro proveedor.');
 const data=await r.json();const text=data?.message?.content;
 if(typeof text!=='string'||!text.trim()||text.length>250000)throw Error('Ollama no devolvió texto válido.');
 return text.trim();
 }catch(e){if(e instanceof TypeError)throw Error('No se pudo acceder al Ollama elegido: revisa HTTPS, CORS y conexión. Sin alternativa automática.');throw e;}finally{clearTimeout(timer);}
}
const CONFIG='appgen_ollama_config_v1';
export function readOllama(storage=globalThis.sessionStorage){try{const raw=storage.getItem(CONFIG);return raw?validateOllama(JSON.parse(raw).origin,JSON.parse(raw).model):null}catch{return null}}
export function saveOllama(endpoint,model,storage=globalThis.sessionStorage){if(!endpoint){storage.removeItem(CONFIG);return null}const v=validateOllama(endpoint,model);storage.setItem(CONFIG,JSON.stringify(v));return v;}
