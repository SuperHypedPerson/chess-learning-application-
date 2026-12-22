import type { AttemptRecord } from './strength';
import { dueItems, type ScheduleRecord } from './srs';
import { SESSION_SIZE } from './session';

/** An item the plan can pick: its level, the skill (motif) it trains, and its rating when it has one. */
export interface PlanItem {
  id: string;
  level: number;
  motif: string;
  rating?: number;
}

/** Where a skill starts, and how far one answer moves it (an Elo-style update). */
export const START_RATING = 1200;
export const K_FACTOR = 32;
const MIN_RATING = 400;
const MAX_RATING = 3000;

/** Rating for items that have none of their own (lessons and hand-written drills), by level. */
export const LEVEL_RATING: Record<number, number> = { 1: 900, 2: 1250, 3: 1550, 4: 1850 };

export function itemRating(item: PlanItem): number {
  return item.rating ?? LEVEL_RATING[item.level] ?? START_RATING;
}

/**
 * A skill's rating, updated after every answer in the order they were given. Each answer is weighed
 * against the item's rating: a right answer on a harder item lifts the skill more, a miss lowers it.
 * Stored progress is read as it is; nothing new is written.
 */
export function skillRating(attempts: AttemptRecord[], items: PlanItem[], motif: string): number {
  const byId = new Map(items.map((i) => [i.id, i]));
  const seq = attempts
    .filter((a) => !a.deleted && a.motif === motif)
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  let r = START_RATING;
  for (const a of seq) {
    const item = byId.get(a.itemId);
    if (!item) continue;
    const expected = 1 / (1 + 10 ** ((itemRating(item) - r) / 400));
    r += K_FACTOR * ((a.correct ? 1 : 0) - expected);
    r = Math.min(MAX_RATING, Math.max(MIN_RATING, r));
  }
  return r;
}

/** Share correct over the skill's last 20 attempts. Skills with no attempts sit at one half. */
function skillShare(attempts: AttemptRecord[], motif: string): number {
  const recent = attempts
    .filter((a) => !a.deleted && a.motif === motif)
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 20);
  if (recent.length === 0) return 0.5;
  return recent.filter((a) => a.correct).length / recent.length;
}

/**
 * Today's plan, adapted per skill: due reviews first, then new items.
 * Skills the player is weakest at come first. Each skill offers the unseen items nearest its rating.
 * When a skill is going well (75% or more right), the harder items just above its rating go to the top.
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
  const motifs = [...new Set(items.map((i) => i.motif))].sort(
    (a, b) => skillShare(attempts, a) - skillShare(attempts, b),
  );
  const queues = motifs.map((motif) => {
    const r = skillRating(attempts, items, motif);
    const doingWell = skillShare(attempts, motif) >= 0.75;
    const unseen = items.filter((i) => i.motif === motif && !known.has(i.id) && !plan.includes(i.id));
    const above = unseen.filter((i) => itemRating(i) > r).sort((a, b) => itemRating(a) - itemRating(b));
    const byDistance = [...unseen].sort((a, b) => Math.abs(itemRating(a) - r) - Math.abs(itemRating(b) - r));
    const ordered = doingWell ? [...above.slice(0, 2), ...byDistance] : byDistance;
    return [...new Set(ordered)].map((i) => i.id);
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
