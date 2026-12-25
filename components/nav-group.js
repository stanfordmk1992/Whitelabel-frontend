/* 元件:NavGroup — 側欄可展開群組(標題列 + 子項清單)。標題列只負責展開/收合,不導頁;
   子項沿用 UI.navItem(variant 'sub')。子項為目前頁時由 UI.setNavActive 自動展開並標示標題列 */
(function () {
  UI.navGroup = function ({ key, label, icon, items = [], open = false } = {}) {
    const head = UI.h('button', { class: 'ui-nav ui-nav--row ui-nav--group', type: 'button', 'aria-expanded': 'false', title: label },
      UI.icon(icon, 20, 'solid'), UI.h('span', { class: 'ui-nav__label' }, label), UI.icon('chevD', 16));
    const sub = UI.h('div', { class: 'ui-navgroup__sub' }, items.map((it) => UI.navItem({ ...it, variant: 'sub' })));
    const root = UI.h('div', { class: 'ui-navgroup', 'data-group': key }, head, sub);
    UI.navGroupToggle(root, open);
    head.addEventListener('click', () => UI.navGroupToggle(root));
    return root;
  };
  /* open 省略 = 切換;傳 true/false = 指定 */
  UI.navGroupToggle = function (root, open) {
    const on = open === undefined ? !root.classList.contains('is-open') : open;
    root.classList.toggle('is-open', on);
    root.querySelector('.ui-nav--group').setAttribute('aria-expanded', on);
  };
})();
