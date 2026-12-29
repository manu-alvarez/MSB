import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIDED_TYPES, guidedInput, fieldsFor, buildSnapshot, restoreSnapshot } from './guided-core.mjs';
import { catalog, preset, validate, portableFiles, topoSortDraft } from './engine.mjs';
async function fixture(){
 const entries=[],docs=[];
 for(const type of GUIDED_TYPES){
  const input=guidedInput(type,fieldsFor(type,preset(type,docs)));
  const checked=await validate(type,input,docs);
  assert.equal(checked.ok,true, JSON.stringify(checked.errors));
  docs.push(checked.document);
  const doc=checked.document,key=doc.kind+'/'+doc.metadata.id+'@'+doc.metadata.version;
  entries.push({key,guided:{type,input}});
 }
 const edges=new Map([[entries[0].key,null],[entries[1].key,null],[entries[2].key,entries[0].key]]);
 return {entries,edges,snapshot:buildSnapshot(entries,edges)};
}
const restore=s=>restoreSnapshot(s,validate,portableFiles,topoSortDraft);
test('20 types preserved; three guided contracts validate and restore exact composition',async()=>{
 assert.equal(catalog.length,20);
 const {entries,snapshot}=await fixture(), restored=await restore(snapshot);
 assert.deepEqual(restored.out.map(e=>e.key),entries.map(e=>e.key));
 assert.equal(restored.map.get(entries[2].key),entries[0].key);
 assert.ok(restored.out[1].files.some(f=>f.path==='external-tool-requirements.json'));
});
test('refuse secrets, invalid schema, missing reference, cycle and non-guided entry',async()=>{
 const {entries,snapshot}=await fixture();
 for(const mutate of [s=>s.records[0].input.system='token: super-secret',s=>s.edges[2][1]='not-a-ref',s=>s.edges[0][1]=entries[2].key,s=>s.records[0].input.version='invalid',s=>s.records[2].input.steps[0].agent='missing-agent']){
  const s=structuredClone(snapshot);mutate(s);await assert.rejects(restore(s));
 }
 assert.throws(()=>buildSnapshot([{key:'advanced'}],new Map()));
});
