/* 頁面:錢包二級頁 — 頂部操作區三顆按鈕(存款、換匯、提款)切換下方的表單,頂部列錢包標籤與個人中心資訊卡共用此頁。
   網址:#/wallet?tab=deposit|withdraw|exchange&to=幣種。只做組裝,金額顯示一律走 UI.money。提款表單(REQ-0060):驗證等級不足只顯示引導;表單選已儲存的地址、顯示手續費與實際到帳,檢查通過後開確認彈窗(6 位驗證碼)再建提款單,檢查與建單都在 Features.withdraw */
Pages.wallet = function (params) {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, UI.t('route.wallet', '我的錢包')),
      UI.callout({ icon: 'wallet', title: UI.t('wallet.page.login.title', '登入以使用錢包'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  let tab = ['deposit', 'withdraw', 'exchange'].includes(params.get('tab')) ? params.get('tab') : 'deposit';
  const sum = h('div', { class: 'wallet-sum' });
  const list = h('div', { class: 'cur-grid' });
  const pane = h('div', { class: 'wallet-pane' });
  const paneHead = h('div', { class: 'wallet-pane-head' });
  const TAB_LABEL = () => ({ deposit: UI.t('wallet.deposit', '存款'), exchange: UI.t('wallet.exchange', '換匯'), withdraw: UI.t('wallet.withdraw', '提款') });
  function paintTop() {
    sum.replaceChildren(h('span', { class: 'ui-member__cap' }, UI.t('wallet.page.total', '合併估值')), h('strong', { class: 'num' }, UI.money.usdt(UI.money.total())));
    /* 幣種卡片(REQ-0084):一張卡一個幣種,只有圖標與綜合餘額(真實餘額+彩金)與「當前」標記,不能點、沒有按鈕;餘額為 0 的幣種不顯示(Features.walletHeld);切換幣種只在頂部列 */
    const shown = Features.walletHeld();
    list.replaceChildren(...(shown.length ? shown.map((code) => UI.currencyCard({ code, amount: Features.walletBalance(code), current: UI.state.currency === code })) : [h('div', { class: 'lobby-empty' }, UI.t('wallet.page.empty', '目前沒有餘額,先存款或換匯即可看到幣種卡片。'))]));
  }
  const cur = () => UI.state.currency;
  let withdrawRefresh = null; /* 目前提款表單的就地更新函式(不在提款表單時是 null) */
  /* 存款與提款的「網路或支付方式」選項依目前幣種類型(REQ-0059):加密貨幣 → 該幣種可用的網路(存款網路資料),法幣 → 支付方式。表單的畫面只讀 MOCK 與 UI,Features.deposit 只在按下確認存款後才呼叫 */
  const curType = () => (MOCK.currencies.find((c) => c.currency_code === cur()) || {}).currency_type;
  /* 提款表單(REQ-0060):驗證等級不足只顯示引導(判定只呼叫 Features.kyc.isVerified);目前幣種沒有地址時保留說明、隱藏表單改顯示引導;
     表單選已儲存的地址 → 顯示手續費、上下限與實際到帳 → 檢查通過開確認彈窗 → 驗證碼正確才建單。還有流水要求時最下方多一塊示範控制;金額輸入框下方一行寫可出款金額(REQ-0085) */
  function withdrawForm() {
    const W = Features.withdraw, code = cur(), w = UI.state.wallets[code], pane2 = (...kids) => h('div', { class: 'withdraw-pane' }, ...kids.filter(Boolean));
    if (!Features.kyc.isVerified()) {
      const pending = (MOCK.member.kyc_application || {}).kyc_status === 'pending';
      return pane2(UI.callout({ icon: 'shield', title: pending ? UI.t('wd.kyc.pending', '身分驗證審核中') : UI.t('wd.kyc.need', '完成身分驗證後才能提款'), cta: { label: UI.t('wd.kyc.go', '前往身分驗證'), href: '#/kyc' } }));
    }
    const note = h('p', { class: 'auth-note' }, UI.t('wallet.page.note.withdraw', '彩金不可提領。'));
    /* 可出款金額那一行(REQ-0085 R-04):放在金額輸入框的說明文字位置(Input.setHint),每次錢包變動就地更新,不重建輸入框;流水歸零時示範控制整塊移除 */
    let amt = null, box = null, demoShown = false;
    const limitText = () => {
      const base = UI.t('wallet.page.withdrawable', '可出款金額 {amount}', { amount: UI.money.format(W.withdrawable(code), code) });
      return w.turnover_required > 0 ? `${base} ${UI.t('wallet.page.withdrawable.req', '尚有出金流水 {amount},下注多少、解鎖多少。', { amount: UI.money.format(w.turnover_required, code) })}` : base;
    };
    /* 示範控制顯示條件(REQ-0086 R-07④):這個幣種還有存款流水,或還有鎖定中的獎勵彩金 */
    const demoOn = () => w.turnover_required > 0 || UI.bonus.hasLocked(code);
    withdrawRefresh = () => {
      if (amt) amt.setHint(limitText());
      if (!box) return;
      const on = demoOn(); /* 就地顯示或隱藏,不重建表單(輸入框內容保留):例如在提款分頁領取帶流水的獎勵後,示範控制自己出現 */
      if (on && !demoShown) box.append(demo); else if (!on && demoShown) demo.remove();
      demoShown = on;
    };
    /* 解鎖提示與事件(REQ-0086 R-08②):依 betDemo、turnoverDone 回傳的 unlocked 逐筆(領取先後)跳提示、記 reward_unlock */
    const announce = (res) => (res.unlocked || []).forEach((g) => {
      UI.toast(UI.t('rewards.unlocked', '{title} 已解鎖,{amount} 轉入真實餘額', { title: UI.bonus.titleOf(g), amount: UI.money.format(g.amount, g.currency_code) }));
      if (UI.track) UI.track('reward_unlock', { content_id: g.content_id, amount: g.amount, currency_code: g.currency_code });
    });
    /* 示範控制(FP-14、REQ-0085 R-06、REQ-0086 R-07):還有存款流水或鎖定中的獎勵才顯示;「模擬完成流水」歸零、解鎖全部並重畫,「模擬下注」就地更新(輸入框內容保留) */
    const demo = h('section', { class: 'wallet-card deposit-demo' }, h('p', { class: 'deposit-demo__title' }, UI.t('dep.demo.title', '示範控制(正式環境沒有這一塊)')),
      h('div', { class: 'deposit-acts' },
        UI.button({ label: UI.t('wd.demo.bet', '模擬下注'), variant: 'secondary', size: 'sm', onClick: () => {
          const res = W.betDemo(code);
          if (res.ok) { if (UI.track) UI.track('withdraw_bet_demo', { currency_code: code }); announce(res); } } }),
        UI.button({ label: UI.t('wd.demo.turnover', '模擬完成流水'), variant: 'secondary', size: 'sm', onClick: () => {
          const res = W.turnoverDone(code);
          if (res.ok) { if (UI.track) UI.track('withdraw_turnover_demo', { currency_code: code }); announce(res); }
          paintPane(); } })));
    demoShown = demoOn();
    const pane3 = (...kids) => (box = pane2(...kids, demoShown ? demo : null));
    const addrs = W.addresses(code), crypto = W.isCrypto(code);
    if (!addrs.length) {
      return pane3(note, UI.callout({ icon: 'wallet', title: UI.t('wd.noaddr', '還沒有這個幣種的收款地址,請先新增'), cta: { label: UI.t('wd.addr.add', '新增地址'), href: '#/withdraw-addresses' } }));
    }
    amt = UI.input({ label: UI.t('wallet.page.amount.withdraw', '提款金額'), name: 'withdraw_amount', placeholder: UI.t('wallet.page.placeholder', '輸入 {cur} 數量', { cur: code }), autocomplete: 'off', amount: true, scale: UI.money.scale(code), onInput: () => paintInfo() });
    amt.setHint(limitText());
    const addrLabel = (a) => [a.label, W.isCrypto(a.currency_code) ? a.network_code : a.bank_name, W.mask(a.wallet_address)].filter(Boolean).join(' · ');
    const sel = UI.select({ label: UI.t('dep.row.address', '收款地址'), name: 'address_id', options: [{ value: '', label: UI.t('kyc.select.placeholder', '請選擇') }].concat(addrs.map((a) => ({ value: a.address_id, label: addrLabel(a) }))),
      onChange: () => { sel.setError(''); paintInfo(); } });
    const info = h('div', { class: 'li-group' });
    function paintInfo() {
      const a = W.address(sel.field.value), r = a && a.currency_code === code ? W.rule(code, a.network_code) : null;
      if (!r) { info.replaceChildren(); return; }
      const p = UI.money.parse(amt.field.value, code), n = p.ok ? p.n : NaN, line = (title, meta) => UI.listItem({ detail: true, title, meta });
      const rows = [line(UI.t('rec.d.fee', '手續費'), UI.money.format(r.withdraw_fee_amount, code)), line(UI.t('wd.min', '最低提款額'), UI.money.format(r.min_withdraw_amount, code))];
      if (Number.isFinite(r.max_withdraw_amount)) rows.push(line(UI.t('wd.max', '單筆上限'), UI.money.format(r.max_withdraw_amount, code))); /* 沒設上限就不顯示這一列 */
      rows.push(line(UI.t('wd.receive', '實際到帳'), Number.isFinite(n) && n > r.withdraw_fee_amount ? UI.money.format(UI.money.sub(n, r.withdraw_fee_amount), code) : '—'));
      info.replaceChildren(...rows);
    }
    const showErr = (res) => {
      const E = { WITHDRAW_AMOUNT_INVALID: [amt, () => UI.t('wallet.page.err.min', '請輸入大於 0 的金額')], WITHDRAW_ADDRESS_REQUIRED: [sel, () => UI.t('wd.err.address', '請選擇收款地址')],
        WITHDRAW_AMOUNT_BELOW_MIN: [amt, () => UI.t('wd.err.min', '最低提款額為 {amount}', { amount: UI.money.format(res.min, code) })],
        WITHDRAW_AMOUNT_ABOVE_MAX: [amt, () => UI.t('wd.err.max', '單筆提款上限為 {amount}', { amount: UI.money.format(res.max, code) })],
        WITHDRAW_AMOUNT_EXCEEDS_BALANCE: [amt, () => UI.t('wallet.page.err.max', '超過可提領的真實餘額')], WITHDRAW_AMOUNT_NOT_ABOVE_FEE: [amt, () => UI.t('wd.err.fee', '提款金額需大於手續費')],
        WITHDRAW_TURNOVER_INCOMPLETE: [amt, () => UI.t('wallet.page.err.req', '尚有出金流水未完成,目前可出款 {amount}', { amount: UI.money.format(res.withdrawable, code) })] }[res.error_code];
      if (E) E[0].setError(E[1]());
    };
    let sent = false; /* 確認送出後到轉頁前鎖住,快速連按只建一張單 */
    function openConfirm(chk) {
      const submitBtn = UI.button({ label: UI.t('wallet.page.confirm.withdraw', '確認提款'), type: 'submit', size: 'lg', full: true, disabled: true });
      const codeIn = UI.codeInput({ onInput: (v) => { codeIn.setError(''); submitBtn.disabled = v.length < 6; } });
      const a = chk.address, line = (title, meta) => UI.listItem({ detail: true, title, meta });
      const rows = [line(UI.t('rec.filter.currency', '幣種'), code), line(UI.t('wallet.page.amount.withdraw', '提款金額'), UI.money.format(chk.n, code)), line(UI.t('rec.d.fee', '手續費'), UI.money.format(chk.fee, code)),
        line(UI.t('wd.receive', '實際到帳'), UI.money.format(chk.receive, code)),
        crypto ? line(UI.t('dep.row.network', '網路'), a.network_code) : line(UI.t('wd.row.bank', '銀行名稱'), a.bank_name), crypto ? null : line(UI.t('wd.row.holder', '戶名'), a.account_name),
        line(crypto ? UI.t('dep.row.address', '收款地址') : UI.t('dep.row.account', '收款帳號'), a.wallet_address)].filter(Boolean);
      let m;
      const onConfirm = (e) => {
        e.preventDefault();
        if (sent) return;
        const v = codeIn.getValue();
        if (v.length < 6) return;
        sent = true;
        const res = Features.withdraw.create({ currency_code: code, amount: amt.field.value, address_id: sel.field.value, verify_code: v });
        if (res.ok) { m.close(); location.hash = '#/withdraw/' + res.record.transaction_id; return; }
        sent = false;
        if (res.error_code === 'VERIFY_CODE_INVALID') { codeIn.setError(UI.t('auth.code.wrong', '驗證碼錯誤')); codeIn.clear(); submitBtn.disabled = true; return; }
        m.close();
        if (res.error_code === 'WITHDRAW_ADDRESS_REQUIRED') { paintPane(); UI.toast(UI.t('wd.err.gone', '收款地址已不存在,請重新選擇')); }
        else if (res.error_code === 'KYC_LEVEL_INSUFFICIENT') paintPane();
        else if (res.error_code === 'UNAUTHENTICATED') UI.toast(UI.t('wallet.page.login.title', '登入以使用錢包'));
        else showErr(res);
      };
      m = UI.modal({ title: UI.t('wallet.page.confirm.withdraw', '確認提款'), body: h('form', { class: 'withdraw-form', novalidate: true, onSubmit: onConfirm },
        h('div', { class: 'li-group' }, rows),
        h('p', { class: 'auth-note' }, UI.state.two_factor_enabled ? UI.t('wd.code.note.2fa', '請輸入驗證器的 6 位驗證碼') : UI.t('wd.code.note', '請輸入簡訊或電子信箱收到的 6 位驗證碼')),
        codeIn, submitBtn) });
      codeIn.focus();
    }
    const submit = UI.button({ label: UI.t('wallet.page.confirm.withdraw', '確認提款'), type: 'submit', size: 'lg', full: true });
    const form = h('form', { class: 'exchange-form', novalidate: true, onSubmit: (e) => {
      e.preventDefault();
      amt.setError(''); sel.setError('');
      const chk = W.check({ currency_code: code, amount: amt.field.value, address_id: sel.field.value });
      if (!chk.ok) { showErr(chk); if (UI.track) UI.track('withdraw_rejected', { error_code: chk.error_code, currency_code: code }); return; }
      const attrs = { withdraw_amount: chk.n, currency_code: code, fee_amount: chk.fee };
      if (crypto) attrs.network_code = chk.address.network_code; else attrs.payment_method_code = 'bank';
      if (UI.track) UI.track('withdraw_submit', attrs);
      openConfirm(chk);
    } }, amt, sel, h('p', { class: 'withdraw-manage' }, UI.link({ label: UI.t('wd.manage', '管理地址'), href: '#/withdraw-addresses' })), info, note, submit);
    return pane3(form);
  }
  function amountForm({ kind }) {
    const isDep = kind === 'deposit', crypto = curType() === 'crypto'; /* 提款分頁走 withdrawForm,這裡只畫存款 */
    const nets = crypto ? (MOCK.deposit_networks || []).filter((n) => n.currency_code === cur()) : [];
    if (isDep && crypto && !nets.length) return h('p', { class: 'deposit-hint' }, UI.t('wallet.page.unavailable', '此幣種暫不開放存款'));
    const amt = UI.input({ label: isDep ? UI.t('wallet.page.amount.deposit', '存款金額') : UI.t('wallet.page.amount.withdraw', '提款金額'), name: kind + '_amount', placeholder: UI.t('wallet.page.placeholder', '輸入 {cur} 數量', { cur: cur() }), autocomplete: 'off', amount: true, scale: UI.money.scale(cur()) });
    const options = crypto ? nets.map((n) => ({ value: n.network_code, label: n.network_code })) : MOCK.payment_methods.map((o) => ({ value: o.value, label: UI.td(o.label) }));
    const hint = isDep ? h('p', { class: 'deposit-hint' }) : null;
    const pick = () => (method.field.value || (options[0] || {}).value);
    const paintHint = () => {
      const code = cur(), v = pick();
      if (crypto) { const n = nets.find((x) => x.network_code === v) || nets[0]; hint.textContent = UI.t('wallet.page.hint.crypto', '最低存款額 {min};需 {count} 次區塊確認後入帳。', { min: UI.money.format(n.min_deposit_amount, code), count: n.confirmations_required }); }
      else { const m = MOCK.payment_methods.find((x) => x.value === v) || MOCK.payment_methods[0]; hint.textContent = UI.t('wallet.page.hint.fiat', '單筆存款額 {min} ~ {max}。', { min: UI.money.format(m.min_deposit_amount, code), max: UI.money.format(m.max_deposit_amount, code) }); }
    };
    const method = UI.select({ label: crypto ? UI.t('dep.row.network', '網路') : UI.t('wallet.page.method.pay', '支付方式'), options, onChange: () => { if (isDep) paintHint(); } });
    if (isDep) paintHint();
    const quick = isDep ? h('div', { class: 'quick-amounts' }, MOCK.quick_amounts.map((n) => UI.button({ label: String(n), size: 'sm', variant: 'secondary', onClick: () => { amt.field.value = n; } }))) : null;
    const multiple = UI.money.turnoverMultiple(), note = multiple > 0 ? UI.t('wallet.page.note.deposit', '入帳後需完成 {multiple} 倍流水,下注多少、解鎖多少可出款。', { multiple }) : UI.t('wallet.page.note.deposit.none', '入帳後沒有出金流水要求。');
    let sent = false; /* 存款送出後到轉頁前鎖住,快速連按只建一張單 */
    const submit = UI.button({ label: UI.t('wallet.page.confirm.deposit', '確認存款'), type: 'submit', size: 'lg', full: true });
    return h('form', { class: 'exchange-form', novalidate: true, onSubmit: (e) => {
      e.preventDefault();
      if (isDep) {
        if (sent) return;
        const res = Features.deposit.create({ currency_code: cur(), amount: amt.field.value, network_code: crypto ? pick() : undefined, payment_method_code: crypto ? undefined : pick() });
        if (!res.ok) {
          if (res.error_code === 'UNAUTHENTICATED') { UI.toast(UI.t('wallet.page.login.title', '登入以使用錢包')); return; } /* 比照提款分頁:送出時已登出 → 跳提示 */
          const E = { DEPOSIT_AMOUNT_INVALID: () => UI.t('wallet.page.err.min', '請輸入大於 0 的金額'),
            DEPOSIT_AMOUNT_BELOW_MIN: () => UI.t('wallet.page.err.depmin', '最低存款額為 {amount}', { amount: UI.money.format(res.min, cur()) }),
            DEPOSIT_AMOUNT_ABOVE_MAX: () => UI.t('wallet.page.err.depmax', '單筆上限為 {amount}', { amount: UI.money.format(res.max, cur()) }),
            DEPOSIT_CURRENCY_UNAVAILABLE: () => UI.t('wallet.page.unavailable', '此幣種暫不開放存款'),
            DEPOSIT_LIMIT_EXCEEDED: () => (res.period === 'weekly' ? UI.t('wallet.page.err.deplimit.weekly', '超過每週存款限額,本週還可存 {amount}', { amount: UI.money.format(res.remaining, cur()) })
              : res.period === 'monthly' ? UI.t('wallet.page.err.deplimit.monthly', '超過每月存款限額,本月還可存 {amount}', { amount: UI.money.format(res.remaining, cur()) })
              : UI.t('wallet.page.err.deplimit.daily', '超過每日存款限額,今日還可存 {amount}', { amount: UI.money.format(res.remaining, cur()) })) };
          amt.setError(E[res.error_code]());
          if (UI.track) UI.track('deposit_rejected', { error_code: res.error_code, currency_code: cur() });
          return;
        }
        sent = true; submit.disabled = true; amt.setError('');
        const attrs = { deposit_amount: res.record.transaction_amount, currency_code: cur(), first_deposit_done: !!MOCK.member.first_deposit_done };
        if (crypto) attrs.network_code = res.record.network_code; else attrs.payment_method_code = res.record.payment_method_code;
        if (UI.track) UI.track('deposit_submit', attrs);
        location.hash = '#/deposit/' + res.record.transaction_id;
        return;
      }
    } }, amt, quick, method, hint, h('p', { class: 'auth-note' }, note), submit);
  }
  /* 表單區上方的標題:文字同按鈕,表示目前顯示哪一個表單(Button 沒有「目前」狀態) */
  function paintHead() { paneHead.replaceChildren(UI.sectionHeader({ title: TAB_LABEL()[tab] })); }
  function paintPane() {
    paintHead(); withdrawRefresh = null;
    pane.replaceChildren(tab === 'exchange' ? Features.exchangeForm({ to: params.get('to') || undefined, onDone: () => { paintTop(); paintPane(); } }) : tab === 'withdraw' ? withdrawForm() : amountForm({ kind: tab }));
  }
  /* 頂部操作區(REQ-0084):存款、換匯主要,提款次要;按了切換下方表單(不改網址),點目前就是的表單不做事 */
  const pickTab = (v) => { if (v === tab) return; tab = v; paintPane(); trackStart(v); };
  const acts = h('div', { class: 'wallet-acts wallet-acts--page' },
    UI.button({ label: UI.t('wallet.deposit', '存款'), onClick: () => pickTab('deposit') }),
    UI.button({ label: UI.t('wallet.exchange', '換匯'), onClick: () => pickTab('exchange') }),
    UI.button({ label: UI.t('wallet.withdraw', '提款'), variant: 'secondary', onClick: () => pickTab('withdraw') }));
  /* 錢包變動:重畫上方區塊;當前幣種和上次畫的不同(例如從頂部列切換)時也重畫表單區,表單才會換成新的幣種(REQ-0023 R-23a) */
  let lastCur = cur();
  const unsub = Features.onWalletChange(() => { if (!sum.isConnected) return; paintTop(); if (cur() !== lastCur) { lastCur = cur(); paintPane(); } if (withdrawRefresh) withdrawRefresh(); });
  paintTop(); paintPane();
  /* 埋點(R-05③):分頁成為目前分頁時記一次;新進入錢包頁記目前分頁,頁內切到另一個分頁記新分頁,點目前分頁、同一分頁重畫不記 */
  function trackStart(t) {
    const to = params.get('to');
    if (t === 'deposit') { if (UI.track) UI.track('deposit_start', { currency_code: cur() }); }
    else if (t === 'withdraw') {
      if (UI.track) UI.track('withdraw_start', { currency_code: cur() });
      if (UI.track && !Features.kyc.isVerified()) UI.track('withdraw_kyc_blocked', { kyc_level: MOCK.member.kyc_level }); /* 驗證等級不足、提款分頁顯示引導(REQ-0060 FP-01) */
    }
    else if (UI.track) UI.track('exchange_start', { to_currency_code: to || undefined });
  }
  if (UI.track && UI.track.fresh()) trackStart(tab);
  return h('div', { class: 'page page--narrow wallet-page' }, back, h('h1', { class: 'page-title' }, UI.t('route.wallet', '我的錢包')),
    h('section', { class: 'wallet-card' }, sum, acts), h('section', { class: 'wallet-form' }, paneHead, pane),
    h('section', null, UI.sectionHeader({ title: UI.t('wallet.page.curlist', '幣種錢包') }), list));
};
