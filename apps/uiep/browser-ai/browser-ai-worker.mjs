import {pipeline, env} from './vendor/transformers.min.js';
const MODEL='HuggingFaceTB/SmolLM2-135M-Instruct';
const REVISION='12fd25f77366fa6b3b4b768ec3050bf629380bac';
env.allowLocalModels=true;
env.allowRemoteModels=false;
env.localModelPath=new URL('./models/',import.meta.url).href;
env.useBrowserCache=false;
env.backends.onnx.wasm.wasmPaths=new URL('./vendor/',import.meta.url).href;
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.wasm.proxy=false;
const EXPECTED_SIZE=137147981;
const EXPECTED_SHA='ecc1a19eece6494e2963cf74f78ace35916e8d0b803168ddd41db00979f18e39';
const nativeFetch=self.fetch.bind(self);
const modelUrl=new URL('./models/'+MODEL+'/onnx/model_quantized.onnx',import.meta.url).href;
let weight=null;
self.fetch=async (input,init)=>{
 const url=new URL(typeof input==='string'?input:input.url??String(input),import.meta.url).href;
 if(url===modelUrl&&weight)return new Response(weight,{headers:{'content-type':'application/octet-stream','content-length':String(weight.size)}});
 if(new URL(url).origin!==self.location.origin)throw Error('Solicitud externa bloqueada.');
 return nativeFetch(input,init);
};
let pipe=null,busy=false;
self.onmessage=async({data})=>{
 if(busy)return;
 busy=true;
 try {
  if(data?.type==='load'&&!pipe){
   if(!(data.file instanceof File)||data.file.size!==EXPECTED_SIZE)throw Error('Archivo incorrecto: descarga el modelo fijado.');
   self.postMessage({type:'progress',file:'modelo',status:'verificando SHA-256',progress:0});
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await data.file.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
   if(hash!==EXPECTED_SHA)throw Error('SHA-256 no coincide con modelo oficial.');
   weight=data.file;
   pipe=await pipeline('text-generation',MODEL,{device:'wasm',dtype:'q8',revision:REVISION,progress_callback:p=>self.postMessage({type:'progress',file:p.file??'',status:p.status,progress:p.progress??null})});
   self.postMessage({type:'ready',model:MODEL,revision:REVISION,backend:'wasm'});
  } else if(data?.type==='generate'&&pipe){
   const input=typeof data.text==='string'?data.text.trim():'';
   if(!input||new TextEncoder().encode(input).length>1024)throw Error('Texto inválido o demasiado largo.');
   const t=performance.now();
   const messages=[{role:'system',content:'You are a concise engineering assistant. Suggest a short useful draft, not executed or verified.'},{role:'user',content:input}];
   const result=await pipe(messages,{max_new_tokens:64,do_sample:false,return_full_text:false});
   const raw=result?.[0]?.generated_text;
   const text=typeof raw==='string'?raw:Array.isArray(raw)?raw.at(-1)?.content:'';
   if(typeof text!=='string'||!text.trim())throw Error('Sin borrador utilizable.');
   self.postMessage({type:'result',text:text.trim().slice(0,4096),ms:Math.round(performance.now()-t),model:MODEL,revision:REVISION,backend:'wasm',validated:false,executed:false});
  } else throw Error('Carga el modelo antes de generar.');
 } catch(e){self.postMessage({type:'error',message:String(e?.message??e).slice(0,300)});} finally{busy=false;}
};
