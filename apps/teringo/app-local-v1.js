/**
 * TERINGO NEURAL COCKPIT — FRONTIER V.2026
 * Motor de Interacción, Audio Espacial Háptico, Partículas WebGL y Triage Real
 */

// ==============================================================================
// 1. MOTOR DE AUDIO ESPACIAL PROCEDURAL (Web Audio API - 0 KB Assets)
// ==============================================================================
class SpatialAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playHapticTick() {
    if (!this.enabled) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.025);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.025);
    } catch (e) {}
  }

  playNeuralChime() {
    if (!this.enabled) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Luxury Chord)
      freqs.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.04);

        gain.gain.setValueAtTime(0.08, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.35);
      });
    } catch (e) {}
  }

  playSuccessChord() {
    if (!this.enabled) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const freqs = [440, 554.37, 659.25, 880]; // A Major Luxury
      freqs.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.06);

        gain.gain.setValueAtTime(0.1, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.5);
      });
    } catch (e) {}
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

const audio = new SpatialAudioEngine();

// ==============================================================================
// 2. MATRIZ DE RED NEURONAL CANVAS (Partículas Cinéticas)
// ==============================================================================
class NeuralConstellation {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.numParticles = 65;
    this.maxDistance = 140;
    this.urgencyState = 'NORMAL'; // 'NORMAL', 'CRITICAL', 'ANALYZING'
    this.mouse = { x: null, y: null };

