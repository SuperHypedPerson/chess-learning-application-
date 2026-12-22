import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { LESSONS } from './lessons';
import { OPENING_LINES } from './openingLab';

describe('lesson content', () => {
  it('every lesson FEN is legal and the answer index is in range', () => {
    for (const l of LESSONS) {
      expect(() => new Chess(l.fen), l.id).not.toThrow();
      expect(l.answer, l.id).toBeGreaterThanOrEqual(0);
      expect(l.answer, l.id).toBeLessThan(l.choices.length);
      expect(new Set(l.choices).size, l.id).toBe(l.choices.length);
    }
  });

  it('lesson answers that are moves are legal in their positions', () => {
    // Lesson questions name squares or moves in the choices. Check the intended answer is a legal move.
    const moveAnswers: Record<string, string> = {
      'lesson-fork-01': 'Nc7+',
      'lesson-backrank-01': 'Ra8#',
      'lesson-hanging-01': 'Rxd4',
      'lesson-queenmate-01': 'Qh8#',
    };
    for (const [id, san] of Object.entries(moveAnswers)) {
      const l = LESSONS.find((x) => x.id === id)!;
      const pos = new Chess(l.fen);
      expect(() => pos.move(san), id).not.toThrow();
    }
  });
});

describe('opening lab content', () => {
  it('every move of the line is legal from the start', () => {
    for (const line of OPENING_LINES) {
      const pos = new Chess();
      for (const san of line.moves) {
        expect(() => pos.move(san), `${line.id} ${san}`).not.toThrow();
      }
    }
  });

  it('questions only sit on White moves, with a valid answer index', () => {
    for (const line of OPENING_LINES) {
      for (const q of line.questions) {
        expect(q.ply % 2, `${line.id} ply ${q.ply}`).toBe(0);
        expect(q.answer).toBeLessThan(q.choices.length);
      }
    }
  });
});
