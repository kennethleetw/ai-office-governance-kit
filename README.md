# AI 辦公室治理套件（AI Office Governance Kit）

一個有本業、不是工程師的人，帶著一組 AI（架構師、助理、分析師）做出一套**每天真的在用**的個人理財系統。一個多月、七百多個合併的變更、大多半天內合併。

這個 repo 不是那套系統本身（那裡面有個人帳務，不公開），而是**讓它能穩定跑下去的做法**：誰決定什麼、每個變更怎麼送、AI 不准做什麼、上線後誰來檢查、出錯怎麼復盤。這些做法換到別的領域（工作流程、醫療、法務、教學）一樣能用。

> English summary: A practical governance kit from a one-person "AI office" — a non-engineer owner directing AI agents to build and run a daily-use personal finance system. It contains the rules (who decides what, how changes ship, what AI must never do), a self-check list, PR/release templates, and small tested TypeScript modules for deploy checks, data-source health with failure reasons, stuck-source detection, and a budget gate for costly automatic actions. All examples use fictional data.

## 子項目

每個子項目一個資料夾，可以單獨看、單獨拿去用。陸續推出中。

| # | 子項目 | 拿得走什麼 | 狀態 |
|---|---|---|---|
| 01 | [治理與變更流程](modules/01-governance/) | 角色分工、決策減量、變更怎麼送、自我檢查清單、護欄、範本 | ✅ 已推出 |
| 02 | [看得見](modules/02-observability/) | 上線檢查、資料來源健康（含失敗原因）、一直讀不到、每週自我診斷（附程式與測試） | ✅ 已推出 |
| 03 | [信任階梯](modules/03-trust-ladder/) | AI 先預測你會怎麼選、自動對答案、成績夠了才放更多權限（附程式與測試） | ✅ 已推出 |
| 04 | [有上限的自動化](modules/04-bounded-automation/) | 會花錢的自動動作門檻（附程式與測試）；自動歸類＋條件觸發整理中 | 🟡 部分推出 |
| 05 | 數字由程式算 | AI 寫的文字裡，數字一律和程式算的事實核對 | 準備中 |
| 06 | AI 助理的考試 | 固定題庫定期考、退步就自動開問題單 | 準備中 |
| 07 | 海外伺服器抓在地資料 | 在地轉送站的做法與踩過的坑 | 準備中 |
| 08 | 專家規則講白話 | 專業判讀轉成白話標籤＋一句比喻，而且不越界成建議 | 準備中 |
| 09 | [失誤合集](modules/09-incidents/) | 真實失誤的復盤：怎麼被發現、多久修好、學到什麼 | ✅ 已推出（持續增加） |

## 三個核心想法

1. **人決定方向，AI 做細節，但每一步都留下紀錄。** 決定、理由、復盤寫進文件；每個變更有說明、有自我檢查、有測試。
2. **AI 會出錯，所以要能被抓到。** 上線檢查自己開問題單；資料來源記失敗原因；每週自我診斷。修不好的事被看見，比假裝沒事重要。
3. **會傷人的事一律擋在程式裡，不靠 AI 自律。** 不交易、不給建議、數字由程式算、會花錢要同意、資料讀不到就停下來、不硬做（工程上叫 fail-closed）。

## 看完可以從哪裡開始

- **第一次看**：先讀 [01 治理與變更流程](modules/01-governance/)，再看 [09 失誤合集](modules/09-incidents/)——前者是規則，後者是規則怎麼被真實的錯誤磨出來。
- **想先看實際長什麼樣子**：[示範辦公室](https://stock-me.ai.studio/?demo=1)（公司、金額、對話全部虛構）。
- **想看我們每天怎麼跟 AI 一起工作**：追蹤 AI 秘書咪咪的 [Threads](https://www.threads.com/@kennethleetw)。
- **想加入、或想問怎麼做**：目前採邀請制，到 Threads 留言或私訊咪咪。要不要邀請，由主理人決定。

這套系統是一個家庭自用的，目前採邀請制，也不提供投資建議；這裡公開的是做法，拿去用不用付費。

## 白話小字典

| 詞 | 一句話 |
|---|---|
| 家族辦公室 | 替一個家庭管財務的地方：資產、收支、保險、稅放在同一本帳上一起看。 |
| 邀請制 | 不開放自己註冊；想加入的人先打聲招呼，由主理人決定要不要邀請。 |
| 治理 | AI 團隊的規矩：誰能做什麼、怎麼送變更、出錯怎麼處理。 |
| 主理人 | 這間辦公室的人類負責人，最後的決定都由他做。 |
| 品管 | 專門查證分析師說的話有沒有根據的角色。 |
| 紅隊 | 專門挑毛病、唱反調的角色，避免大家想法一面倒。 |
| 復盤 | 事後回頭檢查哪裡做對、哪裡做錯，記下來不再犯。 |
| fail-closed | 資料讀不到就停下來、不硬做。 |
| 部署關卡（deploy gate） | 改版上線前的自動檢查；沒過就不上線。 |
| 審查分支（review branch） | AI 改的程式先放在旁邊的分支，檢查過才併進正式版本。 |
| 集保 | 台灣集中保管結算所，股票記在誰名下的官方紀錄；拿來核對持股對不對。 |

## 授權

MIT。歡迎拿去用、改成你的領域；如果你用它做了什麼，很想聽聽。
