/* 頁面:遊戲大廳 — 只做組裝;判定、組列、篩選都在 UI.lobby(assets/lobby.js,REQ-0019)。
   網址參數 category / tag / theme / play / sport / group 一次只生效一個,provider 與 q 可並用(UI.lobby.normalize)。
   二級頁(UI.lobby.level = 2:沒有條件、group、theme=all):標題列(右上搜尋圖示)+ 和首頁一樣的遊戲區塊,每列「查看更多」進三級頁;沒有頁籤、搜尋框、遊戲商下拉、返回列。
   三級頁(level = 3):返回列、該類名稱與款數、遊戲商下拉、整片格線;選遊戲商後清單、款數、網址立即更新(replaceState,不新增瀏覽紀錄),重新整理結果相同 */
Pages.games = function (params) {
  const { h } = UI;
  const state = UI.lobby.normalize(params);
  const heading = h('h1', { class: 'page-title' }, UI.lobby.title(state));

  if (UI.lobby.level(state) === 2) {
    const rows = UI.lobby.sections(state).map((r) => UI.rail({ title: r.title, icon: r.icon, linkLabel: r.linkLabel, href: r.href,
      items: r.games.map((g) => UI.gameTile(g, { hideTag: r.hideTag })), more: r.more ? { href: r.more, label: UI.t('rail.more', '更多') } : undefined }));
    /* 遊戲大廳(沒有參數或 group=casino)與體育(group=sports)的 Banner 放最上面;theme=all 沒有;版位沒有可顯示的就不建立輪播(REQ-0028 R-20~R-24) */
    const slot = !state.mode || (state.mode === 'group' && state.value === 'casino') ? 'lobby.casino' : state.mode === 'group' && state.value === 'sports' ? 'lobby.sports' : null;
    const items = slot ? UI.promos.banners(slot) : [];
    return h('div', { class: 'page' },
      ...(items.length ? [UI.bannerCarousel(items)] : []),
      h('header', { class: 'lobby-head' }, heading, UI.button({ icon: 'search', variant: 'ghost', ariaLabel: UI.t('search.label', '搜尋遊戲'), href: '#/search' })),
      rows);
  }

  const grid = h('div', { class: 'grid-games' });
  const count = h('p', { class: 'page-lead num' });
  function sync() {
    const qs = UI.lobby.toQuery(state);
    try { history.replaceState(null, '', '#/games' + (qs ? '?' + qs : '')); } catch (e) { /* 沙盒框架可能禁止,忽略 */ }
    document.title = `${UI.lobby.title(state)}｜${MOCK.tenant.brand_name}`;
    if (UI.refreshNav) UI.refreshNav();
  }
  function paint() {
    const list = UI.lobby.filter(state);
    count.textContent = UI.t('games.count', '共 {n} 款', { n: list.length });
    grid.replaceChildren(...(list.length ? list.map((g) => UI.gameTile(g, { hideTag: state.mode === 'tag' }))
      : [h('div', { class: 'lobby-empty' }, UI.t('games.empty', '沒有符合條件的遊戲,請調整篩選條件。'))]));
  }
  const provider = UI.select({ label: UI.t('games.provider', '遊戲商'), hideLabel: true, value: state.provider || 'all', options: UI.lobby.providerOptions(state),
    onChange: (v) => { state.provider = v === 'all' ? null : v; sync(); paint(); } });
  paint(); setTimeout(sync, 0);
  return h('div', { class: 'page' },
    UI.backBar({ fallback: UI.lobby.backTo(state) }),
    h('header', null, heading, count),
    h('div', { class: 'lobby-bar' }, provider), grid);
};
