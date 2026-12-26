/* 工具:Vip — VIP 等級的計算與格式化(純函式,只算不畫;唯一例外:領取 claim / claimAll 會改獎勵狀態與錢包餘額,見 REQ-0004)。等級與設定讀自 MOCK.vipLevels、MOCK.vipConfig:
   每次呼叫才讀、不在載入時快取,等級數與數值全由資料決定,程式不寫死任何等級數或門檻。
   與時間有關的函式一律以參數接收「現在時間」,時間都以裝置當地時間計(不帶時區)。
   載入順序:dom.js(UI.t)、data/mock.js 之後;所有要顯示的文字都在函式內才取(不在載入時求值),切換語言後下一次呼叫就是新語言。
   經驗規則見 specs/REQ-0003.md 第 9 章 R-01~R-11。 */
(function () {
  window.UI = window.UI || {};
  const levels = () => MOCK.vipLevels || [];
  const cfg = () => MOCK.vipConfig || {};
  const r2 = (n) => Math.round(n * 100) / 100; /* 經驗值先算到小數 2 位(四捨五入) */
  const idx = (no) => levels().findIndex((l) => l.vip_level === no);
  const at = (no) => levels()[idx(no)] || null;
  const upper = (no) => { const i = idx(no); return i < 0 ? null : levels()[i + 1] || null; };
  const isLowest = (no) => idx(no) === 0;
  const isTop = (no) => { const i = idx(no); return i >= 0 && i === levels().length - 1; };
  const nameOf = (lv) => (lv ? lv.name || `VIP${lv.vip_level}` : '');
  /* 進度條長度:有下一級用下一級的 exp_need,最高級用本級的 exp_need(保級用) */
  const barMax = (no) => { const lv = at(no); if (!lv) return 0; const up = upper(no); return up ? up.exp_need : lv.exp_need; };

  const fmtExp = (n) => Math.round(n).toLocaleString('en-US');
  const fmtNum = (n) => String(Number(Number(n).toFixed(4))); /* 去掉尾端的 0 */
  const fmtRate = (n) => `1:${fmtNum(n)}`;
  const fmtPct = (n) => `${fmtNum(n)}%`;
  const ratioPct = (ratio) => `${fmtNum(r2(ratio * 100))}%`;

  /* R-02:先乘後除避免浮點誤差,最大 100(未滿不得顯示 100%) */
  const expPercent = (exp, need) => (need > 0 ? Math.max(0, Math.min(100, Math.floor(exp * 100 / need))) : 0);
  /* R-03:保級線 = 本級 exp_need × keep_ratio;最低級沒有 */
  const keepLine = (no) => { const lv = at(no); return !lv || isLowest(no) ? null : r2(lv.exp_need * cfg().keep_ratio); };
  const keepState = (exp, no) => {
    const line = keepLine(no); if (line == null) return null;
    const reached = exp >= line;
    return { line, reached, short: reached ? 0 : Math.ceil(r2(line - exp)) };
  };
  const keepMarkPct = (no) => { const line = keepLine(no), max = barMax(no); return line == null || !(max > 0) ? null : r2(Math.min(100, line * 100 / max)); };

  /* R-04:參加活動、簽到、邀請的點數與連續簽到加成;基數 = 下一級的 exp_need,最高級用本級的 */
  const points = (no) => {
    const lv = at(no); if (!lv) return null;
    const base = barMax(no);
    const calc = (pct) => { const raw = r2(base * pct / 100); return { raw, shown: Math.round(raw), pct }; };
    return { base, join: calc(lv.promo_join_pct), checkin: calc(lv.checkin_pct), invite: calc(lv.invite_pct),
      streak: (cfg().checkin_streak_bonus || []).map((b) => ({ days: b.days, ...calc(b.pct) })) };
  };

  /* R-08:會員的等級卡狀態;訪客(member 等級為 null/undefined)沒有狀態 */
  const status = (no, memberLevel) => {
    if (memberLevel == null || !at(no)) return null;
    return no < memberLevel ? 'unlocked' : no === memberLevel ? 'current' : 'locked';
  };

  /* R-09:與上一級相比有變動的項目(保級線與換算後的點數不比較);最低級為起始等級 */
  const diffFields = () => [
    { key: 'exp_need', label: UI.t('vip.card.expneed', '升到本級所需經驗'), fmt: fmtExp },
    { key: 'turnover_rate', label: UI.t('vip.diff.turnover', '流水倍率'), fmt: fmtRate },
    { key: 'promo_turnover_rate', label: UI.t('vip.diff.promoturnover', '活動流水倍率'), fmt: fmtRate },
    { key: 'promo_join_pct', label: UI.t('vip.diff.join', '參加活動百分比'), fmt: fmtPct },
    { key: 'checkin_pct', label: UI.t('vip.diff.checkin', '簽到百分比'), fmt: fmtPct },
    { key: 'invite_pct', label: UI.t('vip.diff.invite', '邀請百分比'), fmt: fmtPct },
  ];
  const diff = (no) => {
    const i = idx(no); if (i < 0) return null;
    if (i === 0) return { start: true, items: [] };
    const cur = levels()[i], prev = levels()[i - 1];
    return { start: false, items: diffFields().filter((f) => cur[f.key] !== prev[f.key])
      .map((f) => ({ key: f.key, label: f.label, from: f.fmt(prev[f.key]), to: f.fmt(cur[f.key]) })) };
  };

  /* R-07:期末 = period_start_at 日期加 period_days 天(時分秒不變);已到或已過期末就再往後加,直到期末在現在之後 */
  const parseLocal = (str) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(String(str || ''));
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : null;
  };
  const periodDays = (d) => { const n = Math.floor(Number(d)); return Number.isFinite(n) ? Math.max(1, Math.min(90, n)) : 30; };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes(), d.getSeconds());
  const periodEnd = (startStr, days, now) => {
    const start = parseLocal(startStr); if (!start) return null;
    const n = periodDays(days);
    let end = addDays(start, n);
    while (end.getTime() <= now.getTime()) end = addDays(end, n);
    return end;
  };
  /* 會員的結算期末;最低級沒有結算週期,回 null */
  const settleEnd = (vip, now) => (!vip || isLowest(vip.level) || !at(vip.level) ? null : periodEnd(vip.period_start_at, cfg().period_days, now));
  /* 剩餘滿 24 小時顯示「剩餘 N 天」(N 無條件捨去);不足 24 小時顯示 HH:MM:SS */
  const formatRemain = (ms) => {
    const sec = Math.max(0, Math.floor(ms / 1000));
    if (sec >= 86400) return UI.t('vip.remain', '剩餘 {days} 天', { days: Math.floor(sec / 86400) });
    const p = (n) => String(n).padStart(2, '0');
    return `${p(Math.floor(sec / 3600))}:${p(Math.floor(sec % 3600 / 60))}:${p(sec % 60)}`;
  };

  /* 清單連接(不對外):兩兩用 list.join 接起來;空清單回空字串、單項回該項 */
  const joinList = (arr) => arr.reduce((acc, x, i) => (i === 0 ? x : UI.t('list.join', '{a}、{b}', { a: acc, b: x })), '');

  /* FP-10:規則說明(字串陣列);比例、天數與邀請門檻全部帶入設定 */
  const rules = () => {
    const c = cfg(), lv = levels(), cur = c.base_currency || 'USDT';
    const demote = joinList((c.demote_keep_ratios || []).map((r, i, a) => UI.t('vip.rule.demote.item', '{when}{keep}', {
      when: i === 0 ? UI.t('vip.rule.demote.first', '第 1 次') : i === a.length - 1 ? UI.t('vip.rule.demote.last', '連續第 {n} 次起', { n: i + 1 }) : UI.t('vip.rule.demote.mid', '連續第 {n} 次', { n: i + 1 }),
      keep: r === 0 ? UI.t('vip.rule.demote.zero', '歸零') : UI.t('vip.rule.demote.keep', '保留 {ratio}', { ratio: ratioPct(r) }),
    })));
    const streak = c.checkin_streak_bonus || [];
    const decay = c.settle_decay || 0;
    return [
      UI.t('vip.rule.source', '經驗來源:每 1 {cur} 有效投注流水依各級「流水倍率」換算經驗;參加活動、簽到、邀請好友依各級卡片所列百分比,以升到下一級所需經驗為基數計算(最高級用本級所需經驗)。', { cur }),
      streak.length ? UI.t('vip.rule.streak', '連續簽到滿 {days} 天,另得基數的 {pcts}。', { days: joinList(streak.map((b) => b.days)), pcts: joinList(streak.map((b) => fmtPct(b.pct))) }) : null,
      UI.t('vip.rule.invite', '邀請好友:每位被邀請人只獎勵一次;被邀請人累積流水達 {turnover} {cur}、累積充值達 {deposit} {cur}(兩者都要達到)才算邀請成功,邀請人數沒有上限。', { turnover: fmtExp(c.invite_valid_turnover), cur, deposit: fmtExp(c.invite_valid_deposit) }),
      UI.t('vip.rule.upgrade', '升級:經驗滿即升級,超出的部分帶入新等級,可連升多級。'),
      UI.t('vip.rule.settle', '結算:每 {days} 天結算一次(以會員自己的週期計),升級時重新起算一期。', { days: periodDays(c.period_days) }),
      UI.t('vip.rule.keep', '期滿達保級線(本級升級所需經驗的 {ratio}):等級延續,{after},下一期重新累積。', { ratio: ratioPct(c.keep_ratio),
        after: decay === 0 ? UI.t('vip.rule.keep.zero', '經驗歸零') : UI.t('vip.rule.keep.part', '保留 {ratio} 經驗', { ratio: ratioPct(decay) }) }),
      UI.t('vip.rule.demote', '期滿未達保級線:降一級,每次最多降一級;保留的經驗依連續降級次數遞減——{list};保級成功或升級後,連續次數重新計算。降級後要回到原等級,須重新達到該等級的升級要求。', { list: demote }),
      lv.length ? UI.t('vip.rule.lowest', '{name} 是最低等級,不會降級,沒有結算週期,經驗一直累積到升級。', { name: nameOf(lv[0]) }) : null,
      UI.t('vip.rule.currency', '幣種:以 {cur} 為基準,其他幣種依即時匯率換算為 {cur} 後計算。', { cur }),
    ].filter(Boolean);
  };

  /* 供畫面使用的會員摘要:等級、進度、保級、期末與來源小計(沒有資料時回 null) */
  const summary = (vip, now) => {
    const lv = vip && at(vip.level); if (!lv) return null;
    const up = upper(vip.level), max = barMax(vip.level), src = vip.exp_sources || {};
    return { level: lv, name: nameOf(lv), exp: vip.exp, up, max, top: !up, lowest: isLowest(vip.level),
      percent: expPercent(vip.exp, max), keep: keepState(vip.exp, vip.level), markPct: keepMarkPct(vip.level),
      end: settleEnd(vip, now || new Date()), sources: src, sourcesTotal: Object.values(src).reduce((s, n) => s + n, 0) };
  };
  const claimable = () => (MOCK.vipRewards || []).filter((r) => r.status === 'claimable');

  /* 領取(REQ-0004 R-01、R-02;領取邏輯全站只有這一份):只有 claimable 的獎勵可領;領取後狀態變 claimed,金額加到該幣種的真實餘額(cash),
     彩金與其他幣種不變、不新增流水要求。回傳 { count, total }(領了幾筆、金額合計)。不檢查登入、不發通知、不出提示,由呼叫端負責 */
  const claimOne = (r) => {
    const w = r && UI.state && UI.state.wallets && UI.state.wallets[r.currency_code];
    if (!r || r.status !== 'claimable' || !w) return { count: 0, total: 0 };
    r.status = 'claimed';
    w.cash += r.amount;
    return { count: 1, total: r.amount };
  };
  const claim = (contentId) => claimOne((MOCK.vipRewards || []).find((r) => r.content_id === contentId));
  const claimAll = () => claimable().reduce((acc, r) => { const x = claimOne(r); return { count: acc.count + x.count, total: acc.total + x.total }; }, { count: 0, total: 0 });
  /* 入口上的可領取數量文字(R-05):0 → 空字串;1~9 → 數字;10 以上 → 9+ */
  const claimBadge = (n) => (n > 9 ? '9+' : n > 0 ? String(n) : '');

  UI.vip = { levels, config: cfg, at, upper, isLowest, isTop, name: nameOf, barMax, expPercent, keepLine, keepState, keepMarkPct,
    points, status, diff, parseLocal, periodEnd, settleEnd, formatRemain, rules, summary, claimable, claim, claimAll, claimBadge,
    formatExp: fmtExp, formatRate: fmtRate, formatPct: fmtPct };
})();
