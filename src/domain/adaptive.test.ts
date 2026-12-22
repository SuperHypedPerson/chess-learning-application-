import { describe, expect, it } from 'vitest';
import { adaptivePlan, itemRating, skillRating, START_RATING, type PlanItem } from './adaptive';
import type { AttemptRecord } from './strength';

const att = (itemId: string, motif: string, correct: boolean, n: number): AttemptRecord => ({
  id: `a${n}`, itemId, motif, correct, elapsedMs: 1000, date: '2026-12-22',
  at: `2026-12-22T10:00:${String(n).padStart(2, '0')}`, updatedAt: '', deleted: false,
});

const items: PlanItem[] = [
  { id: 'f1', level: 1, motif: 'fork', rating: 1000 },
  { id: 'f2', level: 2, motif: 'fork', rating: 1300 },
  { id: 'f3', level: 3, motif: 'fork', rating: 1600 },
  { id: 'f4', level: 4, motif: 'fork', rating: 2100 },
  { id: 'p1', level: 1, motif: 'pin', rating: 1000 },
  { id: 'p2', level: 2, motif: 'pin', rating: 1300 },
];

describe('per-skill rating', () => {
  it('starts at the base rating with no attempts', () => {
    expect(skillRating([], items, 'fork')).toBe(START_RATING);
  });

  it('rises after right answers and falls after misses, per skill', () => {
    const up = [1, 2, 3, 4, 5, 6].map((n) => att('f2', 'fork', true, n));
    const down = [1, 2, 3, 4, 5].map((n) => att('p2', 'pin', false, n));
    const all = [...up, ...down];
    expect(skillRating(all, items, 'fork')).toBeGreaterThan(START_RATING);
    expect(skillRating(all, items, 'pin')).toBeLessThan(START_RATING);
  });

  it('gains more for a right answer on a harder item', () => {
    const easy = skillRating([att('f1', 'fork', true, 1)], items, 'fork');
    const hard = skillRating([att('f4', 'fork', true, 1)], items, 'fork');
    expect(hard - START_RATING).toBeGreaterThan(easy - START_RATING);
  });

  it('uses the level rating for items with no rating of their own', () => {
    expect(itemRating({ id: 'x', level: 3, motif: 'fork' })).toBe(1550);
  });
});

describe('adaptive plan', () => {
  it('puts the weakest skill first and respects the size', () => {
    const a = [1, 2, 3, 4, 5].map((n) => att('p2', 'pin', false, n));
    const plan = adaptivePlan([], a, items, '2026-12-22', 3);
    expect(plan.length).toBe(3);
    expect(plan[0].startsWith('p')).toBe(true);
    expect(new Set(plan).size).toBe(plan.length);
  });

  it('offers items near a skill that has risen, with harder ones at the top', () => {
    const a = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => att('f2', 'fork', true, n));
    const plan = adaptivePlan([], a, items, '2026-12-22', 8);
    const forkPlan = plan.filter((id) => id.startsWith('f'));
    expect(forkPlan[0]).toBe('f3');
  });

  it('always fills the plan when enough items remain', () => {
    const plan = adaptivePlan([], [], items, '2026-12-22', 6);
    expect(plan.length).toBe(6);
  });
});
