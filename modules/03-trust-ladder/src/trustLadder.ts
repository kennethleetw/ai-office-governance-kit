// 信任階梯：AI 助理先「猜」主理人會怎麼決定，等主理人自己決定後才揭曉、由系統對答案；成績夠了才「夠格」拿更多權限。
// 升不升由人決定（這裡只算夠不夠格）；退步就建議降級。有些權限永遠不給。

export type Decision = string;

/** AI 在主理人決定之前留下的猜測 */
export interface Guess { contextId: string; contextVersion: string; decision: Decision; why: string | null; createdAt: string }
/** 主理人實際的決定 */
export interface Outcome { contextId: string; contextVersion: string; decision: Decision | null; decidedAt: string | null }

export const PROMOTE_MIN = 20;
export const PROMOTE_PCT = 70;
export const DEMOTE_PCT = 50;

/** 對答案：同一個情境、同一版內容、在猜之後才決定的，才算數 */
export function scoreGuess(g: Guess, outcomes: ReadonlyArray<Outcome>): { hit: boolean } | null {
  const o = outcomes.find((x) => x.contextId === g.contextId);
  if (!o || !o.decision || !o.decidedAt || o.contextVersion !== g.contextVersion) return null; // 沒決定、或內容換了（例如重新分析、結論變了）
  if (!(o.decidedAt > g.createdAt)) return null; // 先決定才猜的不算
  return { hit: o.decision === g.decision };
}

export function guessStats(guesses: ReadonlyArray<Guess>, outcomes: ReadonlyArray<Outcome>): { scored: number; hit: number; pct: number | null } {
  const s = guesses.map((g) => scoreGuess(g, outcomes)).filter((x): x is { hit: boolean } => x !== null);
  const hit = s.filter((x) => x.hit).length;
  return { scored: s.length, hit, pct: s.length ? Math.round((hit / s.length) * 100) : null };
}

/** 主理人決定前，畫面只能知道「猜好了」，不能知道猜什麼（避免影響判斷） */
export function guessView(g: Guess | undefined, o: Outcome | undefined): { ready: boolean; revealed: boolean; decision?: Decision; why?: string | null; hit?: boolean } {
  if (!g) return { ready: false, revealed: false };
  if (!o || !o.decision || o.contextVersion !== g.contextVersion) return { ready: true, revealed: false };
  const s = scoreGuess(g, [o]);
  return { ready: true, revealed: true, decision: g.decision, why: g.why, ...(s ? { hit: s.hit } : {}) };
}

/** 已經決定了，就不能改猜測（重新產生時用） */
export function upsertGuess(list: ReadonlyArray<Guess>, g: Guess, decidedAlready: boolean): Guess[] {
  const i = list.findIndex((x) => x.contextId === g.contextId && x.contextVersion === g.contextVersion);
  if (i >= 0 && decidedAlready) return [...list];
  const out = list.filter((_, k) => k !== i);
  out.push(g);
  return out;
}

export interface LadderStats { scored: number; pct: number | null }
/** 第幾級夠不夠格升、要不要建議降；每一項成績都要滿 PROMOTE_MIN 次且 ≥ PROMOTE_PCT% */
export function ladderAdvice(level: number, stats: ReadonlyArray<LadderStats>): { level: number; readyForNext: boolean; suggestDemote: boolean; line: string } {
  const ready = stats.length > 0 && stats.every((s) => s.scored >= PROMOTE_MIN && (s.pct ?? 0) >= PROMOTE_PCT);
  const demote = level > 1 && stats.some((s) => s.scored >= PROMOTE_MIN && (s.pct ?? 100) < DEMOTE_PCT);
  const progress = stats.map((s) => `${s.scored}／${PROMOTE_MIN} 次${s.pct === null ? '' : `（${s.pct}%）`}`).join('、');
  const line = demote ? `第 ${level} 級：成績掉到 ${DEMOTE_PCT}% 以下，建議降一級` : ready ? `第 ${level} 級成績夠了，可以請主理人決定要不要升第 ${level + 1} 級` : `第 ${level} 級：${progress}；都滿 ${PROMOTE_MIN} 次且 ≥ ${PROMOTE_PCT}% 才夠格升級`;
  return { level, readyForNext: ready && !demote, suggestDemote: demote, line };
}

/** 永遠不給的權限（不管第幾級） */
export const NEVER_GRANT = ['交易或移動資金', '替主理人對個別標的表態', '對外發文或寄出', '刪除資料', '自己決定花錢'] as const;
