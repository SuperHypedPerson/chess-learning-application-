export type MotifId = 'fork' | 'backRank' | 'smotheredMate' | 'mateTwo' | 'pin' | 'hangingPiece';

export interface Motif {
  id: MotifId;
  name: string;
  /** One line shown after the answer. */
  idea: string;
}

export const MOTIFS: Record<MotifId, Motif> = {
  fork: {
    id: 'fork',
    name: 'Fork',
    idea: 'One piece attacks two targets at once, usually the king and a piece that is worth more.',
  },
  backRank: {
    id: 'backRank',
    name: 'Back-rank mate',
    idea: 'The king is boxed in by its own pawns, so a rook or queen on the back rank gives mate.',
  },
  smotheredMate: {
    id: 'smotheredMate',
    name: 'Smothered mate',
    idea: 'The king has no free square, so a knight check cannot be escaped or captured.',
  },
  mateTwo: {
    id: 'mateTwo',
    name: 'Mate in two',
    idea: 'Give a move the opponent cannot stop from being mated on the next move.',
  },
  pin: {
    id: 'pin',
    name: 'Pin',
    idea: 'A piece cannot move without exposing a more valuable piece behind it.',
  },
  hangingPiece: {
    id: 'hangingPiece',
    name: 'Hanging piece',
    idea: 'A piece has no defender and can be taken for free.',
  },
};

export const MOTIF_IDS = Object.keys(MOTIFS) as MotifId[];

/** Wrong answers offered when the player names the motif. */
export function namingChoices(correct: MotifId, pool: MotifId[] = MOTIF_IDS): MotifId[] {
  const others = pool.filter((m) => m !== correct);
  // Deterministic: the first two others in catalogue order. Keeps the choice set stable across runs.
  return [correct, ...others.slice(0, 2)].sort((a, b) => MOTIF_IDS.indexOf(a) - MOTIF_IDS.indexOf(b));
}
