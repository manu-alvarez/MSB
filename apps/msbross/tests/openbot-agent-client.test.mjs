import test from 'node:test';
import assert from 'node:assert/strict';
import {listAgents,startAgent,getResult,normalizeAgents,AGENT_ROOT} from '../openbot-agent-client.mjs';
const origin='https://msbross.me';
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
test('list same-site cookie only, safe aliases and no repeated data',async()=>{
 let calls=0;
 const r=await listAgents({origin,fetcher:async(url,init)=>{calls++;assert.equal(url,AGENT_ROOT+'/list');assert.equal(init.method,'GET');assert.equal(init.credentials,'include');assert.equal(init.cache,'no-store');assert.equal(init.headers,undefined);return json({agents:[{id:'harry',name:'Harry',available:true},{id:'harry',name:'duplicate',available:true},{id:'other',name:'secret alias',available:true},{id:'wolf',name:'WOLF',available:false,reason:'offline'}]});}});
 assert.deepEqual(r.map(a=>[a.id,a.available]),[['harry',true],['wolf',false]]);assert.equal(calls,1);
 assert.deepEqual(await listAgents({origin:'https://manuelalvarez.dev',fetcher:()=>{throw Error('must not fetch');}}),[]);
 assert.deepEqual(await listAgents({origin,fetcher:()=>json({},401)}),[]);
});
test('start exact payload explicit consent, no history/documents; result receipt only',async()=>{
 let calls=0;
 const receipt='0123456789abcdef0123456789abcdef';
 const r=await startAgent({origin,agent:'smith',text:'Hola fixture',request_id:'01234567-89ab-4cde-8f01-23456789abcd',consent:true,history:['private'],fetcher:async(url,init)=>{
 calls++;assert.equal(url,AGENT_ROOT+'/start');assert.equal(init.credentials,'include');assert.deepEqual(JSON.parse(init.body),{agent:'smith',text:'Hola fixture',request_id:'01234567-89ab-4cde-8f01-23456789abcd',consent:true});return json({receipt,state:'queued'});
 }});
 assert.equal(r.receipt,receipt);
 const done=await getResult({origin,receipt,fetcher:async(url,init)=>{calls++;assert.equal(url,AGENT_ROOT+'/result');assert.equal(init.credentials,'include');assert.deepEqual(JSON.parse(init.body),{receipt});return json({receipt,state:'completed',text:'fixture response'});}});
 assert.equal(done.text,'fixture response');assert.equal(calls,2);
});
test('refuse unauthorized origin, consent, unknown alias, oversize and malformed receipt before request',async()=>{
 let calls=0; const fetcher=()=>{calls++;throw Error('not called');};
 const base={origin,agent:'harry',text:'fixture',request_id:'01234567-89ab-4cde-8f01-23456789abcd',consent:true,fetcher};
 for(const change of [{consent:false},{agent:'secret'},{origin:'https://evil.test'},{text:'x'.repeat(6001)}])await assert.rejects(startAgent({...base,...change}));
 await assert.rejects(getResult({origin,receipt:'../bad',fetcher}));assert.equal(calls,0);
});
test('session revoked and invalid response fail closed, no retry',async()=>{
 const base={origin,agent:'wolf',text:'fixture',request_id:'01234567-89ab-4cde-8f01-23456789abcd',consent:true};
 let calls=0;
 await assert.rejects(startAgent({...base,fetcher:()=>{calls++;return json({},403);}}),e=>e.code==='OWNER_SESSION_REQUIRED');
 await assert.rejects(startAgent({...base,fetcher:()=>{calls++;return json({receipt:'0123456789abcdef0123456789abcdef',state:'madeup'});}}));
 await assert.rejects(getResult({origin,receipt:'0123456789abcdef0123456789abcdef',fetcher:()=>{calls++;return json({receipt:'fedcba9876543210fedcba9876543210',state:'completed'});}}));
 assert.equal(calls,3);
});
