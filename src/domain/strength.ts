export interface AttemptRecord {
  id: string;
  itemId: string;
  motif: string;
  correct: boolean;
  elapsedMs: number;
  date: string; // YYYY-MM-DD, local
  at: string; // ISO time
  updatedAt: string;
  deleted: boolean;
}

export const STRENGTH_WINDOW = 20;

/** Share of correct answers over the last `STRENGTH_WINDOW` attempts for one motif. Null if none yet. */
export function motifStrength(attempts: AttemptRecord[], motif: string): { correct: number; total: number; share: number } | null {
  const recent = attempts
    .filter((a) => !a.deleted && a.motif === motif)
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, STRENGTH_WINDOW);
  if (recent.length === 0) return null;
  const correct = recent.filter((a) => a.correct).length;
  return { correct, total: recent.length, share: correct / recent.length };
}
