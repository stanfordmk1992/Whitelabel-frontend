/* 元件:CatGrid — 大類入口(8 格,233 排列:第一列 2 格、第二三列各 3 格,每格圖片圖示在上、文字在下;PC 側導航與 H5 首頁共用)。
   items:[{ key, label, icon, img, href }](由 UI.lobby.gridItems() 提供;img 為 assets/cats/<大類代碼>.png,REQ-0037);key 寫在 data-nav,由 UI.setNavActive 標示目前頁;
   PC 側導航收合時 CSS 把它變成單欄、只留 28px 圖示(文字在 title 提示);圖檔讀不到時 alt 為空、文字仍在 */
(function () {
  UI.catGrid = function ({ items = [], label = UI.t('catgrid.aria', '遊戲大類') } = {}) {
    return UI.h('nav', { class: 'ui-catgrid', 'aria-label': label },
      items.map((it) => UI.h('a', { class: 'ui-catcell', href: it.href, 'data-nav': it.key, title: it.label },
        UI.h('img', { class: 'ui-catcell__img', src: it.img, alt: '', width: 40, height: 40, loading: 'eager' }),
        UI.h('span', { class: 'ui-catcell__label' }, it.label))));
  };
})();
