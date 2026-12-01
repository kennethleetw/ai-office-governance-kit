// 會花錢的自動動作（例如自動重新請 AI 團隊分析）：每個對象 N 天最多 1 次、每月全部最多 M 次、預算到八成就暫停。
// 沒過門檻就退回「只通知」，不靜悄悄地花錢。
export interface GateState { month: string; used: number; lastByKey: Record<string, number> }
export interface GateRule { perKeyDays: number; perMonth: number; budgetPauseRatio: number }
export const DEFAULT_RULE: GateRule = { perKeyDays: 30, perMonth: 8, budgetPauseRatio: 0.8 };

export function canAutoSpend(key: string, st: GateState, nowMs: number, budgetUsedRatio: number, rule: GateRule = DEFAULT_RULE): { ok: boolean; why?: string } {
  const month = new Date(nowMs).toISOString().slice(0, 7);
  const used = st.month === month ? st.used : 0;
  if (budgetUsedRatio >= rule.budgetPauseRatio) return { ok: false, why: '預算已用到八成，改成只通知' };
  if (used >= rule.perMonth) return { ok: false, why: `本月 ${rule.perMonth} 次已用完` };
  const last = st.lastByKey[key];
  if (last && nowMs - last < rule.perKeyDays * 86400_000) return { ok: false, why: `同一個對象 ${rule.perKeyDays} 天內做過了` };
  return { ok: true };
}

export function recordAutoSpend(key: string, st: GateState, nowMs: number): GateState {
  const month = new Date(nowMs).toISOString().slice(0, 7);
  return { month, used: (st.month === month ? st.used : 0) + 1, lastByKey: { ...st.lastByKey, [key]: nowMs } };
}
