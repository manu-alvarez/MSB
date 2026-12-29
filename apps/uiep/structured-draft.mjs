import {guidedInput} from './guided-core.mjs';
import {validate} from './engine.mjs';
export async function parsePublicDraft(type,text){
 if(!['agent','tool-collection'].includes(type)||typeof text!=='string'||text.length>16000)throw Error('Borrador no compatible.');
 const raw=text.trim().match(/^```json\s*([\s\S]+?)\s*```$/i)?.[1]??text.trim(),value=JSON.parse(raw);
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('La respuesta no contiene un objeto JSON.');
 const fields=type==='agent'?['id','version','name','role','objective','system']:['id','version','name','toolId'];
 if(Object.keys(value).length!==fields.length||fields.some(k=>typeof value[k]!=='string'||!value[k].trim()))throw Error('El borrador no cumple los campos declarados.');
 const input=guidedInput(type,value);
 const validated=await validate(type,input,[]);
 if(!validated.ok)throw Error('El motor P14 rechazó el borrador.');
 return {type,input,document:validated.document};
}
