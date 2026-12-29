/* 頁面:遊戲二級頁 #/game/代碼 — 主區塊(845:1184 遊戲圖、標頭區:標籤、名稱、供應商名稱、RTP 兩行文字、Play / Demo 按鈕列)、遊戲介紹、同類遊戲。只做組裝 */
Pages.game = function (code) {
  const { h } = UI;
  const g = MOCK.games.find((x) => x.game_code === code);
  if (!g) return h('div', { class: 'page' }, UI.backBar({ fallback: '#/games' }), h('div', { class: 'lobby-empty' }, UI.t('game.notfound', '找不到這款遊戲。')));
  const cat = MOCK.categories.find((c) => c.category === g.category);
  if (UI.track && UI.track.fresh()) UI.track('game_view', { game_code: g.game_code }); /* 只在新進入時記:語言、登入狀態改變而重畫不重複記 */
  /* 不依幣種隱藏、不阻擋:真錢模式點擊後只驗證當前幣種對應錢包的餘額,為 0 → 引導充值或換匯;試玩不檢查餘額、不開引導(REQ-0079 80-R-01) */
  const launch = (mode) => {
    const cur = UI.state.currency, w = UI.state.wallets[cur];
    if (mode === 'real' && w.cash + w.bonus <= 0) {
      if (UI.track) UI.track('game_launch_blocked', { game_code: g.game_code, play_mode: mode, error_code: 'INSUFFICIENT_BALANCE', currency_code: cur });
      return Features.guideFunds({ game: g });
    }
    /* REQ-0065 65-R-01:通過檢查後進載入畫面 #/play/代碼?mode=real|demo(不再提示進入的 toast);game_launch_success 改在載入完成時由 pages/play.js 記 */
    location.hash = `#/play/${g.game_code}?mode=${mode}`;
  };
  const playReal = () => {
    if (UI.track) UI.track('game_launch_click', { game_code: g.game_code, play_mode: 'real' });
    Features.requireLogin(() => launch('real'));
  };
  const playDemo = () => {
    if (UI.track) UI.track('game_launch_click', { game_code: g.game_code, play_mode: 'demo' });
    if (g.demo_available) return launch('demo');
    UI.toast(UI.t('game.nodemo', '此遊戲不提供試玩'));
    if (UI.track) UI.track('game_launch_blocked', { game_code: g.game_code, play_mode: 'demo', error_code: 'DEMO_NOT_AVAILABLE' });
  };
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
