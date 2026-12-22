import { describe, expect, it } from 'vitest';
import { coachReport, type CoachInput } from './coach';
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
});
