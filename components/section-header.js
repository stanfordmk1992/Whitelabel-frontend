/* 元件:SectionHeader — 區塊標題(標題 + 右側「查看全部」連結);icon:可選,標題文字左側的裝飾圖示(只有手機寬度顯示,輔助技術不朗讀;不給時外觀與現在相同) */
(function () {
  /* tools:可選,放在右側連結前的額外節點(例如 Rail 的左右箭頭) */
  UI.sectionHeader = function ({ title, icon, linkLabel, href, tools } = {}) {
    return UI.h('div', { class: 'ui-sec' },
      UI.h('h2', { class: icon ? 'ui-sec__title ui-sec__title--icon' : 'ui-sec__title' },
        icon ? UI.h('span', { class: 'ui-sec__icon', 'aria-hidden': 'true' }, UI.icon(icon, 20)) : null, title),
      UI.h('div', { class: 'ui-sec__tools' }, tools || null,
        linkLabel && href ? UI.h('a', { class: 'ui-sec__link', href }, linkLabel, UI.icon('chevR', 16)) : null));
  };
})();
