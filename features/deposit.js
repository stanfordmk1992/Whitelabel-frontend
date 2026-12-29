/* 功能:存款單(REQ-0059)— 建單、狀態推進、到帳入帳。存款單就是交易紀錄的一筆(類型存款),寫入與更新走 UI.records(assets/records.js)。
   對外 Features.deposit:
     check({ currency_code, amount, network_code, payment_method_code, now? }) → { ok: true, n } 或 { ok: false, error_code, min?, max?, limit?, period?, remaining? }(R-02:依序 可用性 → 金額(UI.money.parse 解析:只有數字與至多一個小數點、小數位數不超過幣種 amount_scale、整數最多 9 位,且大於 0)→ 低於最低額 → 法幣高於單筆上限 → 存款限額(REQ-0062:已存+本次大於限額擋下,DEPOSIT_LIMIT_EXCEEDED;該幣種沒設限額就略過))
     create(同上) → { ok: true, record } 或 { ok: false, error_code, … };未登入先回 UNAUTHENTICATED(REQ-0077 R-10,排在可用性與金額檢查之前);檢查通過才新增一筆「待付款」存款單
     markPaid(id)(法幣:我已付款)、detect(id)(加密貨幣:偵測到轉帳)、cancel(id)、credit(id)(到帳)、fail(id) → { ok: true, record } 或 { ok: false, error_code };六個寫入函式(含 create)未登入一律回 UNAUTHENTICATED、不改任何資料(R-10;唯讀的 check、get 不守門)
     get(id)(只回存款類型的單)、isCrypto(code)、networks(code)、network(code, net)、method(value)、turnoverMultiple()
   狀態流轉 R-03:待付款 → 確認中(法幣我已付款;加密貨幣偵測到轉帳)、待付款 → 已取消、待付款或確認中 → 已到帳、待付款或確認中 → 失敗;已到帳、失敗、已取消是終點,不得再變;不允許的變化一律不動資料並回報失敗。
   到帳 R-04:同一個同步區塊內先檢查(狀態允許、錢包存在、金額是有限且大於 0 的數字),通過才改訂單狀態、該幣種真實餘額、出金流水要求、首存標記,最後通知錢包變動;任何一項檢查不過就全部不動。
   示範控制(R-07)呼叫的就是這裡的函式,不另寫一套。資料只在記憶體 */
