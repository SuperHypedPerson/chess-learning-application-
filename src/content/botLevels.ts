/**
 * Bot strength levels. Skill Level and search depth together set the strength.
 * The target band (around 230 Elo on Chess.com) is NOT yet checked: the spec's Phase 5 gate needs 20 test games.
 */
export interface BotLevel {
  id: string;
  label: string;
  skill: number; // Stockfish Skill Level, 0 to 20
  depth: number; // search depth in plies
}

export const BOT_LEVELS: BotLevel[] = [
  { id: 'beginner', label: 'Beginner', skill: 0, depth: 1 },
  { id: 'casual', label: 'Casual', skill: 3, depth: 2 },
  { id: 'club', label: 'Club', skill: 8, depth: 4 },
  { id: 'strong-club', label: 'Strong club', skill: 13, depth: 8 },
  { id: 'advanced', label: 'Advanced', skill: 17, depth: 11 },
  { id: 'expert', label: 'Expert', skill: 20, depth: 14 },
];

/** Bot level index to start from: one step up after each win, one step down after each loss, held after a draw. */
export function nextBotIndex(results: Array<'win' | 'loss' | 'draw'>, count: number): number {
  let i = 0;
  for (const r of results) {
    if (r === 'win') i = Math.min(count - 1, i + 1);
    else if (r === 'loss') i = Math.max(0, i - 1);
  }
  return i;
}
