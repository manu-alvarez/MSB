import { useEffect, useState } from 'react';
import { Shell, type ViewId } from './components/Shell';
import { parseHash } from './lib/router';
import { Toasts } from './components/Toasts';
import { Studio } from './components/Studio';
import { Library } from './components/Library';
import { TechniquesView } from './components/TechniquesView';
import { EvalsView } from './components/EvalsView';
import { SettingsView } from './components/SettingsView';
import { About } from './components/About';
import { applyThemeDom, useSettings } from './stores/settings';
import { ensureSeedSamples } from './db/db';

function renderView(route: { view: ViewId; id: string | null }): JSX.Element {
  switch (route.view) {
    case 'library':
      return <Library initialId={route.id} />;
    case 'techniques':
      return <TechniquesView />;
    case 'evals':
      return <EvalsView />;
    case 'settings':
      return <SettingsView />;
    case 'about':
      return <About />;
    default:
      return <Studio />;
  }
}

export default function App(): JSX.Element {
  const theme = useSettings((s) => s.theme);
  const [route, setRoute] = useState<{ view: ViewId; id: string | null }>(() => parseHash());

  useEffect(() => {
    applyThemeDom(theme);
  }, [theme]);

  useEffect(() => {
    void ensureSeedSamples();
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    const boot = document.getElementById('boot');
    if (boot) boot.remove();
    if (!location.hash) goHashDefault();
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <>
      <Shell route={route} renderView={renderView} />
      <Toasts />
    </>
  );
}

function goHashDefault(): void {
  location.hash = '#/studio';
}
