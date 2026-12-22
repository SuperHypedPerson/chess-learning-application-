import { describe, expect, it } from 'vitest';
import { applyGrade, dueItems, type ScheduleRecord } from './srs';
import { dailyPlan, SESSION_SIZE, streakDays } from './session';
import { addDays, daysBetween } from './dates';
import { motifStrength, type AttemptRecord } from './strength';
import { namingChoices, MOTIF_IDS } from './motifs';

const T0 = '2026-12-22';
const NOW = '2026-12-22T10:00:00.000Z';

describe('spaced review schedule', () => {
  it('gaps grow 1, 3, 8, 20 on correct answers', () => {
    let s: ScheduleRecord | undefined;
    const gaps: number[] = [];
    let today = T0;
    for (let i = 0; i < 4; i++) {
      s = applyGrade(s, { id: 'x', itemId: 'fork-1', correct: true, today, nowIso: NOW });
      gaps.push(s.gapDays);
      today = s.due;
    }
    expect(gaps).toEqual([1, 3, 8, 20]);
  });

  it('a miss returns the item tomorrow and drops the gap to one day', () => {
    let s = applyGrade(undefined, { id: 'x', itemId: 'a', correct: true, today: T0, nowIso: NOW });
    s = applyGrade(s, { id: 'x', itemId: 'a', correct: true, today: s.due, nowIso: NOW });
    expect(s.gapDays).toBe(3);
    const missDay = s.due;
    s = applyGrade(s, { id: 'x', itemId: 'a', correct: false, today: missDay, nowIso: NOW });
    expect(s.gapDays).toBe(1);
    expect(s.due).toBe(addDays(missDay, 1));
  });

  it('a new item is due tomorrow after its first correct answer', () => {
    const s = applyGrade(undefined, { id: 'x', itemId: 'a', correct: true, today: T0, nowIso: NOW });
    expect(daysBetween(T0, s.due)).toBe(1);
  });

  it('only items due today or earlier are in the due list', () => {
    const base = { id: 'x', reps: 1, gapDays: 1, ease: 2.5, updatedAt: NOW, deleted: false };
    const list: ScheduleRecord[] = [
      { ...base, itemId: 'due-today', due: T0 },
      { ...base, itemId: 'overdue', due: addDays(T0, -3) },
      { ...base, itemId: 'later', due: addDays(T0, 2) },
      { ...base, itemId: 'deleted', due: T0, deleted: true },
    ];
    expect(dueItems(list, T0).map((s) => s.itemId)).toEqual(['overdue', 'due-today']);
  });
});

describe('daily plan', () => {
  it('puts due reviews first, then new items, capped at the session size', () => {
    const content = Array.from({ length: 12 }, (_, i) => `new-${i}`);
    const reviews: ScheduleRecord[] = Array.from({ length: 10 }, (_, i) => ({
      id: `r${i}`,
      itemId: `review-${i}`,
      reps: 2,
      gapDays: 3,
      ease: 2.5,
      due: T0,
      updatedAt: NOW,
      deleted: false,
    }));
    const plan = dailyPlan(reviews, content, T0);
    expect(plan.length).toBe(SESSION_SIZE);
    expect(plan.every((id) => id.startsWith('review-'))).toBe(true);
  });

  it('fills with new items when nothing is due', () => {
    const plan = dailyPlan([], ['a', 'b', 'c'], T0);
    expect(plan).toEqual(['a', 'b', 'c']);
  });
});

describe('streak', () => {
  const prev = (d: string) => addDays(d, -1);
  it('counts consecutive active days ending today', () => {
    const days = new Set([T0, addDays(T0, -1), addDays(T0, -2)]);
    expect(streakDays(days, T0, prev)).toBe(3);
  });
  it('one missed day does not break it, two do', () => {
    const one = new Set([T0, addDays(T0, -2)]);
    expect(streakDays(one, T0, prev)).toBe(2);
    const two = new Set([T0, addDays(T0, -3)]);
    expect(streakDays(two, T0, prev)).toBe(1);
  });
});

describe('motif strength', () => {
  const attempt = (i: number, correct: boolean): AttemptRecord => ({
    id: `a${i}`,
    itemId: 'fork-1',
    motif: 'fork',
    correct,
    elapsedMs: 1000,
    date: T0,
    at: `2026-12-${String(10 + i).padStart(2, '0')}T10:00:00.000Z`,
    updatedAt: NOW,
    deleted: false,
  });
  it('uses only the last 20 attempts', () => {
    const attempts = [...Array.from({ length: 20 }, (_, i) => attempt(i, true)), attempt(25, false)];
    // the 21st-oldest (index 0 by time) should drop out; the newest is the false one
    const s = motifStrength(attempts, 'fork');
    expect(s?.total).toBe(20);
  });
  it('is null with no attempts', () => {
    expect(motifStrength([], 'fork')).toBeNull();
  });
});

describe('naming choices', () => {
  it('always includes the correct motif and two others', () => {
    for (const m of MOTIF_IDS) {
      const choices = namingChoices(m);
      expect(choices).toContain(m);
      expect(new Set(choices).size).toBe(3);
    }
  });
});
