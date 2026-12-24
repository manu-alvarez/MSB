import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker,{QuoteService,validateRequest,calendarEvents,planJobs,sanitizeRows,CACHE_TTL,MONTH_LIMIT} from './worker.mjs';
const now=Date.parse('2030-01-02T10:00:00Z'),time=Date.parse('2030-01-05T14:00:00Z');
const league='soccer_epl',key='test-secret-not-a-real-key',origin='https://manuelalvarez.dev';
const stamp=new Date(now-60000).toISOString();
const events=Array.from({length:8},(_,i)=>({id:`event${i}`,league,home:`Home ${i}`,away:`Away ${i}`,time}));
const calendar={start:now,end:now+7*86400000,checked:now,results:{[league]:{state:'available',events}}};
class MemoryStore{
 constructor(){this.months=new Map();this.snapshots=new Map();this.log=[];}
 ledger(m){return this.months.get(m)||{used:0,reserved:0,providerRemaining:null};}
 cache(k){return this.snapshots.get(k)||null;}
 reserve(m,cost,keys,at){const l=this.ledger(m);assert(cost<=MONTH_LIMIT-l.used-l.reserved);assert(cost<=(l.providerRemaining??MONTH_LIMIT));this.months.set(m,{...l,reserved:l.reserved+cost,providerRemaining:l.providerRemaining===null?null:Math.max(0,l.providerRemaining-cost)});for(const k of keys)this.snapshots.set(k,{at,rows:null});this.log.push('reserve');}
 settle(m,cost,actual,remain,records){const l=this.ledger(m);assert(l.reserved>=cost);this.months.set(m,{used:l.used+actual,reserved:l.reserved-cost,providerRemaining:remain});for(const r of records)this.snapshots.set(r.key,{at:r.at,rows:r.rows});this.log.push('settle');}
}
function quote(e,markets){const names={h2h:[{name:e.home,price:1.55},{name:'Draw',price:3.4},{name:e.away,price:4.7}],totals:[{name:'Over',price:2,point:2.5},{name:'Under',price:1.85,point:2.5}],alternate_totals:[{name:'Over',price:1.2,point:.5},{name:'Under',price:6,point:.5},{name:'Over',price:1.5,point:1.5},{name:'Under',price:2.8,point:1.5},{name:'Over',price:7,point:9.5}],btts:[{name:'Yes',price:1.8},{name:'No',price:2.1}],double_chance:[{name:`${e.home} or Draw`,price:1.2}],draw_no_bet:[{name:e.home,price:1.5},{name:e.away,price:3}]};return {id:e.id,sport_key:e.league,home_team:e.home,away_team:e.away,commence_time:new Date(e.time).toISOString(),secret_extra:'discard',bookmakers:[{key:'testbook',title:'Fixture only',last_update:stamp,link:'https://example.invalid/',markets:markets.map(m=>({key:m,outcomes:names[m],last_update:stamp,link:'discard'}))}]};}
function setup({store=new MemoryStore(),fail=false,low=false,headerless=false,clock=()=>now}={}){
 const calls=[];let remain=500;const fetcher=async(url,init)=>{
  assert(store.log[0]==='reserve','must reserve before fetch');assert.equal(url.origin,'https://api.the-odds-api.com');assert.equal(url.searchParams.get('regions'),'eu');assert.equal(url.searchParams.has('apiKey'),false);assert.equal(init.headers['x-api-key'],key);assert.equal(init.redirect,'error');
  calls.push(url.href);if(fail)throw Error('uncertain');const markets=url.searchParams.get('markets').split(',');const eventId=url.pathname.includes('/events/')?url.pathname.split('/')[5]:null;const data=eventId?quote(events.find(e=>e.id===eventId),markets):events.map(e=>quote(e,markets));remain-=markets.length;return Response.json(data,{headers:headerless?{}:{'x-requests-last':String(markets.length),'x-requests-remaining':String(low?0:remain)}});
 };
 const calendarFetcher=async(url,init)=>{assert.equal(url,'https://combipro-calendar.manuelalvarezdianez.workers.dev/api/calendar');assert.equal(init.method,'GET');return Response.json({...calendar,checked:clock(),end:clock()+7*86400000});};
 return {service:new QuoteService({store,fetcher,calendarFetcher,key,clock}),store,calls};
}
const request=(markets=['1x2'],eventIds=[])=>({leagues:[league],markets,eventIds});
test('strict allowlist, extra keys, penalties and arbitrary event URLs rejected; dedup only known ids',()=>{
 assert.throws(()=>validateRequest({...request(),url:'https://evil.invalid'}));assert.throws(()=>validateRequest({leagues:['soccer_fake'],markets:['1x2'],eventIds:[]}));assert.throws(()=>validateRequest(request(['penalty'])));assert.throws(()=>validateRequest(request(['btts_yes'],[])));assert.throws(()=>validateRequest(request(['1x2'],['../secret'])));assert.throws(()=>validateRequest(request(['1x2'],Array.from({length:9},(_,i)=>`id${i}`))));
 assert.deepEqual(validateRequest(request(['btts_yes','btts_yes'],['event0','event0'])).eventIds,['event0']);
});
test('cached calendar only upcoming known events; advanced IDs must belong to selected leagues',()=>{
 const c=calendarEvents(calendar,now,[league]);assert.equal(c.events.size,8);assert.throws(()=>planJobs(request(['btts_yes'],['unknown']),c));const jobs=planJobs(request(['1x2','over25','over05','btts_yes','btts_no'],['event0']),c);assert.equal(jobs.length,2);assert.deepEqual(jobs[0].markets,['h2h','totals']);assert.deepEqual(jobs[1].markets,['alternate_totals','btts']);
 assert.throws(()=>calendarEvents({...calendar,checked:now-3*3600000},now,[league]));
});
test('provider sanitization strips extra fields, unrelated events and invalid lines',()=>{
 const c=calendarEvents(calendar,now,[league]);const job={league,id:'event0',events:['event0'],markets:['alternate_totals']};
 const result=sanitizeRows([quote(events[0],job.markets),quote(events[1],job.markets)],job,c,now);assert.equal(result.length,1);const json=JSON.stringify(result);assert(!json.includes('secret_extra')&&!json.includes('https:')&&!json.includes('discard')&&!json.includes('9.5'));assert.equal(result[0].bookmakers[0].markets[0].outcomes.length,4);
});
test('real query contract, pre-reservation, exact settlement and 6h cache shared across requests',async()=>{
 const {service,store,calls}=setup();const input=request(['1x2','over25','over05','btts_yes'],['event0']);let r=await service.run(input);assert.equal(r.status,200);assert.equal(calls.length,2);assert.equal(r.body.rows.length,8);assert.equal(r.body.credits.used,4);assert.equal(r.body.credits.reserved,0);assert.equal(r.body.credits.remaining,96);assert.equal(store.log[0],'reserve');assert(!JSON.stringify(r.body).includes(key));
 const e=r.body.rows.find(e=>e.id==='event0');assert.equal(e.bookmakers[0].markets.find(m=>m.key==='alternate_totals').outcomes.length,2);
 const second=await service.run(request(['1x2','over05'],['event0']));assert.equal(calls.length,2);assert.equal(second.body.credits.used,4);assert.equal(second.body.credits.remaining,96);
});
test('budget per request 24, monthly 100 and low provider quota enforce no calls',async()=>{
 const over=setup();const input=request(['1x2','over25','over05','btts_yes','double_chance','draw_no_bet'],events.map(e=>e.id));const r=await over.service.run(input);assert.equal(over.calls.length,0);assert(r.body.errors.some(x=>x.includes('24 créditos')));
 const store=new MemoryStore();store.months.set('2030-01',{used:99,reserved:0,providerRemaining:500});const monthly=setup({store});const m=await monthly.service.run(request(['1x2','over25']));assert.equal(monthly.calls.length,0);assert.equal(m.body.credits.remaining,1);assert(m.body.errors.length);
 const store2=new MemoryStore();store2.months.set('2030-01',{used:0,reserved:0,providerRemaining:0});let low=setup({store:store2});const l=await low.service.run(request());assert.equal(low.calls.length,0);assert.equal(l.body.credits.remaining,0);
});
test('uncertain request persists reservation and cooldown across service instances; never retries',async()=>{
 const first=setup({fail:true});let r=await first.service.run(request(['1x2','over25']));assert.equal(first.calls.length,1);assert.equal(r.body.credits.reserved,2);assert.equal(r.body.credits.used,0);
 const second=setup({store:first.store});r=await second.service.run(request(['1x2','over25']));assert.equal(second.calls.length,0);assert.equal(r.body.credits.reserved,2);assert(r.body.errors.some(x=>x.includes('aplazada')));
 const missing=setup({headerless:true});r=await missing.service.run(request());assert.equal(missing.calls.length,1);assert.equal(r.body.rows.length,0);assert.equal(r.body.credits.reserved,1);
});
test('provider quota header low aborts remaining reserved calls',async()=>{
 const s=setup({low:true});const r=await s.service.run(request(['1x2','btts_yes'],['event0']));assert.equal(s.calls.length,1);assert.equal(r.body.credits.used,1);assert.equal(r.body.credits.reserved,1);assert.equal(r.body.credits.remaining,0);
});
test('fresh cache expires in >=6h and monthly ledger independently changes with UTC month',async()=>{
 let t=now;const s=setup({clock:()=>t});const inp=request();await s.service.run(inp);t+=CACHE_TTL-1;await s.service.run(inp);assert.equal(s.calls.length,1);t+=3;await s.service.run(inp);assert.equal(s.calls.length,2);assert.equal(s.store.ledger('2030-01').used,2);
 // No real provider needed to demonstrate independent monthly ledger.
 assert.equal(s.store.ledger('2030-02').used,0);
});
test('only portfolio origins and fixed POST path; no DO called for bad routes',async()=>{
 const env={QUOTES:{get(){throw Error('must not call');}}};
 let r=await worker.fetch(new Request('https://worker.invalid/api/quotes',{method:'OPTIONS',headers:{Origin:origin}}),env);assert.equal(r.status,204);assert.equal(r.headers.get('access-control-allow-origin'),origin);
 r=await worker.fetch(new Request('https://worker.invalid/api/quotes',{method:'POST',headers:{Origin:'https://evil.invalid','Content-Type':'application/json'},body:JSON.stringify(request())}),env);assert.equal(r.status,403);
 r=await worker.fetch(new Request('https://worker.invalid/api/quotes?url=x',{method:'POST',headers:{Origin:origin},body:'{}'}),env);assert.equal(r.status,404);
 r=await worker.fetch(new Request('https://worker.invalid/api/quotes',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(request(['penalty']))}),env);assert.equal(r.status,400);
});

