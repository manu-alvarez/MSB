import fs from 'node:fs/promises';import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';
const html=await fs.readFile(new URL('./index.html',import.meta.url),'utf8');
const esc=html.match(/const escHtml = [^\n]+/)[0];
const clean=html.slice(html.indexOf('function cleanImportedConfig('),html.indexOf('function loadConfig('));
const context=vm.createContext({});vm.runInContext(esc+'\n'+clean+'\nglobalThis.clean=cleanImportedConfig;globalThis.escape=escHtml;',context);
test('import whitelists configuration and never imports API credentials',()=>{const v=context.clean({agent:{name:'Example',systemPrompt:'test',personality:{}},tools:[{id:'1);alert(1)',name:'<img onerror=alert(1)>',params:'{}'}],llm:{apiKey:'sensitive'}});assert.equal(v.agent.name,'Example');assert.equal(v.llm,undefined);assert.equal(Number.isSafeInteger(v.tools[0].id),true);assert.ok(context.escape(v.tools[0].name).includes('&lt;img'));assert.throws(()=>context.clean({agent:{personality:{formality:999}}}));});
test('probar agente is not placeholder and outputs text rather than HTML',()=>{assert.match(html,/async function runAgentTest\(/);assert.match(html,/await callLlm\(\[\{role:'user',content:input\}\]/);assert.ok(!html.includes('La prueba de agente estará disponible pronto'));});
