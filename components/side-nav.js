/* 元件:SideNav — 全站唯一桌面側欄。結構(第 8 章;Logo 在頂部列,側導航最上面直接是大類入口,沒有收合鈕,REQ-0026):可捲動中段(大類入口 8 格、主清單 11 項;沒有分隔線與「其他」一組,REQ-0018)/ 固定底部(深淺色、語言兩顆按鈕)。
   清單內容由 UI.lobby.menuItems() 提供(與 H5 側導航共用)。展開 240、收合 72:由 app.js 依頁面決定(首頁展開、其他頁收合,UI.lobby.sideCollapsed),套在 .app[data-collapsed];收合時滑過或鍵盤聚焦浮出(.app[data-peek],規則在 base.css)。UI.sideNav() 不接受參數。
   UI.sideTools():底部兩顆等寬按鈕(左深淺色、右語言,REQ-0018 R-01;客服改成全站的浮動按鈕),PC 側導航與 H5 側導航共用;UI.sideTools.repaintAll() 讓所有還在畫面上的實例跟著主題更新 */
(function () {
  const instances = new Set();
  UI.sideTools = function () {
    const theme = UI.button({ variant: 'secondary', label: UI.t('theme.light', '淺色'), icon: 'sun', onClick: () => Features.toggleTheme() });
    const langLabel = UI.t('lang.label', '語言');
    const lang = UI.button({ variant: 'secondary', label: langLabel, icon: 'globe', ariaLabel: langLabel, onClick: () => Features.openLanguage() });
    lang.title = langLabel; /* 收合時只剩圖示,靠 title 提示 */
    const root = UI.h('div', { class: 'ui-sidetools' }, theme, lang);
    /* 顯示的是「點了會切過去的模式」:目前深色顯示太陽與「淺色」,目前淺色顯示月亮與「深色」 */
    root.repaint = function () {
      const dark = Features.theme() === 'dark', label = dark ? UI.t('theme.light', '淺色') : UI.t('theme.dark', '深色');
      theme.replaceChildren(UI.icon(dark ? 'sun' : 'moon', 18), UI.h('span', null, label));
      theme.setAttribute('aria-label', Features.themeLabel()); theme.title = label;
    };
    root.repaint(); instances.add(root);
    return root;
  };
  UI.sideTools.repaintAll = function () { instances.forEach((n) => { if (n.isConnected) n.repaint(); else instances.delete(n); }); };

  UI.sideNav = function () {
    const { main } = UI.lobby.menuItems();
    return UI.h('aside', { class: 'sidebar', 'aria-label': UI.t('side.aria', '主要導覽') },
      UI.h('div', { class: 'side-scroll' },
        UI.catGrid({ items: UI.lobby.gridItems() }),
        UI.h('nav', { class: 'side-nav', 'aria-label': UI.t('side.menu.aria', '主選單') }, UI.navMenu(main))),
      UI.h('div', { class: 'side-foot' }, UI.sideTools()));
  };
})();
