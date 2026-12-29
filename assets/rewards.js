/* 工具:Rewards — 獎勵面板的資料與計算(REQ-0011;只算不畫,唯一的副作用是領取 claim / claimAll)。
   來源有兩種:VIP 獎勵(MOCK.vipRewards,領取一律轉呼叫 UI.vip.claim,本檔不直接改它的狀態與餘額)與活動獎勵(MOCK.promo_progress)。
   能不能領只看資料的 status,不用 current、target 推算(R-23)。每次呼叫才讀資料、不快取。
   不列入:content_id 對不到 MOCK.promos 的活動進度;狀態 claimable 但會員沒有該幣種錢包的活動獎勵(R-14)。
   領取不檢查登入、不發通知、不出提示,由呼叫端(features/rewards.js)負責。規則見 specs/REQ-0011.md 第 9 章。
   REQ-0017 加:rows(抽屜單一清單)、checkin(簽到)、pendingCount(入口數量);規則見 specs/REQ-0017.md 第 9 章。
   REQ-0078 加:領獎期限(逾期的獎勵不列、不計、不能領;時間一律來自 UI.vip.clock())、領取失敗代碼、簽到給經驗與本月天數、簽到額外獎勵、模擬隔日。規則見 specs/REQ-0078.md 第 4 章。
   REQ-0079 R-07、R-08:活動獎勵的領獎期限 = 活動的 claim_end_at(階段由 UI.promos.phase 推得,時間同樣來自 UI.vip.clock())。活動階段是 removed(今天大於領取期限)時:可領取清單、入口數量、面板都不列不計,
   領取在改任何餘額或狀態之前回 REWARD_EXPIRED;期限當天仍可領。進行中的進度在活動 ended 或 removed 後不列;claimable 的獎勵在 ended 期間照列照領。
   REQ-0067:可領取清單在活動獎勵之後加任務獎勵(UI.quests,assets/quests.js);任務領取與入帳只在本檔(claimQuest);demoDate 導出簽到那一份的「今天」(UI.quests 的期別用)。規則見 specs/REQ-0065.md。
   載入順序:dom.js(UI.t)、data/mock.js、assets/money.js、assets/vip.js 之後(UI.promos 在執行時才取用,載入順序不限)。 */
