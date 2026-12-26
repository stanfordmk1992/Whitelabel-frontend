/* 元件:ProviderCard — 供應商卡(REQ-0020):整張是連結,由上到下 = 標誌圖(固定 2:1、完整顯示)、供應商名稱(單行,過長刪節號)、「N 款」。
   參數:name、image、count、href。標誌圖載入失敗時,標誌區塊加 is-fallback 並改顯示名稱文字(尺寸不變,同 VipBadge 做法)。輔助名稱 = 「名稱,N 款」 */
(function () {
  UI.providerCard = function ({ name, image, count, href } = {}) {
    const art = UI.h('span', { class: 'ui-provider__art' });
    const fallback = () => { art.classList.add('is-fallback'); art.replaceChildren(UI.h('span', { class: 'ui-provider__fb' }, String(name))); };
    if (image) art.append(UI.h('img', { src: image, alt: '', loading: 'lazy', decoding: 'async', draggable: 'false', onError: fallback }));
    else fallback();
    return UI.h('a', { class: 'ui-provider', href, 'aria-label': UI.t('provider.aria', '{name},{count} 款', { name, count }) },
      art,
      UI.h('span', { class: 'ui-provider__name' }, String(name)),
      UI.h('span', { class: 'ui-provider__count' }, UI.t('provider.count', '{count} 款', { count })));
  };
})();
