const origins = new Set(['https://api.msbross.me','https://manuelalvarez.dev','https://manu-alvarez.github.io','https://msbross.me']);
const DAY = 86400;
const MAX = 128 * 1024;
const tables = ['templates','entries','products','batches','incidents','timesheet'];
const fields={
 templates:['id','phase','task_name'],
 entries:['id','date','phase','template_id','completed','notes','template_name'],
 products:['id','name','category','description','unit'],
 batches:['id','product_id','batch_code','expiry_date','quantity','notes','product_name','days_left'],
 incidents:['id','category','description','status','urgency','created_at','resolved_at'],
 timesheet:['id','date','shift_type','start_time','end_time','break_minutes','notes'],
};
function day(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;let d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s;}
function val(s,n=500){return typeof s==='string'&&s.length<=n;}
function key(x){return Number.isSafeInteger(x)&&x>0;}
export function normalize(data) {
 if(!data||typeof data!=='object'||Array.isArray(data)||!data.settings||Array.isArray(data.settings)||typeof data.settings!=='object')throw Error('Datos inválidos');
 if(Object.keys(data.settings).length>20||Object.entries(data.settings).some(([k,v])=>!val(k,80)||!(['string','boolean','number'].includes(typeof v)||v===null)||(typeof v==='string'&&!val(v,250))))throw Error('Preferencias inválidas');
 const out={settings:{...data.settings}};
 for(const table of tables){
  const rows=data[table];
  if(!Array.isArray(rows)||rows.length>300)throw Error('Demasiados registros');
  const ids=new Set();
  out[table]=rows.map(r=>{
   if(!r||!key(r.id)||ids.has(r.id))throw Error('Identificador no válido');
   ids.add(r.id);
   if(Object.keys(r).some(f=>!fields[table].includes(f)&&r[f]!=null&&!(Array.isArray(r[f])&&r[f].length===0)))throw Error('Datos adicionales no admitidos en la copia remota; se conservan localmente');
   let result={id:r.id};
   for(const f of fields[table].slice(1)){
    if(r[f]===undefined||r[f]===null)continue;
    if(typeof r[f]==='string'&&!val(r[f],f==='description'||f==='notes'?1500:250))throw Error('Texto demasiado largo');
    if(!['string','number','boolean'].includes(typeof r[f]))throw Error('Campo no válido');
    result[f]=r[f];
   }
   if(table==='templates'&&(!['apertura','cambio_turno','cierre'].includes(result.phase)||!result.task_name?.trim?.()))throw Error('Plantilla no válida');
   if(table==='entries'&&(!day(result.date)||typeof result.completed!=='boolean'||!key(result.template_id)))throw Error('Checklist no válido');
   if(table==='products'&&!result.name?.trim?.())throw Error('Producto no válido');
   if(table==='batches'&&(!key(result.product_id)||!key(result.quantity)||!day(result.expiry_date)))throw Error('Lote no válido');
   if(table==='incidents'&&(!result.description?.trim?.()||!['abierta','en_curso','resuelta','cerrada'].includes(result.status??'abierta')))throw Error('Incidencia no válida');
   if(table==='timesheet'){
    if(!day(result.date)||!['mañana','tarde','noche','descanso','vacaciones','baja','formacion','especial'].includes(result.shift_type))throw Error('Turno no válido');
    if(!['descanso','vacaciones','baja'].includes(result.shift_type)){
     const mins=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):null;
     const a=mins(result.start_time),b=mins(result.end_time),pause=result.break_minutes??0;
     if(a===null||b===null||a===b||!Number.isInteger(pause)||pause<0||pause>=(b-a+1440)%1440)throw Error('Horario no válido');
    }
   }
   return result;
  });
 }
 for(const r of out.batches)if(!out.products.some(p=>p.id===r.product_id))throw Error('Lote sin producto');
 // Entries associated with deleted templates may be historical, but duplicates never allowed.
 if(new Set(out.entries.map(r=>[r.template_id,r.date,r.phase].join('|'))).size!==out.entries.length)throw Error('Checklist duplicado');
 if(new TextEncoder().encode(JSON.stringify(out)).length>MAX)throw Error('Datos demasiado grandes');
 return out;
}
async function hash(t){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(n=>n.toString(16).padStart(2,'0')).join('')}
function headers(origin){return {'content-type':'application/json; charset=utf-8','cache-control':'no-store','vary':'Origin','access-control-allow-origin':origin,'access-control-allow-methods':'GET,PUT,DELETE,OPTIONS','access-control-allow-headers':'Content-Type,Authorization','x-content-type-options':'nosniff'}}
const respond=(origin,status,data)=>new Response(JSON.stringify(data),{status,headers:headers(origin)});
export default {
 async fetch(req,env){
  const origin=req.headers.get('Origin');
  if(!origins.has(origin))return new Response('Origen no permitido',{status:403});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:headers(origin)});
  const url=new URL(req.url);
  if(url.pathname==='/v1/status'&&req.method==='GET')return respond(origin,200,{enabled:!!env.DEMO_DB,mode:'demo-only',retentionDays:30,maxBytes:MAX});
  if(url.pathname!=='/v1/state'||!env.DEMO_DB)return respond(origin,404,{error:'No disponible'});
  const token=(req.headers.get('Authorization')??'').match(/^Bearer ([0-9a-f]{64})$/)?.[1];
  if(!token)return respond(origin,401,{error:'Sesión no válida'});
  const id=await hash(token), now=Math.floor(Date.now()/1000), expiry=now+30*DAY;
  try{
   if(req.method==='GET'){
    const row=await env.DEMO_DB.prepare('SELECT revision,payload FROM demo_sessions WHERE token_hash=? AND expires>?').bind(id,now).first();
    return respond(origin,200,row?{revision:row.revision,data:JSON.parse(row.payload)}:{revision:0,data:null});
   }
   if(req.method==='DELETE'){
    await env.DEMO_DB.prepare('DELETE FROM demo_sessions WHERE token_hash=?').bind(id).run();
    return respond(origin,200,{ok:true});
   }
   if(req.method!=='PUT')return respond(origin,405,{error:'Método no permitido'});
   const length=Number(req.headers.get('Content-Length')??0);
   if(length>MAX+1024)return respond(origin,413,{error:'Datos demasiado grandes'});
   const bytes=await req.arrayBuffer();
   if(bytes.byteLength>MAX+1024)return respond(origin,413,{error:'Datos demasiado grandes'});
   let body,data;
   try{body=JSON.parse(new TextDecoder().decode(bytes));if(body.consent!==true||!Number.isSafeInteger(body.revision)||body.revision<0)throw Error('Consentimiento/revisión inválidos');data=normalize(body.data)}catch(e){return respond(origin,400,{error:e.message})}
   let result;
   if(body.revision===0){
    // Expired sessions can be reclaimed; max active sessions bounds storage.
    await env.DEMO_DB.prepare('DELETE FROM demo_sessions WHERE token_hash=? AND expires<=?').bind(id,now).run();
    result=await env.DEMO_DB.prepare('INSERT OR IGNORE INTO demo_sessions(token_hash,revision,payload,expires) SELECT ?,1,?,? WHERE (SELECT COUNT(*) FROM demo_sessions WHERE expires>?)<500').bind(id,JSON.stringify(data),expiry,now).run();
   }else{
    result=await env.DEMO_DB.prepare('UPDATE demo_sessions SET revision=revision+1,payload=?,expires=? WHERE token_hash=? AND revision=? AND expires>?').bind(JSON.stringify(data),expiry,id,body.revision,now).run();
   }
   return result.meta.changes===1?respond(origin,200,{revision:body.revision+1}):respond(origin,409,{error:'Conflicto de versión o capacidad. Se conserva la copia local.'});
  }catch{return respond(origin,503,{error:'Servicio de práctica no disponible'})}
 },
 async scheduled(_event,env){await env.DEMO_DB.prepare('DELETE FROM demo_sessions WHERE expires<=?').bind(Math.floor(Date.now()/1000)).run()}
}
