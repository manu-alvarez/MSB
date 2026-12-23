import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const VERSION = 'uiep-dive-companion/v1';
test('rechaza extensiones de alcance amplio', async () => {
  const m = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.equal(m.manifest_version,3);
  assert.deepEqual([...m.permissions].sort(),['activeTab','scripting']);
  for (const k of ['host_permissions','optional_host_permissions','optional_permissions','content_scripts','externally_connectable','background','web_accessible_resources']) assert.ok(!(k in m), k);
});
test('acepta tres planes tipados, rechaza comandos arbitrarios y campos extras', async () => {
  const { parsePlan } = await import('../core.mjs');
  assert.deepEqual(parsePlan(JSON.stringify({version:VERSION,action:'inspect'})),{version:VERSION,action:'inspect'});
  assert.equal(parsePlan(JSON.stringify({version:VERSION,action:'scroll',pixels:600})).pixels,600);
  assert.equal(parsePlan(JSON.stringify({version:VERSION,action:'gotoHeading',text:'Hola'})).text,'Hola');
  for(const candidate of [
    {version:VERSION,action:'click',selector:'button'},
    {version:VERSION,action:'inspect',tabId:12},
    {version:VERSION,action:'scroll',pixels:3000},
    {version:VERSION,action:'gotoHeading',text:'x'.repeat(161)},
    {version:'v2',action:'inspect'},
    {version:VERSION,action:'gotoHeading',text:'   '},
    ['inspect'],
  ]) assert.throws(()=>parsePlan(JSON.stringify(candidate)));
  assert.throws(()=>parsePlan('not-json'));
  assert.throws(()=>parsePlan(' '.repeat(2049)));
});
test('solo HTTPS públicos; rechaza local, IP literal, credenciales y páginas internas', async()=>{
  const { isAllowedPage } = await import('../core.mjs');
  assert.equal(isAllowedPage('https://example.com/doc?a=1'),true);
  for(const url of ['http://example.com','https://localhost','https://127.0.0.1:41731','https://192.168.1.1','https://[::1]','https://app.local','https://test.internal','https://device.tail12.ts.net','https://user:pass@example.com','chrome://extensions','file:///tmp/x','https://127.0.0.1.nip.io']) assert.equal(isAllowedPage(url),false,url);
});
test('ningún cambio de pestaña o URL entre vista previa y ejecutar',async()=>{
  const { sameTarget } = await import('../core.mjs');
  assert.equal(sameTarget({id:42,url:'https://example.com/a'},{id:42,url:'https://example.com/a',active:true}),true);
  assert.equal(sameTarget({id:42,url:'https://example.com/a'},{id:44,url:'https://example.com/a',active:true}),false);
  assert.equal(sameTarget({id:42,url:'https://example.com/a'},{id:42,url:'https://example.com/b',active:true}),false);
  assert.equal(sameTarget({id:42,url:'https://example.com/a'},{id:42,url:'https://example.com/a',active:false}),false);
});
