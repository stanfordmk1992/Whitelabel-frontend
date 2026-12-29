/* 頁面:事件檢視 #/events(REQ-0073,開發用;標題與文字不做多語系,比照組件庫頁)。
   讀記憶體裡的埋點事件(UI.track.list)與計劃檔(TRACK_PLAN):頁籤「事件」由新到舊列出本次瀏覽的事件,可依事件代碼篩選、可清除;頁籤「漏斗」列出每個漏斗的步驟與本次觸發次數。
   只做組裝:頁籤、下拉、按鈕、清單列、標籤、空狀態都走現有組件。頁面上的操作(篩選、清除、切頁籤)不記事件;
   下拉只放事件代碼(中文名稱在清單列上看),手機寬度才排得下;頁面開著時新事件即時更新,節點離開畫面後停止訂閱(語言、登入狀態重畫不會累積訂閱)。 */
Pages.events = function () {
  const { h } = UI;
  const plan = window.TRACK_PLAN || { events: {}, funnels: [] };
  const T = UI.track;
  const COMMON = ['event_code', 'event_time', 'anonymous_id', 'session_id', 'page_path', 'locale', 'uid', 'unregistered'];
  const head = h('header', null, h('h1', { class: 'page-title' }, '事件檢視(開發用)'),
    h('p', { class: 'page-lead' }, '本次瀏覽記在記憶體的前台埋點事件,重新整理頁面就清空;不會送到任何伺服器。'));
  if (!T || !T.list) {
    return h('div', { class: 'page page--narrow' }, UI.backBar({ fallback: '#/me' }), head, UI.emptyState({ icon: 'search', title: '沒有載入埋點程式(assets/track.js)' }));
  }

  let tab = 'events', filter = 'all';
  const body = h('div', { class: 'ev-body' });
  const clearBtn = UI.button({ label: '清除', variant: 'secondary', size: 'md', onClick: () => T.clear() });
  const codeSel = UI.select({ label: '事件代碼', name: 'event_code', hideLabel: true, value: 'all',
    options: [{ value: 'all', label: '全部事件' }].concat(Object.keys(plan.events).map((c) => ({ value: c, label: c }))),
    onChange: (v) => { filter = v; paint(); } });
  const tabs = UI.tabs({ label: '事件檢視', value: 'events', items: [{ value: 'events', label: '事件' }, { value: 'funnels', label: '漏斗' }],
    onChange: (v) => { tab = v; paint(); } });
  const note = h('p', { class: 'page-lead ev-note' }, '次數只依事件代碼計算,步驟說明裡的條件(例如只計從獎勵面板領取的)由後台報表套用');

  const attrText = (ev) => Object.keys(ev).filter((k) => !COMMON.includes(k)).map((k) => `${k}=${ev[k]}`).join(' ');
  const timeText = (iso) => String(iso).replace('T', ' ').replace('Z', ' UTC');

  function paintEvents() {
    const all = T.list().reverse(); /* 由新到舊 */
    const list = filter === 'all' ? all : all.filter((e) => e.event_code === filter);
    clearBtn.disabled = !all.length;
    const bar = h('div', { class: 'ev-controls' }, codeSel, clearBtn);
    const count = h('p', { class: 'ev-count num' }, `共 ${list.length} 筆${filter === 'all' ? '' : `(全部 ${all.length} 筆)`}`);
    if (!list.length) return [bar, count, UI.emptyState({ icon: 'search', title: all.length ? '沒有符合篩選的事件' : '還沒有事件,到其他頁面操作後再回來' })];
    const rows = list.map((e) => {
      const def = plan.events[e.event_code];
      return UI.listItem({ detail: true, title: `${e.event_code} ${def ? def.name : ''}`.trim(), desc: `${timeText(e.event_time)} · ${e.page_path}`, meta: attrText(e) || null,
        trailing: e.unregistered ? UI.badge({ label: '未登記', tone: 'danger' }) : null });
    });
    return [bar, count, h('div', { class: 'li-group' }, rows)];
  }

  function paintFunnels() {
    const counts = {};
    T.list().forEach((e) => { counts[e.event_code] = (counts[e.event_code] || 0) + 1; });
    return plan.funnels.map((f) => h('section', { class: 'ev-funnel' }, UI.sectionHeader({ title: f.name }),
      h('div', { class: 'li-group' }, f.steps.map((s) => {
        const def = plan.events[s.event] || { name: s.event, status: '規劃中' }, n = counts[s.event] || 0;
        const badge = def.status !== '現行' ? UI.badge({ label: '尚未埋點', tone: 'warning' }) : n ? UI.badge({ label: `已觸發 ${n} 次`, tone: 'success' }) : UI.badge({ label: '未觸發 0 次' });
        return UI.listItem({ title: `${s.n}. ${def.name}`, desc: `${s.event} · ${s.note}`, trailing: badge });
      }))));
  }

  function paint() { body.replaceChildren(...(tab === 'events' ? paintEvents() : paintFunnels())); }

  const root = h('div', { class: 'page page--narrow ev-page' }, UI.backBar({ fallback: '#/me' }), head, note, tabs, body);
  paint();
  /* 建頁到掛上畫面是同一個同步流程,中間不會有事件進來;所以只要收到事件時節點不在畫面上,就是已被重畫或離開,停止訂閱(不論有沒有收過事件) */
  const unsub = T.subscribe(() => {
    if (!root.isConnected) { unsub(); return; }
    paint();
  });
  return root;
};
