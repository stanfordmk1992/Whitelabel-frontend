/* 元件:NavItem — 全站唯一導覽項。變體 row(側欄)/ stack(手機底部導覽)。active 由路由統一設定
   UI.setNavActive(root, key):只標示 root 內 data-nav === key 的那一項(key 為 null 則都不標);哪個導覽區標示哪一項由 UI.lobby.active() 判定(R-12)
   UI.navMenu(defs, { onPick }):依 UI.lobby.menuItems() 的項目定義建出導覽項節點陣列(PC 與 H5 側導航共用);
   onPick:點到會換頁或開面板的項目時先執行(H5 用來先關閉側導航);提示類項目(挑戰)不呼叫 */
(function () {
  UI.navItem = function ({ icon, label, href, key, variant = 'row', onClick } = {}) {
    return UI.h(href ? 'a' : 'button', { class: `ui-nav ui-nav--${variant}`, href, type: href ? null : 'button', 'data-nav': key, title: label, onClick },
      UI.icon(icon, variant === 'stack' ? 22 : variant === 'sub' ? 16 : 20, 'solid'), UI.h('span', { class: 'ui-nav__label' }, label));
  };
  UI.setNavActive = function (root, key) {
    root.querySelectorAll('[data-nav]').forEach((el) => {
      const on = key != null && el.dataset.nav === key;
      el.classList.toggle('is-active', on);
      if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    /* 群組:含目前頁的群組自動展開並標示標題列 */
    root.querySelectorAll('.ui-navgroup').forEach((g) => {
      const has = !!g.querySelector('.ui-nav--sub.is-active');
      g.querySelector('.ui-nav--group').classList.toggle('has-active', has);
      if (has) UI.navGroupToggle(g, true);
    });
  };
  UI.navMenu = function (defs, { onPick } = {}) {
    return defs.map((d) => {
      if (d.href) return UI.navItem({ key: d.key, label: d.label, icon: d.icon, href: d.href, onClick: onPick });
      return UI.navItem({ key: d.key, label: d.label, icon: d.icon, onClick: UI.soon(d.soon) });
    });
  };
})();
