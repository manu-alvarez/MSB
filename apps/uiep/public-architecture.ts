// New public adapters using the native UES Project v1 envelope. No native
// standalone EnterpriseArchitecture/InfrastructureStack/DeploymentArchitecture
// kinds exist. These strict configurations are a browser-specific profile.
import {z} from 'zod';
import {UES_API_VERSION, validateUESProject, EntityIdSchema,SemVerSchema} from '@uiep/agent-spec';
import {topoSortDraft} from './engineering';
export const architectureTypes=['enterprise-architecture','infrastructure-stack','deployment-architecture'];
const label=z.string().regex(/^[a-z][a-z0-9-]{0,61}[a-z0-9]$|^[a-z]$/).max(63);
const common={id:EntityIdSchema,name:z.string().min(1).max(120),version:SemVerSchema};
const action=z.enum(['read','write','approve','deploy','admin']);
const image=z.string().max(200).regex(/^[a-z0-9]+(?:[._-][a-z0-9]+)*(?:\/[a-z0-9]+(?:[._-][a-z0-9]+)*)*(?::[A-Za-z0-9][A-Za-z0-9._-]{0,63}|@sha256:[a-f0-9]{64})$/).refine(v=>!v.endsWith(':latest'),'No se admite imagen latest sin versión.');
const workload={name:label,image,uid:z.number().int().min(1000).max(65534),memoryMiB:z.number().int().min(16).max(2048),cpuMilli:z.number().int().min(10).max(2000)};
const enterprise=z.object({...common,resources:z.array(label).min(1).max(24),roles:z.array(z.object({name:label,grants:z.array(z.object({resource:label,actions:z.array(action).min(1).max(5),approvalRequired:z.boolean()}).strict()).max(24)}).strict()).min(1).max(16)}).strict();
const infra=z.object({...common,services:z.array(z.object({...workload,dependsOn:z.array(label).max(12)}).strict()).min(1).max(12)}).strict();
const deployment=z.object({...common,namespace:label,workloads:z.array(z.object({...workload,replicas:z.number().int().min(0).max(5)}).strict()).min(1).max(12)}).strict();
const schemas:any={'enterprise-architecture':enterprise,'infrastructure-stack':infra,'deployment-architecture':deployment};
const pretty=(x:unknown)=>JSON.stringify(x,null,2)+'\n';
const unique=(xs:string[])=>new Set(xs).size===xs.length;
export function architecturePreset(type:string){
 const base={id:'public-'+type,name:({'enterprise-architecture':'Política de acceso empresarial','infrastructure-stack':'Stack interno mínimo','deployment-architecture':'Plan de despliegue Kubernetes'} as any)[type],version:'1.0.0'};
 const container={name:'worker',image:'registry.k8s.io/pause:3.10',uid:65534,memoryMiB:64,cpuMilli:100};
 if(type==='enterprise-architecture')return {...base,resources:['documents','deployment'],roles:[{name:'reader',grants:[{resource:'documents',actions:['read'],approvalRequired:false}]},{name:'operator',grants:[{resource:'deployment',actions:['deploy'],approvalRequired:true}]}]};
 if(type==='infrastructure-stack')return {...base,services:[{...container,dependsOn:[]}]};
 if(type==='deployment-architecture')return {...base,namespace:'uiep-example',workloads:[{...container,replicas:1}]};
 return null;
}
function errors(e:z.ZodError){const result:Record<string,string[]>={};for(const issue of e.issues)(result[issue.path.join('.')||'input']??=[]).push(issue.message);return result;}
function check(condition:boolean,message:string){if(!condition)throw Error(message);}
const sourceRefs=['https://docs.docker.com/reference/compose-file/services/','https://kubernetes.io/docs/reference/kubernetes-api/apps/deployment-v1/','https://kubernetes.io/docs/reference/kubernetes-api/core/pod-v1/'];
export function buildArchitecture(type:string,input:unknown){
 const schema=schemas[type];if(!schema)return {ok:false,errors:{type:['Tipo de arquitectura desconocido.']}};
 const parsed=schema.safeParse(input);if(!parsed.success)return {ok:false,errors:errors(parsed.error)};
 const d=parsed.data;
 try{
  let config:any, files:Array<{path:string;content:string}>=[],artifacts:any[]=[];
  if(type==='enterprise-architecture'){
   check(unique(d.resources)&&unique(d.roles.map((r:any)=>r.name)),'Recursos o roles duplicados.');
   for(const role of d.roles){check(unique(role.grants.map((g:any)=>g.resource)),'Recurso duplicado dentro del rol '+role.name);for(const g of role.grants){check(d.resources.includes(g.resource),'Recurso no declarado: '+g.resource);check(unique(g.actions),'Acciones duplicadas.');if(g.actions.some((x:string)=>x==='admin'||x==='deploy'||x==='approve'))check(g.approvalRequired,'Las acciones sensibles requieren confirmación explícita.');}}
   config={profile:'uiep-public-enterprise-policy-v1',defaultDecision:'deny',resources:d.resources,roles:d.roles};
   artifacts=[{ref:'access-policy',type,version:d.version,configuration:config}];
   files.push({path:'architecture/access-policy.json',content:pretty(config)});
   const rows=['role,resource,action,decision',...d.roles.flatMap((r:any)=>r.grants.flatMap((g:any)=>g.actions.map((a:string)=>[r.name,g.resource,a,g.approvalRequired?'requires-approval':'allowed'].join(','))))];
   files.push({path:'architecture/access-matrix.csv',content:rows.join('\n')+'\n'});
  }else if(type==='infrastructure-stack'){
   check(unique(d.services.map((s:any)=>s.name)),'Servicios duplicados.');
   for(const s of d.services){check(unique(s.dependsOn)&&s.dependsOn.every((k:string)=>k!==s.name&&d.services.some((t:any)=>t.name===k)),'Dependencias duplicadas o inexistentes en '+s.name);}
   const graph=topoSortDraft(d.services.map((s:any)=>({ref:s.name,dependencies:s.dependsOn.map((ref:string)=>({ref}))})));
   check(graph.ok,'Ciclo de servicios.');
   config={profile:'uiep-public-compose-v1',network:'internal',services:d.services};
   artifacts=[{ref:'infra-stack',type,version:d.version,configuration:config}];
   const services=Object.fromEntries(d.services.map((s:any)=>[s.name,{image:s.image,user:String(s.uid)+':'+s.uid,read_only:true,cap_drop:['ALL'],security_opt:['no-new-privileges:true'],mem_limit:s.memoryMiB+'m',cpus:s.cpuMilli/1000,pids_limit:128,networks:['isolated'],depends_on:s.dependsOn,pull_policy:'never',restart:'no'}]));
   files.push({path:'architecture/compose.yaml',content:pretty({services,networks:{isolated:{internal:true}}})});
   files.push({path:'architecture/start-order.json',content:pretty({order:(graph as any).order,ready:false,notes:'Orden de dependencia, no readiness ni despliegue. Imágenes deben existir localmente.'})});
  }else{
   check(!['default','kube-system','kube-public','kube-node-lease'].includes(d.namespace),'Selecciona un namespace dedicado no reservado.');
   check(unique(d.workloads.map((w:any)=>w.name)),'Workloads duplicados.');
   check(d.workloads.reduce((sum:number,w:any)=>sum+w.replicas,0)<=12,'Máximo total de 12 réplicas.');
   config={profile:'uiep-public-kubernetes-v1',namespace:d.namespace,workloads:d.workloads};
   artifacts=[{ref:'deployment-plan',type,version:d.version,configuration:config}];
   const items=d.workloads.map((w:any)=>{
    const labels={'app.kubernetes.io/name':w.name,'app.kubernetes.io/part-of':d.id.slice(0,63).replace(/-+$/,'')};
    return {apiVersion:'apps/v1',kind:'Deployment',metadata:{name:w.name,namespace:d.namespace,labels},spec:{replicas:w.replicas,selector:{matchLabels:labels},template:{metadata:{labels},spec:{automountServiceAccountToken:false,enableServiceLinks:false,securityContext:{runAsNonRoot:true,runAsUser:w.uid,runAsGroup:w.uid,seccompProfile:{type:'RuntimeDefault'}},containers:[{name:w.name,image:w.image,imagePullPolicy:'Never',securityContext:{allowPrivilegeEscalation:false,readOnlyRootFilesystem:true,capabilities:{drop:['ALL']}},resources:{requests:{cpu:w.cpuMilli+'m',memory:w.memoryMiB+'Mi'},limits:{cpu:w.cpuMilli+'m',memory:w.memoryMiB+'Mi'}}}]}}}};
   });
   files.push({path:'architecture/kubernetes.json',content:pretty({apiVersion:'v1',kind:'List',items:[...items,{apiVersion:'networking.k8s.io/v1',kind:'NetworkPolicy',metadata:{name:'deny-uiep-workloads',namespace:d.namespace},spec:{podSelector:{matchLabels:{'app.kubernetes.io/part-of':d.id.slice(0,63).replace(/-+$/,'')}},policyTypes:['Ingress','Egress']}}]})});
   files.push({path:'architecture/deployment-checklist.json',content:pretty({namespace:d.namespace,requirements:['namespace existente autorizado','imágenes verificadas presentes localmente','CNI que aplique NetworkPolicy','revisión y aprobación humana','validación independiente contra cluster objetivo'],applied:false,imagesPulled:false})});
  }
  files.push({path:'architecture/README.md',content:'# '+d.name+'\n\nPerfil UES Project v1 declarativo, generado localmente. No es un kind independiente ni un runtime de UIEP. No ejecutado ni desplegado. No accede a host, cluster, imágenes o proveedores. Los tags de imágenes no se verifican; usa digest de una imagen conocida y auditada antes de operación externa. La red interna declarada y NetworkPolicy no equivalen a aislamiento de host; requieren runtime/CNI compatible. La matriz empresarial es una política declarativa, no aplica autorización real. Revisa manifiestos con herramientas del entorno autorizado.\n\nReferencias de formato:\n'+sourceRefs.map(s=>'- '+s).join('\n')+'\n'});
  const doc={apiVersion:UES_API_VERSION,kind:'Project',metadata:{id:d.id,name:d.name,version:d.version},description:'Proyecto declarativo de arquitectura generado en navegador. Sin despliegue ni runtime.',artifacts,generation:{generator:{id:'uiep-public-architecture',version:'1.0.0'},inputSpecVersion:UES_API_VERSION,validations:[{name:'browser-configuration',passed:true},{name:'ues-project-schema',passed:true}]},lifecycle:{state:'generated',note:'Contrato local; no ejecutado, no instalado ni desplegado.'}};
  const validated=validateUESProject(doc);if(!validated.ok)return validated;
  return {ok:true,document:validated.spec,extraFiles:files};
 }catch(e){return {ok:false,errors:{configuration:[e instanceof Error?e.message:String(e)]}};}
}
