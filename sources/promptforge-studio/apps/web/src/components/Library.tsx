import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { StoredPrompt } from '@/db/db';
import { db } from '@/db/db';
import { diffLines, diffStats } from '@/lib/diff';
import { go } from '@/lib/router';
import { useUi } from '@/stores/ui';
import { Btn, Empty, Modal, CopyBtn, cn } from './common/ui';
import { Icon } from './common/Icon';
import { download, slugFilename } from '@/lib/files';
import { motion, AnimatePresence } from 'framer-motion';

function relTime(iso: string): string {
  const d = Date.now() - new Date(iso).getTime();
  const m = Math.round(d / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const days = Math.round(h / 24);
  return days === 1 ? 'ayer' : `hace ${days} días`;
}

export function Library({ initialId }: { initialId?: string | null }): JSX.Element {
  const toast = useUi((s) => s.toast);
  const records = useLiveQuery(async () => {
    const all = await db.prompts.orderBy('updatedAtIso').reverse().toArray();
    return all;
  }, []);

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(initialId ?? null);
  const [verA, setVerA] = useState(0);
  const [verB, setVerB] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!records) return [];
    if (!q) return records;
    return records.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.directive.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [records, query]);

  const selected: StoredPrompt | undefined = useMemo(
    () => filtered.find((r) => r.id === selectedId) ?? filtered[0],
    [filtered, selectedId],
  );

  const versions = selected?.versions ?? [];
  const a = versions[Math.min(verA, versions.length - 1)];
  const b = versions[Math.min(verB, versions.length - 1)];

  const diffOps = useMemo(() => {
    if (!a || !b || !selected) return null;
    if (a.v === b.v) return [];
    return diffLines(a.artifact.promptMarkdown, b.artifact.promptMarkdown);
  }, [a, b, selected]);

  async function toggleFav(r: StoredPrompt): Promise<void> {
    await db.prompts.update(r.id, { favorite: !r.favorite });
  }

  async function remove(r: StoredPrompt): Promise<void> {
    await db.prompts.delete(r.id);
    setConfirmDelete(false);
    setSelectedId(null);
    toast('Registro eliminado', 'ok');
  }

  if (!records) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <Empty icon="library" message="Accediendo a la biblioteca base de conocimiento…" />
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="glass-panel p-12 shadow-2xl flex flex-col items-center justify-center min-h-[400px]">
        <Empty icon="library" message="La biblioteca está vacía. El registro de prompts compilados aparecerá aquí.">
          <div className="mt-6">
            <Btn variant="primary" onClick={() => go('studio')}>
              Iniciar primer compilación
            </Btn>
          </div>
        </Empty>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] w-full">
      {/* Sidebar List */}
      <section className="flex flex-col w-full lg:w-[320px] flex-shrink-0 gap-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none opacity-50">
            <Icon name="search" size={15} />
          </div>
          <input
            type="text"
            placeholder="Buscar por directiva, tag o modelo…"
            className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm text-white placeholder:text-white/20 shadow-inner"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-2 pb-4 pr-2">
          {filtered.map((r) => {
            const isActive = selected?.id === r.id;
            return (
              <button
                key={r.id}
                className={cn(
                  "flex flex-col gap-1.5 p-3 rounded-xl border transition-all duration-200 text-left relative overflow-hidden group",
                  isActive ? "bg-primary/10 border-primary/30 shadow-[0_0_15px_rgba(99,102,241,0.1)]" : "bg-surface/40 border-white/5 hover:border-white/10 hover:bg-surface-highlight"
                )}
                onClick={() => {
                  setSelectedId(r.id);
                  setVerA(0);
                  setVerB(Math.max(0, r.versions.length - 1));
                }}
              >
                {isActive && (
                  <motion.div layoutId="library-active" className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                )}
                <div className="flex items-start justify-between gap-2 w-full">
                  <strong className={cn("text-sm font-semibold truncate", isActive ? "text-primary-foreground" : "text-white")}>
                    {r.title}
                  </strong>
                  <div
                    role="button"
                    aria-label="Favorito"
                    onClick={(e) => {
                      e.stopPropagation();
                      void toggleFav(r);
                    }}
                    className={cn(
                      "p-1 rounded-md transition-colors shrink-0",
                      r.favorite ? "text-yellow-400" : "text-foreground/30 hover:text-foreground/60 hover:bg-white/5"
                    )}
                  >
                    <Icon name="star" size={14} filled={r.favorite} />
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-wider font-bold bg-surface rounded border border-white/10 text-foreground/70">
                    {r.mode}
                  </span>
                  <span className="text-[10px] text-foreground/50 font-mono">
                    v{r.versions.length} · {relTime(r.updatedAtIso)}
                  </span>
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center p-8 text-sm text-foreground/50 border border-white/5 border-dashed rounded-xl">
              No se encontraron coincidencias.
            </div>
          )}
        </div>
      </section>

      {/* Main Detail View */}
      <section className="flex flex-col flex-1 gap-6 overflow-y-auto custom-scrollbar pr-2 pb-6">
        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-6"
            >
              <div className="glass-panel p-6 shadow-xl">
                <div className="flex flex-col xl:flex-row justify-between items-start gap-6">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-white tracking-tight mb-2">{selected.title}</h2>
                    <p className="text-sm text-foreground/60 leading-relaxed max-w-2xl bg-black/20 p-3 rounded-lg border border-white/5">
                      {selected.directive}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {selected.tags.map((t) => (
                        <span key={t} className="px-2 py-1 text-[10px] font-mono bg-primary/20 text-primary rounded-md border border-primary/30">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-3 shrink-0">
                    <div className="flex flex-wrap gap-2">
                      <CopyBtn text={versions[versions.length - 1].artifact.promptMarkdown} label="Copiar prompt" sm />
                      <Btn
                        sm
                        onClick={() =>
                          download(
                            `${slugFilename(selected.title)}.bundle.json`,
                            JSON.stringify(selected, null, 2),
                            'application/json',
                          )
                        }
                      >
                        <Icon name="download" size={13} /> bundle
                      </Btn>
                      <Btn sm variant="danger" onClick={() => setConfirmDelete(true)}>
                        <Icon name="trash" size={13} />
                      </Btn>
                    </div>
                    <Btn
                      sm
                      variant="primary"
                      onClick={() => {
                        sessionStorage.setItem('pf_open_directive', selected.directive);
                        go('studio');
                      }}
                    >
                      Abrir en Studio <Icon name="chevronRight" size={13} />
                    </Btn>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-white/10 text-[11px] font-mono text-foreground/50">
                  <span>CREADO: <span className="text-white/80">{relTime(selected.createdAtIso)}</span></span>
                  <span className="w-1 h-1 rounded-full bg-white/20" />
                  <span>ACTUALIZADO: <span className="text-white/80">{relTime(selected.updatedAtIso)}</span></span>
                  <span className="w-1 h-1 rounded-full bg-white/20" />
                  <span>TÉCNICAS: <span className="text-white/80">{versions[versions.length - 1].artifact.techniques.slice(0, 3).join(', ')}</span></span>
                </div>
              </div>

              {versions.length > 1 && (
                <div className="glass-panel p-6 shadow-xl">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Icon name="clock" size={18} /> Auditoría de Evolución Temporal
                  </h3>
                  
                  <div className="flex flex-wrap items-center gap-3 mb-6 bg-black/20 p-3 rounded-lg border border-white/5">
                    <select 
                      className="bg-surface border border-white/10 rounded-md px-2 py-1.5 text-xs text-foreground outline-none focus:border-primary max-w-[200px] truncate"
                      value={verA} 
                      onChange={(e) => setVerA(Number(e.target.value))}
                    >
                      {versions.map((v, i) => (
                        <option key={v.v} value={i}>
                          v{v.v} — {v.changelog.slice(0, 40)}
                        </option>
                      ))}
                    </select>
                    
                    <div className="text-primary/50"><Icon name="chevronRight" size={14} /></div>
                    
                    <select 
                      className="bg-surface border border-white/10 rounded-md px-2 py-1.5 text-xs text-foreground outline-none focus:border-primary max-w-[200px] truncate"
                      value={verB} 
                      onChange={(e) => setVerB(Number(e.target.value))}
                    >
                      {versions.map((v, i) => (
                        <option key={v.v} value={i}>
                          v{v.v} — {v.changelog.slice(0, 40)}
                        </option>
                      ))}
                    </select>
                    
                    {diffOps && diffOps.length > 0 && (
                      <div className="flex gap-2 ml-auto text-xs font-mono font-bold bg-black/40 px-3 py-1.5 rounded-md border border-white/5">
                        <span className="text-green-400">+{diffStats(diffOps).ins}</span>
                        <span className="text-danger">−{diffStats(diffOps).del}</span>
                      </div>
                    )}
                  </div>
                  
                  {diffOps === null || diffOps.length === 0 ? (
                    <div className="p-8 text-center text-sm text-foreground/40 border border-white/5 border-dashed rounded-xl">
                      Elige dos versiones distintas para realizar el análisis de diferencias.
                    </div>
                  ) : (
                    <div className="font-mono text-xs leading-relaxed bg-black/40 rounded-xl border border-white/10 overflow-hidden shadow-inner">
                      {diffOps.map((op, i) => (
                        <div key={i} className={cn(
                          "flex whitespace-pre-wrap px-4 py-1",
                          op.type === 'ins' ? "bg-green-500/10 text-green-300" : op.type === 'del' ? "bg-red-500/10 text-red-300" : "text-foreground/70 opacity-50"
                        )}>
                          <span className={cn(
                            "w-6 shrink-0 font-bold select-none",
                            op.type === 'ins' ? "text-green-500" : op.type === 'del' ? "text-red-500" : "text-transparent"
                          )}>
                            {op.type === 'ins' ? '+' : op.type === 'del' ? '−' : ' '}
                          </span>
                          <span className="break-all">{op.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <Modal open={confirmDelete} title="⚠️ Eliminación Irreversible" onClose={() => setConfirmDelete(false)}>
                <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl mb-6">
                  <p className="text-sm text-danger font-medium">Se purgará «{selected.title}» junto con sus {versions.length} versiones de la base de datos local. Esta acción destruirá la información sin posibilidad de recuperación.</p>
                </div>
                <div className="flex justify-end gap-3 mt-4">
                  <Btn onClick={() => setConfirmDelete(false)}>Abortar</Btn>
                  <Btn variant="danger" onClick={() => void remove(selected)}>
                    Purgar Registro
                  </Btn>
                </div>
              </Modal>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
