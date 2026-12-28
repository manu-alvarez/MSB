import test from 'node:test';
import assert from 'node:assert/strict';
import {validEAN,makeURL,normalize,lookup,official} from '../../apps/perfume-ean/catalog.mjs';
test('valid EAN and checksum',()=>{assert.equal(validEAN('3560070791460'),true);assert.equal(validEAN('3560070791461'),false);assert.throws(()=>makeURL('ean','123'))});
test('name safely encoded; fixed origin',()=>{const u=new URL(makeURL('name','Dior & Chanel',2));assert.equal(u.origin,'https://world.openbeautyfacts.org');assert.equal(u.searchParams.get('search_terms'),'Dior & Chanel');assert.equal(u.searchParams.get('page'),'2')});
test('invalid images and unwanted URL rejected',()=>{const p=normalize({code:'3560070791460',product_name:'Example',image_url:'https://evil.invalid/x'});assert.equal(p.image,'');assert.match(official(p),/world.openbeautyfacts.org/);assert.equal(official({code:'evil'}),'')});
test('valid product data and empty status',async()=>{const fetcher=async()=>new Response(JSON.stringify({product:{code:'3560070791460',product_name:'Fixture'}}));const r=await lookup('ean','3560070791460',1,undefined,fetcher);assert.equal(r.products[0].product_name,'Fixture');const empty=await lookup('ean','3560070791460',1,undefined,async()=>new Response('{"product":null}',{status:404}));assert.equal(empty.count,0)});
test('rate limit and bad payload not fabricated',async()=>{await assert.rejects(lookup('name','Dior',1,undefined,async()=>new Response('{}',{status:429})),/limita/);await assert.rejects(lookup('name','Dior',1,undefined,async()=>new Response('{}')),/no válida/)});
