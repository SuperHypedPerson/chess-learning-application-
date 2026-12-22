import type { ProgressStore, TableRecord, Snapshot } from '../storage/store';
import type { SyncAdapter, TableName } from './adapter';
import { mergeTable } from './merge';

export interface SyncReport {
  pulled: number;
  pushed: number;
}

const TABLES: TableName[] = ['schedules', 'attempts', 'settings', 'labRuns', 'gameReviews', 'botGames'];

/**
 * One sync pass: merge both sides per record, write remote winners locally, send local winners remotely.
 * Safe to run repeatedly. Records only move when they changed.
 */
export async function syncOnce(store: ProgressStore, adapter: SyncAdapter): Promise<SyncReport> {
  if (!adapter.isSignedIn()) throw new Error('Sign in to sync.');
  const local: Snapshot = await store.load();
  const remote = await adapter.pullAll();

  let pulled = 0;
  let pushed = 0;
  for (const table of TABLES) {
    const localRows = table === 'settings' ? (local.settings ? [local.settings] : []) : (local[table] as TableRecord[typeof table][]);
    const remoteRows = (table === 'settings' ? remote.settings : remote[table]) as TableRecord[typeof table][];
    const { toLocal, toRemote } = mergeTable(localRows as never[], remoteRows as never[]);
    for (const rec of toLocal) {
      await store.put(table, rec as never);
      pulled++;
    }
    if (toRemote.length > 0) {
      await adapter.pushTable(table, toRemote as never[]);
      pushed += toRemote.length;
    }
  }
  return { pulled, pushed };
}
