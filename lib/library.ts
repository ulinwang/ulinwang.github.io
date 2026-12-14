export const views = ['shelf','discover','index'] as const;
export type LibraryView = typeof views[number];
export function libraryView(value: string | null): LibraryView {
  return views.find(v => v===value) ?? 'shelf';
}
export function libraryPath(series: string, view: LibraryView, work?: string) {
  const base = series ? `/projects/series/${encodeURIComponent(series.toLowerCase())}` : '/projects';
  const query = new URLSearchParams();
  if (view!=='shelf') query.set('view',view);
  if (work) query.set('work',work);
  return query.size ? `${base}?${query}` : base;
}
