// Read-only public repository workflow, pinned to a verified commit; no code execution.
const NAME=/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO=/^[A-Za-z0-9_.-]{1,100}$/;
const SHA=/^[a-f0-9]{40}$/i;
export function parseRepo(input){
 const raw=String(input??'').trim();let owner,repo;
 if(raw.startsWith('https://')){
  const u=new URL(raw);if(u.origin!=='https://github.com'||u.username||u.password||u.search||u.hash)throw Error('Solo URLs HTTPS de GitHub, sin credenciales ni parámetros.');
  const p=u.pathname.replace(/\/$/,'').split('/');if(p.length!==3)throw Error('Usa la URL principal del repositorio.');[,owner,repo]=p;
 }else {const parts=raw.split('/');owner=parts[0];repo=parts[1];}
 if(raw.startsWith('https://')===false&&raw.split('/').length!==2)throw Error('Usa propietario/repositorio.');
 repo=repo?.replace(/\.git$/i,'');
 if(!NAME.test(owner??'')||!REPO.test(repo??'')||repo==='.'||repo==='..')throw Error('Repositorio GitHub inválido.');
 return {owner,repo};
}
async function get(path,request){
 const r=await request('https://api.github.com'+path,{headers:{Accept:'application/vnd.github+json'},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error(r.status===403||r.status===429?'Límite de GitHub alcanzado; no se usó clave.':'Repositorio o información no disponible ('+r.status+').');
 return r.json();
}
export async function inspectRepo(input,request=fetch){
 const {owner,repo}=parseRepo(input);const endpoint='/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo);
 const info=await get(endpoint,request);
 if(info?.private!==false||info.full_name?.toLowerCase()!==(owner+'/'+repo).toLowerCase()||typeof info.default_branch!=='string')throw Error('Repositorio público no confirmado.');
 const commit=await get(endpoint+'/commits/'+encodeURIComponent(info.default_branch),request);
 if(!SHA.test(commit?.sha??'')||!SHA.test(commit?.commit?.tree?.sha??''))throw Error('No se pudo fijar un commit verificable.');
 const tree=await get(endpoint+'/git/trees/'+commit.commit.tree.sha,request);
 if(!Array.isArray(tree?.tree))throw Error('Árbol raíz no disponible.');
 const files=tree.tree.filter(x=>typeof x.path==='string'&&x.path.length<=500&&['tree','blob','commit'].includes(x.type)).slice(0,200).map(x=>({path:x.path,type:x.type,size:Number.isSafeInteger(x.size)?x.size:null}));
 return {owner,repo,branch:info.default_branch,sha:commit.sha,description:typeof info.description==='string'?info.description.slice(0,500):'',language:typeof info.language==='string'?info.language:'No declarado',files,total:tree.tree.length,truncated:Boolean(tree.truncated)||tree.tree.length>files.length,zip:'https://github.com/'+owner+'/'+repo+'/archive/'+commit.sha+'.zip'};
}
export function developmentBrief(info){
 if(!info||!SHA.test(info.sha)||!NAME.test(info.owner)||!REPO.test(info.repo)||!Array.isArray(info.files))throw Error('Consulta primero el repositorio.');
 const url='https://github.com/'+info.owner+'/'+info.repo+'.git';
 return '# Plan de desarrollo · '+info.owner+'/'+info.repo+'\n\nCommit fijado: '+info.sha+'\nRama de referencia: '+info.branch+'\nLenguaje declarado: '+info.language+'\n\n## Árbol raíz verificado\n'+info.files.map(f=>'- '+(f.type==='tree'?'[dir] ':'[file] ')+f.path).join('\n')+'\n\n## Preparación segura (no se ejecutó ningún comando)\n\x60\x60\x60sh\ngit clone --no-checkout --no-recurse-submodules -- '+url+'\n# Revisa licencias, scripts, dependencias y contenido antes de extraer o ejecutar.\n# Commit de referencia: '+info.sha+'\n\x60\x60\x60\n\nDescarga oficial fijada: '+info.zip+'\n\n## Revisión\n- Examina README/licencia y las dependencias con su bloqueo.\n- No instales ni ejecutes scripts automáticamente.\n- Trabaja en una carpeta aislada y crea tus propios commits explícitamente.\n- Define pruebas reproducibles sobre datos ficticios.\n';
}
