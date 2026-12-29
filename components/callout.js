/* 元件:Callout — 提示橫幅(邀請好友、完成驗證等引導用),帶一個行動按鈕。
   items(REQ-0059,條列變體):字串陣列,說明顯示成條列(標題下方一條一行);有傳 items 時不顯示 desc;沒傳 items 的用法輸出不變 */
(function () {
  UI.callout = function ({ icon = 'megaphone', title, desc, items, cta } = {}) {
    const list = Array.isArray(items) && items.length ? UI.h('ul', { class: 'ui-callout__list' }, items.map((t) => UI.h('li', null, t))) : null;
    return UI.h('aside', { class: `ui-callout${list ? ' ui-callout--list' : ''}` },
      UI.h('span', { class: 'ui-callout__icon' }, UI.icon(icon, 22)),
      UI.h('div', { class: 'ui-callout__text' }, UI.h('strong', null, title), list || (desc ? UI.h('span', null, desc) : null)),
      cta ? UI.button({ label: cta.label, size: 'sm', href: cta.href, onClick: cta.onClick }) : null);
  };
})();
