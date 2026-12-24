import {LEAGUES,ZONE,eventWindow,visibleLeagues,loadAgenda} from './events-provider.mjs';
import {serverEndpoint,fetchCalendar} from './server-calendar.mjs';
const $=id=>document.getElementById(id);
const displayDate=new Intl.DateTimeFormat('es-ES',{timeZone:ZONE,day:'numeric',month:'long',year:'numeric'});
const matchDate=new Intl.DateTimeFormat('es-ES',{timeZone:ZONE,weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const server=serverEndpoint(document.querySelector('meta[name="combipro-calendar-endpoint"]')?.content,location.href);
const marks=['ENG','ITA','ESP','DEU','UCL','UEL'];
let key='',selected='all',results={},windowData=eventWindow(),controller=null,revision=0,checked=null,mode=server?'server':'local';
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};
const loadLabel=text=>{$('load-events').firstElementChild.textContent=text;$('refresh-server').disabled=$('load-events').disabled};
function status(state,text,detail){const chip=$('status-chip');chip.dataset.state=state;chip.replaceChildren(el('span'),document.createTextNode(text));$('session-status').textContent=detail;$('toolbar-status').textContent=text+' · '+detail;$('refresh-server').disabled=$('load-events').disabled}
function clear(nextMode=server?'server':'local'){
 revision++;controller?.abort();controller=null;key='';checked=null;results={};selected='all';mode=nextMode;windowData=eventWindow();
 $('session-key').value='';$('session-key').disabled=false;$('session-key').hidden=false;$('key-label').hidden=false;
 $('connection').open=mode==='local';$('key-area').hidden=false;$('use-key').hidden=false;$('disconnect').hidden=true;$('load-events').disabled=mode!=='server';$('use-server').hidden=true;
 loadLabel('Consultar agenda (6 competiciones)');
 $('access-explanation').textContent=server?'Agenda del servidor con clave protegida. También puedes usar tu propia clave temporal, que se conserva únicamente en memoria y nunca se comparte con otra página.':'Tu clave de The Odds API se conserva únicamente en memoria y no se comparte entre páginas. La consulta de eventos no consume cuota del proveedor, pero exige clave vigente.';
 status(mode==='server'?'ready':'off',mode==='server'?'Servidor':'Sin conexión',mode==='server'?'Disponible para consultar al servidor protegido.':'Sin clave activa. Introducirla no inicia consultas.');
 render();
}
function render(){
 $('window').textContent='Ventana: '+displayDate.format(windowData.start)+' – '+displayDate.format(windowData.end-1)+' · hora peninsular (Madrid).';
 const leagues=visibleLeagues(results),verified=LEAGUES.filter(l=>['available','empty'].includes(results[l.id]?.state));
 $('event-count').textContent=verified.length?String(verified.reduce((n,l)=>n+results[l.id].events.length,0)).padStart(2,'0'):'—';
 $('verified-count').textContent=checked?verified.length+'/6':'—';
 if(selected!=='all'&&!leagues.some(l=>l.id===selected))selected='all';
 const filters=$('filters'),active=document.activeElement?.dataset?.filter;filters.replaceChildren();
 for(const league of [{id:'all',name:'Todas'},...leagues]){
   const btn=el('button','filter',league.name);btn.type='button';btn.dataset.filter=league.id;btn.setAttribute('aria-pressed',String(selected===league.id));
   btn.onclick=()=>{selected=league.id;render()};filters.append(btn);
   if(active===league.id)btn.focus({preventScroll:true});
 }
 const content=$('agenda-content');content.replaceChildren();
 for(const league of leagues.filter(l=>selected==='all'||l.id===selected)){
   const current=results[league.id]??{state:'off',events:[]};
   const section=el('section','league');section.dataset.league=league.id;const header=el('div','league-head');
   const mark=el('span','league-mark',marks[LEAGUES.indexOf(league)]);mark.setAttribute('aria-hidden','true');
   const label=el('div','league-title'),title=el('h3','league-name',league.name);label.append(title,el('p','country',league.country));
   const state=el('span','state state-'+current.state,current.state==='available'?current.events.length+(current.events.length===1?' partido':' partidos'):current.state==='empty'?'Sin eventos en esta ventana':current.state==='error'?'Consulta fallida':'Sin verificar');
   header.append(mark,label,state);section.append(header);
   if(current.state==='error')section.append(el('p','muted',current.reason));
   else if(current.state==='available'){
     const list=el('ul','event-list');for(const event of current.events){
       const li=el('li','event');li.append(el('span','teams',event.home+' · '+event.away));
       const time=el('time','time',matchDate.format(event.time));time.dateTime=new Date(event.time).toISOString();li.append(time);list.append(li)
     }section.append(list)
   }else{const quiet=el('div','quiet-state');quiet.append(el('p','',current.state==='off'?(controller?'Consultando al proveedor…':'Pendiente de consulta al proveedor.'):'No hay partidos informados en la ventana seleccionada.'));section.append(quiet)}
   content.append(section)
 }
 const hiddenUEFA=LEAGUES.filter(l=>l.kind==='uefa'&&results[l.id]?.state!=='available');
 const notices=hiddenUEFA.map(l=>{
   const state=results[l.id]?.state??'off';
   return el('p','muted',l.name+': '+(state==='empty'?'sin eventos informados en la ventana':state==='error'?'no se pudo verificar la agenda':'pendiente de consulta')+'.')
 });
 $('uefa-status').replaceChildren(...(notices.length?[el('h3','','Competiciones europeas · estado'),...notices]:[]));
 $('checked').textContent=checked?'Consulta realizada '+matchDate.format(checked)+' · información facilitada por The Odds API.':'Sin consulta realizada. No se muestran eventos de ejemplo.';
}
$('use-key').addEventListener('click',()=>{
 const candidate=$('session-key').value.trim();if(!candidate){$('session-key').focus();return}
 clear('local');key=candidate;$('session-key').value='';$('key-area').hidden=true;$('disconnect').hidden=false;$('use-server').hidden=!server;
 $('load-events').disabled=false;status('ready','Clave temporal','Clave temporal activa. Se enviará al proveedor únicamente al pulsar Consultar agenda.');
});
async function query(){
 if((mode==='local'&&!key)||controller)return;
 controller=new AbortController();const own=controller,run=++revision;
 $('load-events').disabled=true;loadLabel('Consultando…');status('ready','Consultando','Consultando seis competiciones, sin reintentos.');
 windowData=eventWindow();results={};selected='all';checked=null;render();
 const timeout=setTimeout(()=>own.abort(),15000);
 try{
   if(mode==='server'){
     const next=await fetchCalendar(server,own.signal);if(run!==revision)return;
     windowData=next.window;results=next.results;checked=next.checked;
   }else{
     const next=await loadAgenda(key,windowData,own.signal);if(run!==revision)return;
     results=next;checked=Date.now();
   }
   const failed=LEAGUES.filter(l=>results[l.id]?.state==='error').length;
   if(failed===6)status('error','Sin verificar','No se pudo verificar ninguna competición.');
   else if(failed)status('partial','Datos parciales','Consulta parcial: '+failed+' competiciones no verificadas.');
   else status('ok','Datos verificados','Consulta completada. Las competiciones europeas aparecen solo si tienen eventos.');
 }catch{
   if(run!==revision)return;
   results=Object.fromEntries(LEAGUES.map(l=>[l.id,{state:'error',events:[],reason:'No se pudo verificar el calendario.'}]));
   status('error','Sin verificar','No se pudo consultar el servidor. Puedes probar con tu clave temporal.');
 }finally{
   clearTimeout(timeout);
   if(run===revision){controller=null;$('load-events').disabled=mode==='local'&&!key;loadLabel('Actualizar agenda (6 competiciones)');render()}
 }
}
$('load-events').addEventListener('click',query);$('refresh-server').addEventListener('click',query);
$('disconnect').addEventListener('click',()=>{clear(server?'server':'local')});
$('use-server').addEventListener('click',()=>{clear('server');void query()});
window.addEventListener('pagehide',()=>clear());
if(server){$('server-toolbar').hidden=false;document.querySelector('.foot').before($('connection'));$('connection-summary').textContent='Configuración avanzada · usar otra clave';}else{$('connection-summary').hidden=true}clear();if(server)void query();
