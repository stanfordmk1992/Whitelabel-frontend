/* 元件:Badge — 全站唯一標籤。tone:neutral / brand / hot / new */
(function () {
  UI.badge = function ({ label, tone = 'neutral', num = false } = {}) {
    return UI.h('span', { class: `ui-badge ui-badge--${tone}${num ? ' num' : ''}` }, label);
  };
})();
