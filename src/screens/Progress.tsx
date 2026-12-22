import { DRILLS } from '../content/drills';
import { MOTIFS, MOTIF_IDS, type MotifId } from '../domain/motifs';
import { motifStrength, STRENGTH_WINDOW } from '../domain/strength';
import { addDays, ymd } from '../domain/dates';
import { streakDays } from '../domain/session';
import { useProgress } from '../state/ProgressContext';


export function Progress() {
  const { attempts } = useProgress();
  const today = ymd(new Date());
  const activeDays = new Set(attempts.filter((a) => !a.deleted).map((a) => a.date));
  const streak = streakDays(activeDays, today, (d) => addDays(d, -1));

  const motifsWithDrills = MOTIF_IDS.filter((m) => DRILLS.some((d) => d.motif === m));

  return (
    <section className="screen">
      <header className="screen-head">
        <h1>Progress</h1>
        <p className="muted">
          {streak > 0 ? `${streak}-day streak` : 'No streak yet'}. Each tile shows the last {STRENGTH_WINDOW} attempts.
        </p>
      </header>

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
