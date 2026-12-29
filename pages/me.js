/* 頁面:個人中心 — 會員摘要、捷徑清單、登出(登出只在這裡,點擊後二次確認)。未登入時顯示登入引導 */
Pages.me = function () {
  const { h } = UI;
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' },
      h('header', null, h('h1', { class: 'page-title' }, UI.t('nav.profile', '個人中心'))),
      UI.callout({ icon: 'user', title: UI.t('me.login.title', '登入以使用個人中心'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }),
      UI.button({ label: UI.t('me.freereg', '免費註冊'), size: 'lg', variant: 'secondary', onClick: () => Features.openAuth('register') }));
  }
  const m = MOCK.member;
  const group = (title, rows) => h('section', null, UI.sectionHeader({ title }), h('div', { class: 'li-group' }, rows));
  return h('div', { class: 'page page--narrow' },
    h('header', null, h('h1', { class: 'page-title' }, UI.t('nav.profile', '個人中心'))),
    UI.memberCard(),
    group(UI.t('me.group.account', '帳戶'), [
      UI.listItem({ icon: 'user', title: UI.t('route.profile', '帳號資料'), iconVariant: 'solid', href: '#/profile' }),
      UI.listItem({ icon: 'receipt', title: UI.t('me.tx', '交易紀錄'), iconVariant: 'solid', href: '#/transactions' }),
      UI.listItem({ icon: 'clock', title: UI.t('me.bets', '投注紀錄'), iconVariant: 'solid', href: '#/bets' })]),
    group(UI.t('me.group.security', '安全與合規'), [
      UI.listItem({ icon: 'idcard', title: UI.t('route.kyc', '身分驗證'), iconVariant: 'solid', href: '#/kyc', trailing: UI.badge({ label: Features.kyc.isVerified() ? UI.t('member.verified', '已驗證') : UI.t('member.unverified', '待驗證'), tone: Features.kyc.isVerified() ? 'new' : 'neutral' }) }),
      UI.listItem({ icon: 'lock', title: UI.t('route.settings', '設定'), iconVariant: 'solid', href: '#/settings' })]),
    UI.button({ label: UI.t('auth.logout', '登出'), icon: 'logout', variant: 'secondary', size: 'lg', full: true, onClick: Features.confirmLogout }));
};
