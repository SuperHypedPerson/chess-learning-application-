import { describe, expect, it } from 'vitest';
import { adaptivePlan, skillTarget, type PlanItem } from './adaptive';
import type { AttemptRecord } from './strength';

const att = (itemId: string, motif: string, correct: boolean, n: number): AttemptRecord => ({
  id: `a${n}`, itemId, motif, correct, elapsedMs: 1000, date: '2026-12-22',
  at: `2026-12-22T10:00:${String(n).padStart(2, '0')}`, updatedAt: '', deleted: false,
});

const items: PlanItem[] = [
  { id: 'f1', level: 1, motif: 'fork' }, { id: 'f2', level: 2, motif: 'fork' }, { id: 'f3', level: 3, motif: 'fork' },
  { id: 'p1', level: 1, motif: 'pin' }, { id: 'p2', level: 2, motif: 'pin' },
];

describe('per-skill targets', () => {
  it('starts at level 1 with no attempts', () => {
    expect(skillTarget([], items, 'fork', 3)).toBe(1);
  });

  it('moves a skill up after strong results at its level', () => {
    const a = [1, 2, 3, 4, 5, 6].map((n) => att('f1', 'fork', true, n));
    expect(skillTarget(a, items, 'fork', 3)).toBe(2);
  });

  it('moves a skill down after weak results, without touching other skills', () => {
    const a = [
      ...[1, 2, 3, 4, 5].map((n) => att('f2', 'fork', false, n)),
      ...[6, 7, 8, 9].map((n) => att('p1', 'pin', true, n)),
    ];
    expect(skillTarget(a, items, 'fork', 3)).toBe(1);
    expect(skillTarget(a, items, 'pin', 3)).toBe(2);
  });

  it('never goes above the maximum level', () => {
    const a = [1, 2, 3, 4, 5, 6].map((n) => att('f3', 'fork', true, n));
    expect(skillTarget(a, items, 'fork', 3)).toBe(3);
  });
});

describe('adaptive plan', () => {
  it('puts the weakest skill first and respects the size', () => {
    const a = [1, 2, 3, 4, 5].map((n) => att('p1', 'pin', false, n));
    const plan = adaptivePlan([], a, items, '2026-12-22', 3);
    expect(plan.length).toBe(3);
    expect(plan[0].startsWith('p')).toBe(true);
    expect(new Set(plan).size).toBe(plan.length);
  });

  it('offers harder items to a skill that has moved up', () => {
    const a = [1, 2, 3, 4, 5, 6].map((n) => att('f1', 'fork', true, n));
    const plan = adaptivePlan([], a, items, '2026-12-22', 8);
    expect(plan).toContain('f2');
  });
});
