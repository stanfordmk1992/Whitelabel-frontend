/* 頁面:設定 — 帳號安全與責任博彩兩組清單。「二次驗證」開視窗,其餘各項目前只提示「即將開放」,只有「負責任博彩說明」連到文件頁。訪客顯示登入提示 */
Pages.settings = function () {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, UI.t('route.settings', '設定')),
      UI.callout({ icon: 'lock', title: UI.t('settings.login.title', '登入以使用設定'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const soon = (icon, title) => UI.listItem({ icon, title, onClick: UI.soon(title) });
  const group = (title, rows) => h('section', null, UI.sectionHeader({ title }), h('div', { class: 'li-group' }, rows));
  return h('div', { class: 'page page--narrow' }, back,
    h('h1', { class: 'page-title' }, UI.t('route.settings', '設定')),
    group(UI.t('settings.group.security', '帳號安全'), [soon('lock', UI.t('settings.password', '登入密碼')), UI.listItem({ icon: 'shield', title: UI.t('twofa.title', '二次驗證'), trailing: UI.badge({ label: UI.state.two_factor_enabled ? UI.t('twofa.on', '已開啟') : UI.t('twofa.off', '未開啟'), tone: UI.state.two_factor_enabled ? 'new' : 'neutral' }), onClick: () => Features.openTwoFactor() }), soon('user', UI.t('settings.devices', '登入裝置'))]),
    group(UI.t('settings.group.rg', '責任博彩'), [soon('wallet', UI.t('settings.depositlimit', '存款限額')), soon('receipt', UI.t('settings.betlimit', '投注限額')), soon('clock', UI.t('settings.cooloff', '冷靜期與自我排除')),
      UI.listItem({ icon: 'shield', title: UI.t('settings.rgdoc', '負責任博彩說明'), href: '#/doc/responsible' })]));
};
