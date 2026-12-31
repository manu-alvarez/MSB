import { useEffect, useState } from 'react';
import { Icon, type IconName } from './common/Icon';
import { useSettings } from '@/stores/settings';
import { parseHash, go, type ViewId } from '@/lib/router';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './common/ui';

export type { ViewId };
export { go, parseHash };

const NAV: { id: ViewId; label: string; icon: IconName }[] = [
  { id: 'studio', label: 'Studio', icon: 'sparkles' },
  { id: 'library', label: 'Biblioteca', icon: 'library' },
  { id: 'techniques', label: 'Técnicas', icon: 'grid' },
  { id: 'evals', label: 'Evaluaciones', icon: 'evals' },
  { id: 'settings', label: 'Ajustes', icon: 'settings' },
  { id: 'about', label: 'Acerca de', icon: 'about' },
];

interface ShellProps {
  route: { view: ViewId; id: string | null };
  renderView: (route: { view: ViewId; id: string | null }) => JSX.Element;
}

export function Shell({ route, renderView }: ShellProps): JSX.Element {
  const [online, setOnline] = useState(navigator.onLine);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const theme = useSettings((s) => s.theme);
  const toggleTheme = useSettings((s) => s.toggleTheme);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const titles: Record<ViewId, [string, string]> = {
    studio: ['¡Hola! ¿Qué vamos a crear hoy?', 'Escribe lo que necesitas y lo convierto en un prompt que realmente funciona.'],
    library: ['Tus prompts guardados', 'Aquí tienes todo lo que has creado. Puedes revisarlo, compararlo y volver a usarlo cuando quieras.'],
    techniques: ['Cómo hago magia', 'Te explico de forma sencilla las técnicas que hacen que tu prompt sea más listo.'],
    evals: ['¿Funciona bien?', 'Prueba tu prompt antes de usarlo y asegúrate de que da justo lo que esperas.'],
    settings: ['Ajustes', 'Cambia el aspecto y conecta tu IA si quieres ir un paso más allá.'],
    about: ['Sobre PromptForge', 'Una herramienta para que hables con la IA de forma fácil, clara y efectiva.'],
  };

  const handleNav = (id: ViewId) => {
    go(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="forge-shell flex flex-col md:flex-row w-full h-screen overflow-hidden bg-transparent text-foreground selection:bg-primary/50 relative">
      {/* Cinematic Vignette */}
      <div className="forge-ambient absolute inset-0 pointer-events-none z-0" />
      
      {/* Floating Ghost Elements */}
      <div className="absolute top-20 left-[20%] w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-20 right-[20%] w-80 h-80 bg-accent/15 rounded-full blur-[120px] pointer-events-none" style={{ animationDelay: '1s' }} />

      {/* MOBILE TOP BAR (Hidden on Desktop) */}
      <header className="forge-mobile-top flex md:hidden items-center justify-between px-4 py-3 bg-black/80 backdrop-blur-2xl border-b border-primary/30 z-30 flex-shrink-0">
        <div className="flex items-center gap-2.5" onClick={() => handleNav('studio')}>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-black border border-primary text-primary font-mono font-bold text-sm shadow-[0_0_10px_rgba(0,255,255,0.6)]">
            »_
          </div>
          <span className="font-bold tracking-tight text-base text-primary neon-text">PromptForge</span>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-lg text-foreground/70 hover:text-primary transition-colors"
            title="Cambiar Tema"
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-primary border border-primary/30 bg-primary/10 shadow-[0_0_10px_rgba(0,255,255,0.2)]"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
          >
            <Icon name={mobileMenuOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </header>

      {/* MOBILE SLIDE-OVER DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -300 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="forge-mobile-drawer fixed inset-0 z-40 md:hidden bg-black/95 backdrop-blur-3xl flex flex-col p-6 pt-6"
          >
            <button type="button" className="self-end p-3 mb-4 rounded-lg border border-primary/40 text-primary" onClick={() => setMobileMenuOpen(false)} aria-label="Cerrar menú"><Icon name="close" size={22} /></button>
            <nav className="flex-1 space-y-3 overflow-y-auto min-h-0">
              {NAV.map((n) => {
                const active = route.view === n.id;
                return (
                  <button
                    key={n.id}
                    onClick={() => handleNav(n.id)}
                    className={cn(
                      "flex items-center w-full gap-4 px-4 py-3.5 text-base font-semibold rounded-xl transition-all",
                      active ? "text-primary bg-primary/15 border border-primary/50 shadow-[0_0_15px_rgba(0,255,255,0.3)]" : "text-foreground/80 hover:bg-white/5"
                    )}
                  >
                    <Icon name={n.icon} size={22} className={active ? "text-primary" : ""} />
                    <span>{n.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-6 border-t border-primary/20 flex flex-col gap-3">
              <div className="flex items-center gap-2 px-4 py-2.5 text-xs font-mono text-primary bg-black rounded-lg border border-primary/30">
                <span className={cn("w-2 h-2 rounded-full", online ? "bg-primary shadow-[0_0_8px_rgba(0,255,255,0.8)]" : "bg-danger")} />
                {online ? 'Compilador local · red disponible' : 'Compilador local · sin red'}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP ASIDE (Hidden on Mobile) */}
      <aside className="hidden md:flex flex-col w-[260px] flex-shrink-0 bg-black/60 backdrop-blur-2xl border-r border-primary/30 shadow-[4px_0_40px_rgba(0,255,255,0.1)] z-20">
        <div className="flex items-center gap-3 p-6 mb-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-black border border-primary text-primary font-mono font-bold shadow-[0_0_15px_rgba(0,255,255,0.6),inset_0_0_10px_rgba(0,255,255,0.4)] neon-text">
            »_
          </div>
          <div className="font-bold tracking-tight text-lg text-primary neon-text">
            PromptForge
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-2 overflow-y-auto custom-scrollbar">
          {NAV.map((n) => {
            const active = route.view === n.id;
            return (
              <button
                key={n.id}
                className={cn(
                  "relative flex items-center w-full gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 outline-none group overflow-hidden",
                  active ? "text-primary bg-primary/10 border border-primary/50 shadow-[0_0_15px_rgba(0,255,255,0.2)]" : "text-foreground/70 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10"
                )}
                onClick={() => go(n.id)}
                aria-current={active ? 'page' : undefined}
              >
                {active && (
                  <motion.div
                    layoutId="active-nav"
                    className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className={cn(
                  "relative z-10 flex items-center justify-center w-5 opacity-80 group-hover:opacity-100 transition-opacity",
                  active ? "neon-text" : ""
                )}>
                  <Icon name={n.icon} size={18} />
                </span>
                <span className={cn(
                  "relative z-10",
                  active ? "neon-text" : ""
                )}>{n.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-primary/30 bg-black/40">
          <button 
            className="flex items-center w-full gap-3 px-4 py-2.5 mb-2 text-xs font-medium rounded-lg text-foreground/60 hover:text-primary hover:bg-primary/10 hover:border-primary/30 border border-transparent transition-all"
            onClick={toggleTheme}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={14} />
            <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}</span>
          </button>
          <div className="flex items-center gap-2 px-4 py-2 text-[11px] font-mono text-primary tracking-wider uppercase bg-black rounded-md border border-primary/30 shadow-[inset_0_0_10px_rgba(0,255,255,0.2)]">
            <span
              className={cn(
                "w-2 h-2 rounded-full",
                online ? "bg-primary shadow-[0_0_8px_rgba(0,255,255,0.8)]" : "bg-danger shadow-[0_0_8px_rgba(255,0,85,0.8)]"
              )}
            />
            {online ? 'Compilador local · red disponible' : 'Compilador local · sin conexión'}
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <main className="relative flex flex-col flex-1 min-w-0 h-full overflow-hidden z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={route.view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="forge-page flex flex-col flex-1 h-full w-full overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-10 pb-24 md:pb-10"
          >
            {route.view !== 'studio' && (
              <header className="mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mb-2 neon-text">{titles[route.view][0]}</h1>
                <p className="text-primary/80 text-sm sm:text-lg max-w-2xl leading-relaxed neon-text-secondary">{titles[route.view][1]}</p>
              </header>
            )}
            
            <div className="relative flex-1 w-full max-w-5xl mx-auto">
              {renderView(route)}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="forge-mobile-nav flex md:hidden items-center justify-around fixed bottom-0 left-0 right-0 h-16 bg-black/90 backdrop-blur-2xl border-t border-primary/30 z-30 px-2 shadow-[0_-5px_20px_rgba(0,0,0,0.8)]">
        {[NAV[0], NAV[1], NAV[2], NAV[4]].map((n) => {
          const active = route.view === n.id;
          return (
            <button
              key={n.id}
              onClick={() => handleNav(n.id)}
              className={cn(
                "flex flex-col items-center justify-center flex-1 py-1 gap-1 text-[11px] font-medium transition-colors",
                active ? "text-primary font-bold neon-text" : "text-foreground/60 hover:text-white"
              )}
            >
              <Icon name={n.icon} size={20} className={active ? "text-primary" : ""} />
              <span>{n.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
