import type { Snapshot, TableRecord } from '../storage/store';

export type TableName = keyof TableRecord;

/** Remote side of sync. Firebase implements it; tests use an in-memory one. */
export interface SyncAdapter {
  /** Whether a signed-in account is available for sync right now. */
  isSignedIn(): boolean;
  /** Load every record of every table from the remote store. */
  pullAll(): Promise<Pick<Snapshot, 'schedules' | 'attempts' | 'labRuns' | 'gameReviews' | 'botGames'> & { settings: TableRecord['settings'][] }>;
  /** Write records to the remote store, matched by id. */
  pushTable<T extends TableName>(table: T, records: TableRecord[T][]): Promise<void>;
}
