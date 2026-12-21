import {inspectCoreWasm,validArgs,exportsAllowed} from './wasm-public-core.mjs';
// Trusted static worker. Guest receives no imported functions/objects, cannot
// access the JS scope, pages, storage, network or filesystem. No WASI bridge.
self.onmessage=async({data})=>{
 const t0=performance.now();
 try{
  if(!data||typeof data!=='object'||!['inspect','run'].includes(data.action)||!(data.bytes instanceof ArrayBuffer))throw Error('Petición inválida.');
  const bytes=new Uint8Array(data.bytes),info=inspectCoreWasm(bytes);
  const module=await WebAssembly.compile(bytes);
  if(WebAssembly.Module.imports(module).length!==0)throw Error('Imports prohibidos.');
  if(data.action==='inspect'){self.postMessage({ok:true,status:'validated',info,durationMs:Math.round(performance.now()-t0)});return;}
  if(!exportsAllowed.includes(data.entry)||!validArgs(data.args))throw Error('Export o argumentos inválidos.');
  const choice=info.choices.find(e=>e.name===data.entry);
  if(!choice||choice.args!==data.args.length)throw Error('Número de argumentos incorrecto para este export.');
  const instance=await WebAssembly.instantiate(module,{}),fn=instance.exports[data.entry];
  if(typeof fn!=='function')throw Error('No existe una función exportada válida.');
  const value=fn(...data.args);
  if(typeof value!=='number'||!Number.isInteger(value)||value<-(2**31)||value>2**31-1)throw Error('Resultado no i32.');
  self.postMessage({ok:true,status:'completed',value,durationMs:Math.round(performance.now()-t0),info});
 }catch(e){self.postMessage({ok:false,status:e instanceof WebAssembly.RuntimeError?'trap':'rejected',error:String(e?.message??'Módulo rechazado.').slice(0,200),durationMs:Math.round(performance.now()-t0)});}
};
