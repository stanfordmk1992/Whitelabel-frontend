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
  const periodDays = (d) => { const n = Math.floor(Number(d)); return Number.isFinite(n) && n >= 1 ? Math.min(90, n) : 30; };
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
    const streak = [...new Set(rewards().filter((r) => r.days > 0).map((r) => r.days))].sort((x, y) => x - y); /* REQ-0078 R-10:天數讀簽到額外獎勵的 days */
    const decay = c.settle_decay || 0;
    return [
      UI.t('vip.rule.source', '經驗來源:有效投注流水、存款、參加活動、簽到、邀請好友都能累積經驗;各項的換算比例由平台設定。'),
      streak.length ? UI.t('vip.rule.streak', '每天簽到得 {exp} 點經驗;本月簽到滿 {days} 天,另得額外獎勵與經驗。', { exp: CHECKIN_DAILY_EXP, days: joinList(streak) }) : null,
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

  /* REQ-0054 R-08:特權面板與等級卡用的資料。權益的名稱與說明是介面文字(字典 vip.perk.<代碼>.name/.desc,提升用 .upname/.updesc);
     每個 UI.t 都寫成字面量、在函式內呼叫(載入時不呼叫、切換語言後下一次就是新語言)。圖標路徑由代碼決定:assets/vip/perk-<代碼>.svg(R-07) */
  const perkTexts = () => ({
    basic_support: { name: UI.t('vip.perk.basic_support.name', '基礎客服'), desc: UI.t('vip.perk.basic_support.desc', '線上客服協助處理帳戶與遊戲問題') },
    birthday_sms: { name: UI.t('vip.perk.birthday_sms.name', '生日簡訊祝福'), desc: UI.t('vip.perk.birthday_sms.desc', '生日當天收到專屬祝福簡訊') },
    weekly_rebate: { name: UI.t('vip.perk.weekly_rebate.name', '每週回饋'), desc: UI.t('vip.perk.weekly_rebate.desc', '每週依上週有效流水發放回饋'),
      upname: UI.t('vip.perk.weekly_rebate.upname', '每週回饋提升'), updesc: UI.t('vip.perk.weekly_rebate.updesc', '每週回饋的比例提高') },
    priority_queue: { name: UI.t('vip.perk.priority_queue.name', '優先客服佇列'), desc: UI.t('vip.perk.priority_queue.desc', '聯絡客服時優先排入處理') },
    birthday_gift: { name: UI.t('vip.perk.birthday_gift.name', '生日禮遇'), desc: UI.t('vip.perk.birthday_gift.desc', '生日當月可領取生日禮金') },
    exclusive_channel: { name: UI.t('vip.perk.exclusive_channel.name', '專屬客服通道'), desc: UI.t('vip.perk.exclusive_channel.desc', '專屬通道直接聯繫 VIP 客服') },
    monthly_red_packet: { name: UI.t('vip.perk.monthly_red_packet.name', '每月紅包'), desc: UI.t('vip.perk.monthly_red_packet.desc', '每月發放一次 VIP 紅包') },
    priority_withdraw: { name: UI.t('vip.perk.priority_withdraw.name', '提款優先審核'), desc: UI.t('vip.perk.priority_withdraw.desc', '提款申請優先審核') },
    exclusive_event: { name: UI.t('vip.perk.exclusive_event.name', '專屬活動邀請'), desc: UI.t('vip.perk.exclusive_event.desc', '受邀參加 VIP 限定活動') },
    account_manager: { name: UI.t('vip.perk.account_manager.name', '專屬經理'), desc: UI.t('vip.perk.account_manager.desc', '一對一專屬經理服務') },
    custom_rebate: { name: UI.t('vip.perk.custom_rebate.name', '客製化回饋'), desc: UI.t('vip.perk.custom_rebate.desc', '依個人偏好量身訂做回饋方案') },
    offline_event: { name: UI.t('vip.perk.offline_event.name', '線下活動邀請'), desc: UI.t('vip.perk.offline_event.desc', '受邀參加線下實體活動') },
  });
  /* 權益代碼 → { name, desc };upgraded 為真時取「提升」文字(沒有提升文字的代碼取一般文字;查不到的代碼名稱回代碼本身、說明為空) */
  const perkText = (code, upgraded) => {
    const t = perkTexts()[code], none = ''; if (!t) return { name: String(code), desc: none };
    return upgraded && t.upname ? { name: t.upname, desc: t.updesc } : { name: t.name, desc: t.desc };
  };
  /* R-01~R-03:保有 = 低於所選等級的各級 perk_codes 聯集(由低到高、同代碼只列一次);升級 = perk_upgrade_codes;新增 = perk_codes。查不到等級回 null */
  const perkPanel = (no) => {
    const i = idx(no); if (i < 0) return null;
    const keep = [];
    levels().slice(0, i).forEach((l) => (l.perk_codes || []).forEach((c) => { if (!keep.includes(c)) keep.push(c); }));
    const lv = levels()[i];
    return { level: no, keep, upgrade: [...(lv.perk_upgrade_codes || [])], added: [...(lv.perk_codes || [])] };
  };
  /* FP-02:經驗取得方式五項的名稱(順序固定:流水、存款、活動、簽到、邀請;文字沿用既有鍵,不含數字) */
  const expWays = () => [UI.t('vip.card.turnover', '流水'), UI.t('wallet.deposit', '存款'), UI.t('nav.promos', '活動'), UI.t('vip.card.checkin', '簽到'), UI.t('vip.page.src.invite', '邀請')];

  /* 供畫面使用的會員摘要:等級、進度、保級、期末與來源小計(沒有資料時回 null) */
  const summary = (vip, now) => {
    const lv = vip && at(vip.level); if (!lv) return null;
    const up = upper(vip.level), max = barMax(vip.level), src = vip.exp_sources || {};
    return { level: lv, name: nameOf(lv), exp: vip.exp, up, max, top: !up, lowest: isLowest(vip.level),
      percent: expPercent(vip.exp, max), keep: keepState(vip.exp, vip.level), markPct: keepMarkPct(vip.level),
      end: settleEnd(vip, now || new Date()), sources: src, sourcesTotal: Object.values(src).reduce((s, n) => s + n, 0) };
  };
  /* REQ-0078 R-01:現在時間的單一來源(預設裝置現在時間;測試覆寫 UI.vip.clock 來固定日期)。「今天」= 裝置當地日期 YYYY-MM-DD(不用 UTC);
     下面的函式都經 UI.vip.clock()(物件屬性)取時間,不傳 now 就用它 */
  const CHECKIN_DAILY_EXP = 1; /* 每天簽到給的 VIP 經驗點數(示意值,之後由後台設定;REQ-0078 R-06) */
  const clock = () => new Date();
  const pad2 = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const nowOf = (now) => (now && typeof now.getTime === 'function' && !Number.isNaN(now.getTime()) ? now : UI.vip.clock());
  const today = (now) => ymd(nowOf(now));
  /* 領獎期限:end_at 沒有值不會逾期;今天大於 end_at 才逾期(期限當天仍可領) */
  const expired = (endAt, now) => (typeof endAt === 'string' && endAt !== '' && today(now) > endAt);
  const rewards = () => MOCK.vipRewards || [];
  /* 看得到的 VIP 獎勵:已領取的照常顯示;可領取或進行中而已逾期的不列 */
  const visibleRewards = (now) => rewards().filter((r) => r.status === 'claimed' || !expired(r.end_at, now));
  const claimable = (now) => rewards().filter((r) => r.status === 'claimable' && !expired(r.end_at, now));
  /* 獎勵的說明文字(獎勵面板與 VIP 頁共用):進行中且有簽到天數門檻 → 本月簽到說明;進行中 → 升級後開放;有期限才寫領取期限,沒有就只寫摘要;opts.noDeadline(REQ-0088,獎勵面板用)一律只寫摘要 */
  const rewardDesc = (r, opts) => {
    const summary = UI.td(r.summary);
    if (r.status === 'in_progress') return r.days ? UI.t('vip.reward.checkin.locked', '本月簽到滿 {days} 天可領取', { days: r.days }) : UI.t('vip.reward.locked', '{summary}(升級後開放)', { summary });
    return r.end_at && !(opts && opts.noDeadline) ? UI.t('vip.reward.deadline', '{summary} · 領取期限 {end}', { summary, end: r.end_at }) : summary;
  };
  /* REQ-0078 R-05:領取失敗的提示文字(單筆領取、全部領取共用);代碼不認得時用「目前無法領取」 */
  const claimError = (code) => (code === 'REWARD_ALREADY_CLAIMED' ? UI.t('rewards.err.claimed', '這筆獎勵已經領取過了')
    : code === 'REWARD_EXPIRED' ? UI.t('rewards.err.expired', '這筆獎勵已超過領取期限')
      : UI.t('rewards.err.notclaimable', '目前無法領取這筆獎勵'));

  /* 領取(REQ-0004 R-01、R-02;領取邏輯全站只有這一份):只有 claimable 而且沒逾期的獎勵可領;先檢查、再改狀態、再入帳(金額用 UI.money.add);
     領取後狀態變 claimed,金額依獎勵的 turnover_multiple 進真實餘額(cash,倍數 0)或彩金(bonus,倍數大於 0,REQ-0086),其他幣種不變、不新增出金流水要求。有 exp_amount 的獎勵(簽到額外獎勵)另把經驗加到 member.vip.exp 與 exp_sources.checkin;不重算升降級。
     成功回傳 { count: 1, total, grant_id?(進彩金時), exp_amount?(有額外經驗時) };失敗回傳 { count: 0, total: 0, error_code }:已領取 REWARD_ALREADY_CLAIMED、已逾期 REWARD_EXPIRED、其餘 REWARD_NOT_CLAIMABLE。
     不檢查登入、不發通知、不出提示,由呼叫端負責 */
  const claimOne = (r, now) => {
    const fail = (error_code) => ({ count: 0, total: 0, error_code });
    if (!r) return fail('REWARD_NOT_CLAIMABLE');
    if (r.status === 'claimed') return fail('REWARD_ALREADY_CLAIMED');
    if (expired(r.end_at, now) && (r.status === 'claimable' || r.status === 'in_progress')) return fail('REWARD_EXPIRED');
    const w = UI.state && UI.state.wallets && UI.state.wallets[r.currency_code];
    if (r.status !== 'claimable' || !w) return fail('REWARD_NOT_CLAIMABLE');
    r.status = 'claimed';
    /* REQ-0086:帶流水倍數的獎勵先進彩金並建一筆鎖定中的派發紀錄(UI.bonus.grant),倍數 0 或不符條件回 null → 照舊進真實餘額 */
    const g = UI.bonus.grant({ content_id: r.content_id, currency_code: r.currency_code, amount: r.amount }, r.turnover_multiple, now);
    if (!g) w.cash = UI.money.add(w.cash, r.amount);
    const res = { count: 1, total: r.amount };
    if (g) res.grant_id = g.grant_id;
    const exp = Number(r.exp_amount);
    if (exp > 0) {
      const vip = MOCK.member && MOCK.member.vip;
      if (vip) {
        vip.exp = (Number(vip.exp) || 0) + exp;
        vip.exp_sources = vip.exp_sources || {};
        vip.exp_sources.checkin = (Number(vip.exp_sources.checkin) || 0) + exp;
      }
      res.exp_amount = exp;
    }
    return res;
  };
  const claim = (contentId, now) => claimOne(rewards().find((r) => r.content_id === contentId), now);
  /* 全部領取:回傳 { count, total, items };items 逐筆列出領到什麼(content_id、title、amount、currency_code,有額外經驗時 exp_amount);total 不分幣種直接相加,不拿來顯示 */
  const claimAll = (now) => claimable(now).reduce((acc, r) => {
    const x = claimOne(r, now); if (!x.count) return acc;
    const item = { content_id: r.content_id, title: UI.td(r.title), amount: r.amount, currency_code: r.currency_code };
    if (x.exp_amount) item.exp_amount = x.exp_amount;
    return { count: acc.count + 1, total: UI.money.add(acc.total, x.total), items: [...acc.items, item] };
  }, { count: 0, total: 0, items: [] });
  /* 入口上的可領取數量文字(R-05):0 → 空字串;1~9 → 數字;10 以上 → 9+ */
  const claimBadge = (n) => (n > 9 ? '9+' : n > 0 ? String(n) : '');

  UI.vip = { levels, config: cfg, at, upper, isLowest, isTop, name: nameOf, barMax, expPercent, keepLine, keepState, keepMarkPct,
    points, status, diff, perkPanel, perkText, expWays, parseLocal, periodEnd, settleEnd, formatRemain, rules, summary, CHECKIN_DAILY_EXP, clock, today, expired, visibleRewards, rewardDesc, claimError, claimable, claim, claimAll, claimBadge,
    formatExp: fmtExp, formatRate: fmtRate, formatPct: fmtPct };
})();
