/* 工具:Money — 全站唯一的金額格式化與 USDT 估值。幣種與匯率讀自 MOCK.currencies / MOCK.fx。
   Demo 顯示位數規則:minor_unit_scale ≤ 6 顯示 2 位,否則顯示 6 位。正式版匯率由 fx_provider 適配器提供 */
(function () {
  const cur = (code) => MOCK.currencies.find((c) => c.currency_code === code);
  const digits = (c) => (c.minor_unit_scale <= 6 ? 2 : 6);
  UI.money = {
    number(n, code) { const d = digits(cur(code)); return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); },
    format(n, code) { return `${UI.money.number(n, code)} ${code}`; },
    toUsdt(n, code) { return n * cur(code).usdt_rate; },
    /* 合併估值:各錢包(真實 + 彩金)乘匯率加總,只用於顯示,不改變任何錢包 */
    total() { return MOCK.currencies.reduce((sum, c) => { const w = UI.state.wallets[c.currency_code]; return sum + UI.money.toUsdt(w.cash + w.bonus, c.currency_code); }, 0); },
    usdt(n) { return UI.money.format(n, 'USDT'); },
    /* 倍數標籤(REQ-0006 R-07、R-08):派彩 ÷ 投注金額的顯示字串。兩個輸入各自四捨五入到分(整數)後用整數(BigInt)算到百分位並捨去,不受浮點誤差影響;
       未滿 1000 倍顯示到小數 2 位(去尾端 0),1000 倍以上只顯示整數;不能算(非有限數字、投注不是正數、派彩為負)回傳空字串 */
    multiple(payout, bet) {
      if (payout == null || bet == null || payout === '' || bet === '') return '';
      const p = Number(payout), b = Number(bet);
      if (!Number.isFinite(p) || !Number.isFinite(b) || p < 0 || b <= 0) return '';
      const pr = Math.round(p * 100), br = Math.round(b * 100);
      if (!Number.isFinite(pr) || !Number.isFinite(br)) return ''; /* 有限但極大的數乘 100 會溢位成 Infinity,BigInt 會丟例外 */
      const pc = BigInt(pr), bc = BigInt(br);
      if (bc <= 0n) return '';
      const hundredths = pc * 100n / bc; /* 兩個值皆非負,整數除法即捨去 */
      if (hundredths >= 100000n) return `${hundredths / 100n}x`;
      const frac = String(hundredths % 100n).padStart(2, '0').replace(/0+$/, '');
      return `${hundredths / 100n}${frac ? '.' + frac : ''}x`;
    },
  };
})();
