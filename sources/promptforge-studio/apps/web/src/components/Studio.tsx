import { useEffect, useMemo, useRef, useState } from 'react';
import {
  compilePrompt,
  estimateTokens,
  fillTemplate,
  TECHNIQUES,
  type Artifact,
  type GenOptions,
  type SecurityOptions,
  type TechniqueId,
} from '@pgen/core';
import { useSettings } from '@/stores/settings';
import { useUi } from '@/stores/ui';
import { mountPublicAssist } from '@/lib/public-assist.mjs';
import { providerChat, canUseProvider, type AiProviderConfig } from '@/lib/session-provider';
import { SessionProvider } from './SessionProvider';
import { upsertGeneration } from '@/db/db';
import { Btn, ComplexityDots, CopyBtn, CodeBlock, Empty, Field, Markdown, Seg, Spinner, Switch, Tabs, cn } from './common/ui';
import { Icon } from './common/Icon';
import { download, slugFilename } from '@/lib/files';
import { motion, AnimatePresence } from 'framer-motion';

const SAMPLES: string[] = [
  'Agente de investigación autónoma que busca en la web papers sobre optimización de prompts y devuelve un informe con citas',
  'Extrae productos, precios y fechas de facturas y clasifícalas devolviendo JSON válido para una API',
  'Tutor socrático que enseña derivadas a estudiantes de bachillerato con explicación paso a paso',
  'Analiza sentimiento de reseñas de e-commerce en español con ejemplos etiquetados y salida CSV',
  'Agente que consulta APIs del clima y calendario para planificar mi semana con ReAct y confirmación humana',
  'Redactor creativo de campañas publicitarias que explore 5 conceptos divergentes antes de converger',
];

const PIPE_STEPS = [
  'Análisis de intención',
  'Enrutamiento topológico',
  'Endurecimiento OWASP',
  'Borrador LangGPT',
  'Suite LLMOps',
];

type Phase = 'idle' | 'compiling' | 'ready' | 'streaming' | 'error';

