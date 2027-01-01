/**
 * app.js - Bootstrap principal de la PWA
 *
 * Responsabilidades:
 *   1. Registrar Service Worker (offline + install PWA)
 *   2. Conectar stateManager ↔ orchestrator ↔ UI
 *   3. Capturar eventos del DOM y delegarlos al orquestador
 *   4. Inicializar atajos de teclado e install prompt
 *
 * Orden de carga (imports en cascada):
 *   app.js → persistence → stateManager → agents → orchestrator → ui
 */

import { db as Persistence } from './persistence.js';
import { stateManager } from './stateManager.js';
import { agents } from './agents.js';
import { orchestrator, Orchestrator } from './orchestrator.js';
import { UI } from './ui.js';
import { mountPublicAssist } from './public-assist.mjs';

// ============================================================================
// ESTADO DE BOOTSTRAP
// ============================================================================

const bootstrap = {
  startedAt: Date.now(),
  swRegistered: false,
  workflowsRestored: 0,
  ready: false,
};

// ============================================================================
// SERVICE WORKER REGISTRATION
// ============================================================================

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    console.warn('[app] Service Workers no soportados en este navegador');
    return;
  }

  // Solo registrar en producción o localhost (evitar problemas en dev)
  const isProd = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!isProd) {
    console.info('[app] SW: saltando registro (entorno no seguro)');
    return;
  }

  try {
    const reg = await navigator.serviceWorker.register('./sw.js?v=1.2.1', {
      scope: './',
      updateViaCache: 'none', // siempre ir a red para el SW
    });

    bootstrap.swRegistered = true;
    console.info('[app] SW registrado, scope:', reg.scope);

    // Detectar updates
    reg.addEventListener('updatefound', () => {
      const newWorker = reg.installing;
      if (!newWorker) return;
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          UI.notify('Nueva versión disponible. Recarga para actualizar.', 'info', 8000);
        }
      });
    });

    // Limpiar caches antiguos en activation
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.info('[app] SW: nuevo controller activo');
    });
  } catch (err) {
    console.error('[app] SW registration failed:', err);
    UI.notify('Error registrando service worker', 'error');
  }
}

// ============================================================================
// WIRING: STATE → UI
// ============================================================================

function wireStateToUI() {
  stateManager.subscribe('agents:update', (data) => UI.renderAgentGrid(data));
  stateManager.subscribe('workflow:created', ({ workflow }) => {
    UI.appendLog({
      timestamp: Date.now(),
      level: 'info',
      source: 'orchestrator',
      message: `Workflow creado: ${workflow.workflowType}`,
    });
    UI.notify(`Nuevo workflow: ${workflow.query.slice(0, 60)}…`, 'info', 3000);
  });
  stateManager.subscribe('workflow:updated', (workflow) => {
    UI.renderWorkflowList(stateManager.getState('workflows'));
    UI.renderMetrics(stateManager.getState('workflows'));
    // Detectar estados terminales (workflow:complete/error no se emiten por stateManager)
    if (workflow.status === 'completed') {
      const dur = (workflow.completedAt ? new Date(workflow.completedAt) : new Date()) - new Date(workflow.startedAt);
      UI.notify(
        `Plan registrado en ${(dur / 1000).toFixed(1)}s (estructura ${((workflow.qualityScore || 0) * 100).toFixed(0)}%)`,
        'success'
      );
    } else if (workflow.status === 'failed') {
      UI.notify(`Workflow fallido: ${(workflow.errors || [])[0]?.message || 'error desconocido'}`, 'error', 0);
    }
  });
  stateManager.subscribe('workflow:checkpoint', checkpoint=>{
    const wf=stateManager.getWorkflow(checkpoint.workflowId);if(wf)UI.renderCheckpointTimeline({...wf,checkpoints:stateManager.getCheckpointsForWorkflow(wf.workflowId)});
  });
  stateManager.subscribe('orchestrator:node_started',({node})=>UI.updateDAGNode(node,'running'));
  stateManager.subscribe('orchestrator:node_completed',({node})=>UI.updateDAGNode(node,'completed'));
  stateManager.subscribe('approval:added',()=>UI.renderMetrics(stateManager.getState('workflows')));
  stateManager.subscribe('approval:updated',()=>UI.renderMetrics(stateManager.getState('workflows')));
  stateManager.subscribe('history:added',entry=>UI.appendLog({...entry,level:'info',source:'plan'}));
  stateManager.subscribe('workflow:log', (entry) => UI.appendLog(entry));
  stateManager.subscribe('workflow:complete', ({ workflow }) => {
    const dur = (workflow.completedAt || Date.now()) - workflow.startedAt;
    UI.notify(
      `Plan registrado en ${(dur / 1000).toFixed(1)}s (estructura ${((workflow.qualityScore || 0) * 100).toFixed(0)}%)`,
      workflow.status === 'completed' ? 'success' : 'warning'
    );
  });
  stateManager.subscribe('workflow:error', ({ workflow, error }) => {
    UI.notify(`Error en workflow: ${error.message || error}`, 'error', 0);
  });
  stateManager.subscribe('orchestrator:approval_required', (approval) => {
    UI.showHITLModal(approval, (decision) => {
      orchestrator.resolveApproval(approval.id, decision.type, decision.reason || decision.modifiedText || '');
    });
  });
  stateManager.subscribe('ui:theme-changed', (theme) => {
    const btn = document.querySelector('#btnThemeToggle span');
    if (btn) btn.textContent = theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '🖥️';
  });
}

