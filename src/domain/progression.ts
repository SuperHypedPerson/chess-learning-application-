import type { AttemptRecord } from './strength';

/**
 * Progression. The player's level rises when they answer well at the current level.
 * - Level 1 is roughly 230 to 400 Elo, level 2 about 400 to 600, level 3 about 600 to 900. Higher levels need more content.
 * - To move from level L to L+1: at least `MIN_ATTEMPTS` attempts at level L, and at least `UNLOCK_SHARE` of the
 *   last `WINDOW` of them correct.
 * The levels are a starting ladder; tune them from Teo's results after 30 days.
 */
export const WINDOW = 10;
export const MIN_ATTEMPTS = 10;
export const UNLOCK_SHARE = 0.8;

export interface LevelStats {
  level: number;
  attempts: number;
  correct: number;
  share: number | null; // over the last WINDOW attempts
  unlocked: boolean; // true once the level above is open
}

export function levelOf(itemId: string, levels: Map<string, number>): number | undefined {
  return levels.get(itemId);
}

/** Stats for one level from the attempts on items of that level, newest first. */
export function levelStats(attempts: AttemptRecord[], levels: Map<string, number>, level: number): LevelStats {
  const mine = attempts
    .filter((a) => !a.deleted && levelOf(a.itemId, levels) === level)
    .sort((a, b) => (a.at < b.at ? 1 : -1));
  const recent = mine.slice(0, WINDOW);
  const correct = recent.filter((a) => a.correct).length;
  return {
    level,
    attempts: mine.length,
    correct,
    share: recent.length === 0 ? null : correct / recent.length,
    unlocked: false,
  };
}

/** Highest level the player has reached. Starts at 1. */
export function currentLevel(attempts: AttemptRecord[], levels: Map<string, number>, maxLevel: number): number {
  let level = 1;
  while (level < maxLevel) {
    const s = levelStats(attempts, levels, level);
    if (s.attempts >= MIN_ATTEMPTS && s.share !== null && s.share >= UNLOCK_SHARE) {
      level++;
    } else {
      break;
    }
  }
  return level;
}

export function maxLevelOf(levels: Map<string, number>): number {
  return Math.max(1, ...levels.values());
}

/** Content the player can see now: items at or below their level, easiest first. */
export function unlockedIds(ids: string[], levels: Map<string, number>, level: number): string[] {
  return ids
    .filter((id) => (levels.get(id) ?? 1) <= level)
    .sort((a, b) => (levels.get(a) ?? 1) - (levels.get(b) ?? 1));
}
