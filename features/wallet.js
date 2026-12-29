/* 功能:錢包事件匯流排與入口。錢包的表單只有一份:二級頁 #/wallet(pages/wallet.js)。
   頂部列錢包標籤的入口(REQ-0023):視窗寬 960 以上開 PC 錢包彈窗(金額、存款/換匯/提款、幣種卡片),以下開手機幣種清單(底部抽屜);表單不搬進彈窗。
   共用函式:walletHeld(持有幣種)、walletBalance(綜合餘額,顯示用)、selectCurrency(切換當前幣種)、walletRows(幣種清單的列,PC 下拉與手機清單共用)。 */
window.Features = window.Features || {};
(function () {
  const { h } = UI;
  const listeners = [];
  Features.onWalletChange = (fn) => listeners.push(fn);
  Features.emitWalletChange = () => listeners.forEach((fn) => fn());
  Features.openWallet = function (tab) { location.hash = `#/wallet${tab ? '?tab=' + tab : ''}`; };

  /* 持有的幣種代碼(真實餘額加彩金大於 0),順序同示範資料的幣種順序;餘額由使用端自己讀 UI.state.wallets[代碼] */
  Features.walletHeld = function () {
    return MOCK.currencies.map((c) => c.currency_code).filter((code) => { const w = UI.state.wallets[code]; return !!w && w.cash + w.bonus > 0; });
  };

  /* 綜合餘額(REQ-0084):真實餘額 cash + 彩金 bonus,用 UI.money.add 精確相加;錢包不存在回 0。只用在「顯示」(頂部列、幣種清單、彈窗、幣種卡);提款、換匯的可用金額與檢查仍只用 cash */
  Features.walletBalance = function (code) {
    const w = UI.state.wallets[code];
    return w ? UI.money.add(w.cash, w.bonus) : 0;
  };

  /* 切換當前幣種:已經是當前幣種、或不是已知幣種就不做事(不檢查是否持有);當前幣種不存進瀏覽器 */
  Features.selectCurrency = function (code) {
    if (code === UI.state.currency || !MOCK.currencies.some((c) => c.currency_code === code)) return;
    UI.state.currency = code;
    if (UI.track) UI.track('currency_switch', { currency_code: code });
    Features.emitWalletChange();
    UI.toast(UI.t('wallet.switched', '當前幣種已切換為 {code}', { code }));
  };

  /* 幣種清單的列:持有的每個幣種一列,內容是「幣種圖標(20)+ 綜合餘額的數字」(REQ-0083,沒有代碼文字、沒有副標),當前幣種右側多一個「當前」標記;點了以代碼呼叫 onSelect。
     輔助名稱與滑鼠停留提示是完整金額與代碼「842.50 USDT」,當前幣種再接「當前」 */
  Features.walletRows = function ({ onSelect } = {}) {
    return Features.walletHeld().map((code) => {
      const bal = Features.walletBalance(code), now = UI.state.currency === code;
      return UI.listItem({
        lead: UI.coinIcon({ code, size: 20 }), title: UI.money.number(bal, code), chevron: false,
        ariaLabel: UI.money.format(bal, code) + (now ? `,${UI.t('cur.current', '當前')}` : ''),
        trailing: now ? UI.badge({ label: UI.t('cur.current', '當前'), tone: 'brand' }) : null,
        onClick: () => { if (onSelect) onSelect(code); },
      });
    });
  };

  /* 呈現方式在點擊當下判斷:寬度斷點必須與 css 的 960px 相同(全站唯一用 matchMedia 判斷寬度斷點的地方)。
     REQ-0084:沒有滑鼠的裝置((hover: none),例平板橫放)不論寬度都開手機的幣種清單,這類裝置只能從頂部列切換幣種 */
  const isDesktop = () => window.matchMedia('(min-width: 960px)').matches && !window.matchMedia('(hover: none)').matches;
  /* 關閉後把焦點放到當下頂部列的錢包標籤(頂部列重畫後原本的標籤可能已不在頁面上;比照獎勵抽屜) */
  function focusChip() { const chip = document.querySelector('.ui-wallet'); if (chip) chip.focus(); }
  const emptyText = () => h('div', { class: 'lobby-empty' }, UI.t('wallet.panel.empty', '目前沒有餘額'));

  Features.openWalletEntry = function () { return isDesktop() ? Features.openWalletModal() : Features.openWalletList(); };

  /* PC 錢包彈窗(REQ-0083:當前幣種餘額與幣種卡都是「幣種圖標+數字」,REQ-0084:數字是綜合餘額):當前幣種金額、存款/換匯(主要)/提款(次要)(先關彈窗再進錢包頁對應表單)、持有幣種的卡片(只有代碼與金額) */
  Features.openWalletModal = function () {
    const code = UI.state.currency, bal = Features.walletBalance(code), held = Features.walletHeld();
    let m;
    const go = (tab) => () => { m.close(); Features.openWallet(tab); };
    m = UI.modal({ title: UI.t('wallet.group', '錢包'), onClose: focusChip,
      body: h('div', { class: 'wallet-body' },
        h('div', { class: 'wallet-sum wallet-sum--coin' }, h('span', { class: 'ui-member__cap' }, UI.t('wallet.panel.current', '當前幣種')),
          h('strong', { class: 'num', role: 'img', 'aria-label': UI.money.format(bal, code), title: UI.money.format(bal, code) }, UI.coinIcon({ code, size: 24 }), h('span', null, UI.money.number(bal, code)))),
        h('div', { class: 'wallet-acts' },
          UI.button({ label: UI.t('wallet.deposit', '存款'), onClick: go('deposit') }),
          UI.button({ label: UI.t('wallet.exchange', '換匯'), onClick: go('exchange') }),
          UI.button({ label: UI.t('wallet.withdraw', '提款'), variant: 'secondary', onClick: go('withdraw') })),
        held.length ? h('div', { class: 'cur-grid' }, held.map((c) => UI.currencyCard({ code: c, amount: Features.walletBalance(c) }))) : emptyText()) });
    return m;
  };

  /* 手機幣種清單(底部抽屜):持有幣種的列(點了切換並關閉)、底部一顆「錢包」進錢包頁 */
  Features.openWalletList = function () {
    let m;
    const rows = Features.walletRows({ onSelect: (code) => { Features.selectCurrency(code); m.close(); } });
    m = UI.modal({ title: UI.t('wallet.panel.pick', '選擇幣種'), onClose: focusChip,
      body: h('div', null, rows.length ? rows : emptyText()),
      actions: [UI.button({ label: UI.t('wallet.group', '錢包'), size: 'lg', full: true, onClick: () => { m.close(); Features.openWallet(); } })] });
    return m;
  };
})();
