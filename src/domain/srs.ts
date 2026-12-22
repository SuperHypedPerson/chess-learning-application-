import { addDays, daysBetween } from './dates';

/**
 * Review schedule, one record per drill item.
 * - Correct: the gap grows. First correct answer gives a 1-day gap; after that the gap is multiplied by `ease` (2.5).
 *   Gaps therefore run 1, 3, 8, 20 ... days.
 * - Miss: the item returns tomorrow and the gap drops back to 1 day. The ease stays as it was.
 * These are starting values. Tune them from the player's results after 30 days.
 */
export const START_EASE = 2.5;

export interface ScheduleRecord {
  id: string; // UUID
  itemId: string; // content ID, e.g. "fork-knight-01"
  reps: number; // correct answers in a row that counted
  gapDays: number;
  ease: number;
  due: string; // YYYY-MM-DD
  updatedAt: string; // ISO time
  deleted: boolean;
}

export function applyGrade(
  current: ScheduleRecord | undefined,
  args: { id: string; itemId: string; correct: boolean; today: string; nowIso: string },
): ScheduleRecord {
  const base: ScheduleRecord = current ?? {
    id: args.id,
    itemId: args.itemId,
    reps: 0,
    gapDays: 1,
    ease: START_EASE,
    due: args.today,
    updatedAt: args.nowIso,
    deleted: false,
  };

  if (!args.correct) {
    return { ...base, gapDays: 1, due: addDays(args.today, 1), updatedAt: args.nowIso };
  }

  const gap = base.reps === 0 ? 1 : Math.max(1, Math.round(base.gapDays * base.ease));
  return {
    ...base,
    reps: base.reps + 1,
    gapDays: gap,
    due: addDays(args.today, gap),
    updatedAt: args.nowIso,
  };
}

/** Items that are due on or before `today`, most overdue first. */
export function dueItems(schedules: ScheduleRecord[], today: string): ScheduleRecord[] {
  return schedules
    .filter((s) => !s.deleted && s.due <= today)
    .sort((a, b) => (a.due === b.due ? a.itemId.localeCompare(b.itemId) : a.due < b.due ? -1 : 1));
}

export function daysUntilDue(s: ScheduleRecord, today: string): number {
  return daysBetween(today, s.due);
}
