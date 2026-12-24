import test from 'node:test';
import assert from 'node:assert/strict';
import {eventWindow,normalizeEvents,fetchEvents,loadAgenda,visibleLeagues,LEAGUES} from './events-provider.mjs';
const epl=LEAGUES[0].id,champions=LEAGUES[4].id,europa=LEAGUES[5].id;
const time=Date.parse('2026-12-24T13:00:00Z'),window=eventWindow(time);
const event=(league,stamp='2026-12-25T18:00:00Z',id='fixture-1')=>({id,sport_key:league,home_team:'Fixture A',away_team:'Fixture B',commence_time:stamp});
test('Madrid seven calendar days, including today; DST transitions and end-exclusive',()=>{
 assert.deepEqual(window,{start:time,end:Date.parse('2026-12-30T23:00:00Z')});
 assert.equal(eventWindow(Date.parse('2026-03-26T14:00:00Z')).end,Date.parse('2026-04-01T22:00:00Z'));
 assert.equal(eventWindow(Date.parse('2026-10-22T14:00:00Z')).end,Date.parse('2026-10-28T23:00:00Z'));
 const rows=[event(epl,'2026-12-24T12:59:59Z','old'),event(epl,'2026-12-24T13:00:00Z','start'),event(epl,'2026-12-30T23:00:00Z','end')];
 assert.deepEqual(normalizeEvents(rows,epl,window).map(x=>x.id),['start']);
});
test('four domestic baseline, UEFA only valid events; empty/error/off distinct',()=>{
 assert.equal(visibleLeagues({}).length,4);
 assert.equal(visibleLeagues({[champions]:{state:'available',events:[1]},[europa]:{state:'error',events:[]}}).length,5);
 assert.equal(visibleLeagues({[champions]:{state:'empty'},[europa]:{state:'off'}}).length,4);
});
test('normalization strips extra fields, sorts/deduplicates, rejects invalid or contradictory payload',()=>{
 const rows=[event(epl,'2026-12-26T18:00:00Z','B'),{...event(epl),bookmakers:[1]},event(epl)];
 assert.deepEqual(normalizeEvents(rows,epl,window).map(x=>x.id),['fixture-1','B']);
 assert.deepEqual(Object.keys(normalizeEvents(rows,epl,window)[0]),['id','league','home','away','time']);
 for(const bad of [{},[event(champions)],[{...event(epl),home_team:''}],[{...event(epl),commence_time:'invalid'}],[event(epl),{...event(epl),away_team:'Mismatch'}]])assert.throws(()=>normalizeEvents(bad,epl,window));
});
test('provider call is explicit read-only events request: key header only, no odds or markets, six fixed leagues',async()=>{
 const key='SYNTHETIC_TEST_KEY_DO_NOT_USE',calls=[];
 const fetcher=async(url,opt)=>{
   calls.push(String(url));
   assert.equal(url.origin,'https://api.the-odds-api.com');
   assert.match(url.pathname,/^\/v4\/sports\/soccer_[a-z0-9_]+\/events$/);
   assert.equal(url.searchParams.get('commenceTimeFrom'),'2026-12-24T13:00:00Z');
   assert.equal(url.searchParams.get('commenceTimeTo'),'2026-12-30T23:00:00Z');
   assert.equal(url.searchParams.has('apiKey'),false);
   assert.equal(url.searchParams.has('markets'),false);
   assert.equal(opt.headers['x-api-key'],key);
   assert.equal(opt.credentials,'omit');assert.equal(opt.cache,'no-store');assert.equal(opt.redirect,'error');assert.equal(opt.referrerPolicy,'no-referrer');
   const league=url.pathname.split('/')[3];
   if(league===europa)return new Response('error',{status:429});
   return Response.json(league===champions?[event(league)]:[]);
 };
 const off=await loadAgenda('',window,undefined,fetcher);
 assert.equal(calls.length,0);assert.equal(off[epl].state,'off');
 const result=await loadAgenda(key,window,undefined,fetcher);
 assert.equal(calls.length,6);assert.equal(result[epl].state,'empty');assert.equal(result[champions].state,'available');assert.equal(result[europa].state,'error');
 assert.equal(visibleLeagues(result).length,5);
});
test('malformed provider payload and network failure are error, not empty',async()=>{
 for(const fetcher of [async()=>Response.json({}),async()=>{throw Error('network')},async()=>Response.json([event(europa)])]){
   assert.equal((await fetchEvents(epl,'test',window,undefined,fetcher)).state,'error');
 }
});
