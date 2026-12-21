import {catalog,preset,validate,portableFiles} from '../engine.mjs';
import assert from 'node:assert/strict';
const docs=[], files=new Map();
async function add(type,modify=()=>{},target='api-contract'){
 const p=preset(type,docs,target);assert(p,'missing preset '+type);modify(p);
 const r=await validate(type,p,docs);assert(r.ok, type+': '+JSON.stringify(r.errors));docs.push(r.document);
 files.set(type,[...portableFiles(r.document),...(r.extraFiles??[])]);console.log(type,r.document.kind,files.get(type).length);return r.document;
}
assert.equal(catalog.length,20);assert.equal(catalog.filter(x=>x.capabilities.generator).length,17);
const a=await add('agent');const b=await add('agent',p=>{p.id='second-agent';p.name='Verificador';});
await add('workflow',p=>p.steps=[{agent:a.metadata.id},{agent:b.metadata.id}]);
await add('multi-agent-system');await add('knowledge-base');await add('rag-system');await add('tool-collection');await add('mcp-server');await add('evaluation');await add('harness');await add('framework');await add('skill-pack');await add('prompt-system');await add('api-platform');await add('application');await add('agentic-app');await add('saas');await add('source-project');await add('source-project',p=>p.id='browser-extension-source','browser-extension');
for(const t of ['enterprise-architecture','infrastructure-stack','deployment-architecture']){assert.equal((await validate(t,{},docs)).ok,false);await add(t);}
assert.equal((await validate('workflow',{id:'missing-workflow',name:'missing',steps:[{agent:'does-not-exist'}]},docs)).ok,false);
console.log('PASS all 20 families (17 native + 3 UES Project) plus MV3 alternate');
