import { describe, expect, it } from 'vitest';
import { scoreGuess, guessStats, guessView, upsertGuess, ladderAdvice, NEVER_GRANT, type Guess, type Outcome } from '../src/trustLadder';

const g = (o: Partial<Guess> = {}): Guess => ({ contextId: 'c1', contextVersion: 'v1', decision: 'WAIT', why: '上次也選等等看', createdAt: '2026-12-01T03:00:00Z', ...o });
const out = (o: Partial<Outcome> = {}): Outcome => ({ contextId: 'c1', contextVersion: 'v1', decision: 'WAIT', decidedAt: '2026-12-01T04:00:00Z', ...o });

describe('信任階梯', () => {
  it('對答案：猜之後才決定、同一版內容才算', () => {
    expect(scoreGuess(g(), [out()])).toEqual({ hit: true });
    expect(scoreGuess(g(), [out({ decision: 'YES' })])).toEqual({ hit: false });
    expect(scoreGuess(g(), [out({ decidedAt: '2026-12-01T02:00:00Z' })])).toBeNull();
    expect(scoreGuess(g(), [out({ contextVersion: 'v2' })])).toBeNull();
    expect(scoreGuess(g(), [out({ decision: null, decidedAt: null })])).toBeNull();
    expect(guessStats([g(), g({ contextId: 'c2' })], [out(), out({ contextId: 'c2', decision: 'NO' })])).toEqual({ scored: 2, hit: 1, pct: 50 });
  });
  it('決定前不揭曉；決定後揭曉＋對答案', () => {
    expect(guessView(g(), out({ decision: null, decidedAt: null }))).toEqual({ ready: true, revealed: false });
    expect(guessView(g(), out())).toEqual({ ready: true, revealed: true, decision: 'WAIT', why: '上次也選等等看', hit: true });
    expect(guessView(undefined, undefined)).toEqual({ ready: false, revealed: false });
  });
  it('決定之後不能改猜測', () => {
    const list = [g()];
    expect(upsertGuess(list, g({ decision: 'YES' }), true)[0].decision).toBe('WAIT');
    expect(upsertGuess(list, g({ decision: 'YES' }), false)[0].decision).toBe('YES');
  });
  it('升級門檻、降級建議、永遠不給的權限', () => {
    expect(ladderAdvice(1, [{ scored: 25, pct: 80 }, { scored: 21, pct: 71 }]).readyForNext).toBe(true);
    expect(ladderAdvice(1, [{ scored: 25, pct: 80 }, { scored: 19, pct: 90 }]).readyForNext).toBe(false);
    const d = ladderAdvice(2, [{ scored: 30, pct: 45 }]);
    expect(d.suggestDemote).toBe(true);
    expect(d.readyForNext).toBe(false);
    expect(ladderAdvice(1, [{ scored: 3, pct: 67 }]).line).toBe('第 1 級：3／20 次（67%）；都滿 20 次且 ≥ 70% 才夠格升級');
    expect(NEVER_GRANT).toContain('交易或移動資金');
  });
});
