// Guided editor and explicit local snapshot; no remote requests or credentials.
export const GUIDED_TYPES = ['agent','tool-collection','workflow'];
export const SNAPSHOT_KEY = 'uiep-guided-backup-v1';
const simple = /^[a-z0-9][a-z0-9-]{2,63}$/;
const version = /^\d+\.\d+\.\d+$/;
const sensitive = /(?:\b(?:sk-[a-zA-Z0-9_-]{12,}|gh[pousr]_[a-zA-Z0-9_]{12,}|Bearer\s+\S+|(?:api[_ -]?key|password|contrase[ñn]a|token)\s*[:=]\s*\S+)|[\w.%+-]+@[\w.-]+\.[a-z]{2,}|-----BEGIN [A-Z ]+PRIVATE KEY-----|\b(?:\+\d{1,3}[ -]?)?\d{9,}\b)/i;
const clean=(value,max,label)=>{if(typeof value!=='string'||value.trim().length===0||value.length>max)throw Error(label+' no válido.');return value.trim();};
export function guidedInput(type, form) {
 const id=clean(form.id,64,'ID'), v=clean(form.version,30,'Versión'), name=clean(form.name,110,'Nombre');
 if(!simple.test(id)||!version.test(v))throw Error('Usa un ID de 3–64 letras minúsculas o guiones y una versión x.y.z.');
 const base={id,version:v,name};
 if(type==='agent')return {...base,role:clean(form.role,110,'Rol'),objective:clean(form.objective,1000,'Objetivo'),system:clean(form.system,4000,'Instrucciones'),profile:'external-model-profile',memory:{enabled:false,strategy:'none'}};
 if(type==='tool-collection'){const toolId=clean(form.toolId,64,'Herramienta');if(!simple.test(toolId))throw Error('ID de herramienta inválido.');return {...base,tools:[{toolId,policy:{approvalRequired:true,maxConcurrency:1}}],externalToolIds:[toolId]};}
 if(type==='workflow'){const agent=clean(form.agent,64,'Agente');if(!simple.test(agent))throw Error('Agente no válido.');return {...base,steps:[{agent}]};}
 throw Error('Tipo no guiado.');
}
export function fieldsFor(type,input) {
 if(!input||!GUIDED_TYPES.includes(type))return null;
 const {id,version,name}=input,base={id,version,name};
 if(type==='agent')return {...base,role:input.role,objective:input.objective,system:input.system};
 if(type==='tool-collection')return {...base,toolId:input.tools?.[0]?.toolId};
 return {...base,agent:input.steps?.[0]?.agent};
}
export function backup(type,input) {
 const rebuilt=guidedInput(type,fieldsFor(type,input));
 // Never persist freeform advanced JSON, external profiles, extra fields or raw secrets.
 if(JSON.stringify(rebuilt)!==JSON.stringify(input))throw Error('Solo se puede guardar una versión del formulario guiado.');
 if(sensitive.test(JSON.stringify(rebuilt)))throw Error('El respaldo parece contener datos personales o credenciales. Retíralos primero.');
 return {type,input:rebuilt};
}
export function buildSnapshot(entries,edges) {
 if(entries.length>50)throw Error('Máximo de 50 versiones locales.');
 const records=entries.map(e=>{if(!e.guided)throw Error('Hay artefactos en modo avanzado: descarga sus ZIP por separado y guarda solo una sesión guiada.');return backup(e.guided.type,e.guided.input);});
 return {format:'uiep-guided-backup-v1',records,edges:[...edges]};
}
export async function restoreSnapshot(value,validate,portableFiles,topoSortDraft) {
 if(!value||value.format!=='uiep-guided-backup-v1'||!Array.isArray(value.records)||value.records.length>50||!Array.isArray(value.edges)||value.edges.length>50)throw Error('Respaldo incompatible.');
 const out=[],docs=[],keys=new Set();
 for(const record of value.records){const {type,input}=backup(record.type,record.input);const check=await validate(type,input,docs);if(!check.ok)throw Error('Contrato o referencia no válidos: '+input.id);const doc=check.document,key=doc.kind+'/'+doc.metadata.id+'@'+doc.metadata.version;if(keys.has(key))throw Error('Versión duplicada.');keys.add(key);docs.push(doc);out.push({key,doc,files:[...portableFiles(doc),...(check.extraFiles??[])],guided:{type,input}});}
 const map=new Map();
 for(const e of value.edges){if(!Array.isArray(e)||e.length!==2||!keys.has(e[0])||!(e[1]===null||keys.has(e[1]))||map.has(e[0]))throw Error('Referencia de composición inválida.');map.set(e[0],e[1]);}
 const modules=[...map].map(([ref,dep])=>({ref,dependencies:dep?[{ref:dep}]:[]}));
 if(modules.some(m=>m.dependencies.some(d=>!map.has(d.ref)))||!topoSortDraft(modules).ok)throw Error('Composición con dependencia ausente o ciclo.');
 return {out,map};
}
