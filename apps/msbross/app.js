'use strict';

class MSBrOSsAI {
  constructor() {
    this.models = [];
    this.currentModel = null;
    this.backendReady = false;
    this.personal = null;
    this.personalModel = 'personal/deepseek';
    this.publicModel = 'public/llama-3.3';
    this.publicConnection = null;
    this.publicClient = null;
    this.publicToken = '';
    this.publicWidget = null;
    this.selectionVersion = 0;
    this.conversations = {};
    this.currentConvId = null;
    this.isLoading = false;
    this.init();
  }

  async init() {
    this.cacheDOM();
    this.bindEvents();
    await this.loadModels();
    this.loadCachedConversations();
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
    };
  }

  bindEvents() {
    this.el.sendBtn.addEventListener('click', () => this.sendMessage());
    this.el.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.sendMessage(); }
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
    this.el.modelSelect.addEventListener('change', (e) => this.switchModel(e.target.value || null));
    document.addEventListener('msbross-send', (e) => { this.el.input.value = e.detail.text; this.sendMessage(); });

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
      fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
          this.showToast(`📎 ${fileInput.files.length} archivo(s) seleccionado(s)`);
        }
      });
    }
  }

  initVoice() {
    const btn = document.getElementById('voice-btn');
    const attach = document.getElementById('file-btn');
    if (attach) { attach.disabled = true; attach.title = 'Adjuntos no disponibles en el chat personal de texto'; }
    if (!btn) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { btn.disabled = true; btn.title = 'Dictado no disponible en este navegador'; return; }
    const rec = new SR();
    rec.lang = 'es-ES'; rec.continuous = false; rec.interimResults = true;
    let active = false;
    rec.onresult = e => {
      let text = '';
      for (let i=0; i<e.results.length; i++) text += e.results[i][0].transcript;
      this.el.input.value = text;
    };
    rec.onend = () => {active=false; btn.classList.remove('rec');};
    rec.onerror = () => {active=false; btn.classList.remove('rec'); this.showToast('Dictado no disponible');};
    btn.addEventListener('click', () => {
      if (active) { rec.stop(); return; }
      try { rec.start(); active=true; btn.classList.add('rec'); }
      catch { this.showToast('No se pudo iniciar el dictado'); }
    });
  }

  async loadModels() {
    this.models = [];
    // Public gateway is separate from the owner-only connection, disabled until deployed.
    const endpoint = document.querySelector('meta[name="msbross-public-chat-endpoint"]')?.content;
    if(endpoint){
      try {
        this.publicClient = await import('./public-chat-client.mjs');
        this.publicConnection = await this.publicClient.connectPublic({endpoint,origin:location.origin});
        if(this.publicConnection) this.models.push({id:this.publicModel,name:'Llama 3.3 70B público',provider:'Cloudflare Workers Free',free:true});
      } catch { this.publicConnection=null; }
    }
    const link = document.getElementById('personal-access');
    if (location.origin === 'https://manuelalvarez.dev') {
      if (link) { link.href = '../personal-ai/'; link.textContent = 'Activar sesión personal'; }
      try {
        this.personal = await import('../personal-ai/client.mjs');
        const token = this.personal.readSession();
        if (token) {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 5000);
          try {
            await this.personal.verifySession(token, fetch, ctrl.signal);
            this.models.push({ id: this.personalModel, name: 'DeepSeek personal (selección explícita)', provider: 'Sesión personal', free: true });
          } finally { clearTimeout(timer); }
        }
      } catch (e) { this.personal = null; console.warn('Personal session unavailable'); }
    }
    // Populate hidden native select (for sendMessage compatibility)
    this.el.modelSelect.innerHTML = '<option value="">Seleccionar modelo</option>';
    for (const m of this.models) {
      const opt = document.createElement('option');
      opt.value = m.id; opt.textContent = m.name;
      this.el.modelSelect.appendChild(opt);
    }
    this.currentModel = null;
    this.el.modelSelect.value = this.currentModel || '';
    // Build visual custom picker
    this.initPicker(this.models);
    this.el.statusBadge.textContent = this.publicConnection ? 'IA PÚBLICA DISPONIBLE · selecciona el modelo' : this.models.length ? 'SESIÓN PERSONAL DISPONIBLE · elige el modelo' : 'BACKEND PÚBLICO NO DISPONIBLE';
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
        opt.innerHTML = `<span>${m.name}</span>${m.free ? '<span class="mp-free">✦ gratis</span>' : ''}`;
        opt.addEventListener('click', () => {
          if(this.isLoading) return;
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
    label.textContent = models.length ? 'Seleccionar modelo' : 'Sin modelos conectados';

    // Toggle open/close
    current.addEventListener('click', (e) => {
      e.stopPropagation();
      if (models.length) picker.classList.toggle('open');
    });
    document.addEventListener('click', () => picker.classList.remove('open'));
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
    if(this.isLoading||(this.currentModel===model&&!(model===this.publicModel&&!this.publicWidget)))return;
    const version=++this.selectionVersion;
    this.publicWidget?.remove();this.publicWidget=null;this.publicToken='';
    const gate=document.getElementById('public-turnstile');
    if(gate){gate.hidden=true;gate.replaceChildren();}
    this.currentModel=this.models.some(m=>m.id===model)?model:null;
    this.currentConvId=null;this.el.messages.replaceChildren();
    this.el.input.value='';this.el.messages.style.display='none';this.el.welcomeScreen.style.display='flex';
    this.loadCachedConversations();this.updateControls();
    if(this.currentModel===this.publicModel&&this.publicConnection&&gate){
      gate.hidden=false;
      try{
        const widget=await this.publicClient.renderPublicChallenge(gate,this.publicConnection.sitekey,
          token=>{if(version===this.selectionVersion){this.publicToken=token;this.updateControls();}},
          ()=>this.showToast('Verificación pública no disponible; vuelve a elegir el modelo.'));
        if(version===this.selectionVersion){this.publicWidget=widget;}
        else widget.remove();
      }catch(e){if(version===this.selectionVersion)this.showToast(e.message||'Verificación pública no disponible.');}
    }
  }
  updateControls() {
    const ready = this.currentModel === this.personalModel
      ? location.origin==='https://manuelalvarez.dev'&&Boolean(this.personal?.readSession())
      : this.currentModel===this.publicModel&&Boolean(this.publicConnection&&this.publicToken);
    this.el.sendBtn.disabled = this.isLoading || !ready;
    if (this.el.stitchBtn) this.el.stitchBtn.disabled = this.isLoading || !ready;
  }
  requireModel() {
    if (location.origin === 'https://manuelalvarez.dev' && this.currentModel === this.personalModel && this.personal?.readSession()) return true;
    if(this.currentModel===this.publicModel&&this.publicConnection&&this.publicToken)return true;
    this.showToast('Selecciona un modelo autorizado. Para la IA pública, completa la verificación. No se ha enviado ninguna solicitud.');
    return false;
  }
  async completeChat(messages,mode='chat') {
    if(this.currentModel===this.personalModel)return this.personalChat(messages);
    if(this.currentModel!==this.publicModel||!this.requireModel())throw Error('Modelo público no seleccionado.');
    if(!window.confirm('Se enviará el texto y su contexto a la IA pública de Cloudflare. No incluyas datos personales. ¿Continuar?'))throw Error('Envío cancelado.');
    const token=this.publicToken;this.publicToken='';this.updateControls();
    try{
      return await this.publicClient.publicCompletion(this.publicConnection,{mode,messages:messages.filter(m=>m.role==='user'||m.role==='assistant'),turnstileToken:token,consent:true});
    }finally{this.publicWidget?.reset();}
  }

  async personalChat(messages) {
    if (!this.requireModel()) throw Error('Modelo personal no seleccionado');
    if (!window.confirm('Se enviará el texto y su contexto a tu IA personal DeepSeek. ¿Continuar?')) throw Error('Envío cancelado');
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
    if(this.isLoading)return;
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
    const prompt = this.el.input.value.trim();
    if (!prompt || this.isLoading || !this.requireModel()) return;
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
      this.el.input.value = '';
      this.el.welcomeScreen.style.display = 'none';
      this.el.messages.style.display = 'flex';
      this.el.stitchFrame.srcdoc = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">' + code;
      this.el.stitchViewer.classList.add('open');
      this.saveConversations();
    } catch (e) { this.showToast(e.message || 'No se pudo generar la interfaz.'); }
    finally { this.isLoading = false; this.updateControls(); }
  }

  async sendMessage() {
    const text = this.el.input.value.trim();
    if (!text || this.isLoading || !this.requireModel()) return;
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
      this.el.input.value = '';
      this.el.welcomeScreen.style.display = 'none';
      this.el.messages.style.display = 'flex';
      this.saveConversations();
      this.speak(answer);
    } catch (e) { this.showToast(e.message || 'No se pudo obtener una respuesta del modelo.'); }
    finally { this.isLoading = false; this.updateControls(); }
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
