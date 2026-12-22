/**
 * Merge rules for synced records. Every record has a UUID `id`, an ISO `updatedAt`, and a `deleted` flag.
 * - The newer `updatedAt` wins, whole record. Ties keep the local copy.
 * - A delete is a record with `deleted: true`. It wins like any other edit, so deletes sync too.
 */
export interface Syncable {
  id: string;
  updatedAt: string;
  deleted: boolean;
}

export function pickWinner<T extends Syncable>(local: T | undefined, remote: T | undefined): 'local' | 'remote' | 'none' {
  if (!local && !remote) return 'none';
  if (!local) return 'remote';
  if (!remote) return 'local';
  if (remote.updatedAt > local.updatedAt) return 'remote';
  return 'local';
}

export interface MergeResult<T extends Syncable> {
  /** Records to write into the local store (remote won, or only remote has them). */
  toLocal: T[];
  /** Records to send to the remote store (local won, or only local has them). */
  toRemote: T[];
}

export function mergeTable<T extends Syncable>(local: T[], remote: T[]): MergeResult<T> {
  const l = new Map(local.map((r) => [r.id, r]));
  const r = new Map(remote.map((x) => [x.id, x]));
  const ids = new Set([...l.keys(), ...r.keys()]);
  const toLocal: T[] = [];
  const toRemote: T[] = [];
  for (const id of ids) {
    const a = l.get(id);
    const b = r.get(id);
    // Same timestamp on both sides means the same record: nothing to move.
    if (a && b && a.updatedAt === b.updatedAt) continue;
    const w = pickWinner(a, b);
    if (w === 'remote' && b) toLocal.push(b);
    if (w === 'local' && a) toRemote.push(a);
  }
  return { toLocal, toRemote };
}
