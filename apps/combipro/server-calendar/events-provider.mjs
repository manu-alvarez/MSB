/** Public schedule only. No prices, bookmaker data, predictions or betting integration. */
export const ZONE='Europe/Madrid';
export const LEAGUES=Object.freeze([
 {id:'soccer_epl',name:'Premier League',country:'Inglaterra',kind:'domestic'},
 {id:'soccer_italy_serie_a',name:'Serie A',country:'Italia',kind:'domestic'},
 {id:'soccer_spain_la_liga',name:'LaLiga',country:'España',kind:'domestic'},
 {id:'soccer_germany_bundesliga',name:'Bundesliga',country:'Alemania',kind:'domestic'},
 {id:'soccer_uefa_champs_league',name:'Champions League',country:'Europa',kind:'uefa'},
 {id:'soccer_uefa_europa_league',name:'Europa League',country:'Europa',kind:'uefa'}
].map(Object.freeze));
const root='https://api.the-odds-api.com/v4/sports';
const formatParts=new Intl.DateTimeFormat('en-GB',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const localParts=ms=>Object.fromEntries(formatParts.formatToParts(ms).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
function utcMillis(parts){return Date.UTC(parts.year,parts.month-1,parts.day,parts.hour??0,parts.minute??0,parts.second??0)}
function madridMidnight(year,month,day){
 const target=Date.UTC(year,month-1,day);
 let guess=target;
 for(let i=0;i<4;i++){const actual=utcMillis(localParts(guess));if(actual===target)return guess;guess+=target-actual}
 throw Error('Ventana de agenda inválida.');
}
export function eventWindow(now=Date.now()){
 if(!Number.isFinite(now))throw Error('Fecha inválida.');
 const day=localParts(now),start=Math.floor(now/1000)*1000;
 const next=new Date(Date.UTC(day.year,day.month-1,day.day+7));
 const end=madridMidnight(next.getUTCFullYear(),next.getUTCMonth()+1,next.getUTCDate());
 return {start,end};
}
const iso=ms=>new Date(ms).toISOString().replace('.000Z','Z');
const clean=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
export function normalizeEvents(rows,league,window){
 if(!LEAGUES.some(x=>x.id===league)||!Array.isArray(rows)||rows.length>1000)throw Error('Respuesta inválida.');
 const found=new Map();
 for(const row of rows){
   if(!row||row.sport_key!==league||!clean(row.id,150)||!clean(row.home_team,160)||!clean(row.away_team,160)||
     typeof row.commence_time!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(row.commence_time))throw Error('Respuesta inválida.');
   const time=Date.parse(row.commence_time);
   if(!Number.isFinite(time))throw Error('Respuesta inválida.');
   if(time<window.start||time>=window.end)continue;
   const event={id:row.id,league,home:row.home_team,away:row.away_team,time};
   const previous=found.get(row.id);
   if(previous&&JSON.stringify(previous)!==JSON.stringify(event))throw Error('Respuesta incoherente.');
   found.set(row.id,event);
 }
 return [...found.values()].sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
}
export function visibleLeagues(results){
 return LEAGUES.filter(league=>league.kind==='domestic'||results?.[league.id]?.state==='available');
}
export async function fetchEvents(league,key,window,signal,fetcher=globalThis.fetch){
 if(!LEAGUES.some(x=>x.id===league)||typeof key!=='string'||!key.trim())return {state:'off',events:[]};
 const url=new URL(root+'/'+league+'/events');
 url.searchParams.set('dateFormat','iso');
 url.searchParams.set('commenceTimeFrom',iso(window.start));
 // Endpoint includes end time; local filter intentionally excludes it.
 url.searchParams.set('commenceTimeTo',iso(window.end));
 try{
   const r=await fetcher(url,{headers:{'x-api-key':key.trim()},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal});
   if(!r.ok){
     const reason=r.status===401||r.status===403?'Clave rechazada.':r.status===429?'Límite temporal del proveedor.':r.status===404||r.status===422?'Competición no disponible para consultar.':'Proveedor no disponible.';
     return {state:'error',events:[],reason};
   }
   const rows=await r.json();
   const events=normalizeEvents(rows,league,window);
   return {state:events.length?'available':'empty',events};
 }catch{return {state:'error',events:[],reason:'No se pudo verificar la respuesta.'}}
}
export async function loadAgenda(key,window,signal,fetcher=globalThis.fetch){
 const rows=await Promise.all(LEAGUES.map(async l=>[l.id,await fetchEvents(l.id,key,window,signal,fetcher)]));
 return Object.fromEntries(rows);
}
