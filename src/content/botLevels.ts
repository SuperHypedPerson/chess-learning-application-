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
];
