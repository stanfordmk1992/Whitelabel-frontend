/* 多語系機制(REQ-0046):UI.i18n。UI.t 只定義在 assets/dom.js,這裡只管語言清單、目前語言、字典與通知。
   語言清單固定 8 種(顯示名稱用各語言的自稱,不翻譯);字典放在 assets/i18n/<代碼>.js(繁體中文是原文,留在呼叫端的 UI.t 第二個參數,不放字典)。
   開站語言:瀏覽器儲存鍵 demo-lang(使用者手動選的)有效 → 用它;否則依瀏覽器語言對應(R-04);都沒有 → zh-Hant。只有手動選才寫入 demo-lang。
   <html lang> 在載入時與每次切換時設為目前代碼。本檔是 demo-lang 唯一讀寫的地方。 */
(function (g) {
  g.UI = g.UI || {};
  const LOCALES = [
    { code: 'zh-Hant', name: '繁體中文' }, { code: 'zh-Hans', name: '简体中文' }, { code: 'en', name: 'English' }, { code: 'fil', name: 'Filipino' },
    { code: 'th', name: 'ไทย' }, { code: 'ms', name: 'Bahasa Melayu' }, { code: 'id', name: 'Bahasa Indonesia' }, { code: 'vi', name: 'Tiếng Việt' },
  ];
  const valid = (code) => typeof code === 'string' && LOCALES.some((l) => l.code === code);
  const dicts = {};
  const dataTable = Object.create(null); // 資料文字譯文表(REQ-0049):繁體原文 → { 語言代碼: 譯文 }
  const dataTemplates = []; // 含 {n} 的原文做成的比對式
  const imageTable = Object.create(null); // 活動語系圖清單(REQ-0050):語系代碼 → 有圖的活動代碼陣列
  const listeners = [];

  /* R-04:語言主碼相等比對(不分大小寫);zh 帶 Hant/TW/HK/MO 任一 → 繁體,其餘 zh → 簡體 */
  function fromTag(tag) {
    if (typeof tag !== 'string') return null;
    const parts = tag.toLowerCase().split('-'), main = parts[0];
    if (main === 'zh') return parts.some((p) => p === 'hant' || p === 'tw' || p === 'hk' || p === 'mo') ? 'zh-Hant' : 'zh-Hans';
    if (main === 'en') return 'en';
    if (main === 'fil' || main === 'tl') return 'fil';
    if (main === 'th') return 'th';
    if (main === 'ms') return 'ms';
    if (main === 'id' || main === 'in') return 'id';
    if (main === 'vi') return 'vi';
    return null;
  }
  function fromBrowser() {
    try {
      if (typeof navigator === 'undefined' || !navigator) return null;
      const list = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language];
      for (const tag of list) { const c = fromTag(tag); if (c) return c; }
    } catch (e) { /* 讀不到:當作對不上 */ }
    return null;
  }
  function fromStore() {
    try { const v = localStorage.getItem('demo-lang'); return valid(v) ? v : null; } catch (e) { return null; }
  }
  function remember(code) {
    try { localStorage.setItem('demo-lang', code); } catch (e) { /* 儲存被禁止:本次瀏覽仍可切換 */ }
  }
  function paintHtmlLang() {
    try { if (document.documentElement) document.documentElement.lang = current; } catch (e) { /* 忽略 */ }
  }

  let current = fromStore() || fromBrowser() || 'zh-Hant';
  paintHtmlLang();

  g.UI.i18n = {
    locales: LOCALES.map((l) => ({ code: l.code, name: l.name })),
    get() { return current; },
    /* 手動選擇:代碼不在清單內 → 不變更、不寫入、回 false;有效 → 寫入 demo-lang 並回 true;和目前相同只寫入、不通知 */
    set(code) {
      if (!valid(code)) return false;
      remember(code);
      if (code === current) return true;
      current = code;
      paintHtmlLang();
      listeners.slice().forEach((fn) => { try { fn(current); } catch (e) { if (g.console) g.console.error(e); } });
      return true;
    },
    add(code, entries) { dicts[code] = Object.assign(dicts[code] || {}, entries); },
    onChange(fn) { if (typeof fn === 'function') listeners.push(fn); },
    /* 目前語言字典裡的譯文;沒有回 undefined(UI.t 用它) */
    lookup(key) { const d = dicts[current]; return d && Object.prototype.hasOwnProperty.call(d, key) ? d[key] : undefined; },
    /* 資料文字譯文表(REQ-0049):由 data/mock-i18n.js 登記,UI.td 讀取。table:{ 繁體原文: { 語言代碼: 譯文 } }。
       原文含 {n} 的是範本:建立一次錨定頭尾的比對式({n} 對應任意內容),供 lookupData 對沒有完全相同原文的字串使用 */
    addData(table) {
      if (!table || typeof table !== 'object') return;
      Object.keys(table).forEach((src) => {
        dataTable[src] = table[src];
        if (src.indexOf('{n}') < 0) return;
        const pat = src.split('{n}').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]+)');
        dataTemplates.push({ src, re: new RegExp('^' + pat + '$') });
      });
    },
    /* 目前語言的資料文字譯文:完全相同的原文 → 範本(抓到的內容再查一次,代回 {n});都沒有回 undefined */
    lookupData(text) {
      if (typeof text !== 'string') return undefined;
      const own = (o, k) => o && Object.prototype.hasOwnProperty.call(o, k);
      if (own(dataTable, text)) { const t = dataTable[text]; return own(t, current) && typeof t[current] === 'string' ? t[current] : undefined; }
      for (const tpl of dataTemplates) {
        const m = tpl.re.exec(text);
        if (!m) continue;
        const t = dataTable[tpl.src];
        if (!own(t, current) || typeof t[current] !== 'string') return undefined;
        const inner = own(dataTable, m[1]) && own(dataTable[m[1]], current) ? dataTable[m[1]][current] : m[1];
        return t[current].replace(/\{n\}/g, () => inner);
      }
      return undefined;
    },
    /* 活動語系圖清單(REQ-0050):由 data/banner-i18n.js 登記。table:{ 語系代碼: [活動代碼, …] }。
       同一語系再登記一次以後一次覆蓋該語系(其他語系不受影響);不提供讀取整份清單的方法 */
    addImages(table) {
      if (!table || typeof table !== 'object') return;
      Object.keys(table).forEach((code) => { imageTable[code] = Array.isArray(table[code]) ? table[code].slice() : []; });
    },
    /* 活動圖路徑(REQ-0050):只處理 assets/banners/<碼>.jpg;目前語言(每次重新取,不快取)在清單登記了該碼 → assets/banners-i18n/<語系代碼>/<碼>.jpg;
       其餘(非字串、其他路徑、沒登記的語言或活動、zh-Hant)原樣回傳 */
    imagePath(src) {
      if (typeof src !== 'string') return src;
      const m = /^assets\/banners\/([^/]+)\.jpg$/.exec(src);
      if (!m || current === 'zh-Hant') return src;
      const list = Object.prototype.hasOwnProperty.call(imageTable, current) ? imageTable[current] : null;
      return list && list.indexOf(m[1]) >= 0 ? 'assets/banners-i18n/' + current + '/' + m[1] + '.jpg' : src;
    },
  };
})(window);
