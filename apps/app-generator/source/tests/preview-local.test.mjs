import test from 'node:test';
import assert from 'node:assert/strict';
import {STARTER_HTML,isCompleteHtml,isolatedPreview} from '../src/hooks/preview-local.mjs';
test('starter is complete; preview adds safety policy ahead of content',()=>{assert.equal(isCompleteHtml(STARTER_HTML),true);const html=isolatedPreview(STARTER_HTML);assert.ok(html.indexOf('Content-Security-Policy')<html.indexOf('<script>'));assert.ok(html.includes("connect-src 'none'"));assert.ok(html.includes("form-action 'none'"));assert.throws(()=>isolatedPreview('<p>fragment</p>'));});
test('head created for a complete HTML document without head',()=>{assert.match(isolatedPreview('<html><body>ok</body></html>'),/^<!doctype html><meta/);});
test('public structured starter produces an interactive HTML document from validated data without script injection',async()=>{
 const {publicStarter}=await import('../src/hooks/preview-local.mjs');
 const html=publicStarter(JSON.stringify({title:'Mi plan <b>',description:'Plan de prueba',tasks:['tarea ficticia','</script><script>alert(1)</script>']}));
 assert.match(html,/Mi plan &lt;b&gt;/);assert.match(html,/let tasks=\[/);assert.ok(!html.includes('</script><script>alert(1)</script>'));assert.ok(html.includes('render();})();'));assert.throws(()=>publicStarter(JSON.stringify({title:'x',description:'y',tasks:[],code:'evil'})));
});
