const keys=['timers','valves','pumps','checklists'];
const text=(x,max=240)=>typeof x==='string'&&x.length>0&&x.length<=max;
const id=x=>Number.isSafeInteger(x)&&x>0;
const num=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const record=x=>x&&typeof x==='object'&&!Array.isArray(x)&&id(x.id);
const date=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
export function validBackup(d){
 if(!d||!Array.isArray(d.products)||!Array.isArray(d.operations)||d.products.length>1000||d.operations.length>1000)return false;
 const ids=new Set(),track=x=>{if(!record(x)||ids.has(x.id))return false;ids.add(x.id);return true};
 if(!d.products.every(p=>track(p)&&text(p.name)&&(p.code===undefined||typeof p.code==='string')))return false;
 return d.operations.every(op=>track(op)&&text(op.name)&&id(op.product_id)&&['running','completed','pending','stopped','paused','planned'].includes(op.status)&&date(op.created_at)&&keys.every(k=>Array.isArray(op[k])&&op[k].length<=1000&&op[k].every(x=>track(x)&&(k==='timers'?text(x.name)&&num(x.duration_seconds)&&num(x.elapsed_seconds??0):k==='checklists'?text(x.text):text(x.name)))));
}
export function parseBackup(text){if(typeof text!=='string'||text.length>2_000_000)throw Error('Copia demasiado grande.');let d;try{d=JSON.parse(text)}catch{throw Error('JSON no válido.')}if(!validBackup(d))throw Error('La copia no tiene la estructura de IndustrialPro. No se ha modificado nada.');return d;}

export function elapsedSeconds(timer,now=Date.now()){const start=Date.parse(timer.last_tick||timer.started_at||'');const delta=timer.is_running&&Number.isFinite(start)?Math.max(0,(now-start)/1000):0;return Math.min(Number(timer.duration_seconds)||0,Math.round((Number(timer.elapsed_seconds)||0)+delta));}
