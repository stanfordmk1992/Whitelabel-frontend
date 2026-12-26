/* 頁面:搜尋遊戲(REQ-0019 R-14~R-16)— 只做組裝;搜尋規則在 UI.lobby.search(跨所有大類)。
   返回列(沒有瀏覽紀錄時去 #/games)→ 搜尋輸入框 → 結果:還沒輸入顯示「熱門遊戲」格線;有輸入顯示款數與結果;沒有結果顯示空狀態句。
   輸入時即時更新並把 q 同步到網址(replaceState,不新增瀏覽紀錄);帶 q 進頁面時輸入框預先填好;進頁面後把焦點移到輸入框(掛上畫面之後才做) */
Pages.search = function (params) {
  const { h } = UI;
  let q = UI.lobby.normalize(params).q;
  const results = h('div', { class: 'search-results' });
  const tiles = (list, hideTag) => h('div', { class: 'grid-games' }, list.map((g) => UI.gameTile(g, { hideTag })));

  function paint() {
    const key = q.trim();
    if (!key) {
      results.replaceChildren(UI.sectionHeader({ title: UI.t('lobby.hot', '熱門遊戲') }), tiles(UI.lobby.filter({ mode: 'tag', value: 'hot' }), true));
      return;
    }
    const list = UI.lobby.search(key);
    results.replaceChildren(h('p', { class: 'page-lead num' }, UI.t('games.count', '共 {n} 款', { n: list.length })),
      list.length ? tiles(list) : h('div', { class: 'lobby-empty' }, UI.t('games.empty', '沒有符合條件的遊戲,請調整篩選條件。')));
  }
  const box = UI.input({ label: UI.t('search.label', '搜尋遊戲'), hideLabel: true, icon: 'search', placeholder: UI.t('search.placeholder', '搜尋遊戲名稱'), value: q,
    onInput: (e) => {
      q = e.target.value; const key = q.trim();
      try { history.replaceState(null, '', '#/search' + (key ? '?q=' + encodeURIComponent(key) : '')); } catch (err) { /* 沙盒框架可能禁止,忽略 */ }
      paint();
    } });
  paint(); setTimeout(() => box.field.focus(), 0);
  return h('div', { class: 'page' }, UI.backBar({ fallback: '#/games' }), box, results);
};
