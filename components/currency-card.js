/* 元件:CurrencyCard — 全站唯一幣種卡片(REQ-0023;錢包頁與 PC 錢包彈窗共用)。
   參數:code 幣種代碼、amount 金額(數字,用 UI.money.format 顯示)、current 是否當前幣種(顯示「當前」標記並加 is-current)、
   note 說明小字(可不傳)、actions 按鈕節點陣列(可不傳)。不傳 note、actions 就沒有那兩個節點 */
(function () {
  UI.currencyCard = function ({ code, amount = 0, current = false, note, actions } = {}) {
    const acts = [].concat(actions || []).filter((n) => n);
    return UI.h('article', { class: `ui-curcard${current ? ' is-current' : ''}` },
      UI.h('header', { class: 'ui-curcard__head' }, UI.h('strong', null, code), current ? UI.badge({ label: UI.t('cur.current', '當前'), tone: 'brand' }) : null),
      UI.h('div', { class: 'ui-curcard__amt num' }, UI.money.format(amount, code)),
      note ? UI.h('p', { class: 'ui-curcard__note' }, note) : null,
      acts.length ? UI.h('div', { class: 'ui-curcard__acts' }, acts) : null);
  };
})();
