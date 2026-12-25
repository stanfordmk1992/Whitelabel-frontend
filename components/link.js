/* 元件:Link — 全站唯一行內文字連結。newTab 為真時另開分頁(target 與 rel 一併加上)。features 與 pages 要放連結一律用它(REQ-0029) */
(function () {
  UI.link = function ({ label, href, newTab = false } = {}) {
    return UI.h('a', { class: 'ui-link', href, target: newTab ? '_blank' : null, rel: newTab ? 'noopener noreferrer' : null }, label);
  };
})();
