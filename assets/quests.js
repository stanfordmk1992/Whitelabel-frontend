/* 工具:Quests — 挑戰任務的資料與期別(REQ-0067;只管資料與期別,不碰餘額:任務獎勵的領取與入帳只在 assets/rewards.js)。
   任務定義 MOCK.quests(後台可配置)、會員本期進度 MOCK.quest_progress({ quest_id, current, status, period_key })。
   期別(67-R-04):每日 = 「今天」的日期 YYYY-MM-DD,每週 = 該日所在週的週一日期;「今天」取 UI.rewards.demoDate()(簽到那一份,含「模擬隔日」的天數位移),沒有 UI.rewards 的環境用 UI.vip.clock()。
   讀取(read):沒有該任務的進度、或 period_key 不等於目前期別 → 重建為 current 0、in_progress(舊期別沒領的作廢);重建只發生在這裡。舊期別的 status 是 claimable 時回傳 expired: true(領取端回 REWARD_EXPIRED)。
   狀態(67-R-05):in_progress → 達標改 claimable(current 不超過 target)→ 領取後 claimed(由 assets/rewards.js 改)。
   模擬進度(67-R-06):每個 in_progress 任務 current 加 demo_step(UI.money.add,十進位精確),達標者改 claimable。
   每次呼叫才讀資料、不快取。載入順序:dom.js(UI.t)、data/mock.js、assets/money.js、assets/vip.js 之後(UI.rewards 在執行時才取用,載入順序不限)。 */
(function () {
  window.UI = window.UI || {};
  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
  const pad2 = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const defs = () => (MOCK.quests || []);
  const store = () => (MOCK.quest_progress = MOCK.quest_progress || []);

  /* 「今天」:優先取簽到那一份(UI.rewards.demoDate);否則裝置當地日期 */
  const today = () => {
    if (UI.rewards && typeof UI.rewards.demoDate === 'function') return UI.rewards.demoDate();
    const n = UI.vip && UI.vip.clock ? UI.vip.clock() : new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  };
  /* 期別鍵:daily = 當天;weekly = 該週週一(週一為一週的第一天) */
  const periodKey = (period) => {
    const d = today();
    if (period === 'weekly') return ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
    return ymd(d);
  };
  const defOf = (id) => defs().find((q) => q.quest_id === id) || null;

  /* 讀取一個任務的本期進度;任務不存在回 null。舊期別或沒有紀錄 → 重建(就地換成新的一筆,順序不變);回傳 { def, row, expired } */
  const read = (id) => {
    const def = defOf(id);
    if (!def) return null;
    const key = periodKey(def.quest_period), rows = store(), at = rows.findIndex((r) => r.quest_id === id);
    let row = at >= 0 ? rows[at] : null, expired = false;
    if (!row || row.period_key !== key) {
      expired = !!row && row.status === 'claimable';
      const fresh = { quest_id: id, current: 0, status: 'in_progress', period_key: key };
      if (at >= 0) rows[at] = fresh; else rows.push(fresh);
      row = fresh;
    }
    return { def, row, expired };
  };
  /* 某期別(daily / weekly,沒給 = 全部)的任務,依定義順序,每項附本期進度 */
  const list = (period) => defs().filter((q) => !period || q.quest_period === period).map((q) => read(q.quest_id));
  /* 畫面用:會員 = 本期進度(list);訪客 = 都是 current 0、in_progress(不讀也不重建進度) */
  const view = (period) => (UI.state && UI.state.loggedIn ? list(period)
    : defs().filter((q) => !period || q.quest_period === period).map((def) => ({ def, row: { quest_id: def.quest_id, current: 0, status: 'in_progress', period_key: periodKey(def.quest_period) } })));
  /* 已完成 = 已達標(claimable)或已領取(claimed) */
  const isDone = (row) => !!row && (row.status === 'claimable' || row.status === 'claimed');
  const summary = (period) => { const l = view(period); return { done: l.filter((x) => isDone(x.row)).length, total: l.length }; };
  /* 可領取的任務(照定義順序),獎勵面板用;每項 { def, row } */
  const claimable = () => list().filter((x) => x.row.status === 'claimable').map(({ def, row }) => ({ def, row }));

  /* 進度文字:「已完成」「已領取」或 current / target unit(千分位,同活動進度的數字格式) */
  const fmt = (n) => (isNum(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '0');
  const percent = (def, row) => (isNum(row.current) && isNum(def.target) && def.target > 0 ? Math.max(0, Math.min(100, row.current / def.target * 100)) : 0);
  const progressText = (def, row) => (row.status === 'claimed' ? UI.t('rewards.claimedtag', '已領取') : isDone(row) ? UI.t('kyc.done', '已完成')
    : `${fmt(row.current)} / ${fmt(def.target)}${def.unit ? ` ${UI.td(def.unit)}` : ''}`);

  /* 模擬進度:所有 in_progress 任務各加 demo_step(不超過 target),達標者改 claimable;回傳變動的任務數 */
  const simulate = () => {
    let n = 0;
    list().forEach(({ def, row }) => {
      if (row.status !== 'in_progress') return;
      const sum = UI.money.add(Number(row.current) || 0, Number(def.demo_step) || 0);
      row.current = sum >= def.target ? def.target : sum;
      if (row.current >= def.target) row.status = 'claimable';
      n += 1;
    });
    return n;
  };

  UI.quests = { periodKey, read, list, view, isDone, summary, claimable, percent, progressText, simulate };
})();
