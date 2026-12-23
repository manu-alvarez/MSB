import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { executeInPage, VERSION } from '../core.mjs';
const require=createRequire(import.meta.url);
const { chromium }=require('playwright');
// Chromium serves an isolated, synthetic fixture, not a real user's browser.
test('script de producción sobre DOM real: lectura acotada, desplazamiento y prevención de acciones indebidas',async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({viewport:{width:820,height:550}});
    await page.route('https://example.com/**',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><title>Documento de prueba</title><h1>Inicio</h1><input value="NO-LEER-ESTE-VALOR"><section style="display:none"><h2>Oculto</h2></section><section aria-hidden="true"><h2>Oculto ARIA</h2></section><div style="height:1400px"></div><h2>Destino</h2><h3>Repetido</h3><h3>Repetido</h3><div style="height:2000px"></div>'}));
    await page.goto('https://example.com/fixture');
    const run=(expected,plan)=>page.evaluate('('+executeInPage.toString()+')('+JSON.stringify(expected)+','+JSON.stringify({version:VERSION,...plan})+')');
    const url=page.url();
    let r=await run(url,{action:'inspect'});
    assert.equal(r.ok,true);
    assert.deepEqual(r.headings.map(h=>h.text),['Inicio','Destino','Repetido','Repetido']);
    assert.ok(!JSON.stringify(r).includes('NO-LEER'));
    r=await run(url,{action:'scroll',pixels:500});
    assert.equal(r.ok,true); assert.equal(r.after-r.before,500);
    r=await run(url,{action:'gotoHeading',text:'Destino'});
    assert.equal(r.ok,true); assert.ok(r.after>1200);
    const y=await page.evaluate(()=>Math.round(scrollY));
    r=await run(url,{action:'gotoHeading',text:'Repetido'});
    assert.equal(r.ok,false); assert.equal(await page.evaluate(()=>Math.round(scrollY)),y);
    r=await run(url,{action:'gotoHeading',text:'Oculto'}); assert.equal(r.ok,false);
    r=await run('https://example.com/otro',{action:'scroll',pixels:-500}); assert.equal(r.ok,false); assert.equal(await page.evaluate(()=>Math.round(scrollY)),y);
    r=await run(url,{action:'click',selector:'input'});assert.equal(r.ok,false);
  } finally { await browser.close(); }
});
test('página de instalación real en Chromium: el plan se genera y se invalida al cambiar parámetros',async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    const page=await browser.newPage();
    const files={'index.html':'text/html','install.css':'text/css','install.mjs':'text/javascript','core.mjs':'text/javascript','README.md':'text/plain'};
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://example.com/**',async route=>{
      const name=new URL(route.request().url()).pathname.split('/').pop();
      if(!(name in files))return route.abort();
      return route.fulfill({contentType:files[name],body:await readFile(new URL('../'+name,import.meta.url))});
    });
    await page.goto('https://example.com/index.html');
    await page.waitForFunction(()=>document.querySelector('#output').value.includes('inspect'));
    await page.selectOption('#action','scroll');
    await page.fill('#pixels','-777');
    await page.click('#generate');
    assert.deepEqual(JSON.parse(await page.inputValue('#output')),{version:VERSION,action:'scroll',pixels:-777});
    await page.fill('#pixels','2000');
    assert.equal(await page.inputValue('#output'),'');
    await page.click('#generate');assert.equal(await page.inputValue('#output'),'');
    await page.selectOption('#action','gotoHeading');
    await page.fill('#heading','Destino');
    await page.click('#generate');
    assert.deepEqual(JSON.parse(await page.inputValue('#output')),{version:VERSION,action:'gotoHeading',text:'Destino'});
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
