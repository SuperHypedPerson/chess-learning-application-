import { useState } from 'react';
import { Chess } from 'chess.js';
import { Board } from '../components/Board';
import { ROUTINE_QUESTIONS } from '../content/routine';
import { useProgress } from '../state/ProgressContext';
import { newId } from '../domain/ids';
import { explainMove } from '../domain/explain';
import { getEngine, type Analysis } from '../engine/uci';

type Stage = 'load' | 'pick' | 'routine' | 'better' | 'saved';

export function GameReview() {
  const { saveGameReview } = useProgress();
  const [stage, setStage] = useState<Stage>('load');
  const [pgn, setPgn] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sans, setSans] = useState<string[]>([]);
  const [myColor, setMyColor] = useState<'w' | 'b'>('w');
  const [moveIndex, setMoveIndex] = useState<number | null>(null);
  const [fen, setFen] = useState<string>(new Chess().fen());
  const [notes, setNotes] = useState<string[]>(ROUTINE_QUESTIONS.map(() => ''));
  const [better, setBetter] = useState<string | null>(null);
  const [lastMove, setLastMove] = useState<[string, string] | undefined>(undefined);
  const [engineBest, setEngineBest] = useState<Analysis | null>(null);
  const [engineNote, setEngineNote] = useState<string | null>(null);

  function load() {
    setError(null);
    const g = new Chess();
    try {
      g.loadPgn(pgn);
    } catch {
      setError('That PGN did not parse. Paste the full move text from Chess.com or Lichess.');
      return;
    }
    const list = g.history();
    if (list.length === 0) {
      setError('No moves found in that PGN.');
      return;
    }
    setSans(list);
    setStage('pick');
  }

  function positionBefore(i: number): string {
    const replay = new Chess();
    for (let k = 0; k < i; k++) replay.move(sans[k]);
    return replay.fen();
  }

  function pickMove(i: number) {
    setMoveIndex(i);
    const f = positionBefore(i);
    setFen(f);
    setStage('routine');
  }

  function onBetterMove(from: string, to: string) {
    if (stage !== 'better') return;
    const pos = new Chess(fen);
    try {
      const m = pos.move({ from, to, promotion: 'q' });
      setBetter(m.san);
      setLastMove([from, to]);
    } catch {
      return;
    }
    // Show the engine's move for the same position, once the player has chosen.
    setEngineNote('The engine is checking this position…');
    getEngine()
      .analyse(fen, { depth: 12 })
      .then((a) => {
        setEngineBest(a);
        setEngineNote(null);
      })
      .catch((e: Error) => setEngineNote(`The engine could not run: ${e.message}`));
  }

  async function save() {
    if (moveIndex === null) return;
    const now = new Date().toISOString();
    await saveGameReview({
      id: newId(),
      title: title.trim() || 'Game',
      pgn,
      moveIndex,
      myColor,
      betterMove: better,
      routineNotes: notes.map((n) => n.trim()),
      createdAt: now,
      updatedAt: now,
      deleted: false,
    });
    setStage('saved');
  }

  const myMoves = sans
    .map((san, i) => ({ san, i }))
    .filter(({ i }) => (i % 2 === 0 ? myColor === 'w' : myColor === 'b'));

  return (
    <section className="screen game">
      <header className="screen-head">
        <h1>Game review</h1>
        <p className="muted">Find one mistake and apply the board routine. Stays on this device.</p>
      </header>

      {stage === 'load' && (
        <div className="card">
          <label className="field">Game title (optional)<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="field">Paste the PGN<textarea rows={6} value={pgn} onChange={(e) => setPgn(e.target.value)} placeholder="1. e4 e5 2. Nf3 Nc6 ..." /></label>
          {error && <p className="wrong-hint">{error}</p>}
          <button className="primary" disabled={!pgn.trim()} onClick={load}>Load game</button>
        </div>
      )}

      {stage === 'pick' && (
        <div className="card">
          <h2>Which of your moves was the mistake?</h2>
          <div className="choices">
            <button className={`choice${myColor === 'w' ? ' is-selected' : ''}`} onClick={() => setMyColor('w')}>I was White</button>
            <button className={`choice${myColor === 'b' ? ' is-selected' : ''}`} onClick={() => setMyColor('b')}>I was Black</button>
          </div>
          <div className="move-grid">
            {myMoves.map(({ san, i }) => (
              <button key={i} className="choice" onClick={() => pickMove(i)}>
                {Math.floor(i / 2) + 1}{i % 2 === 0 ? '.' : '...'} {san}
              </button>
            ))}
          </div>
          <p className="muted fine">No engine check yet, so the app does not judge the move. You name it.</p>
        </div>
      )}

      {(stage === 'routine' || stage === 'better') && moveIndex !== null && (
        <Board fen={fen} interactive={stage === 'better'} orientation={myColor === 'w' ? 'white' : 'black'} onMove={onBetterMove} lastMove={lastMove} />
      )}

      {stage === 'routine' && (
        <>
        <div className="card">
          <h2>What that move did</h2>
          <ul className="plain-list">
            {explainMove(fen, sans[moveIndex ?? 0]).lines.map((l) => (
              <li key={l}><span>{l}</span></li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2>Board routine</h2>
          {ROUTINE_QUESTIONS.map((q, i) => (
            <label key={q} className="field">{q}
              <textarea rows={2} value={notes[i]} onChange={(e) => setNotes(notes.map((n, j) => (j === i ? e.target.value : n)))} />
            </label>
          ))}
          <button className="primary" onClick={() => setStage('better')}>Next: find the better move</button>
        </div>
        </>
      )}

      {stage === 'better' && (
        <div className="card">
          <p className="lead">Play the better move for {myColor === 'w' ? 'White' : 'Black'}.</p>
          {better && <p>You played <strong>{better}</strong>.</p>}
          {engineNote && <p className="muted">{engineNote}</p>}
          {engineBest && (
            <p>The engine&apos;s move here is <strong>{engineBest.san ?? engineBest.uci}</strong>. It is a suggestion to learn from, not the only good move.</p>
          )}
          <button className="primary" onClick={() => void save()}>Save review</button>
        </div>
      )}

      {stage === 'saved' && (
        <div className="card summary">
          <p className="lead">Saved to this device.</p>
          <button className="secondary" onClick={() => { setStage('load'); setPgn(''); setTitle(''); setSans([]); setMoveIndex(null); setBetter(null); setNotes(ROUTINE_QUESTIONS.map(() => '')); }}>Review another game</button>
        </div>
      )}
    </section>
  );
}
