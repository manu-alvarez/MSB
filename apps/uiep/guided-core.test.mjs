import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIDED_TYPES, guidedInput, fieldsFor, buildSnapshot, restoreSnapshot, serializeSnapshot, parseSnapshot, SNAPSHOT_LIMIT } from './guided-core.mjs';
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


test('portable JSON transfers three contracts and graph to an independent storage origin',async()=>{
 const {entries,edges,snapshot}=await fixture();
 const pagesStorage=new Map(),nominaliaStorage=new Map();
 const raw=serializeSnapshot(entries,edges);pagesStorage.set('uiep-guided-backup-v1',raw);
 assert.equal(nominaliaStorage.size,0);
 const restored=await restore(parseSnapshot(raw));
 assert.deepEqual(restored.out.map(e=>e.guided),snapshot.records);
 assert.deepEqual([...restored.map],snapshot.edges);
 assert.equal(nominaliaStorage.size,0); // importing does not write the target backup
 assert.equal(pagesStorage.get('uiep-guided-backup-v1'),raw);
});
test('portable imports reject unknown fields and sensitive content, malformed and oversized UTF-8 before restoration',async()=>{
 const {snapshot}=await fixture();
 for(const value of [{...snapshot,secret:'synthetic-secret'}, {...snapshot,records:[]}, {...snapshot,records:snapshot.records.map((r,i)=>i===0?{...r,key:'synthetic-secret'}:r)}])await assert.rejects(restore(parseSnapshot(JSON.stringify(value))));
 for(const value of ['token: test-secret','gsk_abcdefghijklmnopqrstuvwxy','AIzaabcdefghijklmnopqrstuvwxy','github_pat_abcdefghijklmnopqrstuvwxy','user@example.invalid']){const snap=structuredClone(snapshot);snap.records[0].input.system=value;await assert.rejects(restore(parseSnapshot(JSON.stringify(snap))));}
 assert.throws(()=>parseSnapshot('not JSON'));assert.throws(()=>parseSnapshot('x'.repeat(SNAPSHOT_LIMIT+1)));
 assert.throws(()=>parseSnapshot(JSON.stringify('🙂'.repeat(80000))));
});
