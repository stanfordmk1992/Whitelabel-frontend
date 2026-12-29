/* 元件:GameTile — 全站唯一遊戲入口圖塊。圖(image_url,845:1184 直式,娛樂城是廠商入口圖,圖上已印名稱與廠商字樣;體育、電競是 3:4 的圖,置中鋪滿)。
   娛樂城(大類的 group 為 casino)只顯示圖,不疊名稱與供應商(REQ-0035);體育、電競(group 為 sports)由前台在圖塊底部疊前景容器,
   顯示名稱與供應商名稱(UI.lobby.providerName,找不到時顯示代碼),容器底色為該遊戲主題色(theme_color)的透明漸層。兩種圖塊的無障礙名稱都是遊戲名稱(aria-label)。
   熱門/新遊戲角標沿用 UI.badge;第二參數 opts.hideTag 為真時不畫角標(REQ-0032,熱門/新遊戲區塊用)。
   點擊進入遊戲二級頁 #/game/代碼。字段:game_code / provider_code / name / tag / image_url / theme_color / category */
(function () {
  UI.gameTile = function (game, opts) {
    const cat = (MOCK.categories || []).find((c) => c.category === game.category);
    const artOnly = !!cat && cat.group === 'casino';
    return UI.h('a', { class: 'ui-tile', href: `#/game/${game.game_code}`, 'aria-label': UI.td(game.name), 'data-game': game.game_code, onClick: () => { if (UI.track) UI.track('game_tile_click', { game_code: game.game_code }); }, style: `--tile-color:${game.theme_color || 'var(--brand-500)'}` },
      UI.h('span', { class: 'ui-tile__art' },
        UI.h('img', { src: game.image_url, alt: '', loading: 'lazy', decoding: 'async', draggable: 'false' }),
        game.tag && !(opts && opts.hideTag) ? UI.h('span', { class: 'ui-tile__tag' }, UI.badge({ label: game.tag === 'hot' ? UI.t('footer.hot', '熱門') : UI.t('footer.newgame', '新遊戲'), tone: game.tag })) : null,
        artOnly ? null : UI.h('span', { class: 'ui-tile__info' },
          UI.h('span', { class: 'ui-tile__name' }, UI.td(game.name)),
          UI.h('span', { class: 'ui-tile__sub' }, UI.lobby.providerName(game.provider_code)))));
  };
})();
