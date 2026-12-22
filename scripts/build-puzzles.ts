// Dev-only: build the shipped puzzle set from the Lichess puzzle database (CC0).
// Input: candidates.tsv (filtered by theme, popularity and rating deviation, see the README in this folder).
// Output: src/content/puzzles.json, a small, verified subset: a bounded number per motif and level.
import { createReadStream, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Chess } from 'chess.js';
import { isWinningMove } from '../src/domain/mate';

const PER_BUCKET = Number(process.env.PER_BUCKET ?? 30);
const input = process.argv[2] ?? '/tmp/puzzles/candidates.tsv';
const output = process.argv[3] ?? 'src/content/puzzles.json';

type Motif = 'fork' | 'pin' | 'hangingPiece' | 'backRank' | 'smotheredMate' | 'mateTwo';
interface Out { id: string; motif: Motif; level: number; kind: 'tactic' | 'mate'; fen: string; solution?: string; mateIn?: number; line: string[]; rating: number }

function levelFor(rating: number): number {
  if (rating < 1100) return 1;
  if (rating < 1400) return 2;
  if (rating < 1700) return 3;
  return 4;
}

// Bucket limit so one bucket cannot crowd out the rest.
const counts = new Map<string, number>();
const out: Out[] = [];

function uciToSan(fen: string, uci: string): string | null {
  try {
    const p = new Chess(fen);
    return p.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci[4] : undefined }).san;
  } catch {
    return null;
  }
}

// Extra mode (4th argument "extra"): only endgame and conversion puzzles, written to their own file.
const EXTRA = process.argv[4] === 'extra';
const TACTIC_THEMES = ['fork', 'pin', 'hangingPiece', 'sacrifice', 'discoveredAttack', 'mate', 'mateIn1', 'mateIn2', 'smotheredMate', 'backRankMate'];

async function main() {
  const rl = createInterface({ input: createReadStream(input), crlfDelay: Infinity });
  let seen = 0;
  for await (const line of rl) {
    seen++;
    const [pid, fen, movesStr, ratingStr, popStr, themesStr] = line.split('\t');
    const rating = Number(ratingStr);
    const themes = new Set(themesStr.split(' '));
    const moves = movesStr.split(' ');
    // Lichess: moves[0] is the opponent's move from the FEN. The player's solution starts at moves[1].
    const after = new Chess(fen);
    try {
      after.move({ from: moves[0].slice(0, 2), to: moves[0].slice(2, 4), promotion: moves[0].length > 4 ? moves[0][4] : undefined });
    } catch {
      continue;
    }
    const playerFen = after.fen();

    let motif: Motif | null = null;
    let kind: 'tactic' | 'mate' = 'tactic';
    let mateIn: number | undefined;
    // Back-rank and smothered mates in two fill their own motifs when those buckets are short.
    const bucketKey = (m: string) => `${m}-${levelFor(rating)}`;
    if (themes.has('mateIn2') && themes.has('backRankMate') && (counts.get(bucketKey('backRank')) ?? 0) < PER_BUCKET) {
      motif = 'backRank'; kind = 'mate'; mateIn = 2;
    } else if (themes.has('mateIn2') && themes.has('smotheredMate') && (counts.get(bucketKey('smotheredMate')) ?? 0) < PER_BUCKET) {
      motif = 'smotheredMate'; kind = 'mate'; mateIn = 2;
    } else if (themes.has('mateIn2')) {
      motif = 'mateTwo'; kind = 'mate'; mateIn = 2;
    } else if (themes.has('mateIn1') && themes.has('smotheredMate')) {
      motif = 'smotheredMate'; kind = 'mate'; mateIn = 1;
    } else if (themes.has('mateIn1') && themes.has('backRankMate')) {
      motif = 'backRank'; kind = 'mate'; mateIn = 1;
    } else if (EXTRA) {
      // Endgame and conversion sets, from the Lichess endgame and advantage themes (see extract step).
      if (themes.has('endgame')) motif = 'endgame';
      else if ((themes.has('advantage') || themes.has('crushing')) && !TACTIC_THEMES.some((t) => themes.has(t))) motif = 'conversion';
    } else if (themes.has('fork')) motif = 'fork';
    else if (themes.has('pin')) motif = 'pin';
    else if (themes.has('hangingPiece')) motif = 'hangingPiece';
    if (!motif) continue;

    const level = levelFor(rating);
    const key = `${motif}-${level}`;
    if ((counts.get(key) ?? 0) >= PER_BUCKET) continue;

    // Build the line in SAN from the player's position.
    const lineSan: string[] = [];
    const p = new Chess(playerFen);
    let ok = true;
    for (const u of moves.slice(1)) {
      const san = uciToSan(p.fen(), u);
      if (!san) { ok = false; break; }
      lineSan.push(san);
      p.move(san);
    }
    if (!ok || lineSan.length === 0) continue;

    if (kind === 'mate') {
      // Verify with the solver: the first player move must force mate in mateIn.
      if (!isWinningMove(playerFen, lineSan[0], mateIn!)) continue;
      out.push({ id: `p-${pid}`, motif, level, kind, fen: playerFen, mateIn, line: lineSan, rating });
    } else {
      out.push({ id: `p-${pid}`, motif, level, kind, fen: playerFen, solution: lineSan[0], line: lineSan, rating });
    }
    counts.set(key, (counts.get(key) ?? 0) + 1);
    void popStr;
  }
  writeFileSync(output, JSON.stringify(out));
  console.log(`read ${seen}, kept ${out.length}`);
  const byKey: Record<string, number> = {};
  for (const o of out) byKey[`${o.motif}-${o.level}`] = (byKey[`${o.motif}-${o.level}`] ?? 0) + 1;
  console.log(byKey);
}
main();
