/* 元件:PromoArt — 全站唯一活動主視覺(Banner 輪播 / 活動卡 / 活動詳情頂圖共用)。
   示範資料 14 張圖(image_url,3:1)已含文字(text_tone 為 none,前台不疊字),每個語系一張:出圖前經 UI.i18n.imagePath 依目前語言換成語系圖,清單沒登記就用原圖(繁體)(REQ-0050)。
   前台疊字能力保留給不含文字的圖:text_tone:light = 白字、dark = 深字(依圖的底色由後台選定);none = 圖已含文字,前台不疊字(REQ-0035)——只影響輪播。
   kind:banner(輪播:含標籤、標題、副標與按鈕外觀)/ plain(只顯示圖,活動卡與詳情頂圖用)。 */
(function () {
  UI.promoArt = function ({ kind = 'banner', src, tone = 'light', kicker, title, sub, cta } = {}) {
    const h = UI.h;
    const art = UI.i18n && typeof UI.i18n.imagePath === 'function' ? UI.i18n.imagePath(src) : src;
    const copy = kind === 'plain' || tone === 'none' ? null : h('span', { class: 'ui-promoart__copy' },
      kicker ? h('span', { class: 'ui-promoart__kicker' }, kicker) : null,
      title ? h('strong', { class: 'ui-promoart__title' }, title) : null,
      sub && kind === 'banner' ? h('span', { class: 'ui-promoart__sub' }, sub) : null,
      cta && kind === 'banner' ? h('span', { class: 'ui-promoart__cta' }, cta, UI.icon('chevR', 16)) : null);
    return h('span', { class: `ui-art ui-promoart ui-promoart--${kind} ui-promoart--${tone}` },
      h('img', { src: art, alt: '', loading: kind === 'banner' ? 'eager' : 'lazy', decoding: 'async', draggable: 'false' }), copy);
  };
})();
