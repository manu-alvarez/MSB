export function parseAgentDraft(text){
 if(typeof text!=='string'||text.length>16000)throw Error('Respuesta inválida.');
 const raw=text.trim().match(/^```json\s*([\s\S]+?)\s*```$/i)?.[1]??text.trim(),d=JSON.parse(raw);
 const fields=['name','description','systemPrompt','instructions'];
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length!==fields.length||fields.some(k=>typeof d[k]!=='string'||!d[k].trim()||d[k].length>3000))throw Error('Borrador de agente no compatible.');
 return Object.fromEntries(fields.map(k=>[k,d[k]]));
}
