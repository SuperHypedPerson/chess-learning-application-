import { DRILLS } from './drills';
import { LESSONS, LESSON_IDS } from './lessons';
import type { MotifId } from '../domain/motifs';

/** One item the player trains. Lessons and drills share the review schedule. */
export interface ContentItem {
  id: string;
  kind: 'drill' | 'lesson';
  title: string;
  motif: MotifId | 'routine';
  fen: string;
}

const ITEMS: ContentItem[] = [
  ...LESSONS.map((l) => ({ id: l.id, kind: 'lesson' as const, title: l.title, motif: l.motif, fen: l.fen })),
  ...DRILLS.map((d) => ({ id: d.id, kind: 'drill' as const, title: d.title, motif: d.motif, fen: d.fen })),
];

/** Lessons come first in content order, so a new player meets the idea before the drill. */
export const CONTENT_IDS: string[] = ITEMS.map((i) => i.id);
export const LESSON_ITEM_IDS = LESSON_IDS;

const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

export function getItem(id: string): ContentItem | undefined {
  return BY_ID.get(id);
}
