import { describe, expect, it } from 'vitest';
import { isWinningMove, canForceMate } from './mate';
import { Chess } from 'chess.js';

describe('mate search', () => {
  it('finds mate in one', () => {
    // back-rank: Ra8#
    expect(isWinningMove('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'Ra8#', 1)).toBe(true);
  });
  it('rejects a non-mating move', () => {
    expect(isWinningMove('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'Kf1', 1)).toBe(false);
  });
  it('treats stalemate as not mate', () => {
    // Black king a8 with no moves after a queen move, but not in check: stalemate
    const fen = 'k7/8/1Q6/8/8/8/8/7K w - - 0 1';
    const pos = new Chess(fen);
    expect(canForceMate(pos, 1)).toBe(false);
  });
  it('finds a queen mate on the eighth rank', () => {
    // Kb6 covers a7, b7; the queen on h8 covers b8 along the rank. Qh8 is mate.
    expect(isWinningMove('k7/8/1K6/8/8/8/8/7Q w - - 0 1', 'Qh8#', 1)).toBe(true);
  });
});