function Pipeline({ phase }: { phase: Phase }): JSX.Element {
  const [animStep, setAnimStep] = useState(0);

  useEffect(() => {
    if (phase !== 'compiling') {
      setAnimStep(0);
      return;
    }
    const t = setInterval(() => setAnimStep((s) => Math.min(s + 1, PIPE_STEPS.length - 1)), 130);
    return () => clearInterval(t);
  }, [phase]);

  const activeIdx =
    phase === 'compiling'
      ? animStep
      : phase === 'streaming'
        ? PIPE_STEPS.length - 1
        : phase === 'ready'
          ? -2
          : -1;

  return (
    <>
    <div className="forge-pipeline grid grid-cols-5 w-full items-start mt-4 mb-2" aria-label="Progreso del compilador cognitivo">
      {PIPE_STEPS.map((label, i) => {
        const isPast = i < activeIdx || phase === 'ready';
        const isActive = i === activeIdx;
        
        return (
          <div key={label} className="relative flex min-w-0 flex-col items-center">
            <div className="flex flex-col min-w-0 w-full items-center gap-2 relative z-10">
              <motion.div 
                initial={false}
                animate={{ 
                  scale: isActive ? 1.4 : 1,
                  backgroundColor: isPast ? 'rgb(var(--primary))' : isActive ? 'rgba(var(--primary) / 0.2)' : 'rgba(0,0,0,0.5)',
                  borderColor: isPast || isActive ? 'rgb(var(--primary))' : 'rgba(255, 255, 255, 0.1)'
                }}
                className={cn(
                  "flex items-center justify-center w-6 h-6 rounded-full border text-[10px] font-bold transition-all duration-300 backdrop-blur-md",
                  isPast ? "text-black shadow-[0_0_20px_rgb(var(--primary))]" : isActive ? "text-primary border-primary shadow-[0_0_15px_rgb(var(--primary))_inset]" : "text-foreground/40"
                )}
              >
                {isPast ? <Icon name="check" size={10} /> : i + 1}
              </motion.div>
              <span className={cn(
                "hidden md:block min-w-0 w-full px-0.5 text-center text-[9px] font-semibold uppercase leading-tight transition-colors duration-300",
                isPast || isActive ? "text-primary neon-text" : "text-foreground/70"
              )}>
                {label}
              </span>
            </div>
            {i < PIPE_STEPS.length - 1 && (
              <div className="absolute top-3 left-[calc(50%+14px)] w-[calc(100%-28px)] h-[2px] bg-primary/20 overflow-hidden">
                <motion.div 
                  initial={false}
                  animate={{ scaleX: isPast ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 bg-primary origin-left shadow-[0_0_15px_rgb(var(--primary))]"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
    <div className="md:hidden w-full text-center text-[11px] font-mono text-primary font-bold tracking-wider uppercase mt-1 mb-2">
      {PIPE_STEPS[Math.max(0, activeIdx)] || "En espera"}
    </div>
    </>
  );
}

export function Studio(): JSX.Element {
  const [directive, setDirective] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [artifact, setArtifact] = useState<Artifact | null>(null);
  const [maestroText, setMaestroText] = useState('');
  const [sessionProvider,setSessionProvider]=useState<AiProviderConfig|null>(null);
  const [maestroBusy,setMaestroBusy]=useState(false);
  const [tab, setTab] = useState('prompt');
  const [rawMode, setRawMode] = useState(false);
  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const streamRef = useRef<HTMLPreElement>(null);
  const assistHost=useRef<HTMLDivElement>(null);
  const assistInput=useRef('');
  assistInput.current=directive;

  const settings = useSettings();
  const toast = useUi((s) => s.toast);
  const opts = settings.options;

  useEffect(() => {
    const open = sessionStorage.getItem('pf_open_directive');
    if (open) {
      setDirective(open);
      sessionStorage.removeItem('pf_open_directive');
    }
    const pick = sessionStorage.getItem('pf_technique_pick');
    if (pick) {
      try {
        settings.setOptions({ techniquesOverride: JSON.parse(pick) as TechniqueId[] });
        toast('Técnica fijada desde la taxonomía', 'ok');
      } catch {}
      sessionStorage.removeItem('pf_technique_pick');
    }
  }, [settings, toast]);

  useEffect(() => {
    if (!artifact) return;
    const next: Record<string, string> = {};
    for (const v of artifact.variables) next[v.name] = varValues[v.name] ?? v.sampleValue;
    setVarValues(next);
  }, [artifact]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase === 'streaming' && streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [maestroText, phase]);

  function persistSnapshot(a: Artifact): void {
    sessionStorage.setItem('pf_last_artifact', JSON.stringify({ directive, artifact: a }));
  }

  async function saveRecord(
    a: Artifact,
    mode: 'compiled' | 'maestro' | 'compiled_fallback',
  ): Promise<void> {
    await upsertGeneration({
      directive,
      artifact: a,
      mode,
      ...(mode === 'maestro' ? { maestroText } : {}),
    });
  }

  async function doCompile(): Promise<void> {
    if (directive.trim().length < 3) {
      toast('Escribe primero tu directiva', 'warn');
      return;
    }
    setPhase('compiling');
    try {
      const art=compilePrompt({directive,options:opts});
      toast('Compilación local completada; ningún dato enviado.', 'ok');
      setArtifact(art);
      setMaestroText('');
      setPhase('ready');
      persistSnapshot(art);
      await saveRecord(art, 'compiled');
    } catch (err) {
      setPhase('error');
      toast(err instanceof Error ? err.message : 'Fallo de compilación', 'err');
    }
  }

  useEffect(()=>{
    const host=assistHost.current;
    if(!host||sessionProvider)return;
    return mountPublicAssist(host,{app:'promptforge-studio',sharedEligible:true,title:'Maestro (IA gratuita)',getText:()=>assistInput.current,onResult:data=>{
      if(assistInput.current.trim().length>=3)setArtifact(compilePrompt({directive:assistInput.current,options:useSettings.getState().options}));
      setMaestroText(data.text);setTab('maestro');setPhase('ready');
    }});
  },[Boolean(sessionProvider)]);

  async function doMaestro():Promise<void>{
    if(!sessionProvider||!canUseProvider(sessionProvider)||directive.trim().length<3)return;
    const request=directive;const options=opts;const provider=sessionProvider;setMaestroBusy(true);setPhase('streaming');
    try{const a=compilePrompt({directive:request,options});const answer=await providerChat(provider,'Eres un experto en ingeniería de prompts. Mejora el prompt compilado respetando la tarea, sus restricciones y la seguridad. Devuelve únicamente el prompt final en Markdown.',`Directiva: ${request}\n\nPrompt compilado:\n${a.promptMarkdown}`);setArtifact(a);setMaestroText(answer);setTab('maestro');setPhase('ready');await upsertGeneration({directive:request,artifact:a,mode:'maestro',maestroText:answer});toast('Consulta completada con el proveedor elegido.', 'ok');}catch(e){setPhase('error');toast(e instanceof Error?e.message:'IA no disponible','err');}finally{setMaestroBusy(false);}
  }

  function setOpt<K extends keyof GenOptions>(key: K, value: GenOptions[K]): void {
    settings.setOptions({ [key]: value } as Partial<GenOptions>);
  }

  function setSec(key: keyof SecurityOptions, value: boolean): void {
    settings.setOptions({ security: { ...opts.security, [key]: value } });
  }

  const overrideActive = opts.techniquesOverride && opts.techniquesOverride.length > 0;

  function toggleTechnique(id: TechniqueId): void {
    const cur = opts.techniquesOverride ?? [];
    setOpt(
      'techniquesOverride',
      cur.includes(id) ? cur.filter((t) => t !== id) : [...cur, id],
    );
  }

  const filledPreview = useMemo(() => {
    if (!artifact) return '';
    return fillTemplate(artifact.promptMarkdown, varValues);
  }, [artifact, varValues]);


  return (
    <div className="forge-studio flex flex-col gap-8 w-full max-w-6xl mx-auto pb-12 relative z-10">
      <div className="flex flex-col xl:flex-row gap-8 w-full">
        {/* Lado Izquierdo: Input */}
        <section className="flex flex-col flex-1 min-w-0 gap-4 xl:max-w-[480px]">
          <div className="glass-panel p-6 shadow-glow">
            <h3 className="text-2xl font-black tracking-tighter mb-1 text-white neon-text uppercase">Directiva Cognitiva</h3>
            <p className="text-xs text-primary/70 mb-6 font-mono tracking-tight uppercase">Ingresa tu requerimiento. El motor lo compilará en un prompt determinista.</p>
            
            <div className="relative group mb-6">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-xl blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
              <textarea
                rows={5}
                placeholder="Ej: Quiero un asistente que analice mis facturas... (⌘+Enter)"
                className="relative w-full p-5 bg-black/80 border border-primary/30 rounded-xl focus:border-secondary outline-none transition-all resize-none text-sm text-white font-mono placeholder:text-white/20 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]"
                value={directive}
                onChange={(e) => setDirective(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') void doCompile();
                }}
              />
            </div>
            
            <div className="forge-examples grid grid-cols-2 gap-2 mb-4">
              {SAMPLES.map((s, i) => (
                <button 
                  key={i} 
                  className="px-3 py-1.5 text-[11px] font-mono uppercase bg-black/40 hover:bg-primary/20 border border-primary/20 hover:border-primary rounded-lg text-primary/60 hover:text-primary transition-all truncate min-w-0 max-w-full shadow-[0_0_10px_rgba(0,255,255,0.1)] hover:shadow-[0_0_15px_rgba(0,255,255,0.4)]"
                  onClick={() => setDirective(s)} 
                  title={s}
                >
                  {s.split(' ').slice(0, 4).join(' ')}…
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 py-3 mb-4 border-y border-primary/20">
              <button
                className={cn(
                  "forge-compile relative flex items-center justify-center gap-2 px-6 py-3 font-black text-sm uppercase tracking-widest rounded-xl overflow-hidden transition-all duration-300",
                  phase === 'compiling' ? "opacity-50 cursor-not-allowed bg-black text-primary border border-primary" : "bg-primary text-black hover:bg-white hover:text-primary hover:shadow-[0_0_30px_rgba(0,255,255,1)] shadow-[0_0_20px_rgba(0,255,255,0.6)]"
                )}
                onClick={() => void doCompile()}
                disabled={phase === 'compiling'}
              >
                {phase === 'compiling' ? <Spinner /> : <Icon name="bolt" size={16} />}
                Compilar
              </button>

              <div className="flex flex-col ml-auto text-right mt-2 sm:mt-0">
                <span className="text-xs text-primary font-mono tracking-wider neon-text">
                  {directive ? `≈${estimateTokens(directive)} TOKENS` : 'ESPERANDO INPUT'}
                </span>
              </div>
            </div>

            <details className="group mb-4 bg-black/40 border border-primary/20 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden shadow-[0_0_15px_rgba(0,255,255,0.1)]">
              <summary className="flex items-center gap-3 p-4 text-sm font-bold uppercase tracking-wider text-primary cursor-pointer hover:bg-primary/10 transition-colors">
                <Icon name="settings" size={16} /> Parametrización
              </summary>
              <div className="p-5 border-t border-primary/20 bg-black/60 flex flex-col gap-5">
                <Field label="Idioma Base">
                  <Seg
                    value={opts.language}
                    options={[
                      { v: 'es', l: 'Español' },
                      { v: 'en', l: 'Inglés' },
                    ]}
                    onChange={(v) => setOpt('language', v)}
                  />
                </Field>
                <Field label="Formato Estructural">
                  <select
                    className="w-full p-3 bg-black border border-primary/30 rounded-lg text-sm text-primary font-mono focus:border-secondary outline-none shadow-inner"
                    value={opts.outputFormat}
                    onChange={(e) => setOpt('outputFormat', e.target.value as GenOptions['outputFormat'])}
                  >
                    <option value="auto">Automático</option>
                    <option value="json">JSON Estricto</option>
                    <option value="markdown">Markdown</option>
                    <option value="prose">Prosa Pura</option>
                    <option value="csv">CSV</option>
                    <option value="table">Tabla Relacional</option>
                  </select>
                </Field>
                <Field label="Profundidad Cognitiva">
                  <input
                    type="number"
                    min={2}
                    max={20}
                    className="w-full p-3 bg-black border border-primary/30 rounded-lg text-sm font-mono text-primary outline-none focus:border-secondary shadow-inner"
                    value={opts.maxReasoningSteps}
                    onChange={(e) => setOpt('maxReasoningSteps', Number(e.target.value) || 6)}
                  />
                </Field>
                <Field label="Modelo Objetivo (Inferencia)">
                  <input
                    type="text"
                    className="w-full p-3 bg-black border border-primary/30 rounded-lg text-sm font-mono text-primary outline-none focus:border-secondary shadow-inner"
                    placeholder="Ej: openai:gpt-4o-mini"
                    value={opts.targetModelHint ?? ''}
                    onChange={(e) => setOpt('targetModelHint', e.target.value)}
                  />
                </Field>
                <Switch checked={opts.strictJson} onChange={(v) => setOpt('strictJson', v)} label="Forzar JSON output" />
                <Switch
                  checked={opts.includeExamples}
                  onChange={(v) => setOpt('includeExamples', v)}
                  label={`Generar Ejemplos (${opts.exampleCount})`}
                />
              </div>
            </details>

            <details className="group mb-4 bg-black/40 border border-secondary/20 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden shadow-[0_0_15px_rgba(255,0,255,0.1)]">
              <summary className="flex items-center gap-3 p-4 text-sm font-bold uppercase tracking-wider text-secondary cursor-pointer hover:bg-secondary/10 transition-colors">
                <Icon name="shield" size={16} /> Seguridad y Aislamiento
              </summary>
              <div className="p-5 border-t border-secondary/20 bg-black/60 grid gap-4 grid-cols-1">
                <Switch checked={opts.security.instructionHierarchy} onChange={(v) => setSec('instructionHierarchy', v)} label="Jerarquía Segura" />
                <Switch checked={opts.security.xmlIsolation} onChange={(v) => setSec('xmlIsolation', v)} label="Aislamiento XML" />
                <Switch checked={opts.security.antiExtraction} onChange={(v) => setSec('antiExtraction', v)} label="Anti-Extracción" />
                <Switch checked={opts.security.budgetForcing} onChange={(v) => setSec('budgetForcing', v)} label="Límites de Presupuesto" />
                <Switch checked={opts.security.piiGuard} onChange={(v) => setSec('piiGuard', v)} label="Ofuscación PII" />
                <Switch checked={opts.security.redTeamSeeds} onChange={(v) => setSec('redTeamSeeds', v)} label="Red Team Seeds" />
              </div>
            </details>

            <details className="group bg-black/40 border border-accent/20 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden shadow-[0_0_15px_rgba(138,43,226,0.1)]">
              <summary className="flex items-center gap-3 p-4 text-sm font-bold uppercase tracking-wider text-accent cursor-pointer hover:bg-accent/10 transition-colors">
                <Icon name="grid" size={16} /> Topología ({overrideActive ? `${opts.techniquesOverride!.length} forzadas` : 'Automático'})
              </summary>
              <div className="p-5 border-t border-accent/20 bg-black/60 flex flex-col gap-5">
                <div className="flex flex-wrap gap-2">
                  {TECHNIQUES.map((t) => {
                    const isActive = overrideActive && opts.techniquesOverride!.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        className={cn(
                          "px-3 py-1.5 text-xs font-mono rounded-lg border transition-all uppercase tracking-tight",
                          isActive ? "bg-accent/20 border-accent text-accent shadow-[0_0_10px_rgba(138,43,226,0.5)]" : "bg-black/50 border-white/10 hover:border-accent/50 text-foreground/50 hover:text-accent"
                        )}
                        onClick={() => toggleTechnique(t.id)}
                        title={`${t.name} — ${t.family}`}
                      >
                        {t.name}
                      </button>
                    )
                  })}
                </div>
                {overrideActive && (
                  <div className="flex justify-end mt-2">
                    <Btn sm onClick={() => setOpt('techniquesOverride', null)}>
                      Restablecer Automático
                    </Btn>
                  </div>
                )}
              </div>
            </details>

            <div className="pt-4 pb-4">
              <Pipeline phase={phase} />
            </div>

            <SessionProvider config={sessionProvider} onChange={setSessionProvider}/>
            {!sessionProvider?<div ref={assistHost} className="mt-4"/>:<Btn onClick={()=>void doMaestro()} disabled={maestroBusy||!canUseProvider(sessionProvider)||directive.trim().length<3}>{maestroBusy?'Consultando…':'Ejecutar Maestro con proveedor seleccionado'}</Btn>}
          </div>
        </section>

        {/* Lado Derecho: Output / Visualización */}
        <section className="flex flex-col flex-1 min-w-0 w-full xl:min-w-[50%]" style={{ animationDelay: '0.5s' }}>
          <AnimatePresence mode="wait">
            {!artifact ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="forge-empty glass-panel flex-1 flex flex-col items-center justify-center min-h-[500px] shadow-glow-lg border-secondary/30"
              >
                <div className="forge-empty-mark p-8 bg-black/60 rounded-full border border-secondary/30 mb-6 shadow-[0_0_30px_rgba(255,0,255,0.3)_inset]">
                  <Icon name="sparkles" size={56} className="text-secondary" />
                </div>
                <h3 className="text-3xl font-black mb-2 text-white neon-text uppercase tracking-tighter">Pizarrón Cognitivo</h3>
                <p className="text-secondary/70 text-sm max-w-sm text-center font-mono uppercase tracking-widest">Tu prompt compilado, preparado para revisar, copiar y exportar.</p>
              </motion.div>
            ) : (
              <motion.div 
                key="artifact"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel flex flex-col flex-1 overflow-hidden shadow-glow-lg border-primary/50"
              >
                <div className="p-6 md:p-8 border-b border-primary/30 bg-black/60 backdrop-blur-xl relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
                  <div className="flex flex-col gap-4 relative z-10">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <h2 className="text-3xl font-black tracking-tighter text-white leading-tight neon-text uppercase">{artifact.title}</h2>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <CopyBtn text={artifact.promptMarkdown} label="Prompt" sm />
                        <button className="px-3 py-1.5 text-xs font-mono font-bold uppercase bg-black border border-primary/50 text-primary hover:bg-primary hover:text-black transition-colors rounded-md shadow-[0_0_10px_rgba(0,255,255,0.3)]" onClick={() => download(`${slugFilename(artifact.title)}.md`, artifact.promptMarkdown)}>
                          .MD
                        </button>
                        <button className="px-3 py-1.5 text-xs font-mono font-bold uppercase bg-black border border-secondary/50 text-secondary hover:bg-secondary hover:text-black transition-colors rounded-md shadow-[0_0_10px_rgba(255,0,255,0.3)]" onClick={() => download(`${slugFilename(artifact.title)}.json`, JSON.stringify(artifact.machineJson, null, 2), 'application/json')}>
                          JSON
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <span className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-primary/20 text-primary rounded-sm border border-primary shadow-[0_0_15px_rgba(0,255,255,0.4)]">
                        {artifact.analysis.domain}
                      </span>
                      <div className="flex items-center px-3 py-1.5 bg-black/80 rounded-sm border border-primary/30 shadow-inner">
                        <ComplexityDots n={artifact.analysis.complexity} />
                      </div>
                      <span className="px-3 py-1.5 text-[10px] font-mono font-bold bg-black/80 rounded-sm border border-primary/30 text-primary">
                        ≈{artifact.tokens.promptEstimate.toLocaleString('es')} TOK
                      </span>
                      <span className="px-3 py-1.5 text-[10px] font-mono font-bold bg-black/80 rounded-sm border border-primary/30 text-primary">
                        {artifact.asserts.length} ASSERTS
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-black/80 overflow-x-auto custom-scrollbar border-b border-primary/30 shadow-[0_5px_15px_rgba(0,0,0,0.5)_inset]">
                  <div className="min-w-max">
                    <Tabs
                      tabs={[
                        { id: 'prompt', label: 'Render' },
                        { id: 'summary', label: 'Arquitectura' },
                        { id: 'yaml', label: 'Tests' },
                        { id: 'vars', label: 'Variables' },
                        { id: 'json', label: 'AST' },
                        { id: 'maestro', label: 'IA Maestro' },
                      ]}
                      active={tab}
                      onChange={setTab}
                    />
                  </div>
                </div>

                <div className="flex-1 p-6 md:p-8 overflow-y-auto custom-scrollbar min-h-[500px] relative bg-black/40">
                  <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(0,255,255,0.05),transparent_50%)]" />
                  
                  <div className="relative z-10">
                    {tab === 'prompt' && (
                      <div className="flex flex-col h-full animate-in fade-in zoom-in-95 duration-500">
                        <div className="mb-6 flex justify-end">
                          <Seg
                            value={rawMode ? 'raw' : 'md'}
                            options={[
                              { v: 'md', l: 'Holograma' },
                              { v: 'raw', l: 'Código Crudo' },
                            ]}
                            onChange={(v) => setRawMode(v === 'raw')}
                          />
                        </div>
                        <div className="flex-1 bg-black/60 rounded-xl p-8 border border-primary/20 shadow-[0_0_30px_rgba(0,255,255,0.05)_inset]">
                          {rawMode ? <CodeBlock lang="markdown" text={artifact.promptMarkdown} /> : <Markdown src={artifact.promptMarkdown} />}
                        </div>
                      </div>
                    )}
                    {tab === 'summary' && (
                      <div className="animate-in fade-in zoom-in-95 duration-500 bg-black/60 p-8 rounded-xl border border-secondary/20 shadow-[0_0_30px_rgba(255,0,255,0.05)_inset]">
                        <Markdown src={artifact.summaryMarkdown} />
                      </div>
                    )}
                    {tab === 'yaml' && (
                      <div className="animate-in fade-in zoom-in-95 duration-500">
                        <div className="p-6 bg-accent/10 border border-accent/40 rounded-xl mb-6 shadow-[0_0_20px_rgba(138,43,226,0.2)]">
                          <p className="text-sm text-accent mb-2 font-black uppercase tracking-widest neon-text">Suite de regresión TDD</p>
                          <p className="text-xs text-foreground/60 mb-4 font-mono">Generado para promptfoo. Guarda como `promptfooconfig.yaml`.</p>
                          <CodeBlock lang="bash" text={'npx promptfoo@latest eval'} />
                        </div>
                        <CodeBlock lang="yaml" text={artifact.promptfooYaml} />
                      </div>
                    )}
                    {tab === 'vars' && (
                      <div className="animate-in fade-in zoom-in-95 duration-500">
                        <div className="rounded-xl border border-primary/30 overflow-hidden mb-10 shadow-[0_0_30px_rgba(0,255,255,0.1)]">
                          <table className="w-full text-left text-sm">
                            <thead className="bg-primary/20 border-b border-primary/40 backdrop-blur-md">
                              <tr>
                                <th className="px-6 py-5 font-black uppercase tracking-widest text-primary text-xs">Vértice</th>
                                <th className="px-6 py-5 font-black uppercase tracking-widest text-primary text-xs">Semántica</th>
                                <th className="px-6 py-5 font-black uppercase tracking-widest text-primary text-xs w-[40%]">Inyección</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-primary/10 bg-black/60">
                              {artifact.variables.map((v) => (
                                <tr key={v.name} className="hover:bg-primary/5 transition-colors">
                                  <td className="px-6 py-5 font-mono text-xs text-white">{`{{${v.name}}}`}</td>
                                  <td className="px-6 py-5 text-xs text-foreground/70 font-mono">
                                    {v.descriptionEs} {v.required && <span className="text-danger ml-1 neon-text" title="Requerido">●</span>}
                                  </td>
                                  <td className="px-6 py-4">
                                    <input
                                      type="text"
                                      className="w-full p-3 text-sm font-mono bg-black border border-primary/30 rounded-lg focus:border-primary focus:shadow-[0_0_15px_rgba(0,255,255,0.4)] text-primary outline-none transition-all shadow-inner"
                                      value={varValues[v.name] ?? ''}
                                      onChange={(e) => setVarValues((s) => ({ ...s, [v.name]: e.target.value }))}
                                    />
                                  </td>
                                </tr>
                              ))}
                              {artifact.variables.length === 0 && (
                                <tr>
                                  <td colSpan={3} className="px-6 py-10 text-center font-mono text-primary/40 text-sm uppercase tracking-widest">
                                    Sin vértices dinámicos detectados.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                        <h3 className="text-xl font-black mb-6 text-white uppercase tracking-tighter flex items-center gap-3 neon-text">
                          <Icon name="sparkles" size={20} /> Transmisión Compilada
                        </h3>
                        <div className="bg-black/60 p-8 rounded-xl border border-primary/20 shadow-[0_0_30px_rgba(0,255,255,0.05)_inset]">
                          <Markdown src={filledPreview} />
                        </div>
                      </div>
                    )}
                    {tab === 'json' && (
                      <div className="animate-in fade-in zoom-in-95 duration-500">
                        <CodeBlock lang="json" text={JSON.stringify(artifact.machineJson, null, 2)} />
                      </div>
                    )}
                    {tab === 'maestro' && (
                      <div className="flex flex-col h-full animate-in fade-in zoom-in-95 duration-500">
                        {phase === 'streaming' && (
                          <div className="flex items-center gap-4 p-5 mb-6 bg-secondary/10 border border-secondary/40 rounded-xl text-secondary font-mono text-sm shadow-[0_0_20px_rgba(255,0,255,0.2)] uppercase tracking-wider font-bold">
                            <Spinner /> Consultando {sessionProvider?.personalSession?'DeepSeek personal':sessionProvider?.provider||'IA pública'}…
                          </div>
                        )}
                        {maestroText ? (
                          phase === 'streaming' ? (
                            <div className="flex-1 bg-black border border-secondary/40 rounded-xl overflow-hidden relative group shadow-[0_0_30px_rgba(255,0,255,0.1)_inset]">
                              <pre ref={streamRef} className="p-8 h-[600px] overflow-y-auto custom-scrollbar font-mono text-xs text-secondary/80 leading-relaxed whitespace-pre-wrap">
                                <code>{maestroText}</code>
                              </pre>
                              <div className="absolute inset-0 border-[3px] border-secondary/50 rounded-xl pointer-events-none animate-pulse-glow" />
                            </div>
                          ) : (
                            <div className="bg-black/60 rounded-xl p-8 border border-secondary/30 shadow-[0_0_30px_rgba(255,0,255,0.1)_inset]">
                              <Markdown src={maestroText} />
                            </div>
                          )
                        ) : (
                          <div className="flex-1 flex items-center justify-center h-full min-h-[400px]">
                            <Empty
                              icon="sparkles"
                              message={
                                phase === 'streaming'
                                  ? 'Sintetizando heurísticas...'
                                  : 'INICIA EL MAESTRO IA PARA INYECTAR CONTEXTO'
                              }
                            >
                              <span className="text-[10px] font-mono text-foreground/40 mt-4 block max-w-xs mx-auto uppercase tracking-widest">Requiere calibración de proveedor en los ajustes del sistema.</span>
                            </Empty>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
