/* 工具:Promos — 活動與 Banner 的可見判定(純函式,只算不畫,不依賴瀏覽器,可被 Node 測試直接載入;比照 assets/home.js)。
   全站只有這一份判定(REQ-0028 R-07~R-13):發布狀態 + VIP 門檻(vip_level_min,訪客當 VIP0)。
   每次呼叫都重新讀 MOCK 與登入狀態、不快取,所以登入或登出後頁面重畫就會跟著改變。載入順序:dom.js(UI.t)、data/mock.js 之後。 */
(function () {
  window.UI = window.UI || {};
  /* promo_period 的值 → 標籤文字;每次呼叫才取當下語言(不在載入時求值) */
  const periodLabel = (v) => (v === 'weekly' ? UI.t('promos.period.weekly', '每週') : v === 'monthly' ? UI.t('promos.period.monthly', '每月') : '');

  /* R-07:看的人的 VIP 等級;未登入是 0 */
  const viewerLevel = () => (UI.state && UI.state.loggedIn ? MOCK.member.vip.level : 0);

  /* R-08:已發布,而且沒有門檻或等級達到門檻 */
  const visible = (p) => !!p && p.publish_status === 'published' && (p.vip_level_min == null || viewerLevel() >= p.vip_level_min);

  /* R-09:依 MOCK.promos 的順序,看得到的活動;type 是 all 或沒給時不分類 */
  const list = (type) => MOCK.promos.filter((p) => visible(p) && (!type || type === 'all' || p.promo_type === type));

  /* R-10:某版位的 Banner;對應的活動由 href 最後一段的活動代碼找 */
  const banners = (slot) => MOCK.banners.filter((b) => b.slot_code === slot && b.publish_status === 'published'
    && visible(MOCK.promos.find((p) => p.content_id === String(b.href || '').split('/').pop())));

  /* R-11:要顯示的標籤,週期在前、VIP 專屬在後;VIP 專屬不帶等級數字 */
  const tags = (p) => [
    ...(periodLabel(p.promo_period) ? [{ label: periodLabel(p.promo_period), tone: 'neutral' }] : []),
    ...(p.vip_level_min == null ? [] : [{ label: UI.t('promos.viponly', 'VIP 專屬'), tone: 'hot' }]),
  ];

  UI.promos = { viewerLevel, visible, list, banners, tags };
})();
