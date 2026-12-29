/* 元件:CoinIcon — 全站唯一的幣種圖標(REQ-0083,彩色標誌的圓形圖;現有 UI.icon 是單色線條圖示,放不了)。
   UI.coinIcon({ code, size }):回傳裝飾用圖片(alt 空、aria-hidden,有固定的 width 與 height,載入前後不位移)。
   code:幣種代碼;不在已知清單(下方 KNOWN)就用替代圖 generic.svg。size 只收 14、16、20、24,其他值當 16。
   圖檔路徑由代碼組出來(assets/coins/<小寫代碼>.svg),不引用資料欄位。圖檔載入失敗時改用替代圖,替代圖也失敗就停(不重試)。 */
(function () {
  const KNOWN = ['usdt', 'btc', 'eth', 'xrp', 'doge', 'sol', 'uni', 'bnb', 'trx', 'thb'];
  const SIZES = [14, 16, 20, 24];
  const DIR = 'assets/coins/';
  UI.coinIcon = function (opts) {
    const { code, size = 16 } = opts || {};
    const key = typeof code === 'string' ? code.toLowerCase() : '';
    const known = KNOWN.indexOf(key) >= 0;
    const px = SIZES.indexOf(size) >= 0 ? size : 16;
    const img = UI.h('img', { class: 'ui-coin', src: `${DIR}${known ? key : 'generic'}.svg`, alt: '', 'aria-hidden': 'true', width: px, height: px, decoding: 'async', draggable: 'false',
      onError: () => { const generic = `${DIR}generic.svg`; if (img.getAttribute('src') === generic) return; img.setAttribute('src', generic); } });
    return img;
  };
})();
