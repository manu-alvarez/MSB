// A personal, opt-in counterpart to the existing arithmetic-only Worker.
// The identical four-field guard and original prompt/output checks are shared.
import {valid,prompt,completeText,acceptable} from '../server/explain/explain.mjs';
const API='https://personal-ai-gateway.manuelalvarezdianez.workers.dev/v1';
export const PERSONAL_MODEL='deepseek/deepseek-v4.1-flash-1214';
export const PERSONAL_SESSION='msb.personal.ai.session.v1';
export function readPersonalSession(storage){try{return (storage??globalThis.localStorage)?.getItem(PERSONAL_SESSION)||'';}catch{return '';}}
export async function explainPersonalMath({data,token,signal,fetcher=fetch}){
 if(!valid(data))throw Error('Datos inválidos.');
 if(typeof token!=='string'||!token.trim()||token.length>4096)throw Error('Conecta tu sesión personal antes de solicitar una explicación.');
 const request=async(path,options)=>{const response=await fetcher(API+path,{signal,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',...options});if(!response.ok)throw Error(response.status===401?'Sesión personal no válida.':response.status===429?'Cuota personal agotada.':'IA personal no disponible.');return response.json()};
 const auth={Authorization:'Bearer '+token};
 const catalog=await request('/models',{headers:auth});if(!catalog.data?.some(m=>m.id===PERSONAL_MODEL))throw Error('DeepSeek personal no disponible.');
 const result=await request('/chat/completions',{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify({model:PERSONAL_MODEL,messages:[{role:'system',content:'Eres un explicador de matemáticas. No recomiendes apostar y no atribuyas certeza a una cuota.'},{role:'user',content:prompt(data)}],max_tokens:160,temperature:0.1,stream:false})});
 if(result.model!==PERSONAL_MODEL)throw Error('Modelo inesperado.');
 const text=completeText(result.choices?.[0]?.message?.content);
 if(!acceptable(text)||text.split(/\s+/).length>55)throw Error('No se recibió una explicación verificable.');
 return text.trim();
}
