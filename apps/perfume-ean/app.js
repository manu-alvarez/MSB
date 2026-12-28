import {lookup,normalize,official,validEAN,PAGE_SIZE} from './catalog.mjs';
import {startAtmosphere} from './background.js';
import {setupCamera} from './camera.js';
const legacy=['','MSB','apps','perfume-ean'].join('/')+'/';
if(navigator.onLine!==false&&(location.pathname===legacy||location.pathname===legacy+'index.html'))location.replace('https://manuelalvarez.dev/perfume-ean/'+location.search+location.hash);
const $=id=>document.getElementById(id);
const home=$('home'),detail=$('detail'),query=$('query'),status=$('status'),results=$('results'),submit=$('submit');
const S='SearchBar-module__KdGN3G__',C='ProductCard-module__g-pugq__',P='page-module__Lm9l_q__';
let mode='name',page=1,total=0,last='',request,serial=0;
const el=(tag,cls='',value='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e};
function imgBox(p,wrapperCls,imgCls,fallbackCls){let box=el('div',wrapperCls);const fallback=()=>box.replaceChildren(el('div',fallbackCls,'Imagen no disponible'));if(p.image){let i=el('img',imgCls);i.alt=p.name;i.src=p.image;i.loading='lazy';i.referrerPolicy='no-referrer';i.addEventListener('error',fallback,{once:true});box.append(i)}else fallback();return box}
function row(name,value){const d=el('div',C+'detailRow');d.append(el('span',C+'detailLabel',name),el('span',C+'detailValue',value||'No consta'));return d}
function changeMode(value){mode=value;request?.abort();serial++;submit.disabled=false;results.replaceChildren();status.textContent='';$('pager').hidden=true;for(const [id,m] of [['by-name','name'],['by-ean','ean']]){$(id).classList.toggle(S+'active',m===mode);$(id).setAttribute('aria-pressed',String(m===mode))}query.value='';query.placeholder=mode==='ean'?'Introduce los 13 dígitos del EAN':'Nombre o marca';query.inputMode=mode==='ean'?'numeric':'search';query.maxLength=mode==='ean'?13:100;query.focus()}
function card(raw){const p=normalize(raw),box=el('button',C+'card');box.type='button';box.setAttribute('aria-label','Abrir ficha de '+p.name);
 const heading=el('header',C+'header'),title=el('div');title.append(el('div',C+'brand',p.brand||'Marca sin registrar'),el('h2',C+'name',p.name));heading.append(title,el('span',C+'badge','Datos abiertos'));
 const content=el('div',C+'content'),details=el('div',C+'details');details.append(row('Categoría',p.category),row('Formato',p.quantity));if(p.ingredients)details.append(el('p',C+'description',p.ingredients));content.append(imgBox(p,C+'imageWrapper',C+'image',C+'noImage'),details);
 const footer=el('footer',C+'footer');footer.append(el('code',C+'ean',p.code||'Sin EAN'),el('span',C+'source','Open Beauty Facts · Ver ficha →'));box.append(heading,content,footer);box.addEventListener('click',()=>showDetail(p));return box;}
function showDetail(p){home.hidden=true;detail.hidden=false;const body=$('detail-body'),image=el('div',P+'imageSection'),info=el('div',P+'infoSection'),header=el('header',P+'header');image.append(imgBox(p,P+'bottleDisplay',P+'bottleImage',P+'bottlePlaceholder'));
 header.append(el('div',P+'brand',p.brand||'Marca sin registrar'),el('h1',P+'title',p.name),el('div',P+'category',p.category||'Categoría no registrada'));info.append(header);
 const facts=el('div','detail-grid');facts.append(row('EAN',p.code),row('Formato',p.quantity),row('Países',p.countries));info.append(facts);
 const section=el('section',P+'aiSection'),head=el('div',P+'aiHeader');head.append(el('span',P+'aiIcon','✧'),el('h2',P+'aiTitle','Ficha de la fragancia'));section.append(head,el('p',P+'expertSummary',p.ingredients?'Ingredientes declarados en la base de datos: '+p.ingredients:'No hay ingredientes registrados para esta referencia.'));
 const notes=el('div',P+'noteCard');notes.append(el('h3',P+'noteLabel','Perfil olfativo'),el('p','source-note','Notas de salida, corazón y fondo, acordes y análisis experto pendientes de una fuente específica. No se estiman a partir de ingredientes ni se inventan.'));
 section.append(notes);const url=official(p);if(url){const a=el('a','quiet-button','Consultar ficha de origen');a.href=url;a.target='_blank';a.rel='noopener noreferrer';section.append(a)}info.append(section);body.replaceChildren(image,info);window.scrollTo(0,0);$('back').focus();}
function back(){detail.hidden=true;home.hidden=false;window.scrollTo(0,0);query.focus()}
function pager(){let pages=Math.max(1,Math.ceil(total/PAGE_SIZE));$('pager').hidden=mode==='ean'||pages<=1;$('page-info').textContent=page+' / '+pages;$('prev').disabled=page===1;$('next').disabled=page>=pages}
async function search(p=1){let value=query.value.trim();if((mode==='ean'&&!validEAN(value))||!value){status.textContent=mode==='ean'?'Introduce un EAN-13 válido.':'Escribe el nombre o la marca de una fragancia.';return}
 request?.abort();const id=++serial;request=new AbortController();const currentRequest=request;let timeout=setTimeout(()=>currentRequest.abort(),25000);last=value;page=p;submit.disabled=true;status.textContent='Consultando el catálogo…';results.replaceChildren();$('pager').hidden=true;
 try{const response=await lookup(mode,value,p,currentRequest.signal);if(id!==serial)return;total=response.count;results.replaceChildren(...response.products.map(card));status.textContent=response.products.length?(mode==='ean'?'Referencia localizada.':'Mostrando '+response.products.length+' de '+total+' resultados.'):(response.differentType?'El código corresponde a otro tipo de producto.':'No se encontraron coincidencias en este catálogo. Prueba otro término o código.');pager();}
 catch(e){if(id!==serial)return;status.textContent=e.name==='AbortError'?'La consulta no respondió a tiempo. Prueba de nuevo.':e.message||'No se pudo acceder al catálogo.';results.append(el('div','page-module___8aEwW__error','No se han generado datos sustitutivos.'));}
 finally{clearTimeout(timeout);if(id===serial)submit.disabled=false}
}
$('by-name').addEventListener('click',()=>changeMode('name'));$('by-ean').addEventListener('click',()=>changeMode('ean'));
$('search-form').addEventListener('submit',e=>{e.preventDefault();search()});$('prev').addEventListener('click',()=>{query.value=last;search(page-1)});$('next').addEventListener('click',()=>{query.value=last;search(page+1)});$('back').addEventListener('click',back);
setupCamera($('camera-dialog'),$('camera-video'),$('camera-status'),$('camera-open'),$('camera-close'),code=>{changeMode('ean');query.value=code;search()});startAtmosphere($('atmosphere'));
