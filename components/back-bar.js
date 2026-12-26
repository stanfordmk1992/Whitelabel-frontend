/* 元件:BackBar — 全站唯一「返回前一頁」列,所有二級頁共用。
   有站內上一頁就 history.back();直接開啟二級頁(沒有上一頁)時改去 fallback */
(function () {
  UI.backBar = function ({ fallback = '#/home', label = UI.t('back.label', '返回') } = {}) {
    const go = () => { if ((UI.navDepth || 0) > 1) history.back(); else location.hash = fallback; };
    return UI.h('div', { class: 'ui-backbar' }, UI.button({ label, icon: 'chevL', variant: 'ghost', size: 'sm', onClick: go }));
  };
})();
