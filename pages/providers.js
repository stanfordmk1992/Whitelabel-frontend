/* 頁面:供應商 #/providers(REQ-0020)— 標題、遊戲大類頁籤(8 個,沒有「全部」)、該大類有遊戲的供應商卡片;點卡 → #/games?category=<大類>&provider=<代碼>。
   網址參數 category 用 UI.lobby.normalize 讀,無效或沒帶時選第一個大類;切換頁籤立即換卡片並同步網址(replaceState,不新增瀏覽紀錄)。卡片清單在 UI.lobby.providerCards。只做組裝 */
Pages.providers = function (params) {
  const { h } = UI;
  const cats = MOCK.categories || [];
  const c = UI.lobby.normalize(params);
  let cur = c.mode === 'category' ? c.value : (cats[0] ? cats[0].category : '');
  const grid = h('div', { class: 'grid-providers' });
  function paint() {
    const list = UI.lobby.providerCards(cur);
    grid.replaceChildren(...(list.length ? list.map((p) => UI.providerCard({ name: p.provider_name, image: p.image_url, count: p.count, href: p.href }))
      : [h('div', { class: 'lobby-empty' }, UI.t('providers.empty', '這個分類目前沒有供應商。'))]));
  }
  function sync() { try { history.replaceState(null, '', `#/providers?category=${encodeURIComponent(cur)}`); } catch (e) { /* 沙盒框架可能禁止,忽略 */ } }
  const tabs = UI.tabs({ label: UI.t('catgrid.aria', '遊戲大類'), variant: 'pill', value: cur, items: cats.map((k) => ({ value: k.category, label: UI.td(k.label), icon: k.icon })),
    onChange: (v) => { cur = v; sync(); paint(); } });
  paint(); setTimeout(sync, 0);
  return h('div', { class: 'page' },
    h('header', null, h('h1', { class: 'page-title' }, UI.t('nav.providers', '供應商'))),
    tabs, grid);
};
