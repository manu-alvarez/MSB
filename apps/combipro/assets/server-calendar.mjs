import {LEAGUES,eventWindow} from './events-provider.mjs';
const MAX_EVENTS=1000, HOUR=3600000, DAY=24*HOUR;
const validText=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
export function serverEndpoint(raw,base){
 if(!raw?.trim())return null;
 try{const u=new URL(raw,base);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)return null;return u.href}catch{return null}
}
export function parseCalendar(data,now=Date.now()){
 if(!data||typeof data!=='object'||!Number.isFinite(data.start)||!Number.isFinite(data.end)||!Number.isFinite(data.checked)||data.start>=data.end||data.end-data.start>8*DAY||data.checked>now+60000||data.checked<now-2*HOUR||data.start>now+60000||data.end<=now||!data.results||typeof data.results!=='object')throw Error('Respuesta o ventana inválida.');
 const current=eventWindow(now);
 const window={start:Math.max(current.start,data.start),end:Math.min(current.end,data.end)};
 if(window.start>=window.end)throw Error('Ventana inválida.');
 const results={};
 for(const league of LEAGUES){
   const row=data.results[league.id];
   if(!row||!['available','empty','error'].includes(row.state)||!Array.isArray(row.events)||row.events.length>MAX_EVENTS)throw Error('Respuesta inválida.');
   if(row.state!=='available'&&row.events.length)throw Error('Estado incoherente.');
   if(row.state==='available'&&!row.events.length)throw Error('Estado incoherente.');
   if(row.state==='error'){results[league.id]={state:'error',events:[],reason:'No se pudo verificar esta competición.'};continue}
   const seen=new Set(),events=[];
   for(const event of row.events){
     if(!event||event.league!==league.id||!validText(event.id,150)||!validText(event.home,160)||!validText(event.away,160)||!Number.isFinite(event.time)||event.time<data.start||event.time>=data.end||seen.has(event.id))throw Error('Evento inválido.');
     seen.add(event.id);
     if(event.time>=window.start&&event.time<window.end)events.push({id:event.id,league:league.id,home:event.home,away:event.away,time:event.time});
   }
   events.sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
   results[league.id]={state:events.length?'available':'empty',events};
 }
 return {window,checked:data.checked,results};
}
export async function fetchCalendar(url,signal,fetcher=globalThis.fetch){
 const response=await fetcher(url,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal});
 if(!response.ok)throw Error('No se pudo consultar la agenda protegida.');
 return parseCalendar(await response.json());
}
