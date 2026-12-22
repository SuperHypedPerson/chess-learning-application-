import type { AttemptRecord } from './strength';
import { dueItems, type ScheduleRecord } from './srs';
import { SESSION_SIZE } from './session';

/** An item the plan can pick: its level and the skill (motif) it trains. */
export interface PlanItem {
  id: string;
  level: number;
  motif: string;
}

/** How many of a skill's most recent attempts decide its next level. */
export const ADAPT_WINDOW = 8;
const MIN_FOR_CHANGE = 4;

/**
 * The level a skill should be at now, from its own recent results.
 * Right at 75% or more: one level up. Right at 40% or less: one level down. Otherwise it stays
 * at the middle of the levels it was practised at. Each skill moves on its own.
 */
export function skillTarget(
  attempts: AttemptRecord[],
  items: PlanItem[],
  motif: string,
  maxLevel: number,
): number {
  const levelOf = new Map(items.map((i) => [i.id, i.level]));
  const recent = attempts
    .filter((a) => !a.deleted && a.motif === motif)
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, ADAPT_WINDOW);
  if (recent.length === 0) return 1;
  const levels = recent.map((a) => levelOf.get(a.itemId) ?? 1).sort((a, b) => a - b);
  let target = levels[Math.floor(levels.length / 2)];
  const share = recent.filter((a) => a.correct).length / recent.length;
  if (recent.length >= MIN_FOR_CHANGE && share >= 0.75) target += 1;
  else if (recent.length >= MIN_FOR_CHANGE && share <= 0.4) target -= 1;
  return Math.min(maxLevel, Math.max(1, target));
}

/** Share correct over the skill's recent attempts. Skills with no attempts sit in the middle. */
function skillShare(attempts: AttemptRecord[], motif: string): number {
  const recent = attempts
    .filter((a) => !a.deleted && a.motif === motif)
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, ADAPT_WINDOW);
  if (recent.length === 0) return 0.5;
  return recent.filter((a) => a.correct).length / recent.length;
}

/**
 * Today's plan, adapted per skill: due reviews first, then new items. Skills the player is weakest at
 * come first, and each skill offers items at its own target level, hardest allowed first.
 * If a skill has no unseen item at its level, the next level up is used, so harder items are added at the top.
 */
export function adaptivePlan(
  schedules: ScheduleRecord[],
  attempts: AttemptRecord[],
  items: PlanItem[],
  today: string,
  size: number = SESSION_SIZE,
): string[] {
  const plan: string[] = [];
  for (const s of dueItems(schedules, today)) {
    if (plan.length >= size) break;
    if (!plan.includes(s.itemId)) plan.push(s.itemId);
  }
  const known = new Set(schedules.filter((s) => !s.deleted).map((s) => s.itemId));
  const maxLevel = Math.max(1, ...items.map((i) => i.level));
  const motifs = [...new Set(items.map((i) => i.motif))].sort(
    (a, b) => skillShare(attempts, a) - skillShare(attempts, b),
  );
  const queues = motifs.map((motif) => {
    const target = skillTarget(attempts, items, motif, maxLevel);
    const unseen = items.filter((i) => i.motif === motif && !known.has(i.id) && !plan.includes(i.id));
    // At the skill's level first, hardest allowed first; then the next levels up, so the plan can always fill.
    const atOrBelow = unseen.filter((i) => i.level <= target).sort((a, b) => b.level - a.level);
    const above = unseen.filter((i) => i.level > target).sort((a, b) => a.level - b.level);
    return [...atOrBelow, ...above].map((i) => i.id);
  });
  while (plan.length < size && queues.some((q) => q.length > 0)) {
    for (const q of queues) {
      if (plan.length >= size) break;
      const id = q.shift();
      if (id && !plan.includes(id)) plan.push(id);
    }
  }
  return plan;
}
