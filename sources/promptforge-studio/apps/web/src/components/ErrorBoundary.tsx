import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error): void {
    console.error('[PromptForge] error capturado:', error);
  }

  render(): ReactNode {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
        <div className="card card-pad" style={{ maxWidth: 520 }}>
          <h2>Algo se rompió</h2>
          <p className="muted small mono">{this.state.error.message}</p>
          <button className="btn primary" onClick={() => location.reload()}>
            Recargar PromptForge
          </button>
        </div>
      </div>
    );
  }
}
