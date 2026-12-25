/* 元件:WinTable — 最近大獎表(REQ-0006)。資料與規則由 UI.home 提供(分組、排序、取 10 筆),本元件只負責畫。
   分頁籤:全部 / 娛樂城 / 體育(預設全部)。欄位:玩家、遊戲、時間、投注金額、派彩(H5 只留玩家、遊戲、派彩);派彩旁的倍數標籤 = UI.money.multiple(派彩, 投注金額),不能算時不顯示。
   Demo 每 4 秒位移一筆(第 1 筆移出、後面遞補);切換分頁籤時位移歸零並重新計時。正式版取自真實帳本。 */
(function () {
  const GROUPS = [{ value: 'all', label: '全部' }, { value: 'casino', label: '娛樂城' }, { value: 'sports', label: '體育' }];
  const usdt = (n) => (n == null || n === '' || !Number.isFinite(Number(n)) ? '—' : UI.money.usdt(Number(n)));
  UI.winTable = function () {
    let group = 'all', offset = 0, timer = null;
    const body = UI.h('div', { class: 'ui-win__body' });
    const tabs = UI.tabs({ label: '大獎分類', variant: 'pill', value: group, items: GROUPS, onChange: (v) => { group = v; offset = 0; paint(); restart(); } });
    function paint() {
      const list = UI.home.winWindow(UI.home.wins(group), offset, 10);
      if (!list.length) { body.replaceChildren(UI.h('div', { class: 'ui-win__empty' }, '目前沒有大獎紀錄')); return; }
      body.replaceChildren(...list.map((r) => {
        const mult = UI.money.multiple(r.amount, r.bet_amount);
        return UI.h('a', { class: 'ui-win__row', href: `#/game/${r.game_code}` },
          UI.h('span', { class: 'ui-win__who' }, r.member_alias),
          UI.h('span', { class: 'ui-win__game' }, r.name),
          UI.h('span', { class: 'ui-win__time' }, r.occurred_at),
          UI.h('span', { class: 'ui-win__bet num' }, usdt(r.bet_amount)),
          UI.h('span', { class: 'ui-win__pay' },
            UI.h('strong', { class: 'ui-win__amt num' }, usdt(r.amount)),
            mult ? UI.h('span', { class: 'ui-win__mult' }, UI.badge({ label: mult, tone: 'brand', num: true })) : null));
      }));
    }
    const root = UI.h('section', { class: 'ui-win' },
      UI.sectionHeader({ title: '最近大獎', tools: tabs }),
      UI.h('div', { class: 'ui-win__head' }, UI.h('span', null, '玩家'), UI.h('span', null, '遊戲'), UI.h('span', { class: 'ui-win__time' }, '時間'), UI.h('span', { class: 'ui-win__bet' }, '投注金額'), UI.h('span', { class: 'ui-win__pay' }, '派彩')),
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
