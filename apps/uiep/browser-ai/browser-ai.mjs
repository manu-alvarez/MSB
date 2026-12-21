const $=id=>document.getElementById(id);let worker=null,timer=null,ready=false,download=null;
const SIZE=137147981;
const MODEL_URL='https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct/resolve/12fd25f77366fa6b3b4b768ec3050bf629380bac/onnx/model_quantized.onnx';
const status=t=>{$('status').textContent=t};
function buttons(){ $('load').disabled=!!worker||!!download||!$('consent').checked||!$('weights').files.length; $('download').disabled=!!worker||!!download||!$('consent').checked; $('stop').disabled=!worker&&!download; $('run').disabled=!ready; }
function stop(message='Detenido. Modelo liberado de la sesión.'){clearTimeout(timer);download?.abort();download=null;worker?.terminate();worker=null;ready=false;status(message);buttons();}
function watch(ms){clearTimeout(timer);timer=setTimeout(()=>stop('Tiempo agotado; el modelo o dispositivo no pudo responder.'),ms)}
$('consent').addEventListener('change',()=>{if(!$('consent').checked&&(worker||download))stop();buttons()});$('stop').onclick=()=>stop();$('weights').addEventListener('change',()=>{if(worker||download)stop();buttons()});
function load(file){if(worker||download||!$('consent').checked||!file)return;if(!window.Worker||!window.WebAssembly){status('Este navegador no admite el motor local.');return;} $('result').textContent='';status('Cargando archivos del modelo…');try{worker=new Worker(new URL('./browser-ai-worker.mjs',import.meta.url),{type:'module'});worker.onerror=e=>stop('Motor no disponible: '+(e.message||'error de carga'));worker.onmessage=({data})=>{if(data.type==='progress'){status(`Cargando ${data.file} · ${data.status}`);$('progress').value=data.progress||0;}else if(data.type==='ready'){clearTimeout(timer);ready=true;status('Modelo local listo · CPU/WASM');$('progress').value=100;buttons();}else if(data.type==='result'){clearTimeout(timer);ready=true;$('result').textContent=data.text;status(`Borrador local · ${data.ms} ms · no validado ni ejecutado`);buttons();}else if(data.type==='error')stop(`Motor local no disponible: ${data.message}`);};watch(180000);worker.postMessage({type:'load',file});buttons();}catch(e){stop('Este navegador no admite el motor local.')}};
$('load').onclick=()=>load($('weights').files[0]);
$('run').onclick=()=>{if(!worker||!ready)return;const text=$('text').value.trim();if(!text||new TextEncoder().encode(text).length>1024){status('Solicitud vacía o mayor de 1024 bytes.');return;}ready=false;buttons();$('result').textContent='';status('Generando en tu dispositivo…');watch(90000);worker.postMessage({type:'generate',text});};
window.addEventListener('pagehide',()=>stop());buttons();

$('download').onclick=async()=>{
 if(worker||download||!$('consent').checked)return;
 const controller=new AbortController();download=controller;buttons();status('Descargando modelo oficial (0/137 MB)…');$('progress').value=0;watch(180000);
 try{
  const response=await fetch(MODEL_URL,{signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
  if(!response.ok||!response.body)throw Error('No se pudo obtener el modelo.');
  const declared=Number(response.headers.get('content-length'));if(declared&&declared!==SIZE)throw Error('Tamaño remoto inesperado.');
  const reader=response.body.getReader(),chunks=[];let total=0;
  try{while(true){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>SIZE){await reader.cancel();throw Error('Descarga excede el tamaño fijado.');}chunks.push(value);$('progress').value=100*total/SIZE;status(`Descargando modelo oficial (${Math.round(total/1e6)}/137 MB)…`);}}finally{reader.releaseLock();}
  if(total!==SIZE)throw Error('Descarga incompleta.');
  if(download!==controller)return;
  download=null;clearTimeout(timer);
  load(new File(chunks,'model_quantized.onnx',{type:'application/octet-stream'}));
 }catch(e){if(download===controller){stop('Descarga no disponible. Usa el enlace y selecciona el archivo manualmente.');}}
};
