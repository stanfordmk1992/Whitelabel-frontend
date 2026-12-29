/* 頁面:交易紀錄(REQ-0058)— 類型頁籤、幣種與時間下拉、清單(每次 20 筆,載入更多)、詳情彈窗、空狀態。資料與顯示規則走 UI.records;訪客顯示登入提示 */
Pages.transactions = function () {
  const { h } = UI, R = UI.records, PAGE = 20;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  const title = h('h1', { class: 'page-title' }, UI.t('me.tx', '交易紀錄'));
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, title,
      UI.callout({ icon: 'receipt', title: UI.t('rec.login.tx', '登入以查看交易紀錄'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  if (UI.track && UI.track.fresh()) UI.track('transactions_view'); /* 訪客只看到登入提示不算;語言、登入狀態改變而重畫不重複記 */
  const ICON = { deposit: 'plus', withdraw: 'wallet', exchange: 'link', reward: 'gift' };
  const DAYS = [['all', () => UI.t('rec.filter.time.all', '全部時間')], ['7', () => UI.t('rec.filter.time.7', '近 7 天')], ['30', () => UI.t('rec.filter.time.30', '近 30 天')], ['90', () => UI.t('rec.filter.time.90', '近 90 天')]];
  const st = { type: 'all', currency: 'all', days: 'all', shown: PAGE, now: Date.now() };
  const query = () => R.listTransactions({ type: st.type, currency: st.currency, days: st.days === 'all' ? 0 : Number(st.days), now: st.now });
  const types = ['all', 'deposit', 'withdraw', 'exchange', 'reward'];
  const tabs = UI.tabs({ variant: 'pill', label: UI.t('rec.tab.aria.tx', '交易類型'), value: 'all', items: types.map((v) => ({ value: v, label: v === 'all' ? UI.t('win.all', '全部') : R.typeLabel(v) })),
    onChange: (v) => { const changed = v !== st.type; st.type = v; repaint(); if (changed) trackFilter(); } });
  const curSel = UI.select({ label: UI.t('rec.filter.currency', '幣種'), name: 'currency', value: 'all', onChange: (v) => { st.currency = v; repaint(); trackFilter(); },
    options: [{ value: 'all', label: UI.t('rec.filter.currency.all', '全部幣種') }].concat(R.transactionCurrencies().map((c) => ({ value: c, label: c }))) });
  const daySel = UI.select({ label: UI.t('win.time', '時間'), name: 'days', value: 'all', onChange: (v) => { st.days = v; repaint(); trackFilter(); },
    options: DAYS.map(([value, label]) => ({ value, label: label() })) });
  /* 埋點:改了任一篩選(清除篩選也算一次);選「全部」的屬性不帶,filter_days 全部時間是 0 */
  function trackFilter() {
    if (UI.track) UI.track('transactions_filter', { transaction_type: st.type === 'all' ? undefined : st.type, currency_code: st.currency === 'all' ? undefined : st.currency, filter_days: st.days === 'all' ? 0 : Number(st.days) });
  }
  const group = h('div', { class: 'li-group' });
  const more = h('div', { class: 'rec-more' });
  const body = h('div', { class: 'rec-body' });

  function row(r) {
    const status = R.transactionStatus(r.transaction_type, r.transaction_status), amt = R.transactionAmount(r);
    const name = R.typeLabel(r.transaction_type) + (r.description ? ` · ${UI.td(r.description)}` : '');
    const el = UI.listItem({ icon: ICON[r.transaction_type], title: name, desc: R.formatTime(r.created_at), onClick: () => openDetail(r, el),
      aside: { top: amt.parts, topTone: amt.muted ? 'muted' : null, bottom: UI.badge({ label: status.label, tone: status.tone }) } });
    return el;
  }
  function moreButton(total) {
    return st.shown < total ? [UI.button({ label: UI.t('rec.more', '載入更多'), variant: 'secondary', full: true, onClick: loadMore })] : [];
  }
  function repaint() {
    st.shown = PAGE; st.now = Date.now();
    const list = query();
    if (!list.length) {
      body.replaceChildren(UI.emptyState({ icon: 'search', title: UI.t('rec.empty.title', '沒有符合條件的紀錄'), action: { label: UI.t('rec.empty.clear', '清除篩選'), onClick: clear } }));
      return;
    }
    group.replaceChildren(...list.slice(0, st.shown).map(row));
    more.replaceChildren(...moreButton(list.length));
    body.replaceChildren(group, more);
  }
  function loadMore() {
    if (UI.track) UI.track('records_load_more');
    const list = query(), from = st.shown;
    st.shown += PAGE;
    group.append(...list.slice(from, st.shown).map(row));
    more.replaceChildren(...moreButton(list.length));
  }
  function clear() {
    st.type = 'all'; st.currency = 'all'; st.days = 'all';
    tabs.setValue('all'); curSel.field.value = 'all'; daySel.field.value = 'all';
    repaint(); trackFilter();
  }
  function openDetail(r, rowEl) {
    if (UI.track) UI.track('transaction_detail_open', { transaction_type: r.transaction_type, transaction_status: r.transaction_status });
    const status = R.transactionStatus(r.transaction_type, r.transaction_status), amt = R.transactionAmount(r), cur = r.currency_code;
    const copyable = (label, value) => UI.button({ icon: 'copy', variant: 'ghost', size: 'sm', ariaLabel: UI.t('rec.copy.aria', '複製{label}', { label }), onClick: () => UI.copy(value, label) });
    const line = (label, value, copy) => UI.listItem({ detail: true, title: label, meta: value, trailing: copy ? copyable(label, value) : null });
    const channel = r.network_code || (r.payment_method_code ? UI.td((MOCK.payment_methods.find((p) => p.value === r.payment_method_code) || {}).label || r.payment_method_code) : '');
    const rows = [
      line(UI.t('rec.d.type', '類型'), R.typeLabel(r.transaction_type)),
      line(UI.t('rec.d.status', '狀態'), status.label),
      line(UI.t('rec.d.amount', '金額'), r.transaction_type === 'exchange' ? UI.money.format(r.transaction_amount, cur) : amt.text),
      r.fee_amount != null ? line(UI.t('rec.d.fee', '手續費'), UI.money.format(r.fee_amount, cur)) : null,
      r.to_amount != null ? line(UI.t('rec.d.to_amount', '換得金額'), UI.money.format(r.to_amount, r.to_currency_code)) : null,
      channel ? line(UI.t('rec.d.channel', '網路或付款通道'), channel) : null,
      r.wallet_address ? line(UI.t('rec.d.address', '地址'), r.wallet_address, true) : null,
      r.tx_hash ? line(UI.t('rec.d.txhash', '鏈上交易編號'), r.tx_hash, true) : null,
      r.description ? line(UI.t('rec.d.desc', '說明'), UI.td(r.description)) : null,
      line(UI.t('win.time', '時間'), R.formatTime(r.created_at)),
      line(UI.t('rec.d.id', '單號'), r.transaction_id, true)].filter(Boolean);
    /* 存款單還沒結束(待付款、確認中)時可以回到存款單頁(REQ-0059);提款在下面 actions 另處理 */
    const goto = r.transaction_type === 'deposit' && (r.transaction_status === 'pending' || r.transaction_status === 'processing');
    let m;
    m = UI.modal({ title: UI.t('rec.detail.tx.title', '交易詳情'), body: h('div', { class: 'li-group' }, rows), onClose: () => { if (rowEl.isConnected) rowEl.focus(); },
      actions: goto ? [UI.button({ label: UI.t('dep.goto', '前往存款單'), full: true, onClick: () => { m.close(); location.hash = '#/deposit/' + r.transaction_id; } })]
        : r.transaction_type === 'withdraw' ? [UI.button({ label: UI.t('wd.goto', '前往提款單'), full: true, onClick: () => { m.close(); location.hash = '#/withdraw/' + r.transaction_id; } })] : [] }); /* 提款(REQ-0060):任何狀態都能回到提款單 */
  }

  repaint();
  return h('div', { class: 'page page--narrow' }, back, title, h('div', { class: 'rec-controls' }, tabs, h('div', { class: 'rec-filters' }, curSel, daySel)), body);
};
