/* 功能:H5 側導航(底部導航「選單」)。從畫面左側滑出,寬為畫面 86%、最多 320。
   由上到下:主清單 10 項(沒有活動中心)、固定在底部的深淺色與語言兩顆按鈕;沒有標題列(站台名稱、關閉鈕)、分隔線與「其他」一組(REQ-0018)。清單內容與 PC 側導航同一份(UI.lobby.menuItems({ h5: true }) 去掉只有 PC 才有的項目)。
   點會換頁或開面板的項目 → 先關閉再執行;點挑戰、深淺色 → 不關閉;點語言 → 先關閉(Features.closeMenu)再開語言選單;關閉方式:點側導航外面、按 Esc、點任一會換頁的項目。開啟時依當下頁面標示目前項(UI.lobby.active().h5)。
   語言選單(REQ-0046):Features.openLanguage() 用 UI.modal 列出 UI.i18n.locales 的 8 種語言(自稱,帶 lang),目前語言有勾選;選其他語言 → 記住、關閉、全站重畫(app.js 登記的 onChange)、Toast;選目前語言只關閉並記住 */
(function () {
  const { h } = UI;
  let drawer = null;
  Features.closeMenu = function () { if (drawer) drawer.close(); drawer = null; };
  Features.openMenu = function () {
    let m;
    const close = () => m.close();
    const { main } = UI.lobby.menuItems({ h5: true });
    const body = h('div', { class: 'side-drawer' },
      h('nav', { class: 'side-nav', 'aria-label': UI.t('side.menu.aria', '主選單') }, UI.navMenu(main, { onPick: close })));
    m = UI.modal({ title: MOCK.tenant.brand_name, body, actions: [UI.sideTools()], side: 'left', head: false });
    drawer = m;
    UI.setNavActive(m.el, UI.lobby.active(location.hash).h5);
  };

  Features.openLanguage = function () {
    Features.closeMenu();
    const cur = UI.i18n.get();
    let m;
    const rows = UI.i18n.locales.map((l) => {
      const on = l.code === cur;
      const row = UI.listItem({ title: l.name, chevron: false, trailing: on ? UI.icon('check', 20) : null, onClick: () => pick(l) });
      row.setAttribute('lang', l.code);
      if (on) { row.className += ' is-active'; row.setAttribute('aria-current', 'true'); }
      return row;
    });
    function pick(l) {
      m.close();
      if (l.code === UI.i18n.get()) { UI.i18n.set(l.code); return; } /* 目前語言:只關閉並記住 */
      if (UI.i18n.set(l.code)) {
        if (UI.track) UI.track('language_switch', { locale: l.code });
        UI.toast(UI.t('lang.switched', '已切換為 {name}', { name: l.name }));
      }
    }
    m = UI.modal({ title: UI.t('lang.title', '選擇語言'), body: h('div', null, rows) });
  };
})();
