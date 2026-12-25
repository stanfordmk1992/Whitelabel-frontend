/* 頁面:個人中心 — 會員摘要、捷徑清單、登出(登出只在這裡,點擊後二次確認)。未登入時顯示登入引導 */
Pages.me = function () {
  const { h } = UI;
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' },
      h('header', null, h('h1', { class: 'page-title' }, '個人中心')),
      UI.callout({ icon: 'user', title: '登入以使用個人中心', cta: { label: '登入', onClick: () => Features.openAuth('login') } }),
      UI.button({ label: '免費註冊', size: 'lg', variant: 'secondary', onClick: () => Features.openAuth('register') }));
  }
  const m = MOCK.member;
  const group = (title, rows) => h('section', null, UI.sectionHeader({ title }), h('div', { class: 'li-group' }, rows));
  return h('div', { class: 'page page--narrow' },
    h('header', null, h('h1', { class: 'page-title' }, '個人中心')),
    UI.memberCard(),
    group('帳戶', [
      UI.listItem({ icon: 'receipt', title: '交易紀錄', iconVariant: 'solid', onClick: UI.soon('交易紀錄') }),
      UI.listItem({ icon: 'clock', title: '投注紀錄', iconVariant: 'solid', onClick: UI.soon('投注紀錄') })]),
    group('安全與合規', [
      UI.listItem({ icon: 'idcard', title: '身分驗證', iconVariant: 'solid', href: '#/kyc', trailing: UI.badge({ label: m.kyc_level >= m.kyc_required ? '已驗證' : '待驗證', tone: m.kyc_level >= m.kyc_required ? 'new' : 'neutral' }) }),
      UI.listItem({ icon: 'lock', title: '設定', iconVariant: 'solid', href: '#/settings' })]),
    UI.button({ label: '登出', icon: 'logout', variant: 'secondary', size: 'lg', full: true, onClick: Features.confirmLogout }));
};
