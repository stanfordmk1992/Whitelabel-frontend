/* 頁面:設定 — 帳號安全與責任博彩兩組清單。「登入密碼」「二次驗證」「存款限額」「投注限額」「冷靜期與自我排除」各開視窗(功能在 features/auth.js、features/security.js),只有「登入裝置」目前提示「即將開放」,「負責任博彩說明」連到文件頁。
   限額列尾標「{n} 組」或「未設定」,冷靜期列尾標「冷靜期中」「自我排除中」(沒有狀態不顯示);視窗內資料變動後重畫清單。訪客顯示登入提示 */
Pages.settings = function () {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, UI.t('route.settings', '設定')),
      UI.callout({ icon: 'lock', title: UI.t('settings.login.title', '登入以使用設定'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const soon = (icon, title) => UI.listItem({ icon, title, onClick: UI.soon(title) });
  const group = (title, rows) => h('section', null, UI.sectionHeader({ title }), h('div', { class: 'li-group' }, rows));
  const S = Features.security;
  const limitBadge = (type) => (S.limitCount(type) ? UI.badge({ label: UI.t('settings.limit.count', '{n} 組', { n: S.limitCount(type) }), tone: 'new' }) : UI.badge({ label: UI.t('settings.limit.none', '未設定'), tone: 'neutral' }));
  const restrictBadge = () => { const r = S.restriction(); return r ? UI.badge({ label: r.restriction_type === 'cool_off' ? UI.t('settings.restrict.cool_off', '冷靜期中') : UI.t('settings.restrict.self_exclusion', '自我排除中'), tone: 'warning' }) : null; };
  const root = h('div', { class: 'page page--narrow' });
  function paint() {
    root.replaceChildren(back,
      h('h1', { class: 'page-title' }, UI.t('route.settings', '設定')),
      group(UI.t('settings.group.security', '帳號安全'), [UI.listItem({ icon: 'lock', title: UI.t('settings.password', '登入密碼'), onClick: () => Features.openPasswordChange() }),
        UI.listItem({ icon: 'shield', title: UI.t('twofa.title', '二次驗證'), trailing: UI.badge({ label: UI.state.two_factor_enabled ? UI.t('twofa.on', '已開啟') : UI.t('twofa.off', '未開啟'), tone: UI.state.two_factor_enabled ? 'new' : 'neutral' }), onClick: () => Features.openTwoFactor() }), soon('user', UI.t('settings.devices', '登入裝置'))]),
      group(UI.t('settings.group.rg', '責任博彩'), [
        UI.listItem({ icon: 'wallet', title: UI.t('settings.depositlimit', '存款限額'), trailing: limitBadge('deposit'), onClick: () => Features.openLimits('deposit', { onChange: paint }) }),
        UI.listItem({ icon: 'receipt', title: UI.t('settings.betlimit', '投注限額'), trailing: limitBadge('bet'), onClick: () => Features.openLimits('bet', { onChange: paint }) }),
        UI.listItem({ icon: 'clock', title: UI.t('settings.cooloff', '冷靜期與自我排除'), trailing: restrictBadge(), onClick: () => Features.openRestriction({ onChange: paint }) }),
        UI.listItem({ icon: 'shield', title: UI.t('settings.rgdoc', '負責任博彩說明'), href: '#/doc/responsible' })]));
  }
  paint();
  return root;
};
