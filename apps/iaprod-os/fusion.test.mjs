import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRepo,inspectRepo,developmentBrief} from './repo-core.mjs';
import {freeVisionModels,analyzeVision} from './media-core.mjs';
const sha='a'.repeat(40),tree='b'.repeat(40);
const model={id:'vendor/model:free',name:'Modelo',architecture:{input_modalities:['text','image'],output_modalities:['text']},pricing:{prompt:'0',completion:'0',image:'0'}};
test('repo input restricted to public GitHub repo, no arbitrary URLs or injection',()=>{
 assert.deepEqual(parseRepo('https://github.com/manu-alvarez/IAPutaOS.git'),{owner:'manu-alvarez',repo:'IAPutaOS'});
 for(const v of ['https://evil.example/x/y','https://github.com/x/y/tree/main','https://github.com/x/y?token=q','https://user@github.com/x/y','a/b;touch','a/b/c','a/..','http://github.com/x/y'])assert.throws(()=>parseRepo(v));
});
test('read-only repo metadata, commit and tree pinned; ZIP and plan generated, no credentials or writes',async()=>{
 const paths=[];const responses=[{private:false,full_name:'x/y',default_branch:'main',language:'JS'},{sha,commit:{tree:{sha:tree}}},{tree:[{path:'src',type:'tree'},{path:'README.md',type:'blob',size:50}]}];
 const r=await inspectRepo('x/y',async(u,o)=>{paths.push(u);assert.equal(o.method,undefined);assert.equal(o.credentials,'omit');return{ok:true,json:async()=>responses.shift()};});
 assert.equal(paths.length,3);assert.equal(r.sha,sha);assert.equal(r.zip,'https://github.com/x/y/archive/'+sha+'.zip');assert.equal(r.files.length,2);assert.match(developmentBrief(r),/git clone --no-checkout --no-recurse-submodules/);
});
test('private or mismatched repo stopped before reading tree',async()=>{let n=0;await assert.rejects(inspectRepo('x/y',async()=>{n++;return{ok:true,json:async()=>({private:true,full_name:'x/y',default_branch:'main'})};}));assert.equal(n,1);});
test('only zero-priced text and image model, explicit consent and exact model response',async()=>{
 const eligible=freeVisionModels({data:[model,{...model,id:'paid',pricing:{prompt:1,completion:1}},{...model,id:'other:free',architecture:{input_modalities:['text'],output_modalities:['text']}}]});assert.equal(eligible.length,1);
 let n=0;const key='sk-or-v1-abcdefghijklmnopqrstuvwxy',input={model:model.id,key,image:'data:image/jpeg;base64,abc=',question:'Prueba ficticia',consent:true};
 const mock=async(u,o)=>{n++;if(n===1){assert.match(u,/\/models$/);return{ok:true,json:async()=>({data:[model]})};}assert.match(u,/\/completions$/);const b=JSON.parse(o.body);assert.equal(b.provider.allow_fallbacks,false);assert.equal(b.provider.max_price.image,0);assert.equal(b.messages[1].content[1].image_url.url,input.image);return{ok:true,json:async()=>({model:model.id,usage:{cost:0},choices:[{message:{content:'Observación ficticia'}}]})};};
 await assert.rejects(analyzeVision({...input,consent:false},mock));assert.equal(n,0);assert.equal((await analyzeVision(input,mock)).text,'Observación ficticia');assert.equal(n,2);
});
test('image not submitted when catalog no longer free; paid or different model response rejected',async()=>{
 let n=0;const request={model:model.id,key:'sk-or-v1-abcdefghijklmnopqrstuvwxy',image:'data:image/png;base64,abc=',question:'Prueba ficticia',consent:true};await assert.rejects(analyzeVision(request,async()=>{n++;return{ok:true,json:async()=>({data:[]})};}));assert.equal(n,1);
 n=0;await assert.rejects(analyzeVision(request,async()=>{n++;return n===1?{ok:true,json:async()=>({data:[model]})}:{ok:true,json:async()=>({model:'other:free',usage:{cost:1},choices:[{message:{content:'x'}}]})};}));assert.equal(n,2);
});
