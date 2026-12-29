/* 元件:Badge — 全站唯一標籤。tone:neutral / brand / hot / new(「新」);狀態用 success / warning / danger(REQ-0058) */
(function () {
  UI.badge = function ({ label, tone = 'neutral', num = false } = {}) {
    return UI.h('span', { class: `ui-badge ui-badge--${tone}${num ? ' num' : ''}` }, label);
  };
})();
