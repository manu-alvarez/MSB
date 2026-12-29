import { useState } from 'react';
import { APP_VERSION, META_PROMPT_MAESTRO, META_PROMPT_VERSION } from '@pgen/core';
import { Btn, CopyBtn, Markdown, Modal } from './common/ui';
import { Icon } from './common/Icon';
import { download } from '@/lib/files';

const PILLARS: { icon: Parameters<typeof Icon>[0]['name']; title: string; body: string }[] = [
  {
    icon: 'cloudOff',
    title: 'Offline-first resiliente',
    body: 'App Shell cacheado con Service Worker (Workbox), IndexedDB vía Dexie.js como única fuente de verdad temporal; ninguna petición de IA se reenvía automáticamente.',
  },
  {
    icon: 'grid',
    title: 'Taxonomía cognitiva completa',
    body: '25 técnicas catalogadas desde Zero/Few/Many-Shot ICL hasta CoT, Self-Consistency, ToT, GoT, SoT, ReAct, PAL, ART, RAG-grounding y optimización estilo TextGrad/OPRO.',
  },
  {
    icon: 'shield',
    title: 'Barrera OWASP 2026 integrada',
    body: 'Jerarquía de instrucciones System≻Developer≻User≻Tool, envoltorio XML anti-inyección directa/indirecta, anti-extracción de System Prompt y budget forcing contra DoS semántico.',
  },
  {
    icon: 'code',
    title: 'Formalismo LangGPT + XML',
    body: '# Role / ## Profile / ## Skills / ## Rules / ## Workflow / ## Initialization con variables {{PARAM}} parametrizables y trazabilidad total.',
  },
  {
    icon: 'evals',
    title: 'LLMOps Test-Driven',
    body: 'Cada prompt sale acompañado de su promptfooconfig.yaml: asserts deterministas (is-json, regex, not-icontains), rúbrica LLM-as-a-Judge y umbrales de latencia/coste.',
  },
  {
    icon: 'cpu',
    title: 'Descriptor MCP-ready',
    body: 'Artefacto machine-readable (schema promptforge.machine/v1) compatible con descriptores MCP para enchufarlo a Cursor, Windsurf u otros clientes del Model Context Protocol.',
  },
];

export function About(): JSX.Element {
  const [metaOpen, setMetaOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto pb-12">
      <div className="glass-panel p-6 shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
          <Icon name="brand" size={120} />
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
              PromptForge Studio
            </h1>
            <p className="text-sm text-foreground/70 max-w-xl leading-relaxed">
              El compilador cognitivo de prompts: convierte ideas crudas en arquitecturas de contexto de grado producción.
            </p>
            <div className="flex gap-2 mt-2">
              <span className="px-2 py-1 text-[10px] font-mono uppercase bg-primary/20 text-primary border border-primary/30 rounded">
                core v{APP_VERSION}
              </span>
              <span className="px-2 py-1 text-[10px] font-mono uppercase bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded">
                meta-prompt v{META_PROMPT_VERSION}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <CopyBtn text={META_PROMPT_MAESTRO} label="Copiar meta-prompt" sm={false} />
            <Btn sm={false} onClick={() => download('supreme-prompt-architect.md', META_PROMPT_MAESTRO)}>
              <Icon name="download" size={14} className="mr-2" /> .md
            </Btn>
            <Btn onClick={() => setMetaOpen(true)} className="bg-primary/20 hover:bg-primary/30 border-primary/50 text-white">
              <Icon name="eye" size={14} className="mr-2" />
              Ver Supreme Architect
            </Btn>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PILLARS.map((p) => (
          <article key={p.title} className="glass-panel p-5 shadow-xl flex flex-col gap-3 group hover:border-primary/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <Icon name={p.icon} size={20} />
              </div>
              <h3 className="font-bold text-white text-sm leading-tight">{p.title}</h3>
            </div>
            <p className="text-sm text-foreground/70 leading-relaxed">
              {p.body}
            </p>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 shadow-xl flex flex-col gap-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Icon name="book" size={18} /> Conocimiento destilado
          </h3>
          <ul className="flex flex-col gap-3 text-sm text-foreground/70">
            <li className="flex gap-2">
              <span className="text-primary mt-1 shrink-0">•</span>
              <span>
                <a href="https://github.com/dair-ai/prompt-engineering-guide" target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">
                  dair-ai/prompt-engineering-guide
                </a>{' '}
                — sustrato teórico y taxonomía de configuraciones, elementos y tácticas adversarias.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary mt-1 shrink-0">•</span>
              <span>
                <a href="https://github.com/NirDiamant/prompt_engineering" target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">
                  NirDiamant/prompt_engineering
                </a>{' '}
                — implementación práctica de 22 técnicas con notebooks.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary mt-1 shrink-0">•</span>
              <span>
                <a href="https://github.com/promptslab/awesome-prompt-engineering" target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">
                  promptslab/Awesome-Prompt-Engineering
                </a>{' '}
                — compendio enciclopédico: Many-Shot ICL, optimizadores textuales, marcos multi-agente.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary mt-1 shrink-0">•</span>
              <span>
                <a href="https://github.com/langgptai/LangGPT" target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">
                  langgptai/LangGPT
                </a>{' '}
                — especificación estructural de prompts reutilizables.
              </span>
            </li>
          </ul>
        </div>

        <div className="glass-panel p-6 shadow-xl flex flex-col gap-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Icon name="keyboard" size={18} /> Atajos
          </h3>
          <ul className="flex flex-col gap-4 text-sm text-foreground/70">
            <li className="flex items-center gap-3">
              <div className="flex gap-1">
                <span className="px-2 py-1 bg-surface border border-white/10 rounded font-mono text-xs text-white">⌘/Ctrl</span>
                <span className="text-foreground/50">+</span>
                <span className="px-2 py-1 bg-surface border border-white/10 rounded font-mono text-xs text-white">Enter</span>
              </div>
              <span>— compilar la directiva actual</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="flex gap-1">
                <span className="px-2 py-1 bg-surface border border-white/10 rounded font-mono text-xs text-white">Esc</span>
              </div>
              <span>— cerrar diálogos modales</span>
            </li>
          </ul>
        </div>
      </div>

      <Modal open={metaOpen} title={`Supreme_Prompt_Architect v${META_PROMPT_VERSION}`} onClose={() => setMetaOpen(false)}>
        <div className="p-4 bg-black/40 rounded-xl border border-white/10 overflow-y-auto max-h-[70vh]">
          <Markdown src={META_PROMPT_MAESTRO.replace(/^Role:/, '# Role:')} />
        </div>
      </Modal>
    </div>
  );
}
