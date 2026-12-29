/* Deterministic plan compiler. It never opens a shell, connects MCP or submits commits. */
export function compilePlan({name,mode,goal}){
 name=String(name??'').trim();goal=String(goal??'').trim();
 if(!name||name.length>100||goal.length<5||goal.length>6000||!['standard','code','minimal'].includes(mode))throw Error('Introduce un nombre (máx. 100 caracteres), una intención de 5–6000 caracteres y un modo válido.');
 const runtime={standard:'Shell y subagentes; permisos por herramienta',code:'Runtime TypeScript; entorno efímero',minimal:'Bash de mínimo privilegio'}[mode];
 const nodes=[
 {id:'meta',title:'Diseñar objetivos',requirements:['Delimitar alcance, entregables y criterios de aceptación'],status:'planificado'},
 {id:'mcp',title:'Inventario MCP',requirements:['Identificar herramientas realmente instaladas','Validar esquema, permisos y destinos antes de usar'],status:'pendiente de conexión'},
 {id:'dsh',title:'Preparar ejecución',requirements:[runtime,'Inspeccionar repositorio y preparar cambios locales; sin publicar automáticamente'],status:'pendiente de ejecución'},
 {id:'ocr',title:'Auditoría y entrega',requirements:['Ejecutar pruebas reales','Adjuntar resultados verificables y SARIF si existe','Solicitar aprobación antes de publicar'],status:'pendiente de pruebas'}];
 return {version:'1.0',name,mode,goal,runtime,nodes,edges:[['meta','mcp'],['mcp','dsh'],['dsh','ocr']],permissions:{remoteActions:false,approvalRequired:true},execution:false};
}
export function asMarkdown(p){return `# ${p.name}\n\nObjetivo: ${p.goal}\n\nModo: ${p.mode} · ${p.runtime}\n\n${p.nodes.map(n=>`## ${n.title} — ${n.status}\n${n.requirements.map(x=>'- '+x).join('\n')}`).join('\n\n')}\n\nEste documento es un plan y no certifica conexiones, cambios ni pruebas.\n`;}

// Fixed topology labels, no user prompt embedded in Mermaid source.
export function asMermaid(p){if(!Array.isArray(p?.nodes)||p.nodes.map(n=>n.id).join(',')!=='meta,mcp,dsh,ocr')throw Error('Plan inválido');return 'flowchart LR\n  meta["Diseñar objetivos"] --> mcp["Definir herramientas MCP"] --> dsh["Preparar ejecución"] --> ocr["Auditoría y entrega"]\n';}
