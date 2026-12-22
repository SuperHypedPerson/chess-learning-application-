import type { ScheduleRecord } from '../domain/srs';
import type { AttemptRecord } from '../domain/strength';

/**
 * Storage sits behind this interface so sync (Phase 4) can be added without changing the screens.
 * Every record has a UUID `id`, an `updatedAt` ISO time, and a `deleted` flag, so two devices can merge.
 */
export interface SettingsRecord {
  id: string;
  theme: 'system' | 'light' | 'dark';
  updatedAt: string;
  deleted: boolean;
}

export interface Snapshot {
  schedules: ScheduleRecord[];
  attempts: AttemptRecord[];
  settings: SettingsRecord | null;
}

export interface ProgressStore {
  load(): Promise<Snapshot>;
  /** Insert or replace one record, matched by `id`. */
  put(table: 'schedules', record: ScheduleRecord): Promise<void>;
  put(table: 'attempts', record: AttemptRecord): Promise<void>;
  put(table: 'settings', record: SettingsRecord): Promise<void>;
  /** Remove everything on this device. */
  clearAll(): Promise<void>;
}
