/* 頁面:存款單(REQ-0059)— 網址 #/deposit/{transaction_id}。存款單就是交易紀錄的一筆(類型存款);狀態改變一律就地重畫,不改網址。
   加密貨幣:網路、收款地址(可複製)、示意 QR、注意事項;法幣:銀行轉帳的收款帳戶或 QR 支付的示意 QR。示範控制區塊只在待付款、確認中出現,呼叫的就是 Features.deposit 的正式函式。
   訪客顯示登入引導;訂單不存在或不是存款顯示空狀態。示意 QR 由內容(地址或單號)算出固定圖樣,旁邊標明不可掃描。資料與狀態規則走 Features.deposit、UI.records */
Pages.deposit = function (id) {
  const { h } = UI, R = UI.records, D = Features.deposit;
  const back = UI.backBar({ fallback: '#/wallet?tab=deposit', label: UI.t('back.label', '返回') });
  const title = h('h1', { class: 'page-title' }, UI.t('route.deposit', '存款單'));
  const shell = (...kids) => h('div', { class: 'page page--narrow' }, back, title, ...kids);
  if (!UI.state.loggedIn) {
    return shell(UI.callout({ icon: 'wallet', title: UI.t('dep.login.title', '登入以查看存款單'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const toWallet = () => { location.hash = '#/wallet?tab=deposit'; };
  const first = D.get(id);
  if (!first) {
    return shell(UI.emptyState({ icon: 'receipt', title: UI.t('dep.notfound', '找不到這張存款單'), action: { label: UI.t('dep.to_wallet', '返回錢包'), onClick: toWallet } }));
  }
  if (UI.track && UI.track.fresh()) UI.track('deposit_order_view', { transaction_id: id, transaction_status: first.transaction_status }); /* 就地重畫(網址不變)不會重複記 */

  /* 示意 QR(R-09):21×21 格,三個角固定是定位框,其餘由內容雜湊出來的偽亂數決定;同一內容每次長得一樣 */
  function qr(text) {
    const N = 21;
    let seed = 2166136261;
    for (const ch of String(text)) { seed ^= ch.charCodeAt(0); seed = Math.imul(seed, 16777619) >>> 0; }
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed >>> 15) & 1; };
    const finder = (r, c) => {
      for (const [r0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]]) {
        const dr = r - r0, dc = c - c0;
        if (dr >= 0 && dr < 7 && dc >= 0 && dc < 7) return dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) ? 1 : 0;
      }
      return -1;
    };
    const cells = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const f = finder(r, c), v = f >= 0 ? f : rnd();
      cells.push(h('span', { class: v ? 'deposit-qr__cell deposit-qr__cell--on' : 'deposit-qr__cell' }));
    }
    return h('figure', { class: 'deposit-qr' },
      h('div', { class: 'deposit-qr__grid', role: 'img', 'aria-label': UI.t('dep.qr.aria', '示意 QR 圖樣,示範用,不可掃描') }, cells),
      h('figcaption', { class: 'deposit-qr__cap' }, UI.t('dep.qr.demo', '示範用,不可掃描')));
  }

  const FINAL = ['completed', 'failed', 'cancelled'];
  const errText = (code) => (code === 'DEPOSIT_ORDER_NOT_FOUND' ? UI.t('dep.notfound', '找不到這張存款單') : UI.t('dep.err.status', '這張存款單目前的狀態不能這樣操作'));
  const body = h('div', { class: 'deposit-page' });

  function paint() {
    const r = D.get(id), cur = r.currency_code, st = r.transaction_status, crypto = D.isCrypto(cur);
    const status = R.transactionStatus('deposit', st);
    const copyBtn = (label, value) => UI.button({ label: UI.t('dep.copy', '複製'), variant: 'secondary', size: 'sm', ariaLabel: UI.t('rec.copy.aria', '複製{label}', { label }),
      onClick: () => { if (UI.track) UI.track('deposit_copy', { transaction_id: id }); UI.copy(value, label); } });
    const line = (label, value, copy) => UI.listItem({ detail: true, title: label, meta: value, trailing: copy ? copyBtn(label, value) : null });
    const money = UI.money.format(r.transaction_amount, cur);
    const net = crypto ? D.network(cur, r.network_code) : null, pm = crypto ? null : D.method(r.payment_method_code);
    const isBank = !!pm && !!pm.bank_name;
    const rows = [
      UI.listItem({ detail: true, title: UI.t('rec.d.status', '狀態'), meta: UI.badge({ label: status.label, tone: status.tone }) }),
      line(UI.t('rec.d.id', '單號'), r.transaction_id),
      line(isBank ? UI.t('dep.row.transfer', '轉帳金額') : UI.t('rec.d.amount', '金額'), money)];
    if (crypto) {
      rows.push(line(UI.t('dep.row.network', '網路'), r.network_code || '—'));
      if (!FINAL.includes(st) && r.wallet_address) rows.push(line(UI.t('dep.row.address', '收款地址'), r.wallet_address, true));
    } else {
      rows.push(line(UI.t('wallet.page.method.pay', '支付方式'), pm ? UI.td(pm.label) : String(r.payment_method_code || '—')));
      if (isBank && !FINAL.includes(st)) {
        rows.push(line(UI.t('dep.row.bank', '收款銀行'), pm.bank_name), line(UI.t('dep.row.holder', '收款戶名'), pm.account_name),
          line(UI.t('dep.row.account', '收款帳號'), pm.wallet_address, true), line(UI.t('dep.row.memo', '附言(請填訂單號)'), r.transaction_id, true));
      }
    }
    const parts = [h('div', { class: 'li-group' }, rows)];

    if (FINAL.includes(st)) {
      const R3 = { completed: [UI.t('dep.result.completed', '存款已到帳,餘額已更新'), [{ label: UI.t('dep.view_records', '查看交易紀錄'), onClick: () => { location.hash = '#/transactions'; } }, { label: UI.t('dep.to_wallet', '返回錢包'), onClick: toWallet }]],
        failed: [UI.t('dep.result.failed', '存款失敗,餘額沒有變動'), [{ label: UI.t('dep.redeposit', '重新存款'), onClick: toWallet }]],
        cancelled: [UI.t('dep.result.cancelled', '存款單已取消,餘額沒有變動'), [{ label: UI.t('dep.redeposit', '重新存款'), onClick: toWallet }]] }[st];
      parts.push(UI.emptyState({ icon: st === 'completed' ? 'check' : 'close', title: R3[0], actions: R3[1] }));
      body.replaceChildren(...parts);
      return;
    }

    /* 等待中:收款資訊、示意 QR、注意事項 */
    if (st === 'processing') {
      parts.push(UI.callout({ icon: 'clock', title: crypto ? UI.t('dep.wait.detected', '已偵測到轉帳,等待區塊確認') : UI.t('dep.wait.fiat', '已收到您的付款通知,等待確認入帳') }));
    }
    if (crypto) {
      parts.push(qr(r.wallet_address || r.transaction_id));
      const notes = [UI.t('dep.note.network', '只接受 {network} 網路的 {currency},轉到其他網路或幣種將無法找回。', { network: r.network_code || '', currency: cur })];
      if (net) {
        notes.push(UI.t('dep.note.min', '最低存款額為 {amount},低於此額度不會入帳。', { amount: UI.money.format(net.min_deposit_amount, cur) }));
        notes.push(UI.t('dep.note.confirm', '需 {count} 次區塊確認後入帳。', { count: net.confirmations_required }));
      }
      parts.push(UI.callout({ icon: 'shield', title: UI.t('dep.note.title', '注意事項'), items: notes }));
    } else {
      if (!isBank) parts.push(qr(r.transaction_id)); /* 銀行轉帳沒有 QR,只有收款帳戶 */
      parts.push(UI.callout({ icon: 'shield', title: UI.t('dep.note.title', '注意事項'), items: isBank
        ? [UI.t('dep.note.bank.amount', '請依訂單金額轉帳,金額不符可能無法入帳。'), UI.t('dep.note.bank.memo', '轉帳時請在附言填寫訂單號。')]
        : [UI.t('dep.note.qr.amount', '請依訂單金額付款,金額不符可能無法入帳。')] }));
    }

    /* 會員動作 */
    const acts = [];
    if (!crypto && st === 'pending') acts.push(UI.button({ label: UI.t('dep.paid', '我已付款'), size: 'lg', onClick: () => {
      const res = D.markPaid(id);
      if (res.ok) { if (UI.track) UI.track('deposit_paid_click', { transaction_id: id, payment_method_code: r.payment_method_code }); } else UI.toast(errText(res.error_code));
      paint(); } }));
    if (st === 'pending') acts.push(UI.button({ label: UI.t('dep.cancel', '取消訂單'), variant: 'secondary', size: 'lg', onClick: confirmCancel }));
    if (acts.length) parts.push(h('div', { class: 'deposit-acts' }, acts));

    /* 示範控制(R-07):和正式流程共用同一組函式 */
    const demo = (label, fn) => UI.button({ label, variant: 'secondary', size: 'sm', onClick: () => { const res = fn(id); if (!res.ok) UI.toast(errText(res.error_code)); paint(); } });
    parts.push(h('section', { class: 'wallet-card deposit-demo' }, h('p', { class: 'deposit-demo__title' }, UI.t('dep.demo.title', '示範控制(正式環境沒有這一塊)')),
      h('div', { class: 'deposit-acts' }, [crypto && st === 'pending' ? demo(UI.t('dep.demo.detect', '模擬偵測到轉帳'), D.detect) : null, demo(UI.t('dep.demo.credit', '模擬到帳'), D.credit), demo(UI.t('dep.demo.fail', '模擬失敗'), D.fail)])));
    body.replaceChildren(...parts);
  }

  /* 取消前二次確認(同登出確認的寫法) */
  function confirmCancel() {
    const m = UI.modal({ title: UI.t('dep.cancel.title', '取消存款單'), body: h('p', null, UI.t('dep.cancel.body', '取消後無法恢復,確定要取消這張存款單嗎?')),
      actions: [UI.button({ label: UI.t('back.label', '返回'), variant: 'secondary', onClick: () => m.close() }),
        UI.button({ label: UI.t('dep.cancel.ok', '確認取消'), onClick: () => {
          const res = D.cancel(id); m.close();
          if (res.ok) { if (UI.track) UI.track('deposit_cancel', { transaction_id: id }); } else UI.toast(errText(res.error_code));
          paint(); } })] });
  }

  paint();
  return shell(body);
};
