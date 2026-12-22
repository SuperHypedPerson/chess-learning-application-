export type Route = 'today' | 'learn' | 'lab' | 'play' | 'games' | 'review' | 'progress' | 'settings' | 'drill';

const TABS: { id: Route; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'learn', label: 'Learn' },
  { id: 'lab', label: 'Lab' },
  { id: 'play', label: 'Play' },
  { id: 'review', label: 'Review' },
  { id: 'progress', label: 'Progress' },
];

export function Nav({ route, onNavigate }: { route: Route; onNavigate: (r: Route) => void }) {
  return (
    <nav className="nav" aria-label="Main">
      <div className="nav-brand">Chess Drills</div>
      {TABS.map((t) => (
        <button
          key={t.id}
          className={`nav-item${route === t.id ? ' is-active' : ''}`}
          onClick={() => onNavigate(t.id)}
          aria-current={route === t.id ? 'page' : undefined}
        >
          {t.label}
        </button>
      ))}
    </nav>
  );
}
