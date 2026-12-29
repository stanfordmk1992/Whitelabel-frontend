/* 頁面:提款地址簿(REQ-0060)— 網址 #/withdraw-addresses。列出會員儲存的收款地址(依幣種分組,地址遮罩),可新增(彈窗表單,要 6 位驗證碼)與刪除(二次確認);地址不能修改,刪除後重新新增。
   入口只在錢包頁提款分頁的「管理地址」。檢查與資料都在 Features.withdraw(R-05、R-09),頁面只呼叫並把錯誤標在對的欄位。訪客顯示登入引導。
   埋點:新增與刪除成功時記 withdraw_address_add、withdraw_address_delete(不帶地址、帳號、戶名、銀行名稱、自訂名稱與驗證碼) */
Pages.withdrawAddresses = function () {
  const { h } = UI, W = Features.withdraw;
  const back = UI.backBar({ fallback: '#/wallet?tab=withdraw', label: UI.t('back.label', '返回') });
  const title = h('h1', { class: 'page-title' }, UI.t('route.withdraw.addresses', '提款地址簿'));
  const shell = (...kids) => h('div', { class: 'page page--narrow' }, back, title, ...kids);
  if (!UI.state.loggedIn) {
    return shell(UI.callout({ icon: 'wallet', title: UI.t('wd.addr.login', '登入以管理提款地址'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const body = h('div', { class: 'withdraw-addresses' });
  const ERR_TEXT = { network: () => UI.t('wd.addr.err.network', '請選擇網路'), currency: () => UI.t('wd.addr.err.currency', '請選擇幣種'),
    address: (crypto) => (crypto ? UI.t('wd.addr.err.address', '地址需為 20~100 個英數字') : UI.t('wd.addr.err.account', '帳號需為 6~20 位數字')),
    bank: () => UI.t('wd.addr.err.bank', '銀行名稱需為 2~50 字'), holder: () => UI.t('wd.addr.err.holder', '戶名需為 2~50 字'), label: () => UI.t('wd.addr.err.label', '自訂名稱最多 20 字') };
  const withdrawable = () => MOCK.currencies.map((c) => c.currency_code).filter((code) => (W.isCrypto(code) ? W.networks(code).some((n) => W.rule(code, n.network_code)) : !!W.rule(code)));

  function paint() {
    const parts = [UI.button({ label: UI.t('wd.addr.add', '新增地址'), size: 'lg', full: true, onClick: () => openAdd() })];
    const groups = MOCK.currencies.map((c) => c.currency_code).filter((code) => W.addresses(code).length);
    if (!groups.length) {
      parts.push(UI.emptyState({ icon: 'wallet', title: UI.t('wd.addr.empty', '還沒有儲存任何收款地址'), action: { label: UI.t('wd.addr.add', '新增地址'), onClick: () => openAdd() } }));
    }
    for (const code of groups) {
      parts.push(h('section', null, UI.sectionHeader({ title: code }), h('div', { class: 'li-group' }, W.addresses(code).map((a) => {
        const crypto = W.isCrypto(a.currency_code);
        const meta = crypto ? `${a.network_code} · ${W.mask(a.wallet_address)}` : `${a.bank_name} · ${a.account_name} · ${W.mask(a.wallet_address)}`;
        return UI.listItem({ title: a.label || (crypto ? a.network_code : a.bank_name), desc: meta, trailing: UI.button({ label: UI.t('wd.addr.delete', '刪除'), variant: 'secondary', size: 'sm', ariaLabel: UI.t('wd.addr.delete.aria', '刪除地址 {name}', { name: a.label || a.wallet_address }), onClick: () => confirmDelete(a) }) });
      }))));
    }
    body.replaceChildren(...parts);
  }

  function confirmDelete(a) {
    const m = UI.modal({ title: UI.t('wd.addr.delete.title', '刪除地址'), body: h('p', null, UI.t('wd.addr.delete.body', '確定要刪除這個收款地址嗎?已建立的提款單不受影響。')),
      actions: [UI.button({ label: UI.t('back.label', '返回'), variant: 'secondary', onClick: () => m.close() }),
        UI.button({ label: UI.t('wd.addr.delete.ok', '確認刪除'), onClick: () => {
          const res = W.deleteAddress(a.address_id); m.close();
          if (res.ok) { if (UI.track) UI.track('withdraw_address_delete', { currency_code: a.currency_code }); UI.toast(UI.t('wd.addr.deleted', '地址已刪除')); } else UI.toast(UI.t('wd.addr.notfound', '找不到這個地址'));
          paint(); } })] });
  }

  /* 新增:幣種改變時整個表單重畫(網路或銀行欄位跟著換),已填的內容保留在 draft */
  function openAdd() {
    const codes = withdrawable();
    const draft = { currency_code: codes.includes(UI.state.currency) ? UI.state.currency : codes[0], network_code: '', wallet_address: '', bank_name: '', account_name: '', label: '' };
    const modalBody = h('div', { class: 'withdraw-form' });
    let m;
    function render() {
      const crypto = W.isCrypto(draft.currency_code);
      const nets = crypto ? W.networks(draft.currency_code).filter((n) => W.rule(draft.currency_code, n.network_code)) : [];
      const cur = UI.select({ label: UI.t('rec.filter.currency', '幣種'), name: 'currency_code', value: draft.currency_code, options: codes.map((c) => ({ value: c, label: c })),
        onChange: (v) => { keep(); draft.currency_code = v; draft.network_code = ''; render(); } });
      const net = crypto ? UI.select({ label: UI.t('dep.row.network', '網路'), name: 'network_code', value: draft.network_code,
        options: [{ value: '', label: UI.t('kyc.select.placeholder', '請選擇') }].concat(nets.map((n) => ({ value: n.network_code, label: n.network_code }))) }) : null;
      const addr = UI.input({ label: crypto ? UI.t('rec.d.address', '地址') : UI.t('dep.row.account', '收款帳號'), name: 'wallet_address', value: draft.wallet_address, autocomplete: 'off' });
      const bank = crypto ? null : UI.input({ label: UI.t('wd.row.bank', '銀行名稱'), name: 'bank_name', value: draft.bank_name, autocomplete: 'off' });
      const holder = crypto ? null : UI.input({ label: UI.t('wd.row.holder', '戶名'), name: 'account_name', value: draft.account_name, autocomplete: 'off' });
      const label = UI.input({ label: UI.t('wd.addr.label', '自訂名稱(選填)'), name: 'label', value: draft.label, autocomplete: 'off' });
      const submit = UI.button({ label: UI.t('wd.addr.save', '儲存地址'), type: 'submit', size: 'lg', full: true, disabled: true });
      const code = UI.codeInput({ onInput: (v) => { code.setError(''); submit.disabled = v.length < 6; } });
      function keep() {
        if (net) draft.network_code = net.field.value;
        draft.wallet_address = addr.field.value; draft.label = label.field.value;
        if (bank) { draft.bank_name = bank.field.value; draft.account_name = holder.field.value; }
      }
      const fieldOf = { network: net, address: addr, bank, holder, label, currency: cur };
      const onSubmit = (e) => {
        e.preventDefault();
        const v = code.getValue();
        if (v.length < 6) return;
        keep();
        for (const f of [cur, net, addr, bank, holder, label]) if (f) f.setError('');
        const res = W.addAddress({ currency_code: draft.currency_code, network_code: draft.network_code, wallet_address: draft.wallet_address, bank_name: draft.bank_name, account_name: draft.account_name, label: draft.label, verify_code: v });
        if (res.ok) {
          m.close(); if (UI.track) UI.track('withdraw_address_add', { currency_code: res.address.currency_code, network_code: res.address.network_code });
          UI.toast(UI.t('wd.addr.added', '地址已新增')); paint(); return;
        }
        if (res.error_code === 'VERIFY_CODE_INVALID') { code.setError(UI.t('auth.code.wrong', '驗證碼錯誤')); code.clear(); submit.disabled = true; return; }
        if (res.error_code === 'WITHDRAW_ADDRESS_DUPLICATE') { addr.setError(UI.t('wd.addr.err.dup', '這個地址已經儲存過了')); return; }
        const f = fieldOf[res.field];
        if (f) f.setError(ERR_TEXT[res.field](crypto));
        code.clear(); submit.disabled = true;
      };
      modalBody.replaceChildren(h('form', { class: 'withdraw-form', novalidate: true, onSubmit },
        cur, net, bank, holder, addr, label,
        h('p', { class: 'auth-note' }, UI.state.two_factor_enabled ? UI.t('wd.code.note.2fa', '請輸入驗證器的 6 位驗證碼') : UI.t('wd.code.note', '請輸入簡訊或電子信箱收到的 6 位驗證碼')),
        code, submit));
    }
    m = UI.modal({ title: UI.t('wd.addr.add', '新增地址'), body: modalBody });
    render();
  }

  paint();
  return shell(body);
};
