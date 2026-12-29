/* 頁面:搜尋遊戲(REQ-0019 R-14~R-16)— 只做組裝;搜尋規則在 UI.lobby.search(跨所有大類)。
   返回列(沒有瀏覽紀錄時去 #/games)→ 搜尋輸入框 → 結果:還沒輸入顯示「熱門遊戲」格線;有輸入顯示款數與結果;沒有結果顯示空狀態句。
   輸入時即時更新並把 q 同步到網址(replaceState,不新增瀏覽紀錄);帶 q 進頁面時輸入框預先填好;進頁面後把焦點移到輸入框(掛上畫面之後才做)。
   埋點(REQ-0073 R-05):頂部列 Enter 在 app.js 立刻記;本頁輸入停止 1 秒後以當下關鍵字記一筆(UI.track.later,全站只留一個計時器,離開本頁時立刻補記);
   進頁時網址帶的關鍵字視為已記過,和上一次記的關鍵字相同不記 */
(function () {
  let lastKeyword = '', waitKeyword = null; /* 上一次記的關鍵字;等計時器記的關鍵字(沒有待記的是 null) */
  function flushKeyword() {
    const k = waitKeyword; waitKeyword = null;
    if (!k || k === lastKeyword) return;
    lastKeyword = k;
    if (UI.track) UI.track('search_submit', { keyword: k });
  }

  Pages.search = function (params) {
    const { h } = UI;
    let q = UI.lobby.normalize(params).q;
    if (waitKeyword === null) lastKeyword = q.trim(); /* 進頁時網址帶的關鍵字視為已記過(還有待記的,例如語言切換重畫時,不覆蓋) */
    const results = h('div', { class: 'search-results' });
    const tiles = (list, hideTag) => h('div', { class: 'grid-games' }, list.map((g) => UI.gameTile(g, { hideTag })));

    function paint() {
      const key = q.trim();
      if (!key) {
        results.replaceChildren(UI.sectionHeader({ title: UI.t('lobby.hot', '熱門遊戲') }), tiles(UI.lobby.filter({ mode: 'tag', value: 'hot' }), true));
        return;
      }
      const list = UI.lobby.search(key);
      results.replaceChildren(h('p', { class: 'page-lead num' }, UI.t('games.count', '共 {n} 款', { n: list.length })),
        list.length ? tiles(list) : h('div', { class: 'lobby-empty' }, UI.t('games.empty', '沒有符合條件的遊戲,請調整篩選條件。')));
    }
    const box = UI.input({ label: UI.t('search.label', '搜尋遊戲'), hideLabel: true, icon: 'search', placeholder: UI.t('search.placeholder', '搜尋遊戲名稱'), value: q,
      onInput: (e) => {
        q = e.target.value; const key = q.trim();
        try { history.replaceState(null, '', '#/search' + (key ? '?q=' + encodeURIComponent(key) : '')); } catch (err) { /* 沙盒框架可能禁止,忽略 */ }
        paint();
        waitKeyword = key;
        if (UI.track) UI.track.later(flushKeyword, 1000);
      } });
    paint(); setTimeout(() => box.field.focus(), 0);
    return h('div', { class: 'page' }, UI.backBar({ fallback: '#/games' }), box, results);
  };
})();
