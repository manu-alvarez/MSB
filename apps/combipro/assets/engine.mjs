// Pure quote normalization and hypothetical calculation; no network, credentials or wagers.
export const MARKETS = Object.freeze([
 {id:'1x2',label:'1X2 · Resultado',keys:['h2h']},
 ...[0.5,1.5,2.5].flatMap(point => ['over','under'].map(side=>({id:side+String(point).replace('.',''),label:`${side==='over'?'Más':'Menos'} de ${String(point).replace('.',',')} goles`,keys:point===2.5?['totals','alternate_totals']:['alternate_totals','totals']}))),
 {id:'btts_yes',label:'Ambos marcan · Sí',keys:['btts']},
 {id:'btts_no',label:'Ambos marcan · No',keys:['btts']},
 {id:'double_chance',label:'Doble oportunidad',keys:['double_chance']},
 {id:'draw_no_bet',label:'Sin empate',keys:['draw_no_bet'],reason:'El empate puede anular la selección; el retorno mostrado supone todas favorables.'},
 {id:'penalty',label:'Penalti en el partido',keys:[],unsupported:true,reason:'The Odds API no documenta este mercado; no se ofrecen cuotas inventadas.'}
].map(m=>Object.freeze({...m,keys:Object.freeze(m.keys),unsupported:m.unsupported??false,reason:m.reason??''})));
export const PROFILES=Object.freeze({
 safe:Object.freeze({label:'Umbral implícito ≥60%',minImplied:60,maxPicks:3,description:'Filtro de cuota implícita redondeada ≥60%; no garantiza acierto.'}),
 balanced:Object.freeze({label:'Intermedia',minImplied:40,maxPicks:5,description:'Filtro de cuota implícita redondeada ≥40%; no estima valor esperado.'}),
 turbo:Object.freeze({label:'Pelotazo',minImplied:20,maxPicks:8,description:'Filtro de cuota implícita redondeada ≥20%; no garantiza acierto ni retorno.'})
});
const allowedMarketIds=new Set(MARKETS.map(x=>x.id));
const price=x=>typeof x==='number'&&Number.isFinite(x)&&x>1&&x<=100000;
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=512;
const dateValue=x=>typeof x==='number'? x : typeof x==='string'||x instanceof Date? new Date(x).getTime():NaN;
const exact=(outcomes,name,point)=>{
 const matching=outcomes.filter(x=>x?.name===name&&(point===undefined?x.point===undefined||x.point===null:x.point===point)&&price(x.price));
 return matching.length===1?matching[0]:null;
};
function specs(def,home,away){
 if(def.id==='1x2')return [{name:home,label:'1'},{name:'Draw',label:'X'},{name:away,label:'2'}];
 if(def.id==='double_chance')return [{name:`${home} or Draw`,label:'1X'},{name:`${away} or Draw`,label:'X2'},{name:`${home} or ${away}`,label:'12'}];
 if(def.id==='draw_no_bet')return [{name:home,label:'1 · Sin empate'},{name:away,label:'2 · Sin empate'}];
 if(def.id.startsWith('btts_'))return [{name:'Yes',label:'Sí'},{name:'No',label:'No'}];
 const suffix=def.id.slice(-2),point=Number(suffix[0])+Number(suffix[1])/10;
 return [{name:'Over',label:`Más de ${String(point).replace('.',',')} goles`,point},{name:'Under',label:`Menos de ${String(point).replace('.',',')} goles`,point}];
}
function requested(spec,def){
 if(def.id.startsWith('over'))return spec.name==='Over';
 if(def.id.startsWith('under'))return spec.name==='Under';
 if(def.id==='btts_yes')return spec.name==='Yes';
 if(def.id==='btts_no')return spec.name==='No';
 return true;
}
/** `rows`: array of raw league odds or event odds objects from the provider. */
export function normalizeOdds(rows,{selectedMarkets=MARKETS.filter(m=>!m.unsupported).map(m=>m.id), selectedLeagues, now=Date.now(), end=Infinity}={}){
 if(!Array.isArray(rows)||!Array.isArray(selectedMarkets)||selectedMarkets.some(id=>!allowedMarketIds.has(id))||(selectedLeagues!==undefined&&!Array.isArray(selectedLeagues)))throw Error('Datos o mercados no válidos.');
 const lower=dateValue(now),upper=end===Infinity?Infinity:dateValue(end);
 if(!Number.isFinite(lower)||!(upper>lower))throw Error('Ventana de consulta no válida.');
 const markets=MARKETS.filter(m=>selectedMarkets.includes(m.id)&&!m.unsupported),seen=new Map();
 const availability=Object.fromEntries(MARKETS.map(m=>[m.id,0]));
 for(const row of rows){
  if(!text(row?.id)||!text(row.sport_key)||!text(row.home_team)||!text(row.away_team)||row.home_team===row.away_team)continue;
  if(selectedLeagues&&!selectedLeagues.includes(row.sport_key))continue;
  const start=dateValue(row.commence_time);
  if(!Number.isFinite(start)||start<lower||start>=upper)continue;
  if(!Array.isArray(row.bookmakers))continue;
  for(const book of row.bookmakers){
   if(!text(book?.key)||!text(book.title)||!Array.isArray(book.markets))continue;
   for(const def of markets){
    const group=specs(def,row.home_team,row.away_team);
    // Use the newest complete snapshot for this book/market/line, regardless of API endpoint.
    let candidate=null;
    for(const market of book.markets){
     if(!def.keys.includes(market?.key)||!Array.isArray(market.outcomes))continue;
     const stamp=dateValue(market.last_update??book.last_update);
     if(!Number.isFinite(stamp)||stamp>lower+300000)continue;
     const entries=group.map(spec=>({spec,quote:exact(market.outcomes,spec.name,spec.point)}));
     if(entries.some(e=>!e.quote))continue;
     if(!candidate||stamp>candidate.stamp){candidate={entries,stamp,marketKey:market.key};}
    }
    if(!candidate)continue;
    for(const {spec,quote} of candidate.entries){
     if(!requested(spec,def))continue;
     const key=JSON.stringify([row.id,row.sport_key,book.key,def.id,spec.label]);
     const prior=seen.get(key);
     if(prior&&dateValue(prior.lastUpdate)>=candidate.stamp)continue;
     seen.set(key,{matchId:row.id,league:row.sport_key,homeTeam:row.home_team,awayTeam:row.away_team,commenceTime:new Date(start).toISOString(),bookmakerKey:book.key,bookmakerTitle:book.title,lastUpdate:new Date(candidate.stamp).toISOString(),marketId:def.id,marketKey:candidate.marketKey,selection:spec.label,odds:quote.price,impliedProbability:100/quote.price,conditional:def.id==='draw_no_bet'});
    }
   }
  }
 }
 const selections=Array.from(seen.values());
 for(const s of selections)availability[s.marketId]++;
 return {selections,availability};
}
const round=(x,decimals)=>Number(x.toFixed(decimals));
function shuffle(items,rng){const copy=[...items];for(let i=copy.length-1;i>0;i--){const u=rng();if(!(u>=0&&u<1))throw Error('Fuente aleatoria fuera del intervalo.');const j=Math.floor(u*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
/** Random hypothetical combinations, no ranking, no recommendation and no optimisation. */
export function generateCombinations(selections,{profile='balanced',stake=0,count=3,rng=Math.random}={}){
 if(!Array.isArray(selections)||!Object.hasOwn(PROFILES,profile)||!Number.isFinite(stake)||stake<0||stake>1e6||!Number.isInteger(count)||count<1||count>10||typeof rng!=='function')throw Error('Parámetros de cálculo no válidos.');
 const cfg=PROFILES[profile];
 const books=new Map();
 for(const s of selections){
  if(!text(s?.matchId)||!text(s.bookmakerKey)||!text(s.bookmakerTitle)||!price(s.odds)||s.odds<=1.05||!allowedMarketIds.has(s.marketId)||s.marketId==='penalty'||Math.round(100/s.odds)<cfg.minImplied)continue;
  if(!books.has(s.bookmakerKey))books.set(s.bookmakerKey,new Map());
  const games=books.get(s.bookmakerKey);
  if(!games.has(s.matchId))games.set(s.matchId,[]);
  const candidates=games.get(s.matchId);
  if(!candidates.some(c=>c.marketId===s.marketId&&c.selection===s.selection))candidates.push(s);
 }
 const viable=[...books].filter(([,games])=>games.size>=2);
 if(!viable.length)return [];
 const result=[],used=new Set();
 for(let attempt=0;attempt<count*8&&result.length<count;attempt++){
  const [bookmakerKey,games]=shuffle(viable,rng)[0];
  const cap=Math.min(cfg.maxPicks,games.size),u=rng();
  if(!(u>=0&&u<1))throw Error('Fuente aleatoria fuera del intervalo.');
  const length=2+Math.floor(u*(cap-1));
  const picks=shuffle([...games.values()],rng).slice(0,length).map(opts=>shuffle(opts,rng)[0]);
  const fingerprint=JSON.stringify([bookmakerKey,picks.map(p=>JSON.stringify([p.matchId,p.marketId,p.selection])).sort()]);
  if(used.has(fingerprint))continue;
  used.add(fingerprint);
  const product=picks.reduce((v,p)=>v*p.odds,1),hasConditional=picks.some(p=>p.conditional||p.marketId==='draw_no_bet');
  const implied=100/product;
  if(!Number.isFinite(product)||!Number.isFinite(product*stake))continue;
  result.push({picks,bookmakerKey,bookmakerTitle:picks[0].bookmakerTitle,totalOdds:round(product,2),totalImpliedProbability:hasConditional?null:round(implied,4),potentialReturn:round(product*stake,2),stake,profile,conditional:hasConditional});
 }
 return result;
}
