import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ProgressStore, SettingsRecord, Snapshot } from '../storage/store';
import { LocalProgressStore } from '../storage/localStore';
import { applyGrade, type ScheduleRecord } from '../domain/srs';
import type { AttemptRecord } from '../domain/strength';
import { newId } from '../domain/ids';
import { ymd } from '../domain/dates';

interface ProgressState extends Snapshot {
  loaded: boolean;
  settings: SettingsRecord;
  recordAttempt: (args: { itemId: string; motif: string; correct: boolean; elapsedMs: number }) => Promise<void>;
  setTheme: (theme: SettingsRecord['theme']) => Promise<void>;
  clearAll: () => Promise<void>;
  store: ProgressStore;
}

const Ctx = createContext<ProgressState | null>(null);

export function ProgressProvider({ children, store = new LocalProgressStore() }: { children: ReactNode; store?: ProgressStore }) {
  const [snap, setSnap] = useState<Snapshot>({ schedules: [], attempts: [], settings: null });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    store.load().then((s) => {
      if (!alive) return;
      setSnap(s);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [store]);

  const settings: SettingsRecord = useMemo(
    () =>
      snap.settings ?? {
        id: 'settings-default',
        theme: 'system',
        updatedAt: new Date(0).toISOString(),
        deleted: false,
      },
    [snap.settings],
  );

  const recordAttempt = useCallback<ProgressState['recordAttempt']>(
    async ({ itemId, motif, correct, elapsedMs }) => {
      const now = new Date();
      const nowIso = now.toISOString();
      const today = ymd(now);
      const current = snap.schedules.find((s) => s.itemId === itemId && !s.deleted);
      const nextSchedule: ScheduleRecord = applyGrade(current, { id: current?.id ?? newId(), itemId, correct, today, nowIso });
      const attempt: AttemptRecord = {
        id: newId(),
        itemId,
        motif,
        correct,
        elapsedMs,
        date: today,
        at: nowIso,
        updatedAt: nowIso,
        deleted: false,
      };
      await store.put('schedules', nextSchedule);
      await store.put('attempts', attempt);
      setSnap((s) => ({
        ...s,
        schedules: [...s.schedules.filter((x) => x.id !== nextSchedule.id), nextSchedule],
        attempts: [...s.attempts, attempt],
      }));
    },
    [snap.schedules, store],
  );

  const setTheme = useCallback<ProgressState['setTheme']>(
    async (theme) => {
      const rec: SettingsRecord = { ...settings, theme, updatedAt: new Date().toISOString(), id: settings.id.startsWith('settings-default') ? newId() : settings.id };
      await store.put('settings', rec);
      setSnap((s) => ({ ...s, settings: rec }));
    },
    [settings, store],
  );

  const clearAll = useCallback<ProgressState['clearAll']>(async () => {
    await store.clearAll();
    setSnap({ schedules: [], attempts: [], settings: null });
  }, [store]);

  const value: ProgressState = {
    ...snap,
    loaded,
    settings,
    recordAttempt,
    setTheme,
    clearAll,
    store,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useProgress outside ProgressProvider');
  return v;
}
