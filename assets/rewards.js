/* 工具:Rewards — 獎勵面板的資料與計算(REQ-0011;只算不畫,唯一的副作用是領取 claim / claimAll)。
   來源有兩種:VIP 獎勵(MOCK.vipRewards,領取一律轉呼叫 UI.vip.claim,本檔不直接改它的狀態與餘額)與活動獎勵(MOCK.promo_progress)。
   能不能領只看資料的 status,不用 current、target 推算(R-23)。每次呼叫才讀資料、不快取。
   不列入:content_id 對不到 MOCK.promos 的活動進度;狀態 claimable 但會員沒有該幣種錢包的活動獎勵(R-14)。
   領取不檢查登入、不發通知、不出提示,由呼叫端(features/rewards.js)負責。規則見 specs/REQ-0011.md 第 9 章。
   REQ-0017 加:rows(抽屜單一清單)、checkin(簽到)、pendingCount(入口數量);規則見 specs/REQ-0017.md 第 9 章。
   載入順序:dom.js(UI.t)、data/mock.js、assets/money.js、assets/vip.js 之後。 */
(function () {
  window.UI = window.UI || {};
  const progressRows = () => MOCK.promo_progress || [];
  const promoOf = (id) => (MOCK.promos || []).find((p) => p.content_id === id) || null;
  const walletOf = (code) => (UI.state && UI.state.wallets && UI.state.wallets[code]) || null;
  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

  /* R-12:進度比例 0~100;target 不是正數或數值不是數字時是 0 */
  const percent = (current, target) => (isNum(current) && isNum(target) && target > 0 ? Math.max(0, Math.min(100, current / target * 100)) : 0);
  /* R-12:千分位;整數不帶小數,非整數最多 2 位小數 */
  const fmt = (n) => (isNum(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '0');
  const progressText = (current, target, unit) => `${fmt(current)} / ${fmt(target)}${unit ? ` ${UI.td(unit)}` : ''}`;

  /* R-06:可領取清單,先 VIP 獎勵(照資料順序),再活動獎勵(照資料順序);統一成 { source, content_id, title, desc, amount, currency_code } */
  const vipItem = (r) => ({ source: 'vip', content_id: r.content_id, title: UI.td(r.title), desc: UI.t('vip.reward.deadline', '{summary} · 領取期限 {end}', { summary: UI.td(r.summary), end: r.end_at }), amount: r.amount, currency_code: r.currency_code });
  const promoItem = (r, promo) => ({ source: 'promo', content_id: r.content_id, title: UI.td(promo.title), desc: UI.t('rewards.reached', '{metric}已達標', { metric: UI.td(r.metric_label) }), amount: r.reward_amount, currency_code: r.currency_code });
  const claimablePromos = () => progressRows().filter((r) => r.status === 'claimable' && promoOf(r.content_id) && walletOf(r.currency_code));
  const claimableList = () => [
    ...UI.vip.claimable().map(vipItem),
    ...claimablePromos().map((r) => promoItem(r, promoOf(r.content_id))),
  ];
  /* R-03:入口數量 = 可領取清單的筆數 */
  const claimableCount = () => claimableList().length;

  /* R-10:進行中的 VIP 獎勵(照資料順序);說明與 VIP 頁「我的獎勵」進行中那一列相同 */
  const inProgressList = () => (MOCK.vipRewards || []).filter((r) => r.status === 'in_progress')
    .map((r) => ({ source: 'vip', content_id: r.content_id, title: UI.td(r.title), desc: UI.t('vip.reward.locked', '{summary}(升級後開放)', { summary: UI.td(r.summary) }), amount: r.amount, currency_code: r.currency_code }));

  /* R-11:活動進度(狀態 in_progress,對得到活動);只含畫卡需要的四樣加連結,不含獎勵金額與到期日 */
  const progressList = () => progressRows().filter((r) => r.status === 'in_progress' && promoOf(r.content_id))
    .map((r) => ({ content_id: r.content_id, title: UI.td(promoOf(r.content_id).title), label: UI.td(r.metric_label),
      percent: percent(r.current, r.target), text: progressText(r.current, r.target, r.unit), href: `#/promos/${r.content_id}` }));

  /* R-19、R-20:活動獎勵只有 claimable 且對得到活動、有該幣種錢包才能領;領後 claimed,金額加到該幣種的真實餘額(cash),不動彩金與流水要求 */
  const claimPromo = (r) => {
    const w = r && promoOf(r.content_id) && walletOf(r.currency_code);
    if (!r || r.status !== 'claimable' || !w) return { count: 0, total: 0 };
    r.status = 'claimed';
    w.cash += r.reward_amount;
    return { count: 1, total: r.reward_amount };
  };
  /* 單筆領取:VIP 獎勵轉呼叫 UI.vip.claim;回傳 { count, total } */
  const claim = (contentId) => {
    if ((MOCK.vipRewards || []).some((r) => r.content_id === contentId)) return UI.vip.claim(contentId);
    return claimPromo(progressRows().find((r) => r.content_id === contentId));
  };
  /* R-07、R-26:全部領取 = 照可領取清單的順序逐筆領 */
  const claimAll = () => claimableList().reduce((acc, it) => { const x = claim(it.content_id); return { count: acc.count + x.count, total: acc.total + x.total }; }, { count: 0, total: 0 });

  /* REQ-0017 R-18:簽到。今天還沒簽到 → streak 加 1(上限 7)、checkedToday 設 true,回傳 { done: true };已簽到 → 什麼都不做,回傳 { done: false }。
     不改任何餘額、不發通知、不出提示(由 features/rewards.js 負責) */
  const CHECKIN_MAX_DAYS = 7;
  const checkedToday = () => !!(UI.state && UI.state.checkedToday);
  const checkin = () => {
    if (checkedToday()) return { done: false };
    UI.state.streak = Math.min(CHECKIN_MAX_DAYS, (Number(UI.state.streak) || 0) + 1);
    UI.state.checkedToday = true;
    return { done: true };
  };
  /* R-20:入口數量 = 可領取筆數 + (今天還沒簽到 ? 1 : 0) */
  const pendingCount = () => claimableCount() + (checkedToday() ? 0 : 1);

  /* R-01~R-07:抽屜清單(單一清單,每筆自帶畫面要用的文字,面板檔只負責畫)。排序固定:
     可領取 → 簽到(未簽時)→ 進行中的 VIP 獎勵 → 進行中的活動進度 → 簽到(已簽時)。簽到列永遠剛好一條。
     kind:claim(可領取)、checkin、vip_progress、promo_progress */
  const amountText = (r) => `${UI.money.number(r.amount, r.currency_code)} ${r.currency_code}`;
  const checkinRow = () => ({ kind: 'checkin', title: UI.t('rewards.checkin.title', '每日簽到'), desc: UI.t('rewards.checkin.streak', '連續 {n} 天', { n: Number(UI.state && UI.state.streak) || 0 }), done: checkedToday() });
  const rows = () => {
    const claimRows = claimableList().map((r) => ({ kind: 'claim', content_id: r.content_id, title: r.title, desc: r.desc, meta: amountText(r), amount: r.amount, currency_code: r.currency_code }));
    /* R-05:進行中 VIP 獎勵的比例 = VIP 頁進度條的同一個數字(升級進度);summary 回 null 時 0 */
    const vs = UI.vip.summary(MOCK.member && MOCK.member.vip);
    const vipPercent = vs ? vs.percent : 0;
    const vipRows = inProgressList().map((r) => ({ kind: 'vip_progress', content_id: r.content_id, title: r.title, desc: r.desc, percent: vipPercent, text: `${vipPercent}%` }));
    const promoRows = progressList().map((c) => ({ kind: 'promo_progress', content_id: c.content_id, title: c.title, desc: c.label, percent: c.percent, text: c.text, href: c.href }));
    const c = checkinRow();
    return c.done ? [...claimRows, ...vipRows, ...promoRows, c] : [...claimRows, c, ...vipRows, ...promoRows];
  };

  UI.rewards = { claimableList, claimableCount, inProgressList, progressList, claim, claimAll, percent, progressText, rows, checkin, pendingCount };
})();
