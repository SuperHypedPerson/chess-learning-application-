import { useEffect, useState } from 'react';
import { Nav, type Route } from './components/Nav';
import { Today } from './screens/Today';
import { Drill, type SessionState } from './screens/Drill';
import { Review } from './screens/Review';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { Learn } from './screens/Learn';
import { Lesson } from './screens/Lesson';
import { Lab } from './screens/Lab';
import { GameReview } from './screens/GameReview';
import { Play } from './screens/Play';
import { getItem } from './content';
import { useProgress } from './state/ProgressContext';
import { ymd } from './domain/dates';

const ROUTES: Route[] = ['today', 'learn', 'lab', 'play', 'games', 'review', 'progress', 'settings', 'drill'];

function routeFromHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, '') as Route;
  return ROUTES.includes(h) ? h : 'today';
}

export function App() {
  const [route, setRoute] = useState<Route>(routeFromHash());
  const [session, setSession] = useState<SessionState | null>(null);
  const [summary, setSummary] = useState<{ correct: number; total: number } | null>(null);
  const { settings, loaded } = useProgress();

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Theme: 'system' follows the device; 'light' and 'dark' are explicit.
  useEffect(() => {
    const apply = () => {
      const dark =
        settings.theme === 'dark' ||
        (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [settings.theme]);

  function go(r: Route) {
    window.location.hash = `#/${r}`;
    setRoute(r);
    setSummary(null);
  }

  function start(ids: string[]) {
    if (ids.length === 0) return;
    setSession({ ids, index: 0, results: [] });
    setSummary(null);
    go('drill');
  }

  if (!loaded) {
    return <div className="loading">Loading…</div>;
  }

  const today = ymd(new Date());

  let body: React.ReactNode;
  const runnerProps = {
    session: session as SessionState,
    onAdvance: (results: SessionState['results']) => setSession((s) => (s ? { ...s, index: s.index + 1, results } : s)),
    onFinish: (results: SessionState['results']) => {
      setSession(null);
      go('today'); // go() clears the summary, so the summary is set after it.
      setSummary({ correct: results.filter((r) => r.correct).length, total: results.length });
    },
  };

  if (route === 'drill' && session) {
    const isLesson = getItem(session.ids[session.index])?.kind === 'lesson';
    body = isLesson ? <Lesson {...runnerProps} /> : <Drill {...runnerProps} />;
  } else if (route === 'learn') {
    body = <Learn onStart={start} onGames={() => go('games')} />;
  } else if (route === 'lab') {
    body = <Lab />;
  } else if (route === 'play') {
    body = <Play />;
  } else if (route === 'games') {
    body = <GameReview />;
  } else if (route === 'review') {
    body = <Review today={today} onStart={start} />;
  } else if (route === 'progress') {
    body = (
      <>
        <Progress />
        <div className="footer-actions"><button className="secondary" onClick={() => go('settings')}>Settings</button></div>
      </>
    );
  } else if (route === 'settings') {
    body = <Settings />;
  } else {
    body = <Today today={today} onStart={start} />;
  }

  return (
    <div className="app">
      <Nav route={route === 'drill' ? 'today' : route} onNavigate={go} />
      <main className="main">
        {summary && (
          <div className="card summary" role="status">
            Session done: {summary.correct} of {summary.total} correct.
          </div>
        )}
        {body}
      </main>
    </div>
  );
}
