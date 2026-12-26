# uk-deposit-check 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `uk-deposit-check` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為英國（英格蘭）租屋族提供一款 100% 本機、離線可用、無印良品極簡工具質感的押金合規檢核器：快速驗證 Tenant Fees Act 2019 的 5 週／6 週法定押金上限、Housing Act 2004 的 30 日政府核可方案（DPS／TDS／MyDeposits）保護與 Prescribed Information 期限，並在房東違規時即時產出可複製的正式書面問詢信。

### 🏛️ 不可動憲法原則
- **(A) 硬法規地區限定（`GB`）**：明示適用英格蘭 Tenant Fees Act 2019 與 Housing Act 2004；結果區與「？」必須清楚標示「僅供本機試算參考，非正式法律意見」。
- **100% 本機零上傳**：租金、押金、日期、姓名與租屋地址只存於瀏覽器 `localStorage`（`uk-deposit-check.state.v1`），絕不放入 URL 參數或 GoatCounter 統計。
- **TASTE 極簡克制**：等寬數字防抖動、零廉價 emoji 按鈕、主畫面唯一高強調色按鈕（`Copy enquiry letter`）、Clear 提供 4.5 秒可點擊 Undo。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：採用方案 B 自動化批次產線；地區代碼 `GB`（`data-region="GB"`）、僅提供目標地區英式英文介面（Beta 版 `v001 · Beta`），`tools/directory-names.json` 仍須填齊 18 語簡短名稱並註明適用地區。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜**Housing Act 2004 s.213 的「30 天」含收款當日**｜法條原文為 *within the period of 30 days beginning with the date on which the deposit is received*，因此收到押金當日即為 **Day 1**，最終法定截止日（Day 30）為「收款日 + 29 個日曆天」（例：5 月 1 日收款 → 截止日為 5 月 30 日），若遇到週末或國定假日並不會自動順延。
- `2026-12-26`｜**Tenant Fees Act 2019 Schedule 1 向下取整至 1 便士**｜法定上限為 `floor(年租金便士 × 週數 / 52)`（年租 < £50,000 用 5 週、≥ £50,000 用 6 週）；在整數便士空間檢查 `depositPence * 52 > annualPence * capWeeks` 可消除浮點誤差，避免多收 0.1 便士卻誤判合規。
- `2026-12-26`｜**`history.mjs` 封存隔離對 `localStorage` 與外部連結之靜態檢查**｜共用工具 `tools/history.mjs` 的 `fixedHTML()` 只允許 `localStorage.getItem/setItem/removeItem(` 呼叫形式且僅將 `#feedback` 列入離線外部連結白名單；故全域重置只用 `localStorage.removeItem()`（不可寫 `localStorage.clear()`），且 `#exploreApps` 置於 `<!-- web:install -->` 區塊內以利 `offline.html` 自動剝離並保留單檔離線安全。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-26`｜頂列精簡（R100）｜Beta 期僅單一 `en-GB` 語系，省略頂列 `#language` 下拉選單，將語系與法規說明整合於「？」彈窗，最大化 `390×844` 首屏輸入與結果空間。
- `2026-12-26`｜`site.js` 更新守門員｜將範本的 `count === 0` 改為 `hasUserInput()` 檢查，避免使用者輸入中途安裝版更新按鈕意外重整遺失資料。

### 🚫 故意不做／已否決方案
- `2026-12-26`｜暫不製作蘇格蘭（SafeDeposits Scotland 等）與北愛爾蘭不同法案規則｜避免將多法域規則混雜造成誤判，先行把英格蘭 Tenant Fees Act 2019 + Housing Act 2004 做到精確無誤。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
