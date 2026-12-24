import {categories,states,resources,filterResources,reviewed} from './resources-catalog.mjs';
const get=id=>document.getElementById(id);
const root=get('resource-content'),search=get('resource-search'),category=get('resource-category'),state=get('resource-state'),count=get('resource-count');
function make(tag,text,className){const el=document.createElement(tag);if(text)el.textContent=text;if(className)el.className=className;return el;}
function link(url,label){const a=make('a',label,'resource-action');a.href=url;if(url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer';}return a;}
for(const [id,label] of Object.entries(categories)){const option=make('option',label);option.value=id;category.append(option);}
for(const [id,[label]] of Object.entries(states)){const option=make('option',label);option.value=id;state.append(option);}
get('resource-reviewed').textContent=reviewed.split('-').reverse().join('/');
const legend=get('resource-legend');
for(const [id,[label,description]] of Object.entries(states)){
 const item=make('li');item.append(make('strong',label,'resource-badge resource-'+id),make('span',description));legend.append(item);
}
function render(){
 const matches=filterResources({query:search.value,category:category.value,state:state.value});
 count.textContent=matches.length+' de '+resources.length+' recursos';
 root.replaceChildren();
 if(!matches.length){root.append(make('p','No hay coincidencias. Cambia la búsqueda o limpia los filtros.','resource-empty'));return;}
 for(const [id,title] of Object.entries(categories)){
  const records=matches.filter(r=>r.category===id);if(!records.length)continue;
  const section=make('section',null,'resource-group');section.append(make('h3',title));const grid=make('div',null,'resource-grid');
  for(const record of records){
   const card=make('article',null,'resource-card');
   card.append(make('span',states[record.state][0],'resource-badge resource-'+record.state),make('h4',record.name),make('p',record.description),link(record.url,record.url.startsWith('#/engineering/generar')?'Crear artefacto →':record.url.startsWith('https://')?(record.id==='opendive'?'Abrir piloto ↗':'Documentación oficial ↗'):'Abrir herramienta →'));
   grid.append(card);
  }
  section.append(grid);root.append(section);
 }
}
search.addEventListener('input',render);category.addEventListener('change',render);state.addEventListener('change',render);
get('resource-reset').addEventListener('click',()=>{search.value='';category.value='';state.value='';render();search.focus();});
render();
