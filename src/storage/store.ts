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

export interface LabRunRecord {
  id: string;
  openingId: string;
  deviatedAtPly: number | null;
  exitAnswers: boolean[]; // answers to the exit check, in order
  planId: string | null;
  planPiece: string;
  planSquare: string;
  planTarget: string;
  featureNote: string;
  offBook: { ply: number; played: string; engine: string; engineCp: number | null } | null;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
}

export interface GameReviewRecord {
  id: string;
  title: string;
  pgn: string; // stored on this device only, never uploaded
  moveIndex: number; // the move the player named as the mistake (0-based half-move)
  myColor?: 'w' | 'b'; // the colour the player had; older reviews have none
  betterMove: string | null; // SAN the player found
  routineNotes: string[]; // answers to the four routine questions
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
}

export interface BotGameRecord {
  id: string;
  levelId: string;
  pgn: string; // stored on this device; synced with the rest of progress
  result: '1-0' | '0-1' | '1/2-1/2' | '*';
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
}

export interface Snapshot {
  schedules: ScheduleRecord[];
  attempts: AttemptRecord[];
  settings: SettingsRecord | null;
  labRuns: LabRunRecord[];
  gameReviews: GameReviewRecord[];
  botGames: BotGameRecord[];
}

export type TableRecord = {
  schedules: ScheduleRecord;
  attempts: AttemptRecord;
  settings: SettingsRecord;
  labRuns: LabRunRecord;
  gameReviews: GameReviewRecord;
  botGames: BotGameRecord;
};

export interface ProgressStore {
  load(): Promise<Snapshot>;
  /** Insert or replace one record, matched by `id`. */
  put<T extends keyof TableRecord>(table: T, record: TableRecord[T]): Promise<void>;
  /** Remove everything on this device. */
  clearAll(): Promise<void>;
}
