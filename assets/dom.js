/* 共用 DOM 工具:建立元素。所有元件都經由這一個函式建立節點。 */
(function (g) {
  g.UI = g.UI || {};
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v; // 僅限內部產生的 SVG 字串
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach((c) => {
      if (c == null || c === false) return;
      el.append(c.nodeType ? c : document.createTextNode(c));
    });
    return el;
  }
  g.UI.h = h;
  /* 翻譯(REQ-0046):UI.t(key, def, params)。def 是呼叫端內嵌的繁體中文原文;目前語言是 zh-Hant 或字典沒有這個鍵時回傳 def。
     {名稱} 以 params.名稱 取代,沒有對應參數時原樣保留。字典與語言狀態在 assets/i18n.js(UI.i18n);沒載入它時直接回傳套用參數後的 def。UI.t 全站只定義在這裡 */
  g.UI.t = function (key, def, params) {
    let s = def;
    const i = g.UI.i18n;
    if (i && i.get() !== 'zh-Hant') { const v = i.lookup(key); if (typeof v === 'string') s = v; }
    return params ? s.replace(/\{(\w+)\}/g, (m, k) => (params[k] != null ? params[k] : m)) : s;
  };
  /* 資料文字翻譯(REQ-0049):UI.td(text),text 是 data/mock.js 或文件的繁體中文原文。非空字串且目前語言不是 zh-Hant、旁表(data/mock-i18n.js,經 UI.i18n 登記)有譯文時回傳譯文,
     其餘(非字串、空字串、zh-Hant、沒載入 i18n.js 或旁表、查不到)一律回傳原文,不丟例外。查表邏輯在 UI.i18n.lookupData。UI.td 全站只定義在這裡 */
  g.UI.td = function (text) {
    if (typeof text !== 'string' || text === '') return text;
    const i = g.UI.i18n;
    if (!i || typeof i.lookupData !== 'function' || i.get() === 'zh-Hant') return text;
    const v = i.lookupData(text);
    return typeof v === 'string' ? v : text;
  };
})(window);
