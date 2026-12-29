import { useMemo, useState, type ReactNode } from 'react';
import { renderMd } from '@/lib/md';
import { copyText } from '@/lib/files';
import { Icon } from './Icon';
import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Utility for Tailwind class merging */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type BtnVariant = 'ghost' | 'primary' | 'danger';

export function Btn({
  variant = 'ghost',
  sm,
  className,
  children,
  ...rest
}: Omit<HTMLMotionProps<"button">, 'children'> & {
  variant?: BtnVariant;
  sm?: boolean;
  children?: React.ReactNode;
}): JSX.Element {
  const baseStyle = "relative inline-flex items-center justify-center font-medium transition-all duration-300 overflow-hidden";
  const sizeStyle = sm ? "px-3 py-1.5 text-xs rounded-lg gap-1.5" : "px-4 py-2 text-sm rounded-xl gap-2";
  
  const variants = {
    ghost: "bg-surface/50 text-foreground hover:bg-surface-highlight border border-white/5 hover:border-white/20",
    primary: "bg-primary/90 text-primary-foreground shadow-glow hover:shadow-glow-lg border border-white/20 hover:bg-primary",
    danger: "bg-danger/80 text-white shadow-[0_0_15px_-5px_rgba(239,68,68,0.5)] border border-white/10 hover:bg-danger",
  };

  return (
    <motion.button 
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95, transition: { type: "spring", stiffness: 400, damping: 10 } }}
      className={cn(baseStyle, sizeStyle, variants[variant], className)} 
      {...rest}
    >
      <span className="relative z-10 flex items-center justify-center gap-inherit">
        {children}
      </span>
      {/* Glow effect on primary */}
      {variant === 'primary' && (
        <span className="absolute inset-0 z-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 opacity-0 hover:opacity-100 transition-opacity duration-500 blur-md" />
      )}
    </motion.button>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5 mb-4">
      <label className="text-sm font-medium text-foreground/90 uppercase tracking-wider text-[11px]">{label}</label>
      {children}
      {hint && <span className="text-xs text-foreground/50">{hint}</span>}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}): JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={cn("flex items-center gap-3 cursor-pointer group")}
      onClick={() => onChange(!checked)}
    >
      <div className={cn(
        "relative w-10 h-5 rounded-full transition-colors duration-300 border",
        checked ? "bg-primary border-primary" : "bg-surface border-white/10 group-hover:border-white/20"
      )}>
        <motion.div 
          layout
          initial={false}
          animate={{ x: checked ? 20 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="absolute top-[2px] w-4 h-4 bg-white rounded-full shadow-sm" 
        />
      </div>
      <span className="text-sm text-foreground/80 group-hover:text-foreground transition-colors">{label}</span>
    </button>
  );
}

export function Seg<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { v: T; l: string }[];
  onChange: (v: T) => void;
}): JSX.Element {
  return (
    <div className="flex items-center p-1 bg-surface border border-white/5 rounded-xl gap-1" role="tablist">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="tab"
          aria-selected={o.v === value}
          className={cn(
            "relative px-4 py-1.5 text-xs font-medium rounded-lg transition-colors duration-200 z-10",
            o.v === value ? "text-foreground" : "text-foreground/50 hover:text-foreground/80"
          )}
          onClick={() => onChange(o.v)}
        >
          {o.v === value && (
            <motion.div 
              layoutId="seg-indicator"
              className="absolute inset-0 bg-surface-highlight border border-white/10 rounded-lg -z-10 shadow-sm"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          {o.l}
        </button>
      ))}
    </div>
  );
}

export interface TabDef {
  id: string;
  label: string;
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: TabDef[];
  active: string;
  onChange: (id: string) => void;
}): JSX.Element {
  return (
    <div className="flex items-center border-b border-white/10 w-full" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={t.id === active}
          className={cn(
            "relative px-4 py-3 text-sm font-medium transition-colors outline-none",
            t.id === active ? "text-primary" : "text-foreground/60 hover:text-foreground"
          )}
          onClick={() => onChange(t.id)}
        >
          {t.id === active && (
            <motion.div
              layoutId="tab-indicator"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(99,102,241,0.5)]"
            />
          )}
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function CopyBtn({
  text,
  label,
  sm = true,
}: {
  text: string;
  label?: string;
  sm?: boolean;
}): JSX.Element {
  const [done, setDone] = useState(false);
  return (
    <Btn
      sm={sm}
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        }
      }}
      title="Copiar al portapapeles"
    >
      <Icon name={done ? 'check' : 'copy'} size={sm ? 13 : 15} />
      {label ? (done ? 'Copiado' : label) : null}
    </Btn>
  );
}

export function CodeBlock({ lang, text }: { lang: string; text: string }): JSX.Element {
  return (
    <div className="relative rounded-xl bg-[#0d0d0f] border border-white/5 overflow-hidden group">
      <div className="flex items-center justify-between px-4 py-2 bg-white/[0.02] border-b border-white/5">
        <span className="text-xs font-mono text-foreground/40">{lang}</span>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <CopyBtn text={text} />
        </div>
      </div>
      <pre className="p-4 overflow-x-auto text-sm font-mono text-foreground/90">
        <code>{text}</code>
      </pre>
    </div>
  );
}

export function Markdown({ src }: { src: string }): JSX.Element {
  const html = useMemo(() => renderMd(src), [src]);
  return <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}): JSX.Element | null {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="glass-panel w-full max-w-2xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden" 
            role="dialog" 
            aria-modal="true"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
              <strong className="text-lg font-medium">{title}</strong>
              <button className="p-2 text-foreground/50 hover:text-foreground hover:bg-white/10 rounded-lg transition-colors" onClick={onClose} aria-label="Cerrar">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="p-4 overflow-y-auto custom-scrollbar">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Empty({
  icon,
  message,
  children,
}: {
  icon: Parameters<typeof Icon>[0]['name'];
  message: string;
  children?: ReactNode;
}): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center text-foreground/50">
      <div className="mb-4 p-4 bg-surface rounded-full shadow-inner border border-white/5">
        <Icon name={icon} size={32} />
      </div>
      <p className="mb-6 font-medium">{message}</p>
      {children}
    </div>
  );
}

export function Spinner(): JSX.Element {
  return <span className="inline-block w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" aria-label="Cargando" />;
}

export function ComplexityDots({ n }: { n: number }): JSX.Element {
  return (
    <span className="flex items-center gap-[3px]" title={`Complejidad ${n}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "w-1.5 h-1.5 rounded-full border transition-colors",
            i <= n ? "bg-primary border-primary" : "bg-white/5 border-white/10"
          )}
        />
      ))}
    </span>
  );
}

export function ScoreBar({ value01 }: { value01: number }): JSX.Element {
  return (
    <div className="h-1.5 w-full bg-surface rounded-full overflow-hidden border border-white/5">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${Math.round(Math.max(0, Math.min(1, value01)) * 100)}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="h-full bg-primary" 
      />
    </div>
  );
}

export function FamilyBadge({ family }: { family: string }): JSX.Element {
  return <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border border-white/10 bg-surface/50 text-foreground/80">{family}</span>;
}
