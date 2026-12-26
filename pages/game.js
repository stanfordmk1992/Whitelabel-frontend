/* 頁面:遊戲二級頁 #/game/代碼 — 主區塊(845:1184 遊戲圖、標頭區:標籤、名稱、供應商名稱、RTP 兩行文字、Play / Demo 按鈕列)、遊戲介紹、同類遊戲。只做組裝 */
Pages.game = function (code) {
  const { h } = UI;
  const g = MOCK.games.find((x) => x.game_code === code);
  if (!g) return h('div', { class: 'page' }, UI.backBar({ fallback: '#/games' }), h('div', { class: 'lobby-empty' }, UI.t('game.notfound', '找不到這款遊戲。')));
  const cat = MOCK.categories.find((c) => c.category === g.category);
  /* 不依幣種隱藏、不阻擋:點擊後只驗證當前幣種對應錢包的餘額,為 0 → 引導充值或換匯 */
  const launch = () => {
    const cur = UI.state.currency, w = UI.state.wallets[cur];
    if (w.cash + w.bonus <= 0) return Features.guideFunds({ game: g });
    UI.toast(UI.t('game.enter.toast', '以 {cur} 錢包進入', { cur }));
  };
  const playReal = () => Features.requireLogin(launch);
  const playDemo = () => (g.demo_available ? launch() : UI.toast(UI.t('game.nodemo', '此遊戲不提供試玩')));
  const related = MOCK.games.filter((x) => x.category === g.category && x.game_code !== g.game_code).slice(0, 6);

  return h('div', { class: 'page page--wide' },
    UI.backBar({ fallback: '#/games' }),
    h('div', { class: 'game-main' },
      h('div', { class: 'game-main__art' }, h('img', { src: g.image_url, alt: UI.td(g.name), decoding: 'async', draggable: 'false' })),
      h('header', { class: 'game-main__head' },
        h('div', { class: 'game-badges' }, UI.badge({ label: UI.td(cat.label), tone: 'brand' }), g.tag ? UI.badge({ label: g.tag === 'hot' ? UI.t('footer.hot', '熱門') : UI.t('footer.newgame', '新遊戲'), tone: g.tag }) : null),
        h('h1', { class: 'page-title' }, UI.td(g.name)),
        h('p', { class: 'page-lead game-main__provider' }, UI.lobby.providerName(g.provider_code)),
        g.rtp == null ? null : h('p', { class: 'page-lead game-main__rtp num' }, `RTP:${g.rtp.toFixed(2)}%`)),
      h('div', { class: 'game-actions' },
        UI.button({ label: 'Play', icon: 'play', size: 'lg', onClick: playReal }),
        UI.button({ label: 'Demo', variant: 'secondary', size: 'lg', onClick: playDemo }))),
    h('section', null, UI.sectionHeader({ title: UI.t('route.game', '遊戲介紹') }), h('p', { class: 'game-desc' }, UI.td(g.description))),
    related.length ? h('section', null, UI.rail({ title: UI.t('game.related', '同類遊戲'), linkLabel: UI.t('lobby.morelink', '查看更多'), href: `#/games?category=${g.category}`, items: related.map((x) => UI.gameTile(x)) })) : null);
};
