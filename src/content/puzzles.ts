import raw from './puzzles.json';
import type { Drill } from './drills';
import type { MotifId } from '../domain/motifs';
import { MOTIFS } from '../domain/motifs';

/**
 * Puzzles from the Lichess puzzle database (CC0). Built by scripts/build-puzzles.ts,
 * which keeps only positions that check out with chess.js and the mate solver.
 * The first move of each puzzle is the opponent's; the player's line starts after it.
 */
interface PuzzleRow {
  id: string;
  motif: MotifId;
  level: number;
  kind: 'tactic' | 'mate';
  fen: string;
  solution?: string;
  mateIn?: number;
  line: string[];
  rating: number;
}

const TIME_LIMIT = 90;

export const PUZZLE_DRILLS: Drill[] = (raw as PuzzleRow[]).map((p) => {
  const motifName = MOTIFS[p.motif].name;
  const tail = `Line: ${p.line.join(' ')}. ${MOTIFS[p.motif].idea}`;
  if (p.kind === 'mate') {
    return {
      id: p.id,
      level: p.level,
      kind: 'mate' as const,
      motif: p.motif,
      title: `${motifName}, rated ${p.rating}`,
      fen: p.fen,
      mateIn: p.mateIn ?? 1,
      timeLimitSec: TIME_LIMIT,
      explanation: tail,
      rating: p.rating,
    };
  }
  return {
    id: p.id,
    level: p.level,
    kind: 'tactic' as const,
    motif: p.motif,
    title: `${motifName}, rated ${p.rating}`,
    fen: p.fen,
    solution: p.solution ?? p.line[0],
    line: p.line,
    explanation: tail,
    rating: p.rating,
  };
});
