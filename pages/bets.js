/* 頁面:投注紀錄(REQ-0058)— 結果頁籤、遊戲大類與時間下拉、清單(每次 20 筆,載入更多)、詳情彈窗(遊戲名稱連到介紹頁)、空狀態。資料與顯示規則走 UI.records;訪客顯示登入提示 */
Pages.bets = function () {
  const { h } = UI, R = UI.records, PAGE = 20;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  const title = h('h1', { class: 'page-title' }, UI.t('me.bets', '投注紀錄'));
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, title,
      UI.callout({ icon: 'clock', title: UI.t('rec.login.bet', '登入以查看投注紀錄'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  if (UI.track && UI.track.fresh()) UI.track('bets_view'); /* 訪客只看到登入提示不算;語言、登入狀態改變而重畫不重複記 */
  const DAYS = [['all', () => UI.t('rec.filter.time.all', '全部時間')], ['7', () => UI.t('rec.filter.time.7', '近 7 天')], ['30', () => UI.t('rec.filter.time.30', '近 30 天')], ['90', () => UI.t('rec.filter.time.90', '近 90 天')]];
  const st = { result: 'all', category: 'all', days: 'all', shown: PAGE, now: Date.now() };
  const query = () => R.listBets({ result: st.result, category: st.category, days: st.days === 'all' ? 0 : Number(st.days), now: st.now });
  const gameOf = (r) => MOCK.games.find((g) => g.game_code === r.game_code) || { name: r.game_code, category: '', provider_code: '' };
  const results = ['all', 'win', 'lose', 'push', 'pending'];
  const tabs = UI.tabs({ variant: 'pill', label: UI.t('rec.tab.aria.bet', '投注結果'), value: 'all', items: results.map((v) => ({ value: v, label: v === 'all' ? UI.t('win.all', '全部') : R.betResult(v).label })),
    onChange: (v) => { const changed = v !== st.result; st.result = v; repaint(); if (changed) trackFilter(); } });
  const catSel = UI.select({ label: UI.t('catgrid.aria', '遊戲大類'), name: 'category', value: 'all', onChange: (v) => { st.category = v; repaint(); trackFilter(); },
    options: [{ value: 'all', label: UI.t('rec.filter.category.all', '全部大類') }].concat(R.betCategories().map((c) => ({ value: c.category, label: UI.td(c.label) }))) });
  const daySel = UI.select({ label: UI.t('win.time', '時間'), name: 'days', value: 'all', onChange: (v) => { st.days = v; repaint(); trackFilter(); },
    options: DAYS.map(([value, label]) => ({ value, label: label() })) });
  /* 埋點:改了任一篩選(清除篩選也算一次);選「全部」的屬性不帶,filter_days 全部時間是 0 */
  function trackFilter() {
    if (UI.track) UI.track('bets_filter', { bet_result: st.result === 'all' ? undefined : st.result, category: st.category === 'all' ? undefined : st.category, filter_days: st.days === 'all' ? 0 : Number(st.days) });
  }
  const group = h('div', { class: 'li-group' });
  const more = h('div', { class: 'rec-more' });
  const body = h('div', { class: 'rec-body' });

  function row(r) {
    const g = gameOf(r), cat = MOCK.categories.find((c) => c.category === g.category), res = R.betResult(r.bet_result), pf = R.betProfit(r);
    const el = UI.listItem({ icon: cat ? cat.icon : 'slots', title: UI.td(g.name), desc: `${UI.lobby.providerName(g.provider_code)} · ${R.formatTime(r.created_at)}`, onClick: () => openDetail(r, el),
      aside: { top: pf.text, topTone: pf.tone, bottom: UI.badge({ label: res.label, tone: res.tone }) } });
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
    st.result = 'all'; st.category = 'all'; st.days = 'all';
    tabs.setValue('all'); catSel.field.value = 'all'; daySel.field.value = 'all';
    repaint(); trackFilter();
  }
  function openDetail(r, rowEl) {
    if (UI.track) UI.track('bet_detail_open', { bet_result: r.bet_result, game_code: r.game_code });
    const g = gameOf(r), cur = r.currency_code, res = R.betResult(r.bet_result), pf = R.betProfit(r), pending = r.payout_amount == null;
    const copyable = (label, value) => UI.button({ icon: 'copy', variant: 'ghost', size: 'sm', ariaLabel: UI.t('rec.copy.aria', '複製{label}', { label }), onClick: () => UI.copy(value, label) });
    const line = (label, value, copy) => UI.listItem({ detail: true, title: label, meta: value, trailing: copy ? copyable(label, value) : null });
    let modal;
    const rows = [
      UI.listItem({ detail: true, title: UI.t('rec.d.game', '遊戲名稱'), meta: UI.td(g.name), href: `#/game/${r.game_code}`, onClick: () => modal.close() }),
      line(UI.t('nav.providers', '供應商'), UI.lobby.providerName(g.provider_code)),
      line(UI.t('rec.d.result', '結果'), res.label),
      line(UI.t('win.bet', '投注金額'), UI.money.format(r.bet_amount, cur)),
      line(UI.t('rec.d.payout', '派彩金額'), pending ? '—' : UI.money.format(r.payout_amount, cur)),
      line(UI.t('rec.d.profit', '輸贏'), pf.tone === 'success' ? h('span', { class: 'rec-profit--success' }, pf.text) : pf.text), /* 與清單列同一份 R.betProfit;贏的用成功文字色 */
      line(UI.t('win.time', '時間'), R.formatTime(r.created_at)),
      line(UI.t('rec.d.id', '單號'), r.bet_id, true)];
    modal = UI.modal({ title: UI.t('rec.detail.bet.title', '投注詳情'), body: h('div', { class: 'li-group' }, rows), onClose: () => { if (rowEl.isConnected) rowEl.focus(); } });
  }

  repaint();
  return h('div', { class: 'page page--narrow' }, back, title, h('div', { class: 'rec-controls' }, tabs, h('div', { class: 'rec-filters' }, catSel, daySel)), body);
};
