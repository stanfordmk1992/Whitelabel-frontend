/* 元件:CurrencyCard — 全站唯一幣種卡片(REQ-0023;錢包頁與 PC 錢包彈窗共用)。
   參數:code 幣種代碼、amount 金額(數字,使用端傳綜合餘額)、current 是否當前幣種(右上角顯示「當前」標記並加 is-current)。
   REQ-0084:卡片只有「幣種圖標+金額」與「當前」標記,沒有說明小字、沒有按鈕,不能點(note、actions 參數已移除,多傳也不會出現)。
   REQ-0083:沒有代碼標題,也沒有永遠保留的標記列。「當前」標記(ui-curcard__tag,只有 current 時才有)絕對定位貼在卡片右上角、跨在上邊框,不佔版面,所以有沒有標記的卡等高、金額列位置相同;
   金額列(ui-curcard__amt)是「幣種圖標(24)+ 數字」(數字用 UI.money.number,不帶代碼),獨佔一行、不折行;
   字級依數字的字元數(含千分位逗號與小數點)選一級,只用既有字級變數:10 以內 --fs-24;11~13 --fs-20;14 --fs-18;15~16 --fs-16;17 以上 --fs-14(UI.currencyCard.fontStep)。
   金額列的輔助名稱(aria-label)與滑鼠停留提示(title)是完整金額與代碼「842.50 USDT」,當前幣種再接「當前」,讀屏仍念得到幣種。 */
(function () {
  const fontStep = (text) => { const n = String(text).length; return n <= 10 ? 24 : n <= 13 ? 20 : n === 14 ? 18 : n <= 16 ? 16 : 14; };
  UI.currencyCard = function ({ code, amount = 0, current = false } = {}) {
    const text = UI.money.number(amount, code), step = fontStep(text);
    const name = UI.money.format(amount, code) + (current ? `,${UI.t('cur.current', '當前')}` : '');
    return UI.h('article', { class: `ui-curcard${current ? ' is-current' : ''}` },
      current ? UI.h('span', { class: 'ui-curcard__tag' }, UI.badge({ label: UI.t('cur.current', '當前'), tone: 'brand' })) : null,
      UI.h('div', { class: `ui-curcard__amt ui-curcard__amt--fs${step}`, role: 'img', 'aria-label': name, title: name },
        UI.coinIcon({ code, size: 24 }), UI.h('span', { class: 'num' }, text)));
  };
  UI.currencyCard.fontStep = fontStep;
})();
