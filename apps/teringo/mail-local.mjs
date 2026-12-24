export const MAX_BYTES=256*1024,MAX_BODY=100000,MAX_SUBJECT=500,MAX_SENDER=500;
export const STORE_KEY='teringo-mailops-local-v1';
const clean=s=>String(s??'').replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g,'');
const one=s=>clean(s).replace(/[\n\t]+/g,' ').trim();
const bytes=s=>new TextEncoder().encode(s);
function decoded(b,charset='utf-8'){
  const c=String(charset).toLowerCase().trim().replace(/["']/g,'');
  if(!['utf-8','utf8','us-ascii','ascii','iso-8859-1','latin1','windows-1252'].includes(c))throw Error('Codificación no admitida. Exporta el mensaje en UTF-8.');
  return new TextDecoder(c==='utf8'?'utf-8':c).decode(b);
}
function base64(s){try{return Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0));}catch{throw Error('Base64 no válido.');}}
function qp(s){let out=[];for(let i=0;i<s.length;i++){if(s[i]==='='&&s[i+1]==='\n'){i++;continue;}if(s[i]==='='&&/^[0-9a-f]{2}$/i.test(s.slice(i+1,i+3))){out.push(parseInt(s.slice(i+1,i+3),16));i+=2;}else{const code=s.charCodeAt(i);if(code>255)throw Error('Codificación no válida.');out.push(code);}}return Uint8Array.from(out);}
function headerWord(s){return one(s.replace(/(\?=)\s+(?==\?)/g,'$1').replace(/=\?([^?]+)\?([bq])\?([^?]*)\?=/gi,(_m,c,enc,p)=>decoded(enc.toLowerCase()==='b'?base64(p):qp(p.replace(/_/g,' ')),c)));}
function splitMessage(raw){
  const n=raw.indexOf('\n\n');if(n<0||n>65536)throw Error('Cabeceras EML no válidas.');
  const hdr=raw.slice(0,n).replace(/\n[ \t]+/g,' '),headers=Object.create(null);
  for(const l of hdr.split('\n')){const m=l.match(/^([\w-]+):\s*(.*)$/);if(!m)throw Error('Cabeceras EML no válidas.');const k=m[1].toLowerCase();if(!Object.hasOwn(headers,k))headers[k]=m[2];}
  return {headers,body:raw.slice(n+2)};
}
function parameter(s,key){const m=s.match(new RegExp('(?:^|;)\\s*'+key+'\\s*=\\s*(?:"([^"]*)"|([^;\\s]+))','i'));return m?(m[1]??m[2]):null;}
function findPlain(raw,depth=0,budget={parts:0}){
  if(depth>6||++budget.parts>32)throw Error('Mensaje demasiado complejo.');
  const {headers:h,body}=splitMessage(raw),full=h['content-type']||'text/plain',type=full.split(';')[0].trim().toLowerCase(),disp=(h['content-disposition']||'').toLowerCase();
  if(disp.includes('attachment')||parameter(disp,'filename')!==null||parameter(full,'name')!==null||parameter(disp,'filename\\*')!==null||parameter(full,'name\\*')!==null)return null;
  if(type.startsWith('multipart/')){
    const boundary=parameter(full,'boundary');if(!boundary||boundary.length>70)throw Error('Separador MIME inválido.');
    let part=null;
    for(const line of body.split('\n')){const t=line.trimEnd();if(t==='--'+boundary||t==='--'+boundary+'--'){
      if(part!==null){const plain=findPlain(part.join('\n'),depth+1,budget);if(plain!==null)return plain;}
      part=t.endsWith('--')&&t==='--'+boundary+'--'?null:[];if(t==='--'+boundary+'--')break;
    }else if(part!==null)part.push(line);}
    return null;
  }
  if(type!=='text/plain')return null;
  const charset=parameter(full,'charset')||'utf-8',encoding=(h['content-transfer-encoding']||'8bit').trim().toLowerCase();
  if(encoding==='base64')return clean(decoded(base64(body),charset));
  if(encoding==='quoted-printable')return clean(decoded(qp(body),charset));
  if(['7bit','8bit','binary'].includes(encoding))return clean(decoded(Uint8Array.from(body,c=>c.charCodeAt(0)),charset));
  throw Error('Transferencia MIME no admitida.');
}
export function parseMail(buffer,filename){
 const b=buffer instanceof Uint8Array?buffer:new Uint8Array(buffer);
 if(!b.length||b.length>MAX_BYTES)throw Error('Archivo vacío o superior a 256 KiB.');
 if(/\.txt$/i.test(filename)){
   const body=clean(new TextDecoder('utf-8',{fatal:true}).decode(b)).replace(/^\uFEFF/,'');
   if(!body.trim()||body.length>MAX_BODY)throw Error('Texto vacío o demasiado largo.');
   return {sender:'',subject:'',body};
 }
 if(!/\.eml$/i.test(filename))throw Error('Selecciona un archivo .eml o .txt.');
 // Latin-1 byte identity: avoid TextDecoder windows-1252 reinterpretation before MIME decode.
 const raw=Array.from(b,c=>String.fromCharCode(c)).join('').replace(/\r\n?/g,'\n');
 const {headers}=splitMessage(raw);
 const p=findPlain(raw);
 if(p===null||!p.trim())throw Error('No contiene una parte de texto plano. El HTML y adjuntos no se abren.');
 const decodeHeader=s=>headerWord(decoded(Uint8Array.from(s||'',c=>c.charCodeAt(0)),'utf-8'));
 const sender=decodeHeader(headers.from),subject=decodeHeader(headers.subject);
 if(sender.length>MAX_SENDER||subject.length>MAX_SUBJECT||p.length>MAX_BODY)throw Error('Mensaje supera el límite de campos.');
 return {sender,subject,body:p};
}
export function validateInput(sender,subject,body){
 return sender.length<=MAX_SENDER&&subject.length<=MAX_SUBJECT&&body.length<=MAX_BODY&&bytes(body).length<=MAX_BYTES&&Boolean(subject.trim()||body.trim());
}
const fields=['timestamp','sender','subject','classification','priority','next_action'];
export function safeRows(input){if(!Array.isArray(input))return [];return input.slice(0,100).filter(x=>x&&typeof x==='object'&&fields.every(k=>typeof x[k]==='string'&&x[k].length<=700)&&typeof x.approved==='boolean'&&typeof x.id==='string'&&/^[a-z0-9-]{1,100}$/i.test(x.id)).map(x=>Object.fromEntries([...fields,'approved','id'].map(k=>[k,x[k]])));}
export function readHistory(storage){try{const raw=storage.getItem(STORE_KEY);if(raw===null)return{enabled:false,rows:[]};if(raw.length>1024*1024)throw Error();const v=JSON.parse(raw);return{enabled:v.enabled===true,rows:v.enabled===true?safeRows(v.rows):[]};}catch{return{enabled:false,rows:[],error:true};}}
export function saveHistory(storage,enabled,rows){if(!enabled){storage.removeItem(STORE_KEY);return;}storage.setItem(STORE_KEY,JSON.stringify({enabled:true,rows:safeRows(rows)}));}
export function quoteCSV(value){const raw=String(value??'');const safe=/^[\s\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]*[=+@\-＝＋＠－]|^[\t\r\n]/u.test(raw)?"'"+raw:raw;return '"'+safe.replace(/"/g,'""')+'"';}
export function exportCSV(rows){const out=[['Fecha','Remitente','Asunto','Categoría','Prioridad','Próxima acción','Estado']];for(const row of rows)out.push([row.timestamp,row.sender,row.subject,row.classification,row.priority,row.next_action,row.approved?'Aprobado':'Revisar']);return '\uFEFF'+out.map(r=>r.map(quoteCSV).join(';')).join('\r\n');}