// ============================================================================
// WIRING: UI → ORCHESTRATOR (HANDLERS)
// ============================================================================

function wireUIToOrchestrator() {
  // Modal de Nuevo Workflow
  const newWfBtn = document.getElementById('btnNewWorkflow');
  const newWfModal = document.getElementById('newWorkflowModal');
  const newWfForm = document.getElementById('newWorkflowForm');

  if (newWfBtn && newWfModal) {
    newWfBtn.addEventListener('click', () => {
      newWfModal.removeAttribute('hidden');
      newWfModal.hidden = false;
      const qInput = document.getElementById('workflowQuery');
      if (qInput) qInput.focus();
    });
  }

  if (newWfModal) {
    newWfModal.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => {
        newWfModal.setAttribute('hidden', '');
        newWfModal.hidden = true;
      });
    });
  }

  if (newWfForm) {
    newWfForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const qInput = document.getElementById('workflowQuery');
      const query = qInput ? qInput.value.trim() : '';
      const typeSelect = document.getElementById('workflowType');
      const workflowType = typeSelect ? typeSelect.value : 'custom';
      const maxIterInput = document.getElementById('workflowMaxIter');
      const maxIterations = maxIterInput ? parseInt(maxIterInput.value, 10) : 5;

      if (!query) {
        UI.notify('Por favor escribe un objetivo para el workflow', 'warning');
        return;
      }

      if (newWfModal) {
        newWfModal.setAttribute('hidden', '');
        newWfModal.hidden = true;
      }

      const dashNav = document.querySelector('.nav-item[data-view="dashboard"]');
      if (dashNav) dashNav.click();

      try {
        UI.notify(`Iniciando workflow: ${query.slice(0, 40)}...`, 'info');
        await orchestrator.startWorkflow({ query, workflowType, maxIterations });
      } catch (err) {
        UI.notify(`Error iniciando workflow: ${err.message}`, 'error');
      }
    });
  }

  // Dashboard quick submit bar
  const localConfig=()=>{const c=document.getElementById('ollama-consent');if(!c?.checked)return undefined;const endpoint=document.getElementById('ollama-endpoint').value,model=document.getElementById('ollama-model').value;c.checked=false;return {endpoint,model,consent:true};};
  const dashInput = document.getElementById('dashboardQueryInput');
  const dashSubmit = document.getElementById('dashboardQuerySubmit');
  if (dashSubmit && dashInput) {
    const runDash = async () => {
      const q = dashInput.value.trim();
      if (!q) {
        UI.notify('Escribe un objetivo para el plan', 'warning');
        return;
      }
      try {
        UI.notify(`Preparando plan: ${q.slice(0, 40)}...`, 'info');
        await orchestrator.startWorkflow({ query: q,ollama:localConfig() });
      } catch (err) {
        UI.notify(`Error: ${err.message}`, 'error');
      }
    };
    dashSubmit.addEventListener('click', runDash);
    dashInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runDash();
      }
    });
  }
  UI.handleSubmit = async () => {
    const input = document.querySelector('#query-input');
    if (!input) return;
    const query = input.value.trim();
    if (!query) {
      UI.notify('Por favor escribe una consulta', 'warning');
      return;
    }
    try {
      await orchestrator.startWorkflow({ query,ollama:localConfig() });
      input.value = '';
    } catch (err) {
      UI.notify(`No se pudo iniciar el workflow: ${err.message}`, 'error');
    }
  };

  UI.handlePause = (workflowId) => {
    if (workflowId) orchestrator.pauseWorkflow(workflowId);
    else {
      const running = Object.values(stateManager.getState('workflows')).find((w) => w.status === 'running');
      if (running) orchestrator.pauseWorkflow(running.workflowId);
    }
  };

  UI.handleResume = async (workflowId) => {
    try {
      await orchestrator.resumeWorkflow(workflowId);
      UI.notify('Revisa el estado del plan y las aprobaciones pendientes.', 'info', 2000);
    } catch (err) {
      UI.notify(`No se pudo reanudar: ${err.message}`, 'error');
    }
  };

  UI.handleReset = () => {
    if (!confirm('¿Seguro que quieres reiniciar el workflow actual? Se perderá el progreso.')) return;
    const running = Object.values(stateManager.getState('workflows')).find((w) => ['running', 'paused'].includes(w.status));
    if (running) orchestrator.cancelWorkflow(running.workflowId);
    UI.notify('Workflow reiniciado', 'info', 2000);
  };

  UI.handleTimeTravel = async (checkpointId) => {
    if (!confirm('¿Viajar a este checkpoint? El estado actual se perderá.')) return;
    try {
      // Buscar workflow activo (running o paused)
      const active = Object.values(stateManager.getState('workflows'))
        .find((w) => w.status === 'running' || w.status === 'paused');
      if (!active) { UI.notify('No hay workflow activo para time travel', 'warning'); return; }
      await orchestrator.timeTravel(active.workflowId, checkpointId);
      UI.notify('Time travel ejecutado', 'success', 2000);
    } catch (err) {
      UI.notify(`Time travel falló: ${err.message}`, 'error');
    }
  };

  // DOM listeners
  document.addEventListener('click', (e) => {
    if (e.target.closest('#submit-query')) UI.handleSubmit();
    if (e.target.closest('#pause-workflow')) UI.handlePause();
    if (e.target.closest('#reset-workflow')) UI.handleReset();
    if (e.target.closest('#btnThemeToggle')) {
      const themes = ['dark', 'light', 'auto'];
      const current = stateManager.getState('ui')?.theme || 'dark';
      const next = themes[(themes.indexOf(current) + 1) % themes.length];
      stateManager.setTheme(next);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.closest('#query-input') && !e.shiftKey) {
      e.preventDefault();
      UI.handleSubmit();
    }
  });
}

