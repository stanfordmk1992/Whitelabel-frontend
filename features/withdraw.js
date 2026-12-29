/* 功能:提款(REQ-0060)— 提款地址簿、提款檢查、建立提款單、狀態推進與退回。提款單就是交易紀錄的一筆(類型提款),寫入與更新走 UI.records(assets/records.js)。
   對外 Features.withdraw:
     check({ currency_code, amount, address_id }) → { ok: true, n, fee, receive, address, rule } 或 { ok: false, error_code, min?, max?, fee?, withdrawable? }(R-02:依序 金額 → 地址 → 最低額 → 單筆上限 → 餘額 → 金額不大於手續費 → 金額大於可出款金額;第一個不過就停;最後一步的失敗多帶 withdrawable)
     create({ ...同上, verify_code }) → { ok: true, record } 或 { ok: false, error_code };函式層自己守門(R-12):未登入 → 驗證等級 → 驗證碼(R-04)→ 再跑一次 R-02;通過才在同一個同步區塊內建單並扣該幣種真實餘額
     cancel(id)(會員)、approve(id)(示範:模擬審核通過)、reject(id)(示範:模擬拒絕)→ { ok: true, record } 或 { ok: false, error_code };get(id)(只回提款類型的單)
     addAddress({ currency_code, network_code?, wallet_address, bank_name?, account_name?, label?, verify_code }) → { ok: true, address } 或 { ok: false, error_code, field? }(R-05);deleteAddress(id)
     addresses(code)(該幣種的地址,新增順序)、address(id)、mask(addr)(R-09)、rule(code, 網路或 'bank')、networks(code)、isCrypto(code)、turnoverDone(code)(示範:R-15 模擬完成流水)、betDemo(code)(示範:REQ-0085 R-06 模擬下注)、withdrawable(code)(REQ-0085 R-01 可出款金額)
   狀態流轉 R-06:審核中 processing → 已出款 completed(approve)、已拒絕 failed(reject,退回)、已取消 cancelled(cancel,退回);其餘三個是終點,不得再變;不允許的變化一律不動資料並回報失敗。
   餘額 R-07:建立時扣提款金額;拒絕與取消時原數退回(含手續費那一部分);已出款不變;同一個同步區塊內先檢查(狀態、錢包、金額),再改狀態,再改餘額,最後通知錢包變更,所以同一張單只退得了一次。每次改餘額與算實際到帳都用 UI.money.add / sub(十進位加減,REQ-0077 R-07),不留浮點尾數。金額一律經 UI.money.parse 解析(R-03)。
   資料只在記憶體 */
