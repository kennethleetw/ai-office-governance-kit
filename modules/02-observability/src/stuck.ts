// 「一直讀不到」：連續失敗 3 次以上，而且這一串超過一天（啟動後一次都沒成功的，6 小時就算）。有備援的來源不列。
import type { SourceState } from './sourceHealth';

export const STUCK_AFTER_MS = 24 * 3600_000;
export const STUCK_NEVER_OK_MS = 6 * 3600_000;
export const STUCK_MIN_FAILS = 3;

export interface StuckSource { id: string; label: string; fails: number; since: number; neverOk: boolean }

export function stuckSources(sources: ReadonlyArray<SourceState>, nowMs: number, hasBackup: ReadonlySet<string> = new Set()): StuckSource[] {
  return sources
    .filter((s) => !hasBackup.has(s.id) && s.consecutiveFailures >= STUCK_MIN_FAILS && s.streakStartAt !== null && nowMs - s.streakStartAt >= (s.lastOkAt === null ? STUCK_NEVER_OK_MS : STUCK_AFTER_MS))
    .map((s) => ({ id: s.id, label: s.label, fails: s.consecutiveFailures, since: s.streakStartAt as number, neverOk: s.lastOkAt === null }))
    .sort((a, b) => a.since - b.since);
}
