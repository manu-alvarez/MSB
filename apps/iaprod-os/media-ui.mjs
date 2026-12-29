import {listVision,analyzeVision} from './media-core.mjs';
const $=id=>document.getElementById(id);
export function mountMedia({setOrb=()=>{},getReply=()=>''}={}){
 let recognition=null,reading=false,image='',busy=false,visionCatalog=[];
 const notice=t=>{$('media-status').textContent=t;};
 const voiceConsent=()=>$('voice-consent').checked;
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 $('voice-start').disabled=!Recognition;
 if(!Recognition)$('voice-support').textContent='Dictado no disponible en este navegador; usa el micrófono del teclado.';
 $('voice-start').onclick=()=>{
  if(!voiceConsent()){notice('Autoriza el reconocimiento del navegador. Puede procesar el audio fuera del dispositivo.');return;}
  if(recognition)return;
  try{
   const r=new Recognition();recognition=r;r.lang='es-ES';r.interimResults=false;r.continuous=false;
   r.onstart=()=>{setOrb('listening');notice('Escuchando… el texto no se enviará automáticamente.');$('voice-start').disabled=true;$('voice-stop').disabled=false;};
   r.onresult=e=>{const transcript=Array.from(e.results).slice(e.resultIndex).map(x=>x[0]?.transcript??'').join(' ').trim();if(transcript)$('ia-input').value=($('ia-input').value.trim()+' '+transcript).trim().slice(0,16000);notice('Dictado añadido al cuadro de consulta. Revísalo antes de enviar.');};
   r.onerror=e=>notice('Dictado interrumpido: '+e.error);
   r.onend=()=>{recognition=null;setOrb('ready');$('voice-start').disabled=false;$('voice-stop').disabled=true;};
   r.start();
  }catch(e){recognition=null;notice('No se pudo iniciar el dictado.');}
 };
 $('voice-stop').onclick=()=>{if(recognition)recognition.stop();};
 $('voice-read').disabled=!('speechSynthesis' in window);
 $('voice-read').onclick=()=>{
  const text=getReply();if(!text){notice('No hay respuesta para leer.');return;}if(!window.speechSynthesis)return;
  const voices=speechSynthesis.getVoices(),local=voices.find(v=>v.localService&&v.lang.toLowerCase().startsWith('es'))||voices.find(v=>v.localService);
  if(!local&&!voiceConsent()){notice('No hay voz local disponible. Autoriza el servicio de voz del navegador para leer el texto.');return;}
  const utterance=new SpeechSynthesisUtterance(text.slice(0,8000));utterance.lang='es-ES';if(local)utterance.voice=local;
  speechSynthesis.cancel();utterance.onstart=()=>{reading=true;setOrb('speaking');notice('Leyendo respuesta…');};utterance.onend=()=>{reading=false;setOrb('ready');notice('Lectura terminada.');};utterance.onerror=()=>{reading=false;setOrb('ready');notice('La lectura no está disponible.');};speechSynthesis.speak(utterance);
 };
 $('voice-read-stop').onclick=()=>{if(window.speechSynthesis)speechSynthesis.cancel();if(reading){reading=false;setOrb('ready');notice('Lectura detenida.');}};
 function clearImage(){image='';$('vision-preview').removeAttribute('src');$('vision-preview').hidden=true;$('vision-consent').checked=false;$('vision-output').textContent='';update();}
 function update(){$('vision-run').disabled=busy||!image||!$('vision-model').value||!$('vision-consent').checked;$('vision-clear').disabled=busy;$('vision-file').disabled=busy;$('vision-question').disabled=busy;$('vision-model').disabled=busy;$('vision-check').disabled=busy;$('vision-camera').disabled=busy||!navigator.mediaDevices?.getUserMedia;$('vision-screen').disabled=busy||!navigator.mediaDevices?.getDisplayMedia;}
 function canvasImage(source,w,h){if(!w||!h)throw Error('Imagen vacía.');const scale=Math.min(1,1024/Math.max(w,h)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas no disponible.');ctx.drawImage(source,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.82);}
 function show(data){image=data;$('vision-preview').src=data;$('vision-preview').hidden=false;$('vision-consent').checked=false;$('vision-output').textContent='';notice('Vista previa local. No se ha enviado ninguna imagen.');update();}
 $('vision-file').onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10000000){notice('Selecciona JPG, PNG o WebP de hasta 10 MB.');return;}const url=URL.createObjectURL(f);try{const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});show(canvasImage(img,img.naturalWidth,img.naturalHeight));}catch{notice('No se pudo abrir la imagen.');}finally{URL.revokeObjectURL(url);}};
 async function capture(kind){
  let stream=null;try{notice(kind==='screen'?'Selecciona una pantalla y revisa la captura antes de enviar.':'Autoriza la cámara para capturar una imagen local.');
   stream=kind==='screen'?await navigator.mediaDevices.getDisplayMedia({video:true,audio:false}):await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   const video=document.createElement('video');video.muted=true;video.playsInline=true;video.srcObject=stream;
   await Promise.race([new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=reject;}),new Promise((_,reject)=>setTimeout(()=>reject(Error('Tiempo agotado al capturar.')),10000))]);
   await video.play();show(canvasImage(video,video.videoWidth,video.videoHeight));video.pause();video.srcObject=null;
  }catch(e){notice(e?.name==='NotAllowedError'?'Permiso cancelado. No se capturó nada.':'No se pudo capturar; selecciona una imagen desde Archivos.');}
  finally{stream?.getTracks().forEach(t=>t.stop());}
 }
 $('vision-camera').disabled=!navigator.mediaDevices?.getUserMedia;
 $('vision-screen').disabled=!navigator.mediaDevices?.getDisplayMedia;
 $('vision-camera').onclick=()=>capture('camera');$('vision-screen').onclick=()=>capture('screen');$('vision-clear').onclick=clearImage;
 $('vision-check').onclick=async()=>{const btn=$('vision-check');btn.disabled=true;notice('Consultando catálogo gratuito OpenRouter sin enviar imagen ni clave…');try{visionCatalog=await listVision();const select=$('vision-model');select.replaceChildren(new Option(visionCatalog.length?'Selecciona un modelo':'No hay modelos gratuitos de visión',''));for(const m of visionCatalog)select.append(new Option(m.name,m.id));notice(visionCatalog.length+' modelos gratuitos de visión verificados por catálogo.');}catch(e){notice(e.message);visionCatalog=[];$('vision-model').replaceChildren(new Option('Catálogo no disponible',''));}finally{btn.disabled=false;update();}};
 $('vision-model').onchange=update;$('vision-consent').onchange=update;
 $('vision-run').onclick=async()=>{if(busy)return;busy=true;update();setOrb('processing');notice('Analizando con el modelo gratuito seleccionado…');try{const r=await analyzeVision({model:$('vision-model').value,key:$('ia-key').value,image,question:$('vision-question').value,consent:$('vision-consent').checked});$('vision-output').textContent=r.model+'\n\n'+r.text;document.dispatchEvent(new CustomEvent('ia-reply',{detail:r.text}));notice('Respuesta de visión recibida.');}catch(e){notice(e.message);}finally{busy=false;$('vision-consent').checked=false;setOrb('ready');update();}};
 update();
}