// ============================================================================
// KEYBOARD SHORTCUTS
// ============================================================================

function setupShortcuts() {
  UI.setupKeyboardShortcuts({
    submit: UI.handleSubmit,
    togglePause: () => {
      const wf = Object.values(stateManager.getState('workflows')).find((w) => w.status === 'running');
      if (wf) UI.handlePause(wf.workflowId);
    },
    reset: UI.handleReset,
    escape: () => {
      const modal = document.querySelector('.hitl--active');
      if (modal) modal.classList.remove('hitl--active');
    },
  });
}

// ============================================================================
// RESTORE PERSISTED STATE
// ============================================================================

async function restoreFromPersistence() {
  try {
    const workflows = await Persistence.getAll('workflows');
    if (workflows?.length) {
      workflows.forEach((wf) => stateManager.addWorkflow(wf));
      bootstrap.workflowsRestored = workflows.length;
      console.info(`[app] Restaurados ${workflows.length} workflows`);
    }
  } catch (err) {
    console.warn('[app] No se pudieron restaurar workflows:', err);
  }
}

// ============================================================================
// HEALTH CHECK
// ============================================================================

function showHealthCheck() {
  const elapsed = (performance.now() - bootstrap.startedAt).toFixed(1);
  const swStatus = bootstrap.swRegistered ? '✅' : '⏳';
  console.info(`[app] ✅ Salud OK — boot:${elapsed}ms sw:${swStatus} restored:${bootstrap.workflowsRestored}`);
}

