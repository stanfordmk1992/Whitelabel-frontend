/* 工具:Bonus — 彩金派發紀錄與流水解鎖(REQ-0086)。獎勵先派發為彩金,打滿「獎勵金額 × 倍數」的流水才整筆轉成真實餘額;這個檔是 UI.state.bonus_grants 唯一的讀寫處。
   資料層只改錢包與派發紀錄:不發提示、不記事件、不發錢包通知(由呼叫端負責)。grant 不檢查登入(與領取函式 claimOne、claimPromo 一致,登入由呼叫端負責;入帳去處只看倍數與金額);未登入時 consume、unlockAll 不動資料。
   乘法與進位自己用 BigInt 十進位實作(含科學記號展開),不用浮點相乘,不引用 features/withdraw.js、不改 assets/money.js。
   讀取獎勵資料的 turnover_multiple 在 assets/vip.js 與 assets/rewards.js(把值交給 UI.bonus.grant),本檔只用 multipleOf 判定值能不能用。
   載入順序:assets/money.js 之後、assets/vip.js 之前;用到 UI.money、UI.vip.clock、UI.rewards.titleOf 都是呼叫當下才取用(載入時不引用)。 */
(function () {
  window.UI = window.UI || {};
  const rows = () => (Array.isArray(UI.state.bonus_grants) ? UI.state.bonus_grants : (UI.state.bonus_grants = []));
  const walletOf = (code) => (UI.state && UI.state.wallets && UI.state.wallets[code]) || null;
  const loggedIn = () => !!(UI.state && UI.state.loggedIn);
  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

  /* R-01:流水倍數的唯一讀法。大於 0 的有限數字才算;缺少、null、NaN、負數、字串、Infinity 一律回 0 */
  const multipleOf = (v) => (isNum(v) && v > 0 ? v : 0);

  /* 十進位寫法:非負有限數字 → { int, frac }(字串,指數寫法展開;int 去前導 0、frac 去尾端 0)。例 1e-7 → int '0'、frac '0000001' */
  function digits(x) {
    const m = /^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(x));
    const all = m[1] + (m[2] || ''), at = m[1].length + (m[3] ? Number(m[3]) : 0);
    let int, frac;
    if (at <= 0) { int = '0'; frac = '0'.repeat(-at) + all; }
    else if (at >= all.length) { int = all + '0'.repeat(at - all.length); frac = ''; }
    else { int = all.slice(0, at); frac = all.slice(at); }
    return { int: int.replace(/^0+(?=\d)/, ''), frac: frac.replace(/0+$/, '') };
  }
  /* R-03:金額 × 倍數,十進位精確相乘,超過幣種位數(UI.money.scale)時無條件進位;回傳 Number(算不出來回 0) */
  function product(amount, multiple, code) {
    if (!(isNum(amount) && amount > 0 && isNum(multiple) && multiple > 0)) return 0;
    const a = digits(amount), b = digits(multiple), k = UI.money.scale(code), d = a.frac.length + b.frac.length;
    const p = BigInt(a.int + a.frac) * BigInt(b.int + b.frac); /* 小數位數 d 的整數表示 */
    let q;
    if (d <= k) q = p * (10n ** BigInt(k - d));
    else { const unit = 10n ** BigInt(d - k); q = p / unit + (p % unit > 0n ? 1n : 0n); }
    const s = q.toString().padStart(k + 1, '0');
    const out = Number(k > 0 ? `${s.slice(0, s.length - k)}.${s.slice(s.length - k)}` : s);
    return Number.isFinite(out) ? out : 0;
  }
  const nextId = () => `BG-${String(rows().reduce((m, g) => Math.max(m, Number(String(g.grant_id).replace(/\D/g, '')) || 0), 0) + 1).padStart(6, '0')}`;
  const stampOf = (now) => {
    const d = now && typeof now.getTime === 'function' && !Number.isNaN(now.getTime()) ? now : (UI.vip && UI.vip.clock ? UI.vip.clock() : new Date());
    return new Date(d.getTime()).toISOString();
  };

  /* R-02、R-03:領取帶流水的獎勵 → 彩金加金額、新增一筆鎖定中的紀錄並回傳;reward = { content_id, currency_code, amount };
     不符條件(沒有錢包、金額不是正數、倍數無效或 0、流水初值不是正數;不檢查登入)回 null,不動資料(呼叫端改走真實餘額) */
  function grant(reward, multiple, now) {
    if (!reward) return null;
    const m = multipleOf(multiple), w = walletOf(reward.currency_code);
    if (!w || !(m > 0) || !isNum(reward.amount) || !(reward.amount > 0)) return null;
    const need = product(reward.amount, m, reward.currency_code);
    if (!(need > 0)) return null;
    w.bonus = UI.money.add(Number(w.bonus) || 0, reward.amount);
    const rec = { grant_id: nextId(), content_id: reward.content_id, currency_code: reward.currency_code, amount: reward.amount, turnover_multiple: m,
      turnover_required: need, grant_status: 'locked', granted_at: stampOf(now) };
    rows().push(rec);
    return rec;
  }
  const lockedOf = (code) => rows().filter((g) => g.currency_code === code && g.grant_status === 'locked');
  /* R-06:解鎖一筆(同一個同步動作):狀態改 unlocked、剩餘歸 0、彩金減金額(不低於 0)、真實餘額加金額;不增加出金流水要求。已解鎖的不再變 */
  function unlockOne(g, w) {
    if (g.grant_status !== 'locked') return false;
    g.grant_status = 'unlocked'; g.turnover_required = 0;
    w.bonus = Math.max(0, UI.money.sub(Number(w.bonus) || 0, g.amount));
    w.cash = UI.money.add(Number(w.cash) || 0, g.amount);
    return true;
  }
  /* R-05:計入一筆有效投注 x(正數):只看該幣種鎖定中的紀錄,依領取先後一筆一筆扣剩餘流水;打滿的解鎖,剩下的接著扣下一筆;
     回傳 { rest(都解鎖後剩下、要拿去扣存款流水的部分), unlocked(這次解鎖的紀錄,依解鎖順序) } */
  function consume(code, x) {
    const w = walletOf(code);
    if (!loggedIn() || !w || !isNum(x) || !(x > 0)) return { rest: isNum(x) && x > 0 ? x : 0, unlocked: [] };
    let left = x; const unlocked = [];
    for (const g of lockedOf(code)) {
      if (!(left > 0)) break;
      if (left >= g.turnover_required) { left = UI.money.sub(left, g.turnover_required); if (unlockOne(g, w)) unlocked.push(g); }
      else { g.turnover_required = UI.money.sub(g.turnover_required, left); left = 0; }
    }
    return { rest: left, unlocked: unlocked.map((g) => Object.assign({}, g)) };
  }
  /* R-07②:示範「模擬完成流水」— 該幣種全部鎖定中的紀錄依領取先後解鎖 */
  function unlockAll(code) {
    const w = walletOf(code);
    if (!loggedIn() || !w) return { unlocked: [] };
    return { unlocked: lockedOf(code).filter((g) => unlockOne(g, w)).map((g) => Object.assign({}, g)) };
  }
  const hasLocked = (code) => lockedOf(code).length > 0;
  const list = () => rows().map((g) => Object.assign({}, g));
  /* R-04:紀錄的獎勵標題(翻譯後);由 content_id 回查,查不到用 content_id */
  const titleOf = (g) => {
    const id = g && g.content_id, t = UI.rewards && UI.rewards.titleOf ? UI.rewards.titleOf(id) : null;
    return t || (id == null ? '' : String(id));
  };

  UI.bonus = { multipleOf, grant, consume, unlockAll, hasLocked, list, titleOf };
})();
