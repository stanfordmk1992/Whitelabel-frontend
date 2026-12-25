/* 元件:PromoArt — 全站唯一活動主視覺(Banner 輪播 / 活動卡 / 活動詳情頂圖共用)。
   圖(image_url,3:1,一個活動只有一張)只有美術,不含文字;輪播的類型標籤、標題、副標與按鈕由前台疊在左側留白區,換語系不必重做圖。
   text_tone:light = 白字、dark = 深字(依圖的底色由後台選定);none = 圖已含文字,前台不疊字(REQ-0035)——只影響輪播。
   kind:banner(輪播:含標籤、標題、副標與按鈕外觀)/ plain(只顯示圖,活動卡與詳情頂圖用)。 */
(function () {
  UI.promoArt = function ({ kind = 'banner', src, tone = 'light', kicker, title, sub, cta } = {}) {
    const h = UI.h;
    const copy = kind === 'plain' || tone === 'none' ? null : h('span', { class: 'ui-promoart__copy' },
      kicker ? h('span', { class: 'ui-promoart__kicker' }, kicker) : null,
      title ? h('strong', { class: 'ui-promoart__title' }, title) : null,
      sub && kind === 'banner' ? h('span', { class: 'ui-promoart__sub' }, sub) : null,
      cta && kind === 'banner' ? h('span', { class: 'ui-promoart__cta' }, cta, UI.icon('chevR', 16)) : null);
    return h('span', { class: `ui-art ui-promoart ui-promoart--${kind} ui-promoart--${tone}` },
      h('img', { src, alt: '', loading: kind === 'banner' ? 'eager' : 'lazy', decoding: 'async', draggable: 'false' }), copy);
  };
})();
