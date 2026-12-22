import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board } from '../components/Board';
import type { Drill } from '../content/drills';
import { ALL_DRILLS } from '../content';
import { MOTIFS, namingChoices, type MotifId } from '../domain/motifs';
import { isWinningMove } from '../domain/mate';
import { useProgress } from '../state/ProgressContext';

type Stage = 'name' | 'play' | 'answer';

export interface SessionState {
  ids: string[];
  index: number;
  results: { itemId: string; correct: boolean }[];
}

export function Drill({
  session,
  onAdvance,
  onFinish,
}: {
  session: SessionState;
  onAdvance: () => void;
  onFinish: (results: SessionState['results']) => void;
}) {
  const { recordAttempt } = useProgress();
  const itemId = session.ids[session.index];
  const item: Drill | undefined = ALL_DRILLS.find((d) => d.id === itemId);

  const [stage, setStage] = useState<Stage>('name');
  const [chosen, setChosen] = useState<MotifId | null>(null);
  const [playedSan, setPlayedSan] = useState<string | null>(null);
  const [moveOk, setMoveOk] = useState<boolean | null>(null);
  const [lastMove, setLastMove] = useState<[string, string] | undefined>(undefined);
  const [fen, setFen] = useState(item?.fen ?? '');
  const startedAt = useRef<number>(Date.now());
  const [now, setNow] = useState<number>(Date.now());
  const recorded = useRef(false);

  // Reset when the item changes.
  useEffect(() => {
    if (!item) return;
    setStage('name');
    setChosen(null);
    setPlayedSan(null);
    setMoveOk(null);
    setLastMove(undefined);
    setFen(item.fen);
    startedAt.current = Date.now();
    recorded.current = false;
  }, [item]);

  // Timer for mate drills.
  useEffect(() => {
    if (stage !== 'play') return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [stage]);

  const choices = useMemo(() => (item ? namingChoices(item.motif) : []), [item]);

  if (!item) {
    return (
      <section className="screen">
        <p>No drill loaded.</p>
      </section>
    );
  }

  const elapsedSec = (now - startedAt.current) / 1000;
  const limit = item.kind === 'mate' ? item.timeLimitSec : null;
  const remaining = limit !== null ? Math.max(0, Math.ceil(limit - elapsedSec)) : null;
  const motifRight = chosen === item.motif;

  function onMove(from: string, to: string) {
    if (stage !== 'play' || !item) return;
    const pos = new Chess(fen);
    let san: string;
    try {
      const m = pos.move({ from, to, promotion: 'q' });
      san = m.san;
    } catch {
      return;
    }
    const elapsed = Date.now() - startedAt.current;
    let ok: boolean;
    if (item.kind === 'tactic') {
      ok = san === item.solution;
    } else {
      ok = isWinningMove(item.fen, san, item.mateIn) && elapsed <= item.timeLimitSec * 1000;
    }
    setPlayedSan(san);
    setMoveOk(ok);
    setLastMove([from, to]);
    setFen(pos.fen());
    setStage('answer');
    if (!recorded.current) {
      recorded.current = true;
      // Record once, when the answer is shown. Correct needs both the motif and the move.
      void recordAttempt({
        itemId: item.id,
        motif: item.motif,
        correct: ok && chosen === item.motif,
        elapsedMs: elapsed,
      });
    }
  }

  function chooseMotif(m: MotifId) {
    setChosen(m);
    setStage('play');
    startedAt.current = Date.now();
    setNow(Date.now());
  }

  const isLast = session.index >= session.ids.length - 1;
  const correctNow = moveOk === true && motifRight;

  function next() {
    const results = [...session.results, { itemId: item!.id, correct: correctNow }];
    if (isLast) {
      onFinish(results);
    } else {
      onAdvance();
    }
  }

  const solutionText =
    item.kind === 'tactic' ? item.solution : `Any move that forces mate in ${item.mateIn}`;

  return (
    <section className="screen drill">
      <header className="screen-head">
        <p className="muted">
          {session.index + 1} of {session.ids.length}
        </p>
        <h1>{item.title}</h1>
      </header>

      <Board
        fen={fen}
        interactive={stage === 'play'}
        orientation={new Chess(item.fen).turn() === 'w' ? 'white' : 'black'}
        onMove={onMove}
        lastMove={lastMove}
      />

      <div className="answer-bar card">
        {stage === 'name' && (
          <>
            <p className="lead">What motif is this?</p>
            <div className="choices">
              {choices.map((m) => (
                <button key={m} className="choice" onClick={() => chooseMotif(m)}>
                  {MOTIFS[m].name}
                </button>
              ))}
            </div>
          </>
        )}

        {stage === 'play' && (
          <>
            <p className="lead">
              Play the move.{' '}
              {item.kind === 'mate' ? `Mate in ${item.mateIn}.` : ''}
            </p>
            <p className="muted">
              Motif named: {MOTIFS[chosen!].name}.
              {remaining !== null && <> Time left: {remaining}s.</>}
            </p>
          </>
        )}

        {stage === 'answer' && (
          <>
            <p className={`result ${correctNow ? 'is-right' : 'is-wrong'}`}>
              {correctNow ? 'Correct.' : 'Not this time.'}
            </p>
            <p>
              You played <strong>{playedSan}</strong>
              {moveOk ? '' : `. The answer was ${solutionText}`}.
            </p>
            {!motifRight && <p>The motif was {MOTIFS[item.motif].name}. {MOTIFS[item.motif].idea}</p>}
            <p className="explain">{item.explanation}</p>
            <button className="primary" onClick={next}>
              {isLast ? 'Finish session' : 'Next'}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
