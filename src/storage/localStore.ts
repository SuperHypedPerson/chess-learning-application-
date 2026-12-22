import type { ProgressStore, Snapshot, TableRecord } from './store';

const KEY = 'chess-drills:v1';

type Shape = Omit<Snapshot, 'settings'> & { settings: Snapshot['settings'] };

const EMPTY: Shape = { schedules: [], attempts: [], settings: null, labRuns: [], gameReviews: [], botGames: [] };

/** Device-only store in localStorage. Phase 1 and 2 use this. IndexedDB can replace it without touching callers. */
export class LocalProgressStore implements ProgressStore {
  private read(): Shape {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...EMPTY };
      const parsed = JSON.parse(raw) as Partial<Shape>;
      return {
        schedules: parsed.schedules ?? [],
        attempts: parsed.attempts ?? [],
        settings: parsed.settings ?? null,
        labRuns: parsed.labRuns ?? [],
        gameReviews: parsed.gameReviews ?? [],
        botGames: parsed.botGames ?? [],
      };
    } catch {
      return { ...EMPTY };
    }
  }

  private write(shape: Shape): void {
    localStorage.setItem(KEY, JSON.stringify(shape));
  }

  async load(): Promise<Snapshot> {
    return this.read();
  }

  async put<T extends keyof TableRecord>(table: T, record: TableRecord[T]): Promise<void> {
    const shape = this.read();
    if (table === 'settings') {
      shape.settings = record as TableRecord['settings'];
    } else {
      const rows = shape[table] as Array<{ id: string }>;
      const id = (record as { id: string }).id;
      (shape[table] as Array<unknown>) = [...rows.filter((x) => x.id !== id), record];
    }
    this.write(shape);
  }

  async clearAll(): Promise<void> {
    localStorage.removeItem(KEY);
  }
}
