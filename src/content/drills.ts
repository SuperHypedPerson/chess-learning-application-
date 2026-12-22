import type { MotifId } from '../domain/motifs';

/**
 * Drill content. Stored as data: adding a position does not change the code.
 * - tactic: the player must find `solution` (SAN). Only that move counts.
 * - mate: the player must find any move that forces mate in `mateIn`, within `timeLimitSec`.
 * FEN positions are with the side to move as the player's side.
 */
export interface TacticDrill {
  id: string;
  kind: 'tactic';
  motif: MotifId;
  title: string;
  fen: string;
  solution: string;
  explanation: string;
}

export interface MateDrill {
  id: string;
  kind: 'mate';
  motif: MotifId;
  title: string;
  fen: string;
  mateIn: number;
  timeLimitSec: number;
  explanation: string;
}

export type Drill = TacticDrill | MateDrill;

export const TIME_LIMIT_SEC = 90;

export const DRILLS: Drill[] = [
  {
    id: 'fork-knight-01',
    kind: 'tactic',
    motif: 'fork',
    title: 'Knight check that forks',
    fen: 'r3k3/8/8/1N6/8/8/8/6K1 w - - 0 1',
    solution: 'Nc7+',
    explanation:
      'Nc7+ checks the king on e8 and attacks the rook on a8 at the same time. Black must move the king, and the rook is lost.',
  },
  {
    id: 'fork-knight-02',
    kind: 'tactic',
    motif: 'fork',
    title: 'Knight jumps into the king and rook',
    fen: '4k1r1/8/8/3N4/8/8/8/7K w - - 0 1',
    solution: 'Nf6+',
    explanation:
      'Nf6+ gives check to the king on e8 and attacks the rook on g8. A knight check that also hits a second piece is the fork to look for.',
  },
  {
    id: 'backrank-rook-01',
    kind: 'mate',
    motif: 'backRank',
    title: 'Rook to the back rank',
    fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Ra8 is mate. The king on g8 cannot step to f8 or h8 because the rook covers the eighth rank, and its own pawns block every other square.',
  },
  {
    id: 'backrank-queen-01',
    kind: 'mate',
    motif: 'backRank',
    title: 'Queen to the back rank',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Qd8 is mate for the same reason. The pawns on f7, g7 and h7 leave the king no square to run to.',
  },
  {
    id: 'smothered-knight-01',
    kind: 'mate',
    motif: 'smotheredMate',
    title: 'Knight check on a smothered king',
    fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Nf7 is mate. The king on h8 is hemmed in by its own rook on g8 and pawns on g7 and h7, so the knight check cannot be escaped.',
  },
];
