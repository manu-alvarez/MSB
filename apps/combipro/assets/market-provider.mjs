import {LEAGUES,eventWindow} from './events-provider.mjs';
import {MARKETS} from './engine.mjs';
const CORE=Object.freeze({'1x2':'h2h','over25':'totals','under25':'totals'});
const EXTRA=Object.freeze({'over05':'alternate_totals','under05':'alternate_totals','over15':'alternate_totals','under15':'alternate_totals','btts_yes':'btts','btts_no':'btts','double_chance':'double_chance','draw_no_bet':'draw_no_bet'});
const ids=new Set(LEAGUES.map(l=>l.id)),allowedMarkets=new Set(MARKETS.filter(m=>!m.unsupported).map(m=>m.id));
const maxRows=2000;
export const hasExtra=markets=>markets.some(m=>Object.hasOwn(EXTRA,m));
export function planQuery({leagues,markets,events=[],scope=5,window=eventWindow()}){
 if(!Array.isArray(leagues)||!Array.isArray(markets)||!Array.isArray(events)||!Number.isInteger(scope)||scope<1||scope>8||new Set(leagues).size!==leagues.length||new Set(markets).size!==markets.length||leagues.some(x=>!ids.has(x))||markets.some(x=>!allowedMarkets.has(x))||!Number.isFinite(window.start)||!Number.isFinite(window.end)||window.start>=window.end)throw Error('Selección de consulta inválida.');
 const core=[...new Set(markets.map(x=>CORE[x]).filter(Boolean))],extra=[...new Set(markets.map(x=>EXTRA[x]).filter(Boolean))];
 const eventIds=[];if(extra.length){const used=new Set();for(const e of [...events].sort((a,b)=>a.time-b.time)){if(!leagues.includes(e.league)||typeof e.id!=='string'||!/^[a-zA-Z0-9_-]{1,150}$/.test(e.id)||!Number.isFinite(e.time)||e.time<window.start||e.time>=window.end||used.has(e.id))continue;used.add(e.id);eventIds.push({id:e.id,league:e.league});if(eventIds.length===scope)break}}
 const requests=[];if(core.length)for(const league of leagues)requests.push({league,keys:core});if(extra.length)for(const e of eventIds)requests.push({league:e.league,eventId:e.id,keys:extra});
 const credits=requests.reduce((n,r)=>n+r.keys.length,0);
 return {leagues:[...leagues],markets:[...markets],eventIds:eventIds.map(x=>x.id),requests,credits,core,extra,window};
}
const text=(x,max=512)=>typeof x==='string'&&x.trim()&&x.length<=max;
function sanitizeRows(rows,league,eventId){
 if(!Array.isArray(rows)||rows.length>maxRows)throw Error('Respuesta inválida.');
 return rows.filter(r=>r&&ids.has(r.sport_key)&&(!league||r.sport_key===league)&&(!eventId||r.id===eventId)&&text(r.id,150)&&text(r.home_team)&&text(r.away_team)&&typeof r.commence_time==='string'&&Array.isArray(r.bookmakers)).map(r=>({id:r.id,sport_key:r.sport_key,home_team:r.home_team,away_team:r.away_team,commence_time:r.commence_time,bookmakers:r.bookmakers.slice(0,100).filter(b=>b&&text(b.key)&&text(b.title)&&Array.isArray(b.markets)).map(b=>({key:b.key,title:b.title,last_update:typeof b.last_update==='string'?b.last_update:undefined,markets:b.markets.slice(0,100).filter(m=>m&&Object.values(CORE).concat(Object.values(EXTRA)).includes(m.key)&&Array.isArray(m.outcomes)).map(m=>({key:m.key,last_update:typeof m.last_update==='string'?m.last_update:undefined,outcomes:m.outcomes.slice(0,500).filter(o=>o&&text(o.name)&&typeof o.price==='number'&&Number.isFinite(o.price)).map(o=>({name:o.name,price:o.price,...(Number.isFinite(o.point)?{point:o.point}:{})}))}))}))}));
}
const iso=ms=>new Date(ms).toISOString().replace('.000Z','Z');
function urlFor(req,window){const u=new URL('https://api.the-odds-api.com/v4/sports/'+req.league+(req.eventId?'/events/'+req.eventId+'/odds':'/odds'));u.searchParams.set('regions','eu');u.searchParams.set('markets',req.keys.join(','));u.searchParams.set('oddsFormat','decimal');u.searchParams.set('dateFormat','iso');if(!req.eventId){u.searchParams.set('commenceTimeFrom',iso(window.start));u.searchParams.set('commenceTimeTo',iso(window.end));}return u}
const numberHeader=(r,k)=>{const v=r.headers?.get(k);return v!==null&&v!==undefined&&/^\d+$/.test(v)?Number(v):null};
export async function fetchPersonalOdds(plan,key,signal,fetcher=globalThis.fetch){
 if(typeof key!=='string'||!key.trim()||key.length>256||!plan.requests.length)throw Error('No hay clave o consulta.');
 const rows=[],errors=[];let remaining=null,last=null,used=null;
 for(const req of plan.requests){if(signal?.aborted)break;try{const r=await fetcher(urlFor(req,plan.window),{headers:{'x-api-key':key.trim()},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal});
   remaining=numberHeader(r,'x-requests-remaining')??remaining;last=numberHeader(r,'x-requests-last')??last;used=numberHeader(r,'x-requests-used')??used;
   if(!r.ok){errors.push({league:req.league,eventId:req.eventId,status:r.status});if([401,403,429].includes(r.status))break;continue}
   const payload=await r.json();rows.push(...sanitizeRows(req.eventId?[payload]:payload,req.league,req.eventId));
 }catch{errors.push({league:req.league,eventId:req.eventId,status:0});break}}
 return {rows,checked:Date.now(),errors,credits:{remaining,used,last}};
}
export async function fetchSharedOdds(endpoint,plan,signal,fetcher=globalThis.fetch){
 if(!endpoint||!plan.requests.length)throw Error('Consulta no disponible.');
 const r=await fetcher(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({leagues:plan.leagues,markets:plan.markets,eventIds:plan.eventIds}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal});
 if(!r.ok){const e=Error(r.status===429?'Cuota temporal o mensual protegida agotada.':r.status===400?'Consulta rechazada por el servidor.':'No se pudo consultar la fuente protegida.');e.code=r.status;throw e;}
 const parsed=await r.json();if(!parsed||!Number.isFinite(parsed.checked)||parsed.checked>Date.now()+60000||Date.now()-parsed.checked>7*3600000||!Array.isArray(parsed.rows)||!Array.isArray(parsed.errors))throw Error('Respuesta inválida.');
 const rows=sanitizeRows(parsed.rows).filter(r=>plan.leagues.includes(r.sport_key));const credits=Object.fromEntries(['limit','used','reserved','remaining'].map(k=>[k,Number.isFinite(parsed.credits?.[k])&&parsed.credits[k]>=0?parsed.credits[k]:null]));
 return {rows,checked:parsed.checked,errors:parsed.errors.slice(0,12).map(e=>({status:0,reason:typeof e==='string'?e.slice(0,180):'Consulta no verificada.'})),credits};
}
