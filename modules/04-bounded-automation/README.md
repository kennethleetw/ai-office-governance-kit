# 04 有上限的自動化

主理人說「我連按都不要按」——但自動化一旦會花錢（例如自動請 AI 團隊重新分析），就要有上限，沒過門檻就退回「只通知」，不靜悄悄地花錢。

- `src/budgetGate.ts`：每個對象 30 天最多 1 次、每月全部最多 8 次、預算用到八成就暫停（數字都能調）。
- 我們的用法：觀察名單每天收盤後自動歸類（不花錢），只有「剛跌破支撐、剛站回月線」才自動重新分析，而且要過這個門檻。

```ts
import { canAutoSpend, recordAutoSpend } from './src/budgetGate';
const gate = canAutoSpend('item-A', state, Date.now(), budgetUsedRatio);
if (gate.ok) { /* 做會花錢的事 */ state = recordAutoSpend('item-A', state, Date.now()); }
else notify(gate.why); // 改成只通知
```

> 自動歸類＋條件觸發的通用版程式整理中。
