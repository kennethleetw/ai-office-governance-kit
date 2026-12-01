// 資料來源健康紀錄：每個外部來源記最近一次成功、失敗、連續失敗幾次、這一串失敗從何時開始、最近一次失敗原因。
// 只放記憶體、只記代碼，不記網址或回應內容。原因代碼在 failReasonText 翻成白話。
export interface SourceState {
  id: string;
  label: string;
  lastOkAt: number | null;
  lastFailAt: number | null;
  consecutiveFailures: number;
  attempts: number;
  /** 這一串連續失敗從什麼時候開始 */
  streakStartAt: number | null;
  /** 最近一次失敗原因代碼（成功一次就清掉） */
  lastFailReason?: string;
}

/** 失敗原因代碼：DENIED＝401／403；SERVER_xxx＝對方 5xx；HTTP_xxx＝其他狀態；NOT_DATA＝回的不是資料；TIMEOUT；NETWORK */
export function failReasonOf(x: unknown): string {
  const st = typeof (x as { status?: unknown })?.status === 'number' ? (x as { status: number }).status : null;
  if (st !== null) return st === 401 || st === 403 ? 'DENIED' : st >= 500 ? `SERVER_${st}` : `HTTP_${st}`;
  const name = String((x as { name?: unknown })?.name || '');
  return name === 'AbortError' || name === 'TimeoutError' ? 'TIMEOUT' : 'NETWORK';
}

/** 原因代碼翻成白話（前面可以帶資料名稱，例如「DATASET_A SERVER_504」） */
export function failReasonText(code: string): string {
  const m = String(code || '').trim().match(/^(?:([A-Za-z0-9_]+) )?([A-Z_]+?)(?:_(\d{3}))?$/);
  if (!m) return '';
  const [, part, kind, st] = m;
  const word = kind === 'DENIED' ? '被拒（權限或密鑰）' : kind === 'SERVER' ? `對方伺服器錯誤（${st}）` : kind === 'HTTP' ? `對方回 ${st}` : kind === 'NOT_DATA' ? '回的不是資料（常是錯誤網頁）' : kind === 'TIMEOUT' ? '逾時' : kind === 'NETWORK' ? '連不上' : '';
  return word ? (part ? `${part}：${word}` : word) : '';
}

const clean = (r: unknown) => String(r || '').replace(/[^A-Za-z0-9_ ]/g, '').slice(0, 40);

export class SourceHealth {
  private states = new Map<string, SourceState>();
  constructor(private labels: Record<string, string> = {}) {}

  record(id: string, ok: boolean, nowMs = Date.now(), reason?: string): void {
    const s = this.states.get(id) || { id, label: this.labels[id] || id, lastOkAt: null, lastFailAt: null, consecutiveFailures: 0, attempts: 0, streakStartAt: null };
    s.attempts += 1;
    if (ok) { s.lastOkAt = nowMs; s.consecutiveFailures = 0; s.streakStartAt = null; delete s.lastFailReason; }
    else {
      if (!s.consecutiveFailures) s.streakStartAt = nowMs;
      s.lastFailAt = nowMs; s.consecutiveFailures += 1;
      const r = clean(reason); if (r) s.lastFailReason = r; else delete s.lastFailReason;
    }
    this.states.set(id, s);
  }

  snapshot(): SourceState[] { return [...this.states.values()].map((s) => ({ ...s })); }
}
