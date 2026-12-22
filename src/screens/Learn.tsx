import { LESSONS } from '../content/lessons';
import { useProgress } from '../state/ProgressContext';
import { currentLevel } from '../domain/progression';
import { LEVELS, MAX_LEVEL } from '../content';
import { MOTIFS } from '../domain/motifs';

export function Learn({ onStart, onGames }: { onStart: (ids: string[]) => void; onGames: () => void }) {
  const { attempts } = useProgress();
  const level = currentLevel(attempts, LEVELS, MAX_LEVEL);
  const doneIds = new Set(attempts.filter((a) => a.correct && !a.deleted).map((a) => a.itemId));

  return (
    <section className="screen">
      <header className="screen-head">
        <h1>Learn</h1>
        <p className="muted">One idea and one question each. Two to four minutes.</p>
      </header>
      <div className="card">
        <h2>Lessons</h2>
        <ul className="plain-list">
          {LESSONS.map((l) => {
            const open = l.level <= level;
            return (
              <li key={l.id}>
                <span>
                  {l.title}
                  <span className="tag">{l.motif === 'routine' ? 'Routine' : MOTIFS[l.motif].name}</span>
                  {!open && <span className="tag">Level {l.level}</span>}
                </span>
                {doneIds.has(l.id) ? (
                  <span className="muted">Done</span>
                ) : (
                  <button className="secondary small" disabled={!open} onClick={() => onStart([l.id])}>Start</button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="card">
        <h2>Your games</h2>
        <p className="muted">Import one game, find one mistake, and apply the board routine.</p>
        <button className="secondary" onClick={onGames}>Review a game</button>
      </div>
    </section>
  );
}
