import { describe, expect, it } from 'vitest';
import { coachReport, gameHabits, type CoachInput } from './coach';
import type { AttemptRecord } from './strength';

const att = (motif: string, correct: boolean, n: number): AttemptRecord => ({
  id: `a${n}`, itemId: 'x', motif, correct, elapsedMs: 1000, date: '2026-12-22',
  at: `2026-12-22T10:00:${String(n).padStart(2, '0')}`, updatedAt: '', deleted: false,
});

const empty: CoachInput = { attempts: [], labRuns: [], gameReviews: [], botGames: [] };

describe('built-in coach', () => {
  it('asks for more answers when there is no data', () => {
    const r = coachReport(empty);
    expect(r.practiseNext).toBeNull();
    expect(r.headline).toContain('few more answers');
  });

  it('names the weakest skill with enough attempts', () => {
    const attempts = [
      ...[1, 2, 3, 4, 5, 6].map((n) => att('fork', true, n)),
      ...[7, 8, 9, 10, 11].map((n) => att('pin', false, n)),
    ];
    const r = coachReport({ ...empty, attempts });
    expect(r.practiseNext).toBe('Pin');
    expect(r.lines.join(' ')).toContain('Pin is your weakest skill');
  });

  it('notices hanging pieces in game-review notes', () => {
    const r = coachReport({
      ...empty,
      gameReviews: [
        { routineNotes: ['The bishop was undefended', 'nothing'], betterMove: 'Nf3', deleted: false },
        { routineNotes: ['My rook hangs on the file', ''], betterMove: null, deleted: false },
      ],
    });
    expect(r.lines.join(' ')).toContain('piece left hanging');
  });

  it('suggests slowing down after a run of bot losses', () => {
    const r = coachReport({
      ...empty,
      botGames: [
        { result: '0-1', deleted: false }, { result: '0-1', deleted: false },
        { result: '0-1', deleted: false }, { result: '1-0', deleted: false },
      ],
    });
    expect(r.lines.join(' ')).toContain('three of your last five bot games');
  });

  it('finds a piece left undefended in a game, from the moves themselves', () => {
    // White's g3 leaves the knight on f3 undefended, and the rook on f8 takes it next.
    const pgn = '[SetUp "1"]\n[FEN "5r1k/8/8/8/8/5N2/6P1/4K3 w - - 0 1"]\n\n1. g3 Rxf3 0-1';
    const h = gameHabits([{ pgn, color: 'w' }]);
    expect(h.games).toBe(1);
    expect(h.gamesLeftHanging).toBe(1);
    expect(h.leftHanging).toBe(1);
    // Black's own moves are not counted for White.
    expect(gameHabits([{ pgn, color: 'b' }]).leftHanging).toBe(0);
  });

  it('turns repeated loose pieces into a habit line', () => {
    const pgn = '[SetUp "1"]\n[FEN "5r1k/8/8/8/8/5N2/6P1/4K3 w - - 0 1"]\n\n1. g3 Rxf3 0-1';
    const bots = [{ result: '0-1', deleted: false, pgn }, { result: '0-1', deleted: false, pgn }];
    const r = coachReport({ ...empty, botGames: bots });
    expect(r.lines.join(' ')).toContain('In 2 of your last 2 games you left a piece not protected');
  });
});
