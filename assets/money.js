/* 工具:Money — 全站唯一的金額格式化(含去小數 integer)、金額輸入過濾與解析、十進位捨去與加減、USDT 估值。幣種與匯率讀自 MOCK.currencies / MOCK.fx。
   金額小數位數(REQ-0077 R-01):每個幣種的 amount_scale(0~8 的整數且不大於 minor_unit_scale;缺少、無效或幣種不存在時用 2),輸入、顯示、換匯捨去共用,取值只有 UI.money.scale(code)。
   正式版匯率由 fx_provider 適配器提供 */
(function () {
  const cur = (code) => { try { return MOCK.currencies.find((c) => c.currency_code === code); } catch (e) { return undefined; } };
  const MAX_INT = 9; /* 金額整數部分最多 9 位(9 位整數 + 6 位小數 = 15 位有效數字,仍在 Number 可精確表示的範圍) */
  const scale = (code) => {
    const c = cur(code); if (!c) return 2;
    const v = c.amount_scale, m = c.minor_unit_scale;
    return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 8 && typeof m === 'number' && v <= m ? v : 2;
  };
  /* 十進位寫法:有限的 Number → { neg, int, frac }(字串,展開指數寫法;int 去前導 0、frac 去尾端 0)。例 1e-7 → int '0'、frac '0000001' */
  function plain(x) {
    const m = /^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(Math.abs(x)));
    const digits = m[1] + (m[2] || ''), at = m[1].length + (m[3] ? Number(m[3]) : 0);
    let int, frac;
    if (at <= 0) { int = '0'; frac = '0'.repeat(-at) + digits; }
    else if (at >= digits.length) { int = digits + '0'.repeat(at - digits.length); frac = ''; }
    else { int = digits.slice(0, at); frac = digits.slice(at); }
    return { neg: x < 0, int: int.replace(/^0+(?=\d)/, ''), frac: frac.replace(/0+$/, '') };
  }
  const big = (p, k) => { const v = BigInt(p.int + p.frac.padEnd(k, '0')); return p.neg ? -v : v; };
  /* 以 k 位小數把 BigInt 寫回十進位字串 */
  function fmt(r, k) {
    const neg = r < 0n, s = (neg ? -r : r).toString().padStart(k + 1, '0');
    const frac = s.slice(s.length - k);
    return `${neg ? '-' : ''}${s.slice(0, s.length - k)}${k > 0 && frac ? '.' + frac : ''}`;
  }
  function addSub(a, b, sign) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return a + sign * b;
    const pa = plain(a), pb = plain(b), k = Math.max(pa.frac.length, pb.frac.length);
    return Number(fmt(big(pa, k) + BigInt(sign) * big(pb, k), k));
  }
  /* 過濾金額輸入(R-02):只留半形數字與第一個小數點;整數最多 9 位、小數最多 sc 位(sc 為 0 時小數點也不留);多的直接截掉不進位。caret 是過濾前的游標位置,回傳過濾後對應的位置 */
  function filterAt(text, sc, caret) {
    const s = typeof text === 'string' ? text : '', limit = Number.isInteger(sc) && sc >= 0 ? Math.min(sc, 8) : 2;
    let out = '', intLen = 0, fracLen = 0, dot = false, at = null;
    for (let i = 0; i <= s.length; i++) {
      if (i === caret) at = out.length;
      const ch = s[i];
      if (ch === undefined) break;
      if (ch >= '0' && ch <= '9') {
        if (!dot) { if (intLen >= MAX_INT) continue; intLen++; } else { if (fracLen >= limit) continue; fracLen++; }
        out += ch;
      } else if (ch === '.' && !dot && limit > 0) { dot = true; out += '.'; }
    }
    return { text: out, caret: at == null ? out.length : at };
  }
  /* 解析會員輸入的金額(R-03):文字或數字 → { ok, text(正規化的十進位字串), n(對應的 Number) };無效回 { ok: false, text: '', n: 0 } */
  function parse(value, code) {
    const bad = { ok: false, text: '', n: 0 }, sc = scale(code);
    let int, frac;
    if (typeof value === 'number') {
      if (!Number.isFinite(value) || value < 0) return bad;
      const p = plain(value); int = p.int; frac = p.frac;
    } else if (typeof value === 'string') {
      const m = /^(\d*)(?:\.(\d*))?$/.exec(value.trim());
      if (!m || !(m[1] || m[2])) return bad;
      int = m[1].replace(/^0+(?=\d)/, '') || '0'; frac = (m[2] || '').replace(/0+$/, '');
      if (m[1].length > MAX_INT) return bad;
    } else return bad;
    if (int.length > MAX_INT || frac.length > sc) return bad;
    const text = frac ? `${int}.${frac}` : int;
    return { ok: true, text, n: Number(text) };
  }
  UI.money = {
    scale,
    number(n, code) { const d = scale(code); return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); },
    /* 去小數(REQ-0083 R-09):只留整數部分、保留千分位,無條件捨去、不四捨五入(1,999.99 → 1,999);不是有限數字回 '0'。只用於顯示,不改餘額 */
    integer(n) {
      if (typeof n !== 'number' || !Number.isFinite(n)) return '0';
      const p = plain(n), int = p.int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return p.neg && int !== '0' ? '-' + int : int;
    },
    filter(text, sc) { return filterAt(text, sc).text; },
    filterAt,
    parse,
    /* 十進位加減(R-07):兩個數展開成十進位後用 BigInt 整數計算,結果嚴格等於十進位值(0.1 + 0.2 === 0.3);任一個不是有限數字時照一般加減 */
    add(a, b) { return addSub(a, b, 1); },
    sub(a, b) { return addSub(a, b, -1); },
    /* 換算並無條件捨去(R-05):amount(有限且大於 0 的 Number)× from 匯率 ÷ to 匯率,以十進位精確計算後捨去到 to 的金額小數位數。匯率先展開指數寫法;不能算(同幣種、匯率不是正數、金額無效)回 0 */
    convert(amount, from, to) {
      const sc = scale(to), cf = cur(from), ct = cur(to), zero = { text: fmt(0n, sc), n: 0 };
      if (from === to || !cf || !ct || !(typeof amount === 'number' && Number.isFinite(amount) && amount > 0)) return zero;
      const rf = cf.usdt_rate, rt = ct.usdt_rate;
      if (!(typeof rf === 'number' && Number.isFinite(rf) && rf > 0 && typeof rt === 'number' && Number.isFinite(rt) && rt > 0)) return zero;
      const pa = plain(amount), pf = plain(rf), pt = plain(rt), ka = pa.frac.length, kf = pf.frac.length, kt = pt.frac.length;
      const q = (big(pa, ka) * big(pf, kf) * 10n ** BigInt(kt + sc)) / (big(pt, kt) * 10n ** BigInt(ka + kf)); /* 全為正數,整數除法即捨去 */
      const text = fmt(q, sc);
      return { text, n: Number(text) };
    },
    /* 出金流水倍數(R-08):讀 withdraw_turnover_multiple 的唯一函式。大於 0 的有限數字才算,其餘(缺少、null、undefined、NaN、負數、0、字串)一律當 0 */
    turnoverMultiple() {
      let v;
      try { v = MOCK.tenant.market_profile.limit_policy.withdraw_turnover_multiple; } catch (e) { v = 0; }
      return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;
    },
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
