const root='https://api.the-odds-api.com/v4/sports';
export function normalizeOdds(fixtures,league){
 if(!Array.isArray(fixtures))throw Error('El proveedor no devolvió una lista de partidos.');
 const price=x=>Number.isFinite(x)&&x>1?x:null;
 return fixtures.flatMap(row=>{
  if(typeof row?.id!=='string'||typeof row.home_team!=='string'||typeof row.away_team!=='string'||!Number.isFinite(Date.parse(row.commence_time)))return [];
  const books=Array.isArray(row.bookmakers)?row.bookmakers:[];
  for(const book of books){
   const markets=Array.isArray(book?.markets)?book.markets:[];
   const outcome=(market,name,point)=>price(markets.find(m=>m?.key===market)?.outcomes?.find(x=>x?.name===name&&(point===undefined||x.point===point))?.price);
   const home=outcome('h2h',row.home_team),draw=outcome('h2h','Draw'),away=outcome('h2h',row.away_team);
   if(home===null||draw===null||away===null)continue;
   return [{id:row.id,homeTeam:row.home_team,awayTeam:row.away_team,league,commenceTime:row.commence_time,bookmaker:book.title||'',odds:{home,draw,away,over25:outcome('totals','Over',2.5),under25:outcome('totals','Under',2.5),dc1x:null,dcx2:null,dc12:null,dnbHome:null,dnbAway:null}}];
  }
  return [];
 });
}
export async function fetchOdds(league,key,fetcher=globalThis.fetch){
 if(!/^soccer_[a-z0-9_]+$/.test(league)||typeof key!=='string'||!key.trim())throw Error('Selecciona una competición e introduce una clave propia de The Odds API.');
 const url=root+'/'+league+'/odds/?regions=eu&markets=h2h,totals&oddsFormat=decimal';
 let response;try{response=await fetcher(url,{headers:{'x-api-key':key.trim()},credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(14000)});}catch{throw Error('No se pudo conectar con The Odds API. Comprueba la red e inténtalo otra vez.');}
 if(response.status===401||response.status===403)throw Error('The Odds API no aceptó la clave.');
 if(response.status===429)throw Error('Cuota o límite temporal de The Odds API alcanzado.');
 if(!response.ok)throw Error('The Odds API devolvió HTTP '+response.status+'.');
 const rows=await response.json().catch(()=>{throw Error('The Odds API no devolvió datos JSON.');});
 return normalizeOdds(rows,league);
}
