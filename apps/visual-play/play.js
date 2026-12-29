'use strict';
const shapes=[['●','círculo'],['■','cuadrado'],['▲','triángulo'],['◆','rombo'],['★','estrella']];
const byId=id=>document.getElementById(id);
let mode='match',answer=0,step=0,active=false;
function shuffle(list){return [...list].sort(()=>Math.random()-.5)}
function shapeLabel(el,shape){el.textContent=shape[0];el.setAttribute('aria-label',shape[1]);}
function newRound(){
  active=true;byId('message').textContent='';byId('next').disabled=true;const c=byId('choices');c.replaceChildren();const target=byId('target');target.replaceChildren();
  if(mode==='follow'){
    byId('prompt').textContent='Sigue la estrella';byId('guide').textContent='Toca la estrella cada vez que aparezca. No hay tiempo límite.';
    answer=step%3;for(let i=0;i<3;i++){const b=document.createElement('button');const hit=i===answer;b.textContent=hit?'★':'·';b.setAttribute('aria-label',hit?'Estrella':'Posición vacía');b.onclick=()=>choose(i);c.append(b)}return;
  }
  const picked=shapes[step%shapes.length],others=shuffle(shapes.filter(x=>x!==picked)).slice(0,2);
  let options;
  if(mode==='match'){byId('prompt').textContent='Busca la forma igual';byId('guide').textContent='Toca la figura que coincide con el ejemplo.';const span=document.createElement('span');span.className='shape';shapeLabel(span,picked);target.append(span);options=shuffle([picked,...others]);answer=options.indexOf(picked);}
  else {byId('prompt').textContent='Encuentra el diferente';byId('guide').textContent='Dos figuras son iguales; toca la distinta.';options=shuffle([picked,picked,others[0]]);answer=options.indexOf(others[0]);}
  options.forEach((shape,i)=>{const b=document.createElement('button');shapeLabel(b,shape);b.onclick=()=>choose(i);c.append(b)});
}
function choose(i){if(!active)return;if(i!==answer){byId('message').textContent='Prueba otra vez, sin prisa.';return;}active=false;byId('message').textContent='¡Muy bien!';byId('next').disabled=false;Array.from(byId('choices').children).forEach(b=>b.disabled=true);}
for(const id of ['match','find','follow'])byId(id).onclick=()=>{mode=id;step=0;for(const x of ['match','find','follow'])byId(x).setAttribute('aria-pressed',String(x===id));newRound()};
byId('next').onclick=()=>{step++;newRound()};newRound();
