import {preset,validate,portableFiles} from './engine.mjs';
const ENCODER=new TextEncoder();
const MAX=16384;
export const DIVE_STEPS=Object.freeze([
 Object.freeze({id:'prepare',label:'1. Preparar borrador',description:'Fijar una copia JSON de la entrada revisada.'}),
 Object.freeze({id:'validate',label:'2. Validar contrato',description:'Usar el validador real y sus restricciones.'}),
 Object.freeze({id:'preview',label:'3. Previsualizar artefactos',description:'Generar ficheros portables y sus huellas.'}),
 Object.freeze({id:'package',label:'4. Preparar ZIP',description:'Construir paquete y manifiesto de evidencias, sin instalar ni ejecutar código.'}),
]);
const KINDS=new Set(['skill-pack','prompt-system']);
const json=value=>JSON.stringify(value,null,2)+'\n';
const clone=value=>JSON.parse(JSON.stringify(value));
const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof value==='string'?ENCODER.encode(value):value)),b=>b.toString(16).padStart(2,'0')).join('');
export const divePreset=type=>KINDS.has(type)?json(preset(type,[])):'';
// Adapted verbatim from the UIEP public ZIP STORED writer (CRC-32 IEEE). No runtime deps.
const CRC_TABLE=Uint32Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc32(data){let crc=0xffffffff;for(const octet of data)crc=CRC_TABLE[(crc^octet)&255]^(crc>>>8);return (crc^0xffffffff)>>>0;}
function buffer(size){const a=new Uint8Array(size),v=new DataView(a.buffer);return {a,u16:(o,x)=>v.setUint16(o,x,true),u32:(o,x)=>v.setUint32(o,x,true)};}
function zip(files){const local=[],central=[],used=new Set();let offset=0,centralSize=0;for(const f of files){if(!/^[a-zA-Z0-9._@/-]+$/.test(f.path)||f.path.startsWith('/')||f.path.split('/').some(s=>s==='.'||s==='..'||!s)||used.has(f.path))throw Error('Ruta inválida o repetida en ZIP.');used.add(f.path);const name=ENCODER.encode(f.path),data=ENCODER.encode(f.content),crc=crc32(data),l=buffer(30),c=buffer(46);l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x0800);l.u16(12,0x5821);l.u32(14,crc);l.u32(18,data.length);l.u32(22,data.length);l.u16(26,name.length);c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x0800);c.u16(14,0x5821);c.u32(16,crc);c.u32(20,data.length);c.u32(24,data.length);c.u16(28,name.length);c.u32(42,offset);local.push(l.a,name,data);central.push(c.a,name);offset+=l.a.length+name.length+data.length;centralSize+=c.a.length+name.length;}const end=buffer(22);end.u32(0,0x06054b50);end.u16(8,files.length);end.u16(10,files.length);end.u32(12,centralSize);end.u32(16,offset);return new Blob([...local,...central,end.a],{type:'application/zip'});}
export class DiveWorkspace {
 #generation=0;#state='idle';#type=null;#raw='';#input=null;#document=null;#files=[];#manifest=null;#blob=null;#zipHash='';#next=0;#busy=false;#trace=[];
 get view(){return {state:this.#state,type:this.#type,next:this.#next,busy:this.#busy,trace:clone(this.#trace),document:this.#document?clone(this.#document):null,files:this.#files.map(f=>({...f})),manifest:this.#manifest?clone(this.#manifest):null,zipHash:this.#zipHash,zipSize:this.#blob?.size??0};}
 #event(action,status,details={}){this.#trace.push({action,status,at:new Date().toISOString(),...details});}
 plan(type,raw){if(this.#busy)throw Error('Detén antes la ejecución.');if(!KINDS.has(type)||typeof raw!=='string'||!raw.trim()||ENCODER.encode(raw).length>MAX)throw Error('Tipo o entrada no admitidos (máx. 16 KiB).');this.reset();this.#type=type;this.#raw=raw;this.#state='planned';this.#event('plan','ready',{steps:DIVE_STEPS.map(x=>x.id)});return this.view;}
 confirm(){if(this.#state!=='planned')throw Error('No hay plan pendiente.');this.#state='confirmed';this.#event('consent','confirmed');return this.view;}
 cancel(){if(!['planned','confirmed','running'].includes(this.#state))return this.view;++this.#generation;this.#state='cancelled';this.#busy=false;this.#clearArtifacts();this.#event('stop','cancelled');return this.view;}
 reset(){++this.#generation;this.#state='idle';this.#type=null;this.#raw='';this.#next=0;this.#busy=false;this.#trace=[];this.#clearArtifacts();return this.view;}
 #clearArtifacts(){this.#input=null;this.#document=null;this.#files=[];this.#manifest=null;this.#blob=null;this.#zipHash='';}
 async step(){if(!['confirmed','running'].includes(this.#state)||this.#busy||this.#next>=DIVE_STEPS.length)throw Error('Paso no autorizado.');const generation=this.#generation,action=DIVE_STEPS[this.#next].id;this.#busy=true;this.#state='running';const valid=()=>generation===this.#generation;const start=performance.now();this.#event(action,'started');
 try{
  let details={};
  switch(action){
   case 'prepare': {const parsed=JSON.parse(this.#raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('El borrador debe ser un objeto JSON.');this.#input=parsed;details={bytes:ENCODER.encode(this.#raw).length};break;}
   case 'validate': {const checked=await validate(this.#type,this.#input,[]);if(!valid())return this.view;if(!checked.ok)throw Error('Contrato inválido: '+JSON.stringify(checked.errors??checked).slice(0,2048));const h=await digest(json(checked.document));if(!valid())return this.view;this.#document=checked.document;details={kind:checked.document.kind,documentSha256:h};break;}
   case 'preview': {const files=portableFiles(this.#document);if(!files.length||files.length>32)throw Error('Número de archivos no permitido.');const result=await Promise.all(files.map(async f=>({...f,sha256:await digest(f.content)})));if(!valid())return this.view;if(result.reduce((n,f)=>n+ENCODER.encode(f.content).length,0)>256*1024)throw Error('Salida demasiado grande.');this.#files=result;details={files:result.map(f=>({path:f.path,sha256:f.sha256}))};break;}
   case 'package': {const contract={path:'artifact.json',content:json(this.#document)};const files=[contract,...this.#files];const hashes=await Promise.all(files.map(async f=>({path:f.path,sha256:await digest(f.content)})));if(!valid())return this.view;const manifest={format:'uiep-dive-local-v1',type:this.#type,ref:`${this.#document.kind}/${this.#document.metadata.id}@${this.#document.metadata.version}`,files:hashes,validation:'static',modelExecuted:false,codeExecuted:false,trace:clone(this.#trace)};const blob=zip([...files,{path:'manifest.json',content:json(manifest)}]);const h=await digest(await blob.arrayBuffer());if(!valid())return this.view;this.#manifest=manifest;this.#blob=blob;this.#zipHash=h;details={zipSize:blob.size,zipSha256:h,files:files.length+1};break;}
   default: throw Error('Acción no permitida.');
  }
  if(valid()){this.#event(action,'completed',{ms:Math.round(performance.now()-start),...details});++this.#next;this.#state=this.#next===DIVE_STEPS.length?'completed':'confirmed';}
 }catch(e){if(valid()){this.#state='failed';this.#clearArtifacts();this.#event(action,'failed',{error:String(e?.message??e).slice(0,2048)});}}finally{if(valid())this.#busy=false;}return this.view;}
 download(){if(this.#state!=='completed'||!this.#blob)throw Error('Completa el plan antes de descargar.');this.#event('download','prepared',{zipSha256:this.#zipHash});return {blob:this.#blob,name:`dive-${this.#document.metadata.id}-${this.#document.metadata.version}.zip`,sha256:this.#zipHash};}
}
