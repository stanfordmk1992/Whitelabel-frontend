/* 元件:Logo — 全站唯一 Logo(頂部列最左邊),點擊返回首頁。只有 top 變體(REQ-0026 起側導航沒有 Logo,side 變體已刪);Logo 圖形為自製 SVG,站台可替換 */
(function () {
  const MARK = '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M0 0h20l8 8v20H0z" style="fill:var(--action-primary)"/><path d="M6 20l8-12 8 12z" style="fill:var(--action-primary-text);fill-opacity:.92"/></svg>';
  UI.logo = function ({ variant = 'top' } = {}) {
    return UI.h('a', { class: `ui-logo ui-logo--${variant}`, href: '#/home', 'aria-label': '返回首頁' },
      UI.h('span', { html: MARK }), UI.h('span', { class: 'ui-logo__name' }, MOCK.tenant.brand_name));
  };
})();
