/* 元件:Footer — 全站唯一頁尾(REQ-0007),所有頁面共用一個節點,app.js 只建立一次。
   由上到下:連結區四組(內容全部來自 UI.lobby.footerGroups(),這裡不另寫連結清單)→ 牌照展示(示意佔位,資料為空時整塊不顯示)→ 品牌所屬 → 年齡與責任提示 → Demo 聲明。
   點擊:連結(href)照一般換頁;網址與連結相同時不會換頁,改把捲動區捲回最上方(R-15);獎勵一律呼叫 Features.openRewards()(點擊當下才讀取,R-06);
   客服類(業務諮詢、在線客服,action: 'support')開客服對話視窗 Features.openSupport(REQ-0066,業務諮詢帶 topic: 'business');其餘提示類沿用 UI.soon(R-07)。年份在建立時取一次(FP-06)。 */
(function () {
  UI.footer = function () {
    const { h } = UI;
    const toTop = () => { const s = document.getElementById('scroller'); if (s) s.scrollTop = 0; };
    const link = (it) => {
      if (it.href) return h('a', { class: 'ui-footer__link', href: it.href, onClick: () => { if (location.hash === it.href) toTop(); } }, it.label);
      const run = it.action === 'rewards' ? () => Features.openRewards()
        : it.action === 'support' ? () => Features.openSupport({ entry: it.topic === 'business' ? 'footer_business' : 'footer_service', topic: it.topic })
        : UI.soon(it.soon);
      return h('button', { class: 'ui-footer__link', type: 'button', onClick: run }, it.label);
    };
    const groups = UI.lobby.footerGroups().map((gp) =>
      h('section', { class: 'ui-footer__group' }, h('h2', { class: 'ui-footer__title' }, gp.title),
        h('ul', { class: 'ui-footer__list' }, gp.items.map((it) => h('li', null, link(it))))));
    const licenses = MOCK.licenses || [];
    return h('footer', { class: 'ui-footer' }, h('div', { class: 'ui-footer__inner' },
      h('nav', { class: 'ui-footer__groups', 'aria-label': UI.t('footer.nav.aria', '頁尾導覽') }, groups),
      licenses.length ? h('section', { class: 'ui-footer__licenses' }, h('h2', { class: 'ui-footer__title' }, UI.t('footer.licenses', '牌照展示')),
        h('ul', { class: 'ui-footer__plates' }, licenses.map((l) => h('li', { class: 'ui-footer__plate' }, UI.td(l.label))))) : null,
      h('p', { class: 'ui-footer__brand' }, UI.t('footer.brand', '© {year} {brand} · 由 {operator} 營運', { year: new Date().getFullYear(), brand: MOCK.tenant.brand_name, operator: UI.td(MOCK.tenant.operator_name) })),
      h('div', { class: 'ui-footer__notes' },
        h('strong', null, UI.td(MOCK.tenant.market_profile.notice)),
        h('span', null, UI.t('footer.demo', '本頁為展示用 Demo:所有內容皆為虛構示意,未接入任何金流或遊戲商。')))));
  };
})();
