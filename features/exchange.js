/* 功能:換匯與餘額引導。
   guideFunds:進遊戲時當前幣種對應錢包餘額為 0 → 引導充值或換匯(不阻擋其他情況,只驗證該錢包餘額)。
   openExchange:各幣種錢包之間換匯,匯率為固定值(正式版由外部 API 取得)。只換真實餘額,彩金不可換匯。
   換匯視同存款:換入的錢包新增「換入額 × 出金流水倍數」的出金流水要求(倍數只讀 UI.money.turnoverMultiple(),無效值當 0);來源錢包的剩餘要求按剩餘餘額占比縮減。
   例(倍數 1):100U 換出 80U → USDT 剩 20U、流水要求剩 20U;換入 90 XRP → XRP 流水要求 90 XRP。Demo 不模擬下注,只示範承接。
   對外函式層(REQ-0077 R-05):Features.exchange.quote({ from_currency_code, to_currency_code, amount }) → { got, srcRequired, addRequired }(預覽與成交共用);
   Features.exchange.submit({ from_currency_code, to_currency_code, amount }) → { ok: true, got, … } 或 { ok: false, error_code }。submit 的檢查順序:登入(UNAUTHENTICATED)→ 來源與目標相同 → 金額無效(UI.money.parse,或不大於 0)→ 超過真實餘額 → 換出金額太小(換得金額捨去後為 0);
   埋點、改餘額(UI.money.add / sub)、通知錢包變動都在 submit 內。換得金額 = 換出金額 × 來源匯率 ÷ 目標匯率,十進位精確計算後無條件捨去到目標幣種的金額小數位數(UI.money.convert) */
