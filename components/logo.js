/* 元件:Logo — 全站唯一 Logo(頂部列最左邊),點擊返回首頁。只有 top 變體(REQ-0026 起側導航沒有 Logo,side 變體已刪);REQ-0045 起是 Time Out 字標圖(assets/brand/logo.svg,全站只存這一張,PC 與 H5 只以高度等比縮放) */
(function () {
  const SRC = 'assets/brand/logo.svg', W = 1360, H = 390; /* width、height 屬性只提供比例,避免載入時跳動;實際尺寸由 css 的高度決定 */
  UI.logo = function ({ variant = 'top' } = {}) {
    return UI.h('a', { class: `ui-logo ui-logo--${variant}`, href: '#/home', 'aria-label': UI.t('logo.aria', '返回首頁') },
      UI.h('img', { class: 'ui-logo__img', src: SRC, alt: MOCK.tenant.brand_name, width: W, height: H }));
  };
})();
