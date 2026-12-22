import { useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Board } from '../components/Board';
import { BOT_LEVELS, nextBotIndex, type BotLevel } from '../content/botLevels';
import { getEngine } from '../engine/uci';
import { newId } from '../domain/ids';
import { useProgress } from '../state/ProgressContext';

type Result = '1-0' | '0-1' | '1/2-1/2' | '*';

/** Play a whole game against the engine at a chosen strength. The game is saved on this device when it ends. */
export function Play() {
  const { saveBotGame, botGames } = useProgress();
  const outcomes = botGames
    .filter((g) => !g.deleted && g.result !== '*')
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
    .map((g) => (g.result === '1-0' ? 'win' : g.result === '0-1' ? 'loss' : 'draw') as 'win' | 'loss' | 'draw');
  const suggested = BOT_LEVELS[nextBotIndex(outcomes, BOT_LEVELS.length)];
  const [level, setLevel] = useState<BotLevel>(suggested);
  const [fen, setFen] = useState(new Chess().fen());
  const [moves, setMoves] = useState<string[]>([]);
  const [last, setLast] = useState<[string, string] | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const game = useRef<Chess>(new Chess());
  const saved = useRef(false);

  function endIfOver(g: Chess): boolean {
    if (!g.isGameOver()) return false;
    let r: Result = '1/2-1/2';
    if (g.isCheckmate()) r = g.turn() === 'w' ? '0-1' : '1-0';
    finish(r, g);
    return true;
  }

  function finish(r: Result, g: Chess) {
    setResult(r);
    setPlaying(false);
    if (saved.current) return;
    saved.current = true;
    const now = new Date().toISOString();
    void saveBotGame({
      id: newId(),
      levelId: level.id,
      pgn: g.pgn(),
      result: r,
      createdAt: now,
      updatedAt: now,
      deleted: false,
    });
  }

  async function botReply(g: Chess) {
    setThinking(true);
    setError(null);
    try {
      await getEngine().setSkill(level.skill);
      const a = await getEngine().analyse(g.fen(), { depth: level.depth });
      if (!a.uci || a.uci === '(none)') {
        endIfOver(g);
        return;
      }
      const from = a.uci.slice(0, 2);
      const to = a.uci.slice(2, 4);
      const m = g.move({ from, to, promotion: a.uci.length > 4 ? a.uci[4] : undefined });
      setFen(g.fen());
      setMoves((ms) => [...ms, m.san]);
      setLast([from, to]);
      endIfOver(g);
    } catch (e) {
      setError(`The engine could not reply: ${(e as Error).message}`);
    } finally {
      setThinking(false);
    }
  }

  function start() {
    game.current = new Chess();
    saved.current = false;
    setFen(game.current.fen());
    setMoves([]);
    setLast(undefined);
    setResult(null);
    setError(null);
    setPlaying(true);
  }

  function onMove(from: string, to: string) {
    if (!playing || thinking || game.current.turn() !== 'w') return;
    const g = game.current;
    let m;
    try {
      m = g.move({ from, to, promotion: 'q' });
    } catch {
      return;
    }
    setFen(g.fen());
    setMoves((ms) => [...ms, m.san]);
    setLast([from, to]);
    if (endIfOver(g)) return;
    void botReply(g);
  }

  function resign() {
    finish('0-1', game.current);
  }

  const pairs: string[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push(`${i / 2 + 1}. ${moves[i]}${moves[i + 1] ? ` ${moves[i + 1]}` : ''}`);
  }

  return (
    <section className="screen play">
      <header className="screen-head">
        <h1>Play a bot</h1>
        <p className="muted">You play White. Games are saved on this device.</p>
      </header>

      <Board fen={fen} interactive={playing && !thinking} orientation="white" onMove={onMove} lastMove={last} />

      {!playing && (
        <div className="card">
          <h2>Strength</h2>
          <p className="muted">Suggested: {suggested.label}. It goes up after a win and down after a loss.</p>
          <div className="choices">
            {BOT_LEVELS.map((l) => (
              <button key={l.id} className={`choice${level.id === l.id ? ' is-selected' : ''}`} onClick={() => setLevel(l)}>
                {l.label}
              </button>
            ))}
          </div>
          <p className="muted fine">The strength of each level is an estimate until it is checked against test games (Phase 5).</p>
          <button className="primary" onClick={start}>{result ? 'Play again' : 'Start a game'}</button>
          {result && <p className="result">Result: {result}</p>}
        </div>
      )}

      {playing && (
        <div className="card">
          <p className="lead">{thinking ? 'The bot is thinking…' : 'Your move.'}</p>
          {error && <p className="wrong-hint">{error}</p>}
          <p className="muted">{pairs.join('  ') || 'No moves yet.'}</p>
          <button className="secondary" onClick={resign}>Resign</button>
        </div>
      )}

      {!playing && result && (
        <div className="card summary">
          <p>Game saved. {moves.length} half-moves.</p>
        </div>
      )}
    </section>
  );
}
