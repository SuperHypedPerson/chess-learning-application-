import { CONTENT_IDS, LEVELS, MAX_LEVEL, PLAN_ITEMS, getItem } from '../content';
import { adaptivePlan } from '../domain/adaptive';
import { currentLevel, unlockedIds } from '../domain/progression';
import { useProgress } from '../state/ProgressContext';
import { SESSION_SIZE, streakDays } from '../domain/session';
import { addDays, daysBetween } from '../domain/dates';
import { dueItems } from '../domain/srs';
import { motifStrength } from '../domain/strength';
import { MOTIFS, MOTIF_IDS } from '../domain/motifs';

export function Today({ today, onStart }: { today: string; onStart: (ids: string[]) => void }) {
  const { schedules, attempts } = useProgress();
  const level = currentLevel(attempts, LEVELS, MAX_LEVEL);
  const contentIds = unlockedIds(CONTENT_IDS, LEVELS, level);
  const plan = adaptivePlan(schedules, attempts, PLAN_ITEMS, today);
  const dueToday = dueItems(schedules, today);
  const upcoming = schedules
    .filter((s) => !s.deleted && s.due > today)
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .slice(0, 3);

  const activeDays = new Set(attempts.filter((a) => !a.deleted).map((a) => a.date));
  const streak = streakDays(activeDays, today, (d) => addDays(d, -1));

  const strengths = MOTIF_IDS.flatMap((id) => {
    const st = motifStrength(attempts, id);
    return st ? [{ id, name: MOTIFS[id].name, share: st.share }] : [];
  });

  const minutes = Math.max(1, Math.round(plan.length * 1.9));
  const dueIds = new Set(dueToday.map((d) => d.itemId));

  return (
    <section className="screen">
      <header className="screen-head">
        <h1>Today</h1>
        <p className="muted">
          {streak > 0 ? `${streak}-day streak` : 'Start a streak today'} · Level {level} of {MAX_LEVEL}
        </p>
      </header>

      <div className="card hero">
        {plan.length > 0 ? (
          <>
            <p className="lead">
              {plan.length} {plan.length === 1 ? 'item' : 'items'}, about {minutes} minutes.
            </p>
            <p className="muted">
              {dueToday.length > 0
                ? `${Math.min(dueToday.length, SESSION_SIZE)} due for review, the rest are new.`
                : 'Nothing due for review. These are new drills.'}
            </p>
            <button className="primary" onClick={() => onStart(plan)}>
              Start today&apos;s session
            </button>
          </>
        ) : (
          <>
            <p className="lead">You are caught up.</p>
            <p className="muted">Nothing is due and every drill has been seen. Practise any of them again.</p>
            <button className="primary" onClick={() => onStart(contentIds.slice(0, SESSION_SIZE))}>
              Practise anyway
            </button>
          </>
        )}
      </div>

      {plan.length > 0 && (
        <div className="card">
          <h2>Today&apos;s plan</h2>
          <ul className="plain-list">
            {plan.map((id) => {
              const d = getItem(id);
              return (
                <li key={id}>
                  <span>{d ? d.title : id}</span>
                  <span className="tag">{dueIds.has(id) ? 'Review' : 'New'}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {strengths.length > 0 && (
        <div className="card">
          <h2>Motif strength</h2>
          <p className="muted fine">Share correct over your last 20 attempts.</p>
          <ul className="plain-list">
            {strengths.map((m) => (
              <li key={m.id}>
                <span>{m.name}</span>
                <span className="strength">
                  <span className="strength-bar"><i style={{ width: `${Math.round(m.share * 100)}%` }} /></span>
                  <span className="muted fine">{Math.round(m.share * 100)}%</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {upcoming.length > 0 && (
        <div className="card">
          <h2>Coming up</h2>
          <ul className="plain-list">
            {upcoming.map((s) => {
              const d = getItem(s.itemId);
              const days = daysBetween(today, s.due);
              return (
                <li key={s.id}>
                  <span>{d ? d.title : s.itemId}</span>
                  <span className="muted">{days === 1 ? 'tomorrow' : `in ${days} days`}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}


    </section>
  );
}
