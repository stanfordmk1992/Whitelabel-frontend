/* 元件:WinTable — 最近大獎表(REQ-0006)。資料與規則由 UI.home 提供(分組、排序、取 10 筆),本元件只負責畫。
   分頁籤:全部 / 娛樂城 / 體育(預設全部)。欄位:玩家、遊戲、時間、投注金額、派彩(H5 只留玩家、遊戲、派彩);派彩旁的倍數標籤 = UI.money.multiple(派彩, 投注金額),不能算時不顯示。
   Demo 每 4 秒位移一筆(第 1 筆移出、後面遞補);切換分頁籤時位移歸零並重新計時。正式版取自真實帳本。 */
(function () {
  const groups = () => [{ value: 'all', label: UI.t('win.all', '全部') }, { value: 'casino', label: UI.t('nav.casino', '娛樂城') }, { value: 'sports', label: UI.t('nav.sports', '體育') }]; /* 呼叫時才翻譯(REQ-0047 FP-04) */
  const usdt = (n) => (n == null || n === '' || !Number.isFinite(Number(n)) ? '—' : UI.money.usdt(Number(n)));
  UI.winTable = function () {
    let group = 'all', offset = 0, timer = null;
    const body = UI.h('div', { class: 'ui-win__body' });
    const tabs = UI.tabs({ label: UI.t('win.aria', '大獎分類'), variant: 'pill', value: group, items: groups(), onChange: (v) => { group = v; offset = 0; paint(); restart(); } });
    function paint() {
      const list = UI.home.winWindow(UI.home.wins(group), offset, 10);
      if (!list.length) { body.replaceChildren(UI.h('div', { class: 'ui-win__empty' }, UI.t('win.empty', '目前沒有大獎紀錄'))); return; }
      body.replaceChildren(...list.map((r) => {
        const mult = UI.money.multiple(r.amount, r.bet_amount);
        return UI.h('a', { class: 'ui-win__row', href: `#/game/${r.game_code}` },
          UI.h('span', { class: 'ui-win__who' }, r.member_alias),
          UI.h('span', { class: 'ui-win__game' }, UI.td(r.name)),
          UI.h('span', { class: 'ui-win__time' }, UI.td(r.occurred_at)),
          UI.h('span', { class: 'ui-win__bet num' }, usdt(r.bet_amount)),
          UI.h('span', { class: 'ui-win__pay' },
            UI.h('strong', { class: 'ui-win__amt num' }, usdt(r.amount)),
            mult ? UI.h('span', { class: 'ui-win__mult' }, UI.badge({ label: mult, tone: 'brand', num: true })) : null));
      }));
    }
    const root = UI.h('section', { class: 'ui-win' },
      UI.sectionHeader({ title: UI.t('win.title', '最近大獎'), tools: tabs }),
      UI.h('div', { class: 'ui-win__head' }, UI.h('span', null, UI.t('win.player', '玩家')), UI.h('span', null, UI.t('win.game', '遊戲')), UI.h('span', { class: 'ui-win__time' }, UI.t('win.time', '時間')), UI.h('span', { class: 'ui-win__bet' }, UI.t('win.bet', '投注金額')), UI.h('span', { class: 'ui-win__pay' }, UI.t('win.pay', '派彩'))),
      body);
    function restart() {
      clearInterval(timer);
      timer = setInterval(() => { if (!root.isConnected) return clearInterval(timer); offset += 1; paint(); }, 4000);
    }
    paint();
    restart();
    return root;
  };
})();