window.Features = window.Features || {};
(function () {
  const ERR = { auth: 'UNAUTHENTICATED', kyc: 'KYC_LEVEL_INSUFFICIENT', code: 'VERIFY_CODE_INVALID', invalid: 'WITHDRAW_AMOUNT_INVALID', address: 'WITHDRAW_ADDRESS_REQUIRED',
    below: 'WITHDRAW_AMOUNT_BELOW_MIN', above: 'WITHDRAW_AMOUNT_ABOVE_MAX', balance: 'WITHDRAW_AMOUNT_EXCEEDS_BALANCE', notAboveFee: 'WITHDRAW_AMOUNT_NOT_ABOVE_FEE', turnover: 'WITHDRAW_TURNOVER_INCOMPLETE',
    addrNotFound: 'WITHDRAW_ADDRESS_NOT_FOUND', addrDup: 'WITHDRAW_ADDRESS_DUPLICATE', addrInvalid: 'WITHDRAW_ADDRESS_INVALID', notFound: 'WITHDRAW_ORDER_NOT_FOUND', status: 'WITHDRAW_ORDER_STATUS_INVALID' };
  /* 動作 → 允許從哪些狀態來、變成什麼狀態、要不要退回(R-06、R-07) */
  const MOVES = {
    approve: { from: ['processing'], to: 'completed', refund: false },
    reject: { from: ['processing'], to: 'failed', refund: true },
    cancel: { from: ['processing'], to: 'cancelled', refund: true },
  };
  const finite = (x) => typeof x === 'number' && Number.isFinite(x);
  const isCrypto = (code) => { const c = MOCK.currencies.find((x) => x.currency_code === code); return !!c && c.currency_type === 'crypto'; };
  const networks = (code) => (MOCK.deposit_networks || []).filter((n) => n.currency_code === code);
  /* 提款設定(R-13):加密貨幣在 deposit_networks 的「幣種+網路」那一列,法幣只有銀行轉帳(R-11);沒有手續費或最低額的列視為不能提款 */
  function rule(code, net) {
    const row = isCrypto(code) ? networks(code).find((n) => n.network_code === net) : (MOCK.payment_methods || []).find((m) => m.value === 'bank');
    return row && finite(row.withdraw_fee_amount) && finite(row.min_withdraw_amount) ? row : null;
  }
  const addrRule = (a) => (a ? rule(a.currency_code, a.network_code) : null);
  const list = () => MOCK.withdraw_addresses;
  const addresses = (code) => list().filter((a) => a.currency_code === code);
  const address = (id) => list().find((a) => a.address_id === id) || null;
  /* R-09:長度大於 10 → 頭 6 碼 + … + 尾 4 碼;長度 10 以下 → … + 尾 4 碼 */
  const mask = (s) => { const v = String(s == null ? '' : s); return v.length > 10 ? `${v.slice(0, 6)}…${v.slice(-4)}` : `…${v.slice(-4)}`; };
  const get = (id) => { const r = UI.records.getTransaction(id); return r && r.transaction_type === 'withdraw' ? r : null; };
  let seq = list().reduce((m, a) => Math.max(m, Number(String(a.address_id).replace(/\D/g, '')) || 0), 0); /* 地址識別碼只增不減,刪除後不重用 */

  /* R-14:示意的鏈上交易編號由單號決定,64 個十六進位字元 */
  function hashFor(id) {
    let seed = 2166136261;
    for (const ch of String(id)) { seed ^= ch.charCodeAt(0); seed = Math.imul(seed, 16777619) >>> 0; }
    let out = '';
    while (out.length < 64) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; out += seed.toString(16).padStart(8, '0'); }
    return out.slice(0, 64);
  }

  /* REQ-0085 R-01 可出款金額 = 真實餘額 cash − 剩餘出金流水要求,最少 0,彩金不計入;即打即出:流水打多少、解鎖多少。十進位相減(UI.money.sub),結果無條件捨去到幣種可輸入位數(流水要求可能帶浮點尾數);未登入、錢包不存在回 0 */
  /* 十進位字串工具:數字轉成十進位字串(極小值的科學記號改寫成一般小數),不做浮點乘除 */
  const decStr = (x) => { const t = String(x); return /e/i.test(t) ? x.toFixed(20) : t; };
  const cutDec = (t, code) => { const [int, frac = ''] = t.split('.'), sc = UI.money.scale(code); return Number(sc > 0 && frac.slice(0, sc) ? `${int}.${frac.slice(0, sc)}` : int); }; /* 無條件捨去到幣種位數 */
  function floorTo(x, code) {
    if (!(x > 0)) return 0;
    return cutDec(decStr(x), code);
  }
  /* x 的 10%:十進位字串小數點左移一位,再捨去到幣種位數(不用 x / 10,浮點除法會少算一個最小單位,例 0.7 / 10 = 0.06999999999999999) */
  function tenthOf(x, code) {
    if (!(x > 0)) return 0;
    const [int, frac = ''] = decStr(x).split('.');
    return cutDec(int.length > 1 ? `${int.slice(0, -1)}.${int.slice(-1)}${frac}` : `0.${int}${frac}`, code);
  }
  function withdrawable(code) {
    if (!UI.state.loggedIn) return 0;
    const w = UI.state.wallets[code];
    if (!w) return 0;
    return floorTo(UI.money.sub(w.cash, w.turnover_required || 0), code);
  }

  function check({ currency_code, amount, address_id } = {}) {
    const p = UI.money.parse(amount, currency_code), n = p.n; /* R-03 */
    if (!(p.ok && n > 0)) return { ok: false, error_code: ERR.invalid };
    const a = address(address_id), r = a && a.currency_code === currency_code ? addrRule(a) : null;
    if (!r) return { ok: false, error_code: ERR.address };
    if (n < r.min_withdraw_amount) return { ok: false, error_code: ERR.below, min: r.min_withdraw_amount };
    if (finite(r.max_withdraw_amount) && n > r.max_withdraw_amount) return { ok: false, error_code: ERR.above, max: r.max_withdraw_amount };
    const w = UI.state.wallets[currency_code];
    if (!w || n > w.cash) return { ok: false, error_code: ERR.balance };
    if (!(n > r.withdraw_fee_amount)) return { ok: false, error_code: ERR.notAboveFee, fee: r.withdraw_fee_amount };
    const can = withdrawable(currency_code);
    if (n > can) return { ok: false, error_code: ERR.turnover, withdrawable: can };
    return { ok: true, n, fee: r.withdraw_fee_amount, receive: UI.money.sub(n, r.withdraw_fee_amount), address: a, rule: r };
  }

  function create(input = {}) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    if (!Features.kyc.isVerified()) return { ok: false, error_code: ERR.kyc };
    if (!Features.checkSecurityCode(input.verify_code)) {
      if (UI.track) UI.track('withdraw_code_fail', { error_code: ERR.code });
      return { ok: false, error_code: ERR.code };
    }
    const res = check(input);
    if (!res.ok) return res;
    const { n, fee, address: a } = res, cur = input.currency_code, w = UI.state.wallets[cur], crypto = isCrypto(cur);
    const rec = { transaction_type: 'withdraw', transaction_status: 'processing', currency_code: cur, transaction_amount: n, fee_amount: fee, wallet_address: a.wallet_address };
    if (crypto) rec.network_code = a.network_code; else Object.assign(rec, { payment_method_code: 'bank', bank_name: a.bank_name, account_name: a.account_name });
    const row = UI.records.addTransaction(rec);
    w.cash = UI.money.sub(w.cash, n);
    Features.emitWalletChange();
    if (UI.track) UI.track('withdraw_created', Object.assign({ transaction_id: row.transaction_id, currency_code: cur, withdraw_amount: n, fee_amount: fee }, crypto ? { network_code: row.network_code } : { payment_method_code: 'bank' }));
    return { ok: true, record: row };
  }

  /* 狀態推進:同一個同步區塊內先檢查(登入、單、狀態、錢包與金額),通過才改狀態,再退回餘額,最後通知錢包變更;任何一項檢查不過就全部不動 */
  function move(id, action) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const rec = get(id);
    if (!rec) return { ok: false, error_code: ERR.notFound };
    const m = MOVES[action], w = UI.state.wallets[rec.currency_code], amt = rec.transaction_amount;
    if (!m.from.includes(rec.transaction_status)) return { ok: false, error_code: ERR.status };
    if (m.refund && !(w && finite(amt) && amt > 0)) return { ok: false, error_code: ERR.status };
    const patch = { transaction_status: m.to };
    if (action === 'approve' && isCrypto(rec.currency_code)) patch.tx_hash = hashFor(id);
    const row = UI.records.updateTransaction(id, patch);
    if (m.refund) { w.cash = UI.money.add(w.cash, amt); Features.emitWalletChange(); }
    if (action === 'approve') { if (UI.track) UI.track('withdraw_success', { transaction_id: id, withdraw_amount: amt, currency_code: rec.currency_code }); }
    else if (action === 'reject') { if (UI.track) UI.track('withdraw_failed', { transaction_id: id, currency_code: rec.currency_code }); }
    else if (UI.track) UI.track('withdraw_cancel', { transaction_id: id });
    return { ok: true, record: row };
  }

  /* R-05:新增地址。欄位檢查(依序:幣種、網路或銀行、地址或帳號、戶名、自訂名稱)→ 重複 → 驗證碼;失敗回 field 讓畫面標在對的欄位 */
  function addAddress(input = {}) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const bad = (field) => ({ ok: false, error_code: ERR.addrInvalid, field });
    const cur = input.currency_code, cc = MOCK.currencies.find((c) => c.currency_code === cur), crypto = !!cc && cc.currency_type === 'crypto';
    const trim = (v) => String(v == null ? '' : v).trim();
    if (!cc || (crypto ? !networks(cur).some((n) => rule(cur, n.network_code)) : !rule(cur))) return bad('currency');
    const row = { currency_code: cur };
    const addr = trim(input.wallet_address);
    if (crypto) {
      if (!rule(cur, input.network_code)) return bad('network');
      if (!/^[A-Za-z0-9]{20,100}$/.test(addr)) return bad('address');
      row.network_code = input.network_code;
    } else {
      const bank = trim(input.bank_name), holder = trim(input.account_name);
      if (bank.length < 2 || bank.length > 50) return bad('bank');
      if (!/^\d{6,20}$/.test(addr)) return bad('address');
      if (holder.length < 2 || holder.length > 50) return bad('holder');
      row.bank_name = bank; row.account_name = holder;
    }
    row.wallet_address = addr;
    const label = trim(input.label);
    if (label.length > 20) return bad('label');
    if (list().some((a) => a.currency_code === cur && (a.network_code || a.bank_name) === (row.network_code || row.bank_name) && a.wallet_address === addr)) return { ok: false, error_code: ERR.addrDup };
    if (!Features.checkSecurityCode(input.verify_code)) return { ok: false, error_code: ERR.code };
    seq += 1;
    const out = Object.assign({ address_id: `ADDR-${String(seq).padStart(3, '0')}` }, row, label ? { label } : {});
    list().push(out);
    return { ok: true, address: out };
  }

  function deleteAddress(id) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const i = list().findIndex((a) => a.address_id === id);
    if (i < 0) return { ok: false, error_code: ERR.addrNotFound };
    const [gone] = list().splice(i, 1);
    return { ok: true, address: gone };
  }

  /* R-15 示範控制(正式環境由下注扣減,見 wallet.turnover_consume):把指定幣種的出金流水要求歸零,並(REQ-0086 R-07②)把該幣種鎖定中的獎勵彩金依領取先後全部解鎖(轉入真實餘額);不動其他幣種。回傳多帶 unlocked(解鎖的派發紀錄) */
  function turnoverDone(code) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const w = UI.state.wallets[code];
    if (!w) return { ok: false };
    w.turnover_required = 0;
    const { unlocked } = UI.bonus.unlockAll(code);
    Features.emitWalletChange();
    return { ok: true, unlocked };
  }

  /* REQ-0085 R-06 示範控制「模擬下注」(站台沒有下注功能;正式環境由有效投注扣減,見 wallet.turnover_consume):把該幣種的剩餘流水減少「真實餘額的 10%」(十進位、捨去到幣種位數、不超過剩餘值);算出來是 0、或剩餘不足幣種最小單位就直接歸零。不動其他幣種。
     REQ-0086 R-07①:這筆金額 x 在函式開頭算一次(解鎖增加的真實餘額不重算 x);x 為 0 → 與「模擬完成流水」相同;否則先 UI.bonus.consume(先算獎勵流水,依領取先後),剩下的 rest 才照上面的算法扣存款流水,rest 為 0 時存款流水不動。回傳多帶 unlocked */
  function betDemo(code) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const w = UI.state.wallets[code];
    if (!w) return { ok: false };
    const left = w.turnover_required, unit = Number(`1e-${UI.money.scale(code)}`), x = tenthOf(w.cash, code);
    if (!(x > 0)) { const done = turnoverDone(code); return done.ok ? Object.assign({ turnover_required: 0 }, done) : done; }
    const { rest, unlocked } = UI.bonus.consume(code, x);
    let next = left;
    if (rest > 0) {
      next = 0;
      if (left > 0 && left >= unit && rest < left) next = UI.money.sub(left, rest);
      if (next < unit) next = 0;
    }
    w.turnover_required = next;
    Features.emitWalletChange();
    return { ok: true, turnover_required: next, unlocked };
  }

  Features.withdraw = { check, create, get, addAddress, deleteAddress, addresses, address, mask, rule, networks, isCrypto, turnoverDone, betDemo, withdrawable,
    cancel: (id) => move(id, 'cancel'), approve: (id) => move(id, 'approve'), reject: (id) => move(id, 'reject') };
})();
