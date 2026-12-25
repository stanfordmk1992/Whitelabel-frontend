/* 元件:Callout — 提示橫幅(邀請好友、完成驗證等引導用),帶一個行動按鈕 */
(function () {
  UI.callout = function ({ icon = 'megaphone', title, desc, cta } = {}) {
    return UI.h('aside', { class: 'ui-callout' },
      UI.h('span', { class: 'ui-callout__icon' }, UI.icon(icon, 22)),
      UI.h('div', { class: 'ui-callout__text' }, UI.h('strong', null, title), desc ? UI.h('span', null, desc) : null),
      cta ? UI.button({ label: cta.label, size: 'sm', href: cta.href, onClick: cta.onClick }) : null);
  };
})();
