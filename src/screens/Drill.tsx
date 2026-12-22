import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board } from '../components/Board';
import type { Drill } from '../content/drills';
import { ALL_DRILLS } from '../content';
import { MOTIFS, namingChoices, type MotifId } from '../domain/motifs';
import { isWinningMove } from '../domain/mate';
import { explainMove } from '../domain/explain';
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
  onAdvance: (results: SessionState['results']) => void;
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
  const [askedFen, setAskedFen] = useState(item?.fen ?? '');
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
    lineIdx.current = 0;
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

  // Position of the line: index of the next SAN the player should play (player moves at even indexes).
  const lineIdx = useRef(0);

  function finish(ok: boolean, san: string, nextFen: string, from?: string, to?: string) {
    setPlayedSan(san);
    setMoveOk(ok);
    setAskedFen(fen);
    if (from && to) setLastMove([from, to]);
    setFen(nextFen);
    setStage('answer');
    if (!recorded.current) {
      recorded.current = true;
      // Record once, when the answer is shown. Correct needs both the motif and the whole line.
      void recordAttempt({
        itemId: item!.id,
        motif: item!.motif,
        correct: ok && chosen === item!.motif,
        elapsedMs: Date.now() - startedAt.current,
      });
    }
  }

  function onMove(from: string, to: string) {
    if (stage !== 'play' || !item) return;
    const pos = new Chess(fen);
    let san: string;
    try {
      san = pos.move({ from, to, promotion: 'q' }).san;
    } catch {
      return;
    }
    const elapsed = Date.now() - startedAt.current;

    if (item.kind === 'mate') {
      const ok = isWinningMove(item.fen, san, item.mateIn) && elapsed <= item.timeLimitSec * 1000;
      finish(ok, san, pos.fen(), from, to);
      return;
    }

    // Tactic: follow the line. Any wrong move ends it; the opponent's replies are played automatically.
    const line = item.line ?? [item.solution];
    if (san !== line[lineIdx.current]) {
      finish(false, san, pos.fen(), from, to);
      return;
    }
    lineIdx.current += 1;
    if (lineIdx.current >= line.length) {
      finish(true, san, pos.fen(), from, to);
      return;
    }
    const reply = pos.move(line[lineIdx.current]);
    lineIdx.current += 1;
    setLastMove([reply.from, reply.to]);
    setFen(pos.fen());
    setPlayedSan(san);
    if (lineIdx.current >= line.length) {
      finish(true, san, pos.fen(), from, to);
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
  // Why: the move played (or the answer, if it was shown), explained from the position before it.
  const shownSan = playedSan || (item && 'solution' in item ? item.solution ?? '' : '');
  const why = stage === 'answer' && shownSan ? explainMove(askedFen, shownSan).lines : [];

  function next() {
    const results = [...session.results, { itemId: item!.id, correct: correctNow }];
    if (isLast) {
      onFinish(results);
    } else {
      onAdvance(results);
    }
  }

  const solutionText =
    item.kind === 'tactic'
      ? (item.line ?? [item.solution]).join(' ')
      : `Any move that forces mate in ${item.mateIn}`;

  return (
    <section className="screen drill">
      <header className="screen-head">
        <p className="muted">
          Drill {session.index + 1} of {session.ids.length}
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
            <button className="secondary" onClick={() => finish(false, '', fen)}>
              Show answer
            </button>
          </>
        )}

        {stage === 'answer' && (
          <>
            <p className={`result ${correctNow ? 'is-right' : 'is-wrong'}`}>
              {correctNow ? 'Correct.' : 'Not this time.'}
            </p>
            {playedSan ? (
              <p>
                You played <strong>{playedSan}</strong>
                {moveOk ? '' : `. The answer was ${solutionText}`}.
              </p>
            ) : (
              <p>The answer was {solutionText}.</p>
            )}
            {why.length > 0 && (
              <ul className="plain-list why">
                {why.map((l) => (
                  <li key={l}><span>{l}</span></li>
                ))}
              </ul>
            )}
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
