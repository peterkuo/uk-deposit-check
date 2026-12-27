# uk-deposit-check 接手紀錄

## 施工前查核與適用條件

- **產品定位與地區標記**：`(A)` 類硬法規／硬格式地區限定 Web App，ISO 3166-1 alpha-2 代碼 `GB`（適用英格蘭住宅 AST 租賃押金法規），於公開清單標記 `data-region="GB"`。
- **目前版本與狀態**：`v001 · Beta`（`version.js` 為 `v001`，頁首顯示 `v001 · Beta by TaiOne`）。
- **介面語系範圍**：Beta 期依使用者需求僅提供目標地區英式英文（`en` / `en-GB`）；`tools/directory-names.json` 已填齊 18 語簡短公開名稱（附註英國／GB 地區）。
- **主要裝置**：全裝置工具（手機 `390×844` 單欄大拇指優先 + 桌面 `1280×800` 雙欄並排）；零外部 CDN、無感測器／Siri 捷徑需求。
- **法規依據**：Tenant Fees Act 2019 (Schedule 1) 5 週 / 6 週上限與 Housing Act 2004 (ss. 213–214) 30 日（含收款當日 Day 1 = +29 天）DPS/TDS/MyDeposits 保護與 Prescribed Information 規範；畫面與「？」均明確標註「僅供本機試算參考，非正式法律意見」。

## 預覽編號

- `v001 · Beta`（由 `node tools/prepare-preview.mjs` 準備並產生 `offline.html`）。

## 歷史版本

- 首版 `v001`，`history/index.json` 為 `[]`。

## 正式站瀏覽統計

- 使用 TaiOne 共用 GoatCounter 端點 `https://taione.goatcounter.com/count`，僅於正式站 `https://peterkuo.github.io/uk-deposit-check/`（及其 `index.html`）頂層可見載入時送出固定路徑 `/uk-deposit-check/` 與標題 `uk-deposit-check`，不含輸入內容、URL 參數或個資。

## 共用測試清單與公開目錄投遞

- 公開清單 `webApps` 投遞資訊：類別 **(A) 硬法規地區限定**、`data-region="GB"`、標籤 `Beta`、網址 `https://peterkuo.github.io/uk-deposit-check/`。
- 發布後以 `node C:\projects\webApp\webapp-kit\tools\publish-app.mjs uk-deposit-check --publish --queue` 原子投遞至 `directory_queue`，由 `webApps` 公關批次 `flush` 合併收錄。

## 本機預覽、測試與發布指令

```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs uk-deposit-check
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs uk-deposit-check
node tools/preview.mjs
```

## GitHub 儲存庫與線上狀態（遇建倉速率限制，已留一鍵補推）

- **目前狀態**：本機 `main` 分支已乾淨提交（`v001 · Beta`），尚未建倉與推送遠端。
- **冷卻紀錄**：執行 `gh-throttle.mjs acquire` 時偵測到共用冷卻（`blockedBy: "cooldown"`，原因 `GitHub createRepository rate limit`，冷卻至 `2026-12-26T04:30:53.566Z`／台灣時間 `12:30:53`），依規範不強制繞過或無限重試。
- **目標遠端與正式網址**：`https://github.com/peterkuo/uk-deposit-check`（`main /` Pages）→ `https://peterkuo.github.io/uk-deposit-check/`。
- **公開清單投遞規格**：`(A)` 類硬地區限定、`data-region="GB"`、`Beta` 標籤。

### 冷卻解除後一鍵補推與投遞佇列指令（PowerShell）

```powershell
# 1. 確認冷卻解除並取用建倉節流閘門（先從 webapp-kit 取得鎖：node tools/lock.mjs acquire uk-deposit-check uk-deposit-check-dev "Push repo and queue webApps"）
node C:\projects\webApp\webapp-kit\tools\gh-throttle.mjs acquire --wait 90 --owner uk-deposit-check-dev

# 2. 在 C:\projects\webApp\uk-deposit-check 建立公開倉並推送 main
Push-Location C:\projects\webApp\uk-deposit-check
gh repo create peterkuo/uk-deposit-check --public --description "UK Deposit Cap Auditor — check England's 5-week/6-week deposit cap, 30-day protection deadline, and draft enquiry letters offline." --homepage "https://peterkuo.github.io/uk-deposit-check/" --source . --remote origin --push

# 3. 啟用 GitHub Pages (main / root)
gh api -X POST repos/peterkuo/uk-deposit-check/pages -f "source[branch]=main" -f "source[path]=/"
Pop-Location

# 4. 驗收並原子投遞至 webApps 公關佇列（若手持鎖請於該指令環境變數帶入 WEBAPP_LOCK_TOKEN）
node C:\projects\webApp\webapp-kit\tools\publish-app.mjs uk-deposit-check --publish --queue
```

## 已測項目與結果、實機待測項目

- **自動化靜態與單元驗收**：`node tools/prepare-preview.mjs`（`Preview v001`）、`node --test tools/verify.mjs`（21/21 PASS，含 Tenant Fees Act 2019 5/6 週上限與便士取整、Housing Act 2004 30 日期限、信件產生、單檔離線隔離、18 語目錄名稱驗證）、`stability-lint.mjs uk-deposit-check --strict`（0 error, 0 warn）。
- **無頭瀏覽器與幾何互動驗收**：`stability-smoke.mjs uk-deposit-check`（5/5 gates PASS）；桌機 `1280×800` 與手機 `390×844` 24 個可見互動元件全數通過可視、零溢位、無裁切、`elementFromPoint` 命中測試與最小觸控尺寸；實測範例載入、Clear + Undo 復原、Help 對話框及 `file://` 開啟 `offline.html` 運作正常。
- **實機待測**：iPhone Safari / Android Chrome 實機加入主畫面與安裝後手動更新。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T08:52:30.546Z
- **GitHub 儲存庫**：https://github.com/peterkuo/uk-deposit-check（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/uk-deposit-check/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs uk-deposit-check --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
