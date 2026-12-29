/* 元件:PromoCard — 全站唯一活動卡。上面是活動圖(image_url,3:1,和輪播、落地頁頂圖同一張,圖上不疊字),下面是文字區:第一行標題、第二行「分類 · 起日 ~ 迄日」;整張可點擊進入活動詳情頁。
   有週期或 VIP 門檻的活動在圖區右上角疊標籤(UI.promos.tags,REQ-0028);REQ-0068:已登入且已參加(Features.promoJoin.joined,沒有 Features 時當未參加)的活動在最前面多一個 success 色調的「已參加」,順序:已參加 → 階段 → 週期 → VIP 專屬(UI.promos.tags 不改)。活動中心與首頁片單共用同一份元件。Demo 指向本機自製圖檔;正式版為後台上傳後的 CDN 位址。 */
(function () {
  UI.promoCard = function (p) {
    const joined = typeof Features !== 'undefined' && Features.promoJoin && Features.promoJoin.joined(p.content_id);
    const tags = [...(joined ? [{ label: UI.t('promos.joined', '已參加'), tone: 'success' }] : []), ...UI.promos.tags(p)];
    const type = (MOCK.promoTypes.find((t) => t.value === p.promo_type) || {}).label;
    return UI.h('a', { class: 'ui-promo', href: `#/promos/${p.content_id}`, 'aria-label': UI.t('promo.aria', '{title},{start} 至 {end}', { title: UI.td(p.title), start: p.start_at, end: p.end_at }) },
      UI.h('span', { class: 'ui-promo__media' },
        UI.promoArt({ kind: 'plain', src: p.image_url }),
        ...(tags.length ? [UI.h('span', { class: 'ui-promo__tags' }, tags.map((t) => UI.badge(t)))] : [])),
      UI.h('span', { class: 'ui-promo__body' },
        UI.h('strong', { class: 'ui-promo__title' }, UI.td(p.title)),
        UI.h('span', { class: 'ui-promo__meta' }, `${UI.td(type)} · ${p.start_at.slice(5)} ~ ${p.end_at.slice(5)}`)));
  };
})();
