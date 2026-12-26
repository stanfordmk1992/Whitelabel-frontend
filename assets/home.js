/* 工具:Home — 首頁的區塊與最近大獎規則(純函式,只算不畫,不依賴瀏覽器,可被 Node 測試直接載入;比照 assets/vip.js)。
   資料讀自 MOCK、遊戲與去向字串取自 UI.lobby(每次呼叫才讀、不快取)。規則見 specs/REQ-0006.md 第 9 章 R-01~R-06。
   載入順序:dom.js(UI.t)、data/mock.js、assets/lobby.js 之後。 */
(function () {
  window.UI = window.UI || {};
  const MAX = UI.lobby.MAX; /* 每列最多顯示的款數(定義在 UI.lobby,REQ-0019 R-06) */
  const cats = () => MOCK.categories || [];

  /* 一列遊戲(R-03):組一列的函式只有一份,在 UI.lobby.row(REQ-0019 R-06);標題由這裡傳入(首頁叫「新遊戲」) */
  const gameRow = (key, title, cond, icon) => UI.lobby.row(key, title, cond, icon);
  const catRow = (c) => gameRow(c.category, UI.td(c.label), { mode: 'category', value: c.category }, c.icon);
  /* R-09(REQ-0010):熱門、新遊戲的圖示取自側導航清單同鍵的項目(只有一份定義);繼續玩 = clock;大類 = 該大類的圖示;活動與最近大獎沒有圖示 */
  const menuIcon = (key) => { const it = UI.lobby.menuItems().main.find((x) => x.key === key); return it ? it.icon : undefined; };

  /* R-01:Banner → 大類入口(只有 H5,PC 用樣式隱藏)→ 熱門 → 新遊戲 →(會員)繼續玩 → 前 2 個大類 → 活動 → 其餘大類 → 最近大獎 */
  function rows({ loggedIn } = {}) {
    const list = [{ kind: 'banner' }, { kind: 'catgrid' },
      gameRow('hot', UI.t('lobby.hot', '熱門遊戲'), { mode: 'tag', value: 'hot' }, menuIcon('hot')),
      gameRow('new', UI.t('footer.newgame', '新遊戲'), { mode: 'tag', value: 'new' }, menuIcon('new'))];
    if (loggedIn) {
      const games = (MOCK.recent_game_codes || []).map((c) => (MOCK.games || []).find((g) => g.game_code === c)).filter(Boolean);
      list.push({ kind: 'games', key: 'recent', title: UI.t('home.recent', '繼續玩'), icon: 'clock', games, more: null, href: '#/games', linkLabel: UI.t('home.allgames', '全部遊戲') });
    }
    const cs = cats();
    cs.slice(0, 2).forEach((c) => list.push(catRow(c)));
    list.push({ kind: 'promos' });
    cs.slice(2).forEach((c) => list.push(catRow(c)));
    list.push({ kind: 'wins' });
    return list;
  }

  /* R-05、R-06:group = all(所有大類)/ casino / sports(依大類的 group);排序先依每款遊戲內的筆序、再依遊戲代碼 */
  function wins(group) {
    const groupOf = (code) => { const c = cats().find((x) => x.category === code); return c ? c.group : null; };
    const out = [];
    (MOCK.games || []).forEach((g) => {
      if (group === 'casino' || group === 'sports') { if (groupOf(g.category) !== group) return; }
      (g.recent_payouts || []).forEach((p, order) => out.push({ order, game_code: g.game_code, name: g.name, member_alias: p.member_alias, occurred_at: p.occurred_at, bet_amount: p.bet_amount, amount: p.amount }));
    });
    out.sort((a, b) => a.order - b.order || (a.game_code < b.game_code ? -1 : a.game_code > b.game_code ? 1 : 0));
    return out.map(({ order, ...rest }) => rest);
  }

  /* R-06:從位移處起取 size 筆,到尾端接回開頭;清單不足 size 筆時回傳全部且不重複;空清單回傳空陣列 */
  function winWindow(list, offset, size = 10) {
    const n = list ? list.length : 0;
    if (!n) return [];
    const start = ((Math.trunc(Number(offset)) || 0) % n + n) % n;
    return Array.from({ length: Math.min(size, n) }, (_, k) => list[(start + k) % n]);
  }

  UI.home = { MAX, rows, wins, winWindow };
})();
