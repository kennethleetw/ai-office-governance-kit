// 版本紀錄：每個變更一筆，放在最上面。learned 寫「為什麼這樣做、學到什麼」，不是改了哪些檔案。
export interface ReleaseNote { version: string; date: string; title: string; learned: string[] }

export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: '1.0.2',
    date: '2026-12-01',
    title: '資料來源健康看得到失敗原因',
    learned: [
      '同一個資料來源修了三輪才找到原因，因為系統只記成功或失敗。現在記最近一次失敗原因：被拒、對方伺服器錯誤、回的不是資料、逾時、連不上。',
    ],
  },
];
