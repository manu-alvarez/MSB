/* Local planning roles; optional explicitly chosen Ollama inference, never web research or deployment. */
import {ollamaChat} from './local-ollama.mjs';
class BaseAgent {
 constructor(id,name,icon,capabilities){Object.assign(this,{id,name,icon,capabilities});this.stats={executions:0,successes:0,failures:0,totalTime:0};}
 async execute(input,context={}){const start=performance.now();this.stats.executions++;try{const output=await this._run(input,context);this.stats.successes++;return {success:true,output,durationMs:performance.now()-start};}catch(e){this.stats.failures++;return {success:false,error:e.message,durationMs:performance.now()-start};}finally{this.stats.totalTime+=performance.now()-start;}}
 getSuccessRate(){return this.stats.executions?this.stats.successes/this.stats.executions:0;}
 getAvgTime(){return this.stats.executions?this.stats.totalTime/this.stats.executions:0;}
 toJSON(){return {...this,stats:{...this.stats,successRate:this.getSuccessRate(),avgTimeMs:this.getAvgTime()}};}
}
const msg=(role,content)=>({role,content,timestamp:new Date().toISOString()});
export class ResearchAgent extends BaseAgent {
 constructor(){super('research','Research Agent','🔍',['requirement_parsing','scope_definition','source_checklist']);}
 async _run({query},context={}){
  const goal=String(query??'').trim();if(goal.length<5||goal.length>6000)throw Error('El objetivo debe tener entre 5 y 6000 caracteres.');
  const clauses=goal.split(/[\n;]+|(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean).slice(0,12);
  const findings=context.ollama?await ollamaChat({...context.ollama,consent:true,messages:[{role:'system',content:'Analiza requisitos del objetivo. Propón observaciones verificables para el plan, sin afirmar haber consultado fuentes ni ejecutado herramientas.'},{role:'user',content:goal}]}):'Requisitos extraídos del objetivo introducido; no se consultaron fuentes externas.';
  return {researchData:{goal,clauses,sources:[],findings,timestamp:new Date().toISOString()},message:msg('research',`${clauses.length} requisito(s) separados en local. ${context.ollama?'Análisis mediante Ollama seleccionado. ':''}Fuentes consultadas: 0.`)};
 }
}
export class SupervisorAgent extends BaseAgent {
 constructor(){super('supervisor','Supervisor Agent','🎯',['structure_validation','route_decision']);}
 async _run({researchData,query}){
  const checks=[['Objetivo presente',typeof query==='string'&&query.trim().length>=5],['Requisitos disponibles',Array.isArray(researchData?.clauses)&&researchData.clauses.length>0],['Sin fuentes inventadas',Array.isArray(researchData?.sources)&&researchData.sources.length===0]];
  if(checks.some(([,ok])=>!ok))throw Error('El alcance no está listo para generar un plan.');
  return {supervisorDecision:'proceed',qualityScore:checks.filter(([,ok])=>ok).length/checks.length,nextNode:'drafting',message:msg('supervisor',`${checks.length}/${checks.length} comprobaciones de estructura superadas. No es una evaluación de calidad de IA.`)};
 }
}
export class DraftingAgent extends BaseAgent {
 constructor(){super('drafting','Drafting Agent','✍️',['proposal_generation','action_planning','hitl_preparation']);}
 async _run({query,researchData},context={}){
  if(!researchData?.clauses?.length)throw Error('Sin requisitos analizados.');
  let actions=researchData.clauses.map((clause,i)=>`Requisito ${i+1}: ${clause} — definir una prueba de aceptación y verificar dependencias.`);
  if(context.ollama){
    const text=await ollamaChat({...context.ollama,consent:true,messages:[{role:'system',content:'Devuelve únicamente JSON con propiedad actions, array de 1 a 12 acciones textuales no vacías, cada una de máximo 500 caracteres. Plan revisable, no ejecución, no fuentes simuladas.'},{role:'user',content:JSON.stringify({query,findings:researchData.findings})}]});
    let value;try{value=JSON.parse(text.replace(/^\s*```(?:json)?\s*/i,'').replace(/\s*```\s*$/,''));}catch{throw Error('Ollama no devolvió un plan JSON válido.');}
    if(!Array.isArray(value.actions)||value.actions.length<1||value.actions.length>12||value.actions.some(a=>typeof a!=='string'||!a.trim()||a.length>500))throw Error('Ollama no cumplió el contrato del plan.');
    actions=value.actions.map(a=>a.trim());
  }
  actions.push('Preparar cambios reversibles y documentar permisos necesarios.','Validar resultados y registrar pruebas. Solicitar aprobación antes de cualquier publicación o cambio externo.');
  const proposal={title:'Plan de solución: '+String(query).slice(0,60),description:context.ollama?'Plan propuesto por Ollama elegido y preparado para revisión. Sin ejecución externa.':'Plan local basado exclusivamente en el objetivo. Sin ejecución externa.',actions,estimatedTime:'Por estimar tras identificar dependencias',risks:['Confirmar disponibilidad de herramientas, fuentes y permisos antes de ejecutar.'],generatedAt:new Date().toISOString(),needsHumanReview:true};
  return {proposal,message:msg('drafting',`Plan preparado con ${actions.length} tareas pendientes de revisión.`)};
 }
}
export class ExecutorAgent extends BaseAgent {
 constructor(){super('executor','Plan Recorder','⚡',['approval_record','artifact_generation','audit_logging']);}
 async _run({proposal,humanApproval}){
  if(humanApproval?.decision!=='approved')throw Error('El plan no tiene aprobación humana.');
  if(!Array.isArray(proposal?.actions)||!proposal.actions.length)throw Error('No hay plan para registrar.');
  const details=proposal.actions.map((action,i)=>({step:i+1,action,status:'pending_external_execution'}));
  return {executionResult:{success:true,scope:'local_approval_record',actionsExecuted:0,details,timestamp:new Date().toISOString()},message:msg('executor',`Plan registrado localmente: ${details.length} tareas pendientes. Acciones externas ejecutadas: 0.`)};
 }
}
export const agents={research:new ResearchAgent(),supervisor:new SupervisorAgent(),drafting:new DraftingAgent(),executor:new ExecutorAgent()};
export const getAgent=id=>agents[id];
export const getAllAgents=()=>Object.values(agents);
