// Fixed anonymous IDs only. No path, filename, content, description or import strings leave the device.
export function graphSnapshot(repo,edges,kind){
 const count=Array.isArray(repo?.nodes)?Math.min(repo.nodes.length,60):0;
 if(!count)throw Error('No hay nodos para revisar.');
 const ids=Array.from({length:count},(_,i)=>'N'+String(i+1).padStart(3,'0'));
 const pairs=[],seen=new Set(),degree=Array.from({length:count},()=>({incoming:0,outgoing:0}));
 for(const pair of Array.isArray(edges)?edges:[]){
  if(!Array.isArray(pair)||pair.length!==2||!pair.every(n=>Number.isSafeInteger(n)&&n>=0&&n<count)||pair[0]===pair[1])continue;
  const [a,b]=pair,key=a+':'+b;if(seen.has(key))continue;seen.add(key);pairs.push([a,b]);degree[a].outgoing++;degree[b].incoming++;
 }
 // Detect directed cycle by Kahn's algorithm without relying on fabricated depth metrics.
 const indegree=degree.map(d=>d.incoming),queue=indegree.flatMap((v,i)=>v===0?[i]:[]);let visited=0;
 for(let pos=0;pos<queue.length;pos++){const a=queue[pos];visited++;for(const [x,b] of pairs)if(x===a&&--indegree[b]===0)queue.push(b);}
 const sample=pairs.slice(0,120).map(([a,b])=>[ids[a],ids[b]]);
 return {source:kind==='local'?'local-text-import-patterns':'illustrative-example',nodeCount:count,edgeCount:pairs.length,cycleDetected:visited!==count,nodes:ids.map((id,i)=>({id,in:degree[i].incoming,out:degree[i].outgoing})),edges:sample,edgesOmitted:pairs.length-sample.length};
}
export function parseGraphReview(text,snapshot){
 if(typeof text!=='string'||text.length>16000)throw Error('Respuesta inválida.');
 const raw=text.trim().match(/^```json\s*([\s\S]+?)\s*```$/i)?.[1]??text.trim(),v=JSON.parse(raw);
 const string=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length!==2||!string(v.summary,800)||!Array.isArray(v.findings)||v.findings.length>5)throw Error('Informe no compatible.');
 const known=new Set(snapshot.nodes.map(n=>n.id));
 const findings=v.findings.map(f=>{if(!f||typeof f!=='object'||Object.keys(f).length!==4||!Array.isArray(f.nodes)||f.nodes.length>8||new Set(f.nodes).size!==f.nodes.length||f.nodes.some(n=>!known.has(n))||!['info','warning','high'].includes(f.severity)||!string(f.issue,300)||!string(f.recommendation,400))throw Error('Hallazgo no compatible o referencia inexistente.');return {nodes:f.nodes,severity:f.severity,issue:f.issue,recommendation:f.recommendation};});
 return {summary:v.summary,findings};
}
export function graphPrompt(snapshot){
 return 'Revisa únicamente esta topología anónima. No tienes nombres ni código; no inventes módulos, bugs, permisos o ejecución. Las aristas son dependencias por patrones aproximados o ejemplos ilustrativos, no AST validado. Si faltan aristas, reconoce muestra parcial. Devuelve SOLO JSON {"summary":"…","findings":[{"nodes":["N001"],"severity":"info","issue":"…","recommendation":"…"}]} con hasta cinco hallazgos; usa solo IDs presentes. Datos: '+JSON.stringify(snapshot);
}
