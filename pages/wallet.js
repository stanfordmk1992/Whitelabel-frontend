/* 頁面:錢包二級頁 — 存款 / 提款 / 換匯三個分頁,頂部列錢包標籤與個人中心資訊卡共用此頁。
   網址:#/wallet?tab=deposit|withdraw|exchange&to=幣種。只做組裝,金額顯示一律走 UI.money */
Pages.wallet = function (params) {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: '返回' });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, '我的錢包'),
      UI.callout({ icon: 'wallet', title: '登入以使用錢包', cta: { label: '登入', onClick: () => Features.openAuth('login') } }));
  }
  let tab = ['deposit', 'withdraw', 'exchange'].includes(params.get('tab')) ? params.get('tab') : 'deposit';
  const sum = h('div', { class: 'wallet-sum' });
  const list = h('div', { class: 'cur-grid' });
  const pane = h('div', { class: 'wallet-pane' });
  function paintTop() {
    sum.replaceChildren(h('span', { class: 'ui-member__cap' }, '合併估值'), h('strong', { class: 'num' }, UI.money.usdt(UI.money.total())));
    /* 幣種卡片:一張卡一個幣種(UI.currencyCard),金額為 0 的幣種不顯示(Features.walletHeld);卡片上有選用與提款入口 */
    const shown = Features.walletHeld();
    list.replaceChildren(...(shown.length ? shown.map((code) => {
      const w = UI.state.wallets[code], now = UI.state.currency === code;
      return UI.currencyCard({ code, amount: w.cash, current: now,
        note: `${w.bonus ? `彩金 ${UI.money.format(w.bonus, code)}(不可提領)` : '無彩金'}${w.turnover_required > 0 ? ` · 出金流水要求 ${UI.money.format(w.turnover_required, code)}` : ''}`,
        actions: [
          UI.button({ label: '選用', size: 'sm', variant: 'secondary', disabled: now, onClick: () => { Features.selectCurrency(code); paintTop(); paintPane(); } }),
          UI.button({ label: '提款', size: 'sm', icon: 'wallet', onClick: () => { UI.state.currency = code; tab = 'withdraw'; tabs.setValue ? tabs.setValue('withdraw') : null; Features.emitWalletChange(); paintTop(); paintPane(); window.scrollTo(0, 0); UI.toast(`${code} 提款`); } })] });
    }) : [h('div', { class: 'lobby-empty' }, '目前沒有餘額,先存款或換匯即可看到幣種卡片。')]));
  }
  const cur = () => UI.state.currency;
  function amountForm({ kind }) {
    const isDep = kind === 'deposit';
    const amt = UI.input({ label: isDep ? '存款金額' : '提款金額', name: kind + '_amount', placeholder: `輸入 ${cur()} 數量`, autocomplete: 'off' });
    const method = UI.select({ label: isDep ? '支付方式' : '收款方式', options: MOCK.payment_methods });
    const w = UI.state.wallets[cur()];
    const quick = isDep ? h('div', { class: 'quick-amounts' }, MOCK.quick_amounts.map((n) => UI.button({ label: String(n), size: 'sm', variant: 'secondary', onClick: () => { amt.field.value = n; } }))) : null;
    const note = isDep
      ? '入帳後需完成 1 倍流水才可出金。'
      : `彩金不可提領。${w.turnover_required > 0 ? `${cur()} 目前尚有出金流水要求 ${UI.money.format(w.turnover_required, cur())},完成後才可提款。` : '目前沒有出金流水要求。'}可提領上限為真實餘額 ${UI.money.format(w.cash, cur())}。`;
    return h('form', { class: 'exchange-form', novalidate: true, onSubmit: (e) => {
      e.preventDefault();
      const n = parseFloat(amt.field.value);
      if (!(n > 0)) { amt.setError('請輸入大於 0 的金額'); return; }
      if (!isDep && n > w.cash) { amt.setError('超過可提領的真實餘額'); return; }
      if (!isDep && w.turnover_required > 0) { amt.setError('尚未完成出金流水要求'); return; }
      amt.setError(''); UI.toast(`${isDep ? '存款' : '提款'}申請已送出`);
    } }, amt, quick, method, h('p', { class: 'auth-note' }, note), UI.button({ label: isDep ? '確認存款' : '確認提款', type: 'submit', size: 'lg', full: true }));
  }
  function paintPane() {
    pane.replaceChildren(tab === 'exchange' ? Features.exchangeForm({ to: params.get('to') || undefined, onDone: () => { paintTop(); paintPane(); } }) : amountForm({ kind: tab }));
  }
  const tabs = UI.tabs({ label: '錢包功能', value: tab, items: [{ value: 'deposit', label: '存款' }, { value: 'withdraw', label: '提款' }, { value: 'exchange', label: '換匯' }],
    onChange: (v) => { tab = v; paintPane(); } });
  /* 錢包變動:重畫上方區塊;當前幣種和上次畫的不同(例如從頂部列切換)時也重畫表單區,表單才會換成新的幣種(REQ-0023 R-23a) */
  let lastCur = cur();
  const unsub = Features.onWalletChange(() => { if (!sum.isConnected) return; paintTop(); if (cur() !== lastCur) { lastCur = cur(); paintPane(); } });
  paintTop(); paintPane();
  return h('div', { class: 'page page--narrow wallet-page' }, back, h('h1', { class: 'page-title' }, '我的錢包'),
    h('section', { class: 'wallet-card' }, sum), tabs, pane,
    h('section', null, UI.sectionHeader({ title: '幣種錢包' }), list));
};