// ============================================================================
// INIT
// ============================================================================

async function init() {
  const t0 = performance.now();
  try {
    // 0. Setup navegación entre vistas de inmediato
    UI.setupNavigation();
    window.orchestrator = orchestrator;
    window.stateManager = stateManager;
    window.UI = UI;

    // Poblar agentes en stateManager
    Object.values(agents).forEach((agent) => {
      stateManager.updateAgentStats(agent.id, {
        id: agent.id,
        name: agent.name,
        icon: agent.icon,
        description: agent.name === 'Research Agent' ? 'Extracción local de requisitos; sin búsqueda web.' :
                     agent.name === 'Supervisor Agent' ? 'Comprueba estructura del plan, no calidad de IA.' :
                     agent.name === 'Drafting Agent' ? 'Generación de planes de acción formal y preparación de aprobaciones HITL.' :
                     'Registro local de aprobación; sin ejecutar tareas externas.',
        capabilities: agent.capabilities,
        stats: agent.stats,
        status: 'idle'
      });
    });

    // 1. Inicializar persistencia
    await Persistence.init();
    console.info('[app] Persistence lista');

    // 2. Aplicar tema guardado en localStorage
    const savedTheme = stateManager.getState('ui').theme;
    stateManager.setTheme(savedTheme);

    // 3. Restaurar estado persistido
    await stateManager.hydrate();
    bootstrap.workflowsRestored=stateManager.getAllWorkflows().length;

    // 4. Wire events
    wireStateToUI();
    wireUIToOrchestrator();

    // 4.1 Setup navegación entre vistas (bug fix)
    UI.setupNavigation();
    const assistHost=document.getElementById('public-assist-host');
    if(assistHost)mountPublicAssist(assistHost,{app:'multi-agent-orchestrator',sharedEligible:true,getText:()=>document.getElementById('dashboardQueryInput').value});
    document.getElementById('export-active-plan')?.addEventListener('click',()=>{
      const wf=stateManager.getWorkflow(stateManager.getActiveWorkflowId());
      if(!wf?.proposal){UI.notify('Compila un plan primero','warning');return;}
      const detail={scope:'local_plan',goal:wf.query,proposal:wf.proposal,approval:wf.humanApproval,actionsExecuted:0};
      const url=URL.createObjectURL(new Blob([JSON.stringify(detail,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='multi-agent-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    });

    // 5. Setup de UI global (install prompt, atajos)
    UI.setupInstallPrompt();
    setupShortcuts();

    // 6. Render inicial
    UI.renderAgentGrid(stateManager.getState('agents'));
    UI.renderWorkflowList(stateManager.getState('workflows'));
    UI.renderMetrics(stateManager.getState('workflows'));

    // 7. SW en background (no bloqueante)
    registerServiceWorker().catch((err) => console.warn('[app] SW deferred:', err));

    bootstrap.ready = true;
    const dt = (performance.now() - t0).toFixed(1);
    console.info(`[app] Bootstrap completo en ${dt}ms`);

    showHealthCheck();
    UI.notify('App lista', 'success', 1500);
  } catch (err) {
    console.error('[app] Bootstrap failed:', err);
    UI.notify(`Error iniciando app: ${err.message}`, 'error', 0);
  }
}

// ============================================================================
// KICKOFF
// ============================================================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Exponer bootstrap para debugging
window.__bootstrap = bootstrap;
