import type { MotifId } from '../domain/motifs';

/**
 * Drill content. Stored as data: adding a position does not change the code.
 * - tactic: the player must find `solution` (SAN). Only that move counts.
 * - mate: the player must find any move that forces mate in `mateIn`, within `timeLimitSec`.
 * FEN positions are with the side to move as the player's side.
 */
export interface TacticDrill {
  id: string;
  rating?: number; // Lichess puzzle rating, when the position comes from the puzzle set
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
  rating?: number;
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
    id: 'rk-mate-01',
    level: 2,
    kind: 'mate',
    motif: 'endgame',
    title: 'Rook and king: mate in one',
    fen: '5k2/8/5K2/8/8/8/8/R7 w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Ra8 is mate. The black king on f8 has no square: the rook covers the eighth rank, and the white king covers e7, f7 and g7.',
  },
  {
    id: 'rk-mate-02',
    level: 2,
    kind: 'mate',
    motif: 'endgame',
    title: 'Rook and king: the corner',
    fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Ra8 is mate. The rook checks along the eighth rank and the white king on g6 covers g7 and h7.',
  },
  {
    id: 'rk-mate-03',
    level: 3,
    kind: 'mate',
    motif: 'endgame',
    title: 'Rook and king: mate in two',
    fen: '1k6/8/8/3K4/8/8/8/R7 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Kc6 is the only move that forces mate in two. The king takes the square in front of the black king, and the rook follows with mate.',
  },
  {
    id: 'rk-mate-04',
    level: 3,
    kind: 'mate',
    motif: 'endgame',
    title: 'Rook and king: mate in two, rook first',
    fen: '1k6/8/2K5/8/8/8/7R/8 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Ra2 is the only move that forces mate in two. It cuts the black king off on the second rank before the mate.',
  },
  {
    id: 'rk-mate-05',
    level: 4,
    kind: 'mate',
    motif: 'endgame',
    title: 'Rook and king: the far corner',
    fen: '8/k7/2K5/8/8/8/7R/8 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Rh8 is the only move that forces mate in two. The rook takes the eighth rank and the white king keeps the black king boxed in.',
  },
  {
    id: 'qk-mate-01',
    level: 2,
    kind: 'mate',
    motif: 'endgame',
    title: 'Queen and king: mate in one',
    fen: '7k/8/6K1/8/8/8/8/Q7 w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Qa8 is mate. The queen checks along the eighth rank, and the king on g6 covers g7 and h7.',
  },
  {
    id: 'qk-mate-02',
    level: 3,
    kind: 'mate',
    motif: 'endgame',
    title: 'Queen and king: the other corner',
    fen: 'k7/8/1K6/8/8/8/8/7Q w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Qh8 is mate. The queen checks along the eighth rank, and the king on b6 covers a7 and b7.',
  },
  {
    id: 'qk-mate-03',
    level: 4,
    kind: 'mate',
    motif: 'endgame',
    title: 'Queen and king: mate in two',
    fen: 'k7/8/1K6/8/8/8/3Q4/8 w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Mate in two. The queen cuts the black king off, and the white king takes the squares beside it.',
  },
  {
    id: 'rr-mate-01',
    level: 2,
    kind: 'mate',
    motif: 'endgame',
    title: 'Two rooks: mate in one',
    fen: 'k7/8/1K6/8/8/8/8/R6R w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Rh8 is mate. The rook checks along the eighth rank, and the king on b6 covers a7 and b7.',
  },
  {
    id: 'rr-mate-02',
    level: 3,
    kind: 'mate',
    motif: 'endgame',
    title: 'Two rooks: mate in two',
    fen: 'k7/8/K7/8/8/8/R7/7R w - - 0 1',
    mateIn: 2,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Mate in two. One rook cuts the king off along a rank, and the other rook gives mate.',
  },
  {
    id: 'opera-mate-01',
    level: 3,
    kind: 'mate',
    motif: 'endgame',
    title: 'Opera mate',
    fen: '5k2/4ppp1/8/1B6/8/8/8/3R3K w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Rd8 is mate. The rook checks along the eighth rank, the bishop on b5 covers e8, and the black king\'s own pawns on e7, f7 and g7 block every other square.',
  },
  {
    id: 'anastasia-mate-01',
    level: 4,
    kind: 'mate',
    motif: 'endgame',
    title: 'Anastasia\'s mate',
    fen: '7k/6p1/5N2/8/8/8/K7/R7 w - - 0 1',
    mateIn: 1,
    timeLimitSec: TIME_LIMIT_SEC,
    explanation:
      'Rh1 is mate. The rook checks along the h-file, the knight on f6 covers g8, and the black king\'s own pawn on g7 blocks the last square.',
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
