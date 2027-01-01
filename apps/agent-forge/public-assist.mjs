/** Explicit public, zero-key Cloudflare assist. No private session, no fallback, no automatic inference. */
const BASE='https://msb-public-ai.manuelalvarezdianez.workers.dev';
const SITE_KEY='0x4AAAAAAHHTDVjQOA4a_Drl';
const ACTION='msb_assist';
const enc=new TextEncoder();
export async function statusFor(app,request=fetch){
 const r=await request(BASE+'/v1/status?app='+encodeURIComponent(app),{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('IA pública no disponible.');
 const s=await r.json();if(s.enabled!==true||s.siteKey!==SITE_KEY||s.action!==ACTION||!Array.isArray(s.apps)||!s.apps.includes(app)||s.limits?.inputBytes!==6000)throw Error('IA pública no habilitada para esta aplicación.');
 return s;
}
export function sharedModelsFor(status,app){return status?.sharedRoutingConfigured===true&&Array.isArray(status.sharedApps)&&status.sharedApps.includes(app)&&Array.isArray(status.sharedModels)&&status.sharedModels.length>0&&status.sharedModels.length<=100&&status.sharedModels.every(m=>typeof m==='string'&&/^[A-Za-z0-9@._:/-]{1,160}$/.test(m))?[...new Set(status.sharedModels)]:[];}
export async function assist({app,task='assist',text,consent,turnstileToken,status,sharedConsent=false},request=fetch){
 const shared=sharedConsent===true?sharedModelsFor(status,app):[];if(sharedConsent===true&&!shared.length)throw Error('Gateway compartido no disponible para esta consulta.');
 if(consent!==true||typeof turnstileToken!=='string'||!turnstileToken||typeof text!=='string'||!text.trim()||enc.encode(text).length>6000)throw Error('Autoriza la consulta, completa la comprobación y usa un texto de hasta 6000 bytes.');
 const r=await request(BASE+'/v1/assist',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000),body:JSON.stringify({app,task,text,consent:true,turnstileToken,...(sharedConsent===true?{sharedConsent:true}:{})})});
 if(!r.ok)throw Error(r.status===429?'Cuota gratuita agotada.':r.status===403?'Verificación no válida; inténtalo de nuevo.':r.status===503?'IA pública no disponible.':'No se obtuvo una respuesta ('+r.status+').');
 const v=await r.json();if(v?.ok!==true||v.app!==app||v.task!==task||typeof v.text!=='string'||!v.text.trim()||typeof v.model!=='string'||(Array.isArray(status?.models)&&![...status.models,...shared].includes(v.model))||(sharedConsent===true&&!Array.isArray(status?.models)&&!shared.includes(v.model)))throw Error('Respuesta inválida del servicio.');
 return {text:v.text,model:v.model};
}
let loader;
function turnstile(){
 if(window.turnstile)return Promise.resolve(window.turnstile);
 if(!loader)loader=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
  script.onload=()=>window.turnstile?resolve(window.turnstile):reject(Error('Comprobación no cargada.'));script.onerror=()=>reject(Error('Comprobación no disponible.'));document.head.append(script);
 }).catch(e=>{loader=undefined;throw e;});
 return loader;
}
export function mountPublicAssist(root,{app,task='assist',getText,onResult,onBusy,sharedEligible=false,label='Consultar IA pública Free'}){
 const el=(name,value)=>{const a=document.createElement(name);if(value)a.textContent=value;return a;};
 root.replaceChildren();
 const gateway=el('input'),gatewayLabel=el('label');gateway.type='checkbox';gateway.checked=true;gatewayLabel.hidden=true;gatewayLabel.className='public-assist-consent';gatewayLabel.append(gateway,document.createTextNode(' Gateway compartido Free (cloud o local; sólo texto actual, no datos privados, archivos ni historial).'));
 const check=el('button','Activar IA pública Free'),notice=el('p','Servicio gratuito opcional, sin clave propia. No se envía texto hasta que lo autorices.'),consent=el('input'),consentLabel=el('label'),host=el('div'),send=el('button',label),result=el('p'),output=el('pre');
 check.type=send.type='button';check.className=send.className='public-assist-button';notice.className='public-assist-note';consent.type='checkbox';consentLabel.className='public-assist-consent';consentLabel.append(consent,document.createTextNode(' Autorizo enviar esta consulta al servicio público y no contiene datos sensibles.'));result.setAttribute('role','status');result.setAttribute('aria-live','polite');output.className='public-assist-output';output.hidden=true;
 send.disabled=true;consentLabel.hidden=true;host.hidden=true;send.hidden=true;root.append(check,notice,gatewayLabel,consentLabel,host,send,result,output);
 let widget,token='',api,config,ready=false,busy=false,disposed=false;
 function update(){send.disabled=!ready||!token||!consent.checked||busy;}
 consent.onchange=update;gateway.onchange=()=>{consent.checked=false;update();};
 check.onclick=async()=>{if(disposed||busy)return;check.disabled=true;result.textContent='Verificando acceso…';try{
  const s=await statusFor(app);config=s;gatewayLabel.hidden=!(sharedEligible&&sharedModelsFor(s,app).length);gateway.checked=true;
  api=await turnstile();if(disposed)return;host.hidden=false;consentLabel.hidden=false;send.hidden=false;
  widget=api.render(host,{sitekey:s.siteKey,action:s.action,appearance:'interaction-only',callback:t=>{token=t;update();},'expired-callback':()=>{token='';update();},'error-callback':()=>{token='';result.textContent='Verificación no disponible. Usa la opción local o BYOK.';update();}});
  ready=true;result.textContent='Completa la verificación y autoriza solo esta consulta.';check.hidden=true;update();
 }catch(e){if(!disposed){result.textContent=e.message+' Puedes seguir usando la opción local o BYOK.';check.disabled=false;}}};
 send.onclick=async()=>{if(disposed||busy||!ready||!token||!consent.checked)return;
 let text;try{text=getText();if(typeof text!=='string'||!text.trim()||enc.encode(text).length>6000)throw Error('Consulta vacía o demasiado extensa (máximo 6000 bytes). Usa BYOK para textos largos.');}catch(e){result.textContent=e.message;return;}
 busy=true;if(onBusy)onBusy(true);update();result.textContent='Esperando respuesta real…';output.hidden=true;
 try{const response=await assist({app,task,text,consent:true,turnstileToken:token,status:config,sharedConsent:sharedEligible&&!gatewayLabel.hidden&&gateway.checked});if(disposed)return;result.textContent='Respuesta de '+response.model;output.textContent=response.text;output.hidden=false;if(onResult)onResult(response);}
 catch(e){if(!disposed)result.textContent=e.message+' Sin fallback automático.';}
 finally{token='';busy=false;if(onBusy)onBusy(false);consent.checked=false;if(!disposed){try{api.reset(widget);}catch{}update();}}
 };
 return ()=>{disposed=true;if(widget!==undefined)try{api.remove(widget);}catch{}root.replaceChildren();};
}
