import { describe, expect, it } from 'vitest';
import { SourceHealth, failReasonOf, failReasonText, stuckSources, evaluateDeploy, buildDeployIssue, shouldRunDeployCheck, DEPLOY_CHECK_WAIT_MS } from '../src';

describe('資料來源健康', () => {
  it('記成功、失敗、原因；成功一次就清掉原因；原因只留代碼', () => {
    const h = new SourceHealth({ quotes: '報價' });
    h.record('quotes', false, 1, failReasonOf({ status: 504 }));
    expect(h.snapshot()[0]).toMatchObject({ label: '報價', consecutiveFailures: 1, streakStartAt: 1, lastFailReason: 'SERVER_504' });
    h.record('quotes', false, 2, 'https://x/<y>');
    expect(h.snapshot()[0].lastFailReason).toBe('httpsxy');
    h.record('quotes', true, 3);
    expect(h.snapshot()[0]).toMatchObject({ consecutiveFailures: 0, streakStartAt: null });
    expect('lastFailReason' in h.snapshot()[0]).toBe(false);
  });
  it('原因白話', () => {
    expect(failReasonOf({ status: 401 })).toBe('DENIED');
    expect(failReasonOf({ name: 'AbortError' })).toBe('TIMEOUT');
    expect(failReasonText('DATASET_A SERVER_504')).toBe('DATASET_A：對方伺服器錯誤（504）');
    expect(failReasonText('NOT_DATA')).toBe('回的不是資料（常是錯誤網頁）');
  });
});

describe('一直讀不到', () => {
  it('連續 3 次以上且超過一天才算；啟動後沒成功過的 6 小時就算；有備援的不列', () => {
    const H = 3600_000;
    const s = (id: string, fails: number, since: number, ok: number | null) => ({ id, label: id, lastOkAt: ok, lastFailAt: since, consecutiveFailures: fails, attempts: fails, streakStartAt: since });
    const now = 30 * H;
    const list = stuckSources([s('a', 3, 0, 1), s('b', 2, 0, 1), s('c', 3, 20 * H, null), s('d', 5, 0, null)], now, new Set(['d']));
    expect(list.map((x) => x.id)).toEqual(['a', 'c']);
  });
});

describe('上線檢查', () => {
  it('第一次看到新版只記時間；10 分鐘後做一次；做過不再做', () => {
    const a = shouldRunDeployCheck(null, '1.0.1', 0);
    expect(a.run).toBe(false);
    expect(shouldRunDeployCheck(a.next, '1.0.1', DEPLOY_CHECK_WAIT_MS - 1).run).toBe(false);
    const b = shouldRunDeployCheck(a.next, '1.0.1', DEPLOY_CHECK_WAIT_MS);
    expect(b.run).toBe(true);
    expect(shouldRunDeployCheck(b.next, '1.0.1', DEPLOY_CHECK_WAIT_MS * 3).run).toBe(false);
  });
  it('主動抓的失敗一次就列；其他要連續 3 次；問題單寫原因', () => {
    const s = (id: string, fails: number, reason?: string) => ({ id, label: id, lastOkAt: null, lastFailAt: 1, consecutiveFailures: fails, attempts: fails, streakStartAt: 1, ...(reason ? { lastFailReason: reason } : {}) });
    const r = evaluateDeploy([s('x', 1, 'SERVER_502'), s('y', 2), s('z', 3)], ['x']);
    expect(r.failing.map((f) => f.id)).toEqual(['x', 'z']);
    expect(buildDeployIssue('1.0.1', r.failing, r.checked, '2026-12-01').body).toContain('；原因：對方伺服器錯誤（502）');
  });
});

