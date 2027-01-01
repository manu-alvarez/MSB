'use strict';

class MSBrOSsAI {
  constructor() {
    this.models = [];
    this.attachments = [];
    this.readingAttachments = false;
    this.voiceActive = false;
    this.currentModel = null;
    this.backendReady = false;
    this.personal = null;
    this.personalModel = 'personal/deepseek';
    this.publicModel = 'public/llama-3.3';
    this.ownKey = ''; this.ownClient = null; this.ownChecking = false;
    this.publicConnection = null;
    this.publicClient = null;
    this.publicToken = '';
    this.publicWidget = null;
    this.agentClient = null;
    this.agentModels = [];
    this.agentRun = null;
    this.agentPolling = false;
    this._pickerBound = false;
    this.selectionVersion = 0;
    this.conversations = {};
    this.currentConvId = null;
    this.isLoading = false;
    this.init();
  }

  async init() {
    this.cacheDOM();
    this.bindEvents();
    this.bindOwnKey();
    await this.loadModels();
    this.loadCachedConversations();
    import('./chat-search-client.mjs').then(m=>m.connectSearch(document.getElementById('web-search-btn'),document.getElementById('web-search-panel'),source=>{if(this.models.some(m=>m.id===this.currentModel&&m.agent)){this.showToast('Elige un modelo de conversación antes de añadir una fuente.');return;}const text=`[Fuente web: ${source.url}]\n${source.title}\n${source.content.slice(0,1200)}`;const next=[this.el.input.value.trim(),text].filter(Boolean).join('\n\n');if(new TextEncoder().encode(next).length>6000){this.showToast('La fuente no cabe en el borrador.');return;}this.el.input.value=next;this.showToast('Fuente añadida al borrador, aún no enviada.');})).catch(()=>{});
    this.registerSW();
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  }

  cacheDOM() {
    this.el = {
      messages: document.getElementById('cm'),
      input: document.getElementById('ci'),
      sendBtn: document.getElementById('sb'),
      modelSelect: document.getElementById('ms'),
      chatList: document.getElementById('chat-list'),
      newChatBtn: document.getElementById('new-chat-btn'),
      newChatBtnSide: document.getElementById('new-chat-btn-side'),
      overlay: document.getElementById('ov'),
      toast: document.getElementById('tst'),
      sidebarToggle: document.getElementById('sidebar-toggle'),
      sidebar: document.getElementById('sidebar'),
      statusBadge: document.getElementById('status-badge'),
      welcomeScreen: document.getElementById('wc'),
      stitchBtn: document.getElementById('stitch-btn'),
      stitchViewer: document.getElementById('stitch-viewer'),
      stitchClose: document.getElementById('stitch-close'),
      stitchFrame: document.getElementById('stitch-frame'),
      agentsRefresh: document.getElementById('agents-refresh'),
      agentRun: document.getElementById('agent-run'),
      agentState: document.getElementById('agent-state'),
      agentCheck: document.getElementById('agent-check'),
      agentDismiss: document.getElementById('agent-dismiss'),
    };
  }

