import {LEAGUES,ZONE,eventWindow,visibleLeagues,loadAgenda} from './events-provider.mjs';
const $=id=>document.getElementById(id);
const displayDate=new Intl.DateTimeFormat('es-ES',{timeZone:ZONE,day:'numeric',month:'long',year:'numeric'});
const matchDate=new Intl.DateTimeFormat('es-ES',{timeZone:ZONE,weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
let key='',selected='all',results={},windowData=eventWindow(),controller=null,revision=0,checked=null;
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};
function clear(){
 revision++;controller?.abort();controller=null;key='';checked=null;results={};selected='all';
 $('session-key').value='';$('session-key').disabled=false;$('session-key').hidden=false;$('key-label').hidden=false;
 $('use-key').hidden=false;$('disconnect').hidden=true;$('load-events').disabled=true;
 $('load-events').textContent='Consultar agenda (6 competiciones)';
 $('session-status').textContent='Sin clave activa. Introducirla no inicia consultas.';
 render();
}
function render(){
 $('window').textContent='Ventana: '+displayDate.format(windowData.start)+' – '+displayDate.format(windowData.end-1)+' · hora peninsular (Madrid). Desde ahora; hoy cuenta como primer día.';
 const leagues=visibleLeagues(results);
 if(selected!=='all'&&!leagues.some(l=>l.id===selected))selected='all';
 const filters=$('filters');filters.replaceChildren();
 for(const league of [{id:'all',name:'Todas'},...leagues]){
   const btn=el('button','filter',league.name);btn.type='button';btn.setAttribute('aria-pressed',String(selected===league.id));
   btn.onclick=()=>{selected=league.id;render()};filters.append(btn);
 }
 const content=$('agenda-content');content.replaceChildren();
 for(const league of leagues.filter(l=>selected==='all'||l.id===selected)){
   const current=results[league.id]??{state:'off',events:[]};
   const section=el('section','league');const header=el('div','league-head');
   const title=el('h2','league-name',league.name);const status=el('span','state state-'+current.state,
     current.state==='available'?current.events.length+' partidos':current.state==='empty'?'Sin eventos en esta ventana':current.state==='error'?'Consulta fallida':'Sin verificar');
   header.append(title,status);section.append(header);
   if(current.state==='error')section.append(el('p','muted',current.reason));
   else if(current.state==='available'){
     const list=el('ul','event-list');for(const event of current.events){
       const li=el('li','event');li.append(el('span','teams',event.home+' · '+event.away));
       const time=el('time','time',matchDate.format(event.time));time.dateTime=new Date(event.time).toISOString();li.append(time);list.append(li)
     }section.append(list)
   }else if(current.state==='off')section.append(el('p','muted','Pendiente de consulta al proveedor.'));
   content.append(section)
 }
 const hiddenUEFA=LEAGUES.filter(l=>l.kind==='uefa'&&results[l.id]?.state!=='available');
 $('uefa-status').replaceChildren(...hiddenUEFA.map(l=>{
   const state=results[l.id]?.state??'off';
   return el('p','muted',l.name+': '+(state==='empty'?'sin eventos informados en la ventana':state==='error'?'no se pudo verificar la agenda':'pendiente de consulta')+'.')
 }));
 $('checked').textContent=checked?'Consulta realizada '+matchDate.format(checked)+' · información facilitada por The Odds API. Horarios sujetos a cambios.':'Sin consulta realizada. No se muestran eventos de ejemplo.';
}
$('use-key').addEventListener('click',()=>{
 const candidate=$('session-key').value.trim();if(!candidate)return;
 key=candidate;$('session-key').value='';$('session-key').hidden=true;$('key-label').hidden=true;$('use-key').hidden=true;$('disconnect').hidden=false;
 $('load-events').disabled=false;$('session-status').textContent='Clave temporal activa. Se enviará al proveedor únicamente al pulsar Consultar agenda.';
});
$('load-events').addEventListener('click',async()=>{
 if(!key||controller)return;
 controller=new AbortController();const own=controller,run=++revision;
 $('load-events').disabled=true;$('load-events').textContent='Consultando…';$('session-status').textContent='Consultando seis competiciones, sin reintentos.';
 windowData=eventWindow();results={};selected='all';checked=null;render();
 const timeout=setTimeout(()=>own.abort(),15000);
 try{
   const next=await loadAgenda(key,windowData,own.signal);
   if(run!==revision)return;
   results=next;checked=Date.now();
   const failed=LEAGUES.filter(l=>results[l.id]?.state==='error').length;
   $('session-status').textContent=failed===6?'No se pudo verificar ninguna competición.':failed?'Consulta parcial: '+failed+' competiciones no verificadas.':'Consulta completada. Las competiciones europeas aparecen solo si tienen eventos.';
 }finally{
   clearTimeout(timeout);
   if(run===revision){controller=null;$('load-events').disabled=!key;$('load-events').textContent='Actualizar agenda (6 competiciones)';render()}
 }
});
$('disconnect').addEventListener('click',clear);
window.addEventListener('pagehide',clear);
clear();
