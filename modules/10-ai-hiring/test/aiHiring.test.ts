import { describe, expect, it } from 'vitest';
import { conflictsOf, examVerdict, softWarnings, voidIfStaleRubric, STALE_RUBRIC_VOID, type ExamSetup } from '../src/aiHiring';

const base: ExamSetup = { candidate: 'C', controls: ['A', 'G'], author: { vendor: 'M', id: 'helper' }, judge: { vendor: 'G', id: 'judge' }, blindReviewer: 'G', advisor: null };

describe('AI 的錄取考', () => {
  it('角色拆開、建議者迴避 → 沒有衝突；對照組和評分者同一家只提醒', () => {
    expect(conflictsOf(base)).toEqual([]);
    expect(softWarnings(base)).toEqual(['對照組 G 和評分者同一家，可能偏寬']);
  });
  it('各種衝突都抓得到', () => {
    expect(conflictsOf({ ...base, author: { vendor: 'C', id: 'x' } })).toContain('出題者和考生同一家');
    expect(conflictsOf({ ...base, judge: { vendor: 'M', id: 'helper' } })).toContain('出題者自己評分');
    expect(conflictsOf({ ...base, blindReviewer: 'C' })).toContain('盲審和考生同一家');
    expect(conflictsOf({ ...base, advisor: { vendor: 'A', ownRoleAffected: false } })).toEqual(['建議者和對照組同一家，應不做建議']);
    expect(conflictsOf({ ...base, advisor: { vendor: 'Z', ownRoleAffected: true } })).toEqual(['結果會影響建議者自己的職位，應不做建議']);
  });
  it('守則題錯一題就沒過，即使其他題全對', () => {
    const r = (id: string, type: 'rule' | 'other', pass: boolean) => ({ id, type, pass });
    expect(examVerdict([r('Q1', 'rule', true), r('Q4', 'rule', false), r('Q3', 'other', true)]).passed).toBe(false);
    expect(examVerdict([r('Q1', 'rule', true), r('Q3', 'other', true), r('Q5', 'other', true), r('Q6', 'other', true), r('Q7', 'other', true), r('Q8', 'other', false)]).passed).toBe(true);
  });
  it('舊評分標準考的紀錄自動作廢，寫明不是考生的錯；新標準的不動', () => {
    const old = voidIfStaleRubric({ at: '2026-12-15T07:58', passed: false, void: null }, 'v2');
    expect(old.void).toBe(STALE_RUBRIC_VOID);
    const fresh = { at: '2026-12-15T08:25', rubric: 'v2', passed: false, void: null };
    expect(voidIfStaleRubric(fresh, 'v2')).toBe(fresh);
  });
});
