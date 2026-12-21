export function parseOrder(value){
  const words=String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.,!?¿¡]/g,'').replace(/\s+/g,' ').trim();
  const rules=[
    [/^(?:abre|abrir|ve a|muestra) (?:el )?catalogo$/, 'Abrir catálogo', '#/engineering'],
    [/^(?:crea|crear|prepara) (?:un )?agente$/, 'Abrir generador de agentes', '#/engineering/generar?type=agent'],
    [/^(?:crea|crear|prepara) (?:un )?flujo(?: de trabajo)?$/, 'Abrir generador de flujos', '#/engineering/generar?type=workflow'],
    [/^(?:abre|abrir|muestra) (?:los )?recursos(?: de ia)?$/, 'Abrir recursos de IA', '#/recursos'],
    [/^(?:carga|cargar) (?:el )?ejemplo$/, 'Cargar ejemplo', 'dive-preset'],
    [/^(?:prepara|preparar) (?:el )?plan$/, 'Preparar plan', 'dive-plan'],
    [/^(?:ejecuta (?:el )?)?siguiente paso$/, 'Ejecutar paso confirmado', 'dive-step'],
    [/^(?:deten|detener|cancela) (?:el )?plan$/, 'Detener plan', 'dive-stop']
  ];
  const matched=rules.find(([re])=>re.test(words));
  return matched?{label:matched[1],target:matched[2]}:null;
}
export function attachVoice(w,d){
  const el=id=>d.getElementById(id);
  const form=el('dive-voice-form');
  const mic=el('dive-voice-mic'), cancel=el('dive-voice-cancel'), consent=el('dive-voice-consent');
  const input=el('dive-voice-input'), apply=el('dive-voice-apply'), status=el('dive-voice-status');
  const speech=w.SpeechRecognition||w.webkitSpeechRecognition;
  let action=null, recognition=null, generation=0, timer;
  function clear(){action=null;apply.disabled=true;apply.textContent='Aplicar acción';}
  function stop(){
    ++generation;w.clearTimeout(timer);
    const current=recognition;recognition=null;
    try{current?.abort();}catch{}
    mic.disabled=!speech;cancel.disabled=true;
  }
  function preview(){
    clear();action=parseOrder(input.value);
    status.textContent=action?'Acción propuesta: '+action.label+'.':'No se reconoce la orden. Consulta «Órdenes disponibles».';
    if(action){apply.disabled=false;apply.textContent=action.label;}
  }
  const onDive=()=>w.location.hash==='#/dives';
  form.addEventListener('submit',e=>{e.preventDefault();preview();});
  input.addEventListener('input',clear);
  apply.addEventListener('click',()=>{
    if(!action||!onDive())return;
    const target=action.target;clear();
    if(target.startsWith('#')){w.location.hash=target;return;}
    const button=el(target);
    if(!button||button.disabled){status.textContent='Esa acción todavía no está disponible. Revisa el estado del plan.';return;}
    button.click();status.textContent='Acción enviada al plan. Revisa el resultado abajo.';
  });
  if(!speech){mic.disabled=true;status.textContent='Este navegador no ofrece micrófono web. Escribe o usa el dictado del teclado.';}
  mic.addEventListener('click',async()=>{
    if(!speech||!onDive())return;
    stop();clear();mic.disabled=true;cancel.disabled=false;
    const current=++generation;
    status.textContent='Comprobando el reconocimiento de voz…';
    timer=w.setTimeout(()=>{if(generation===current){stop();status.textContent='Tiempo de escucha agotado. Vuelve a intentarlo o escribe.';}},12000);
    try{
      const rec=new speech();rec.lang='es-ES';rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;
      let local=false;
      if('processLocally' in rec&&typeof speech.available==='function'){
        try{local=(await speech.available({langs:['es-ES'],processLocally:true}))==='available';}catch{}
      }
      if(generation!==current||!onDive())return;
      if(!local&&!consent.checked){stop();status.textContent='No hay reconocimiento local en español disponible. Usa el teclado o autoriza el servicio del navegador.';return;}
      if(local)rec.processLocally=true;
      recognition=rec;
      rec.onstart=()=>{if(generation===current)status.textContent='Escuchando una orden…';};
      rec.onresult=e=>{
        if(generation!==current||!onDive())return;
        input.value=String(e.results?.[0]?.[0]?.transcript??'').slice(0,100);
        stop();preview();
      };
      rec.onerror=()=>{if(generation===current){stop();status.textContent='El navegador no pudo reconocer la voz. Comprueba permisos o usa el teclado.';}};
      rec.onend=()=>{if(generation===current){stop();status.textContent='No se recibió una orden. Puedes volver a intentarlo o escribir.';}};
      rec.start();
    }catch{if(generation===current){stop();status.textContent='El micrófono no pudo arrancar. Puedes escribir o dictar con el teclado.';}}
  });
  cancel.addEventListener('click',()=>{stop();clear();status.textContent='Micrófono detenido.';});
  consent.addEventListener('change',()=>{if(!consent.checked){stop();clear();status.textContent='Servicio externo de voz desactivado.';}});
  w.addEventListener('hashchange',()=>{stop();clear();input.value='';consent.checked=false;});
  w.addEventListener('pagehide',stop);
}
if(typeof window!=='undefined')attachVoice(window,document);