(function () {
  window.UI = window.UI || {};
  const progressRows = () => MOCK.promo_progress || [];
  const promoOf = (id) => (MOCK.promos || []).find((p) => p.content_id === id) || null;
  const walletOf = (code) => (UI.state && UI.state.wallets && UI.state.wallets[code]) || null;
  /* REQ-0079:對應的活動現在是什麼階段;沒有 UI.promos(部分自動測試只載入本檔)或對不到活動時回 null */
  const phaseOf = (id) => { const p = promoOf(id); return p && UI.promos && UI.promos.phase ? UI.promos.phase(p) : null; };
  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

  /* R-12:進度比例 0~100;target 不是正數或數值不是數字時是 0 */
  const percent = (current, target) => (isNum(current) && isNum(target) && target > 0 ? Math.max(0, Math.min(100, current / target * 100)) : 0);
  /* R-12:千分位;整數不帶小數,非整數最多 2 位小數 */
  const fmt = (n) => (isNum(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '0');
  const progressText = (current, target, unit) => `${fmt(current)} / ${fmt(target)}${unit ? ` ${UI.td(unit)}` : ''}`;

  /* R-06:可領取清單,先 VIP 獎勵(照資料順序),再活動獎勵(照資料順序);統一成 { source, content_id, title, desc, amount, currency_code } */
  const vipItem = (r) => ({ source: 'vip', content_id: r.content_id, title: UI.td(r.title), desc: UI.vip.rewardDesc(r, { noDeadline: true }), amount: r.amount, currency_code: r.currency_code });
  const promoItem = (r, promo) => ({ source: 'promo', content_id: r.content_id, title: UI.td(promo.title), desc: UI.t('rewards.reached', '{metric}已達標', { metric: UI.td(r.metric_label) }), amount: r.reward_amount, currency_code: r.currency_code });
  const claimablePromos = () => progressRows().filter((r) => r.status === 'claimable' && promoOf(r.content_id) && walletOf(r.currency_code) && phaseOf(r.content_id) !== 'removed');
  /* REQ-0067 67-R-09:任務獎勵(UI.quests 的 claimable 項,沒有 UI.quests 時當沒有任務;須有該幣種錢包才列),排在活動獎勵之後 */
  const questItem = ({ def }) => ({ source: 'quest', content_id: def.quest_id, title: UI.td(def.title), desc: UI.t('rewards.quest.reached', '{metric}已完成', { metric: UI.td(def.metric_label) }), amount: def.reward_amount, currency_code: def.currency_code });
  const claimableQuests = () => (UI.quests && UI.quests.claimable ? UI.quests.claimable().filter(({ def }) => walletOf(def.currency_code)) : []);
  const claimableList = (now) => [
    ...UI.vip.claimable(now).map(vipItem),
    ...claimablePromos().map((r) => promoItem(r, promoOf(r.content_id))),
    ...claimableQuests().map(questItem),
  ];
  /* R-03:入口數量 = 可領取清單的筆數 */
  const claimableCount = (now) => claimableList(now).length;

  /* R-10:進行中的 VIP 獎勵(照資料順序,已逾期的不列);說明與 VIP 頁「我的獎勵」進行中那一列相同。簽到額外獎勵(有 days)另帶 days */
  const inProgressList = (now) => (MOCK.vipRewards || []).filter((r) => r.status === 'in_progress' && !UI.vip.expired(r.end_at, now))
    .map((r) => ({ source: 'vip', content_id: r.content_id, title: UI.td(r.title), desc: UI.vip.rewardDesc(r), amount: r.amount, currency_code: r.currency_code, days: r.days }));

  /* R-11:活動進度(狀態 in_progress,對得到活動);只含畫卡需要的四樣加連結,不含獎勵金額與到期日 */
  const progressList = () => progressRows().filter((r) => r.status === 'in_progress' && promoOf(r.content_id) && phaseOf(r.content_id) !== 'ended' && phaseOf(r.content_id) !== 'removed')
    .map((r) => ({ content_id: r.content_id, title: UI.td(promoOf(r.content_id).title), label: UI.td(r.metric_label),
      percent: percent(r.current, r.target), text: progressText(r.current, r.target, r.unit), href: `#/promos/${r.content_id}` }));

  /* R-19、R-20:活動獎勵只有 claimable 且對得到活動、有該幣種錢包才能領;領後 claimed,金額依 turnover_multiple 進真實餘額(cash,倍數 0)或彩金(bonus,倍數大於 0,REQ-0086),不加出金流水要求、不加經驗。
     失敗回傳 { count: 0, total: 0, error_code }:已領取 REWARD_ALREADY_CLAIMED(優先)、活動已過領取期限 REWARD_EXPIRED(REQ-0079 R-07,在改任何餘額與狀態之前判斷)、其餘 REWARD_NOT_CLAIMABLE */
  const claimPromo = (r) => {
    const w = r && promoOf(r.content_id) && walletOf(r.currency_code);
    if (r && r.status === 'claimed') return { count: 0, total: 0, error_code: 'REWARD_ALREADY_CLAIMED' };
    if (r && (r.status === 'claimable' || r.status === 'in_progress') && phaseOf(r.content_id) === 'removed') return { count: 0, total: 0, error_code: 'REWARD_EXPIRED' };
    if (!r || r.status !== 'claimable' || !w) return { count: 0, total: 0, error_code: 'REWARD_NOT_CLAIMABLE' };
    r.status = 'claimed';
    /* REQ-0086:同 VIP 獎勵,倍數大於 0 先進彩金並建鎖定中的派發紀錄;獎勵的金額欄是 reward_amount,交給 UI.bonus 時寫成 amount */
    const g = UI.bonus.grant({ content_id: r.content_id, currency_code: r.currency_code, amount: r.reward_amount }, r.turnover_multiple);
    if (!g) w.cash = UI.money.add(w.cash, r.reward_amount);
    return g ? { count: 1, total: r.reward_amount, grant_id: g.grant_id } : { count: 1, total: r.reward_amount };
  };
  /* REQ-0067 67-R-10:任務獎勵領取,做法與錯誤順序同 claimPromo:已領取 REWARD_ALREADY_CLAIMED(優先)→ 舊期別的 claimable REWARD_EXPIRED(UI.quests.read 已作廢重建)→ 其餘不可領(未達標、沒有該幣種錢包)REWARD_NOT_CLAIMABLE;三種都不改餘額與狀態。
     成功先把 status 改 claimed(防重複領),再 UI.bonus.grant;回 null(倍數 0 或無效)→ 金額以 UI.money.add 加進該幣種 cash;不加出金流水要求、不加經驗、不寫交易紀錄。任務入帳只在本檔這一處,assets/quests.js 只管資料與期別 */
  const claimQuest = ({ def, row, expired }) => {
    const w = walletOf(def.currency_code);
    if (row.status === 'claimed') return { count: 0, total: 0, error_code: 'REWARD_ALREADY_CLAIMED' };
    if (expired) return { count: 0, total: 0, error_code: 'REWARD_EXPIRED' };
    if (row.status !== 'claimable' || !w) return { count: 0, total: 0, error_code: 'REWARD_NOT_CLAIMABLE' };
    row.status = 'claimed';
    const g = UI.bonus.grant({ content_id: def.quest_id, currency_code: def.currency_code, amount: def.reward_amount }, def.turnover_multiple);
    if (!g) w.cash = UI.money.add(w.cash, def.reward_amount);
    return g ? { count: 1, total: def.reward_amount, grant_id: g.grant_id } : { count: 1, total: def.reward_amount };
  };
  /* REQ-0086 R-04:由 content_id 回查獎勵標題(VIP 獎勵、活動或任務,翻譯後);查不到回 null(UI.bonus.titleOf 用);REQ-0067 67-R-11:加任務分支 */
  const titleOf = (id) => {
    const v = (MOCK.vipRewards || []).find((r) => r.content_id === id), p = promoOf(id), q = (MOCK.quests || []).find((x) => x.quest_id === id);
    return v ? UI.td(v.title) : p ? UI.td(p.title) : q ? UI.td(q.title) : null;
  };
  /* 單筆領取:VIP 獎勵轉呼叫 UI.vip.claim;任務(REQ-0067)走 claimQuest;成功 { count: 1, total, exp_amount? },失敗 { count: 0, total: 0, error_code } */
  const claim = (contentId, now) => {
    if ((MOCK.vipRewards || []).some((r) => r.content_id === contentId)) return UI.vip.claim(contentId, now);
    const q = UI.quests && UI.quests.read ? UI.quests.read(contentId) : null;
    if (q) return claimQuest(q);
    return claimPromo(progressRows().find((r) => r.content_id === contentId));
  };
  /* R-07、R-26:全部領取 = 照可領取清單的順序逐筆領;回傳 { count, total, items }(items 逐筆:content_id、title、amount、currency_code,有額外經驗時 exp_amount) */
  const claimAll = (now) => claimableList(now).reduce((acc, it) => {
    const x = claim(it.content_id, now); if (!x.count) return acc;
    const item = { content_id: it.content_id, title: it.title, amount: it.amount, currency_code: it.currency_code };
    if (x.exp_amount) item.exp_amount = x.exp_amount;
    return { count: acc.count + 1, total: UI.money.add(acc.total, x.total), items: [...acc.items, item] };
  }, { count: 0, total: 0, items: [] });

  /* REQ-0078 R-06~R-09:簽到。「本月簽到天數」= UI.state.streak(不設上限),簽到日期 = 裝置當地日期加 UI.state.checkin_day_offset 天(只影響簽到,不影響領獎期限)。
     簽到成功:天數加 1、checkedToday 設 true、member.vip.exp 與 exp_sources.checkin 各加 UI.vip.CHECKIN_DAILY_EXP(不重算升降級);
     本月天數這次跨過某檔的 days 門檻、而該檔還在進行中 → 改為 claimable、end_at 設為簽到日期當月最後一天。
     回傳 { done: true, streak(簽到後的本月天數), exp(本次加的經驗), unlocked(這次變成可領取的 content_id 陣列) };今天已簽到 → { done: false, error_code: 'CHECKIN_ALREADY_DONE' }。
     不改餘額、不發通知、不出提示(由 features/rewards.js 負責) */
  const checkedToday = () => !!(UI.state && UI.state.checkedToday);
  const checkinDate = () => { const n = UI.vip.clock(), off = Math.trunc(Number(UI.state && UI.state.checkin_day_offset)) || 0; return new Date(n.getFullYear(), n.getMonth(), n.getDate() + off); };
  const checkinRewards = () => (MOCK.vipRewards || []).filter((r) => r.days > 0);
  const checkin = () => {
    if (checkedToday()) return { done: false, error_code: 'CHECKIN_ALREADY_DONE' };
    const before = Number(UI.state.streak) || 0, after = before + 1;
    UI.state.streak = after;
    UI.state.checkedToday = true;
    const exp = UI.vip.CHECKIN_DAILY_EXP, vip = MOCK.member && MOCK.member.vip;
    if (vip) {
      vip.exp = (Number(vip.exp) || 0) + exp;
      vip.exp_sources = vip.exp_sources || {};
      vip.exp_sources.checkin = (Number(vip.exp_sources.checkin) || 0) + exp;
    }
    const d = checkinDate(), last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const unlocked = checkinRewards().filter((r) => r.status === 'in_progress' && before < r.days && after >= r.days).map((r) => {
      r.status = 'claimable'; r.end_at = UI.vip.today(last); return r.content_id;
    });
    return { done: true, streak: after, exp, unlocked };
  };
  /* R-09:模擬隔日(示範控制,正式環境沒有):往後推幾天加 1、清掉今天已簽到。簽到日期的年月和按之前不同 → 本月簽到天數歸 0、簽到額外獎勵不論狀態都回到進行中並清掉 end_at(沒領的作廢)。
     同月內不改本月天數與獎勵狀態;未登入不動資料(回 { done: false })。回傳 { done: true, offset, monthChanged } */
  const nextDay = () => {
    if (!(UI.state && UI.state.loggedIn)) return { done: false };
    const month = (d) => d.getFullYear() * 12 + d.getMonth();
    const was = month(checkinDate());
    UI.state.checkin_day_offset = (Math.trunc(Number(UI.state.checkin_day_offset)) || 0) + 1;
    UI.state.checkedToday = false;
    const monthChanged = month(checkinDate()) !== was;
    if (monthChanged) {
      UI.state.streak = 0;
      checkinRewards().forEach((r) => { r.status = 'in_progress'; delete r.end_at; });
    }
    return { done: true, offset: UI.state.checkin_day_offset, monthChanged };
  };
  /* R-20:入口數量 = 可領取筆數 + (今天還沒簽到 ? 1 : 0) */
  const pendingCount = (now) => claimableCount(now) + (checkedToday() ? 0 : 1);

  /* R-01~R-07:抽屜清單(單一清單,每筆自帶畫面要用的文字,面板檔只負責畫)。排序固定:
     可領取 → 簽到(未簽時)→ 進行中的 VIP 獎勵 → 進行中的活動進度 → 簽到(已簽時)。簽到列永遠剛好一條。
     kind:claim(可領取)、checkin、vip_progress、checkin_progress(簽到額外獎勵還沒達成,進度 = 本月天數 ÷ 門檻)、promo_progress */
  const amountText = (r) => `${UI.money.number(r.amount, r.currency_code)} ${r.currency_code}`;
  const checkinRow = () => ({ kind: 'checkin', title: UI.t('rewards.checkin.title', '每日簽到'), desc: UI.t('rewards.checkin.streak', '本月已簽到 {n} 天', { n: Number(UI.state && UI.state.streak) || 0 }), done: checkedToday() });
  const rows = (now) => {
    const claimRows = claimableList(now).map((r) => ({ kind: 'claim', content_id: r.content_id, title: r.title, desc: r.desc, meta: amountText(r), amount: r.amount, currency_code: r.currency_code }));
    /* R-05:進行中 VIP 獎勵的比例 = VIP 頁進度條的同一個數字(升級進度);summary 回 null 時 0 */
    const vs = UI.vip.summary(MOCK.member && MOCK.member.vip);
    const vipPercent = vs ? vs.percent : 0;
    const streak = Number(UI.state && UI.state.streak) || 0;
    const vipRows = inProgressList(now).map((r) => {
      if (!(r.days > 0)) return { kind: 'vip_progress', content_id: r.content_id, title: r.title, desc: r.desc, percent: vipPercent, text: `${vipPercent}%` };
      const pct = Math.floor(percent(streak, r.days)); /* REQ-0078 R-07:簽到額外獎勵的進度 = 本月簽到天數 ÷ 門檻,不是 VIP 升級進度 */
      return { kind: 'checkin_progress', content_id: r.content_id, title: r.title, desc: UI.t('rewards.checkin.progress', '本月簽到 {n}/{days} 天', { n: streak, days: r.days }), percent: pct, text: `${pct}%` };
    });
    const promoRows = progressList().map((c) => ({ kind: 'promo_progress', content_id: c.content_id, title: c.title, desc: c.label, percent: c.percent, text: c.text, href: c.href }));
    const c = checkinRow();
    return c.done ? [...claimRows, ...vipRows, ...promoRows, c] : [...claimRows, c, ...vipRows, ...promoRows];
  };

  UI.rewards = { demoDate: checkinDate, claimableList, claimableCount, inProgressList, progressList, claim, claimAll, titleOf, percent, progressText, rows, checkin, nextDay, pendingCount };
})();
