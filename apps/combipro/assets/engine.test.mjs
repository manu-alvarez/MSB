import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MARKETS,PROFILES,normalizeOdds,generateCombinations} from './engine.mjs';
const now=Date.parse('2030-01-02T00:00:00Z'),end=now+86400000*7,stamp='2030-01-01T23:59:00Z';
const out=(name,price,point)=>({...{name,price},...(point===undefined?{}:{point})});
function game(i,books=['b1'],date='2030-01-02T14:00:00Z'){
 const home=`Fixture Home ${i}`,away=`Fixture Away ${i}`;
 return {id:`id${i}`,sport_key:'soccer_epl',home_team:home,away_team:away,commence_time:date,bookmakers:books.map(key=>({key,title:key,last_update:stamp,markets:[
  {key:'h2h',outcomes:[out(home,1.58),out('Draw',3.3),out(away,4.5)]},
  {key:'totals',outcomes:[out('Over',1.8,2.5),out('Under',2.2,2.5)]},
  {key:'alternate_totals',outcomes:[out('Over',1.2,.5),out('Under',5,.5),out('Over',1.5,1.5),out('Under',3,1.5),out('Over',1.89,2.5),out('Under',2.1,2.5),out('Over',1.5,3.5),out('Under',3,3.5)]},
  {key:'btts',outcomes:[out('Yes',1.75),out('No',2.2)]},
  {key:'double_chance',outcomes:[out(`${home} or Draw`,1.23),out(`${away} or Draw`,1.7),out(`${home} or ${away}`,1.5)]},
  {key:'draw_no_bet',outcomes:[out(home,1.5),out(away,2.5)]},
  {key:'penalty',outcomes:[out('Yes',2),out('No',2)]}
 ]}))};
}
const opts={now,end,selectedLeagues:['soccer_epl']};
function rng(){let seed=123456;return ()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);}
test('all supported lines and markets strictly normalized; unsupported penalty never imported',()=>{
 const {selections,availability}=normalizeOdds([game(1)],opts);
 assert.equal(selections.length,16);
 assert.equal(availability['1x2'],3);assert.equal(availability.over05,1);assert.equal(availability.under05,1);assert.equal(availability.over15,1);assert.equal(availability.under15,1);assert.equal(availability.over25,1);assert.equal(availability.under25,1);assert.equal(availability.btts_yes,1);assert.equal(availability.btts_no,1);assert.equal(availability.double_chance,3);assert.equal(availability.draw_no_bet,2);assert.equal(availability.penalty,0);
 assert(MARKETS.find(m=>m.id==='penalty').unsupported);
 assert(selections.every(s=>s.bookmakerKey==='b1'&&s.lastUpdate===new Date(stamp).toISOString()&&s.impliedProbability===100/s.odds));
 assert.equal(selections.find(s=>s.marketId==='over25').marketKey,'totals');
});
test('only selected markets, competitions and pre-match window, no fabricated inputs',()=>{
 const other=game(2);other.sport_key='soccer_france_ligue_one';
 const {selections}=normalizeOdds([game(1),other,game(3,['b1'],'2030-01-01T00:00:00Z'),game(4,['b1'],'2030-01-09T00:00:00Z'),{id:'bogus'}],{...opts,selectedMarkets:['over05','btts_no']});
 assert.deepEqual(selections.map(x=>[x.matchId,x.marketId]),[['id1','over05'],['id1','btts_no']]);
});
test('invalid/incomplete group and duplicate ambiguous prices rejected as unavailable',()=>{
 const g=game(1);const b=g.bookmakers[0];b.markets.find(m=>m.key==='h2h').outcomes[0].price=1;
 b.markets.find(m=>m.key==='btts').outcomes.push(out('Yes',1.8));
 b.markets.find(m=>m.key==='alternate_totals').outcomes=b.markets.find(m=>m.key==='alternate_totals').outcomes.filter(o=>!(o.name==='Under'&&o.point===.5));
 const {availability}=normalizeOdds([g],opts);assert.equal(availability['1x2'],0);assert.equal(availability.btts_yes,0);assert.equal(availability.btts_no,0);assert.equal(availability.over05,0);assert.equal(availability.under05,0);
});
test('newer duplicate event-level snapshot replaces older league market without duplication',()=>{
 const a=game(1),b=game(1);const newer=b.bookmakers[0].markets.find(m=>m.key==='h2h');newer.last_update='2030-01-02T00:00:00Z';newer.outcomes[0].price=1.6;
 const {selections}=normalizeOdds([a,b],{...opts,selectedMarkets:['1x2']});assert.equal(selections.length,3);assert.equal(selections.find(x=>x.selection==='1').odds,1.6);assert.equal(selections.find(x=>x.selection==='1').lastUpdate,new Date(now).toISOString());
});
test('unknown timestamp/no snapshot, invalid query or unsupported market do not yield values',()=>{
 const g=game(1);delete g.bookmakers[0].last_update;
 assert.equal(normalizeOdds([g],opts).selections.length,0);
 assert.throws(()=>normalizeOdds({bad:true},opts));assert.throws(()=>normalizeOdds([game(1)],{...opts,selectedMarkets:['bogus']}));assert.throws(()=>normalizeOdds([game(1)],{...opts,end:now}));
 assert.equal(normalizeOdds([game(1)],{...opts,selectedMarkets:['penalty']}).selections.length,0);
});
test('profiles exactly match historical 60/40/20 and 3/5/8; all generated calculations only distinct matches/same book',()=>{
 assert.deepEqual(Object.values(PROFILES).map(x=>[x.minImplied,x.maxPicks]),[[60,3],[40,5],[20,8]]);
 const {selections}=normalizeOdds(Array.from({length:10},(_,i)=>game(i,['bookA','bookB'])),{...opts,selectedMarkets:['1x2','over05','under15','btts_yes']});
 for(const profile of Object.keys(PROFILES)){
  const combos=generateCombinations(selections,{profile,stake:10,count:3,rng:rng()});assert.equal(combos.length,3);
  for(const c of combos){
   assert(c.picks.length>=2&&c.picks.length<=PROFILES[profile].maxPicks);assert.equal(c.picks.length,new Set(c.picks.map(x=>x.matchId)).size);assert(c.picks.every(p=>p.bookmakerKey===c.bookmakerKey&&Math.round(100/p.odds)>=PROFILES[profile].minImplied));
   const product=c.picks.reduce((v,p)=>v*p.odds,1);assert.equal(c.totalOdds,Number(product.toFixed(2)));assert.equal(c.potentialReturn,Number((10*product).toFixed(2)));assert.equal(c.totalImpliedProbability,Number((100/product).toFixed(4)));
  }
  assert.equal(new Set(combos.map(c=>JSON.stringify([c.bookmakerKey,c.picks.map(p=>[p.matchId,p.marketId,p.selection].join('|')).sort()]))).size,combos.length);
 }
});
test('insufficient shared bookmaker coverage produces no combos (never mixes books)',()=>{
 const {selections}=normalizeOdds([game(1,['bookA']),game(2,['bookB'])],opts);
 assert.deepEqual(generateCombinations(selections,{rng:rng()}),[]);
});
test('DNB conditional: no probability product, hypothetical payout only all favorable',()=>{
 const {selections}=normalizeOdds([game(1),game(2)],{...opts,selectedMarkets:['draw_no_bet']});const [c]=generateCombinations(selections,{profile:'safe',stake:10,rng:rng()});assert(c.conditional);assert.equal(c.totalImpliedProbability,null);assert(c.potentialReturn>0);
});
test('same-book duplicate match across source not treated as distinct; malformed params rejected',()=>{
 const {selections}=normalizeOdds([game(1),game(1)],opts);assert.deepEqual(generateCombinations(selections,{rng:rng()}),[]);
 assert.throws(()=>generateCombinations(selections,{stake:-1}));assert.throws(()=>generateCombinations(selections,{count:100}));assert.throws(()=>generateCombinations(selections,{profile:'bogus'}));
});
