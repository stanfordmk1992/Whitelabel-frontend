/* 頁面:首頁(圓潤分層)— 只做組裝。區塊順序與每列取哪幾款由 UI.home.rows 決定(assets/home.js,REQ-0006 R-01~R-04):
   Banner → 大類入口 8 格(只有 H5,PC 用樣式隱藏)→ 熱門遊戲 → 新遊戲 →(會員)繼續玩 → 真人 → 體育 → 進行中活動 → 電子 → 捕魚 → 棋牌 → 電競 → 彩票 → 小遊戲 → 最近大獎
   遊戲列最多 7 款,超過時第 8 張是「更多」(由 UI.rail 畫)。
   不放首頁:排行榜、VIP 俱樂部區塊、新手優惠區塊(新手優惠走活動模組)。簽到在獎勵抽屜的任務列;邀請好友在側欄;VIP 在個人中心 */
window.Pages = window.Pages || {};
(function () {
  const tiles = (list, hideTag) => list.map((g) => UI.gameTile(g, { hideTag }));

  Pages.home = function () {
    const parts = UI.home.rows({ loggedIn: !!UI.state.loggedIn }).flatMap((r) => {
      /* 活動與 Banner 一律經 UI.promos(發布狀態與 VIP 門檻只有一份判定,REQ-0028);清單是空的就整區不畫,不把空陣列交給輪播 */
      if (r.kind === 'banner') { const items = UI.promos.banners('home.banner'); return items.length ? [UI.bannerCarousel(items, { perView: 2.3 })] : []; }
      if (r.kind === 'catgrid') return [UI.catGrid({ items: UI.lobby.gridItems() })];
      if (r.kind === 'promos') { const items = UI.promos.listOpen(); return items.length ? [UI.rail({ title: UI.t('home.promos.title', '進行中活動'), linkLabel: UI.t('home.promos.all', '全部活動'), href: '#/promos', variant: 'promo', items: items.map((p) => UI.promoCard(p)) })] : []; }
      if (r.kind === 'wins') return [UI.winTable()];
      return [UI.rail({ title: r.title, icon: r.icon, linkLabel: r.linkLabel, href: r.href, items: tiles(r.games, r.hideTag), more: r.more ? { href: r.more, label: UI.t('rail.more', '更多') } : undefined })];
    });
    return UI.h('div', { class: 'page page--home' }, parts);
  };
})();
