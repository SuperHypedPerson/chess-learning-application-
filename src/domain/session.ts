import type { ScheduleRecord } from './srs';
import { dueItems } from './srs';

/** Daily session size. Eight items is about 15 minutes at 1 to 2 minutes each. */
export const SESSION_SIZE = 8;

/**
 * Today's plan: due reviews first (most overdue first), then new items in content order,
 * up to SESSION_SIZE in total.
 */
export function dailyPlan(
  schedules: ScheduleRecord[],
  contentIds: string[],
  today: string,
  size: number = SESSION_SIZE,
): string[] {
  const due = dueItems(schedules, today).map((s) => s.itemId);
  const plan: string[] = [];
  for (const id of due) {
    if (plan.length >= size) break;
    if (!plan.includes(id)) plan.push(id);
  }
  const known = new Set(schedules.filter((s) => !s.deleted).map((s) => s.itemId));
  for (const id of contentIds) {
    if (plan.length >= size) break;
    if (!known.has(id) && !plan.includes(id)) plan.push(id);
  }
  return plan;
}

/**
 * Streak: counts days with at least one completed item. A single missed day does not
 * break it; two missed days in a row do. Walks back from today (or yesterday, if today has no
 * activity yet, so the streak is not lost before the day is over).
 */
export function streakDays(activeDays: Set<string>, today: string, previousDay: (d: string) => string): number {
  let day = activeDays.has(today) ? today : previousDay(today);
  let count = 0;
  let missesInRow = 0;
  for (let i = 0; i < 366; i++) {
    if (activeDays.has(day)) {
      count++;
      missesInRow = 0;
    } else {
      missesInRow++;
      if (missesInRow >= 2) break;
    }
    day = previousDay(day);
  }
  return count;
}
