import { useUi } from '@/stores/ui';
import { Icon } from './common/Icon';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './common/ui';

export function Toasts(): JSX.Element {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismiss);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div 
            key={t.id} 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            layout
            className={cn(
              "flex items-center gap-3 p-4 rounded-xl shadow-2xl min-w-[320px] max-w-md pointer-events-auto backdrop-blur-xl border border-white/10",
              t.kind === 'ok' ? "bg-green-500/20 text-green-50" : 
              t.kind === 'warn' ? "bg-amber-500/20 text-amber-50" : 
              t.kind === 'err' ? "bg-red-500/20 text-red-50" : 
              "bg-surface/80 text-foreground"
            )}
          >
            <div className={cn(
              "shrink-0 flex items-center justify-center w-8 h-8 rounded-full",
              t.kind === 'ok' ? "bg-green-500/20 text-green-400" : 
              t.kind === 'warn' ? "bg-amber-500/20 text-amber-400" : 
              t.kind === 'err' ? "bg-red-500/20 text-red-400" : 
              "bg-white/10 text-white"
            )}>
              <Icon name={t.kind === 'ok' ? 'check' : t.kind === 'warn' ? 'bolt' : t.kind === 'err' ? 'close' : 'sparkles'} size={16} />
            </div>
            
            <span className="flex-1 text-sm font-medium leading-tight shadow-sm drop-shadow-md">
              {t.message}
            </span>
            
            <button 
              className="shrink-0 p-1.5 rounded-lg opacity-70 hover:opacity-100 hover:bg-white/10 transition-colors outline-none" 
              onClick={() => dismiss(t.id)} 
              aria-label="Descartar"
            >
              <Icon name="close" size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
