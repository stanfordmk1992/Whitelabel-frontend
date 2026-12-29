/* 功能:通知中心。訪客只看到公告;登入後分「公告」「個人」兩個頁籤(等寬填滿;有未讀的頁籤帶紅點)。
   REQ-0079 80-R-02、R-03:點未讀的那一則才標已讀(該列紅點消失,不跳轉、不展開;已讀的點了無事);內容區上方「全部標為已讀」把看得到的全部通知(公告與個人兩個頁籤)標已讀,沒有未讀時停用;
   關閉通知中心不再標已讀。鈴鐺紅點在關閉時依剩餘未讀重算(關閉後呼叫端重畫頂部列) */
(function () {
  const { h } = UI;
  const list = () => (UI.state.loggedIn ? [...MOCK.announcements, ...MOCK.inbox] : MOCK.announcements);
  Features.hasUnread = () => list().some((n) => n.unread);

  Features.openNotifications = function (onClosed) {
    const loggedIn = UI.state.loggedIn;
    const personal = ['promo', 'account', 'system'];
    const inTab = { announcement: (n) => n.scope === 'announcement', personal: (n) => personal.includes(n.scope) };
    const box = h('div', { class: 'li-group' });
    const icons = { announcement: 'megaphone', promo: 'gift', account: 'wallet', system: 'shield' };
    let cur = 'announcement';
    const scopes = () => [{ value: 'announcement', label: UI.t('notify.tab.announcement', '公告') }, { value: 'personal', label: UI.t('notify.tab.personal', '個人') }]
      .map((t) => ({ ...t, dot: list().some((n) => n.unread && inTab[t.value](n)) }));
    const buildTabs = () => UI.tabs({ label: UI.t('notify.tabs.aria', '通知分類'), items: scopes(), value: cur, fill: true, onChange: (v) => { cur = v; paint(); } });
    const tabsHost = loggedIn ? h('div', null, buildTabs()) : null; /* 頁籤放在容器裡,紅點變動時整組重建 */
    const readAll = UI.button({ label: UI.t('notify.readall', '全部標為已讀'), variant: 'secondary', size: 'sm', disabled: !Features.hasUnread(), onClick: () => { list().forEach((n) => { n.unread = false; }); refresh(); } });
    /* 標已讀後:重畫清單、全部已讀鈕的停用狀態與頁籤紅點(頁籤重建,停在目前的頁籤) */
    function refresh() {
      paint(); readAll.disabled = !Features.hasUnread();
      if (tabsHost) tabsHost.replaceChildren(buildTabs());
    }
    function paint() {
      const items = list().filter(inTab[cur]);
      box.replaceChildren(...(items.length ? items.map((n) => UI.listItem({ icon: icons[n.scope], title: UI.td(n.title), desc: UI.td(n.desc), meta: n.time.slice(5), unread: n.unread, chevron: false,
        onClick: () => { if (n.unread) { n.unread = false; refresh(); } } }))
        : [h('div', { class: 'lobby-empty' }, UI.t('notify.empty', '目前沒有通知。'))]));
    }
    paint();
    const body = h('div', { class: 'auth-body' },
      tabsHost,
      readAll,
      box,
      loggedIn ? null : UI.button({ label: UI.t('notify.login', '登入查看全部通知'), full: true, variant: 'secondary', onClick: () => { m.close(); Features.openAuth('login'); } }));
    const m = UI.modal({ title: UI.t('topbar.bell', '通知中心'), pc: 'right', body, onClose: () => { if (onClosed) onClosed(); } });
    if (UI.track) UI.track('notification_open');
  };
})();
