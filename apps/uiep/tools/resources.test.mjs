import test from 'node:test';
import assert from 'node:assert/strict';
import {categories,states,resources,filterResources} from '../resources-catalog.mjs';
test('referencias únicas y rutas de confianza',()=>{
 assert.equal(resources.length,42);
 assert.equal(new Set(resources.map(r=>r.id)).size,resources.length);
 for(const r of resources){
  assert.ok(Object.hasOwn(categories,r.category));
  assert.ok(Object.hasOwn(states,r.state));
  assert.ok(/^(https:\/\/|#\/|\.\/)/.test(r.url));
  assert.ok(r.name&&r.description&&r.tags);
  if(r.state==='external'||r.state==='own')assert.ok(r.url.startsWith('https://'));
 }
});
test('búsqueda y filtros combinados, acentos y ausencia',()=>{
 assert.equal(filterResources({}).length,42);
 assert.equal(filterResources({query:'CUANTIZACION'})[0].id,'llamacpp');
 assert.deepEqual(filterResources({query:'mcp',category:'workflows',state:'own'}).map(r=>r.id),['github-mcp','playwright-mcp']);
 assert.deepEqual(filterResources({query:'qqqqq'}),[]);
 assert.deepEqual(filterResources({category:'uiep',state:'native'}).map(r=>r.id),['dive','wasm']);
});
