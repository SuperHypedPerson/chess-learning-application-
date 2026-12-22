import type { ScheduleRecord } from '../domain/srs';
import type { AttemptRecord } from '../domain/strength';
import type { ProgressStore, Snapshot, SettingsRecord } from './store';

const KEY = 'chess-drills:v1';

interface Shape {
  schedules: ScheduleRecord[];
  attempts: AttemptRecord[];
  settings: SettingsRecord | null;
}

const EMPTY: Shape = { schedules: [], attempts: [], settings: null };

/** Device-only store in localStorage. Phase 1 uses this; IndexedDB can replace it without touching callers. */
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

  async put(table: 'schedules', record: ScheduleRecord): Promise<void>;
  async put(table: 'attempts', record: AttemptRecord): Promise<void>;
  async put(table: 'settings', record: SettingsRecord): Promise<void>;
  async put(table: 'schedules' | 'attempts' | 'settings', record: ScheduleRecord | AttemptRecord | SettingsRecord): Promise<void> {
    const shape = this.read();
    if (table === 'schedules') {
      const r = record as ScheduleRecord;
      shape.schedules = [...shape.schedules.filter((x) => x.id !== r.id), r];
    } else if (table === 'attempts') {
      const r = record as AttemptRecord;
      shape.attempts = [...shape.attempts.filter((x) => x.id !== r.id), r];
    } else {
      shape.settings = record as SettingsRecord;
    }
    this.write(shape);
  }

  async clearAll(): Promise<void> {
    localStorage.removeItem(KEY);
  }
}
