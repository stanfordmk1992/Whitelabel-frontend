/* 頁面:提款單(REQ-0060)— 網址 #/withdraw/{transaction_id}。提款單就是交易紀錄的一筆(類型提款);狀態改變一律就地重畫,不改網址。版型與寫法比照存款單頁(pages/deposit.js),另寫一份,不抽共用函式。
   審核中:等待說明、取消提款(二次確認)、示範控制(模擬審核通過、模擬拒絕,呼叫的就是 Features.withdraw 的正式函式);已出款、已拒絕、已取消:只顯示結果與兩個導覽按鈕。
   顯示的銀行、帳號與地址是提款單自己記的(地址簿之後刪掉也看得到),缺的欄位(示範資料)顯示「—」,不拿平台收款戶頂替。訪客顯示登入引導;單不存在或不是提款顯示空狀態 */
Pages.withdraw = function (id) {
  const { h } = UI, R = UI.records, W = Features.withdraw;
  const back = UI.backBar({ fallback: '#/wallet?tab=withdraw', label: UI.t('back.label', '返回') });
  const title = h('h1', { class: 'page-title' }, UI.t('route.withdraw', '提款單'));
  const shell = (...kids) => h('div', { class: 'page page--narrow' }, back, title, ...kids);
  if (!UI.state.loggedIn) {
    return shell(UI.callout({ icon: 'wallet', title: UI.t('wd.login.title', '登入以查看提款單'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const toWallet = () => { location.hash = '#/wallet?tab=withdraw'; };
  const first = W.get(id);
  if (!first) {
    return shell(UI.emptyState({ icon: 'receipt', title: UI.t('wd.notfound', '找不到這張提款單'), action: { label: UI.t('dep.to_wallet', '返回錢包'), onClick: toWallet } }));
  }
  if (UI.track && UI.track.fresh()) UI.track('withdraw_order_view', { transaction_id: id, transaction_status: first.transaction_status }); /* 就地重畫(網址不變)不會重複記 */

  const FINAL = ['completed', 'failed', 'cancelled'];
  const errText = (code) => (code === 'WITHDRAW_ORDER_NOT_FOUND' ? UI.t('wd.notfound', '找不到這張提款單') : UI.t('wd.err.status', '這張提款單目前的狀態不能這樣操作'));
  const body = h('div', { class: 'deposit-page' });

  function paint() {
    const r = W.get(id), cur = r.currency_code, st = r.transaction_status, crypto = W.isCrypto(cur);
    const status = R.transactionStatus('withdraw', st);
    const copyBtn = (label, value) => UI.button({ label: UI.t('dep.copy', '複製'), variant: 'secondary', size: 'sm', ariaLabel: UI.t('rec.copy.aria', '複製{label}', { label }), onClick: () => UI.copy(value, label) });
    const line = (label, value, copy) => UI.listItem({ detail: true, title: label, meta: value, trailing: copy ? copyBtn(label, value) : null });
    const hasFee = typeof r.fee_amount === 'number' && Number.isFinite(r.fee_amount);
    const receive = hasFee ? UI.money.sub(r.transaction_amount, r.fee_amount) : null;
    const rows = [
      UI.listItem({ detail: true, title: UI.t('rec.d.status', '狀態'), meta: UI.badge({ label: status.label, tone: status.tone }) }),
      line(UI.t('rec.d.id', '單號'), r.transaction_id),
      line(UI.t('wallet.page.amount.withdraw', '提款金額'), UI.money.format(r.transaction_amount, cur)),
      line(UI.t('rec.d.fee', '手續費'), hasFee ? UI.money.format(r.fee_amount, cur) : '—'),
      line(UI.t('wd.receive', '實際到帳'), receive != null ? UI.money.format(receive, cur) : '—')];
    if (crypto) rows.push(line(UI.t('dep.row.network', '網路'), r.network_code || '—'));
    else rows.push(line(UI.t('wd.row.bank', '銀行名稱'), r.bank_name || '—'), line(UI.t('wd.row.holder', '戶名'), r.account_name || '—'));
    rows.push(r.wallet_address ? line(crypto ? UI.t('dep.row.address', '收款地址') : UI.t('dep.row.account', '收款帳號'), r.wallet_address, true) : line(crypto ? UI.t('dep.row.address', '收款地址') : UI.t('dep.row.account', '收款帳號'), '—'));
    if (crypto && st === 'completed') rows.push(r.tx_hash ? line(UI.t('rec.d.txhash', '鏈上交易編號'), r.tx_hash, true) : line(UI.t('rec.d.txhash', '鏈上交易編號'), '—'));
    rows.push(line(UI.t('wd.row.created', '建立時間'), R.formatTime(r.created_at)));
    const parts = [h('div', { class: 'li-group' }, rows)];

    if (FINAL.includes(st)) {
      const nav = [{ label: UI.t('dep.view_records', '查看交易紀錄'), onClick: () => { location.hash = '#/transactions'; } }, { label: UI.t('dep.to_wallet', '返回錢包'), onClick: toWallet }];
      const text = { completed: UI.t('wd.result.completed', '提款已出款'), failed: UI.t('wd.result.failed', '審核未通過,金額已退回'), cancelled: UI.t('wd.result.cancelled', '已取消,金額已退回') }[st];
      parts.push(UI.emptyState({ icon: st === 'completed' ? 'check' : 'close', title: text, actions: nav }));
      body.replaceChildren(...parts);
      return;
    }

    /* 審核中:等待說明、會員的取消、示範控制 */
    parts.push(UI.callout({ icon: 'clock', title: UI.t('wd.wait', '等待審核') }));
    parts.push(h('div', { class: 'deposit-acts' }, UI.button({ label: UI.t('wd.cancel', '取消提款'), variant: 'secondary', size: 'lg', onClick: confirmCancel })));
    const demo = (label, fn) => UI.button({ label, variant: 'secondary', size: 'sm', onClick: () => { const res = fn(id); if (!res.ok) UI.toast(errText(res.error_code)); paint(); } });
    parts.push(h('section', { class: 'wallet-card deposit-demo' }, h('p', { class: 'deposit-demo__title' }, UI.t('dep.demo.title', '示範控制(正式環境沒有這一塊)')),
      h('div', { class: 'deposit-acts' }, demo(UI.t('kyc.demo.approve', '模擬審核通過'), W.approve), demo(UI.t('wd.demo.reject', '模擬拒絕'), W.reject))));
    body.replaceChildren(...parts);
  }

  /* 取消前二次確認(同登出確認的寫法);確認時單已被改掉 → 提示、不退款、頁面重畫 */
  function confirmCancel() {
    const m = UI.modal({ title: UI.t('wd.cancel', '取消提款'), body: h('p', null, UI.t('wd.cancel.body', '取消後金額會退回餘額,確定要取消這筆提款嗎?')),
      actions: [UI.button({ label: UI.t('back.label', '返回'), variant: 'secondary', onClick: () => m.close() }),
        UI.button({ label: UI.t('dep.cancel.ok', '確認取消'), onClick: () => {
          const res = W.cancel(id); m.close();
          if (!res.ok) UI.toast(errText(res.error_code));
          paint(); } })] });
  }

  paint();
  return shell(body);
};
