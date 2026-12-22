import { LEVELS, MAX_LEVEL, ALL_DRILLS } from '../content';
import { MOTIFS, MOTIF_IDS, type MotifId } from '../domain/motifs';
import { motifStrength, STRENGTH_WINDOW } from '../domain/strength';
import { addDays, ymd } from '../domain/dates';
import { streakDays } from '../domain/session';
import { useProgress } from '../state/ProgressContext';
import { coachReport } from '../domain/coach';
import { currentLevel, levelStats, MIN_ATTEMPTS, UNLOCK_SHARE, WINDOW } from '../domain/progression';


function CoachCard() {
  const { attempts, labRuns, gameReviews, botGames } = useProgress();
  const r = coachReport({ attempts, labRuns, gameReviews, botGames });
  return (
    <div className="card">
      <h2>Coach</h2>
      <p className="lead">{r.headline}</p>
      <ul className="plain-list">
        {r.lines.map((l) => (
          <li key={l}><span>{l}</span></li>
        ))}
      </ul>
      <p className="muted fine">The coach works on this device only. It reads your results and writes plain advice.</p>
    </div>
  );
}

export function Progress() {
  const { attempts } = useProgress();
  const today = ymd(new Date());
  const activeDays = new Set(attempts.filter((a) => !a.deleted).map((a) => a.date));
  const streak = streakDays(activeDays, today, (d) => addDays(d, -1));

  const motifsWithDrills = MOTIF_IDS.filter((m) => ALL_DRILLS.some((d) => d.motif === m));
  const level = currentLevel(attempts, LEVELS, MAX_LEVEL);
  const stats = levelStats(attempts, LEVELS, level);

  return (
    <section className="screen">
      <header className="screen-head">
        <h1>Progress</h1>
        <p className="muted">
          {streak > 0 ? `${streak}-day streak` : 'No streak yet'}. Each tile shows the last {STRENGTH_WINDOW} attempts.
        </p>
      </header>

      <CoachCard />
      <div className="card">
        <h2>Level {level} of {MAX_LEVEL}</h2>
        {level < MAX_LEVEL ? (
          <p className="muted">
            To reach level {level + 1}: {Math.min(stats.attempts, MIN_ATTEMPTS)} of {MIN_ATTEMPTS} attempts, and{' '}
            {stats.share === null ? 'no score yet' : `${Math.round(stats.share * 100)}%`} correct over the last {WINDOW}.
            Needs {Math.round(UNLOCK_SHARE * 100)}%.
          </p>
        ) : (
          <p className="muted">The top level with content so far. More positions are coming.</p>
        )}
      </div>

      <div className="tiles">
        {motifsWithDrills.map((m) => (
          <MotifTile key={m} motif={m} strength={motifStrength(attempts, m)} />
        ))}
      </div>
    </section>
  );
}

function MotifTile({
  motif,
  strength,
}: {
  motif: MotifId;
  strength: ReturnType<typeof motifStrength>;
}) {
  const shade = strength ? 0.15 + strength.share * 0.7 : 0.05;
  return (
    <div className="tile" style={{ ['--shade' as string]: String(shade) }}>
      <h2>{MOTIFS[motif].name}</h2>
      {strength ? (
        <p>
          {strength.correct} of {strength.total} correct
        </p>
      ) : (
        <p className="muted">No attempts yet</p>
      )}
    </div>
  );
}
