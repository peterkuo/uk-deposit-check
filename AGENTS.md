# uk-deposit-check 專案規則

此為獨立的 GitHub Pages Web App（`UK Deposit Cap Auditor`）。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案特有規格與核准例外

- **地區分層與代碼**：**(A) 類硬法規／硬格式地區限定**，ISO 3166-1 alpha-2 代碼 `GB`（適用英國英格蘭地區住宅租賃 Assured Shorthold Tenancy），於公開清單 `webApps` 標記 `data-region="GB"`。
- **Beta 發表標記**：目前為 `v001 · Beta`（`version.js` 維持 `RELEASE = 'v001'`，頁首顯示 `v001 · Beta by TaiOne`）。
- **介面語系例外（Beta 期）**：依使用需求，介面僅提供目標地區英式英文（`en` / `en-GB` 拼字與英國租屋法規術語），不額外做 18 語 UI；公開清單 `tools/directory-names.json` 仍維持完整 18 語簡短名稱並標註適用地區。
- **法規依據與免責**：計算依據 **Tenant Fees Act 2019 (Schedule 1)**（年租未滿 £50,000 上限 5 週、達 £50,000 以上上限 6 週，週租金 = 年租 ÷ 52，向下取整至便士避免超限）與 **Housing Act 2004 (ss. 213–214)**（收到押金當日起算為 Day 1，30 日法定保護與 Prescribed Information 期限為 Day 30 = 收款日 + 29 天；DPS / TDS / MyDeposits）。結果區與「？」說明頁一律明示「僅供本機試算參考，非正式法律意見」。

## 交付與維護規則

- 每次施工先依共用開工流程檢查規範更新，按順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（必先完整讀完第一、二層）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。
- 動手前須取得專案鎖（`webapp-kit/tools/lock.mjs`），預覽前執行 `node tools/prepare-preview.mjs`，並執行 `node --test tools/verify.mjs`、共用庫 `stability-lint.mjs uk-deposit-check` 與 `stability-smoke.mjs uk-deposit-check`。
- 公開工具每次存檔並發布都要同步 Local 測試清單與 GitHub 公開 `webApps` 目錄（多 App 並行時採 `publish-app.mjs uk-deposit-check --publish --queue` 投遞佇列）。
