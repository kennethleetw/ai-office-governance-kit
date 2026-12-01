import { describe, expect, it } from 'vitest';
import { canAutoSpend, recordAutoSpend } from '../src/budgetGate';
describe('會花錢的自動動作', () => {
  it('每個對象 30 天 1 次、每月 8 次、預算八成暫停', () => {
    const now = Date.parse('2026-12-10T00:00:00Z');
    let st = { month: '', used: 0, lastByKey: {} as Record<string, number> };
    expect(canAutoSpend('A', st, now, 0.1).ok).toBe(true);
    st = recordAutoSpend('A', st, now);
    expect(canAutoSpend('A', st, now + 86400_000, 0.1).ok).toBe(false);
    expect(canAutoSpend('B', st, now, 0.85).why).toContain('八成');
    expect(canAutoSpend('B', { ...st, used: 8 }, now, 0.1).ok).toBe(false);
    expect(canAutoSpend('B', { ...st, month: '2026-11', used: 8 }, now, 0.1).ok).toBe(true);
  });
});
