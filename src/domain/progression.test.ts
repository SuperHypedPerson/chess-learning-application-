import { describe, expect, it } from 'vitest';
import { currentLevel, levelStats, unlockedIds, MIN_ATTEMPTS } from './progression';
import type { AttemptRecord } from './strength';

const levels = new Map([
  ['l1a', 1],
  ['l1b', 1],
  ['l2a', 2],
  ['l3a', 3],
]);

function attempts(itemId: string, results: boolean[], start = 0): AttemptRecord[] {
  return results.map((correct, i) => ({
    id: `${itemId}-${start + i}`,
    itemId,
    motif: 'fork',
    correct,
    elapsedMs: 1000,
    date: '2026-12-22',
    at: `2026-12-${String(1 + start + i).padStart(2, '0')}T10:00:00.000Z`,
    updatedAt: 'x',
    deleted: false,
  }));
}

describe('progression', () => {
  it('starts at level 1', () => {
    expect(currentLevel([], levels, 3)).toBe(1);
  });

  it('needs enough attempts before unlocking, even at 100% correct', () => {
    const few = attempts('l1a', Array(MIN_ATTEMPTS - 1).fill(true));
    expect(currentLevel(few, levels, 3)).toBe(1);
  });

  it('unlocks level 2 at 80% over the last ten at level 1', () => {
    const a = attempts('l1a', [true, true, true, true, true, true, true, true, false, false, true, true]);
    // newest ten: 8 correct of 10 counting from the latest; check the stats rather than the exact order
    expect(levelStats(a, levels, 1).attempts).toBe(12);
    expect(currentLevel(a, levels, 3)).toBe(2);
  });

  it('does not unlock at 70%', () => {
    const a = attempts('l1a', [true, true, true, true, true, true, true, false, false, false, true, true]);
    expect(currentLevel(a, levels, 3)).toBe(1);
  });

  it('cannot go past the top level with content', () => {
    const a = [...attempts('l1a', Array(12).fill(true)), ...attempts('l2a', Array(12).fill(true), 20)];
    expect(currentLevel(a, levels, 2)).toBe(2);
  });

  it('shows only items at or below the level, easiest first', () => {
    expect(unlockedIds(['l3a', 'l2a', 'l1b', 'l1a'], levels, 2)).toEqual(['l1b', 'l1a', 'l2a']);
  });
});
