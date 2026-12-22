import type { MotifId } from '../domain/motifs';

/**
 * Drill content. Stored as data: adding a position does not change the code.
 * - tactic: the player must find `solution` (SAN). Only that move counts.
 * - mate: the player must find any move that forces mate in `mateIn`, within `timeLimitSec`.
 * FEN positions are with the side to move as the player's side.
 */
export interface TacticDrill {
  id: string;
  level: number; // 1 to 3 for now; see progression.ts
  kind: 'tactic';
  motif: MotifId;
  title: string;
  fen: string;
  solution: string;
  /** Full line in SAN from the player's position: player, opponent, player... Optional. */
  line?: string[];
  explanation: string;
}

export interface MateDrill {
  id: string;
  level: number;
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
    level: 2,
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
    level: 2,
    kind: 'tactic',
    motif: 'fork',
    title: 'Knight jumps into the king and rook',
    fen: '4k1r1/8/8/3N4/8/8/8/7K w - - 0 1',
    solution: 'Nf6+',
    explanation:
      'Nf6+ gives check to the king on e8 and attacks the rook on g8. A knight check that also hits a second piece is the fork to look for.',
  },
  {
    id: 'conversion-queens-01',
    level: 3,
    kind: 'tactic',
    motif: 'conversion',
    title: 'Trade queens when a pawn ahead',
    fen: '4k3/p1p1p3/3q4/8/8/3Q4/P1PPP3/4K3 w - - 0 1',
    solution: 'Qxd6',
    explanation:
      'White has one more pawn. Qxd6 trades queens, and exd6 is the only recapture that keeps the pawn count. With fewer pieces, the extra pawn is easier to turn into a win.',
  },
  {
    id: 'backrank-rook-01',
    level: 1,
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
    level: 1,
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
    level: 2,
    kind: 'mate',
    motif: 'smotheredMate',
    title: 'Knight check on a smothered king',
    fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Nf7 is mate. The king on h8 is hemmed in by its own rook on g8 and pawns on g7 and h7, so the knight check cannot be escaped.',
  },
  {
    id: 'mate-two-01',
    level: 3,
    kind: 'mate',
    motif: 'mateTwo',
    title: 'Mate in two, find the forcing move',
    fen: '8/8/1Q6/8/5K2/7k/8/8 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Qg1 starts a forced mate in two. Whatever the opponent plays, the next move gives mate. Try every check and every quiet move that cuts off the king.',
  },
  {
    id: 'mate-two-02',
    level: 3,
    kind: 'mate',
    motif: 'mateTwo',
    title: 'Mate in two, find the forcing move',
    fen: '6k1/8/8/4K3/8/8/8/7Q w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Kf6 starts a forced mate in two. Whatever the opponent plays, the next move gives mate. Try every check and every quiet move that cuts off the king.',
  },
  {
    id: 'mate-two-03',
    level: 3,
    kind: 'mate',
    motif: 'mateTwo',
    title: 'Mate in two, find the forcing move',
    fen: 'k7/8/8/1K6/1Q6/8/8/8 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Kb6 starts a forced mate in two. Whatever the opponent plays, the next move gives mate. Try every check and every quiet move that cuts off the king.',
  },
  {
    id: 'mate-two-04',
    level: 3,
    kind: 'mate',
    motif: 'mateTwo',
    title: 'Mate in two, find the forcing move',
    fen: '7k/8/8/5K2/8/8/8/4Q3 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Kg6 starts a forced mate in two. Whatever the opponent plays, the next move gives mate. Try every check and every quiet move that cuts off the king.',
  },
  {
    id: 'mate-two-05',
    level: 3,
    kind: 'mate',
    motif: 'mateTwo',
    title: 'Mate in two, find the forcing move',
    fen: '2Q5/8/8/8/8/4K3/8/3k4 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Qc7 starts a forced mate in two. Whatever the opponent plays, the next move gives mate. Try every check and every quiet move that cuts off the king.',
  },
  {
    id: 'mate-two-06',
    level: 3,
    kind: 'mate',
    motif: 'mateTwo',
    title: 'Mate in two, find the forcing move',
    fen: '8/6Q1/8/7k/8/8/5K2/8 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Kf3 starts a forced mate in two. Whatever the opponent plays, the next move gives mate. Try every check and every quiet move that cuts off the king.',
  },
];
