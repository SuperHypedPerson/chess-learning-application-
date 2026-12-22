// Dev-only: search random White Q+K vs Black K positions for forced mate in exactly 2 (not mate in 1).
// Output is reviewed by the test suite (src/content/drills.test.ts) before use.
import { Chess } from 'chess.js';
import { canForceMate, isWinningMove } from '../src/domain/mate';

const squares = ['a1','a2','a3','a4','a5','a6','a7','a8','b1','b2','b3','b4','b5','b6','b7','b8','c1','c2','c3','c4','c5','c6','c7','c8','d1','d2','d3','d4','d5','d6','d7','d8','e1','e2','e3','e4','e5','e6','e7','e8','f1','f2','f3','f4','f5','f6','f7','f8','g1','g2','g3','g4','g5','g6','g7','g8','h1','h2','h3','h4','h5','h6','h7','h8'];
const rnd = (n: number) => Math.floor(Math.random() * n);
const seed = Number(process.argv[2] ?? 1);
const want = Number(process.argv[3] ?? 5);
const found = new Set<string>();
let tries = 0;
const start = Date.now();
while (found.size < want && Date.now() - start < 240000) {
  tries++;
  const pick = () => squares[rnd(squares.length)];
  const used = new Set<string>();
  const take = () => { let s; do { s = pick(); } while (used.has(s)); used.add(s); return s; };
  const wk = take(), wq = take(), bk = take();
  const board: Record<string, string> = { [wk]: 'K', [wq]: 'Q', [bk]: 'k' };
  let fen = '';
  for (let r = 8; r >= 1; r--) {
    let row = ''; let empty = 0;
    for (let f = 0; f < 8; f++) {
      const sq = 'abcdefgh'[f] + r;
      if (board[sq]) { if (empty) { row += empty; empty = 0; } row += board[sq]; } else empty++;
    }
    if (empty) row += empty;
    fen += row + (r > 1 ? '/' : '');
  }
  fen += ' w - - 0 1';
  let pos: Chess;
  try { pos = new Chess(fen); } catch { continue; }
  if (pos.inCheck() || pos.isGameOver()) continue;
  if (canForceMate(pos, 1)) continue;
  if (!canForceMate(pos, 2)) continue;
  const winners = pos.moves().filter((m) => isWinningMove(fen, m, 2));
  if (winners.length === 0) continue;
  found.add(`${fen}|${winners[0]}`);
}
console.log(JSON.stringify({ tries, found: [...found] }, null, 1));
