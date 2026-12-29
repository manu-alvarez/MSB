// A deliberately small evidence-backed register; never infer missing notes from ingredients.
const references=Object.freeze({
 '3145891165203':{match:/coco mademoiselle/i,brand:/chanel/i,title:'COCO MADEMOISELLE Eau de Parfum · 100 ml',family:'Ámbar amaderado',notes:['Naranja','Jazmín y rosa','Pachulí y vetiver'],source:'CHANEL · ficha oficial ref. 116520',url:'https://www.chanel.com/es/perfumes/p/116520/coco-mademoiselle-eau-de-parfum-vaporizador/'},
 '3605533286555':{match:/la vie (est|e) belle/i,brand:/lanc[oôó]me/i,title:'La Vie Est Belle Eau de Parfum',family:'Floral gourmand',notes:['Iris pallida','Pachulí','Acorde de vainilla'],source:'Lancôme · ficha oficial EAN 3605533286555',url:'https://www.lancome.es/lac-master-catalog/la-vie-est-belle-eau-de-parfum/3605533286555.html'},
 '3614273749381':{match:/la vie (est|e) belle/i,brand:/lanc[oôó]me/i,title:'La Vie Est Belle Eau de Parfum',family:'Floral gourmand',notes:['Iris pallida','Pachulí','Acorde de vainilla'],source:'Lancôme · ficha oficial EAN 3614273749381',url:'https://www.lancome.es/novedades-y-best-sellers/recargables/la-vie-est-belle-eau-de-parfum/3614273749381.html'}
});
export function documentedProfile(p){const r=references[String(p?.code)];if(!r||!r.match.test(p?.name||'')||!r.brand.test(p?.brand||''))return null;const {match,brand,...result}=r;return {...result,notes:[...result.notes]};}
