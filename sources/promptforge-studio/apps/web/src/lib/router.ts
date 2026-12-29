export type ViewId = 'studio' | 'library' | 'techniques' | 'evals' | 'settings' | 'about';

export function parseHash(): { view: ViewId; id: string | null } {
  const raw = location.hash.replace(/^#\/?/, '');
  const [v, id] = raw.split('/');
  const views: ViewId[] = ['studio', 'library', 'techniques', 'evals', 'settings', 'about'];
  const view = (views.includes(v as ViewId) ? v : 'studio') as ViewId;
  return { view, id: id || null };
}

export function go(view: ViewId, id?: string): void {
  location.hash = `#/${view}${id ? '/' + id : ''}`;
}