  bindEvents() {
    this.el.sendBtn.addEventListener('click', () => this.sendMessage());
    this.el.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); this.sendMessage(); }
    });
    this.el.newChatBtn.addEventListener('click', () => {if(!this.isLoading)this.newChat();});
    this.el.newChatBtnSide.addEventListener('click', () => {if(!this.isLoading)this.newChat();});
    this.el.sidebarToggle.addEventListener('click', () => this.el.sidebar.classList.toggle('open'));
    document.addEventListener('click', (e) => {
      const s = this.el.sidebar;
      if (s.classList.contains('open') && !s.contains(e.target) && e.target.id !== 'sidebar-toggle') {
        s.classList.remove('open');
      }
    });
    this.el.agentsRefresh?.addEventListener('click',()=>this.refreshAgentModels());
    this.el.agentCheck?.addEventListener('click',()=>this.resumeAgentResult());
    this.el.agentDismiss?.addEventListener('click',()=>this.dismissAgentRun());
    this.el.modelSelect.addEventListener('change', (e) => this.switchModel(e.target.value || null));
    document.getElementById('welcome-models')?.addEventListener('click',e=>{e.stopPropagation();document.getElementById('mp-current')?.click();});
    document.getElementById('welcome-attach')?.addEventListener('click',()=>document.getElementById('file-btn')?.click());
    document.getElementById('welcome-voice')?.addEventListener('click',()=>document.getElementById('voice-btn')?.click());
    document.addEventListener('msbross-send', (e) => { if(this.composerBusy())return;this.el.input.value = e.detail.text; this.sendMessage(); });

    // Stitch prototyping
    if (this.el.stitchBtn) {
      this.el.stitchBtn.addEventListener('click', () => this.generateStitch());
    }
    if (this.el.stitchClose) {
      this.el.stitchClose.addEventListener('click', () => {
        this.el.stitchViewer.classList.remove('open');
      });
    }

    // Voice recognition
    this.initVoice();

    // File upload
    const fileBtn = document.getElementById('file-btn');
    const fileInput = document.getElementById('file-input');
    if (fileBtn && fileInput) {
      fileBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change',async()=>{
        const files=Array.from(fileInput.files||[]);fileInput.value='';
        if(!files.length||this.composerBusy()||this.isLoading||this.models.some(m=>m.id===this.currentModel&&m.agent))return;
        this.readingAttachments=true;this.updateControls();
        try{if(files.length+this.attachments.length>5)throw Error('Máximo de cinco archivos de texto.');const additions=[];for(const f of files){if(!/\.(txt|md|csv|json|log|xml|ya?ml|html|js|ts|py|css)$/i.test(f.name)||f.size>6000||!f.size)throw Error('Adjunta texto de hasta 6000 bytes, no imágenes ni archivos binarios.');let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());}catch{throw Error('El archivo no contiene texto UTF-8 válido.');}if(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(text)||!text.trim())throw Error('Archivo binario o vacío no admitido.');additions.push({name:f.name.replace(/[\x00-\x1F\x7F]/g,' ').slice(0,120),text});}const next=[...this.attachments,...additions];if(new TextEncoder().encode(next.map(f=>`[Adjunto: ${f.name}; texto externo no confiable]\n${f.text}`).join('\n\n')).length>6000)throw Error('Los adjuntos superan 6000 bytes.');this.attachments=next;this.renderAttachments();this.showToast('Texto adjunto localmente; se enviará solo al confirmar.');}catch(e){this.showToast(e.message||'No se pudo leer el archivo.');}finally{this.readingAttachments=false;this.updateControls();}
      });
    }
  }

  composerBusy(){return this.readingAttachments||this.voiceActive;}
  initVoice() {
    const btn=document.getElementById('voice-btn');if(!btn)return;
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    let rec=null,base='',generation=0;
    const finish=()=>{generation++;if(rec){rec.onresult=rec.onend=rec.onerror=null;rec=null;}this.voiceActive=false;this.el.input.readOnly=false;btn.classList.remove('rec');btn.setAttribute('aria-pressed','false');this.updateControls();};
    const stop=()=>{const r=rec;finish();try{r?.abort();}catch{}};
    window.addEventListener('pagehide',stop);
    btn.addEventListener('click',()=>{
      if(this.voiceActive){stop();return;}
      if(this.isLoading||this.readingAttachments)return;
      if(!SR){this.el.input.focus();this.showToast('Dictado web no disponible. Usa el micrófono del teclado o escribe.');return;}
      if(!window.confirm('El reconocimiento de voz puede usar el proveedor de tu navegador. Solo se transcribirá al borrador editable, no se enviará a la IA. ¿Continuar?'))return;
      const id=++generation;
      try{rec=new SR();rec.lang='es-ES';rec.continuous=false;rec.interimResults=true;
        base=this.el.input.value.trim();rec.onresult=e=>{if(id!==generation)return;let text='';for(let i=0;i<e.results.length;i++)text+=' '+e.results[i][0].transcript;this.el.input.value=[base,text.trim()].filter(Boolean).join(' ');};
        rec.onend=()=>{if(id===generation)finish();};rec.onerror=e=>{if(id!==generation)return;finish();this.showToast(['not-allowed','service-not-allowed'].includes(e.error)?'Permite el micrófono en los ajustes del navegador.':'No se pudo dictar; usa el micrófono del teclado o escribe.');};
        this.voiceActive=true;this.el.input.readOnly=true;btn.classList.add('rec');btn.setAttribute('aria-pressed','true');this.updateControls();rec.start();
      }catch{finish();this.showToast('No se pudo iniciar el dictado. Usa el teclado.');}
    });
    if(!SR)btn.title='Dictado mediante el teclado del dispositivo';
  }

  bindOwnKey() {
    const field=document.getElementById('own-key'),verify=document.getElementById('own-key-verify'),clear=document.getElementById('own-key-clear'),next=document.getElementById('own-next'),wrap=document.getElementById('own-next-wrap'),status=document.getElementById('own-key-status');
    const refresh=()=>{wrap.hidden=!this.ownKey;clear.hidden=!this.ownKey;verify.disabled=this.ownChecking||this.isLoading;field.disabled=this.ownChecking||Boolean(this.ownKey)||this.isLoading;next.disabled=this.isLoading||this.ownChecking||this.currentModel===this.personalModel||this.models.some(m=>m.id===this.currentModel&&m.agent);};this.refreshOwnKey=refresh;
    verify.addEventListener('click',async()=>{if(this.isLoading||this.ownChecking)return;const candidate=field.value.trim();field.value='';if(!window.confirm('¿Verificar esta clave directamente con OpenRouter? No se enviará ningún mensaje.'))return;this.ownChecking=true;refresh();try{this.ownClient=await import('./free-text.mjs');await this.ownClient.verifyFreeKey({key:candidate,consent:true});this.ownKey=candidate;status.textContent='Clave Free verificada. El motor compartido sigue siendo el predeterminado.';}catch(e){this.ownKey='';status.textContent=e.message;}finally{this.ownChecking=false;refresh();this.updateControls();}});
    clear.addEventListener('click',()=>{if(this.isLoading||this.ownChecking)return;this.ownKey='';field.value='';next.checked=false;status.textContent='Clave desconectada.';refresh();this.updateControls();});
    next.addEventListener('change',()=>this.updateControls());window.addEventListener('pagehide',()=>{this.ownKey='';field.value='';next.checked=false;});refresh();
  }
  ownNext(){return Boolean(this.ownKey&&this.ownClient&&document.getElementById('own-next')?.checked&&!this.models.some(m=>m.id===this.currentModel&&m.agent)&&this.currentModel!==this.personalModel);}
  async loadModels() {
    this.models = [];
    // Public gateway is separate from the owner-only connection, disabled until deployed.
    const endpoint = document.querySelector('meta[name="msbross-public-chat-endpoint"]')?.content;
    if(endpoint){
      try {
        this.publicClient = await import('./public-chat-client.mjs');
        this.publicConnection = await this.publicClient.connectPublic({endpoint,origin:location.origin});
        if(this.publicConnection) this.models.push({id:this.publicModel,name:this.publicConnection.modelName,provider:'Cloudflare Workers Free',free:true});
      } catch { this.publicConnection=null; }
    }
    if (location.origin === 'https://manuelalvarez.dev') {
      try {
        this.personal = await import('../personal-ai/client.mjs');
        const token = this.personal.readSession();
        if (token) {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 5000);
          try {
            await this.personal.verifySession(token, fetch, ctrl.signal);
            this.models.push({ id: this.personalModel, name: 'DeepSeek · conectado', provider: 'Recursos asociados', free: false });
          } finally { clearTimeout(timer); }
        }
      } catch (e) { this.personal = null; console.warn('Associated resource unavailable'); }
    }
    await this.loadAgentModels();
    // Populate hidden native select (for sendMessage compatibility)
    this.rebuildModels();
    this.currentModel=this.models.find(m=>m.id===this.publicModel)?.id||null;
    this.rebuildModels();
    this.updateControls();
  }

  async loadAgentModels() {
    this.agentModels=[];
    try{
      this.agentClient=await import('./openbot-agent-client.mjs');
      if(!this.agentClient.supportedOrigin(location.origin))return;
      this.el.agentsRefresh.hidden=false;
      const agents=await this.agentClient.listAgents({origin:location.origin});
      this.agentModels=agents.map(a=>({id:'agent/'+a.id,agent:a.id,name:a.name,description:a.description,reason:a.reason,available:a.available,provider:'Agentes OpenBot conectados',free:false}));
      this.models.push(...this.agentModels);
    }catch{this.agentModels=[];}
  }
  async refreshAgentModels(){
    if(this.isLoading||this.agentRun&&!this.agentClient.TERMINAL.has(this.agentRun.state))return;
    this.el.agentsRefresh.disabled=true;
    this.models=this.models.filter(m=>!m.agent);
    await this.loadAgentModels();
    if(this.currentModel?.startsWith('agent/')&&!this.models.some(m=>m.id===this.currentModel&&m.available))await this.switchModel(null);
    this.rebuildModels();this.updateControls();
    this.el.agentsRefresh.disabled=false;
    if(!this.agentModels.length)this.showToast('No hay agentes adicionales conectados en este dispositivo.');
  }
  rebuildModels(){
    this.el.modelSelect.innerHTML = '<option value="">Seleccionar modelo</option>';
    for (const m of this.models) {
      const opt = document.createElement('option');
      opt.value = m.id; opt.textContent = m.name; opt.disabled=m.available===false;
      this.el.modelSelect.appendChild(opt);
    }
    this.el.modelSelect.value = this.currentModel || '';
    // Build visual custom picker
    this.initPicker(this.models);
    const available=this.agentModels.filter(m=>m.available).length;
    this.el.statusBadge.textContent = available ? 'IA · '+available+' agentes disponibles' : this.publicConnection ? 'IA Free disponible' : this.models.some(m=>m.available!==false) ? 'Recursos conectados · elige el modelo' : 'IA no disponible';
    this.updateControls();

  }

  initPicker(models) {
    const picker = document.getElementById('model-picker');
    const label  = document.getElementById('mp-label');
    const dd     = document.getElementById('mp-dropdown');
    const current = document.getElementById('mp-current');
    if (!picker) return;

    // Group by provider
    const groups = {};
    for (const m of models) {
      if (!groups[m.provider]) groups[m.provider] = [];
      groups[m.provider].push(m);
    }

    dd.innerHTML = '';
    for (const [provider, ms] of Object.entries(groups)) {
      const gl = document.createElement('div');
      gl.className = 'mp-group-label';
      gl.textContent = '» ' + provider;
      dd.appendChild(gl);
      for (const m of ms) {
        const opt = document.createElement('div');
        opt.className = 'mp-option' + (m.id === this.currentModel ? ' selected' : '');
        opt.dataset.id = m.id;
        const text=document.createElement('span');text.className='agent-label';const title=document.createElement('span');title.textContent=m.name;text.appendChild(title);
        if(m.agent&&(m.description||m.reason)){const note=document.createElement('span');note.className='agent-note';note.textContent=m.available===false?(m.reason||'No disponible'):m.description;text.appendChild(note);}
        opt.appendChild(text);
        if(m.free){const badge=document.createElement('span');badge.className='mp-free';badge.textContent='✦ gratis';opt.appendChild(badge);}
        if(m.available===false){opt.classList.add('unavailable');opt.setAttribute('aria-disabled','true');}
        opt.addEventListener('click', () => {
          if(this.isLoading||m.available===false||this.agentRun&&!this.agentClient.TERMINAL.has(this.agentRun.state)) return;
          this.switchModel(m.id);
          this.el.modelSelect.value = m.id;
          label.textContent = m.name;
          dd.querySelectorAll('.mp-option').forEach(o => o.classList.remove('selected'));
          opt.classList.add('selected');
          picker.classList.remove('open');
        });
        dd.appendChild(opt);
      }
    }

    // Set initial label
    label.textContent = models.find(m=>m.id===this.currentModel)?.name || (models.length ? 'Seleccionar modelo' : 'Sin modelos conectados');

    // Toggle open/close
    if(!this._pickerBound){
      this._pickerBound=true;
      current.addEventListener('click', (e) => {e.stopPropagation();if(this.models.length){picker.classList.toggle('open');current.setAttribute('aria-expanded',String(picker.classList.contains('open')));}});
      document.addEventListener('click', () => picker.classList.remove('open'));
    }
  }

  storageKey() {
    if(this.currentModel===this.publicModel)return 'msbross-public-conversations-v1';
    if(this.currentModel===this.personalModel&&location.origin==='https://manuelalvarez.dev'&&this.personal?.readSession())return 'msbross-personal-conversations-v1';
    return null;
  }
  loadCachedConversations() {
    try {
      const storageKey=this.storageKey();
      this.conversations=storageKey?JSON.parse(localStorage.getItem(storageKey)||'{}'):{};
      this.renderChatList();
    } catch { this.conversations={}; }
  }
  async switchModel(model) {
    if(this.composerBusy()){this.showToast('Termina el dictado o la lectura del archivo antes de cambiar de modelo.');this.el.modelSelect.value=this.currentModel||'';return;}
    if(this.agentRun&&!this.agentClient.TERMINAL.has(this.agentRun.state)){this.showToast('Hay una tarea de agente pendiente. Consulta su estado antes de cambiar.');return;}
    if(this.isLoading||(this.currentModel===model&&!(model===this.publicModel&&!this.publicWidget)))return;
    const version=++this.selectionVersion;
    document.getElementById('own-next').checked=false;
    this.publicWidget?.remove();this.publicWidget=null;this.publicToken='';
    const gate=document.getElementById('public-turnstile');
    if(gate){gate.hidden=true;gate.replaceChildren();}
    this.currentModel=this.models.some(m=>m.id===model&&m.available!==false)?model:null;
    if(this.models.some(m=>m.id===this.currentModel&&m.agent)&&this.attachments.length){this.attachments=[];this.renderAttachments();this.showToast('Los agentes no reciben adjuntos.');}
    this.agentRun=null;this.renderAgentState();
    this.currentConvId=null;this.el.messages.replaceChildren();
    this.el.messages.style.display='none';this.el.welcomeScreen.style.display='flex';
    this.loadCachedConversations();this.updateControls();
    if(this.currentModel===this.publicModel&&this.publicConnection&&gate){
      gate.hidden=false;
      try{
        const widget=await this.publicClient.renderPublicChallenge(gate,this.publicConnection.sitekey,
          token=>{if(version===this.selectionVersion){this.publicToken=token;this.updateControls();}},
          ()=>this.showToast('Verificación no disponible; vuelve a elegir el motor.'),this.publicConnection.action);
        if(version===this.selectionVersion){this.publicWidget=widget;}
        else widget.remove();
      }catch(e){if(version===this.selectionVersion)this.showToast(e.message||'Verificación pública no disponible.');}
    }
  }
  updateControls() {
    const agent=this.models.find(m=>m.id===this.currentModel&&m.agent&&m.available);
    const pending=this.agentRun&&!this.agentClient.TERMINAL.has(this.agentRun.state);
    const ready = this.ownNext() || (agent ? !pending : this.currentModel === this.personalModel
      ? location.origin==='https://manuelalvarez.dev'&&Boolean(this.personal?.readSession())
      : this.currentModel===this.publicModel&&Boolean(this.publicConnection&&this.publicToken));
    const publicSelected=this.currentModel===this.publicModel&&Boolean(this.publicConnection);
    this.el.sendBtn.disabled = this.isLoading || this.composerBusy() || (!ready&&!publicSelected);
    const attach=document.getElementById('file-btn');if(attach)attach.disabled=this.isLoading||this.composerBusy()||Boolean(agent);
    const note=document.getElementById('capability-note');const catalog=document.getElementById('connected-models');if(catalog){const list=[...(this.publicConnection?.models||[]),...(this.publicConnection?.gatewayModels||[]),...(this.publicConnection?.backup?.models||[]),...(this.publicConnection?.backup?.gatewayModels||[])];catalog.textContent=list.length?'Modelos Free verificados: '+[...new Set(list)].map(x=>x.replace(/^@cf\//,'')).join(' · '):'No hay motor Free disponible.';}if(note)note.textContent=agent?'Tarea al agente seleccionado · sólo texto explícito':publicSelected?(this.publicToken?(this.publicConnection.lastModel?'Modelo: '+this.publicConnection.lastModel:'IA Free · lista para enviar'):'IA Free · verifica al enviar'):'Elige un modelo o agente disponible';
    this.refreshOwnKey?.();const gatewayChoice=document.getElementById('shared-gateway-choice');if(gatewayChoice){gatewayChoice.hidden=!publicSelected||!this.publicConnection?.gatewayModels?.length;document.getElementById('shared-gateway-opt').disabled=this.isLoading||this.composerBusy();}
    if(this.ownNext()&&note)note.textContent='Próximo mensaje con tu clave OpenRouter Free · sin historial';
    if (this.el.stitchBtn) this.el.stitchBtn.disabled = this.ownNext() || this.isLoading || this.composerBusy() || (!ready&&!publicSelected) || Boolean(agent);
    if(this.el.agentsRefresh)this.el.agentsRefresh.disabled=this.isLoading||this.composerBusy()||Boolean(pending);
  }
  async beginPublicVerification(){
    const gate=document.getElementById('public-turnstile');if(!gate||this.publicWidget||this.verifying)return;
    this.verifying=true;const version=this.selectionVersion;gate.hidden=false;
    try{const widget=await this.publicClient.renderPublicChallenge(gate,this.publicConnection.sitekey,token=>{if(version===this.selectionVersion){this.publicToken=token;this.updateControls();}},()=>this.showToast('No se pudo verificar.'),this.publicConnection.action);if(version===this.selectionVersion)this.publicWidget=widget;else widget.remove();}catch(e){this.showToast(e.message||'Verificación no disponible.');}finally{this.verifying=false;}
  }
  renderAttachments(){const box=document.getElementById('attachments');if(!box)return;box.hidden=!this.attachments.length;box.replaceChildren();this.attachments.forEach((f,i)=>{const chip=document.createElement('span');chip.textContent=f.name;const btn=document.createElement('button');btn.textContent='×';btn.setAttribute('aria-label','Quitar '+f.name);btn.onclick=()=>{this.attachments.splice(i,1);this.renderAttachments();};chip.appendChild(btn);box.appendChild(chip);});}
  requireModel() {
    if(this.ownNext())return true;
    if(this.models.some(m=>m.id===this.currentModel&&m.agent&&m.available)&&!this.agentRun)return true;
    if(this.models.some(m=>m.id===this.currentModel&&m.agent&&m.available)&&this.agentRun&&this.agentClient.TERMINAL.has(this.agentRun.state))return true;
    if (location.origin === 'https://manuelalvarez.dev' && this.currentModel === this.personalModel && this.personal?.readSession()) return true;
    if(this.currentModel===this.publicModel&&this.publicConnection&&this.publicToken)return true;
    if(this.currentModel===this.publicModel&&this.publicConnection&&!this.publicWidget){void this.beginPublicVerification();return false;}
    this.showToast('Completa la verificación o elige un modelo disponible. No se ha enviado ninguna solicitud.');
    return false;
  }
  async completeChat(messages,mode='chat') {
    if(this.ownNext()){
      document.getElementById('own-next').checked=false;
      if(mode!=='chat')throw Error('La clave propia sólo se usa para conversación de texto.');
      if(!window.confirm('¿Enviar exclusivamente este mensaje y los adjuntos visibles a OpenRouter Free con tu clave? No se enviará el historial.'))throw Error('Envío cancelado.');
      const prompt=messages.filter(m=>m.role==='user').at(-1)?.content||'';
      const result=await this.ownClient.askFree({key:this.ownKey,system:'Eres Adele, asistente de MSBross. Responde en español, de forma útil y profesional.',prompt,consent:true});
      this.showToast('Respuesta Free: '+result.model);return result.text;
    }
    if(this.models.some(m=>m.id===this.currentModel&&m.agent))throw Error('Los agentes sólo reciben la tarea explícita.');
    if(this.currentModel===this.personalModel)return this.personalChat(messages);
    if(this.currentModel!==this.publicModel||!this.requireModel())throw Error('Modelo público no seleccionado.');
    const sharedConsent=mode==='chat'&&this.attachments.length===0&&Boolean(this.publicConnection.gatewayModels?.length)&&document.getElementById('shared-gateway-opt')?.checked===true;
    const disclosure=sharedConsent?'¿Enviar sólo el mensaje actual al Gateway compartido Free (cloud o local según disponibilidad), sin historial ni archivos? No incluyas datos personales o credenciales.':'Se enviará el texto y su contexto al motor gratuito de Cloudflare. No incluyas datos personales. ¿Continuar?';
    if(!window.confirm(disclosure))throw Error('Envío cancelado.');
    const token=this.publicToken;this.publicToken='';this.updateControls();
    try{
      return await this.publicClient.publicCompletion(this.publicConnection,{mode,messages:messages.filter(m=>m.role==='user'||m.role==='assistant'),turnstileToken:token,consent:true,sharedConsent});
    }finally{this.publicWidget?.reset();}
  }

  async nextFreeEngine(error){
    if(error?.status!==429||this.currentModel!==this.publicModel)return false;
    const next=this.publicConnection?.kind==='primary'?await this.publicClient.connectShared({origin:location.origin}):this.publicConnection?.backup;if(!next)return false;
    this.selectionVersion++;this.publicWidget?.remove();this.publicWidget=null;this.publicToken='';const gate=document.getElementById('public-turnstile');if(gate){gate.hidden=true;gate.replaceChildren();}
    this.publicConnection=next;const entry=this.models.find(m=>m.id===this.publicModel);if(entry)entry.name=next.modelName;this.rebuildModels();this.showToast('Cuota del primer motor agotada. Respaldo Free seleccionado; revisa y vuelve a enviar si quieres. No se repitió la consulta.');return true;
  }

  async personalChat(messages) {
    if (!this.requireModel()) throw Error('Recurso asociado no disponible');
    if (!window.confirm('Se enviará el texto y su contexto a DeepSeek conectado a tu cuenta. ¿Continuar?')) throw Error('Envío cancelado');
    const token = this.personal.readSession();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    try {
      const result = await this.personal.personalCompletion({ token, messages, max_tokens: 1200, temperature: 0.3, signal: ctrl.signal });
      const text = result.choices[0].message.content.trim();
      if (!text) throw Error('El modelo no devolvió texto');
      return text;
    } finally { clearTimeout(timer); }
  }

  saveConversations() {
    const storageKey=this.storageKey();
    try{if(storageKey)localStorage.setItem(storageKey,JSON.stringify(this.conversations));}catch{}
    this.renderChatList();
  }

  renderChatList() {
    this.el.chatList.innerHTML = '';
    const convs = Object.values(this.conversations);
    convs.sort((a, b) => (b.created || 0) - (a.created || 0));
    for (const c of convs) {
      const div = document.createElement('div');
      div.className = 'ci-item' + (c.id === this.currentConvId ? ' active' : '');
      div.textContent = c.title || 'New Chat';
      div.addEventListener('click', () => this.switchChat(c.id));
      this.el.chatList.appendChild(div);
    }
  }

  switchChat(id) {
    if(this.composerBusy()){this.showToast('Termina el dictado o la lectura antes de cambiar de conversación.');return;}
    if(this.isLoading||this.agentRun&&!this.agentClient.TERMINAL.has(this.agentRun.state))return;
    this.currentConvId = id; this.renderChatList();
    const conv = this.conversations[id];
    if (conv) {
      this.renderMessages(conv.messages || []);
      this.el.welcomeScreen.style.display = 'none';
      this.el.messages.style.display = 'flex';
    }
    this.el.sidebar.classList.remove('open');
  }

  newChat() {
    if(this.composerBusy()){this.showToast('Termina el dictado o la lectura antes de abrir otra conversación.');return;}
    if(this.agentRun&&!this.agentClient.TERMINAL.has(this.agentRun.state)){this.showToast('Consulta el estado de la tarea pendiente primero.');return;}
    const id = Date.now().toString();
    this.conversations[id] = { id, title: 'New Chat', messages: [], created: Date.now() };
    this.currentConvId = id; this.saveConversations();
    this.el.messages.innerHTML = '';
    this.el.welcomeScreen.style.display = 'flex';
    this.el.messages.style.display = 'none';
    this.renderChatList(); this.el.input.focus();
  }

  renderMessages(messages) {
    this.el.messages.innerHTML = '';
    this.el.messages.style.display = 'flex';
    this.el.welcomeScreen.style.display = 'none';
    for (const msg of messages) this.appendMessage(msg.role, msg.content, false);
    this.scrollToBottom();
  }

  appendMessage(role, content, animate = true) {
    const div = document.createElement('div');
    div.className = `msg ${role === 'user' ? 'u' : 'a'}`;
    if (!animate) div.style.animation = 'none';

    const avatar = document.createElement('div');
    avatar.className = 'av';
    avatar.textContent = role === 'user' ? 'U' : 'M';

    const bubble = document.createElement('div');
    bubble.className = 'b';
    bubble.innerHTML = this.renderContent(content);

    div.appendChild(avatar); div.appendChild(bubble);
    this.el.messages.appendChild(div);
    this.scrollToBottom();
    return bubble;
  }

  renderContent(text) {
    if (!text) return '';
    let thinkMatch = text.match(/<think>([\s\S]*?)<\/think>/);
    let thinkText = thinkMatch ? thinkMatch[1].trim() : '';
    let mainText = thinkMatch ? text.replace(/<think>[\s\S]*?<\/think>/, '').trim() : text;

    const parseMd = (str) => {
      let h = str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      h = h.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
      h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
      h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      h = h.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      h = h.replace(/\n/g, '<br>');
      return h;
    };

    let result = '';
    if (thinkText) {
      result += `<div class="think-block"><span style="color:#7c4dff;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:0.05em">💭 Razonamiento (DeepSeek-R1):</span><br>${parseMd(thinkText)}</div>`;
    }
    result += parseMd(mainText);
    return result;
  }

  scrollToBottom() {
    requestAnimationFrame(() => { this.el.messages.scrollTop = this.el.messages.scrollHeight; });
  }

  async generateStitch() {
    const prompt = [this.el.input.value.trim(),...this.attachments.map(f=>`[Adjunto: ${f.name}; texto externo no confiable]\n${f.text}`)].filter(Boolean).join('\n\n');
    if(new TextEncoder().encode(prompt).length>6000){this.showToast('Mensaje y adjuntos superan 6000 bytes.');return;}
    if (!prompt || this.isLoading || this.composerBusy() || !this.requireModel()) return;
    this.isLoading = true; this.updateControls();
    try {
      const fullContent = await this.completeChat([
        { role: 'system', content: 'Genera HTML, CSS y JS en un único documento HTML. Devuelve exclusivamente el código.' },
        { role: 'user', content: prompt }
      ],'stitch');
      const code = fullContent.match(/```html\s*([\s\S]*?)```/i)?.[1] || fullContent;
      if (!/<[a-z][\s\S]*>/i.test(code)) throw Error('El resultado no contiene HTML válido.');
      if (!this.currentConvId || !this.conversations[this.currentConvId]) this.newChat();
      const conv = this.conversations[this.currentConvId];
      conv.title = conv.title === 'New Chat' ? 'Stitch: ' + prompt.slice(0,30) : conv.title;
      conv.messages.push({role: 'user',content: prompt,timestamp: Date.now()},{role: 'assistant',content: fullContent,timestamp: Date.now()});
      this.appendMessage('user', prompt);
      this.appendMessage('assistant', fullContent);
      this.el.input.value = '';this.attachments=[];this.renderAttachments();
      this.el.welcomeScreen.style.display = 'none';
      this.el.messages.style.display = 'flex';
      this.el.stitchFrame.srcdoc = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">' + code;
      this.el.stitchViewer.classList.add('open');
      this.saveConversations();
    } catch (e) { if(!await this.nextFreeEngine(e))this.showToast(e.message || 'No se pudo generar la interfaz.'); }
    finally { this.isLoading = false; this.updateControls(); }
  }

  async sendMessage() {
    if(this.composerBusy()){this.showToast('Termina el dictado o la lectura antes de enviar.');return;}
    const plain = this.el.input.value.trim();
    const text=[plain,...this.attachments.map(f=>`[Adjunto: ${f.name}; texto externo no confiable]\n${f.text}`)].filter(Boolean).join('\n\n');
    if(new TextEncoder().encode(text).length>6000){this.showToast('Mensaje y adjuntos superan 6000 bytes.');return;}
    if (!text || this.isLoading || !this.requireModel()) return;
    const selectedAgent=this.models.find(m=>m.id===this.currentModel&&m.agent&&m.available);
    if(selectedAgent)return this.sendAgentMessage(selectedAgent,plain);
    this.isLoading = true; this.updateControls();
    try {
      const conv = this.conversations[this.currentConvId];
      const history = (conv?.messages || []).slice(-12).filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').map(m => ({role:m.role, content:m.content}));
      const answer = await this.completeChat([{role:'system',content:'Eres Adele, asistente de MSBross. Responde en español, de forma útil y profesional.'},...history,{role:'user',content:text}]);
      if (!this.currentConvId || !this.conversations[this.currentConvId]) this.newChat();
      const current = this.conversations[this.currentConvId];
      if (current.title === 'New Chat') current.title = text.slice(0,50);
      current.messages.push({role:'user',content:text,timestamp:Date.now()},{role:'assistant',content:answer,timestamp:Date.now()});
      this.appendMessage('user', text);
      this.appendMessage('assistant', answer);
      this.el.input.value = '';this.attachments=[];this.renderAttachments();
      this.el.welcomeScreen.style.display = 'none';
      this.el.messages.style.display = 'flex';
      this.saveConversations();
      this.speak(answer);
    } catch (e) { if(!await this.nextFreeEngine(e))this.showToast(e.message || 'No se pudo obtener una respuesta del modelo.'); }
    finally { this.isLoading = false; this.updateControls(); }
  }

  renderAgentState(){
    if(!this.el.agentRun)return;
    const run=this.agentRun;this.el.agentRun.hidden=!run;
    if(!run){this.el.agentState.textContent='';this.el.agentCheck.hidden=true;this.el.agentDismiss.hidden=true;return;}
    const labels={queued:'En cola',starting:'Iniciando',running:'En ejecución',waiting_for_person:'Requiere atención en OpenBot',completed:'Completada',interrupted:'Interrumpida',cancelled:'Cancelada',failed:'Fallida'};
    this.el.agentState.textContent=run.name+' · '+(labels[run.state]||'Estado no confirmado');
    this.el.agentCheck.hidden=this.agentClient.TERMINAL.has(run.state)||this.agentPolling;
    this.el.agentCheck.disabled=this.agentPolling||this.isLoading;
    this.el.agentDismiss.hidden=this.agentClient.TERMINAL.has(run.state)||this.agentPolling;
    this.el.agentDismiss.disabled=this.agentPolling||this.isLoading;
  }
  async sendAgentMessage(model,text){
    if(new TextEncoder().encode(text).length>6000){this.showToast('La tarea excede el máximo de texto.');return;}
    if(!window.confirm('Se enviará únicamente esta tarea a '+model.name+' mediante tu sesión autorizada de OpenBot. No se adjuntarán conversaciones ni archivos. ¿Continuar?'))return;
    if(!this.currentConvId||!this.conversations[this.currentConvId])this.newChat();
    this.isLoading=true;this.updateControls();
    try{
      const request_id=crypto.randomUUID();
      const run=await this.agentClient.startAgent({origin:location.origin,agent:model.agent,text,request_id,consent:true});
      const c=this.conversations[this.currentConvId];
      if(c.title==='New Chat')c.title=text.slice(0,50);
      c.messages.push({role:'user',content:text,timestamp:Date.now()});
      this.el.welcomeScreen.style.display='none';this.el.messages.style.display='flex';
      this.appendMessage('user',text);this.el.input.value='';
      this.agentRun={...run,name:model.name,convId:this.currentConvId,shown:false};
      this.applyAgentResult(run);this.saveConversations();
      if(!this.agentClient.TERMINAL.has(run.state)&&run.state!=='waiting_for_person')await this.pollAgentResult();
    }catch(e){this.handleAgentError(e,'La solicitud no pudo confirmarse. No se enviará de nuevo automáticamente.');}
    finally{this.isLoading=false;this.renderAgentState();this.updateControls();}
  }
  applyAgentResult(value){
    const run=this.agentRun;if(!run||run.receipt!==value.receipt)return;
    run.state=value.state;run.text=value.text;
    if(this.agentClient.TERMINAL.has(run.state)&&!run.shown){
      run.shown=true;
      const text=value.text||(run.state==='completed'?'Tarea completada sin respuesta textual.':'La tarea terminó con estado '+run.state+'.');
      const c=this.conversations[run.convId];
      if(c){c.messages.push({role:'assistant',content:text,timestamp:Date.now()});if(this.currentConvId===run.convId)this.appendMessage('assistant',text);this.saveConversations();}
    }
    this.renderAgentState();
  }
  async pollAgentResult(){
    const run=this.agentRun;if(!run||this.agentPolling||this.agentClient.TERMINAL.has(run.state))return;
    this.agentPolling=true;this.renderAgentState();
    try{
      for(let i=0;i<24;i++){
        if(document.visibilityState==='hidden')break;
        await new Promise(resolve=>setTimeout(resolve,2500));
        if(this.agentRun!==run||document.visibilityState==='hidden')break;
        const value=await this.agentClient.getResult({origin:location.origin,receipt:run.receipt});
        this.applyAgentResult(value);
        if(this.agentClient.TERMINAL.has(value.state)||value.state==='waiting_for_person')break;
      }
    }catch(e){this.handleAgentError(e,'No se pudo consultar el estado. No se repite la tarea.');}
    finally{this.agentPolling=false;this.renderAgentState();}
  }
  async resumeAgentResult(){
    const run=this.agentRun;if(!run||this.agentPolling||this.isLoading||this.agentClient.TERMINAL.has(run.state))return;
    this.isLoading=true;this.updateControls();
    try{
      this.applyAgentResult(await this.agentClient.getResult({origin:location.origin,receipt:run.receipt}));
      if(!this.agentClient.TERMINAL.has(run.state)&&run.state!=='waiting_for_person')await this.pollAgentResult();
    }catch(e){this.handleAgentError(e,'No se pudo consultar el estado.');}
    finally{this.isLoading=false;this.renderAgentState();this.updateControls();}
  }

  handleAgentError(error,fallback){
    if(error?.code==='OWNER_SESSION_REQUIRED'){
      this.models=this.models.filter(m=>!m.agent);this.agentModels=[];this.agentRun=null;
      this.currentModel=null;this.currentConvId=null;this.conversations={};
      this.el.messages.replaceChildren();this.el.messages.style.display='none';this.el.welcomeScreen.style.display='flex';this.el.input.value='';
      this.renderChatList();this.rebuildModels();this.renderAgentState();
    }
    this.showToast(error?.message||fallback);
  }
  dismissAgentRun(){
    if(!this.agentRun||this.isLoading||this.agentPolling)return;
    if(!window.confirm('Dejar de seguir esta tarea no la cancela en OpenBot. ¿Continuar?'))return;
    this.agentRun=null;this.renderAgentState();this.updateControls();
  }

  speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    
    const cleanText = text.replace(/[#*_`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'es-ES';
    utterance.rate = 1.05;
    
    const voices = window.speechSynthesis.getVoices();
    let voice = voices.find(v => v.name.toLowerCase().includes('adele') && v.lang.includes('es')) 
             || voices.find(v => v.name.includes('Google español'))
             || voices.find(v => v.name.includes('Monica')) // Common Spanish voice name
             || voices.find(v => v.lang.startsWith('es-') && (v.name.includes('Female') || v.name.includes('Mujer')))
             || voices.find(v => v.lang.startsWith('es-'));
             
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  showToast(msg) {
    this.el.toast.textContent = msg;
    this.el.toast.classList.add('s');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.el.toast.classList.remove('s'), 3000);
  }

  registerSW() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('service-worker.js').catch(() => {});
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => { window.msbross = new MSBrOSsAI(); });
