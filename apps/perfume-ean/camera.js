import {validEAN} from './catalog.mjs';
let stream,controls,timer,active=false;
function stop(video){active=false;clearTimeout(timer);controls?.stop?.();controls=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null}
export function setupCamera(dialog,video,status,open,close,onCode){
 async function start(){
  if(active)return;active=true;dialog.showModal();status.textContent='Activando cámara…';
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('La cámara necesita HTTPS y un navegador compatible.');
   if('BarcodeDetector' in globalThis&&(await BarcodeDetector.getSupportedFormats()).includes('ean_13')){
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    if(!active){stream.getTracks().forEach(t=>t.stop());stream=null;return}video.srcObject=stream;await video.play();
    const detector=new BarcodeDetector({formats:['ean_13']}); status.textContent='Enfoca un código EAN-13.';
    async function tick(){if(!active)return;try{const rows=await detector.detect(video);const value=rows.find(x=>validEAN(x.rawValue))?.rawValue;if(value){stop(video);dialog.close();onCode(value);return}}catch{}timer=setTimeout(tick,220)}tick();
   }else{
    // Verified local ZXing bundle; loaded only upon explicit camera activation.
    await new Promise((resolve,reject)=>{if(globalThis.ZXingBrowser)return resolve();const script=document.createElement('script');script.src='./vendor/zxing-browser.js';script.onload=resolve;script.onerror=()=>reject(Error('No se pudo cargar el lector; introduce el EAN manualmente.'));document.head.append(script)});
    if(!active)return;const reader=new globalThis.ZXingBrowser.BrowserMultiFormatReader();status.textContent='Enfoca un código EAN-13.';
    controls=await reader.decodeFromConstraints({video:{facingMode:{ideal:'environment'}},audio:false},video,(result,error,scanControls)=>{if(!active){scanControls?.stop();return}const value=result?.getText?.();if(value&&validEAN(value)){scanControls?.stop();stop(video);dialog.close();onCode(value)}});
    if(!active)controls?.stop?.();
   }
  }catch(e){if(active){stop(video);status.textContent=e.name==='NotAllowedError'?'Permiso de cámara no concedido. Introduce el código manualmente.':String(e.message||'La cámara no está disponible.');}}
 }
 open.addEventListener('click',start);close.addEventListener('click',()=>{stop(video);dialog.close()});dialog.addEventListener('close',()=>stop(video));window.addEventListener('pagehide',()=>stop(video));
}
