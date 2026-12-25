/* 元件:Steps — 有順序的步驟(活動參加步驟、首頁三步上手共用)。變體 list(直式)/ row(橫式)。僅用於真正有先後順序的內容 */
(function () {
  UI.steps = function ({ items = [], variant = 'list' } = {}) {
    return UI.h('ol', { class: `ui-steps ui-steps--${variant}` }, items.map((it) => {
      const o = typeof it === 'string' ? { title: it } : it;
      return UI.h('li', { class: 'ui-steps__item' }, UI.h('span', { class: 'ui-steps__title' }, o.title), o.desc ? UI.h('span', { class: 'ui-steps__desc' }, o.desc) : null);
    }));
  };
})();
