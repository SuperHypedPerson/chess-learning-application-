import type { TableRecord } from '../storage/store';
import type { SyncAdapter, TableName } from './adapter';

/** In-memory remote for tests. Stands in for Firestore. */
export class MemoryAdapter implements SyncAdapter {
  tables: { [K in TableName]: TableRecord[K][] } = { schedules: [], attempts: [], settings: [], labRuns: [], gameReviews: [], botGames: [] };
  constructor(private signedIn = true) {}
  isSignedIn() {
    return this.signedIn;
  }
  async pullAll() {
    return {
      schedules: [...this.tables.schedules],
      attempts: [...this.tables.attempts],
      labRuns: [...this.tables.labRuns],
      gameReviews: [...this.tables.gameReviews],
      botGames: [...this.tables.botGames],
      settings: [...this.tables.settings],
    };
  }
  async pushTable<T extends TableName>(table: T, records: TableRecord[T][]) {
    const rows = this.tables[table] as Array<{ id: string }>;
    const ids = new Set(records.map((r) => (r as { id: string }).id));
    (this.tables[table] as unknown as unknown[]) = [...rows.filter((r) => !ids.has(r.id)), ...records];
  }
}
