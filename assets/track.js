/* 工具:Track — 前台埋點(REQ-0073)。全站只有一個對外名稱 UI.track,其餘方法都掛在它底下。
   用法:各觸發點寫成 if (UI.track) UI.track('事件代碼', { 屬性 });(環境裡沒有 UI.track 時不呼叫、不出錯;UI.track 內部出錯一律吞掉,不影響原流程)。
   事件代碼與允許的屬性來自計劃檔 assets/track-plan.js(由 registry/events.md 產生,不要手改);事件只記在記憶體(最多 500 筆,重新整理就清空),不送出到任何地方。
   接後端時只改下面唯一的送出函式 send。規則見 specs/REQ-0073.md 第 9 章。
   對外:UI.track(code, props)、UI.track.route(path, hash)、UI.track.fresh()、UI.track.later(fn, ms)、UI.track.list()、UI.track.clear()、UI.track.subscribe(fn)。
   載入順序:assets/track-plan.js 之後、app.js 之前;載入時不呼叫 UI.t,也不讀 MOCK。 */
(function () {
  window.UI = window.UI || {};
  const PLAN = window.TRACK_PLAN || { events: {}, funnels: [] };
  const MAX_EVENTS = 500, KEYWORD_MAX = 50;
  const rid = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  /* R-01:訪客識別與瀏覽識別只放在記憶體,重新整理會換新的(接後端時再改成持久保存) */
  const anonymousId = rid('a'), sessionId = rid('s');
  const events = [], subs = [], warned = {};
  let pagePath = '/', lastPath = null, lastHash = null, entering = true, pending = null;

  /* 唯一的送出點:目前不做任何事(沒有後端) */
  function send(ev) { return ev; }

  /* R-02:屬性值只留數字、布林、字串;keyword 去頭尾空白後最多 50 字 */
  function clean(key, v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'string') return key === 'keyword' ? v.trim().slice(0, KEYWORD_MAX) : v;
    return undefined;
  }
  const notify = (ev) => subs.slice().forEach((fn) => { try { fn(ev); } catch (e) { /* 訂閱者出錯不影響記錄 */ } });
  const nowIso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z'); /* UTC、ISO 8601、帶 Z(接口共同約定 C-04) */

  function track(code, props) {
    try {
      const def = PLAN.events[code];
      const common = { event_code: String(code), event_time: nowIso(), anonymous_id: anonymousId, session_id: sessionId, page_path: pagePath, locale: (UI.i18n && UI.i18n.get && UI.i18n.get()) || '' };
      if (UI.state && UI.state.loggedIn && window.MOCK && MOCK.member && MOCK.member.uid) common.uid = MOCK.member.uid;
      const ev = Object.assign({}, common);
      if (def) {
        const given = props && typeof props === 'object' ? props : {};
        for (const k of def.attrs) {
          if (!Object.prototype.hasOwnProperty.call(given, k) || k in common) continue; /* 共同屬性優先 */
          const v = clean(k, given[k]);
          if (v !== undefined) ev[k] = v;
        }
      } else {
        ev.unregistered = true; /* 代碼不在計劃檔:仍記錄、不留任何屬性,在主控台警告一次 */
        if (!warned[code]) { warned[code] = true; if (typeof console !== 'undefined' && console.warn) console.warn(`[track] 事件代碼「${code}」不在埋點計劃檔`); }
      }
      events.push(ev);
      if (events.length > MAX_EVENTS) events.shift();
      notify(ev);
      send(ev);
    } catch (e) { /* 埋點出錯一律吞掉 */ }
  }

  /* app.js 的路由函式在建頁之前呼叫一次:先沖掉待記的計時器(路徑改變時),再判斷「新進入」與是否要記頁面瀏覽。
     回傳 true 代表要記一筆 page_view(路徑和上一次不同、而且不是開發用的 /events),由呼叫端寫 UI.track('page_view')。
     新進入 = 這次的完整網址片段和上一次不同(第一次載入算新進入);因語言、登入狀態、主題而重畫時網址片段沒變。 */
  track.route = function (path, hash) {
    try {
      const p = String(path || '/home'), h = String(hash || '');
      if (pending && p !== pagePath) pending.run(); /* 離開頁面時補記:page_path 仍是離開前的頁面 */
      entering = h !== lastHash; lastHash = h;
      const changed = p !== lastPath;
      lastPath = p; pagePath = p;
      return changed && p !== '/events';
    } catch (e) { return false; }
  };
  track.fresh = () => entering;

  /* 延後記錄:全站只留一個計時器。時間到,或 route 收到不同路徑時執行,先到者為準;再呼叫 later 會取代尚未執行的那一個 */
  track.later = function (fn, ms) {
    if (pending) clearTimeout(pending.timer);
    const job = { timer: null, run() { if (pending === job) pending = null; clearTimeout(job.timer); try { fn(); } catch (e) { /* 吞掉 */ } } };
    job.timer = setTimeout(() => job.run(), ms);
    pending = job;
  };

  track.list = () => events.slice(); /* 由舊到新 */
  track.clear = () => { events.length = 0; notify(null); };
  track.subscribe = function (fn) {
    subs.push(fn);
    return () => { const i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); };
  };

  UI.track = track;
})();
