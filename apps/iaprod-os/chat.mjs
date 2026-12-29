import {askFree} from './free-text.mjs';
const $=id=>document.getElementById(id);
let history=[],busy=false;
const status=(message,online=false)=>{$('ia-status').textContent=message;$('ia-status').parentElement.classList.toggle('offline',!online);};
function text(role,body,model=''){const el=document.createElement('article');el.className='iaprod-message '+role;const label=document.createElement('strong');label.textContent=role==='user'?'Tú':'IA · '+model;const content=document.createElement('div');content.textContent=body;el.append(label,content);$('ia-messages').append(el);el.scrollIntoView({block:'nearest'});}
function update(){ $('ia-send').disabled=busy; $('ia-clear').disabled=busy; $('ia-key-clear').disabled=busy; $('ia-export').disabled=busy||!history.length; }
$('ia-key-clear').onclick=()=>{$('ia-key').value='';status('Sin conexión');$('ia-result').textContent='Clave eliminada de esta página.';};
$('ia-clear').onclick=()=>{history=[];$('ia-messages').replaceChildren();$('ia-result').textContent='Conversación nueva.';$('ia-input').value='';$('ia-consent').checked=false;update();};
$('ia-export').onclick=()=>{const content='# IAProd OS · Conversación\n\n'+history.map(m=>'## '+(m.role==='user'?'Tú':m.model)+'\n\n'+m.text).join('\n\n');const blob=new Blob([content],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='iaprod-conversacion.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
async function send(){
 if(busy)return;
 const prompt=$('ia-input').value.trim(),key=$('ia-key').value,consent=$('ia-consent').checked;
 if(!prompt){$('ia-result').textContent='Introduce una consulta.';return;}
 if(!consent){$('ia-result').textContent='Autoriza el envío de esta consulta.';return;}
 const context=history.slice(-6).map(m=>(m.role==='user'?'Usuario: ':'Respuesta previa: ')+m.text).join('\n\n').slice(-7000);
 busy=true;update();$('ia-result').textContent='Esperando respuesta real…';status('Consultando');
 try{
  const result=await askFree({key,consent,system:'Eres IAProd OS, asistente de texto. Responde en español, con claridad y hechos verificables. No tienes herramientas, voz, visión ni ejecución externa. No inventes acciones o resultados.',prompt:(context?'Historial reciente como contexto:\n'+context+'\n\nConsulta actual:\n':'')+prompt});
  history.push({role:'user',text:prompt},{role:'assistant',text:result.text,model:result.model});text('user',prompt);text('assistant',result.text,result.model);$('ia-input').value='';status('Última respuesta: '+result.model,true);$('ia-result').textContent='Respuesta recibida.';
 }catch(e){$('ia-result').textContent=e.message;status('Sin respuesta');}
 finally{busy=false;$('ia-consent').checked=false;update();}
}
$('ia-send').onclick=send;$('ia-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});update();
