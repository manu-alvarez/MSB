import test from 'node:test';
import assert from 'node:assert/strict';
import {generatePublic, readPublicKey, savePublicKey} from '../src/hooks/openrouter-public-v1.mjs';
const html = "\x60\x60\x60html\n<!doctype html><html><body>ok</body></html>\n\x60\x60\x60";
const args={system:'SYS',history:[{role:'user',content:'OLD'},{role:'assistant',content:'Error not HTML'},{role:'assistant',content:html}],prompt:'NEW',consent:true,mode:'public'};
const response=(model='example/m:free',cost=0,content=html)=>({ok:true,json:async()=>({model,usage:{cost},choices:[{message:{content}}]})});
function fixture() {
  const values = new Map(), storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  let calls=[];
  const request = async (url,opt) => { calls.push({url,opt}); return response() };
  const key='sk-or-v1-'+'x'.repeat(32);
  return {values,storage,calls,request,key};
}
test('legacy keys and private session ignored; missing consent never fetches', async()=>{
  const {storage,calls,request,key,values}=fixture();
  values.set('msbross_user_api_key',key);
  values.set('msb.personal.ai.session.v1','private-secret');
  await assert.rejects(generatePublic(args,{storage,request}),/Configura/);
  savePublicKey(key,storage);
  await assert.rejects(generatePublic({...args,consent:false},{storage,request}),/Autoriza/);
  await assert.rejects(generatePublic({...args,mode:'personal'},{storage,request}),/Autoriza/);
  assert.equal(calls.length,0);
});
test('only explicit free router and zero ceilings; no personal token, plugins, credentials, or redirects',async()=>{
  const {storage,calls,request,key}=fixture();savePublicKey(key,storage);
  assert.equal(await generatePublic(args,{storage,request}),html);
  assert.equal(calls.length,1);
  const {url,opt}=calls[0], body=JSON.parse(opt.body);
  assert.equal(url,'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(body.model,'openrouter/free');
  assert.deepEqual(body.provider.max_price,{prompt:0,completion:0,request:0,image:0});
  assert.deepEqual(body.plugins,[]);
  assert.equal(opt.credentials,'omit');assert.equal(opt.redirect,'error');
  assert.equal(opt.headers.Authorization,'Bearer '+key);
  assert.deepEqual(body.messages.map(m=>m.content),['SYS','OLD',html,'NEW']);
});
test('reject paid model, charge, incomplete HTML and rate limits without fallback',async()=>{
  const {storage,key}=fixture();savePublicKey(key,storage);
  for(const sample of [response('example/paid'),response('example/m:free',1),response('example/m:free',0,'bad'),{ok:false,status:429}]){
    let n=0;await assert.rejects(generatePublic(args,{storage,request:async()=>{n++;return sample}}));assert.equal(n,1);
  }
});
test('key format checked and clear deletes only session key',()=>{
  const {storage,key}=fixture();
  assert.throws(()=>savePublicKey('bad',storage));
  savePublicKey(key,storage);assert.equal(readPublicKey(storage),key);
  savePublicKey('',storage);assert.equal(readPublicKey(storage),'');
});