window.Features = window.Features || {};
(function () {
  const { h } = UI;
  const ERR = { auth: 'UNAUTHENTICATED', same: 'EXCHANGE_SAME_CURRENCY', invalid: 'EXCHANGE_AMOUNT_INVALID', exceeds: 'EXCHANGE_AMOUNT_EXCEEDS_BALANCE', small: 'EXCHANGE_AMOUNT_TOO_SMALL' };
  const known = (code) => !!UI.state.wallets[code] && MOCK.currencies.some((c) => c.currency_code === code);
  /* 一次換匯的結果:換入額(無條件捨去)、來源剩餘流水要求、目標新增流水要求(預覽與成交共用同一份算法;流水要求的算法這次不改,仍是一般數字計算) */
  function quote({ from_currency_code: from, to_currency_code: to, amount } = {}) {
    const zero = { got: 0, srcRequired: 0, addRequired: 0 };
    if (!known(from) || !known(to)) return zero;
    const p = typeof amount === 'number' ? { ok: true, n: amount } : UI.money.parse(amount, from), n = p.ok ? p.n : 0;
    const w = UI.state.wallets[from], got = from === to || !(n > 0) ? 0 : UI.money.convert(n, from, to).n;
    const left = w.cash > 0 ? w.cash - n : 0;
    return { got, srcRequired: w.cash > 0 ? w.turnover_required * (left/w.cash) : 0, addRequired: got * UI.money.turnoverMultiple() };
  }
  function submit({ from_currency_code: from, to_currency_code: to, amount } = {}) {
    if (!UI.state.loggedIn) return { ok: false, error_code: ERR.auth };
    const reject = (error_code) => { if (UI.track) UI.track('exchange_rejected', { error_code, from_currency_code: from, to_currency_code: to }); return { ok: false, error_code }; };
    if (from === to) return reject(ERR.same);
    const p = known(from) && known(to) ? UI.money.parse(amount, from) : { ok: false, n: 0 }, n = p.n;
    if (!(p.ok && n > 0)) return reject(ERR.invalid);
    const w = UI.state.wallets[from], t = UI.state.wallets[to];
    if (n > w.cash) return reject(ERR.exceeds);
    const q = quote({ from_currency_code: from, to_currency_code: to, amount: n });
    if (!(q.got > 0)) return reject(ERR.small);
    if (UI.track) UI.track('exchange_submit', { exchange_amount: n, from_currency_code: from, to_currency_code: to });
    w.cash = UI.money.sub(w.cash, n); w.turnover_required = q.srcRequired;
    t.cash = UI.money.add(t.cash, q.got); t.turnover_required += q.addRequired;
    if (UI.track) UI.track('exchange_success', { exchange_amount: n, from_currency_code: from, to_currency_code: to });
    Features.emitWalletChange();
    return { ok: true, n, got: q.got, srcRequired: q.srcRequired, addRequired: q.addRequired };
  }
  Features.exchange = { quote, submit };

  Features.guideFunds = function ({ game }) {
    const cur = UI.state.currency;
    const lines = [UI.t('exchange.guide.empty', '{cur} 錢包目前沒有餘額,無法進入《{game}》。', { cur, game: UI.td(game.name) }), UI.t('exchange.guide.hint', '充值,或從其他幣種錢包換匯後即可開始。')];
    let m;
    m = UI.modal({
      title: UI.t('exchange.guide.title', '錢包餘額為 0'),
      body: h('div', { class: 'wallet-body' }, lines.map((t) => h('p', null, t)),
        h('div', { class: 'wallet-acts wallet-acts--two' },
          UI.button({ label: UI.t('exchange.deposit', '充值'), onClick: () => { m.close(); location.hash = '#/wallet?tab=deposit'; } }),
          UI.button({ label: UI.t('wallet.exchange', '換匯'), variant: 'secondary', onClick: () => { m.close(); Features.openExchange({ to: cur }); } }))),
    });
  };

  /* 換匯入口:一律導向錢包二級頁的「換匯」分頁(單一介面,不再有彈層版) */
  Features.openExchange = function ({ to } = {}) { location.hash = `#/wallet?tab=exchange${to ? '&to=' + to : ''}`; };

  /* 換匯表單(錢包頁「換匯」分頁使用):onDone 於成交後呼叫 */
  Features.exchangeForm = function ({ to, onDone } = {}) {
    const codes = MOCK.currencies.map((c) => c.currency_code);
    const withCash = codes.filter((c) => UI.state.wallets[c].cash > 0);
    let from = withCash.find((c) => c !== (to || UI.state.currency)) || codes[0];
    to = to || codes.find((c) => c !== from);
    const opts = codes.map((c) => ({ value: c, label: c }));
    const fromSel = UI.select({ label: UI.t('exchange.from', '從(真實餘額)'), value: from, options: opts, onChange: (v) => { from = v; amt.setScale(UI.money.scale(v)); } });
    const toSel = UI.select({ label: UI.t('exchange.to', '換成'), value: to, options: opts, onChange: (v) => { to = v; paint(); } });
    const amt = UI.input({ label: UI.t('exchange.amount', '換出數量'), name: 'exchange_amount', placeholder: UI.t('exchange.amount.ph', '輸入數量'), autocomplete: 'off', amount: true, scale: UI.money.scale(from), onInput: () => paint() });
    const preview = h('div', { class: 'exchange-preview', 'aria-live': 'polite' });
    const calc = () => { const p = UI.money.parse(amt.field.value, from); return p.ok && p.n > 0 ? p.n : 0; };
    function paint() {
      const n = calc(), q = quote({ from_currency_code: from, to_currency_code: to, amount: Math.min(n, UI.state.wallets[from].cash) }); /* 預覽的換出金額以真實餘額為上限 */
      preview.replaceChildren(
        h('span', { class: 'ui-member__cap' }, UI.t('exchange.max', '可換出 {amount}', { amount: UI.money.format(UI.state.wallets[from].cash, from) })),
        h('strong', { class: 'num' }, UI.t('exchange.got', '預估收到 {amount}', { amount: UI.money.format(q.got, to) })),
        ...(n > 0 && from !== to ? [h('span', { class: 'ui-member__cap' }, UI.t('exchange.after', '換出後 {from} 剩餘流水要求 {srcRequired};{to} 新增流水要求 {addRequired}', { from, srcRequired: UI.money.format(q.srcRequired, from), to, addRequired: UI.money.format(q.addRequired, to) }))] : []));
    }
    function submit(e) {
      e.preventDefault();
      const res = Features.exchange.submit({ from_currency_code: from, to_currency_code: to, amount: amt.field.value });
      if (!res.ok) {
        const E = { EXCHANGE_SAME_CURRENCY: () => UI.t('exchange.err.same', '請選擇不同的幣種'), EXCHANGE_AMOUNT_INVALID: () => UI.t('wallet.page.err.min', '請輸入大於 0 的金額'),
          EXCHANGE_AMOUNT_EXCEEDS_BALANCE: () => UI.t('exchange.err.max', '超過可換出的真實餘額'), EXCHANGE_AMOUNT_TOO_SMALL: () => UI.t('exchange.err.small', '換出金額太小,換不到 {to}', { to }) };
        if (res.error_code === 'UNAUTHENTICATED') UI.toast(UI.t('wallet.page.login.title', '登入以使用錢包')); /* 比照提款分頁:跳提示、不出現程式錯誤 */
        else if (E[res.error_code]) amt.setError(E[res.error_code]());
        return;
      }
      amt.setError('');
      UI.toast(UI.t('exchange.done', '已換匯:{amount} → {to}', { amount: UI.money.format(res.n, from), to })); if (onDone) onDone();
    }
    const multiple = UI.money.turnoverMultiple();
    const form = h('form', { class: 'exchange-form', novalidate: true, onSubmit: submit }, fromSel, toSel, amt, preview,
      h('p', { class: 'auth-note' }, multiple > 0 ? UI.t('exchange.note', '只能換出真實餘額,彩金不可換匯。換入的金額視同存款,換入的錢包需完成 {multiple} 倍流水,下注多少、解鎖多少可出款;換出後剩餘的錢包只保留剩餘餘額對應的流水要求。', { multiple })
        : UI.t('exchange.note.none', '只能換出真實餘額,彩金不可換匯。換入的金額視同存款,換入的錢包沒有出金流水要求;換出後剩餘的錢包只保留剩餘餘額對應的流水要求。')),
      UI.button({ label: UI.t('exchange.confirm', '確認換匯'), type: 'submit', size: 'lg', full: true }));
    paint();
    return form;
  };
})();
