import { DRILLS } from './drills';
import { PUZZLE_DRILLS } from './puzzles';

/** Every drill: the hand-written set plus the verified puzzles. */
export const ALL_DRILLS = [...DRILLS, ...PUZZLE_DRILLS];
import { maxLevelOf } from '../domain/progression';
import { LESSONS, LESSON_IDS } from './lessons';
import type { MotifId } from '../domain/motifs';

/** One item the player trains. Lessons and drills share the review schedule. */
export interface ContentItem {
  id: string;
  level: number;
  kind: 'drill' | 'lesson';
  title: string;
  motif: MotifId | 'routine';
  fen: string;
  rating?: number; // Lichess rating for puzzles; lessons and hand-written drills use their level
}

const ITEMS: ContentItem[] = [
  ...LESSONS.map((l) => ({ id: l.id, level: l.level, kind: 'lesson' as const, title: l.title, motif: l.motif, fen: l.fen })),
  ...ALL_DRILLS.map((d) => ({ id: d.id, level: d.level, kind: 'drill' as const, title: d.title, motif: d.motif, fen: d.fen, rating: d.rating })),
];

/** Lessons come first in content order, so a new player meets the idea before the drill. */
export const CONTENT_IDS: string[] = ITEMS.map((i) => i.id);

/** Level and skill of every item, for the per-skill plan. */
export const PLAN_ITEMS: { id: string; level: number; motif: string; rating?: number }[] = ITEMS.map((i) => ({
  id: i.id,
  level: i.level,
  motif: i.motif,
  rating: i.rating,
}));
export const LESSON_ITEM_IDS = LESSON_IDS;

const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

/** Level of every item, for progression. */
export const LEVELS: Map<string, number> = new Map(ITEMS.map((i) => [i.id, i.level]));
export const MAX_LEVEL: number = maxLevelOf(LEVELS);

export function getItem(id: string): ContentItem | undefined {
  return BY_ID.get(id);
}
