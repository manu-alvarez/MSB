// Public numeric WebAssembly subset. This parser enforces boundaries before
// WebAssembly.compile; the browser remains the actual module validator.
export const limits=Object.freeze({bytes:262144,memoryPages:1024,functions:128,types:64,localsPerFunction:256,totalLocals:4096,args:8,timeoutMs:1500});
export const exportsAllowed=Object.freeze(['add','sub','mul','run','calculate']);
const magic=[0,97,115,109,1,0,0,0];
const fail=message=>{throw new Error(message)};
class Reader {constructor(data,start=0,end=data.length){this.data=data;this.i=start;this.end=end}byte(){if(this.i>=this.end)fail('Binario truncado.');return this.data[this.i++]}u32(){let n=0;for(let i=0;i<5;i++){const b=this.byte();if(i===4&&(b&240))fail('Entero LEB128 inválido.');n+=(b&127)*2**(7*i);if(!(b&128))return n;}fail('Entero LEB128 inválido.')}part(size){if(size>this.end-this.i)fail('Sección fuera de límites.');const p=new Reader(this.data,this.i,this.i+size);this.i+=size;return p}name(){const size=this.u32();if(size>64)fail('Nombre de export demasiado largo.');const part=this.part(size);return new TextDecoder('utf-8',{fatal:true}).decode(part.data.subarray(part.i,part.end));}finish(){if(this.i!==this.end)fail('Sección inválida.');}}
export function inspectCoreWasm(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<8||bytes.length>limits.bytes||!magic.every((b,i)=>bytes[i]===b))fail('Solo binario WebAssembly core v1 de hasta 256 KiB.');
 const r=new Reader(bytes,8);const types=[],fn=[],available=new Map();let memory=null,codeCount=-1,last=0,localTotal=0;
 const restricted=new Set([1,2,3,5,7,10]);
 while(r.i<r.end){const id=r.byte(),size=r.u32(),s=r.part(size);if(id===0){if(size>65536)fail('Sección custom demasiado grande.');continue;}if(!restricted.has(id))fail('Sección no admitida en el laboratorio numérico: tablas, globals, start, data y componentes quedan fuera.');if(id<=last)fail('Secciones duplicadas o desordenadas.');last=id;
  if(id===1){const n=s.u32();if(n>limits.types)fail('Demasiados tipos.');for(let i=0;i<n;i++){if(s.byte()!==0x60)fail('Solo tipos de función core numéricos.');const argc=s.u32();if(argc>limits.args)fail('Demasiados parámetros.');for(let j=0;j<argc;j++)if(s.byte()!==0x7f)fail('Solo parámetros i32.');const ret=s.u32();if(ret>1||ret===1&&s.byte()!==0x7f)fail('Solo resultados i32.');types.push({argc,ret});}}
  if(id===2){if(s.u32()!==0)fail('No se permiten imports ni WASI; ninguna capacidad del host.');}
  if(id===3){const n=s.u32();if(n>limits.functions)fail('Demasiadas funciones.');for(let i=0;i<n;i++){const t=s.u32();if(t>=types.length)fail('Tipo de función desconocido.');fn.push(t);}}
  if(id===5){const n=s.u32();if(n>1)fail('Solo una memoria lineal.');if(n===1){if(s.u32()!==1)fail('Memoria con máximo explícito; no compartida, no memory64.');const min=s.u32(),max=s.u32();if(min>max||max>limits.memoryPages)fail('Límite de memoria lineal excedido (64 MiB).');memory={min,max};}}
  if(id===7){const n=s.u32();if(n>limits.functions+1)fail('Demasiados exports.');for(let i=0;i<n;i++){const name=s.name(),kind=s.byte(),index=s.u32();if(available.has(name))fail('Export duplicado.');if(kind===0){if(index>=fn.length)fail('Función exportada inválida.');available.set(name,{kind:'function',...types[fn[index]]});}else if(kind===2&&index===0&&memory){available.set(name,{kind:'memory'});}else fail('Export no admitido.');}}
  if(id===10){codeCount=s.u32();if(codeCount!==fn.length)fail('Funciones y cuerpos no coinciden.');for(let i=0;i<codeCount;i++){const body=s.part(s.u32());const groups=body.u32();if(groups>limits.localsPerFunction)fail('Demasiados locales.');let locals=0;for(let j=0;j<groups;j++){locals+=body.u32();if(locals>limits.localsPerFunction||body.byte()!==0x7f)fail('Locales no i32 o fuera de límite.');}localTotal+=locals;if(localTotal>limits.totalLocals)fail('Límite de locales excedido.');if(body.i>=body.end)fail('Cuerpo de función vacío.');/* Browser validates the instruction stream. */}}
  s.finish();
 }
 if(fn.length===0||codeCount!==fn.length)fail('No se encontraron funciones numéricas completas.');
 const choices=[...available].filter(([name,item])=>exportsAllowed.includes(name)&&item.kind==='function'&&item.ret===1).map(([name,item])=>({name,args:item.argc}));
 if(!choices.length)fail('No hay export numérico permitido (add, sub, mul, run, calculate) con retorno i32.');return {choices,memoryMaxPages:memory?.max??0};
}
export function parseArgs(text){if(!text.trim())return[];const items=text.split(',').map(s=>s.trim());if(items.length>limits.args||items.some(s=>!/^[-]?\d{1,10}$/.test(s)))return null;const nums=items.map(Number);return nums.every(n=>Number.isInteger(n)&&n>=-(2**31)&&n<=2**31-1)?nums:null;}
export const validArgs=args=>Array.isArray(args)&&args.length<=limits.args&&args.every(n=>Number.isInteger(n)&&n>=-(2**31)&&n<=2**31-1);
// Deterministic generated artifacts: two i32 parameters and one signed i32 result.
// This is an actual WASM module (binary AST), not an AI code generator.
export function makeNumericArtifact(operation){const op={add:0x6a,sub:0x6b,mul:0x6c}[operation];if(!op||!['add','sub','mul'].includes(operation))fail('Operación no admitida.');const n=[...new TextEncoder().encode(operation)];return Uint8Array.from([...magic,1,7,1,0x60,2,0x7f,0x7f,1,0x7f,3,2,1,0,7,7,1,n.length,...n,0,0,10,9,1,7,0,0x20,0,0x20,1,op,0x0b]);}
