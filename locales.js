'use strict';

const messages = {
  en: {
    title: 'UK Deposit Cap Auditor (GB / England)',
    skipToMain: 'Skip to calculator',
    appName: 'UK Deposit Cap Auditor',
    appSub: 'England 5/6-Wk Cap · 1-Wk Holding Cap · 30-Day Protection & 1×–3× Penalty',
    langLabel: 'Language',
    offlineSave: 'Offline version',
    offlineTitle: 'Download standalone single-file HTML',
    about: 'About',
    close: 'Close',
    lawBadge: 'England Tenant Fees Act 2019 (5-Wk <£50k / 6-Wk ≥£50k / 1-Wk Holding) · Housing Act 2004 (30-Day / 1×–3×)',
    msCap: 'Max Deposit',
    msHolding: '1-Wk Holding',
    msPenalty: 's.214 Penalty',
    inputsHeading: 'Tenancy Rent, Deposit & Protection',
    resetBtn: 'Reset',
    presetStandard: '£1,500/mo OK',
    presetBreach: 'Over-Cap + Late',
    presetHighRent: '£5,000/mo (6 Wk)',
    presetDay31: '£300/wk + Day 31',
    lblMonthlyRent: 'Monthly Rent (£)',
    hintMonthlyRent: 'Contractual monthly rent in GBP (>0, ungrouped, ≤2dp). Annual rent = monthly × 12.',
    lblDepositPaid: 'Deposit Paid / Requested (£)',
    hintDepositPaid: 'Tenancy security deposit paid or requested in GBP (0.00–1000000.00, ungrouped).',
    lblDaysToProtect: 'Days to Protect & Serve Prescribed Info',
    hintDaysToProtect: 'Integer days from receipt to TDP protection (DPS/TDS/MyDeposits) + Prescribed Info (>30 = statutory breach).',
    saveToggle: 'Save in this browser',
    clearSaved: 'Clear saved data',
    confirmClear: 'Confirm clear?',
    cancelBtn: 'Cancel',
    resultsHeading: 'Statutory Deposit Cap & Penalty Audit',
    copyBtn: 'Copy',
    csvBtn: 'Export CSV',
    shareBtn: 'Share',
    printBtn: 'Print A4',
    kpiMaxDeposit: 'Max Legal Deposit',
    kpiHoldingCap: '1-Wk Holding Cap',
    kpiExcess: 'Over-Cap Excess',
    kpiPenalty: 's.214 Penalty (1×–3×)',
    breakdownHeading: 'Itemized England Statutory Audit Breakdown',
    rowMonthlyRent: 'Monthly Contractual Rent',
    rowAnnualRent: 'Annual Rent (Monthly × 12)',
    rowCapTier: 'Statutory Cap Tier',
    rowMaxDeposit: 'Max Tenancy Deposit (HALF_UP)',
    rowHoldingCap: 'Max 1-Week Holding Deposit',
    rowDepositPaid: 'Deposit Paid / Requested',
    rowExcessDeposit: 'Prohibited Over-Cap Excess',
    rowDaysToProtect: 'Days to Protect (30-Day Limit)',
    rowProtectionStatus: '30-Day Protection Status',
    rowPenaltyMin: 'Court Penalty Floor (1× Deposit)',
    rowPenaltyMax: 'Court Penalty Ceiling (3× Deposit)',
    tier5Wk: '5 weeks (Annual rent < £50,000)',
    tier6Wk: '6 weeks (Annual rent ≥ £50,000)',
    protCompliant: 'Compliant (≤ 30 days)',
    protBreachPrefix: 'BREACH — ',
    protDaysLateSuffix: ' day(s) past 30-day deadline',
    daysUnit: ' days',
    stAllCompliant: 'Compliant: Deposit is within the statutory cap and protected within 30 days.',
    stBreachPrefix: 'Statutory breach detected: ',
    stOverCapPart: 'Prohibited over-cap excess ',
    stLatePart: '30-day protection rule missed (+',
    stLateMid: 'd late; 1×–3× penalty ',
    stLateEnd: ')',
    errInvalidInput: 'Check highlighted input — enter valid ungrouped GBP (>0 rent, ≥0 deposit, ≤2dp) and integer days (0–3650).',
    sourcesHeading: 'Legal Basis (England) & Scope Limits',
    caveatText: 'Offline calculation based on England Tenant Fees Act 2019 (5-week cap for annual rent < £50,000; 6-week cap for ≥ £50,000; 1-week holding deposit cap; HALF_UP penny rounding) and Housing Act 2004 ss. 213–214 (30-day protection deadline & 1×–3× court penalty). Applies to England ASTs only; Scotland, Wales, and Northern Ireland operate separate rules. Indicative reference, not formal legal advice.',
    aboutBody: '100% offline England tenancy deposit cap, 1-week holding deposit cap, and 30-day TDP protection penalty auditor. Uses exact integer pence arithmetic with HALF_UP rounding. Zero network tracking.',
    browserUpdates: 'Automatic online updates',
    checkUpdate: 'Check for updates',
    checking: 'Checking for updates…',
    latest: 'Already on the latest version.',
    updated: 'Updated — reload to use the new version.',
    updateFailed: 'Update check failed (offline).',
    fixedVersion: 'Standalone offline HTML snapshot (no automatic updates).',
    copied: 'Audit summary copied to clipboard.',
    shared: 'Clean app link copied to clipboard.',
    csvDone: 'CSV exported.',
    copyFailed: 'Clipboard blocked — copy manually below.',
    manualCopyLabel: 'Clipboard blocked — select and copy the text below:',
    undoNotice: 'Inputs updated.',
    undoBtn: 'Undo',
    conflictNotice: 'Saved data was modified in another tab.',
    reloadLatest: 'Reload latest',
    overwriteSaved: 'Overwrite saved',
    corruptNotice: 'Saved browser data is unreadable or corrupted.',
    recoverDefaults: 'Recover',
    clearCorruptOnly: 'Clear corrupt data only',
    resetInputsToo: 'Clear data & reset inputs',
    clearFailedNotice: 'Could not clear browser storage — retry below.',
    retryClear: 'Retry clear'
  },
  'zh-TW': {
    title: '英國租屋押金核對（英格蘭法定上限）',
    skipToMain: '跳至試算表單',
    appName: '英國租屋押金核對',
    appSub: '英格蘭 5/6 週押金上限 · 1 週訂金上限 · 30 天託管與 1×–3× 違約罰金',
    langLabel: '語言',
    offlineSave: '離線單檔版',
    offlineTitle: '下載單檔離線 HTML',
    about: '關於',
    close: '關閉',
    lawBadge: '英格蘭 Tenant Fees Act 2019（年租 <£50k 五週／≥£50k 六週／訂金一週）· Housing Act 2004（30 天／1×–3×）',
    msCap: '法定押金上限',
    msHolding: '一週訂金上限',
    msPenalty: '託管違約罰金',
    inputsHeading: '月租、押金與託管天數（英鎊 GBP）',
    resetBtn: '重設',
    presetStandard: '£1,500 合規',
    presetBreach: '超標＋逾期',
    presetHighRent: '£5,000（6 週）',
    presetDay31: '週租 £300＋第 31 天',
    lblMonthlyRent: '合約月租金（£）',
    hintMonthlyRent: '每月合約租金（>0、勿填逗號、最多 2 位小數）。年租金 ＝ 月租金 × 12。',
    lblDepositPaid: '已付／要求押金（£）',
    hintDepositPaid: '實際支付或房東要求之租屋押金（0.00–1000000.00，勿填逗號）。',
    lblDaysToProtect: '完成託管並交付法定資訊天數',
    hintDaysToProtect: '自收款日起至完成 DPS/TDS/MyDeposits 託管與法定通知之整數天數（>30 天即違約）。',
    saveToggle: '在此瀏覽器保存',
    clearSaved: '清除已存資料',
    confirmClear: '確定清除？',
    cancelBtn: '取消',
    resultsHeading: '法定押金上限與 30 天託管違約核對',
    copyBtn: '複製摘要',
    csvBtn: '匯出 CSV',
    shareBtn: '分享',
    printBtn: '列印 A4',
    kpiMaxDeposit: '法定押金上限',
    kpiHoldingCap: '一週訂金上限',
    kpiExcess: '超標違法溢收',
    kpiPenalty: '託管違約罰金 (1×–3×)',
    breakdownHeading: '英格蘭法定押金與託管核對明細',
    rowMonthlyRent: '合約月租金',
    rowAnnualRent: '年租金（月租 × 12）',
    rowCapTier: '適用法定上限級距',
    rowMaxDeposit: '法定押金上限（HALF_UP 四捨五入）',
    rowHoldingCap: '法定一週訂金上限（Holding Deposit）',
    rowDepositPaid: '已付／要求押金',
    rowExcessDeposit: '超標違法溢收金額',
    rowDaysToProtect: '託管天數（法定 30 天期限）',
    rowProtectionStatus: '30 天託管合規狀態',
    rowPenaltyMin: '法院賠償下限（1× 押金）',
    rowPenaltyMax: '法院賠償上限（3× 押金）',
    tier5Wk: '5 週（年租金 < £50,000）',
    tier6Wk: '6 週（年租金 ≥ £50,000）',
    protCompliant: '合規（≤ 30 天內完成）',
    protBreachPrefix: '違約 — 逾期 ',
    protDaysLateSuffix: ' 天（超過 30 天法定期限）',
    daysUnit: ' 天',
    stAllCompliant: '合規：押金未超出法定上限，且於 30 天期限內完成託管。',
    stBreachPrefix: '偵測到法定違規：',
    stOverCapPart: '押金超標溢收 ',
    stLatePart: '超過 30 天託管期限（逾期 ',
    stLateMid: ' 天；1×–3× 賠償區間 ',
    stLateEnd: '）',
    errInvalidInput: '請檢查標示欄位 — 請輸入正確且不含逗號之英鎊金額（月租 >0、押金 ≥0、最多 2 位小數）及整數天數（0–3650）。',
    sourcesHeading: '法源依據（英格蘭）與適用範圍',
    caveatText: '依據英格蘭 Tenant Fees Act 2019（年租 < £50,000 上限 5 週、≥ £50,000 上限 6 週、訂金 Holding Deposit 上限 1 週，採 HALF_UP 精確便士四捨五入）及 Housing Act 2004 第 213–214 條（30 天託管期限與 1×–3× 法院賠償區間）離線試算。僅適用英格蘭 AST 租約（蘇格蘭、威爾斯與北愛爾蘭另行規範），非正式法律建議。',
    aboutBody: '100% 離線運作之英格蘭租屋押金上限、一週訂金上限與 30 天託管違約核對工具。採用精確整數便士 HALF_UP 進位，零網路追蹤。',
    browserUpdates: '線上自動檢查更新',
    checkUpdate: '檢查更新',
    checking: '正在檢查更新…',
    latest: '目前已是最新版本。',
    updated: '已下載新版 — 重新整理即可套用。',
    updateFailed: '檢查更新失敗（目前離線）。',
    fixedVersion: '單檔離線 HTML 快照（不自動連線更新）。',
    copied: '已複製核對摘要。',
    shared: '已複製乾淨連結。',
    csvDone: '已匯出 CSV。',
    copyFailed: '剪貼簿受限 — 請於下方手動複製。',
    manualCopyLabel: '剪貼簿受限 — 請選取並複製下方文字：',
    undoNotice: '已更新欄位。',
    undoBtn: '復原',
    conflictNotice: '其他分頁已修改已存資料。',
    reloadLatest: '重新載入最新資料',
    overwriteSaved: '覆蓋已存資料',
    corruptNotice: '瀏覽器已存資料損毀或無法讀取。',
    recoverDefaults: '修復',
    clearCorruptOnly: '僅清除損毀資料',
    resetInputsToo: '清除資料並重設欄位',
    clearFailedNotice: '無法清除瀏覽器儲存資料 — 請重試。',
    retryClear: '重試清除'
  }
};


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-AU":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-CA":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-GB":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-NZ":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-SG":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-US":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-AT":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-CH":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-BE":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CA":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CH":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"es-MX":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Partilhar resultado","shareCopied":"Resultado e link copiados"},"pt-BR":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"nl-BE":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"tl":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages };
}
