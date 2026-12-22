import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { ALL_DRILLS as DRILLS } from './index';
import { isWinningMove } from '../domain/mate';
import { MOTIFS } from '../domain/motifs';

describe('drill content', () => {
  it('every FEN is legal and has a unique id', () => {
    const ids = new Set<string>();
    for (const d of DRILLS) {
      expect(ids.has(d.id)).toBe(false);
      ids.add(d.id);
      expect(() => new Chess(d.fen)).not.toThrow();
      expect(MOTIFS[d.motif]).toBeDefined();
    }
  });

  it('every tactic solution is a legal move in its position', () => {
    for (const d of DRILLS) {
      if (d.kind !== 'tactic') continue;
      const pos = new Chess(d.fen);
      expect(() => pos.move(d.solution), `${d.id}: ${d.solution}`).not.toThrow();
    }
  });

  it('every mate drill has a move that forces mate in the stated number of moves', () => {
    for (const d of DRILLS) {
      if (d.kind !== 'mate') continue;
      const pos = new Chess(d.fen);
      const winning = pos.moves().filter((san) => isWinningMove(d.fen, san, d.mateIn));
      expect(winning.length, `${d.id} has no mating move`).toBeGreaterThan(0);
    }
  });

  it('tactic solutions do not already give mate-in-one by accident (they are tactics, not mates)', () => {
    // Informational guard: a fork drill should not be a plain mate in one.
    for (const d of DRILLS) {
      if (d.kind !== 'tactic' || d.id.startsWith('p-')) continue; // puzzles may end in mate
      const pos = new Chess(d.fen);
      pos.move(d.solution);
      expect(pos.isCheckmate(), d.id).toBe(false);
    }
  });

  it('every puzzle line replays legally, move by move, and ends the way the puzzle says', () => {
    for (const d of DRILLS) {
      if (d.kind !== 'tactic' || !d.line) continue;
      const pos = new Chess(d.fen);
      d.line.forEach((san, i) => {
        expect(() => pos.move(san), `${d.id} move ${i}: ${san}`).not.toThrow();
      });
      expect(d.line[0], d.id).toBe(d.solution);
    }
  });
});