test('SQLite storage statements actually execute; durable reservation and cache survive service recreation and rollback',async()=>{
 const {DatabaseSync}=await import('node:sqlite');const {SQLiteStore}=await import('./worker.mjs');const db=new DatabaseSync(':memory:');
 const ctx={storage:{sql:{exec(sql,...params){const statement=db.prepare(sql);return {toArray(){return statement.all(...params);}};}},transactionSync(callback){db.exec('BEGIN');try{const x=callback();db.exec('COMMIT');return x;}catch(e){db.exec('ROLLBACK');throw e;}}}};
 // Cloudflare executes SQL eagerly; SQLite wrapper above executes lazily through toArray,
 // so replace exec with an eager result to mimic Cloudflare semantics.
 ctx.storage.sql.exec=(sql,...params)=>{const rows=db.prepare(sql).all(...params);return {toArray:()=>rows};};
 try{
  const a=new SQLiteStore(ctx);a.reserve('2030-01',24,['a','b'],now);assert.equal(a.ledger('2030-01').reserved,24);assert.equal(a.cache('a').rows,null);
  const b=new SQLiteStore(ctx);assert.equal(b.ledger('2030-01').reserved,24);assert.throws(()=>b.reserve('2030-01',77,['bad'],now));assert.equal(b.cache('bad'),null);
  b.settle('2030-01',2,1,499,[{key:'a',at:now,rows:[{id:'sample'}]}]);assert.equal(a.ledger('2030-01').used,1);assert.equal(a.ledger('2030-01').reserved,22);assert.deepEqual(a.cache('a').rows,[{id:'sample'}]);assert.equal(a.cache('b').rows,null);
  assert.equal(a.ledger('2030-02').used,0);assert.equal(a.ledger('2030-02').reserved,0);
 }finally{db.close();}
});
