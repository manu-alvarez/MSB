import {documentedProfile} from './profiles.mjs';
const BASE='https://world.openbeautyfacts.org';
const FIELDS='code,product_name,product_name_es,brands,categories,categories_tags,countries,quantity,product_type,ingredients_text,image_front_url,image_url,image_front_small_url,image_front_thumb_url';
export const PAGE_SIZE=12;
const MAX_BYTES=2_000_000;
export const validEAN=value=>/^\d{13}$/.test(value)&&[...value].reduce((sum,d,i)=>sum+Number(d)*(i===12||i%2===0?1:3),0)%10===0;
export const safeText=(x,max=500)=>typeof x==='string'?x.slice(0,max):Array.isArray(x)?x.filter(v=>typeof v==='string').join(', ').slice(0,max):'';
export const imageURL=value=>{try{const u=new URL(value);return u.protocol==='https:'&&['images.openfoodfacts.org','images.openbeautyfacts.org','static.openfoodfacts.org','static.openbeautyfacts.org'].includes(u.hostname)&&!u.username&&!u.password?u.href:'';}catch{return '';}};
export function makeURL(mode,query,page=1){
 if(mode==='ean'){if(!validEAN(query))throw Error('Introduce un EAN-13 válido, incluido su dígito de control.');return BASE+'/api/v3/product/'+query+'.json?fields='+encodeURIComponent(FIELDS);}
 if(mode!=='name'||!query||query.length>100)throw Error('Introduce un nombre o marca de hasta 100 caracteres.');
 if(!Number.isInteger(page)||page<1)throw Error('Página no válida.');
 const u=new URL('/cgi/search.pl',BASE);u.search=new URLSearchParams({search_terms:query,search_simple:'1',action:'process',page:String(page),page_size:String(PAGE_SIZE),fields:FIELDS,json:'1',tagtype_0:'categories',tag_contains_0:'contains',tag_0:'perfumes'});return u.href;
}
async function readBounded(r){
 if(Number(r.headers.get('content-length'))>MAX_BYTES)throw Error('Respuesta demasiado extensa. Reduce la consulta.');
 const reader=r.body?.getReader();if(!reader)throw Error('El navegador no admite lectura limitada.');
 const decoder=new TextDecoder('utf-8',{fatal:true});let raw='',size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES){await reader.cancel();throw Error('Respuesta demasiado extensa. Reduce la consulta.');}raw+=decoder.decode(value,{stream:true});}return JSON.parse(raw+decoder.decode());}
 finally{reader.releaseLock();}
}
const normalizeWords=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-_:]+/g,' ');
export function isFragrance(raw){
 if(!raw||typeof raw!== 'object'||raw.product_type&&raw.product_type!=='beauty'||!validEAN(String(raw.code||'')))return false;
 const name=normalizeWords(raw.product_name_es||raw.product_name),brand=normalizeWords(raw.brands),tags=normalizeWords((Array.isArray(raw.categories_tags)?raw.categories_tags.filter(x=>typeof x==='string'):[]).join(',')+' '+(raw.categories||''));
 if(!name||!brand)return false;
 const combined=name+' '+tags;
 if(/\b(body mist|hair mist|fragrance mist|deodorant|deodorante|shampoo|champu|gel douche|shower gel|body wash|jab[oó]n|soap|creme|cream|crema|body lotion|gel corporal|micellar|after shave|aftershave|hair oil|room spray|air freshener|ambientador)\b/.test(combined))return false;
 const qty=normalizeWords(raw.quantity); if(/\b(\d{3,})\s*ml\b/.test(qty)&&Number(qty.match(/(\d{3,})\s*ml/)[1])>500)return false;
 if(documentedProfile({code:raw.code,name:raw.product_name_es||raw.product_name,brand:raw.brands}))return true;
 const specific=/\b(eau de parfum|eau de toilette|eau de cologne|men perfumes|women perfumes|damesparfum|extrait de parfum|perfume extract|parfum homme|parfum femme)\b/;
 const catalogued=/\b(perfumes?|parfums?|fragrances?|eau de parfum|eau de toilette|eau de cologne)\b/.test(tags);
 return catalogued&&(specific.test(combined)||/\b(perfume|parfum|colonia|fragrance)\b/.test(name));
}
export async function lookup(mode,query,page,signal,fetcher=globalThis.fetch){
 const response=await fetcher(makeURL(mode,query,page),{method:'GET',mode:'cors',credentials:'omit',redirect:'error',headers:{Accept:'application/json'},referrerPolicy:'no-referrer',signal});
 if(response.status===429||response.status===503)throw Error('El catálogo limita temporalmente las consultas. Inténtalo más tarde.');
 if(mode==='ean'&&response.status===404){const d=await readBounded(response);return {products:[],count:0,differentType:d?.result?.id==='product_found_with_a_different_product_type'};}
 if(!response.ok)throw Error('El catálogo respondió con un error ('+response.status+').');
 const d=await readBounded(response);
 if(mode==='ean'){if(!d||typeof d!=='object'||!Object.hasOwn(d,'product'))throw Error('Respuesta no válida del catálogo.');
 const matched=isFragrance(d.product);return {products:matched?[d.product]:[],count:matched?1:0,notFragrance:!!d.product&&!matched};}
 if(!Array.isArray(d?.products))throw Error('Respuesta no válida del catálogo.');
 const count=Number(d.count),raw=d.products.slice(0,PAGE_SIZE),products=raw.filter(isFragrance);
 return {products,count:Number.isFinite(count)&&count>=0?count:raw.length,excluded:raw.length-products.length};
}
export function normalize(p){
 return {name:safeText(p.product_name_es||p.product_name,300)||'Sin nombre registrado',brand:safeText(p.brands,160),category:safeText(p.categories||p.categories_tags,350),code:safeText(p.code,20),quantity:safeText(p.quantity,80),countries:safeText(p.countries,180),ingredients:safeText(p.ingredients_text,3000),image:['image_front_url','image_url','image_front_small_url','image_front_thumb_url'].map(k=>imageURL(p[k])).find(Boolean)||''};
}
export const official=p=>/^\d{8,14}$/.test(p.code)?BASE+'/product/'+encodeURIComponent(p.code):'';
