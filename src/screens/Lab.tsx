import { useState } from 'react';
import { Chess } from 'chess.js';
import { Board } from '../components/Board';
import { OPENING_LINES, EXIT_QUESTIONS, PLANS, FEATURE_PROMPT, type OpeningLine, type BookQuestion } from '../content/openingLab';
import { ROUTINE_QUESTIONS } from '../content/routine';
import { useProgress } from '../state/ProgressContext';
import { LEVELS, MAX_LEVEL } from '../content';
import { currentLevel } from '../domain/progression';
import { newId } from '../domain/ids';
import { getEngine, type Analysis } from '../engine/uci';

type Stage = 'pick' | 'book' | 'question' | 'exit' | 'plan' | 'offbook' | 'feature' | 'saved';

type OffBookResult = { played: string; analysis: Analysis };

interface GameState {
  fen: string;
  ply: number; // index of the next half-move in the line
}

/** Play the book from the first move. Ask one development question on each White move. Stop at the first deviation. */
export function Lab() {
  const { saveLabRun, attempts } = useProgress();
  const level = currentLevel(attempts, LEVELS, MAX_LEVEL);
    const [stage, setStage] = useState<Stage>('pick');
  const [line, setLine] = useState<OpeningLine | null>(null);
  const [board, setBoard] = useState<GameState>({ fen: new Chess().fen(), ply: 0 });
  const [pendingQ, setPendingQ] = useState<BookQuestion | null>(null);
  const [qPicked, setQPicked] = useState<number | null>(null);
  const [deviatedAt, setDeviatedAt] = useState<number | null>(null);
  const [exitAnswers, setExitAnswers] = useState<(boolean | null)[]>([null, null, null]);
  const [planId, setPlanId] = useState<string | null>(null);
  const [planPiece, setPlanPiece] = useState('');
  const [planSquare, setPlanSquare] = useState('');
  const [planTarget, setPlanTarget] = useState('');
  const [featureNote, setFeatureNote] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [offPly, setOffPly] = useState<number>(2);
  const [offFen, setOffFen] = useState<string>(new Chess().fen());
  const [offResult, setOffResult] = useState<OffBookResult | null>(null);
  const [offError, setOffError] = useState<string | null>(null);
  const [offBusy, setOffBusy] = useState(false);

  const orientation = 'white' as const;

  function startLine(l: OpeningLine) {
    setLine(l);
    setBoard({ fen: new Chess().fen(), ply: 0 });
    setDeviatedAt(null);
    setMessage(null);
    setStage('book');
  }

  // Black's book replies are played automatically, so the next move is always White's.
  function playBlackReplies(fen: string, ply: number, l: OpeningLine): GameState {
    const pos = new Chess(fen);
    let p = ply;
    while (p < l.moves.length && p % 2 === 1) {
      pos.move(l.moves[p]);
      p++;
    }
    return { fen: pos.fen(), ply: p };
  }

  function afterWhiteBookMove(next: GameState, l: OpeningLine) {
    if (next.ply >= l.moves.length) {
      setStage('exit');
    } else {
      setStage('book');
    }
    setBoard(next);
  }

  // Off-book drill: a random White position from the line; the player picks a move, the engine answers.
  function startOffBook(l: OpeningLine) {
    const whitePlies = [];
    for (let p = 2; p < l.moves.length - 1; p += 2) whitePlies.push(p);
    const ply = whitePlies.length > 0 ? whitePlies[Math.floor(Math.random() * whitePlies.length)] : 0;
    const pos = new Chess();
    for (let k = 0; k < ply; k++) pos.move(l.moves[k]);
    setOffPly(ply);
    setOffFen(pos.fen());
    setOffResult(null);
    setOffError(null);
    setStage('offbook');
  }

  async function onOffBookMove(from: string, to: string) {
    if (offBusy || offResult) return;
    const pos = new Chess(offFen);
    let san: string;
    try {
      san = pos.move({ from, to, promotion: 'q' }).san;
    } catch {
      return;
    }
    setOffBusy(true);
    setOffError(null);
    try {
      const analysis = await getEngine().analyse(offFen, { depth: 12 });
      setOffResult({ played: san, analysis });
    } catch (e) {
      setOffError(`The engine could not run: ${(e as Error).message}`);
    } finally {
      setOffBusy(false);
    }
  }

  function onPlayerMove(from: string, to: string) {
    if (stage === 'offbook') {
      void onOffBookMove(from, to);
      return;
    }
    if (!line || stage !== 'book') return;
    const pos = new Chess(board.fen);
    let san: string;
    try {
      san = pos.move({ from, to, promotion: 'q' }).san;
    } catch {
      return;
    }
    const expected = line.moves[board.ply];
    if (san !== expected) {
      // Off book: record the deviation and move on to the exit check.
      setDeviatedAt(board.ply);
      setMessage(`You left the book with ${san} (the line plays ${expected}). The off-book drill needs the engine, which comes in a later phase.`);
      setBoard({ fen: pos.fen(), ply: board.ply + 1 });
      setStage('exit');
      return;
    }
    const after = { fen: pos.fen(), ply: board.ply + 1 };
    const q = line.questions.find((x) => x.ply === board.ply) ?? null;
    if (q) {
      setPendingQ(q);
      setQPicked(null);
      setBoard(after);
      setStage('question');
    } else {
      afterWhiteBookMove(playBlackReplies(after.fen, after.ply, line), line);
    }
  }

  function answerQuestion(i: number) {
    if (!line || !pendingQ || qPicked !== null) return;
    setQPicked(i);
  }

  function continueAfterQuestion() {
    if (!line) return;
    afterWhiteBookMove(playBlackReplies(board.fen, board.ply, line), line);
    setPendingQ(null);
  }

  const exitDone = exitAnswers.every((a) => a !== null);
  const planReady = planId !== null && planPiece.trim() !== '' && planSquare.trim() !== '' && planTarget.trim() !== '';

  async function save() {
    if (!line) return;
    const now = new Date().toISOString();
    await saveLabRun({
      id: newId(),
      openingId: line.id,
      deviatedAtPly: deviatedAt,
      exitAnswers: exitAnswers.map((a) => a === true),
      planId,
      planPiece: planPiece.trim(),
      planSquare: planSquare.trim(),
      planTarget: planTarget.trim(),
      featureNote: featureNote.trim(),
      offBook: offResult
        ? { ply: offPly, played: offResult.played, engine: offResult.analysis.san ?? offResult.analysis.uci, engineCp: offResult.analysis.cp }
        : null,
      createdAt: now,
      updatedAt: now,
      deleted: false,
    });
    setStage('saved');
  }

  const interactive = stage === 'book' || (stage === 'offbook' && !offResult && !offBusy);
  const fen = stage === 'offbook' ? offFen : board.fen;
  const plan = PLANS.find((p) => p.id === planId);

  return (
    <section className="screen lab">
      <header className="screen-head">
        <h1>Middlegame lab</h1>
        <p className="muted">Learn how to develop once the book ends.</p>
      </header>

      {stage === 'pick' && (
        <div className="card">
          <h2>Pick a line you play</h2>
          <div className="choices">
            {OPENING_LINES.map((l) => {
              const open = l.level <= level;
              return (
                <button
                  key={l.id}
                  className="choice"
                  disabled={!open}
                  onClick={() => startLine(l)}
                  aria-label={open ? l.name : `${l.name}, unlocks at level ${l.level}`}
                >
                  {l.name}
                  {!open && <span className="muted fine"> · unlocks at level {l.level}</span>}
                </button>
              );
            })}
          </div>
          <p className="muted fine">Lines unlock as your level rises. Your own imported games come next.</p>
        </div>
      )}

      {stage !== 'pick' && (
        <Board fen={fen} interactive={interactive} orientation={orientation} onMove={onPlayerMove} />
      )}

      {stage === 'book' && line && (
        <div className="card">
          <p className="lead">Play the book, move {Math.floor(board.ply / 2) + 1}.</p>
          <p className="muted">Play White&apos;s book move on the board. Black&apos;s replies come from the book.</p>
          {message && <p className="wrong-hint">{message}</p>}
        </div>
      )}

      {stage === 'question' && pendingQ && (
        <div className="card">
          <p className="lead">{pendingQ.question}</p>
          <div className="choices">
            {pendingQ.choices.map((c, i) => (
              <button
                key={c}
                className={`choice${qPicked === i ? (i === pendingQ.answer ? ' is-right' : ' is-wrong') : ''}`}
                onClick={() => answerQuestion(i)}
              >
                {c}
              </button>
            ))}
          </div>
          {qPicked !== null && qPicked !== pendingQ.answer && (
            <p className="wrong-hint">{pendingQ.hint} Pick again.</p>
          )}
          {qPicked === pendingQ.answer && (
            <button className="primary" onClick={() => { setStage('book'); continueAfterQuestion(); }}>
              Continue
            </button>
          )}
        </div>
      )}

      {stage === 'exit' && (
        <div className="card">
          <h2>Exit check</h2>
          <p className="muted">The book has ended{deviatedAt !== null ? ' early' : ''}. Answer honestly, for yourself.</p>
          {message && <p className="wrong-hint">{message}</p>}
          {EXIT_QUESTIONS.map((q, i) => (
            <div key={q} className="yesno">
              <p>{q}</p>
              <div className="choices">
                <button className={`choice${exitAnswers[i] === true ? ' is-selected' : ''}`} onClick={() => setExitAnswers((prev) => prev.map((a, j) => (j === i ? true : a)))}>Yes</button>
                <button className={`choice${exitAnswers[i] === false ? ' is-selected' : ''}`} onClick={() => setExitAnswers((prev) => prev.map((a, j) => (j === i ? false : a)))}>No</button>
              </div>
            </div>
          ))}
          <button className="primary" disabled={!exitDone} onClick={() => setStage('plan')}>Next: name a plan</button>
        </div>
      )}

      {stage === 'plan' && (
        <div className="card">
          <h2>Name a plan</h2>
          <p className="muted">Ask the routine first:</p>
          <ol className="plain-list numbered">
            {ROUTINE_QUESTIONS.map((q) => (<li key={q}>{q}</li>))}
          </ol>
          <p className="lead">Write one plan, in this form.</p>
          <label className="field">Worst-placed piece<input value={planPiece} onChange={(e) => setPlanPiece(e.target.value)} placeholder="e.g. bishop on c8" /></label>
          <label className="field">Its better square<input value={planSquare} onChange={(e) => setPlanSquare(e.target.value)} placeholder="e.g. d7" /></label>
          <label className="field">The threat or target that supports it<input value={planTarget} onChange={(e) => setPlanTarget(e.target.value)} placeholder="e.g. it defends the pawn on e6" /></label>
          <p className="lead">Pick the plan that fits:</p>
          <div className="choices stacked">
            {PLANS.map((p) => (
              <button key={p.id} className={`choice wide${planId === p.id ? ' is-selected' : ''}`} onClick={() => setPlanId(p.id)}>{p.name}</button>
            ))}
          </div>
          {plan && <p className="explain">{plan.idea}</p>}
          <button className="primary" disabled={!planReady} onClick={() => startOffBook(line!)}>Next: off-book drill</button>
        </div>
      )}

      {stage === 'offbook' && line && (
        <div className="card">
          <h2>Off-book drill</h2>
          <p className="muted">The line has left the book here. Choose a move by plan, not by memory.</p>
          {offError && <p className="wrong-hint">{offError}</p>}
          {offBusy && <p className="muted">The engine is thinking…</p>}
          {offResult && (
            <>
              <p>You played <strong>{offResult.played}</strong>.</p>
              <p>The engine&apos;s move here is <strong>{offResult.analysis.san ?? offResult.analysis.uci}</strong>
                {offResult.analysis.mate !== null
                  ? ` (mate in ${Math.abs(offResult.analysis.mate)})`
                  : offResult.analysis.cp !== null
                    ? ` (${(offResult.analysis.cp / 100 >= 0 ? '+' : '')}${(offResult.analysis.cp / 100).toFixed(1)} for the side to move)`
                    : ''}.
              </p>
              <p className="muted">Line the engine expects: {offResult.analysis.pv.join(' ')}</p>
              <p className="explain">Ask what plan this move serves. Write the plan in the notes at the next step.</p>
              <button className="primary" onClick={() => setStage('feature')}>Next: feature check</button>
            </>
          )}
          {!offResult && !offBusy && <p className="muted">Position after {offPly} half-moves. Move a piece on the board.</p>}
        </div>
      )}

      {stage === 'feature' && (
        <div className="card">
          <h2>Feature check</h2>
          <p>{FEATURE_PROMPT}</p>
          <textarea rows={4} value={featureNote} onChange={(e) => setFeatureNote(e.target.value)} placeholder="Threats against me. Squares and pieces that matter." />
          <button className="primary" onClick={() => void save()}>Save this lab run</button>
          <p className="muted fine">The off-book drill (the engine&apos;s best move, with a plain explanation) comes in a later phase.</p>
        </div>
      )}

      {stage === 'saved' && (
        <div className="card summary">
          <p className="lead">Saved.</p>
          <p>The lab reports its own results after 30 days: whether a plan was reached by about move 12 in your games.</p>
          <button className="secondary" onClick={() => { setStage('pick'); setLine(null); setPlanId(null); setPlanPiece(''); setPlanSquare(''); setPlanTarget(''); setFeatureNote(''); setExitAnswers([null, null, null]); setDeviatedAt(null); setMessage(null); }}>Run another line</button>
        </div>
      )}
    </section>
  );
}
