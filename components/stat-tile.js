/* 元件:StatTile — 數值小塊(標籤 + 大數字 + 備註),遊戲二級頁的 RTP、遊戲商使用 */
(function () {
  UI.statTile = function ({ label, value, hint } = {}) {
    return UI.h('div', { class: 'ui-stat' },
      UI.h('span', { class: 'ui-stat__label' }, label),
      UI.h('strong', { class: 'ui-stat__value num' }, value),
      hint ? UI.h('span', { class: 'ui-stat__hint' }, hint) : null);
  };
})();
