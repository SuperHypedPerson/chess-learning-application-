import type { AttemptRecord } from './strength';
import { motifStrength, STRENGTH_WINDOW } from './strength';
import { MOTIFS, MOTIF_IDS } from './motifs';

/**
 * The built-in coach. It reads only what is stored on this device and writes plain sentences.
 * No network, no paid service: every line comes from a fixed rule below.
 */
export interface CoachInput {
  attempts: AttemptRecord[];
  labRuns: { offBook: unknown; deleted: boolean }[];
  gameReviews: { routineNotes: string[]; betterMove: string | null; deleted: boolean }[];
  botGames: { result: string; deleted: boolean }[];
}

export interface CoachReport {
  headline: string;
  lines: string[];
  practiseNext: string | null; // a motif name to practise next, or null
}

const MIN_ATTEMPTS_FOR_ADVICE = 5;
const HANG_WORDS = /\b(hang|hangs|hanging|undefended|unprotected|free piece|left .* alone)\b/i;

export function coachReport(input: CoachInput): CoachReport {
  const lines: string[] = [];
  const live = input.attempts.filter((a) => !a.deleted);
  const reviews = input.gameReviews.filter((g) => !g.deleted);
  const bots = input.botGames.filter((g) => !g.deleted && g.result !== '*');
  const labs = input.labRuns.filter((l) => !l.deleted);

  // 1. Skills: the weakest motif with enough attempts is the one to practise next.
  const scored = MOTIF_IDS.map((id) => ({ id, st: motifStrength(live, id) }))
    .filter((x) => x.st !== null && x.st.total >= MIN_ATTEMPTS_FOR_ADVICE)
    .map((x) => ({ id: x.id, share: x.st!.share, correct: x.st!.correct, total: x.st!.total }))
    .sort((a, b) => a.share - b.share);
  let practiseNext: string | null = null;
  if (scored.length > 0) {
    const weakest = scored[0];
    const strongest = scored[scored.length - 1];
    practiseNext = MOTIFS[weakest.id].name;
    lines.push(
      `${MOTIFS[weakest.id].name} is your weakest skill: ${weakest.correct} of your last ${Math.min(weakest.total, STRENGTH_WINDOW)} right.`,
    );
    if (strongest.id !== weakest.id && strongest.share >= 0.75) {
      lines.push(`${MOTIFS[strongest.id].name} is going well: keep it in the mix, but spend more time on ${MOTIFS[weakest.id].name}.`);
    }
  } else {
    lines.push(`Do a few more drills. After about ${MIN_ATTEMPTS_FOR_ADVICE} answers in one skill, the coach can point to what needs work.`);
  }

  // 2. Habits from game reviews: the routine question about hanging pieces.
  const hangNotes = reviews.reduce((n, g) => n + g.routineNotes.filter((t) => HANG_WORDS.test(t)).length, 0);
  if (hangNotes >= 2) {
    lines.push(
      `In ${hangNotes} of your game-review notes you mention a piece left hanging. Before each move, ask: does my move hang anything?`,
    );
  }
  const missedBetter = reviews.filter((g) => g.betterMove === null).length;
  if (reviews.length >= 2 && missedBetter >= reviews.length / 2) {
    lines.push('In half of your game reviews you have not found a better move yet. Slow down on the mistake move and name the threat first.');
  }
  if (reviews.length === 0) {
    lines.push('Paste one of your chess.com games into Review. Finding one mistake a game is the fastest habit to build.');
  }

  // 3. Bot games: a run of losses means slow down.
  const lastBots = bots.slice(-5);
  const losses = lastBots.filter((g) => g.result === '0-1').length;
  if (lastBots.length >= 3 && losses >= 3) {
    lines.push('You lost three of your last five bot games. Play one move at a time, and check threats before you move.');
  }

  // 4. The middlegame lab: the part Teo asked for most.
  if (labs.length === 0) {
    lines.push('Open the middlegame lab on the line you play most. It shows what to do once the book ends.');
  } else {
    const offBook = labs.filter((l) => l.offBook !== null).length;
    if (offBook === 0) {
      lines.push('Your lab runs have not reached the off-book drill yet. That is where planning is tested, so try it next time.');
    }
  }

  const headline = practiseNext
    ? `Next, practise ${practiseNext}.`
    : 'Keep going: the coach needs a few more answers to choose what to practise.';
  return { headline, lines, practiseNext };
}
