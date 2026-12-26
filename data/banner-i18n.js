/* 活動 Banner 語系圖清單(REQ-0050):語系代碼 → 有圖的活動代碼。圖在 assets/banners-i18n/<語系代碼>/<活動代碼>.jpg,
   每個語系一張、圖上文字已是該語言;清單沒登記的語言或活動顯示原圖(繁體)。是否有圖只看清單,不看檔案。
   經 UI.i18n.addImages 登記(同一語系再登記以後一次覆蓋),查詢是 UI.i18n.imagePath(components/promo-art.js 出圖前呼叫)。
   不掛在 MOCK 底下、不讀也不改 MOCK(data/mock.js 不動)。載入時沒有 UI.i18n(部分自動測試)直接略過。 */
(function (g) {
  if (!g.UI || !g.UI.i18n || typeof g.UI.i18n.addImages !== 'function') return;
  const ALL = ['P-BACCARAT', 'P-BASKETBALL', 'P-DEPOSIT', 'P-ESPORTS', 'P-FISH', 'P-FOOTBALL', 'P-MONTHLY-DEPOSIT', 'P-REFER', 'P-SLOT-NEW', 'P-VIP-BET', 'P-VIP-DEPOSIT', 'P-VIP', 'P-WEEKLY', 'P-WELCOME'];
  g.UI.i18n.addImages({
    'zh-Hans': ALL.slice(), 'en': ALL.slice(), 'fil': ALL.slice(), 'th': ALL.slice(), 'ms': ALL.slice(), 'id': ALL.slice(), 'vi': ALL.slice(),
  });
})(window);
