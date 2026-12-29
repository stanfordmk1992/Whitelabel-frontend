/* 工具:Promos — 活動與 Banner 的可見判定(純函式,只算不畫,不依賴瀏覽器,可被 Node 測試直接載入;比照 assets/home.js)。
   全站只有這一份判定(REQ-0028 R-07~R-13):發布狀態 + VIP 門檻(vip_level_min,訪客當 VIP0)。
   每次呼叫都重新讀 MOCK 與登入狀態、不快取,所以登入或登出後頁面重畫就會跟著改變。載入順序:dom.js(UI.t)、data/mock.js 之後。
   REQ-0079 加:活動階段 phase(日期推得、不存資料)。時間來源 UI.vip.clock()(今天 = 裝置當地日期 YYYY-MM-DD,日期字串比較、當天仍有效);沒載入 vip.js 的環境用裝置現在時間。
   階段:今天 < start_at → upcoming;start_at ≤ 今天 ≤ end_at → open;end_at < 今天 ≤ claim_end_at → ended;今天 > claim_end_at → removed(下架,全站看不到)。
   claim_end_at 空值、不是 YYYY-MM-DD、或早於 end_at:不會 removed(end_at 之後一律 ended)。list(活動中心)含 upcoming、open、ended;listOpen、banners(首頁輪播與大廳 Banner)只含 open。 */
(function () {
  window.UI = window.UI || {};
  /* promo_period 的值 → 標籤文字;每次呼叫才取當下語言(不在載入時求值) */
  const periodLabel = (v) => (v === 'weekly' ? UI.t('promos.period.weekly', '每週') : v === 'monthly' ? UI.t('promos.period.monthly', '每月') : '');

  /* REQ-0079 R-01:階段。日期不是 YYYY-MM-DD 的 start_at、end_at 視為沒有(沒有開始日 = 一開始就進行、沒有結束日 = 一直進行) */
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const isDate = (v) => typeof v === 'string' && DATE_RE.test(v);
  const pad2 = (n) => String(n).padStart(2, '0');
  const todayOf = (now) => (UI.vip && UI.vip.today ? UI.vip.today(now) : ((d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`)(now && typeof now.getTime === 'function' ? now : new Date()));
  const phase = (p, now) => {
    const t = todayOf(now);
    if (isDate(p.start_at) && t < p.start_at) return 'upcoming';
    if (!isDate(p.end_at) || t <= p.end_at) return 'open';
    return isDate(p.claim_end_at) && p.claim_end_at >= p.end_at && t > p.claim_end_at ? 'removed' : 'ended';
  };

  /* R-07:看的人的 VIP 等級;未登入是 0 */
  const viewerLevel = () => (UI.state && UI.state.loggedIn ? MOCK.member.vip.level : 0);

  /* R-08:已發布,沒有門檻或等級達到門檻,而且還沒下架(REQ-0079 R-02:階段 removed 不可見) */
  const visible = (p) => !!p && p.publish_status === 'published' && (p.vip_level_min == null || viewerLevel() >= p.vip_level_min) && phase(p) !== 'removed';

  /* R-09:依 MOCK.promos 的順序,看得到的活動(活動中心:即將開始、進行中、已結束都有);type 是 all 或沒給時不分類 */
  const list = (type) => MOCK.promos.filter((p) => visible(p) && (!type || type === 'all' || p.promo_type === type));
  /* REQ-0079 R-03:只含進行中(首頁「進行中活動」區塊用) */
  const listOpen = (type) => list(type).filter((p) => phase(p) === 'open');

  /* R-10:某版位的 Banner(REQ-0079:只含進行中的活動);對應的活動由 href 最後一段的活動代碼找 */
  const banners = (slot) => MOCK.banners.filter((b) => {
    const p = MOCK.promos.find((x) => x.content_id === String(b.href || '').split('/').pop());
    return b.slot_code === slot && b.publish_status === 'published' && visible(p) && phase(p) === 'open';
  });

  /* R-11:要顯示的標籤,階段在最前(REQ-0079:已結束 neutral、即將開始 hot,進行中不加)、週期次之、VIP 專屬在後;VIP 專屬不帶等級數字 */
  const phaseTag = (p) => { const ph = phase(p); return ph === 'ended' ? [{ label: UI.t('promos.tag.ended', '已結束'), tone: 'neutral' }] : ph === 'upcoming' ? [{ label: UI.t('promos.tag.upcoming', '即將開始'), tone: 'hot' }] : []; };
  const tags = (p) => [
    ...phaseTag(p),
    ...(periodLabel(p.promo_period) ? [{ label: periodLabel(p.promo_period), tone: 'neutral' }] : []),
    ...(p.vip_level_min == null ? [] : [{ label: UI.t('promos.viponly', 'VIP 專屬'), tone: 'hot' }]),
  ];

  UI.promos = { viewerLevel, phase, visible, list, listOpen, banners, tags };
})();
