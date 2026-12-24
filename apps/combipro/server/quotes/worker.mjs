// Protected provider adapter: only bounded user-facing CombiPro quote inputs.
const CALENDAR_URL='https://combipro-calendar.manuelalvarezdianez.workers.dev/api/calendar';
const API_ROOT='https://api.the-odds-api.com/v4/sports/';
const ORIGINS=new Set(['https://manuelalvarez.dev','https://manu-alvarez.github.io']);
const LEAGUES=new Set(['soccer_epl','soccer_italy_serie_a','soccer_spain_la_liga','soccer_germany_bundesliga','soccer_uefa_champs_league','soccer_uefa_europa_league']);
const MAP=Object.freeze({'1x2':'h2h',over05:'alternate_totals',under05:'alternate_totals',over15:'alternate_totals',under15:'alternate_totals',over25:'totals',under25:'totals',btts_yes:'btts',btts_no:'btts',double_chance:'double_chance',draw_no_bet:'draw_no_bet'});
const FEATURED=new Set(['h2h','totals']);
export const MONTH_LIMIT=100, REQUEST_LIMIT=24, CACHE_TTL=6*3600000, EVENT_LIMIT=8;
const MAX_JSON=2*1024*1024;
const clean=(x,max=160)=>typeof x==='string'&&x.trim().length>0&&x.length<=max&&!/[\x00-\x1F\x7F]/.test(x);
const safeId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,150}$/.test(x);
const providerKey=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
const timestamp=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(x)?Date.parse(x):NaN;
const dateString=x=>new Date(x).toISOString();
const monthKey=x=>dateString(x).slice(0,7);
const numberHeader=x=>typeof x==='string'&&/^\d{1,8}$/.test(x)?Number(x):null;
const uniq=x=>[...new Set(x)];
const response=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
export function validateRequest(body){
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).sort().join(',')!=='eventIds,leagues,markets')throw Error('Formato de consulta no válido.');
 const {leagues,markets,eventIds}=body;
 if(!Array.isArray(leagues)||!leagues.length||leagues.length>6||leagues.some(x=>!LEAGUES.has(x)))throw Error('Competiciones no válidas.');
 if(!Array.isArray(markets)||!markets.length||markets.length>11||markets.some(x=>typeof x!=='string'||!Object.hasOwn(MAP,x)))throw Error('Mercados no disponibles o no válidos.');
 if(!Array.isArray(eventIds)||eventIds.length>16||eventIds.some(x=>!safeId(x)))throw Error('Partidos no válidos.');
 const result={leagues:uniq(leagues),markets:uniq(markets),eventIds:uniq(eventIds)};
 if(result.eventIds.length>EVENT_LIMIT)throw Error('Máximo de ocho partidos avanzados.');
 if(result.markets.some(x=>!FEATURED.has(MAP[x]))&&!result.eventIds.length)throw Error('Selecciona partidos concretos para mercados avanzados.');
 return result;
}
export function calendarEvents(snapshot,now,leagues){
 if(!snapshot||!Number.isFinite(snapshot.start)||!Number.isFinite(snapshot.end)||!Number.isFinite(snapshot.checked)||snapshot.checked>now+5*60000||snapshot.checked<now-2*3600000||snapshot.end<=now||snapshot.end>now+8*86400000||!snapshot.results)throw Error('Calendario no disponible o antiguo.');
 const events=new Map(),unavailable=[];
 for(const league of leagues){
  const row=snapshot.results[league];
  if(!row||!['available','empty','error'].includes(row.state)||!Array.isArray(row.events)||row.events.length>300){unavailable.push(league);continue;}
  if(row.state==='error'){unavailable.push(league);continue;}
  for(const event of row.events){
   if(event?.league!==league||!safeId(event.id)||!clean(event.home)||!clean(event.away)||event.home===event.away||!Number.isFinite(event.time)||event.time<=now||event.time>=snapshot.end)continue;
   if(events.has(event.id))throw Error('Calendario incoherente.');
   events.set(event.id,{id:event.id,league,home:event.home,away:event.away,time:event.time});
  }
 }
 return {events,end:snapshot.end,unavailable};
}
const cacheKey=(league,id,market)=>`${league}|${id||'-'}|${market}`;
export function planJobs(query,calendar){
 if(query.eventIds.some(id=>!calendar.events.has(id)))throw Error('Algún partido no figura en las competiciones activas del calendario.');
 const keys=uniq(query.markets.map(x=>MAP[x]));const featured=keys.filter(k=>FEATURED.has(k)),advanced=keys.filter(k=>!FEATURED.has(k));const jobs=[];
 for(const league of query.leagues){
  if(featured.length&&[...calendar.events.values()].some(e=>e.league===league))jobs.push({league,id:null,markets:featured,events:[...calendar.events.values()].filter(e=>e.league===league).map(e=>e.id)});
 }
 for(const id of query.eventIds){
  if(!advanced.length)break;const league=calendar.events.get(id).league;jobs.push({league,id,markets:advanced,events:[id]});
 }
 return jobs;
}
const outcome=(x,names,points)=>{
 if(!x||!names.has(x.name)||typeof x.price!=='number'||!Number.isFinite(x.price)||x.price<=1||x.price>100000)return null;
 if(points){if(!points.has(x.point))return null;return {name:x.name,price:x.price,point:x.point};}
 if(x.point!==undefined&&x.point!==null)return null;
 return {name:x.name,price:x.price};
};
function marketNames(key,event){
 if(key==='h2h')return [new Set([event.home,event.away,'Draw']),null];
 if(key==='totals')return [new Set(['Over','Under']),new Set([2.5])];
 if(key==='alternate_totals')return [new Set(['Over','Under']),new Set([.5,1.5])];
 if(key==='btts')return [new Set(['Yes','No']),null];
 if(key==='double_chance')return [new Set([`${event.home} or Draw`,`${event.away} or Draw`,`${event.home} or ${event.away}`]),null];
 if(key==='draw_no_bet')return [new Set([event.home,event.away]),null];
 return [new Set(),null];
}
/** Remove provider extras/links and never expose unrelated events or fields. */
export function sanitizeRows(body,job,calendar,now){
 const source=job.id?(Array.isArray(body)?body:[body]):body;
 if(!Array.isArray(source)||source.length>1000)throw Error('Respuesta del proveedor no válida.');
 const ids=new Set(job.events),valid=[];
 for(const row of source){
  if(!row||!ids.has(row.id)||row.sport_key!==job.league||!Array.isArray(row.bookmakers))continue;
  const e=calendar.events.get(row.id),time=timestamp(row.commence_time);
  if(!e||!Number.isFinite(time)||time!==e.time||time<=now||row.home_team!==e.home||row.away_team!==e.away)continue;
  const bookmakers=[];const bookKeys=new Set();
  for(const book of row.bookmakers.slice(0,80)){
   if(!providerKey(book?.key)||!clean(book.title,100)||bookKeys.has(book.key)||!Array.isArray(book.markets))continue;
   const marketList=[];
   for(const market of book.markets.slice(0,30)){
    if(!job.markets.includes(market?.key)||!Array.isArray(market.outcomes))continue;
    const stamp=timestamp(market.last_update??book.last_update);if(!Number.isFinite(stamp)||stamp>now+300000)continue;
    const [names,points]=marketNames(market.key,e);
    const outcomes=market.outcomes.slice(0,100).map(o=>outcome(o,names,points)).filter(Boolean);
    if(!outcomes.length)continue;
    marketList.push({key:market.key,last_update:dateString(stamp),outcomes});
   }
   if(marketList.length){bookKeys.add(book.key);bookmakers.push({key:book.key,title:book.title,markets:marketList});}
  }
  if(bookmakers.length)valid.push({id:e.id,sport_key:e.league,home_team:e.home,away_team:e.away,commence_time:dateString(e.time),bookmakers});
 }
 return valid;
}
const splitMarket=(rows,key)=>rows.map(r=>({...r,bookmakers:r.bookmakers.map(b=>({...b,markets:b.markets.filter(m=>m.key===key)})).filter(b=>b.markets.length)})).filter(r=>r.bookmakers.length);
function mergeRows(inputs,calendar,now,query){
 const rows=new Map(),allowedMarkets=new Set(query.markets.map(x=>MAP[x]));
 for(const r of inputs){const e=calendar.events.get(r.id);if(!e||e.time<=now||r.commence_time!==dateString(e.time))continue;
  if(!rows.has(r.id))rows.set(r.id,{...r,bookmakers:[]});const merged=rows.get(r.id);
  for(const b of r.bookmakers){let book=merged.bookmakers.find(x=>x.key===b.key);if(!book){book={key:b.key,title:b.title,markets:[]};merged.bookmakers.push(book);}
   for(const m of b.markets){if(!allowedMarkets.has(m.key))continue;
    if(!FEATURED.has(m.key)&&!query.eventIds.includes(r.id))continue;
    let next=m;
    if(m.key==='alternate_totals'){
     const lines=new Set(query.markets.filter(id=>MAP[id]==='alternate_totals').map(id=>id.endsWith('05')?.5:1.5));
     next={...m,outcomes:m.outcomes.filter(o=>lines.has(o.point))};
     if(!next.outcomes.length)continue;
    }
    const idx=book.markets.findIndex(x=>x.key===m.key);
    if(idx<0)book.markets.push(next);else if(timestamp(next.last_update)>timestamp(book.markets[idx].last_update))book.markets[idx]=next;
   }
  }
 }
 return [...rows.values()].map(r=>({...r,bookmakers:r.bookmakers.filter(b=>b.markets.length)})).filter(r=>r.bookmakers.length);
}
const credits=(ledger)=>({limit:MONTH_LIMIT,used:ledger.used,reserved:ledger.reserved,remaining:Math.max(0,Math.min(MONTH_LIMIT-ledger.used-ledger.reserved,ledger.providerRemaining??MONTH_LIMIT))});
const blank=()=>({used:0,reserved:0,providerRemaining:null});
const timeout=(ms)=>AbortSignal.timeout(ms);
async function boundedJSON(r){const length=numberHeader(r.headers.get('content-length'));if(length!==null&&length>MAX_JSON)throw Error();const text=await r.text();if(text.length>MAX_JSON)throw Error();return JSON.parse(text);}
function quoteURL(job,markets,calendar,now){
 const url=new URL(API_ROOT+job.league+(job.id?'/events/'+job.id+'/odds':'/odds'));
 url.searchParams.set('regions','eu');url.searchParams.set('markets',markets.join(','));url.searchParams.set('oddsFormat','decimal');url.searchParams.set('dateFormat','iso');
 if(!job.id){url.searchParams.set('commenceTimeFrom',dateString(Math.ceil(now/1000)*1000).replace('.000Z','Z'));url.searchParams.set('commenceTimeTo',dateString(calendar.end).replace('.000Z','Z'));}
 return url;
}
/** Injectable storage and fetch enable offline unit tests; production DO supplies durable SQLite. */
export class QuoteService{
 constructor({store,fetcher=(...args)=>globalThis.fetch(...args),calendarFetcher=(...args)=>globalThis.fetch(...args),key,clock=Date.now}){this.store=store;this.fetcher=fetcher;this.calendarFetcher=calendarFetcher;this.key=key;this.clock=clock;this.busy=false;}
 makeResult(rows=[],errors=[],checked=this.clock()){return {rows,checked,credits:credits(this.store.ledger(monthKey(this.clock()))),errors};}
 async run(body){
  let query;try{query=validateRequest(body);}catch(e){return {status:400,body:this.makeResult([],[e.message])};}
  if(this.busy)return {status:409,body:this.makeResult([],['Otra consulta está en curso. Inténtalo manualmente más tarde.'])};
  this.busy=true;
  try{return await this.compute(query);}catch{return {status:503,body:this.makeResult([],['No se pudo verificar la consulta.'])};}finally{this.busy=false;}
 }
 async compute(query){
  const now=this.clock(),month=monthKey(now),errors=[];
  // Avoid billing boundary ambiguity: no new provider calls in the last or first minute of a UTC month.
  const boundary=new Date(now);const nextMonth=Date.UTC(boundary.getUTCFullYear(),boundary.getUTCMonth()+1,1);const prevMonth=Date.UTC(boundary.getUTCFullYear(),boundary.getUTCMonth(),1);
  const monthBoundary=nextMonth-now<180000||now-prevMonth<180000;
  if(!this.key)return {status:503,body:this.makeResult([],['Proveedor no configurado.'])};
  let calendar,snapshot;
  try{const r=await this.calendarFetcher(CALENDAR_URL,{method:'GET',redirect:'error',credentials:'omit',cache:'no-store',signal:timeout(8000)});if(!r.ok)throw Error();snapshot=await boundedJSON(r);calendar=calendarEvents(snapshot,now,query.leagues);}catch{return {status:503,body:this.makeResult([],['Calendario temporalmente no disponible.'])};}
  let jobs;try{jobs=planJobs(query,calendar);}catch(e){return {status:400,body:this.makeResult([],[e.message])};}
  for(const league of calendar.unavailable)errors.push(`Calendario no disponible: ${league}.`);
  const rows=[],missing=[];let checked=now;
  for(const job of jobs){
   const need=[];
   for(const market of job.markets){
    const key=cacheKey(job.league,job.id,market),record=this.store.cache(key);
    if(record&&now-record.at<CACHE_TTL){
     checked=Math.min(checked,record.at);
     if(record.rows!==null)rows.push(...record.rows);else errors.push(`Consulta anterior sin confirmación: ${market}. La actualización está aplazada.`);
    }else need.push(market);
   }
   if(need.length)missing.push({...job,markets:need});
  }
  const cost=missing.reduce((sum,j)=>sum+j.markets.length,0);
  let ledger=this.store.ledger(month);
  const allowed=cost<=REQUEST_LIMIT&&cost<=credits(ledger).remaining&&!monthBoundary;
  if(cost&&!allowed){errors.push(cost>REQUEST_LIMIT?'La consulta supera los 24 créditos máximos; reduce mercados o partidos.':monthBoundary?'Actualización aplazada durante el cambio de mes.':'Presupuesto gratuito disponible insuficiente; usa menos mercados o espera la renovación.');return {status:200,body:this.makeResult(mergeRows(rows,calendar,this.clock(),query),errors,checked)};}
  // Atomic durable reservation before any call. A crash or uncertain reply deliberately strands the reservation.
  if(cost){this.store.reserve(month,cost,missing.flatMap(j=>j.markets.map(m=>cacheKey(j.league,j.id,m))),now);}
  for(const job of missing){
   if(monthKey(this.clock())!==month){errors.push('Cambio de mes; se suspendió la consulta.');break;}
   const reservedCost=job.markets.length;let stage='preparación';
   try{
    const url=quoteURL(job,job.markets,calendar,now);
    stage='transporte';const r=await this.fetcher(url,{method:'GET',headers:{'x-api-key':this.key},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:timeout(10000)});
    if(!r.ok){errors.push(`Consulta no confirmada (${r.status}). Se conserva su reserva de créditos.`);break;}
    const last=numberHeader(r.headers.get('x-requests-last')),remain=numberHeader(r.headers.get('x-requests-remaining'));
    if(last===null||last>reservedCost||remain===null){errors.push('Cuota del proveedor sin confirmar. Se detienen las consultas.');break;}
    stage='lectura';const data=await boundedJSON(r);
    stage='validación';const cleanRows=sanitizeRows(data,job,calendar,this.clock());
    const at=this.clock();
    stage='registro';this.store.settle(month,reservedCost,last,remain,job.markets.map(m=>({key:cacheKey(job.league,job.id,m),rows:splitMarket(cleanRows,m),at})));
    rows.push(...cleanRows);
    const remainingJobs=missing.slice(missing.indexOf(job)+1).reduce((sum,j)=>sum+j.markets.length,0);
    if(remain<remainingJobs){errors.push('La cuota del proveedor no permite completar las consultas restantes.');break;}
   }catch{errors.push('Consulta no confirmada en '+stage+'; se conserva su reserva y no se reintenta.');break;}
  }
  return {status:200,body:this.makeResult(mergeRows(rows,calendar,this.clock(),query),errors,checked)};
 }
}
export class SQLiteStore{
 constructor(ctx){this.ctx=ctx;this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS ledger(month TEXT PRIMARY KEY, used INTEGER NOT NULL, reserved INTEGER NOT NULL, provider_remaining INTEGER)');this.sql.exec('CREATE TABLE IF NOT EXISTS quote_cache(key TEXT PRIMARY KEY, at INTEGER NOT NULL, rows TEXT)');
  // One-time recovery of the pre-fix transport failure on 24 Dec. Provider's free /events counter independently confirmed used=0 after it, and bound-fetch fix verified on totals. Keep the prior ledger reservation; never renew other failed cache records.
  this.sql.exec('UPDATE quote_cache SET at=0 WHERE key=? AND at=? AND rows IS NULL','soccer_epl|-|h2h',1798125269757);}
 ledger(month){const row=this.sql.exec('SELECT used,reserved,provider_remaining AS providerRemaining FROM ledger WHERE month=?',month).toArray()[0];return row??blank();}
 cache(key){const row=this.sql.exec('SELECT at,rows FROM quote_cache WHERE key=?',key).toArray()[0];return row?{at:row.at,rows:row.rows===null?null:JSON.parse(row.rows)}:null;}
 reserve(month,cost,keys,now){this.ctx.storage.transactionSync(()=>{const l=this.ledger(month);if(cost>credits(l).remaining)throw Error('Insufficient credits');this.sql.exec('INSERT INTO ledger(month,used,reserved,provider_remaining) VALUES(?,?,?,?) ON CONFLICT(month) DO UPDATE SET reserved=excluded.reserved,provider_remaining=excluded.provider_remaining',month,l.used,l.reserved+cost,l.providerRemaining===null?null:Math.max(0,l.providerRemaining-cost));for(const key of keys)this.sql.exec('INSERT INTO quote_cache(key,at,rows) VALUES(?,?,NULL) ON CONFLICT(key) DO UPDATE SET at=excluded.at,rows=NULL',key,now);this.sql.exec('DELETE FROM quote_cache WHERE at<?',now-2*CACHE_TTL);});}
 settle(month,reservedCost,actual,providerRemaining,records){this.ctx.storage.transactionSync(()=>{const l=this.ledger(month);if(l.reserved<reservedCost||actual>reservedCost)throw Error('Invalid settlement');this.sql.exec('UPDATE ledger SET used=?,reserved=?,provider_remaining=? WHERE month=?',l.used+actual,l.reserved-reservedCost,providerRemaining,month);for(const r of records)this.sql.exec('UPDATE quote_cache SET at=?,rows=? WHERE key=?',r.at,JSON.stringify(r.rows),r.key);});}
}
export class QuotesCache{
 constructor(ctx,env){this.service=new QuoteService({store:new SQLiteStore(ctx),key:env.ODDS_API_KEY,calendarFetcher:(_url,init)=>env.CALENDAR_SERVICE.fetch('https://calendar.internal/api/calendar',init)});}
 async fetch(request){try{const input=await request.json();const output=await this.service.run(input);return response(output.body,output.status);}catch{return response({rows:[],checked:Date.now(),credits:{limit:MONTH_LIMIT,used:0,reserved:0,remaining:0},errors:['Consulta no disponible.']},503);}}
}
const cors=origin=>({'Access-Control-Allow-Origin':origin,'Vary':'Origin'});
export default{async fetch(request,env){
 const u=new URL(request.url),origin=request.headers.get('Origin');
 if(u.pathname!=='/api/quotes'||u.search||!['POST','OPTIONS'].includes(request.method))return response({errors:['Ruta no disponible.']},404);
 if(!ORIGINS.has(origin))return response({errors:['Origen no autorizado.']},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors(origin),'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600'}});
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')??''))return response({errors:['Solo JSON permitido.']},415,cors(origin));
 let input;
 try{const raw=await request.text();if(raw.length>8192)throw Error();input=validateRequest(JSON.parse(raw));}catch(e){return response({errors:['Consulta no válida.']},400,cors(origin));}
 try{const r=await env.QUOTES.get(env.QUOTES.idFromName('shared-quotes-v1')).fetch('https://quotes.internal/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...cors(origin)}});}catch{return response({errors:['Servicio temporalmente no disponible.']},503,cors(origin));}
}};