window.Features = window.Features || {};
(function () {
  const ERR = { auth: 'UNAUTHENTICATED', invalid: 'DEPOSIT_AMOUNT_INVALID', below: 'DEPOSIT_AMOUNT_BELOW_MIN', above: 'DEPOSIT_AMOUNT_ABOVE_MAX', limitExceeded: 'DEPOSIT_LIMIT_EXCEEDED', unavailable: 'DEPOSIT_CURRENCY_UNAVAILABLE', notFound: 'DEPOSIT_ORDER_NOT_FOUND', status: 'DEPOSIT_ORDER_STATUS_INVALID' };
  /* 動作 → 允許從哪些狀態來、變成什麼狀態、限哪一類幣種(R-03) */
  const MOVES = {
    markPaid: { from: ['pending'], to: 'processing', only: 'fiat' },
    detect: { from: ['pending'], to: 'processing', only: 'crypto' },
    cancel: { from: ['pending'], to: 'cancelled' },
    credit: { from: ['pending', 'processing'], to: 'completed' },
    fail: { from: ['pending', 'processing'], to: 'failed' },
  };
  const isCrypto = (code) => { const c = MOCK.currencies.find((x) => x.currency_code === code); return !!c && c.currency_type === 'crypto'; };
  const networks = (code) => (MOCK.deposit_networks || []).filter((n) => n.currency_code === code);
  const network = (code, net) => networks(code).find((n) => n.network_code === net) || null;
  const method = (value) => MOCK.payment_methods.find((m) => m.value === value) || null;
  const turnoverMultiple = () => UI.money.turnoverMultiple(); /* 出金流水倍數的唯一讀法在 assets/money.js(R-08) */
  const get = (id) => { const r = UI.records.getTransaction(id); return r && r.transaction_type === 'deposit' ? r : null; };

  /* 存款限額(REQ-0062 R-08~R-14):週期一律用裝置當地時間,起點含、終點不含;每日=當天 00:00 起、每週=本週一 00:00 起 7 天、每月=當月 1 日 00:00 起 */
  const ACTIVE = ['pending', 'processing', 'completed'];
  function periodRange(period, now) {
    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    if (period === 'daily') return [new Date(y, m, d), new Date(y, m, d + 1)];
    if (period === 'weekly') { const back = (now.getDay() + 6) % 7; return [new Date(y, m, d - back), new Date(y, m, d - back + 7)]; }
    return [new Date(y, m, 1), new Date(y, m + 1, 1)];
  }
  function limitCheck(currency_code, n, now) {
    const lim = (MOCK.responsible_limits || []).find((r) => r.limit_type === 'deposit' && r.currency_code === currency_code);
    if (!lim) return null;
    let at = now == null ? null : new Date(now instanceof Date ? now.getTime() : now);
    if (!at || Number.isNaN(at.getTime())) at = UI.vip && UI.vip.clock ? UI.vip.clock() : new Date(); /* now 沒傳或不是有效時間 → 退回 UI.vip.clock() */
    const [from, to] = periodRange(lim.limit_period, at);
    let used = 0;
    for (const r of MOCK.transactions) {
      if (r.transaction_type !== 'deposit' || r.currency_code !== currency_code || !ACTIVE.includes(r.transaction_status)) continue;
      const t = Date.parse(r.created_at);
      if (t >= from.getTime() && t < to.getTime()) used = UI.money.add(used, r.transaction_amount);
    }
    if (UI.money.add(used, n) <= lim.limit_amount) return null;
    return { ok: false, error_code: ERR.limitExceeded, limit: lim.limit_amount, period: lim.limit_period, remaining: Math.max(0, UI.money.sub(lim.limit_amount, used)) };
  }

  function check({ currency_code, amount, network_code, payment_method_code, now } = {}) {
    const crypto = isCrypto(currency_code);
    const rule = crypto ? network(currency_code, network_code) : method(payment_method_code);
    if (!rule) return { ok: false, error_code: ERR.unavailable };
    const p = UI.money.parse(amount, currency_code), n = p.n;
    if (!(p.ok && n > 0)) return { ok: false, error_code: ERR.invalid };
    if (n < rule.min_deposit_amount) return { ok: false, error_code: ERR.below, min: rule.min_deposit_amount };
    if (!crypto && n > rule.max_deposit_amount) return { ok: false, error_code: ERR.above, max: rule.max_deposit_amount };
    const over = limitCheck(currency_code, n, now);
    if (over) return over;
    return { ok: true, n };
  }

  function create(input) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const res = check(input);
    if (!res.ok) return res;
    const crypto = isCrypto(input.currency_code);
    const rec = { transaction_type: 'deposit', transaction_status: 'pending', currency_code: input.currency_code, transaction_amount: res.n };
    if (crypto) { const net = network(input.currency_code, input.network_code); rec.network_code = net.network_code; rec.wallet_address = net.wallet_address; }
    else rec.payment_method_code = input.payment_method_code; /* 法幣不記收款帳號:頁面從支付方式資料查 */
    return { ok: true, record: UI.records.addTransaction(rec) };
  }

  /* 一般的狀態推進:找單 → 檢查動作允許 → 只改狀態 */
  function move(id, action) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const rec = get(id);
    if (!rec) return { ok: false, error_code: ERR.notFound };
    const m = MOVES[action];
    if (!m.from.includes(rec.transaction_status)) return { ok: false, error_code: ERR.status };
    if (m.only && (m.only === 'crypto') !== isCrypto(rec.currency_code)) return { ok: false, error_code: ERR.status };
    return { ok: true, record: UI.records.updateTransaction(id, { transaction_status: m.to }) };
  }

  function credit(id) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const rec = get(id);
    if (!rec) return { ok: false, error_code: ERR.notFound };
    const w = UI.state.wallets[rec.currency_code], amt = rec.transaction_amount;
    if (!MOVES.credit.from.includes(rec.transaction_status)) return { ok: false, error_code: ERR.status };
    if (!w || !(typeof amt === 'number' && Number.isFinite(amt) && amt > 0)) return { ok: false, error_code: ERR.status };
    const firstBefore = !!MOCK.member.first_deposit_done;
    const row = UI.records.updateTransaction(id, { transaction_status: MOVES.credit.to });
    w.cash = UI.money.add(w.cash, amt); /* R-07:十進位加法,不留浮點尾數 */
    const mult = turnoverMultiple();
    if (mult > 0) w.turnover_required += amt * mult;
    MOCK.member.first_deposit_done = true;
    Features.emitWalletChange();
    if (UI.track) UI.track('deposit_success', { transaction_id: id, deposit_amount: amt, currency_code: rec.currency_code, network_code: rec.network_code, first_deposit_done: firstBefore });
    return { ok: true, record: row };
  }

  function fail(id) {
    const res = move(id, 'fail');
    if (res.ok && UI.track) UI.track('deposit_failed', { transaction_id: id, currency_code: res.record.currency_code });
    return res;
  }

  Features.deposit = { check, create, get, isCrypto, networks, network, method, turnoverMultiple,
    markPaid: (id) => move(id, 'markPaid'), detect: (id) => move(id, 'detect'), cancel: (id) => move(id, 'cancel'), credit, fail };
})();
