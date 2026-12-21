// Adaptación declarativa de los contratos P14. No importa servicios de ejecución.
import {API_VERSION,validateSpec,validateEngineeringArtifact,EntityIdSchema,SemVerSchema} from '@uiep/agent-spec';
import {buildMcpServerFiles} from './mcp-server-export.service';
import {buildLocalRagFiles} from './rag-local-export.service';
import {buildHarnessOutputFiles} from './harness-output-export.service';
import {validateSourceContract,buildSourceProjectFiles} from './source-project-builder.service';
import {validateExtensionSource,buildBrowserExtensionFiles} from './browser-extension-builder.service';
import {buildPreset} from './engineering-draft';
import {topoSortDraft} from './engineering';
type Doc=any;
export const kinds:Record<string,string>={agent:'Agent',workflow:'Workflow','knowledge-base':'KnowledgeBase','tool-collection':'ToolCollection',evaluation:'EvaluationDataset','rag-system':'RagSystem','multi-agent-system':'MultiAgentSystem','mcp-server':'McpServerManifest','prompt-system':'PromptSystem','skill-pack':'SkillPack',framework:'Framework',harness:'Harness',application:'Application','agentic-app':'AgenticApp','api-platform':'ApiPlatform',saas:'Saas','source-project':'SourceProject'};
const slug=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,63);
export const stable=(v:any):string=>v===null||typeof v!=='object'?JSON.stringify(v)??'null':Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
const sha=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const need=(v:any,message:string)=>{if(!v)throw Error(message);return v;};
const lookup=(docs:Doc[],kind:string,id:string,version?:string)=>{const matches=docs.filter(d=>d.kind===kind&&d.metadata.id===id&&(!version||d.metadata.version===version));return need(matches.length===1&&matches[0],`Registra una versión inequívoca de ${kind}/${id}${version?'@'+version:''} en esta sesión.`);};
const metadata=(id:string,name:string,version:string)=>({id,name,version,description:'Contrato declarativo UIEP creado localmente; ejecución externa no comprobada.'});
const graph=(modules:any[],key:string)=>{need(new Set(modules.map(m=>m[key])).size===modules.length,'Módulos duplicados.');const g=topoSortDraft(modules.map(m=>({ref:m[key],dependencies:(m.dependencies??[]).map((ref:string)=>({ref}))})));need(g.ok,'Ciclo o dependencia de módulo inválida.');};
const externalTools=(input:any,ids:string[])=>{const declared=new Set(input.externalToolIds??[]);need(ids.every(id=>declared.has(id)), 'Declara explícitamente cada herramienta externa en externalToolIds; no hay ToolRegistry ni verificación de conexión.');};
export function familyPreset(type:string,docs:Doc[],target='api-contract'){
 const last=(kind:string)=>docs.filter(d=>d.kind===kind).at(-1);
 const ref=(kind:string)=>{const d=last(kind);return d&&{kind,id:d.metadata.id,version:d.metadata.version,name:d.metadata.name};};
 const agent=ref('Agent'),api=ref('ApiPlatform'),app=ref('Application'),wf=last('Workflow'),kb=last('KnowledgeBase');
 const tool={kind:'Tool',id:'external-text-tool',version:'1.0.0',name:'Herramienta externa declarada'};
 const r=({workflow:agent,'rag-system':agent,harness:agent,framework:agent,application:api,'agentic-app':agent,saas:app,'source-project':target==='browser-extension'?app:api,'tool-collection':tool,'mcp-server':tool} as any)[type];
 let p:any=buildPreset(type,r,target==='browser-extension');
 if(type==='multi-agent-system'){
   if(!wf)return null;
   const ids=[...new Set(wf.spec.nodes.filter((n:any)=>n.type==='agent').map((n:any)=>n.agentSpecId))];
   if(ids.length<2)return null;
   p={name:'Equipo de revisión',coordinationWorkflowId:wf.metadata.id,members:ids.map(agent=>({agent,role:'especialista'})),style:'pipeline',sharedMemory:false};
 }
 if(type==='tool-collection'||type==='mcp-server')p.externalToolIds=[tool.id];
 if(type==='agent')p.profile='external-model-profile';
 if(type==='rag-system'&&p&&kb)p.bindings=[{agent:agent.id,sourceIds:kb.spec.sources.map((s:any)=>s.sourceId)}];
 if(type==='api-platform')p.auth='none';
 if(!p)return null;
 if(r&&['framework','application','saas'].includes(type)){
  const c=type==='framework'?p.components[0].ref:p.modules[0].componentRef;c.version=r.version;
 }
 return {...p,id:p.id??({'skill-pack':'pack-de-revision','prompt-system':'prompts-de-revision'} as any)[type]??'public-'+type,version:p.version??'1.0.0'};
}
export async function buildFamily(type:string,i:any,docs:Doc[]){
 try{
  need(i&&typeof i==='object'&&!Array.isArray(i),'Entrada JSON de tipo objeto requerida.');
  const id=i.id??i.serverId??slug(i.name??''),version=i.version??'1.0.0',name=i.name??id;
  need(EntityIdSchema.safeParse(id).success&&SemVerSchema.safeParse(version).success,'Identidad o versión inválidas.');
  const files:{path:string,content:string}[]=[];
  let s:any;
  const agent=(a:string)=>lookup(docs,'Agent',a);
  const component=(r:any)=>{const d=lookup(docs,r.kind,r.id,r.version);return {...r,version:d.metadata.version};};
  const sourceIds=docs.filter(d=>d.kind==='KnowledgeBase').flatMap(d=>d.spec.sources.map((s:any)=>s.sourceId));
  const sources=(ids:string[])=>need(ids.every(x=>sourceIds.includes(x)),'Fuente inexistente: registra KnowledgeBase primero.');
  switch(type){
   case 'agent':
    externalTools(i,(i.tools??[]).map((t:any)=>t.id));
    s={identity:{role:i.role,objective:i.objective},model:{profile:i.profile??'external-model-profile'},instructions:{system:i.system},tools:i.tools??[],memory:i.memory??{enabled:false,strategy:'none'},orchestration:{mode:'single-agent',maxIterations:i.maxIterations??4},security:{approvalRequired:i.approvalRequired??[]},evaluation:{}};break;
   case 'workflow': {
    const nodes=i.steps.map((v:any,n:number)=>{agent(v.agent);return {id:v.id??'paso-'+(n+1),type:'agent',agentSpecId:v.agent,input:v.input??(n===0?'{{input}}':'{{prev}}'),retries:v.retries??0};});
    for(const br of i.branches??[]){const n=nodes.findIndex((v:any)=>v.id===br.after);need(n>=0,'Paso de rama inexistente');nodes.splice(n+1,0,{id:br.after+'-ramificar',type:'condition',input:'{{'+br.after+'}}',check:{op:br.op,value:br.value??'',caseSensitive:br.caseSensitive??false},then:br.then,else:br.else});}
    s={start:nodes[0]?.id,nodes};break;
   }
   case 'multi-agent-system':{
    const workflow=lookup(docs,'Workflow',i.coordinationWorkflowId);
    const members=i.members.map((m:any)=>{agent(m.agent);return {agentSpecId:m.agent,role:m.role,responsibilities:m.responsibilities};});
    const ids=new Set(members.map((m:any)=>m.agentSpecId)), wfids=new Set(workflow.spec.nodes.filter((n:any)=>n.type==='agent').map((n:any)=>n.agentSpecId));
    need(ids.size>=2&&ids.size===members.length&&ids.size===wfids.size&&[...ids].every(x=>wfids.has(x)),'Crea un workflow con dos o más agentes distintos y miembros coincidentes.');
    s={coordinationWorkflowId:workflow.metadata.id,style:i.style??'pipeline',members,sharedMemory:i.sharedMemory??false};break;
   }
   case 'knowledge-base':{
    need(Array.isArray(i.sources)&&i.sources.length>0&&i.sources.length<=16,'Introduce 1–16 documentos explícitos.');
    const ss=[];for(const src of i.sources){need(typeof src.text==='string'&&src.text.length>0&&src.text.length<=100000,'Texto local no vacío de hasta 100.000 caracteres.');const sourceId='doc-'+(await sha(src.title+'\n'+src.text)).slice(0,32);ss.push({sourceId,title:src.title});files.push({path:'documents/'+sourceId+'.txt',content:src.text});}
    need(new Set(ss.map(x=>x.sourceId)).size===ss.length,'Documentos duplicados.');
    s={sources:ss,bindings:(i.bindings??[]).map((b:any)=>{agent(b.agent);return {agentSpecId:b.agent,sourceIds:b.sourceTitles.map((t:string)=>{const m=ss.filter(x=>x.title===t);return need(m.length===1&&m[0],'Título de fuente ambiguo o inexistente').sourceId;})};}),notes:i.notes};break;
   }
   case 'rag-system':
    need(i.agents?.length,'Selecciona agentes locales.');i.agents.forEach(agent);
    s={bindings:(i.bindings??[]).map((b:any)=>{agent(b.agent);need(i.agents.includes(b.agent),'Agente no seleccionado.');sources(b.sourceIds);return {agentSpecId:b.agent,sourceIds:b.sourceIds};}),retrieval:{minScore:i.minScore??0.7,topK:i.topK??4},citations:{format:i.citationsFormat??'[n]'},evaluation:i.thresholds?{thresholds:i.thresholds}:undefined};break;
   case 'tool-collection':
    externalTools(i,i.tools.map((t:any)=>t.toolId));need(new Set(i.tools.map((t:any)=>t.toolId)).size===i.tools.length,'Herramientas duplicadas.');s={tools:i.tools,notes:i.notes};break;
   case 'mcp-server':
    externalTools(i,i.tools);s={serverId:i.serverId??id,transport:'http-json-rpc',tools:i.tools.map((t:string)=>({name:slug(t),sourceToolId:t,exposed:true})),prompts:i.prompts??[],resources:i.resources??[],notes:'Herramientas externas declaradas; sin conexión ni credenciales.'};break;
   case 'evaluation':
    s={cases:i.cases.map((c:any,n:number)=>({...c,id:'caso-'+(n+1)})),metrics:['recall','precision','mrr'],thresholds:i.thresholds??{}};break;
   case 'harness':
    need(i.targets?.length,'Selecciona agente objetivo.');i.targets.forEach(agent);externalTools(i,i.allowedTools??[]);
    s={targetRefs:i.targets,allowedTools:i.allowedTools??[],limits:i.limits??{},fixtures:i.fixtures??[],offlineChecks:i.offlineChecks,testCases:(i.testCases??[]).map((t:any,n:number)=>({id:'caja-'+(n+1),datasetRef:t.dataset?lookup(docs,'EvaluationDataset',t.dataset).metadata.id:undefined}))};break;
   case 'framework':{
    const comps=(cs:any[])=>cs.map(c=>{const r=component(c.ref);return {...c,ref:r,registeredVersion:r.version};});
    graph(i.modules??[],'id');s={description:i.description,conventions:i.conventions,components:comps(i.components),extensionPoints:i.extensionPoints??[],modules:(i.modules??[]).map((m:any)=>({...m,components:comps(m.components)}))};break;
   }
   case 'api-platform':
    i.endpoints.forEach((e:any)=>{if(e.agentBinding)agent(e.agentBinding);});
    s={title:name,description:i.description,auth:{type:i.auth??'console-session',...(i.auth==='console-session'?{csrfHeader:'x-uiep-console'}:{})},endpoints:i.endpoints};break;
   case 'application':case 'saas':{
    const modules=i.modules.map((m:any)=>({...m,componentRef:m.componentRef?component(m.componentRef):undefined,dependencies:m.dependencies??[]}));
    graph(modules,'ref');need(modules.every((m:any)=>m.dependencies.every((d:string)=>modules.some((x:any)=>x.ref===d))),'Dependencia de módulo inexistente.');
    s={entryModule:i.entryModule,modules,description:i.description,config:{envVarNames:i.envVarNames??[],...(type==='application'?{runtime:i.runtime??'uiep-backend'}:{})},...(type==='saas'?{tenancy:{model:i.tenancy??'multi-tenant-ready',isolation:'logical',identity:'console-session',roles:i.roles??[{name:'admin',permissions:[]}]}}:{})};break;
   }
   case 'agentic-app':
    externalTools(i,i.tools??[]);s={description:i.description,agents:i.agents.map((a:any)=>({agentSpecId:agent(a.agent).metadata.id,role:a.role})),workflows:(i.workflows??[]).map((w:string)=>lookup(docs,'Workflow',w).metadata.id),tools:i.tools??[],knowledge:i.knowledge??[],surfaces:i.surfaces,guardrails:i.guardrails??{}};sources(s.knowledge.map((k:any)=>k.sourceId));break;
   case 'source-project':{
    const ext=i.target==='browser-extension',from=lookup(docs,ext?'Application':'ApiPlatform',ext?i.applicationId:i.apiId,ext?i.applicationVersion:i.apiVersion);
    const checked:any=ext?validateExtensionSource(from,version):validateSourceContract(from);
    if(!checked.ok)return checked;
    const source=ext?buildBrowserExtensionFiles(checked.application,version):buildSourceProjectFiles(checked.contract,version);
    s={from:{kind:from.kind,id:from.metadata.id,version:from.metadata.version},runtime:ext?'browser-extension-mv3':'node-http',files:source,build:{steps:['npm run build','npm test',ext?'Cargar extensión local':'npm start'],note:'Proyecto de alcance fijo para uso externo; sin IA ni lógica de negocio.'},contentHash:(await sha(stable(source))).slice(0,32)};break;
   }
   default:throw Error('Tipo sin generador público.');
  }
  const doc={apiVersion:API_VERSION,kind:kinds[type],metadata:metadata(id,name,version),spec:s};
  const checked=type==='agent'||type==='workflow'?validateSpec(doc):validateEngineeringArtifact(doc);
  if(!checked.ok)return checked;
  if(i.externalToolIds?.length)files.push({path:'external-tool-requirements.json',content:JSON.stringify({toolIds:i.externalToolIds,verified:false,connected:false},null,2)});
  return {ok:true,document:checked.spec,extraFiles:files};
 }catch(e){return {ok:false,errors:{input:[String(e instanceof Error?e.message:e)]}};}
}
export function familyFiles(doc:Doc){
 switch(doc.kind){
 case 'McpServerManifest':return buildMcpServerFiles(doc);
 case 'RagSystem':return buildLocalRagFiles(doc);
 case 'Harness':return buildHarnessOutputFiles(doc);
 case 'SourceProject':return Object.entries(doc.spec.files).map(([path,content])=>({path:'source/'+path,content:String(content)}));
 default:return [];
 }
}
