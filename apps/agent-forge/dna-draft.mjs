export function parseDnaDraft(text){
 if(typeof text!=='string'||text.length>16000)throw Error('Respuesta inválida.');
 const raw=text.trim().match(/^```json\s*([\s\S]+?)\s*```$/i)?.[1]??text.trim(),d=JSON.parse(raw);
 const fields=['nombre','rol','mision','usuario','restricciones'];
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length!==fields.length||fields.some(k=>!Object.hasOwn(d,k)))throw Error('JSON de ADN no compatible.');
 for(const k of fields.slice(0,4))if(typeof d[k]!=='string'||!d[k].trim()||d[k].length>1200)throw Error('Campo ADN inválido: '+k);
 if(!Array.isArray(d.restricciones)||d.restricciones.length>8||d.restricciones.some(r=>typeof r!=='string'||!r.trim()||r.length>300))throw Error('Restricciones inválidas.');
 return Object.fromEntries(fields.map(k=>[k,d[k]]));
}
