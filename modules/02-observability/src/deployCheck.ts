// 上線檢查：新版第一次被排程看到的 10 分鐘後做一次——主動抓一次公開資料，再看資料來源紀錄；有讀不到的就開一則 Issue，全部正常就安靜。
// 看「全站第一次看到這一版」的時間，不看「這台伺服器跑了多久」（雲端服務沒人用會關機，跑不滿 10 分鐘就永遠不做）。
import { failReasonText, type SourceState } from './sourceHealth';

export const DEPLOY_CHECK_WAIT_MS = 10 * 60_000;

export interface DeployFailing { id: string; label: string; neverOk: boolean; reason?: string }

/** 這次主動抓的：最後一次失敗就算；其他的：連續失敗 3 次以上才算；有備援的不列 */
export function evaluateDeploy(sources: ReadonlyArray<SourceState>, exercised: ReadonlyArray<string>, hasBackup: ReadonlySet<string> = new Set()): { failing: DeployFailing[]; checked: number } {
  const failing = sources
    .filter((s) => !hasBackup.has(s.id) && (exercised.includes(s.id) ? s.consecutiveFailures > 0 : s.consecutiveFailures >= 3))
    .map((s) => ({ id: s.id, label: s.label, neverOk: s.lastOkAt === null, ...(s.lastFailReason ? { reason: s.lastFailReason } : {}) }));
  return { failing, checked: sources.length };
}

export function buildDeployIssue(version: string, failing: ReadonlyArray<DeployFailing>, checked: number, day: string): { title: string; body: string } {
  const body = [
    `> 這則由上線檢查自動產生（v${version}，${day}）。不含網址、內容或金鑰值。`,
    '',
    `## 上線檢查：${checked} 個資料來源裡，${failing.length} 個讀不到`,
    ...failing.map((f) => `- [ ] \`${f.id}\` ${f.label}${f.neverOk ? '（伺服器啟動後一次都沒成功）' : ''}${f.reason && failReasonText(f.reason) ? `；原因：${failReasonText(f.reason)}` : ''}`),
  ].join('\n');
  return { title: `上線檢查 ${day}（v${version}）：${failing.length} 個資料來源讀不到`, body };
}

export interface DeployCheckState { version: string; firstSeenAt: number; checkedAt?: number }

/** 純函式：這一次排程要不要做上線檢查 */
export function shouldRunDeployCheck(state: DeployCheckState | null, version: string, nowMs: number): { run: boolean; next: DeployCheckState } {
  if (!state || state.version !== version) return { run: false, next: { version, firstSeenAt: nowMs } };
  if (state.checkedAt) return { run: false, next: state };
  if (nowMs - state.firstSeenAt < DEPLOY_CHECK_WAIT_MS) return { run: false, next: state };
  return { run: true, next: { ...state, checkedAt: nowMs } };
}
