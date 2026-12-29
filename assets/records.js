/* 工具:UI.records — 交易紀錄與投注紀錄的資料函式與顯示規則(REQ-0058)。頁面不直接讀 MOCK.transactions、MOCK.bets,一律走這裡。
   取清單:篩選條件都有預設(類型/結果、幣種、大類是 'all';days 0 = 全部時間);now 可由呼叫端傳入(毫秒數或 Date,測試用),沒傳就用裝置當下時間。
   排序:created_at 新到舊,時間相同以單號降冪。近 N 天 = 時間不早於「now − N×24 小時」(等於算在內)(R-06)。
   addTransaction 給之後的存款、提款需求寫入紀錄:單號接在現有最大流水號之後、created_at 由這裡產生,新增後排在最上面。
   顯示規則:時間 R-07、交易金額與狀態標籤 R-03、R-04、投注輸贏 R-05(負號用 U+2212 「−」,先依該幣種的顯示位數四捨五入再判正負) */
(function () {
  const MINUS = '−', DAY = 24 * 60 * 60 * 1000;
  const num = (id) => Number(String(id).replace(/\D/g, '')) || 0;
  const stampOf = (now) => (now == null ? Date.now() : now instanceof Date ? now.getTime() : Number(now));
  const byNewest = (a, b) => (Date.parse(b.created_at) - Date.parse(a.created_at)) || (num(b.transaction_id || b.bet_id) - num(a.transaction_id || a.bet_id));
  const within = (r, days, now) => !days || Date.parse(r.created_at) >= stampOf(now) - days * DAY;
  const digitsOf = (code) => (UI.money.number(0, code).split('.')[1] || '').length;
  const pad = (n) => String(n).padStart(2, '0');
  /* (類型, 狀態) → 顯示文字與色調(R-03);同一個狀態代碼在不同類型的文字不同。文字函式每次呼叫才取譯文,切換語言後才會換 */
  const TX_STATUS = {
    deposit: { pending: () => [UI.t('rec.status.deposit.pending', '待付款'), 'warning'], processing: () => [UI.t('rec.status.deposit.processing', '確認中'), 'warning'],
      completed: () => [UI.t('rec.status.deposit.completed', '已到帳'), 'success'], failed: () => [UI.t('rec.status.deposit.failed', '失敗'), 'danger'], cancelled: () => [UI.t('rec.status.cancelled', '已取消'), 'neutral'] },
    withdraw: { processing: () => [UI.t('rec.status.withdraw.processing', '審核中'), 'warning'], completed: () => [UI.t('rec.status.withdraw.completed', '已出款'), 'success'],
      failed: () => [UI.t('rec.status.withdraw.failed', '已拒絕'), 'danger'], cancelled: () => [UI.t('rec.status.cancelled', '已取消'), 'neutral'] },
    exchange: { completed: () => [UI.t('kyc.done', '已完成'), 'success'] },
    reward: { completed: () => [UI.t('rec.status.reward.completed', '已發放'), 'success'] },
  };
  const BET_RESULT = { win: () => [UI.t('rec.result.win', '贏'), 'success'], lose: () => [UI.t('rec.result.lose', '輸'), 'neutral'],
    push: () => [UI.t('rec.result.push', '和局'), 'neutral'], pending: () => [UI.t('rec.result.pending', '未結算'), 'warning'] };
  const TYPE_LABEL = { deposit: () => UI.t('wallet.deposit', '存款'), withdraw: () => UI.t('wallet.withdraw', '提款'), exchange: () => UI.t('wallet.exchange', '換匯'), reward: () => UI.t('reward.label', '獎勵') };

  UI.records = {
    listTransactions({ type = 'all', currency = 'all', days = 0, now } = {}) {
      return MOCK.transactions.filter((r) => (type === 'all' || r.transaction_type === type) && (currency === 'all' || r.currency_code === currency) && within(r, days, now)).sort(byNewest);
    },
    listBets({ result = 'all', category = 'all', days = 0, now } = {}) {
      const cat = (r) => (MOCK.games.find((g) => g.game_code === r.game_code) || {}).category;
      return MOCK.bets.filter((r) => (result === 'all' || r.bet_result === result) && (category === 'all' || cat(r) === category) && within(r, days, now)).sort(byNewest);
    },
    getTransaction(id) { return MOCK.transactions.find((r) => r.transaction_id === id) || null; },
    getBet(id) { return MOCK.bets.find((r) => r.bet_id === id) || null; },
    /* 新增一筆交易:rec 帶 transaction_type、transaction_status、currency_code、transaction_amount 與其餘欄位;單號與 created_at 由這裡產生;回傳新增的那筆 */
    addTransaction(rec, now) {
      const next = MOCK.transactions.reduce((m, r) => Math.max(m, num(r.transaction_id)), 0) + 1;
      const row = Object.assign({}, rec, { transaction_id: `TX-${String(next).padStart(6, '0')}`, created_at: new Date(stampOf(now)).toISOString() }); /* 單號與建立時間一律由函式產生,rec 帶同名欄位也不蓋掉 */
      MOCK.transactions.unshift(row);
      return row;
    },
    /* 更新一筆交易(REQ-0059 R-05):只能改交易狀態(transaction_status)與鏈上交易編號(tx_hash);patch 裡的其他欄位(單號、建立時間、類型、幣種、金額…)一律忽略;找不到回 null,否則回那一筆。
       哪些狀態變化合法不在這裡判斷(存款單的規則在 features/deposit.js) */
    updateTransaction(id, patch) {
      const row = MOCK.transactions.find((r) => r.transaction_id === id);
      if (!row) return null;
      const p = patch && typeof patch === 'object' ? patch : {};
      if (typeof p.transaction_status === 'string' && p.transaction_status) row.transaction_status = p.transaction_status;
      if (typeof p.tx_hash === 'string' && p.tx_hash) row.tx_hash = p.tx_hash;
      return row;
    },
    /* 篩選下拉的選項來源:只列資料中出現過的幣種(順序同 MOCK.currencies)與遊戲大類(順序同 MOCK.categories) */
    transactionCurrencies() { const have = new Set(MOCK.transactions.map((r) => r.currency_code)); return MOCK.currencies.map((c) => c.currency_code).filter((c) => have.has(c)); },
    betCategories() {
      const have = new Set(MOCK.bets.map((r) => (MOCK.games.find((g) => g.game_code === r.game_code) || {}).category));
      return MOCK.categories.filter((c) => have.has(c.category));
    },
    /* 時間 R-07:裝置當地時間 YYYY-MM-DD HH:mm */
    formatTime(iso) { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; },
    typeLabel(type) { return TYPE_LABEL[type] ? TYPE_LABEL[type]() : String(type); },
    /* 狀態標籤 R-03:{ label, tone } */
    transactionStatus(type, status) {
      const f = (TX_STATUS[type] || {})[status], s = f && f();
      return s ? { label: s[0], tone: s[1] } : { label: String(status), tone: 'neutral' };
    },
    betResult(result) { const s = BET_RESULT[result] && BET_RESULT[result](); return s ? { label: s[0], tone: s[1] } : { label: String(result), tone: 'neutral' }; },
    /* 交易金額 R-04:parts 是要顯示的片段(換匯兩段:來源、換得),text 是接起來的文字,muted 表示失敗或已取消要用次要文字色 */
    transactionAmount(r) {
      const money = (n, c) => UI.money.format(n, c);
      const muted = r.transaction_status === 'failed' || r.transaction_status === 'cancelled';
      const parts = r.transaction_type === 'exchange' ? [money(r.transaction_amount, r.currency_code), `→ ${money(r.to_amount, r.to_currency_code)}`]
        : [`${r.transaction_type === 'withdraw' ? MINUS : '+'}${money(r.transaction_amount, r.currency_code)}`];
      return { parts, text: parts.join(' '), muted };
    },
    /* 投注輸贏 R-05:{ text, tone };未結算(沒有派彩金額)顯示「—」;贏的 tone 是 'success',其餘 null */
    betProfit(r) {
      if (r.bet_result === 'pending' || r.payout_amount == null) return { text: '—', tone: null };
      const d = digitsOf(r.currency_code), k = Math.pow(10, d);
      const cents = Math.round(Math.abs(r.payout_amount - r.bet_amount) * k);
      if (cents === 0) return { text: UI.money.format(0, r.currency_code), tone: null };
      const win = r.payout_amount - r.bet_amount > 0;
      return { text: `${win ? '+' : MINUS}${UI.money.format(cents / k, r.currency_code)}`, tone: win ? 'success' : null };
    },
  };
})();
