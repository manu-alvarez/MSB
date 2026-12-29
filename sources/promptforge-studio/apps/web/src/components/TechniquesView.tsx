import { useMemo, useState } from 'react';
import { TECHNIQUES, TECHNIQUE_FAMILIES, type TechniqueFamily } from '@pgen/core';
import { go } from '@/lib/router';
import { useUi } from '@/stores/ui';
import { Btn, ComplexityDots, Empty, FamilyBadge } from './common/ui';
import { Icon } from './common/Icon';
import { motion, AnimatePresence } from 'framer-motion';

const FAMILY_ORDER: TechniqueFamily[] = TECHNIQUE_FAMILIES.map((f) => f.id);

const FAMILY_LABELS: Record<TechniqueFamily, string> = Object.fromEntries(
  TECHNIQUE_FAMILIES.map((f) => [f.id, f.label]),
) as Record<TechniqueFamily, string>;

export function TechniquesView(): JSX.Element {
  const [query, setQuery] = useState('');
  const toast = useUi((s) => s.toast);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = TECHNIQUES.filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.summaryEs.toLowerCase().includes(q) ||
        t.family.includes(q),
    );
    return FAMILY_ORDER.map((f) => ({ family: f, items: list.filter((t) => t.family === f) })).filter(
      (g) => g.items.length > 0,
    );
  }, [query]);

  function useInStudio(id: string): void {
    sessionStorage.setItem('pf_technique_pick', JSON.stringify([id]));
    toast(`«${id}» fijado para el Studio`, 'ok');
    go('studio');
  }

  return (
    <div className="flex flex-col gap-8 w-full max-w-7xl mx-auto pb-12">
      <div className="flex flex-col gap-6">
        <div className="relative max-w-2xl">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none opacity-50">
            <Icon name="search" size={16} />
          </div>
          <input
            type="text"
            placeholder="Busca una técnica de prompting por nombre, familia o caso de uso…"
            className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm text-white placeholder:text-white/20 shadow-inner"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 p-4 bg-primary/10 border border-primary/20 rounded-xl text-primary font-medium text-sm shadow-[0_0_15px_rgba(99,102,241,0.15)]">
          <Icon name="bolt" size={16} />
          <span>El motor cognitivo selecciona la mejor técnica automáticamente. Fija una aquí solo si deseas forzarla en tu próximo prompt.</span>
        </div>
      </div>

      {grouped.length === 0 && (
        <div className="flex-1 flex items-center justify-center min-h-[400px]">
          <Empty icon="search" message="Sin resultados en la taxonomía actual." />
        </div>
      )}

      <div className="flex flex-col gap-12">
        <AnimatePresence>
          {grouped.map((g, groupIndex) => (
            <motion.section 
              key={g.family}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: groupIndex * 0.1 }}
              className="flex flex-col gap-4"
            >
              <div className="flex items-center gap-3 border-b border-white/10 pb-2">
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {FAMILY_LABELS[g.family]}
                </h2>
                <span className="px-2 py-0.5 text-xs font-mono bg-surface rounded-md border border-white/10 text-foreground/70">
                  {g.items.length} TÉCNICAS
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {g.items.map((t, i) => (
                  <motion.article 
                    key={t.id} 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (groupIndex * 0.1) + (i * 0.05) }}
                    className="glass-panel p-5 shadow-xl flex flex-col gap-4 group hover:border-primary/30 transition-colors"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <strong className="text-base font-bold text-white leading-tight group-hover:text-primary transition-colors">
                        {t.name}
                      </strong>
                      <div className="shrink-0 bg-surface/50 px-2 py-1 rounded-md border border-white/5">
                        <ComplexityDots n={t.complexity} />
                      </div>
                    </div>
                    
                    <FamilyBadge family={t.family} />
                    
                    <div className="flex flex-col gap-3 flex-1">
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {t.summaryEs}
                      </p>
                      
                      <div className="bg-black/30 p-3 rounded-lg border border-white/5 text-xs">
                        <strong className="text-white/90 block mb-1">Mecanismo Operativo:</strong> 
                        <span className="text-foreground/70">{t.mechanismEs}</span>
                      </div>
                      
                      <div className="text-xs">
                        <strong className="text-white/90 block mb-1">Casos de Uso:</strong>
                        <ul className="list-disc pl-4 text-foreground/70 space-y-1">
                          {t.whenToUseEs.map((w, i) => (
                            <li key={i}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {t.refs.map((r) => (
                        <span key={r} className="px-1.5 py-0.5 text-[9px] font-mono uppercase bg-surface/50 border border-white/5 rounded text-foreground/60 truncate max-w-full" title={r}>
                          {r.split('·')[0].trim()}
                        </span>
                      ))}
                    </div>
                    
                    <div className="pt-4 border-t border-white/5 mt-auto flex justify-end">
                      <Btn sm onClick={() => useInStudio(t.id)}>
                        Forzar en Studio <Icon name="chevronRight" size={14} className="ml-1" />
                      </Btn>
                    </div>
                  </motion.article>
                ))}
              </div>
            </motion.section>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
