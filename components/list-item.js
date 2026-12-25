/* 元件:ListItem — 全站唯一列表列(通知、個人中心捷徑、選單、任務共用)。可帶圖示、說明、右側 meta 或 trailing 節點、未讀紅點 */
(function () {
  UI.listItem = function ({ icon, title, desc, meta, href, onClick, trailing, unread = false, chevron = true, iconVariant = 'line' } = {}) {
    const tag = href ? 'a' : onClick ? 'button' : 'div';
    const nav = !!(href || onClick);
    return UI.h(tag, { class: `ui-li${unread ? ' is-unread' : ''}`, href, type: tag === 'button' ? 'button' : null, onClick },
      icon ? UI.h('span', { class: 'ui-li__icon' }, UI.icon(icon, 20, iconVariant)) : null,
      UI.h('span', { class: 'ui-li__main' }, UI.h('span', { class: 'ui-li__title' }, title), desc ? UI.h('span', { class: 'ui-li__desc' }, desc) : null),
      meta ? UI.h('span', { class: 'ui-li__meta num' }, meta) : null,
      trailing || null,
      nav && chevron ? UI.icon('chevR', 16) : null);
  };
})();