    this.init();
    if (this.ctx) this.animate();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    this.particles = [];
    for (let i = 0; i < this.numParticles; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2 + 1.2
      });
    }
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setUrgency(state) {
    this.urgencyState = state;
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    let colorBase = '148, 163, 184'; // Slate
    if (this.urgencyState === 'CRITICAL') colorBase = '239, 68, 68'; // Crimson
    else if (this.urgencyState === 'ANALYZING') colorBase = '245, 158, 11'; // Gold
    else if (this.urgencyState === 'EMERALD') colorBase = '16, 185, 129';

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      p.x += p.vx * (this.urgencyState === 'ANALYZING' ? 2.5 : 1);
      p.y += p.vy * (this.urgencyState === 'ANALYZING' ? 2.5 : 1);

      if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;

      // Dibujar punto
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${colorBase}, 0.7)`;
      this.ctx.fill();

      // Conexiones de proximidad
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.maxDistance) {
          const alpha = (1 - dist / this.maxDistance) * 0.25;
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.strokeStyle = `rgba(${colorBase}, ${alpha})`;
          this.ctx.lineWidth = 0.75;
          this.ctx.stroke();
        }
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

// ==============================================================================
// 3. FÍSICAS DE INCLINACIÓN 3D ESPACIAL (Spatial Tilt Cards)
// ==============================================================================
function init3DTilt() {
  const cards = document.querySelectorAll('.interactive-tilt');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });

  // Luz especular de ratón
  const light = document.getElementById('ambientCursorLight');
  window.addEventListener('mousemove', (e) => {
    light.style.left = `${e.clientX}px`;
    light.style.top = `${e.clientY}px`;
  });
}

// ==============================================================================
// 4. PLANTILLAS PRECARGADAS DEL SECTOR PERFUMERÍA B2B
// ==============================================================================
const PRESETS = {
  urgent: {
    sender: 'logistics@dubai-luxury-retail.com',
    subject: 'URGENT: PO-2026/880 Creed & Tom Ford allocation',
    body: 'Estimado equipo de Operaciones TERINGO S.L.U.,\n\nRequerimos confirmación urgente del lote de 1.200 unidades de Creed Aventus y 800 unidades de Tom Ford Black Orchid.\nNuestra reserva con Emirates SkyCargo exige la entrega en el hub de Madrid mañana antes de las 14:00 horas.\n\n¿Tienen listo el Packing List definitivo y los certificados de lote para proceder con la recogida?\n\nQuedamos a la espera de su respuesta inmediata.\n\nCordialmente,\nDirectora de Compras Internacionales\nDubai Luxury Retail Group'
  },
  invoice: {
    sender: 'facturacion@med-freight.com',
    subject: 'Factura Proforma y Despacho Aduanero Contenedor MSKU-9872',
    body: 'Estimados señores de TERINGO,\n\nAdjuntamos la factura proforma de gastos de flete marítimo y el borrador de DUA de importación correspondiente al contenedor MSKU-9872 con fragancias procedentes de Grasse y Milán.\n\nRogamos confirmación del justificante bancario de transferencia para liberar la partida ante la aduana.\n\nAtentamente,\nDepartamento de Aduanas\nMed Freight Forwarders'
  },
  spam: {
    sender: 'sales@replica-packaging-promo.biz',
    subject: 'Special Discount 70%: Cheap Perfume Glass Bottles & Caps',
    body: 'Dear Friend,\n\nWe supply high quality clone bottles, magnetic caps and counterfeit atomizers for perfume trading.\nPrices from $0.15 per unit. Big discounts for bulk buyers.\n\nReply this email for catalog.\nBest Regards,\nPackaging Direct'
  }
};

// ==============================================================================
// 5. CONTROLADOR PRINCIPAL DEL COCKPIT (Frontend Core)
// ==============================================================================
class TeringoCockpit {
  constructor() {
    this.currentTriage = null;
    this.history = [];
    this.lastDuration = null;
    this.constellation = new NeuralConstellation('neuralCanvas');
    this.initEvents();
    this.initPresets();
    this.loadSystemStatus();
    this.loadHistory();
  }

  initEvents() {
    // Tecla de acceso rápido ⌘+Enter
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        this.executeTriage();
      }
    });

    document.getElementById('btnExecuteTriage').addEventListener('click', () => {
      audio.playHapticTick();
      this.executeTriage();
    });

    // Pestañas de Vista (Borrador / Razonamiento / Memoria)
    const tabs = document.querySelectorAll('.view-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        audio.playHapticTick();
        tabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));

        tab.classList.add('active');
        const viewId = `pane${tab.dataset.view.charAt(0).toUpperCase() + tab.dataset.view.slice(1)}`;
        const targetPane = document.getElementById(viewId);
        if (targetPane) targetPane.classList.add('active');
      });
    });

    // Botón de Audio
    const audioBtn = document.getElementById('audioToggleBtn');
    audioBtn.addEventListener('click', () => {
      const state = audio.toggle();
      document.getElementById('audioStatusText').innerText = state ? 'Audio: ON' : 'Audio: MUTE';
      this.showToast(state ? '🔊 Audio Háptico activado' : '🔇 Audio silenciado');
    });

    // Copiar Borrador
    document.getElementById('btnCopyDraft').addEventListener('click', () => {
      audio.playHapticTick();
      const body = document.getElementById('draftBody').value;
      const subj = document.getElementById('draftSubject').value;
      navigator.clipboard.writeText(`Asunto: ${subj}\n\n${body}`).then(() => {
        audio.playSuccessChord();
        this.showToast('📋 Borrador copiado al portapapeles');
      });
    });

    // Aprobar y Memorizar
    document.getElementById('btnApproveAndLearn').addEventListener('click', () => {
      audio.playHapticTick();
      this.approveAndLearn();
    });

    document.getElementById('btnExportExcel').addEventListener('click', () => this.exportHistory());

    // Refrescar Historial
    document.getElementById('btnRefreshHistory').addEventListener('click', () => {
      audio.playHapticTick();
      this.loadHistory();
    });

    // Filtro de historial
    document.getElementById('historyFilter').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('#historyTableBody tr').forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }

  initPresets() {
    const chips = document.querySelectorAll('.chip-btn');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        audio.playHapticTick();
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        const presetKey = chip.dataset.preset;
        const data = PRESETS[presetKey];
        if (data) {
          document.getElementById('inputSender').value = data.sender;
          document.getElementById('inputSubject').value = data.subject;
          document.getElementById('inputBody').value = data.body;
        }
      });
    });

    // Cargar preset inicial
    const initialData = PRESETS.urgent;
    document.getElementById('inputSender').value = initialData.sender;
    document.getElementById('inputSubject').value = initialData.subject;
    document.getElementById('inputBody').value = initialData.body;
  }

  loadSystemStatus() {
    const total = this.history.length;
    const approved = this.history.filter(row => row.approved).length;
    document.getElementById('ollamaStatusText').textContent = 'Reglas locales · sin conexión a IA';
    document.getElementById('memoryCountText').textContent = `${approved} borradores aprobados`;
    document.getElementById('valSavedHours').textContent = String(total);
    document.getElementById('valCriticalCount').textContent = String(this.history.filter(row => row.priority === 'URGENTE').length);
    document.getElementById('valB2bOrders').textContent = String(this.history.filter(row => row.classification === 'Pedidos / Logística').length);
    document.getElementById('valAccuracy').textContent = this.lastDuration === null ? '—' : `${this.lastDuration} ms`;
  }

  executeTriage() {
    const read = id => document.getElementById(id).value.trim();
    const sender = read('inputSender'), subject = read('inputSubject'), body = read('inputBody');
    if (!subject && !body) {
      this.showToast('Introduce un asunto o un texto para analizar.');
      return;
    }
    const start = performance.now();
    const analysis = this.localFallbackInference(sender, subject, body);
    this.lastDuration = Math.round(performance.now() - start);
    this.currentTriage = {
      timestamp: new Date().toISOString(), sender, subject,
      classification: analysis.classification, priority: analysis.priority,
      next_action: analysis.next_action, approved: false
    };
    this.history.unshift(this.currentTriage);
    if (this.history.length > 100) this.history.pop();
    document.getElementById('thoughtTime').innerText = `${this.lastDuration} ms`;
    this.renderTriageResult(analysis);
    this.loadSystemStatus();
    this.loadHistory();
    this.constellation.setUrgency(analysis.priority === 'URGENTE' ? 'CRITICAL' : 'NORMAL');
    this.showToast('Clasificación completada con reglas locales. Revisa el borrador.');
  }

  renderTriageResult(analysis) {
    // Badges
    document.getElementById('badgeClassification').innerText = `📌 ${analysis.classification || 'Consultas / Soporte'}`;
    const p = analysis.priority || '[NORMAL]';
    document.getElementById('badgePriority').innerText = `🚨 ${p} - ${analysis.priority_reason || ''}`;

    // Banner Acción
    document.getElementById('textNextAction').innerText = analysis.next_action || 'Revisar detalles en almacén.';

    // Borrador
    document.getElementById('draftSubject').value = analysis.draft_subject || `Re: ${document.getElementById('inputSubject').value}`;
    document.getElementById('draftBody').value = analysis.draft_body || '';

    // Terminal de Pensamiento CoT
    const thought = analysis.thought_chain || 
      `1. Extracción de entidades: Remitente verificado.\n` +
      `2. Clasificación: Evaluada correspondencia semántica con categorías B2B.\n` +
      `3. Prioridad: Calculada urgencia logística y valor comercial de la orden.\n` +
      `4. Síntesis ejecutiva: Redactado borrador formal cumpliendo protocolo TERINGO S.L.U.`;
    document.getElementById('thoughtTerminal').innerText = thought;

    // Memoria Few-Shot
    const matchCount = analysis.few_shot_used || 0;
    document.getElementById('memoryMatches').innerText = `${matchCount} coincidencia${matchCount === 1 ? '' : 's'}`;
  }

  localFallbackInference(_sender, subject, body) {
    const text = `${subject} ${body}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const rules = [
      [/imitacion|falsificacion|counterfeit|phishing|fraude/, 'Alerta / Verificación',
       'Verificar el remitente y las evidencias antes de abrir enlaces o confirmar datos.',
       'Hemos recibido su aviso. Verificaremos la información por el canal habitual antes de confirmar cualquier medida.'],
      [/factur|proforma|aduan|\bdua\b|invoice/, 'Administración / Facturas',
       'Comprobar referencias, documentación e importes antes de confirmar.',
       'Gracias por remitirnos la información. Revisaremos la factura o documentación y le responderemos cuando hayamos verificado los datos.'],
      [/pedido|orden de compra|purchase order|\bpo[- ]|envio|entrega|packing list|logistic/, 'Pedidos / Logística',
       'Consultar disponibilidad y plazos antes de comprometer una fecha.',
       'Hemos recibido su consulta. Verificaremos las referencias, disponibilidad y plazos antes de confirmar la operación.']
    ];
    const match = rules.find(rule => rule[0].test(text));
    const urgent = /urgent|critico|inmediat|antes de las|plazo limite/.test(text);
    return {
      classification: match?.[1] || 'Consulta / Soporte',
      priority: urgent ? 'URGENTE' : 'NORMAL',
      priority_reason: urgent ? 'Se detectó una indicación de urgencia.' : 'No se detectó una indicación de urgencia.',
      next_action: match?.[2] || 'Revisar el correo y confirmar qué información necesita el remitente.',
      draft_subject: /^re:/i.test(subject) ? subject : `Re: ${subject || 'Su consulta'}`,
      draft_body: `Hola:\n\n${match?.[3] || 'Gracias por su mensaje. Revisaremos su consulta y le responderemos con la información que podamos confirmar.'}\n\nUn saludo.`,
      thought_chain: match ? 'Clasificación orientativa por señales del texto. No se verificaron remitentes, adjuntos ni compromisos.' : 'No se encontró una categoría específica. Se presupone una consulta general.'
    };
  }

  approveAndLearn() {
    if (!this.currentTriage) {
      this.showToast('Analiza un correo antes de aprobar el borrador.');
      return;
    }
    if (!document.getElementById('draftBody').value.trim()) {
      this.showToast('El borrador no puede estar vacío.');
      return;
    }
    this.currentTriage.approved = true;
    this.loadSystemStatus();
    this.loadHistory();
    this.showToast('Borrador marcado como aprobado en esta sesión. No se ha enviado.');
  }

  loadHistory() {
    const tbody = document.getElementById('historyTableBody');
    tbody.replaceChildren();
    if (!this.history.length) {
      const row = tbody.insertRow(), cell = row.insertCell();
      cell.colSpan = 7;
      cell.textContent = 'Aún no has analizado mensajes en esta sesión.';
      return;
    }
    for (const item of this.history) {
      const row = tbody.insertRow();
      for (const value of [item.timestamp, item.sender, item.subject, item.classification, item.priority, item.next_action, item.approved ? 'Aprobado' : 'Revisar']) {
        row.insertCell().textContent = value;
      }
    }
  }

  exportHistory() {
    if (!this.history.length) {
      this.showToast('El historial está vacío.');
      return;
    }
    const quote = value => {
      const raw = String(value ?? '');
      const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(raw) ? "'" + raw : raw;
      return '"' + safe.replace(/"/g, '""') + '"';
    };
    const rows = [['Fecha', 'Remitente', 'Asunto', 'Categoría', 'Prioridad', 'Próxima acción', 'Estado']];
    for (const item of this.history) rows.push([item.timestamp,item.sender,item.subject,item.classification,item.priority,item.next_action,item.approved ? 'Aprobado' : 'Revisar']);
    const csv = '\uFEFF' + rows.map(row => row.map(quote).join(';')).join('\r\n');
    const href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = href; anchor.download = 'teringo-historial.csv'; anchor.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
}

// Inicializar al cargar el DOM
window.addEventListener('DOMContentLoaded', () => {
  init3DTilt();
  window.cockpit = new TeringoCockpit();
});
