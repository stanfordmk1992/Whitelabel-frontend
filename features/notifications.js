/* 功能:通知中心。訪客只看到公告;登入後分「公告」「個人」兩個頁籤(等寬填滿;開啟當下有未讀的頁籤帶紅點)。關閉時標記為已讀 */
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
    const snapshot = list().map((n) => ({ ...n }));
    const scopes = [{ value: 'announcement', label: UI.t('notify.tab.announcement', '公告') }, { value: 'personal', label: UI.t('notify.tab.personal', '個人') }]
      .map((t) => ({ ...t, dot: snapshot.some((n) => n.unread && inTab[t.value](n)) }));
    function paint(scope) {
      const items = snapshot.filter(inTab[scope]);
      box.replaceChildren(...(items.length ? items.map((n) => UI.listItem({ icon: icons[n.scope], title: UI.td(n.title), desc: UI.td(n.desc), meta: n.time, unread: n.unread, chevron: false }))
        : [h('div', { class: 'lobby-empty' }, UI.t('notify.empty', '目前沒有通知。'))]));
    }
    paint('announcement');
    const body = h('div', { class: 'auth-body' },
      loggedIn ? UI.tabs({ label: UI.t('notify.tabs.aria', '通知分類'), items: scopes, fill: true, onChange: paint }) : null,
      box,
      loggedIn ? null : UI.button({ label: UI.t('notify.login', '登入查看全部通知'), full: true, variant: 'secondary', onClick: () => { m.close(); Features.openAuth('login'); } }));
    const m = UI.modal({ title: UI.t('topbar.bell', '通知中心'), pc: 'right', body, onClose: () => { list().forEach((n) => { n.unread = false; }); if (onClosed) onClosed(); } });
  };
})();
