import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker,{normalize} from '../backend-demo/worker.mjs';
function env(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../backend-demo/schema.sql',import.meta.url),'utf8'));
 return {DEMO_DB:{prepare(sql){return {bind(...args){const s=db.prepare(sql);return {first:async()=>s.get(...args),run:async()=>({meta:{changes:Number(s.run(...args).changes)}})}}}}}};
}
const fake={settings:{'Nombre de la estación':'Ficticia'},templates:[{id:1,phase:'apertura',task_name:'Revisar'}],entries:[{id:1,template_id:1,phase:'apertura',date:'2026-12-29',completed:true}],products:[{id:1,name:'Agua demo',category:'otros'}],batches:[{id:1,product_id:1,batch_code:'FICT-001',quantity:2,expiry_date:'2027-01-03'}],incidents:[{id:1,description:'Incidencia ficticia',status:'abierta',urgency:'media'}],timesheet:[{id:1,date:'2026-12-29',shift_type:'noche',start_time:'22:00',end_time:'06:00',break_minutes:20}]};
function request(method,token,body,origin='https://api.msbross.me'){
 return new Request('https://worker.test/v1/state',{method,headers:{Origin:origin,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
}
test('CRUD session state, CAS, isolation, delete',async()=>{
 const e=env(),a='a'.repeat(64),b='b'.repeat(64);
 let r=await worker.fetch(request('PUT',a,{consent:true,revision:0,data:fake}),e);
 assert.equal(r.status,200);assert.equal((await r.json()).revision,1);
 r=await worker.fetch(request('GET',a),e);assert.deepEqual((await r.json()).data,fake);
 r=await worker.fetch(request('GET',b),e);assert.equal((await r.json()).data,null);
 const changed=structuredClone(fake);changed.entries[0].completed=false;changed.batches[0].quantity=5;changed.incidents=[];
 r=await worker.fetch(request('PUT',a,{consent:true,revision:1,data:changed}),e);assert.equal(r.status,200);
 r=await worker.fetch(request('PUT',a,{consent:true,revision:1,data:fake}),e);assert.equal(r.status,409);
 r=await worker.fetch(request('GET',a),e);assert.deepEqual((await r.json()).data,changed);
 r=await worker.fetch(request('DELETE',a),e);assert.equal(r.status,200);
 r=await worker.fetch(request('GET',a),e);assert.equal((await r.json()).data,null);
});
test('invalid data rejected without changes',async()=>{
 const e=env(),a='a'.repeat(64);
 const bad=structuredClone(fake);bad.timesheet[0].break_minutes=480;
 assert.throws(()=>normalize(bad));
 let r=await worker.fetch(request('PUT',a,{consent:true,revision:0,data:bad}),e);assert.equal(r.status,400);
 r=await worker.fetch(request('PUT',a,{consent:false,revision:0,data:fake}),e);assert.equal(r.status,400);
 r=await worker.fetch(request('GET',a,undefined,'https://evil.test'),e);assert.equal(r.status,403);
 const photo=structuredClone(fake);photo.incidents[0].images=['data:image/png;base64,xxx'];assert.throws(()=>normalize(photo));
 r=await worker.fetch(request('GET',a),e);assert.equal((await r.json()).data,null);
});
