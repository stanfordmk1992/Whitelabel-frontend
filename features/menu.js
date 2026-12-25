/* 功能:H5 側導航(底部導航「選單」)。從畫面左側滑出,寬為畫面 86%、最多 320。
   由上到下:主清單 10 項(沒有活動中心)、固定在底部的深淺色與語言兩顆按鈕;沒有標題列(站台名稱、關閉鈕)、分隔線與「其他」一組(REQ-0018)。清單內容與 PC 側導航同一份(UI.lobby.menuItems({ h5: true }) 去掉只有 PC 才有的項目)。
   點會換頁或開面板的項目 → 先關閉再執行;點挑戰、語言、深淺色 → 不關閉;關閉方式:點側導航外面、按 Esc、點任一會換頁的項目。開啟時依當下頁面標示目前項(UI.lobby.active().h5) */
(function () {
  const { h } = UI;
  Features.openMenu = function () {
    let m;
    const close = () => m.close();
    const { main } = UI.lobby.menuItems({ h5: true });
    const body = h('div', { class: 'side-drawer' },
      h('nav', { class: 'side-nav', 'aria-label': '主選單' }, UI.navMenu(main, { onPick: close })));
    m = UI.modal({ title: MOCK.tenant.brand_name, body, actions: [UI.sideTools()], side: 'left', head: false });
    UI.setNavActive(m.el, UI.lobby.active(location.hash).h5);
  };
})();
