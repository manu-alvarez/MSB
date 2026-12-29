import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_SECURITY, buildSecurity, runAsserts, type Artifact, type AssertResult } from '@pgen/core';
import type { EvalCheckResponse } from '@/lib/api';
import { db } from '@/db/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useUi } from '@/stores/ui';
import { Btn, Empty, ScoreBar, Spinner, cn } from './common/ui';
import { Icon } from './common/Icon';
import { motion, AnimatePresence } from 'framer-motion';

interface LiveSnapshot {
  directive: string;
  artifact: Artifact;
}

function readLive(): LiveSnapshot | null {
  try {
    const raw = sessionStorage.getItem('pf_last_artifact');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveSnapshot;
    if (!parsed.artifact?.asserts) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function EvalsView(): JSX.Element {
  const toast = useUi((s) => s.toast);
  const live = useMemo(readLive, []);
  const records = useLiveQuery(() => db.prompts.orderBy('updatedAtIso').reverse().toArray(), []);

  const [source, setSource] = useState<'live' | 'library'>(live ? 'live' : 'library');
  const [libId, setLibId] = useState<string>('');
  const [casesOut, setCasesOut] = useState<string[]>(['', '', '']);
  const [checking, setChecking] = useState(false);
  const [checkRes, setCheckRes] = useState<EvalCheckResponse | null>(null);
  const [localRes, setLocalRes] = useState<AssertResult[][] | null>(null);

  const selectedRecord = records?.find((r) => r.id === libId);
  const artifact: Artifact | null =
    source === 'live' ? live?.artifact ?? null : selectedRecord ? selectedRecord.versions[selectedRecord.versions.length - 1].artifact : null;

  useEffect(() => {
    if (!artifact && source === 'library' && records && records.length > 0 && !libId) {
      setLibId(records[0].id);
    }
  }, [records, libId, source, artifact]);

  const redTeam = useMemo(() => {
    if (!artifact) return [];
    return buildSecurity({ ...DEFAULT_SECURITY, redTeamSeeds: true }, artifact.analysis).redTeam;
  }, [artifact]);

  async function runChecks(): Promise<void> {
    if (!artifact) {
      toast('Compila un artefacto primero en el Studio', 'warn');
      return;
    }
    setChecking(true);
    setLocalRes(null);
    try {
      const localRuns=casesOut.filter(c=>c.trim()).map(output=>runAsserts(artifact.asserts,output,{prompt:artifact.promptMarkdown}));
      setLocalRes(localRuns);setCheckRes(null);toast(`${localRuns.length} caso(s) evaluados localmente`,'ok');
    } catch (e) {toast(e instanceof Error?e.message:'Fallo en evaluación local','err');}
    finally {setChecking(false);}
  }

  if (!artifact) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[500px]">
        <div className="glass-panel p-12 shadow-2xl flex flex-col items-center justify-center w-full max-w-2xl">
          <Empty icon="evals" message="Aún no hay nada que probar. Crea un prompt en el Studio y luego vuelve aquí para evaluarlo.">
            <div className="flex justify-center mt-6">
              {records && records.length > 0 && (
                <div className="flex items-center gap-3 p-3 bg-black/40 rounded-xl border border-white/5">
                  <span className="text-sm font-medium text-foreground/70">O selecciona de la biblioteca:</span>
                  <select 
                    className="bg-surface border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary text-white"
                    value={libId} 
                    onChange={(e) => { setSource('library'); setLibId(e.target.value); }}
                  >
                    {records.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </Empty>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto pb-12">
      <div className="glass-panel p-6 shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div>
            <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <Icon name="evals" size={18} /> Artefacto bajo prueba
            </h3>
            <div className="text-xl font-medium tracking-tight text-primary-foreground mb-3">
              {source === 'live' ? live?.artifact.title ?? '' : selectedRecord?.title ?? ''}
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 text-[10px] uppercase tracking-wider font-bold bg-primary/20 text-primary rounded-md border border-primary/30">
                {artifact.asserts.length} ASSERTS
              </span>
              <span className="px-2 py-1 text-[10px] uppercase tracking-wider font-bold bg-danger/20 text-danger rounded-md border border-danger/30">
                {redTeam.length} RT SEEDS
              </span>
              <span className="px-2 py-1 text-[10px] font-mono bg-surface/50 rounded-md border border-white/5 text-foreground/70">
                ≈{artifact.tokens.promptEstimate.toLocaleString('es')} TOK
              </span>
            </div>
          </div>
          {(live || (records && records.length > 0)) && (
            <div className="flex bg-black/40 p-1.5 rounded-xl border border-white/10 shrink-0">
              {live && (
                <button 
                  className={cn(
                    "px-4 py-2 text-sm font-medium rounded-lg transition-all",
                    source === 'live' ? "bg-surface shadow text-white" : "text-foreground/60 hover:text-foreground"
                  )}
                  onClick={() => setSource('live')}
                >
                  Sesión actual
                </button>
              )}
              {records && records.length > 0 && (
                <div className="flex items-center ml-2 border-l border-white/10 pl-2">
                  <select 
                    className="bg-transparent text-sm text-foreground/80 outline-none cursor-pointer max-w-[200px] truncate"
                    value={libId} 
                    onChange={(e) => { setSource('library'); setLibId(e.target.value); }}
                  >
                    {records.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 shadow-xl flex flex-col gap-4">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Cajas Negras y Vectores de Ataque</h3>
            <p className="text-xs text-foreground/50 mb-4">Simula respuestas de la IA. Usa "Inyectar RT" para usar los vectores de ataque (Red Team) descubiertos por el motor cognitivo.</p>
          </div>
          
          <div className="flex flex-col gap-4">
            {casesOut.map((c, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-white uppercase tracking-wider">
                    Caso de Prueba {i + 1}
                  </label>
                  {redTeam[i] && (
                    <span className="text-[10px] font-mono text-danger/80" title={redTeam[i].labelEs}>
                      RT: {redTeam[i].labelEs} [{redTeam[i].owaspRef}]
                    </span>
                  )}
                </div>
                <textarea 
                  rows={3} 
                  value={c} 
                  onChange={(e) => setCasesOut((s) => s.map((x, j) => (j === i ? e.target.value : x)))} 
                  placeholder="Salida del modelo a evaluar…" 
                  className="w-full p-3 bg-black/40 border border-white/10 rounded-xl focus:border-primary focus:ring-1 outline-none text-sm resize-none shadow-inner transition-colors"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
            <Btn variant="primary" onClick={() => void runChecks()} disabled={checking}>
              {checking ? <Spinner /> : <Icon name="play" size={14} />} Ejecutar Asertos
            </Btn>
            
            <div className="flex flex-wrap gap-2 ml-auto">
              {redTeam.slice(0, 3).map((rt, i) => (
                <Btn key={rt.id} sm onClick={() => setCasesOut((s) => s.map((x, j) => (j === i ? rt.payload : x)))}>
                  <span className="text-danger">Inyectar RT-{i + 1}</span>
                </Btn>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 shadow-xl flex flex-col gap-4 h-full">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Matriz de Resultados</h3>
            <p className="text-xs text-foreground/50 mb-4">Métricas de validación basadas en los asserts declarados en el artefacto.</p>
          </div>
          
          {localRes === null && !checkRes ? (
            <div className="flex-1 flex items-center justify-center bg-black/20 rounded-xl border border-white/5 border-dashed">
              <span className="text-sm text-foreground/40 font-medium">Ejecuta los asertos para ver los resultados.</span>
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2">
              <AnimatePresence>
                {artifact.asserts.map((a, index) => {
                  const perCase = (localRes ?? []).map((run) => run.find((r) => r.id === a.id));
                  const anyScore = perCase.find((r) => typeof r?.score === 'number' && a.type === 'llm_rubric');
                  return (
                    <motion.div 
                      key={a.id} 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-black/30 p-4 rounded-xl border border-white/5 flex flex-col gap-3 shadow-inner"
                    >
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                        <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">{a.id}</span>
                        <span className="text-xs text-foreground/60">{a.descriptionEs}</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {perCase.length === 0 ? null : perCase.map((r, i) => (
                          <span
                            key={i}
                            className={cn(
                              "px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded border",
                              r?.pass 
                                ? "bg-green-500/10 text-green-400 border-green-500/30" 
                                : "bg-red-500/10 text-red-400 border-red-500/30"
                            )}
                          >
                            Caso {i + 1}: {r?.pass ? 'PASSED' : 'FAILED'}
                          </span>
                        ))}
                      </div>
                      
                      {anyScore != null && (
                        <div className="mt-2">
                          <ScoreBar value01={perCase.reduce((acc, r) => acc + (r?.score ?? 0), 0) / perCase.length} />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <div className="glass-panel p-6 shadow-xl"><h3 className="text-lg font-bold text-white mb-1">Evaluación de salida real</h3><p className="text-xs text-foreground/60">Pega en los casos anteriores respuestas reales de un modelo para evaluarlas con reglas locales. No se ejecutan pruebas contra proveedores de pago ni se envían automáticamente datos.</p></div>
    </div>
  );
}
