import {listFreeModels,requestPlan,requestPersonalPlan,makeCorpus,searchCorpus,evaluateText} from './dive-byok-core.mjs';
import {readSession,SESSION_KEY} from '../personal-ai/client.mjs';
const $=id=>document.getElementById(id);
let documents=[],version=0,controller=null,modelsController=null,proposal=null;
const clearProposal=()=>{proposal=null;$('apply').disabled=true;$('discard').disabled=true;};
function stop(){controller?.abort();controller=null;$('abort').disabled=true;$('ask').disabled=false;clearProposal();}
function erase(){stop();$('key').value='';$('send-consent').checked=false;$('answer').textContent='Clave y propuesta borradas.';}
$('key-clear').onclick=()=>{erase();$('ask-status').textContent='Clave eliminada. Petición cancelada.';};
$('abort').onclick=()=>{stop();$('ask-status').textContent='Petición cancelada.';};
function invalidate(){$('send-consent').checked=false;if(controller){stop();$('ask-status').textContent='Consulta cancelada por edición.';}else clearProposal();}
$('question').oninput=invalidate;$('model').onchange=invalidate;$('key').oninput=invalidate;
const ownConsent='Autorizo enviar esta consulta de texto a mi DeepSeek 1214 a través de mi sesión personal dl.new. No incluye archivos ni resultados del laboratorio salvo que yo los copie.';
const byokConsent=$('send-consent-text').textContent;
function syncPersonal(){const available=Boolean(readSession());$('personal-option').hidden=!available;if(!available)$('personal-mode').checked=false;const privateMode=available&&$('personal-mode').checked;$('byok-fields').hidden=privateMode;$('send-consent-text').textContent=privateMode?ownConsent:byokConsent;invalidate();}
$('personal-mode').onchange=syncPersonal;window.addEventListener('storage',e=>{if(e.key===SESSION_KEY)syncPersonal();});syncPersonal();
window.addEventListener('pagehide',()=>{erase();modelsController?.abort();});
$('models').onclick=async()=>{
 if(modelsController)return;invalidate();const c=new AbortController();modelsController=c;
 $('models').disabled=true;$('model').disabled=true;$('provider-status').textContent='Consultando…';
 const timer=setTimeout(()=>c.abort(),15000);
 try{const rows=await listFreeModels(fetch,c.signal);$('model').replaceChildren(...rows.map(m=>new Option(m.name+' · '+m.id,m.id)));$('model').disabled=false;$('provider-status').textContent=rows.length+' modelos concretos con precio publicado cero. Se comprobarán de nuevo al enviar.';}
 catch(e){$('provider-status').textContent=e.name==='AbortError'?'Consulta cancelada.':e.message;}
 finally{clearTimeout(timer);modelsController=null;$('models').disabled=false;}
};
$('ask').onclick=async()=>{
 if(controller)return;clearProposal();$('answer').textContent='Aún no hay respuesta.';
 if(!$('send-consent').checked){$('ask-status').textContent='Confirma primero el envío de esta consulta.';return;}
 const personal=$('personal-mode').checked,token=personal?readSession():'';
 if(personal&&!token){$('ask-status').textContent='Activa primero tu sesión personal.';return;}
 if(!personal&&($('model').disabled||!$('key').value.trim())){$('ask-status').textContent='Introduce clave y selecciona un modelo gratuito.';return;}
 $('send-consent').checked=false;const c=new AbortController();controller=c;
 $('ask').disabled=true;$('abort').disabled=false;$('ask-status').textContent='Comprobando catálogo y solicitando propuesta…';
 const timer=setTimeout(()=>c.abort(),40000);
 try{const result=personal?await requestPersonalPlan({token,question:$('question').value,signal:c.signal}):await requestPlan({key:$('key').value,model:$('model').value,question:$('question').value,signal:c.signal});if(controller!==c)return;
 proposal=result.action;$('answer').textContent=result.explanation;$('ask-status').textContent=(personal?'DeepSeek 1214 · cuota personal. ':'Coste confirmado por OpenRouter: 0. ')+(proposal?'Propuesta recibida: '+proposal.label+'. No se ejecutó ninguna acción.':'Respuesta recibida sin acción.');
 $('apply').disabled=!proposal;$('discard').disabled=!proposal;}
 catch(e){if(controller===c)$('ask-status').textContent=e.name==='AbortError'?'Tiempo agotado o petición cancelada.':e.message;}
 finally{clearTimeout(timer);if(controller===c){controller=null;$('ask').disabled=false;$('abort').disabled=true;}}
};
$('apply').onclick=()=>{const p=proposal;if(p){clearProposal();location.assign(p.href);}};
$('discard').onclick=()=>{clearProposal();$('ask-status').textContent='Acción descartada.';};
function changed(){version++;$('corpus-count').textContent=documents.length+' documentos · versión '+version;$('hits').textContent='Sin resultados actuales.';$('lab-status').textContent='Corpus actualizado. Solo en memoria de esta pestaña.';}
$('add').onclick=()=>{try{const name=$('source').value.trim(),text=$('document').value.trim();if(!name||!text)throw Error('Introduce nombre y texto.');const next=[...documents,{name,text}];makeCorpus(next);documents=next;$('source').value='';$('document').value='';changed();}catch(e){$('lab-status').textContent=e.message;}};
$('clear').onclick=()=>{documents=[];changed();};
$('retrieve').onclick=()=>{const rows=searchCorpus(makeCorpus(documents),$('query').value);$('hits').textContent=rows.length?rows.map(r=>'['+r.id+'] '+r.source+' · '+r.score+' coincidencias\n'+r.text).join('\n\n'):'Sin coincidencias.';};
$('evaluate').onclick=()=>{try{const r=evaluateText($('eval-candidate').value,$('eval-expected').value);$('evaluation').textContent=r.found+'/'+r.total+' términos presentes. Faltan: '+(r.missing.join(', ')||'ninguno')+'. Solo evaluación léxica.';}catch(e){$('evaluation').textContent=e.message;}};
$('save').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({schema:'uiep-local-corpus-v1',version,documents},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='uiep-corpus-v'+version+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('restore').onchange=async()=>{try{const file=$('restore').files[0];if(!file||file.size>2e6)throw Error('Archivo ausente o mayor de 2 MB.');const saved=JSON.parse(await file.text());if(saved.schema!=='uiep-local-corpus-v1'||!Number.isSafeInteger(saved.version)||saved.version<0||saved.version>=1e9)throw Error('Formato incompatible.');const next=saved.documents.map(d=>({name:d.name,text:d.text}));makeCorpus(next);documents=next;version=Math.max(version,saved.version);changed();}catch(e){$('lab-status').textContent='Importación rechazada: '+e.message;}finally{$('restore').value='';}};
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
let speech=null,speechGeneration=0,speechTimer=null;
function stopMic(){++speechGeneration;clearTimeout(speechTimer);const old=speech;speech=null;try{old?.abort();}catch{}$('mic').disabled=!Speech;$('mic-stop').disabled=true;}
$('mic').disabled=!Speech;
if(!Speech)$('speech-status').textContent='Reconocimiento web no disponible. Usa el dictado del teclado.';
$('mic').onclick=async()=>{
 if(!Speech)return;stopMic();const current=++speechGeneration;
 $('mic').disabled=true;$('mic-stop').disabled=false;
 speechTimer=setTimeout(()=>{if(speechGeneration===current){stopMic();$('speech-status').textContent='Escucha agotada.';}},12000);
 try{const r=new Speech();r.lang='es-ES';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;let local=false;
 if('processLocally' in r&&typeof Speech.available==='function'){try{local=(await Speech.available({langs:['es-ES'],processLocally:true}))==='available';}catch{}}
 if(current!==speechGeneration)return;
 if(!local&&!$('speech-consent').checked){stopMic();$('speech-status').textContent='No hay voz local en español. Autoriza el servicio del navegador o usa el teclado.';return;}
 if(local)r.processLocally=true;speech=r;
 r.onstart=()=>{if(current===speechGeneration)$('speech-status').textContent='Escuchando…';};
 r.onresult=e=>{if(current!==speechGeneration)return;const t=String(e.results?.[0]?.[0]?.transcript??'').trim();stopMic();if(t){$('question').value=t.slice(0,6000);invalidate();$('send-consent').checked=false;$('speech-status').textContent='Texto dictado. Revisa y autoriza el envío por separado.';}};
 r.onerror=()=>{if(current===speechGeneration){stopMic();$('speech-status').textContent='No se pudo reconocer voz. Utiliza el teclado.';}};
 r.onend=()=>{if(current===speechGeneration){stopMic();$('speech-status').textContent='Micrófono detenido.';}};
 r.start();
 }catch{if(current===speechGeneration){stopMic();$('speech-status').textContent='Micrófono no disponible.';}}
};
$('mic-stop').onclick=()=>{stopMic();$('speech-status').textContent='Micrófono detenido.';};
$('speech-consent').onchange=()=>{if(!$('speech-consent').checked)stopMic();};
window.addEventListener('pagehide',stopMic);
