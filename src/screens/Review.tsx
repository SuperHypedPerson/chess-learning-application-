import { DRILLS } from '../content/drills';
import { MOTIFS } from '../domain/motifs';
import { dueItems, daysUntilDue } from '../domain/srs';
import { useProgress } from '../state/ProgressContext';
import { SESSION_SIZE } from '../domain/session';

export function Review({ today, onStart }: { today: string; onStart: (ids: string[]) => void }) {
  const { schedules } = useProgress();
  const due = dueItems(schedules, today);
  const byId = new Map(DRILLS.map((d) => [d.id, d]));
  const ids = due.map((s) => s.itemId).slice(0, SESSION_SIZE);

  return (
    <section className="screen">
      <header className="screen-head">
        <h1>Review</h1>
        <p className="muted">
          {due.length === 0 ? 'Nothing due today.' : `${due.length} due today.`}
        </p>
      </header>

      {due.length > 0 && (
        <button className="primary block" onClick={() => onStart(ids)}>
          Review {ids.length} {ids.length === 1 ? 'item' : 'items'}
        </button>
      )}

      <div className="card">
        {due.length === 0 ? (
          <p className="muted">Reviews appear here on the day they are due. Next items are on the Today screen.</p>
        ) : (
          <ul className="plain-list">
            {due.map((s) => {
              const d = byId.get(s.itemId);
              return (
                <li key={s.id}>
                  <span>
                    {d?.title ?? s.itemId}
                    <span className="tag">{d ? MOTIFS[d.motif].name : ''}</span>
                  </span>
                  <span className="muted">
                    {daysUntilDue(s, today) === 0 ? 'due today' : 'overdue'}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
