import { Chess } from 'chess.js';

/**
 * Mate search used to check mate drills. The side to move can force mate within `n` of its own moves.
 * Any mating line counts, not only the one stored with the drill.
 */
export function canForceMate(pos: Chess, n: number): boolean {
  if (n < 1) return false;
  for (const san of pos.moves()) {
    pos.move(san);
    const ok = afterOwnMove(pos, n);
    pos.undo();
    if (ok) return true;
  }
  return false;
}

/** The side that has just moved. Mate is forced if the opponent is mated now, or every reply allows mate in n-1. */
function afterOwnMove(pos: Chess, n: number): boolean {
  if (pos.isCheckmate()) return true;
  if (n <= 1) return false;
  const replies = pos.moves();
  if (replies.length === 0) return false; // stalemate, not mate
  return replies.every((reply) => {
    pos.move(reply);
    const ok = canForceMate(pos, n - 1);
    pos.undo();
    return ok;
  });
}

/** True if playing `san` from `fen` forces mate within `n` moves of the mover. */
export function isWinningMove(fen: string, san: string, n: number): boolean {
  const pos = new Chess(fen);
  try {
    pos.move(san);
  } catch {
    return false;
  }
  return afterOwnMove(pos, n);
}
