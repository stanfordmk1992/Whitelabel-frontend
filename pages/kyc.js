/* 頁面:身分驗證(KYC) — 只顯示目前等級、需要等級與各等級要準備的資料,不收集資料、不寫入狀態。訪客顯示登入提示 */
Pages.kyc = function () {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, UI.t('route.kyc', '身分驗證')),
      UI.callout({ icon: 'idcard', title: UI.t('kyc.login.title', '登入以使用身分驗證'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const m = MOCK.member;
  const done = m.kyc_level >= m.kyc_required;
  /* 各等級要準備的資料:頁面內的示意內容,不進示範資料 */
  const LEVELS = [
    { level: 1, icon: 'user', title: UI.t('kyc.l1.title', '基本資料'), desc: UI.t('kyc.l1.desc', '電子信箱、手機號碼') },
    { level: 2, icon: 'idcard', title: UI.t('kyc.l2.title', '身分證明'), desc: UI.t('kyc.l2.desc', '證件正反面照片、手持證件自拍') }];
  return h('div', { class: 'page page--narrow' }, back,
    h('h1', { class: 'page-title' }, UI.t('route.kyc', '身分驗證')),
    h('div', { class: 'li-group' },
      UI.listItem({ title: UI.t('vip.card.current', '目前等級'), meta: UI.t('kyc.level', '等級 {n}', { n: m.kyc_level }) }),
      UI.listItem({ title: UI.t('kyc.required', '需要等級'), meta: UI.t('kyc.level', '等級 {n}', { n: m.kyc_required }) }),
      UI.listItem({ title: UI.t('kyc.status', '驗證狀態'), trailing: UI.badge({ label: done ? UI.t('member.verified', '已驗證') : UI.t('member.unverified', '待驗證'), tone: done ? 'new' : 'neutral' }) })),
    h('section', null, UI.sectionHeader({ title: UI.t('kyc.levels', '驗證等級') }),
      h('div', { class: 'li-group' }, LEVELS.map((x) => UI.listItem({
        icon: x.icon, title: UI.t('kyc.level.title', '等級 {level} {title}', { level: x.level, title: x.title }), desc: x.desc,
        trailing: UI.badge({ label: x.level <= m.kyc_level ? UI.t('kyc.done', '已完成') : UI.t('kyc.todo', '待完成'), tone: x.level <= m.kyc_level ? 'new' : 'neutral' }) })))),
    done ? null : UI.button({ label: UI.t('kyc.start', '開始驗證'), size: 'lg', full: true, onClick: UI.soon('開始驗證') }));
};
