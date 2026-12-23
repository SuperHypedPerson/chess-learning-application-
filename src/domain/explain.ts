import { Chess, type Color, type Square } from 'chess.js';

/**
 * Plain-words explanations from the position itself. Every sentence comes from a check on the board
 * (who attacks what, and who defends it). No engine, no network.
 */
const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };

export interface Exposed {
  square: Square;
  piece: string; // a name such as "bishop"
  attacker: Square;
  attackerPiece: string;
}

const other = (c: Color): Color => (c === 'w' ? 'b' : 'w');

/** Pieces of `side` (kings excluded) that the other side attacks and nothing of `side` defends. */
export function exposedPieces(game: Chess, side: Color): Exposed[] {
  const out: Exposed[] = [];
  for (const row of game.board()) {
    for (const sq of row) {
      if (!sq || sq.color !== side || sq.type === 'k') continue;
      const attackers = game.attackers(sq.square, other(side));
      if (attackers.length === 0) continue;
      if (game.attackers(sq.square, side).length > 0) continue;
      const at = attackers[0];
      out.push({
        square: sq.square,
        piece: NAMES[sq.type],
        attacker: at,
        attackerPiece: NAMES[game.get(at)?.type ?? 'p'],
      });
    }
  }
  return out;
}

const describe = (piece: string, sq: string) => `${piece} on ${sq}`;

/** What is true of a position before anyone moves: the side to move's loose pieces and the opponent's. */
export function explainPosition(fen: string): string[] {
  const game = new Chess(fen);
  const mover = game.turn();
  const lines: string[] = [];
  for (const e of exposedPieces(game, mover)) {
    lines.push(`Your ${describe(e.piece, e.square)} is not protected, and the ${describe(e.attackerPiece, e.attacker)} attacks it.`);
  }
  for (const e of exposedPieces(game, other(mover))) {
    lines.push(`The ${describe(e.piece, e.square)} is not protected, and your ${describe(e.attackerPiece, e.attacker)} can take it.`);
  }
  return lines;
}

export interface MoveExplanation {
  lines: string[];
  /** Pieces of the mover left undefended by this move (new exposures, not ones already loose before it). */
  leftHanging: number;
  /** Free pieces the mover had available and did not take. */
  missedFree: number;
}

/** Why a move matters: the captures, checks, loose pieces it creates, and threats it leaves in place. */
export function explainMove(fen: string, san: string): MoveExplanation {
  const before = new Chess(fen);
  const mover = before.turn();
  const looseBefore = exposedPieces(before, mover);
  const freeBefore = exposedPieces(before, other(mover)).filter(
    (e) => before.attackers(e.square, mover).length > 0,
  );
  const game = new Chess(fen);
  let move;
  try {
    move = game.move(san);
  } catch {
    move = null;
  }
  if (!move) return { lines: [], leftHanging: 0, missedFree: 0 };

  const lines: string[] = [];
  if (move.captured) lines.push(`You won a ${NAMES[move.captured]} on ${move.to}.`);
  if (san.includes('#')) lines.push('That is checkmate.');
  else if (san.includes('+')) lines.push('That gives check.');

  const missed = move.captured ? 0 : freeBefore.length;
  if (missed > 0) {
    const e = freeBefore[0];
    lines.push(`The ${describe(e.piece, e.square)} was not protected, and you could have won it.`);
  }

  const looseAfter = exposedPieces(game, mover);
  let leftHanging = 0;
  for (const e of looseAfter) {
    const wasLoose = looseBefore.some((b) => b.square === e.square);
    if (e.square === move.to) {
      lines.push(`Your ${describe(e.piece, e.square)} is not protected after this move, and the ${describe(e.attackerPiece, e.attacker)} can take it.`);
      leftHanging += 1;
    } else if (!wasLoose) {
      lines.push(`Your move left the ${describe(e.piece, e.square)} not protected; the ${describe(e.attackerPiece, e.attacker)} attacks it.`);
      leftHanging += 1;
    } else {
      lines.push(`The ${describe(e.piece, e.square)} was already attacked by the ${describe(e.attackerPiece, e.attacker)} and still is.`);
    }
  }
  // A missed free piece is a chance lost, not a danger created: say so when the move itself is safe.
  const newRisk = leftHanging > 0 || lines.some((l) => l.includes('can be taken by') && l.startsWith('Your'));
  if (missed > 0 && !newRisk) {
    lines.push('Your move creates no new danger, but it misses the free piece.');
  }
  // The moved piece is not loose, but an enemy piece can still take it: say who, and who defends it.
  if (!looseAfter.some((e) => e.square === move.to) && move.piece !== 'k') {
    const enemy = game.attackers(move.to, other(mover));
    const friend = game.attackers(move.to, mover);
    if (enemy.length > 0 && friend.length > 0) {
      const en = game.get(enemy[0]);
      const fr = game.get(friend[0]);
      if (!en || !fr) return { lines, leftHanging, missedFree: missed > 0 ? 1 : 0 };
      lines.push(
        `Your ${describe(NAMES[move.piece], move.to)} can be taken by the ${describe(NAMES[en.type], enemy[0])}, but your ${NAMES[fr.type]} on ${friend[0]} protects it.`,
      );
    }
  }
  // The main reason first: check, then what the move exposes, then what it gained, then old threats.
  const rank = (l: string) => (l.startsWith('That ') ? 0 : l.startsWith('You won') ? 2 : l.includes('already attacked') ? 3 : 1);
  lines.sort((a, b) => rank(a) - rank(b));
  if (lines.length === 0) lines.push('After this move, none of your pieces is left unprotected.');
  return { lines, leftHanging, missedFree: missed > 0 ? 1 : 0 };
}
