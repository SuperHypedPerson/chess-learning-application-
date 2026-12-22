import { describe, expect, it } from 'vitest';
import { mergeTable, pickWinner } from './merge';
import { syncOnce } from './engine';
import { MemoryAdapter } from './memoryAdapter';
import type { ProgressStore, Snapshot, TableRecord } from '../storage/store';

interface Row { id: string; updatedAt: string; deleted: boolean; v: string }
const row = (id: string, updatedAt: string, v: string, deleted = false): Row => ({ id, updatedAt, deleted, v });

describe('merge rules', () => {
  it('newer record wins whole', () => {
    expect(pickWinner(row('a', '2026-01-02', 'x'), row('a', '2026-01-01', 'y'))).toBe('local');
    expect(pickWinner(row('a', '2026-01-01', 'x'), row('a', '2026-01-02', 'y'))).toBe('remote');
  });
  it('ties keep the local copy', () => {
    expect(pickWinner(row('a', 't', 'x'), row('a', 't', 'y'))).toBe('local');
  });
  it('a newer delete wins over an older edit', () => {
    const r = mergeTable([row('a', '2026-01-01', 'x')], [row('a', '2026-01-03', 'x', true)]);
    expect(r.toLocal.map((x) => x.deleted)).toEqual([true]);
  });
  it('records on one side only are copied to the other', () => {
    const r = mergeTable([row('local-only', 't', 'x')], [row('remote-only', 't', 'y')]);
    expect(r.toLocal.map((x) => x.id)).toEqual(['remote-only']);
    expect(r.toRemote.map((x) => x.id)).toEqual(['local-only']);
  });
});

function memoryStore(initial: Partial<Snapshot>): ProgressStore & { data: Snapshot } {
  const data: Snapshot = { schedules: [], attempts: [], settings: null, labRuns: [], gameReviews: [], botGames: [], ...initial };
  return {
    data,
    async load() {
      return JSON.parse(JSON.stringify(data));
    },
    async put<T extends keyof TableRecord>(table: T, rec: TableRecord[T]) {
      if (table === 'settings') {
        data.settings = rec as TableRecord['settings'];
        return;
      }
      const rows = data[table] as Array<{ id: string }>;
      (data[table] as unknown as unknown[]) = [...rows.filter((r) => r.id !== (rec as { id: string }).id), rec];
    },
    async clearAll() {
      data.schedules = [];
    },
  };
}

const sched = (id: string, updatedAt: string, due: string) => ({ id, itemId: 'fork-knight-01', reps: 1, gapDays: 1, ease: 2.5, due, updatedAt, deleted: false });

describe('sync pass', () => {
  it('two devices converge: a review done on the phone shows on the web', async () => {
    const phone = memoryStore({ schedules: [sched('s1', '2026-12-22T10:00:00Z', '2026-12-23')] });
    const web = memoryStore({});
    const cloud = new MemoryAdapter();
    await syncOnce(phone, cloud);
    await syncOnce(web, cloud);
    expect(web.data.schedules.map((s) => s.id)).toEqual(['s1']);
  });

  it('a second pass with no change moves nothing', async () => {
    const phone = memoryStore({ schedules: [sched('s1', '2026-12-22T10:00:00Z', '2026-12-23')] });
    const cloud = new MemoryAdapter();
    await syncOnce(phone, cloud);
    const again = await syncOnce(phone, cloud);
    expect(again.pushed).toBe(0);
    expect(again.pulled).toBe(0);
  });

  it('refuses to run when signed out', async () => {
    const phone = memoryStore({});
    await expect(syncOnce(phone, new MemoryAdapter(false))).rejects.toThrow('Sign in');
  });
});
